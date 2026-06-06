import { useState } from "react";
import { useStore } from "../utils/store";
import { getSocket } from "../utils/socket";
import GroupChatModal from "./GroupChatModal";
import "./GroupsPanel.css";

export default function GroupsPanel({ onSelectGroup }) {
  const { groups, setActiveChatGroup, deleteGroup, mySocketId } = useStore();
  const [showModal, setShowModal] = useState(false);

  const handleCreateGroup = (groupName, memberIds) => {
    const socket = getSocket();
    socket.emit("create_group", { groupName, memberIds });
    setShowModal(false);
  };

  const handleSelectGroup = (group) => {
    setActiveChatGroup(group);
    onSelectGroup();
  };

  const handleDeleteGroup = (groupId, e) => {
    e.stopPropagation();
    if (window.confirm("Delete this group?")) {
      deleteGroup(groupId);
    }
  };

  return (
    <div className="groups-panel">
      <div className="groups-header">
        <h3>👥 Groups ({groups.length})</h3>
        <button 
          className="add-group-btn" 
          onClick={() => setShowModal(true)}
          title="Create Group"
        >
          ➕
        </button>
      </div>

      <div className="groups-list">
        {groups.length === 0 ? (
          <p className="empty-state">No groups yet. Create one to get started!</p>
        ) : (
          groups.map((group) => (
            <div 
              key={group.groupId} 
              className="group-item"
              onClick={() => handleSelectGroup(group)}
            >
              <span className="group-avatar">👥</span>
              <div className="group-info">
                <strong>{group.name}</strong>
                <span className="group-members">{group.members?.length || 0} members</span>
              </div>
              <button 
                className="delete-group-btn"
                onClick={(e) => handleDeleteGroup(group.groupId, e)}
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>

      <GroupChatModal 
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onCreateGroup={handleCreateGroup}
      />
    </div>
  );
}
