import { useStore } from "../utils/store";
import "./CallControls.css";

export default function CallControls({ callType, onEndCall }) {
  const { isMuted, isVideoOff, setMuted, setVideoOff } = useStore();

  const toggleMute = () => {
    setMuted(!isMuted);
  };

  const toggleVideo = () => {
    if (callType === "video") {
      setVideoOff(!isVideoOff);
    }
  };

  return (
    <div className="call-controls">
      <button 
        className={`control-btn ${isMuted ? 'active' : ''}`}
        onClick={toggleMute}
        title={isMuted ? "Unmute" : "Mute"}
      >
        {isMuted ? '🔇' : '🎤'}
      </button>
      
      {callType === "video" && (
        <button 
          className={`control-btn ${isVideoOff ? 'active' : ''}`}
          onClick={toggleVideo}
          title={isVideoOff ? "Turn on camera" : "Turn off camera"}
        >
          {isVideoOff ? '📹' : '📷'}
        </button>
      )}
      
      <button 
        className="control-btn end-call"
        onClick={onEndCall}
        title="End Call"
      >
        ☎️
      </button>
    </div>
  );
}
