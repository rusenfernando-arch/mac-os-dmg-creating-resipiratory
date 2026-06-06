import { useState } from "react";
import { useStore } from "../utils/store";

export function CreateGroupModal({ isOpen, onClose }) {
  const { friends, createGroup } = useStore();
  const [groupName, setGroupName] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [error, setError] = useState("");

  function toggleMember(socketId) {
    setSelectedMembers((prev) =>
      prev.includes(socketId) ? prev.filter((id) => id !== socketId) : [...prev, socketId]
    );
  }

  function handleCreateGroup() {
    if (!groupName.trim()) {
      setError("Enter a group name");
      return;
    }
    if (selectedMembers.length === 0) {
      setError("Add at least one member");
      return;
    }

    createGroup(groupName, selectedMembers);
    setGroupName("");
    setSelectedMembers([]);
    setError("");
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-header">
          <h3>Create Group 👥</h3>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          <label>Group Name</label>
          <input
            type="text"
            placeholder="e.g., Gaming Squad, Study Group..."
            value={groupName}
            onChange={(e) => {
              setGroupName(e.target.value);
              setError("");
            }}
          />

          <label style={{ marginTop: "16px" }}>Select Members ({selectedMembers.length})</label>
          <div className="members-list">
            {friends.length === 0 ? (
              <p className="no-friends">Add friends first to create a group</p>
            ) : (
              friends.map((friend) => (
                <label key={friend.socketId} className="member-checkbox">
                  <input
                    type="checkbox"
                    checked={selectedMembers.includes(friend.socketId)}
                    onChange={() => toggleMember(friend.socketId)}
                  />
                  <span className="member-avatar">{friend.name[0]?.toUpperCase()}</span>
                  <span>{friend.name}</span>
                </label>
              ))
            )}
          </div>

          {error && <p className="error-msg">⚠️ {error}</p>}
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-create" onClick={handleCreateGroup}>
            Create Group
          </button>
        </div>
      </div>
    </div>
  );
}
