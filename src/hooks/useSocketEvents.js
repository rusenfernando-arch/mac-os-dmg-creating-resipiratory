import { useEffect } from "react";
import { getSocket } from "../utils/socket";
import { useStore } from "../utils/store";

export function useSocketEvents() {
  const {
    addMessage,
    setTyping,
    setCallState,
    setCallInfo,
    activeChatUser,
    createGroup,
  } = useStore();

  useEffect(() => {
    const socket = getSocket();

    socket.on("message", ({ fromSocketId, fromName, fromPeerId, message, timestamp }) => {
      addMessage(fromSocketId, {
        from: fromName,
        text: message,
        timestamp,
        mine: false,
      });
    });

    socket.on("typing", ({ fromName, isTyping }) => {
      // We use fromName to look up socketId — for simplicity store by name too
      setTyping(fromName, isTyping);
    });

    socket.on("incoming_call", ({ fromSocketId, fromName, fromPeerId, callType }) => {
      setCallInfo(callType, { name: fromName, peerId: fromPeerId, socketId: fromSocketId });
      setCallState("incoming");
    });

    socket.on("call_response", ({ accepted, fromPeerId, fromSocketId }) => {
      if (accepted) {
        setCallState("active");
      } else {
        useStore.getState().clearCall();
      }
    });

    socket.on("call_ended", () => {
      useStore.getState().clearCall();
    });

    // File transfer - receive incoming file
    const fileChunks = {};
    socket.on("file_incoming", ({ fileId, fileName, fileSize }) => {
      fileChunks[fileId] = { chunks: [], fileName, fileSize };
    });

    socket.on("file_chunk", ({ fileId, chunk }) => {
      if (fileChunks[fileId]) {
        fileChunks[fileId].chunks.push(chunk);
      }
    });

    socket.on("file_complete", ({ fileId }) => {
      if (fileChunks[fileId]) {
        const { chunks, fileName } = fileChunks[fileId];
        // Decode base64 chunks back to binary
        const binaryChunks = chunks.map((b64) => {
          const binary = atob(b64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
          }
          return bytes;
        });
        // Create blob and download
        const blob = new Blob(binaryChunks);
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
        delete fileChunks[fileId];
      }
    });

    // Group messaging
    socket.on("group_message", ({ groupId, fromName, fromSocketId, message, timestamp }) => {
      addMessage(groupId, {
        from: fromName,
        fromSocketId,
        text: message,
        timestamp,
        mine: false,
      });
    });

    // Group created
    socket.on("group_created", (group) => {
      createGroup(group.name, group.members);
    });

    return () => {
      socket.off("message");
      socket.off("typing");
      socket.off("incoming_call");
      socket.off("call_response");
      socket.off("call_ended");
      socket.off("file_incoming");
      socket.off("file_chunk");
      socket.off("file_complete");
      socket.off("group_message");
      socket.off("group_created");
    };
  }, [addMessage, setTyping, setCallState, setCallInfo, createGroup]);
}
