import { useState, useRef } from "react";

export function FileTransfer({ transfers, onSendFile }) {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (file) {
      onSendFile(file);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleDrag(e) {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      onSendFile(file);
    }
  }

  const transferList = Object.entries(transfers);

  return (
    <div className="file-transfer-container">
      {/* File input area */}
      <div
        className={`file-input-zone ${dragActive ? "active" : ""}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          style={{ display: "none" }}
        />
        <button
          className="file-select-btn"
          onClick={() => fileInputRef.current?.click()}
          title="Send a file"
        >
          📎
        </button>
        <span className="file-hint">or drag & drop</span>
      </div>

      {/* Active transfers */}
      {transferList.length > 0 && (
        <div className="transfers-list">
          {transferList.map(([fileId, transfer]) => (
            <FileTransferItem key={fileId} fileId={fileId} transfer={transfer} />
          ))}
        </div>
      )}
    </div>
  );
}

function FileTransferItem({ fileId, transfer }) {
  const formatBytes = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const formatTime = (seconds) => {
    if (seconds < 60) return seconds + "s";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const isComplete = transfer.status === "sent" || transfer.status === "received";

  return (
    <div className={`transfer-item ${transfer.status}`}>
      {/* Animated progress rectangle */}
      <div className={`progress-box ${isComplete ? "complete" : "animating"}`}>
        <div className="progress-bar-bg">
          <div
            className="progress-bar-fill"
            style={{ width: `${transfer.progress}%` }}
          />
        </div>

        {/* Center content */}
        <div className="progress-content">
          <div className="file-name">{transfer.fileName}</div>

          {transfer.status === "sending" && (
            <>
              <div className="progress-percent">{transfer.progress}%</div>
              <div className="progress-info">
                <span className="eta">⏱ {formatTime(transfer.eta || 0)}</span>
                <span className="speed">{transfer.speed} MB/s</span>
              </div>
            </>
          )}

          {transfer.status === "receiving" && (
            <>
              <div className="progress-percent">{transfer.progress}%</div>
              <div className="progress-info">
                <span className="size">
                  {formatBytes(transfer.sentBytes || 0)} / {formatBytes(transfer.fileSize)}
                </span>
              </div>
            </>
          )}

          {transfer.status === "sent" && (
            <div className="status-badge sent">✅ Sent</div>
          )}

          {transfer.status === "received" && (
            <div className="status-badge received">✅ Received (Downloading...)</div>
          )}
        </div>
      </div>
    </div>
  );
}
