import { useState, useRef, useEffect } from "react";
import { useStore } from "../utils/store";
import { getSocket } from "../utils/socket";
import "./GroupChatPage.css";

export default function GroupChatPage({ group }) {
  const { myName, mySocketId, messages, typingUsers, setActiveChatGroup, addMessage } = useStore();
  const [input, setInput] = useState("");
  const [typingTimeout, setTypingTimeout] = useState(null);
  const bottomRef = useRef(null);

  const chatMessages = messages[group.groupId] || [];
  const groupMembers = group.members || [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  function sendMessage() {
    const text = input.trim();
    if (!text) return;

    const socket = getSocket();
    
    // Broadcast to all group members
    socket.emit("group_message", {
      groupId: group.groupId,
      message: text,
      fromName: myName,
      fromSocketId: mySocketId,
    });

    addMessage(group.groupId, {
      from: myName,
      fromSocketId: mySocketId,
      text,
      timestamp: Date.now(),
      mine: true,
    });

    setInput("");
    socket.emit("typing", { groupId: group.groupId, isTyping: false });
    clearTimeout(typingTimeout);
  }

  function handleTyping(e) {
    setInput(e.target.value);
    const socket = getSocket();
    socket.emit("typing", { groupId: group.groupId, isTyping: true });
    clearTimeout(typingTimeout);
    const t = setTimeout(() => {
      socket.emit("typing", { groupId: group.groupId, isTyping: false });
    }, 2000);
    setTypingTimeout(t);
  }

  function formatTime(ts) {
    return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  return (
    <div className="chat-page">
      {/* Chat header */}
      <div className="chat-header">
        <button className="back-btn" onClick={() => setActiveChatGroup(null)}>← Back</button>
        <div className="chat-user-info">
          <span className="chat-avatar">👥</span>
          <div>
            <strong>{group.name}</strong>
            <span className="online-dot">● {groupMembers.length} members</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="messages-area">
        {chatMessages.length === 0 && (
          <div className="chat-empty">
            <span>👋</span>
            <p>Start the conversation in <strong>{group.name}</strong>!</p>
          </div>
        )}
        {chatMessages.map((msg, i) => (
          <div key={i} className={`message-row ${msg.mine ? "mine" : "theirs"}`}>
            {!msg.mine && <span className="msg-avatar">{msg.from[0]?.toUpperCase()}</span>}
            <div className="bubble-wrap">
              {!msg.mine && <span className="msg-sender">{msg.from}</span>}
              <div className={`bubble ${msg.mine ? "mine" : "theirs"}`}>
                <p>{msg.text}</p>
              </div>
              <span className="msg-time">{formatTime(msg.timestamp)}</span>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="chat-input-area">
        <input
          className="chat-input"
          type="text"
          placeholder={`Message ${group.name}...`}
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
