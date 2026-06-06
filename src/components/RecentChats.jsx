import { useStore } from "../utils/store";

export function RecentChats({ onSelectChat }) {
  const { recentChats, setActiveChatUser, friends } = useStore();

  function handleOpenChat(chat) {
    const friend = friends.find((f) => f.socketId === chat.socketId);
    if (friend) {
      setActiveChatUser({ name: friend.name, socketId: friend.socketId, peerId: friend.peerId });
      onSelectChat?.();
    }
  }

  function formatTime(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now - time;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return time.toLocaleDateString();
  }

  return (
    <div className="recent-chats-panel">
      <h3>💬 Recent Chats</h3>
      <div className="chats-list">
        {recentChats.length === 0 ? (
          <p className="empty-state">No recent chats</p>
        ) : (
          recentChats.map((chat) => (
            <div key={chat.socketId} className="chat-item" onClick={() => handleOpenChat(chat)}>
              <span className="chat-avatar">{chat.name[0]?.toUpperCase()}</span>
              <div className="chat-details">
                <strong>{chat.name}</strong>
                <p className="last-message">{chat.lastMessage || "No messages yet"}</p>
              </div>
              <span className="chat-time">{formatTime(chat.timestamp)}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
