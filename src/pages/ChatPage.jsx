import { useState, useEffect, useRef } from "react";
import { useStore } from "../utils/store";
import { getSocket } from "../utils/socket";
import { FileTransfer } from "../components/FileTransfer";
import { useFileTransfer } from "../hooks/useFileTransfer";

export default function ChatPage({ user }) {
  const { myName, mySocketId, myPeerId, addMessage, messages, typingUsers, setActiveChatUser } = useStore();
  const [input, setInput] = useState("");
  const [typingTimeout, setTypingTimeout] = useState(null);
  const bottomRef = useRef(null);
  const { sendFile, transfers } = useFileTransfer(myPeerId, user.peerId);

  const chatMessages = messages[user.socketId] || [];
  const isTyping = typingUsers[user.name];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isTyping, transfers]);

  function sendMessage() {
    const text = input.trim();
    if (!text) return;

    const socket = getSocket();
    socket.emit("message", {
      toSocketId: user.socketId,
      message: text,
      fromName: myName,
      fromPeerId: myPeerId,
    });

    addMessage(user.socketId, {
      from: myName,
      text,
      timestamp: Date.now(),
      mine: true,
    });

    setInput("");
    // Stop typing indicator
    socket.emit("typing", { toSocketId: user.socketId, isTyping: false });
    clearTimeout(typingTimeout);
  }

  function handleTyping(e) {
    setInput(e.target.value);
    const socket = getSocket();
    socket.emit("typing", { toSocketId: user.socketId, isTyping: true });
    clearTimeout(typingTimeout);
    const t = setTimeout(() => {
      socket.emit("typing", { toSocketId: user.socketId, isTyping: false });
    }, 2000);
    setTypingTimeout(t);
  }

  function startCall(callType) {
    const socket = getSocket();
    socket.emit("call_request", {
      toSocketId: user.socketId,
      fromName: myName,
      fromPeerId: myPeerId,
      callType,
    });
    useStore.getState().setCallInfo(callType, user);
    useStore.getState().setCallState("outgoing");
  }

  function handleSendFile(file) {
    sendFile(file);
  }

  function formatTime(ts) {
    return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  return (
    <div className="chat-page">
      {/* Chat header */}
      <div className="chat-header">
        <button className="back-btn" onClick={() => setActiveChatUser(null)}>← Back</button>
        <div className="chat-user-info">
          <span className="chat-avatar">{user.name[0]?.toUpperCase()}</span>
          <div>
            <strong>{user.name}</strong>
            <span className="online-dot">● Online</span>
          </div>
        </div>
        <div className="call-btns">
          <button className="call-btn audio" onClick={() => startCall("audio")} title="Voice Call">
            📞
          </button>
          <button className="call-btn video" onClick={() => startCall("video")} title="Video Call">
            📹
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="messages-area">
        {chatMessages.length === 0 && (
          <div className="chat-empty">
            <span>👋</span>
            <p>Say hi to <strong>{user.name}</strong>!</p>
          </div>
        )}
        {chatMessages.map((msg, i) => (
          <div key={i} className={`message-row ${msg.mine ? "mine" : "theirs"}`}>
            {!msg.mine && <span className="msg-avatar">{user.name[0]?.toUpperCase()}</span>}
            <div className="bubble-wrap">
              <div className={`bubble ${msg.mine ? "mine" : "theirs"}`}>
                <p>{msg.text}</p>
              </div>
              <span className="msg-time">{formatTime(msg.timestamp)}</span>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="message-row theirs">
            <span className="msg-avatar">{user.name[0]?.toUpperCase()}</span>
            <div className="typing-indicator">
              <span /><span /><span />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* File transfers section */}
      {Object.keys(transfers).length > 0 && (
        <div className="chat-transfers">
          <FileTransfer transfers={transfers} onSendFile={handleSendFile} />
        </div>
      )}

      {/* Input area */}
      <div className="chat-input-area">
        <FileTransfer transfers={transfers} onSendFile={handleSendFile} />
        <input
          className="chat-input"
          type="text"
          placeholder={`Message ${user.name}...`}
          value={input}
          onChange={handleTyping}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          maxLength={1000}
        />
        <button className="send-btn" onClick={sendMessage} disabled={!input.trim()}>
          Send ➤
        </button>
      </div>
    </div>
  );
}
