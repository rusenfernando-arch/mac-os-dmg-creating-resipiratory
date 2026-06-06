import { useEffect, useRef } from "react";

export function VideoStream({ stream, isLocal = false, userName = "You" }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className={`video-container ${isLocal ? "local" : "remote"}`}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={isLocal}
        className="video-element"
      />
      <div className="video-label">
        {isLocal ? "📷 You" : `📹 ${userName}`}
      </div>
    </div>
  );
}

export function AudioStream({ stream }) {
  const audioRef = useRef(null);

  useEffect(() => {
    if (audioRef.current && stream) {
      audioRef.current.srcObject = stream;
    }
  }, [stream]);

  return <audio ref={audioRef} autoPlay playsInline />;
}
