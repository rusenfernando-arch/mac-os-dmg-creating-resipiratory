import { useState } from "react";
import { useStore } from "../utils/store";
import "./GroupChatModal.css";

export default function GroupChatModal({ isOpen, onClose, onCreateGroup }) {
  const { friends } = useStore();
  const [groupName, setGroupName] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [error, setError] = useState("");

  const handleToggleMember = (socketId) => {
    setSelectedMembers((prev) =>
      prev.includes(socketId)
        ? prev.filter((id) => id !== socketId)
        : [...prev, socketId]
    );
  };

  const handleCreateGroup = () => {
    setError("");
    
    if (!groupName.trim()) {
      setError("Group name is required");
      return;
    }

    if (selectedMembers.length === 0) {
      setError("Select at least one member");
      return;
    }

    onCreateGroup(groupName.trim(), selectedMembers);
    setGroupName("");
    setSelectedMembers([]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="group-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Create Group Chat</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label>Group Name</label>
            <input
              type="text"
              placeholder="Enter group name..."
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              maxLength={50}
              className="group-input"
            />
            <span className="char-count">{groupName.length}/50</span>
          </div>

          <div className="form-group">
            <label>Select Members ({selectedMembers.length})</label>
            <div className="members-list">
              {friends.length === 0 ? (
                <p className="no-friends">No friends to add. Add friends first!</p>
              ) : (
                friends.map((friend) => (
                  <label key={friend.socketId} className="member-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes(friend.socketId)}
                      onChange={() => handleToggleMember(friend.socketId)}
                    />
                    <span className="member-avatar">{friend.name[0]?.toUpperCase()}</span>
                    <span className="member-name">{friend.name}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          {error && <p className="error-msg">⚠️ {error}</p>}
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button 
            className="btn-primary" 
            onClick={handleCreateGroup}
            disabled={!groupName.trim() || selectedMembers.length === 0}
          >
            Create Group
          </button>
        </div>
      </div>
    </div>
  );
}
