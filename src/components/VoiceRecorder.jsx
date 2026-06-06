import { useState, useRef, useEffect } from "react";
import "./VoiceRecorder.css";

export default function VoiceRecorder({ onSendVoice, disabled = false }) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const mediaRecorderRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const playbackRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Setup audio context for visualization
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      source.connect(analyserRef.current);

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];
      setDuration(0);
      setRecordedBlob(null);

      mediaRecorder.ondataavailable = (e) => {
        chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setRecordedBlob(blob);
        stream.getTracks().forEach((track) => track.stop());
        if (timerRef.current) clearInterval(timerRef.current);
      };

      mediaRecorder.start();
      setIsRecording(true);

      // Start timer
      timerRef.current = setInterval(() => {
        setDuration((d) => d + 1);
      }, 1000);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      alert("Please allow microphone access to record voice messages");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const sendVoiceMessage = () => {
    if (recordedBlob && onSendVoice) {
      onSendVoice(recordedBlob, duration);
      setRecordedBlob(null);
      setDuration(0);
    }
  };

  const cancelRecording = () => {
    if (isRecording) {
      stopRecording();
    }
    setRecordedBlob(null);
    setDuration(0);
  };

  const togglePlayback = () => {
    if (!playbackRef.current) {
      playbackRef.current = new Audio(URL.createObjectURL(recordedBlob));
      playbackRef.current.onended = () => setIsPlaying(false);
    }

    if (isPlaying) {
      playbackRef.current.pause();
      setIsPlaying(false);
    } else {
      playbackRef.current.play();
      setIsPlaying(true);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Recording UI
  if (isRecording) {
    return (
      <div className="voice-recorder-active">
        <div className="recording-indicator">
          <span className="recording-dot" />
          <span className="recording-text">Recording...</span>
          <span className="recording-time">{formatTime(duration)}</span>
        </div>
        <div className="recording-controls">
          <button className="cancel-btn" onClick={cancelRecording} title="Cancel">
            ✕
          </button>
          <button className="stop-btn" onClick={stopRecording} title="Stop Recording">
            ⏹️
          </button>
        </div>
      </div>
    );
  }

  // Preview UI
  if (recordedBlob) {
    return (
      <div className="voice-recorder-preview">
        <div className="preview-info">
          <button 
            className={`play-btn ${isPlaying ? "playing" : ""}`}
            onClick={togglePlayback}
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? "⏸️" : "▶️"}
          </button>
          <span className="preview-duration">{formatTime(duration)}</span>
        </div>
        <div className="preview-controls">
          <button className="cancel-btn" onClick={cancelRecording} title="Delete">
            🗑️
          </button>
          <button className="send-btn" onClick={sendVoiceMessage} title="Send Voice Message">
            📤
          </button>
        </div>
      </div>
    );
  }

  // Record button
  return (
    <button
      className="voice-record-btn"
      onClick={startRecording}
      disabled={disabled}
      title="Record Voice Message"
    >
      🎙️
    </button>
  );
}
