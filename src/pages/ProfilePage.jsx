import { useState } from "react";
import { connectSocket, getSocket } from "../utils/socket";
import { useStore } from "../utils/store";

export default function ProfilePage() {
  const { setProfile, setRegistered, setInviteCode } = useStore();
  const [name, setName] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSubmit() {
    const trimmed = name.trim();
    if (!trimmed || trimmed.length < 2) { setError("Name must be at least 2 characters."); return; }
    if (trimmed.length > 24) { setError("Name must be 24 characters or less."); return; }
    if (!/^[a-zA-Z0-9_ ]+$/.test(trimmed)) { setError("Only letters, numbers, spaces, and underscores."); return; }

    setLoading(true);
    setError("");

    // Generate a random peerId
    const peerId = `connectly-${Math.random().toString(36).slice(2, 10)}`;

    const socket = connectSocket();

    socket.once("register_success", (data) => {
      setProfile(trimmed, isPublic);
      setRegistered({ name: data.name, peerId: data.peerId, socketId: data.socketId });

      // If private, get invite code
      if (!isPublic) {
        socket.emit("generate_invite");
        socket.once("invite_code", ({ code }) => {
          setInviteCode(code);
        });
      }
      setLoading(false);
    });

    socket.once("register_error", ({ message }) => {
      setError(message);
      setLoading(false);
    });

    socket.emit("register", { name: trimmed, isPublic, peerId });
  }

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-header">
          <span className="profile-emoji">🙋</span>
          <h2>Set Up Your Profile</h2>
          <p>No account needed — just pick a name and go!</p>
        </div>

        <div className="profile-form">
          <label className="field-label">Your Display Name</label>
          <input
            className="text-input"
            type="text"
            placeholder="e.g. Alex, CoolDude99..."
            value={name}
            maxLength={24}
            onChange={(e) => { setName(e.target.value); setError(""); }}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />
          <span className="char-count">{name.length}/24</span>

          <label className="field-label mt">Visibility</label>
          <div className="visibility-options">
            <button
              className={`vis-btn ${isPublic ? "active" : ""}`}
              onClick={() => setIsPublic(true)}
            >
              <span>🌍</span>
              <div>
                <strong>Public</strong>
                <p>Anyone can search & find you</p>
              </div>
            </button>
            <button
              className={`vis-btn ${!isPublic ? "active" : ""}`}
              onClick={() => setIsPublic(false)}
            >
              <span>🔒</span>
              <div>
                <strong>Private</strong>
                <p>Only people with your invite code can reach you</p>
              </div>
            </button>
          </div>

          {error && <p className="error-msg">⚠️ {error}</p>}

          <button
            className={`enter-btn ${loading ? "loading" : ""}`}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Connecting..." : "Start Chatting →"}
          </button>
        </div>
      </div>
    </div>
  );
}
