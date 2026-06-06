import { create } from "zustand";
import { persist } from "zustand/middleware";

// LocalStorage keys
const STORAGE_KEY_MESSAGES = "connectly_messages";
const STORAGE_KEY_THEME = "connectly_theme";
const STORAGE_KEY_PROFILE = "connectly_profile";

export const useStore = create(
  persist(
    (set, get) => ({
  // Auth/onboarding
  verified: false,
  registered: false,
  
  // User profile
  myName: "",
  myPeerId: "",
  mySocketId: "",
  isPublic: true,
  inviteCode: "",
  isOnline: true,

  // Friends & Recent Chats
  friends: [],
  recentChats: [],
  groups: [], // [{groupId, name, members, createdAt, lastMessage}]

  // Active chat
  activeChatUser: null,
  activeChatGroup: null, // For group chats
  messages: {}, // {socketId or groupId: [...]}
  typingUsers: {},

  // Search
  searchResults: [],

  // User status
  userStatus: {}, // {socketId: 'online' | 'offline' | 'away'}
  setUserStatus: (socketId, status) =>
    set((state) => ({
      userStatus: { ...state.userStatus, [socketId]: status },
    })),

  // Notifications
  notifications: [],
  addNotification: (notification) =>
    set((state) => ({
      notifications: [...state.notifications, { ...notification, id: Date.now() }],
    })),
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  // Voice message recording state
  isRecordingVoice: false,
  setIsRecordingVoice: (recording) => set({ isRecordingVoice: recording }),

  // Call state
  callState: null,
  callType: null,
  callUser: null,
  localStream: null,
  remoteStream: null,
  isMuted: false,
  isVideoOff: false,

  // Call controls
  setMuted: (muted) => set({ isMuted: muted }),
  setVideoOff: (off) => set({ isVideoOff: off }),

  // Message reactions: { messageId: { emoji: [userName1, userName2] } }
  messageReactions: {},
  addMessageReaction: (messageId, emoji, userName) =>
    set((state) => ({
      messageReactions: {
        ...state.messageReactions,
        [messageId]: {
          ...state.messageReactions[messageId],
          [emoji]: [...(state.messageReactions[messageId]?.[emoji] || []), userName],
        },
      },
    })),
  removeMessageReaction: (messageId, emoji, userName) =>
    set((state) => ({
      messageReactions: {
        ...state.messageReactions,
        [messageId]: {
          ...state.messageReactions[messageId],
          [emoji]: state.messageReactions[messageId]?.[emoji]?.filter((u) => u !== userName) || [],
        },
      },
    })),

  // Read receipts: { messageId: { status, readBy: [userName] } }
  messageReadReceipts: {},
  setMessageReadReceipt: (messageId, status, readBy = []) =>
    set((state) => ({
      messageReadReceipts: {
        ...state.messageReadReceipts,
        [messageId]: { status, readBy },
      },
    })),

  // Actions
  setVerified: (v) => set({ verified: v }),
  setProfile: (name, isPublic) => set({ myName: name, isPublic }),
  setRegistered: ({ name, peerId, socketId }) =>
    set({ registered: true, myName: name, myPeerId: peerId, mySocketId: socketId }),
  setInviteCode: (code) => set({ inviteCode: code }),
  setOnlineStatus: (status) => set({ isOnline: status }),
  
  // Friends actions
  addFriend: (name, socketId, peerId) =>
    set((state) => {
      const exists = state.friends.find((f) => f.socketId === socketId);
      if (exists) return state;
      const newFriends = [...state.friends, { name, socketId, peerId, addedAt: Date.now() }];
      try {
        localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify({ friends: newFriends }));
      } catch (e) {
        console.warn('Failed to save friends:', e);
      }
      return { friends: newFriends };
    }),

  removeFriend: (socketId) =>
    set((state) => {
      const newFriends = state.friends.filter((f) => f.socketId !== socketId);
      try {
        localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify({ friends: newFriends }));
      } catch (e) {
        console.warn('Failed to save friends:', e);
      }
      return { friends: newFriends };
    }),

  // Group actions
  createGroup: (name, memberIds) =>
    set((state) => {
      const groupId = `group-${Date.now()}`;
      const newGroup = {
        groupId,
        name,
        members: memberIds,
        createdAt: Date.now(),
        lastMessage: "",
      };
      return { groups: [...state.groups, newGroup] };
    }),

  addGroupMember: (groupId, socketId) =>
    set((state) => ({
      groups: state.groups.map((g) =>
        g.groupId === groupId && !g.members.includes(socketId)
          ? { ...g, members: [...g.members, socketId] }
          : g
      ),
    })),

  removeGroupMember: (groupId, socketId) =>
    set((state) => ({
      groups: state.groups.map((g) =>
        g.groupId === groupId
          ? { ...g, members: g.members.filter((m) => m !== socketId) }
          : g
      ),
    })),

  deleteGroup: (groupId) =>
    set((state) => ({
      groups: state.groups.filter((g) => g.groupId !== groupId),
    })),

  // Recent chats
  updateRecentChat: (socketId, name, lastMessage) =>
    set((state) => {
      const exists = state.recentChats.find((c) => c.socketId === socketId);
      const newChat = { socketId, name, lastMessage, timestamp: Date.now() };
      if (exists) {
        return {
          recentChats: state.recentChats
            .map((c) => (c.socketId === socketId ? newChat : c))
            .sort((a, b) => b.timestamp - a.timestamp),
        };
      }
      return {
        recentChats: [newChat, ...state.recentChats].sort((a, b) => b.timestamp - a.timestamp),
      };
    }),

  clearRecentChats: () => set({ recentChats: [] }),

  setSearchResults: (results) => set({ searchResults: results }),
  setActiveChatUser: (user) => set({ activeChatUser: user, activeChatGroup: null }),
  setActiveChatGroup: (group) => set({ activeChatGroup: group, activeChatUser: null }),

  addMessage: (socketId, msg) =>
    set((state) => {
      const currentChat = state.recentChats.find((c) => c.socketId === socketId);
      const updatedRecentChats = currentChat
        ? state.recentChats
            .map((c) =>
              c.socketId === socketId
                ? { ...c, lastMessage: msg.text.slice(0, 50), timestamp: msg.timestamp }
                : c
            )
            .sort((a, b) => b.timestamp - a.timestamp)
        : state.recentChats;

      const newMessages = {
        ...state.messages,
        [socketId]: [...(state.messages[socketId] || []), msg],
      };

      // Auto-save to localStorage
      try {
        localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(newMessages));
      } catch (e) {
        console.warn('Failed to save messages:', e);
      }

      return {
        messages: newMessages,
        recentChats: updatedRecentChats,
      };
    }),

  setTyping: (socketId, isTyping) =>
    set((state) => ({
      typingUsers: { ...state.typingUsers, [socketId]: isTyping },
    })),

  // Message persistence
  clearAllMessages: () => set({ messages: {}, recentChats: [], messageReactions: {}, messageReadReceipts: {}, voiceMessages: {} }),

  setCallState: (callState) => set({ callState }),
  setCallInfo: (callType, callUser) => set({ callType, callUser }),
  setStreams: (localStream, remoteStream) => set({ localStream, remoteStream }),
  clearCall: () =>
    set({ callState: null, callType: null, callUser: null, localStream: null, remoteStream: null }),

  // Theme
  theme: 'light', // 'light' | 'dark'
  toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
  setTheme: (theme) => set({ theme }),

  // Screen sharing
  isScreenSharing: false,
  screenStream: null,
  setScreenSharing: (sharing, stream = null) => set({ isScreenSharing: sharing, screenStream: stream }),

  // Voice messages: { messageId: { audioUrl, duration, senderName } }
  voiceMessages: {},
  addVoiceMessage: (messageId, audioUrl, duration, senderName) =>
    set((state) => ({
      voiceMessages: {
        ...state.voiceMessages,
        [messageId]: { audioUrl, duration, senderName },
      },
    })),
}),
    {
      name: "connectly-store",
          partialize: (state) => ({
        theme: state.theme,
        friends: state.friends,
        groups: state.groups,
        myName: state.myName,
        isPublic: state.isPublic,
        messages: state.messages,
        recentChats: state.recentChats,
        messageReactions: state.messageReactions,
        messageReadReceipts: state.messageReadReceipts,
        voiceMessages: state.voiceMessages,
      }),
    }
  )
);
