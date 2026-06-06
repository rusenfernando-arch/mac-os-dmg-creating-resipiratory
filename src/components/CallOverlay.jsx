import { useEffect, useState } from "react";
import { useStore } from "../utils/store";
import { getSocket } from "../utils/socket";
import { usePeerConnection } from "../hooks/usePeerConnection";
import { VideoStream, AudioStream } from "./VideoStream";
import CallControls from "./CallControls";

export default function CallOverlay() {
  const { callState, callType, callUser, localStream, remoteStream, clearCall } = useStore();
  const socket = getSocket();
  const { makeCall, answerCall, rejectCall: peerRejectCall, endCall: peerEndCall } = usePeerConnection();
  const [callDuration, setCallDuration] = useState(0);

  // Timer for active calls
  useEffect(() => {
    if (callState !== "active") return;
    const interval = setInterval(() => setCallDuration((d) => d + 1), 1000);
    return () => clearInterval(interval);
  }, [callState]);

  if (!callState || !callUser) return null;

  function handleAcceptCall() {
    socket.emit("call_response", {
      toSocketId: callUser.socketId,
      accepted: true,
      fromPeerId: useStore.getState().myPeerId,
    });
    useStore.getState().setCallState("active");
    // Start answering the call with WebRTC
    answerCall(callType);
  }

  function handleRejectCall() {
    socket.emit("call_response", {
      toSocketId: callUser.socketId,
      accepted: false,
    });
    peerRejectCall();
    clearCall();
  }

  function handleEndCall() {
    socket.emit("end_call", { toSocketId: callUser.socketId });
    peerEndCall();
    clearCall();
  }

  function handleOutgoingCall() {
    // Make the actual WebRTC call
    makeCall(callUser.peerId, callType);
  }

  // Auto-start outgoing calls
  useEffect(() => {
    if (callState === "outgoing" && !localStream) {
      handleOutgoingCall();
    }
  }, [callState]);

  function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }

  const isVideo = callType === "video";

  return (
    <div className="call-overlay">
      {/* Video streams (only show during active calls) */}
      {callState === "active" && isVideo && (
        <div className="call-video-area">
          {remoteStream && <VideoStream stream={remoteStream} isLocal={false} userName={callUser.name} />}
          {localStream && <VideoStream stream={localStream} isLocal={true} />}
          {!remoteStream && localStream && (
            <div className="video-waiting">
              <div className="spinner" />
              <p>Connecting {callUser.name}...</p>
            </div>
          )}
        </div>
      )}

      {/* Audio stream for voice calls */}
      {callState === "active" && !isVideo && remoteStream && (
        <AudioStream stream={remoteStream} />
      )}

      {/* Call UI Card */}
      <div className={`call-card ${callState === "active" && isVideo ? "mini" : ""}`}>
        {callState === "active" && isVideo ? (
          // Mini card for video calls
          <div className="call-mini-info">
            <span className="call-duration">⏱ {formatDuration(callDuration)}</span>
            <CallControls callType={callType} onEndCall={handleEndCall} />
          </div>
        ) : (
          // Full card for incoming/outgoing/audio calls
          <>
            <div className="call-avatar-big">{callUser.name[0]?.toUpperCase()}</div>
            <h3>{callUser.name}</h3>
            <p className="call-status">
              {callState === "incoming" &&
                `Incoming ${isVideo ? "📹 Video" : "📞 Voice"} Call...`}
              {callState === "outgoing" &&
                `Calling... ${isVideo ? "📹" : "📞"}`}
              {callState === "active" && !isVideo &&
                `${isVideo ? "📹" : "📞"} In Call · ${formatDuration(callDuration)}`}
            </p>

            {callState === "incoming" && (
              <div className="call-actions">
                <button className="call-accept" onClick={handleAcceptCall}>
                  ✅ Accept
                </button>
                <button className="call-reject" onClick={handleRejectCall}>
                  ❌ Decline
                </button>
              </div>
            )}
            {callState === "outgoing" && (
              <div className="call-actions">
                <button className="call-reject" onClick={handleEndCall}>
                  ❌ Cancel
                </button>
              </div>
            )}
            {callState === "active" && !isVideo && (
              <div className="call-actions">
                <button className="call-reject" onClick={handleEndCall}>
                  📵 End Call
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
