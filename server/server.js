const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const { ExpressPeerServer } = require("peer");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

// PeerJS server for WebRTC signaling
const peerServer = ExpressPeerServer(server, { debug: true, path: "/" });
app.use("/peerjs", peerServer);

// In-memory user store (resets on server restart)
// For production, use Redis or a database
const users = new Map(); // socketId -> { name, isPublic, peerId, socketId }
const nameIndex = new Map(); // name (lowercase) -> socketId
const groups = new Map(); // groupId -> { name, members: [socketId], createdAt }
const groupMembers = new Map(); // socketId -> [groupId]

app.get("/health", (req, res) => res.json({ status: "ok", users: users.size, groups: groups.size }));

// Search public users by name
app.get("/search/:query", (req, res) => {
  const query = req.params.query.toLowerCase();
  const results = [];
  for (const [, user] of users) {
    if (user.isPublic && user.name.toLowerCase().includes(query)) {
      results.push({ name: user.name, peerId: user.peerId, socketId: user.socketId });
    }
  }
  res.json(results);
});

// Get user by exact name (for private invite codes)
app.get("/user/:name", (req, res) => {
  const name = req.params.name.toLowerCase();
  const socketId = nameIndex.get(name);
  if (!socketId) return res.status(404).json({ error: "User not found" });
  const user = users.get(socketId);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({ name: user.name, peerId: user.peerId, socketId: user.socketId });
});

io.on("connection", (socket) => {
  console.log(`[+] Socket connected: ${socket.id}`);

  // Register user when they enter the app
  socket.on("register", ({ name, isPublic, peerId }) => {
    const trimmedName = name.trim();
    const lowerName = trimmedName.toLowerCase();

    // Check if name already taken
    if (nameIndex.has(lowerName)) {
      socket.emit("register_error", { message: "Name already taken. Choose another." });
      return;
    }

    const userData = { name: trimmedName, isPublic, peerId, socketId: socket.id };
    users.set(socket.id, userData);
    nameIndex.set(lowerName, socket.id);

    socket.emit("register_success", { name: trimmedName, peerId, socketId: socket.id });
    console.log(`[✓] Registered: ${trimmedName} (public: ${isPublic})`);
  });

  // Send a chat message to a specific user
  socket.on("message", ({ toSocketId, message, fromName, fromPeerId }) => {
    const sender = users.get(socket.id);
    if (!sender) return;

    io.to(toSocketId).emit("message", {
      fromSocketId: socket.id,
      fromName: sender.name,
      fromPeerId: sender.peerId,
      message,
      timestamp: Date.now(),
    });
  });

  // Initiate a call request
  socket.on("call_request", ({ toSocketId, fromName, fromPeerId, callType }) => {
    io.to(toSocketId).emit("incoming_call", {
      fromSocketId: socket.id,
      fromName,
      fromPeerId,
      callType, // 'audio' or 'video'
    });
  });

  // Accept/reject call
  socket.on("call_response", ({ toSocketId, accepted, fromPeerId }) => {
    io.to(toSocketId).emit("call_response", { accepted, fromPeerId, fromSocketId: socket.id });
  });

  // End call
  socket.on("end_call", ({ toSocketId }) => {
    io.to(toSocketId).emit("call_ended");
  });

  // Typing indicator
  socket.on("typing", ({ toSocketId, groupId, isTyping }) => {
    const sender = users.get(socket.id);
    if (!sender) return;
    
    if (groupId) {
      // Group typing indicator
      const group = groups.get(groupId);
      if (group) {
        group.members.forEach((memberId) => {
          if (memberId !== socket.id) {
            io.to(memberId).emit("typing", { fromName: sender.name, groupId, isTyping });
          }
        });
      }
    } else {
      // Direct message typing indicator
      io.to(toSocketId).emit("typing", { fromName: sender.name, isTyping });
    }
  });

  // Screen sharing notification
  socket.on("screen_share_start", ({ toSocketId }) => {
    io.to(toSocketId).emit("screen_share_started", { fromSocketId: socket.id });
  });

  socket.on("screen_share_stop", ({ toSocketId }) => {
    io.to(toSocketId).emit("screen_share_stopped", { fromSocketId: socket.id });
  });

  // Voice messages
  socket.on("voice_message", ({ toSocketId, groupId, audioData, duration, fromName }) => {
    const data = { audioData, duration, fromName, timestamp: Date.now() };
    if (groupId) {
      const group = groups.get(groupId);
      if (group) {
        group.members.forEach((memberId) => {
          if (memberId !== socket.id) {
            io.to(memberId).emit("voice_message", { ...data, groupId });
          }
        });
      }
    } else {
      io.to(toSocketId).emit("voice_message", data);
    }
  });

  // Search for a user by name
  socket.on("search_user", ({ name }) => {
    const results = [];
    const lowerName = name.toLowerCase();
    for (const [, user] of users) {
      if (user.name.toLowerCase().includes(lowerName)) {
        results.push({ name: user.name, peerId: user.peerId, socketId: user.socketId });
      }
    }
    socket.emit("search_result", results);
  });

  // Get user groups
  socket.on("get_groups", () => {
    const userGroups = groupMembers.get(socket.id) || [];
    const groupList = userGroups
      .map((groupId) => groups.get(groupId))
      .filter((g) => g !== undefined);
    socket.emit("groups_list", groupList);
  });

  // File transfer events
  socket.on("file_metadata", ({ fileId, fileName, fileSize, toSocketId }) => {
    io.to(toSocketId).emit("file_incoming", { fileId, fileName, fileSize, fromSocketId: socket.id });
  });

  socket.on("file_chunk", ({ fileId, chunk, chunkIndex, toSocketId }) => {
    io.to(toSocketId).emit("file_chunk", { fileId, chunk, chunkIndex, fromSocketId: socket.id });
  });

  socket.on("file_complete", ({ fileId, toSocketId }) => {
    io.to(toSocketId).emit("file_complete", { fileId, fromSocketId: socket.id });
  });

  // Generate a private invite code
  socket.on("generate_invite", () => {
    const user = users.get(socket.id);
    if (!user) return;
    // Invite code is just: name:socketId encoded in base64
    const code = Buffer.from(`${user.name}:${socket.id}`).toString("base64");
    socket.emit("invite_code", { code });
  });

  // Resolve invite code
  socket.on("resolve_invite", ({ code }) => {
    try {
      const decoded = Buffer.from(code, "base64").toString("utf-8");
      const [name, socketId] = decoded.split(":");
      const user = users.get(socketId);
      if (user && user.name === name) {
        socket.emit("invite_resolved", { name: user.name, peerId: user.peerId, socketId });
      } else {
        socket.emit("invite_error", { message: "Invalid or expired invite code." });
      }
    } catch {
      socket.emit("invite_error", { message: "Invalid invite code format." });
    }
  });

  // Group messaging
  socket.on("group_message", ({ groupId, message, fromName, fromSocketId }) => {
    const group = groups.get(groupId);
    if (!group) return;
    
    // Broadcast to all group members
    group.members.forEach((memberId) => {
      if (memberId !== socket.id) {
        io.to(memberId).emit("group_message", {
          groupId,
          fromName,
          fromSocketId,
          message,
          timestamp: Date.now(),
        });
      }
    });
  });

  // Create group
  socket.on("create_group", ({ groupName, memberIds }) => {
    const groupId = `group-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const members = [socket.id, ...memberIds];
    const group = { groupId, name: groupName, members, createdAt: Date.now() };
    
    groups.set(groupId, group);
    
    // Track group membership
    members.forEach((memberId) => {
      if (!groupMembers.has(memberId)) {
        groupMembers.set(memberId, []);
      }
      groupMembers.get(memberId).push(groupId);
    });
    
    // Notify all members
    members.forEach((memberId) => {
      io.to(memberId).emit("group_created", group);
    });
    
    console.log(`[+] Group created: ${groupName} (${members.length} members)`);
  });

  // Disconnect cleanup
  // User status update
  socket.on("user_status", ({ status }) => {
    const user = users.get(socket.id);
    if (user) {
      user.status = status;
      // Broadcast status to all users
      io.emit("user_status_changed", { socketId: socket.id, status, userName: user.name });
    }
  });

  // Message reactions
  socket.on("message_reaction", ({ toSocketId, groupId, messageId, emoji, userName, action }) => {
    const data = { messageId, emoji, userName, action };
    if (groupId) {
      // Group message reaction
      const group = groups.get(groupId);
      if (group) {
        group.members.forEach((memberId) => {
          if (memberId !== socket.id) {
            io.to(memberId).emit("message_reaction", { ...data, groupId });
          }
        });
      }
    } else {
      // Direct message reaction
      io.to(toSocketId).emit("message_reaction", data);
    }
  });

  // Read receipts
  socket.on("message_read", ({ toSocketId, groupId, messageId, userName }) => {
    const data = { messageId, userName };
    if (groupId) {
      // Group message read
      const group = groups.get(groupId);
      if (group) {
        group.members.forEach((memberId) => {
          if (memberId !== socket.id) {
            io.to(memberId).emit("message_read", { ...data, groupId });
          }
        });
      }
    } else {
      // Direct message read
      io.to(toSocketId).emit("message_read", data);
    }
  });

  // Screen sharing events
  socket.on("disconnect", () => {
    const user = users.get(socket.id);
    if (user) {
      nameIndex.delete(user.name.toLowerCase());
      users.delete(socket.id);
      
      // Clean up group memberships
      const userGroups = groupMembers.get(socket.id) || [];
      userGroups.forEach((groupId) => {
        const group = groups.get(groupId);
        if (group) {
          group.members = group.members.filter((id) => id !== socket.id);
          if (group.members.length === 0) {
            groups.delete(groupId);
          }
        }
      });
      groupMembers.delete(socket.id);
      
      console.log(`[-] Disconnected: ${user.name}`);
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 Connectly server running on port ${PORT}`);
  console.log(`📡 WebRTC Signaling: /peerjs`);
  console.log(`💬 Socket.io enabled for messaging, calls, groups, reactions, and read receipts`);
});
