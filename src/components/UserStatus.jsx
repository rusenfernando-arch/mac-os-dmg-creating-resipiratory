import { useEffect } from "react";
import { useStore } from "../utils/store";
import { getSocket } from "../utils/socket";
import "./UserStatus.css";

export default function UserStatus({ socketId, userName, showLabel = true }) {
  const { userStatus, setUserStatus } = useStore();
  const status = userStatus[socketId] || "online";

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    // Listen for status changes
    socket.on("user_status_changed", ({ socketId: changedId, status: newStatus }) => {
      if (changedId === socketId) {
        setUserStatus(changedId, newStatus);
      }
    });

    return () => {
      socket.off("user_status_changed");
    };
  }, [socketId, setUserStatus]);

  const getStatusColor = () => {
    switch (status) {
      case "online":
        return "#25D366";
      case "away":
        return "#FDD835";
      case "offline":
        return "#667781";
      default:
        return "#25D366";
    }
  };

  const getStatusLabel = () => {
    switch (status) {
      case "online":
        return "Online";
      case "away":
        return "Away";
      case "offline":
        return "Offline";
      default:
        return "Unknown";
    }
  };

  return (
    <div className="user-status">
      <span 
        className="status-dot" 
        style={{ backgroundColor: getStatusColor() }}
        title={getStatusLabel()}
      />
      {showLabel && <span className="status-label">{getStatusLabel()}</span>}
    </div>
  );
}
