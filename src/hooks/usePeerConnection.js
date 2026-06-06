import { useEffect, useRef } from "react";
import Peer from "peerjs";
import { useStore } from "../utils/store";

export function usePeerConnection() {
  const peerRef = useRef(null);
  const callRef = useRef(null);
  const { myPeerId, setStreams, clearCall } = useStore();

  useEffect(() => {
    if (!myPeerId || peerRef.current) return;

    // Use PeerJS cloud (0.peerjs.com) — free, reliable, no setup needed.
    // peerjs-server.herokuapp.com was on Heroku free tier which shut down.
    peerRef.current = new Peer(myPeerId, {
      host: "0.peerjs.com",
      port: 443,
      path: "/",
      secure: true,
      debug: 0,
      config: {
        iceServers: [
          // Google STUN (NAT traversal)
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun1.l.google.com:19302" },
          // Cloudflare STUN (fallback)
          { urls: "stun:stun.cloudflare.com:3478" },
          // Public TURN servers (relay fallback for strict NATs)
          {
            urls: "turn:openrelay.metered.ca:80",
            username: "openrelayproject",
            credential: "openrelayproject",
          },
          {
            urls: "turn:openrelay.metered.ca:443",
            username: "openrelayproject",
            credential: "openrelayproject",
          },
        ],
      },
    });

    peerRef.current.on("call", (call) => {
      callRef.current = call;
    });

    peerRef.current.on("error", (err) => {
      console.error("[PeerJS] error:", err.type, err.message);
    });

    return () => {
      if (peerRef.current && !peerRef.current.destroyed) {
        peerRef.current.destroy();
        peerRef.current = null;
      }
    };
  }, [myPeerId]);

  async function makeCall(remotePeerId, callType) {
    if (!peerRef.current || !remotePeerId) return;

    try {
      const constraints =
        callType === "video"
          ? { video: true, audio: true }
          : { audio: true, video: false };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      const call = peerRef.current.call(remotePeerId, stream);
      callRef.current = call;

      call.on("stream", (remoteStream) => {
        setStreams({ local: stream, remote: remoteStream });
      });

      call.on("close", () => {
        stream.getTracks().forEach((t) => t.stop());
        clearCall();
      });

      call.on("error", (err) => {
        console.error("[PeerJS] call error:", err);
        stream.getTracks().forEach((t) => t.stop());
        clearCall();
      });
    } catch (err) {
      console.error("[PeerJS] getUserMedia error:", err);
    }
  }

  async function answerCall(callType) {
    if (!callRef.current) return;

    try {
      const constraints =
        callType === "video"
          ? { video: true, audio: true }
          : { audio: true, video: false };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      callRef.current.answer(stream);

      callRef.current.on("stream", (remoteStream) => {
        setStreams({ local: stream, remote: remoteStream });
      });

      callRef.current.on("close", () => {
        stream.getTracks().forEach((t) => t.stop());
        clearCall();
      });
    } catch (err) {
      console.error("[PeerJS] answerCall error:", err);
    }
  }

  function hangUp() {
    if (callRef.current) {
      callRef.current.close();
      callRef.current = null;
    }
    clearCall();
  }

  return { makeCall, answerCall, hangUp, peer: peerRef.current };
}
