import { useState, useRef, useEffect } from "react";
import { useStore } from "../utils/store";
import "./ScreenShare.css";

export default function ScreenShare({ onScreenShareStart, onScreenShareStop }) {
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [screenStream, setScreenStream] = useState(null);
  const screenVideoRef = useRef(null);

  const startScreenShare = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          cursor: "always",
        },
        audio: false,
      });

      setScreenStream(stream);
      setIsScreenSharing(true);

      // Display screen in video element
      if (screenVideoRef.current) {
        screenVideoRef.current.srcObject = stream;
      }

      // Notify parent component
      onScreenShareStart?.(stream);

      // Handle when user stops sharing from browser UI
      stream.getTracks()[0].onended = () => {
        stopScreenShare();
      };
    } catch (error) {
      if (error.name !== "NotAllowedError") {
        console.error("Error starting screen share:", error);
      }
    }
  };

  const stopScreenShare = () => {
    if (screenStream) {
      screenStream.getTracks().forEach((track) => track.stop());
      setScreenStream(null);
      setIsScreenSharing(false);
      onScreenShareStop?.();
    }
  };

  const toggleScreenShare = () => {
    if (isScreenSharing) {
      stopScreenShare();
    } else {
      startScreenShare();
    }
  };

  return (
    <div className="screen-share-container">
      <button
        className={`screen-share-btn ${isScreenSharing ? "active" : ""}`}
        onClick={toggleScreenShare}
        title={isScreenSharing ? "Stop sharing screen" : "Share screen"}
      >
        {isScreenSharing ? "🛑" : "🖥️"}
      </button>

      {isScreenSharing && (
        <div className="screen-share-preview">
          <video
            ref={screenVideoRef}
            autoPlay
            playsInline
            className="screen-video"
          />
          <div className="screen-share-indicator">
            <span className="indicator-dot" />
            <span className="indicator-text">Sharing Screen</span>
          </div>
        </div>
      )}
    </div>
  );
}
