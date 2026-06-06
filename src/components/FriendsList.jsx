import { useState } from "react";
import { useStore } from "../utils/store";
import { getSocket } from "../utils/socket";
import { CreateGroupModal } from "./CreateGroupModal";

export function FriendsList({ onSelectChat }) {
  const { friends, addFriend, removeFriend, setActiveChatUser, mySocketId } = useStore();
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [friendName, setFriendName] = useState("");
  const [error, setError] = useState("");

  function handleAddFriend() {
    const trimmed = friendName.trim();
    if (!trimmed) {
      setError("Enter a friend's name or invite code");
      return;
    }

    const socket = getSocket();

    // Check if it's an invite code or a name
    if (trimmed.includes(":")) {
      // It's likely an invite code - try to resolve it
      socket.emit("resolve_invite", { code: trimmed });
      socket.once("invite_resolved", (user) => {
        addFriend(user.name, user.socketId, user.peerId);
        setFriendName("");
        setShowAddFriend(false);
        setError("");
      });
      socket.once("invite_error", ({ message }) => {
        setError(message);
      });
    } else {
      // It's a name - search for it
      socket.emit("search_user", { name: trimmed });
      socket.once("search_result", (results) => {
        if (results.length === 0) {
          setError("User not found");
          return;
        }
        const user = results[0];
        addFriend(user.name, user.socketId, user.peerId);
        setFriendName("");
        setShowAddFriend(false);
        setError("");
      });
    }
  }

  function handleOpenChat(friend) {
    setActiveChatUser({ name: friend.name, socketId: friend.socketId, peerId: friend.peerId });
    onSelectChat?.();
  }

  return (
    <>
      <div className="friends-panel">
        <div className="friends-header">
          <h3>👥 Friends ({friends.length})</h3>
          <div className="friends-actions">
            <button className="action-btn" onClick={() => setShowCreateGroup(true)} title="Create Group">
              👨‍👩‍👧‍👦
            </button>
            <button className="action-btn" onClick={() => setShowAddFriend(true)} title="Add Friend">
              ➕
            </button>
          </div>
        </div>

        {showAddFriend && (
          <div className="add-friend-modal">
            <div className="modal-content">
              <h4>Add Friend</h4>
              <input
                type="text"
                placeholder="Friend's name or invite code..."
                value={friendName}
                onChange={(e) => {
                  setFriendName(e.target.value);
                  setError("");
                }}
                onKeyDown={(e) => e.key === "Enter" && handleAddFriend()}
                autoFocus
              />
              {error && <p className="error-msg">⚠️ {error}</p>}
              <div className="modal-actions">
                <button onClick={handleAddFriend} className="btn-primary">
                  Add
                </button>
                <button onClick={() => setShowAddFriend(false)} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="friends-list">
          {friends.length === 0 ? (
            <p className="empty-state">No friends yet. Add one! 👋</p>
          ) : (
            friends.map((friend) => (
              <div key={friend.socketId} className="friend-item">
                <div className="friend-info" onClick={() => handleOpenChat(friend)}>
                  <span className="friend-avatar">{friend.name[0]?.toUpperCase()}</span>
                  <span className="friend-name">{friend.name}</span>
                </div>
                <button
                  className="remove-friend-btn"
                  onClick={() => removeFriend(friend.socketId)}
                  title="Remove friend"
                >
                  ✕
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <CreateGroupModal isOpen={showCreateGroup} onClose={() => setShowCreateGroup(false)} />
    </>
  );
}
