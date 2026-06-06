import "./ReadReceipts.css";

export default function ReadReceipts({ status = "sent", readBy = [] }) {
  const getStatusIcon = () => {
    switch (status) {
      case "sending":
        return "⏳";
      case "sent":
        return "✓";
      case "delivered":
        return "✓✓";
      case "read":
        return "✓✓";
      default:
        return "✓";
    }
  };

  const getStatusLabel = () => {
    switch (status) {
      case "sending":
        return "Sending...";
      case "sent":
        return "Sent";
      case "delivered":
        return "Delivered";
      case "read":
        return `Read by ${readBy.length > 0 ? readBy.join(", ") : ""}`;
      default:
        return "Sent";
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case "sending":
        return "#667781";
      case "sent":
        return "#667781";
      case "delivered":
        return "#667781";
      case "read":
        return "#25D366";
      default:
        return "#667781";
    }
  };

  return (
    <div 
      className={`read-receipt ${status}`}
      title={getStatusLabel()}
      style={{ color: getStatusColor() }}
    >
      <span className="receipt-icon">{getStatusIcon()}</span>
      {readBy.length > 0 && status === "read" && (
        <span className="read-avatars">
          {readBy.slice(0, 2).map((name, i) => (
            <span key={i} className="read-avatar" title={name}>
              {name[0]?.toUpperCase()}
            </span>
          ))}
          {readBy.length > 2 && (
            <span className="read-more">+{readBy.length - 2}</span>
          )}
        </span>
      )}
    </div>
  );
}
