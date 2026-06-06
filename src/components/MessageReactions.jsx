import { useState } from "react";
import "./MessageReactions.css";

const REACTION_EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🔥", "🎉", "✨"];

export default function MessageReactions({ messageId, reactions = {}, onAddReaction, onRemoveReaction, myName }) {
  const [showPicker, setShowPicker] = useState(false);
  const [hoveredReaction, setHoveredReaction] = useState(null);

  const handleReactionClick = (emoji) => {
    const reactionKey = `${emoji}_${myName}`;
    if (reactions[emoji]?.includes(myName)) {
      onRemoveReaction(messageId, emoji, myName);
    } else {
      onAddReaction(messageId, emoji, myName);
    }
    setShowPicker(false);
  };

  const getReactionUsers = (emoji) => {
    return reactions[emoji] || [];
  };

  return (
    <div className="message-reactions-container">
      {/* Display reactions */}
      <div className="reactions-display">
        {Object.entries(reactions).map(([emoji, users]) => (
          <button
            key={emoji}
            className={`reaction-badge ${users.includes(myName) ? "active" : ""}`}
            onClick={() => handleReactionClick(emoji)}
            onMouseEnter={() => setHoveredReaction(emoji)}
            onMouseLeave={() => setHoveredReaction(null)}
            title={`${users.join(", ")}`}
          >
            <span className="reaction-emoji">{emoji}</span>
            <span className="reaction-count">{users.length}</span>
            {hoveredReaction === emoji && (
              <div className="reaction-tooltip">
                {users.join(", ")}
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Reaction picker button */}
      <div className="reaction-picker-wrapper">
        <button
          className="reaction-add-btn"
          onClick={() => setShowPicker(!showPicker)}
          title="Add reaction"
        >
          😊
        </button>

        {showPicker && (
          <div className="reaction-picker">
            {REACTION_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                className="picker-emoji"
                onClick={() => handleReactionClick(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
