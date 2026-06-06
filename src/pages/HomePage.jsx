import { useState } from "react";
import { useStore } from "../utils/store";
import { SERVER_URL } from "../utils/socket";
import { getSocket } from "../utils/socket";
import { FriendsList } from "../components/FriendsList";
import { RecentChats } from "../components/RecentChats";
import GroupsPanel from "../components/GroupsPanel";

export default function HomePage() {
  const { myName, isPublic, inviteCode, setSearchResults, searchResults, setActiveChatUser, mySocketId, addFriend, theme, toggleTheme } = useStore();
  const [query, setQuery] = useState("");
  const [inviteInput, setInviteInput] = useState("");
  const [tab, setTab] = useState("friends"); // 'friends' | 'search' | 'invite' | 'groups'
  const [searching, setSearching] = useState(false);
  const [inviteError, setInviteError] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleSearch() {
    if (!query.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(`${SERVER_URL}/search/${encodeURIComponent(query.trim())}`);
      const data = await res.json();
      setSearchResults(data.filter((u) => u.socketId !== mySocketId));
    } catch {
      setSearchResults([]);
    }
    setSearching(false);
  }

  function handleResolveInvite() {
    setInviteError("");
    const socket = getSocket();
    socket.emit("resolve_invite", { code: inviteInput.trim() });
    socket.once("invite_resolved", (user) => {
      addFriend(user.name, user.socketId, user.peerId);
      setInviteInput("");
      setTab("friends");
    });
    socket.once("invite_error", ({ message }) => {
      setInviteError(message);
    });
  }

  function copyInviteCode() {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleAddFromSearch(user) {
    addFriend(user.name, user.socketId, user.peerId);
    setQuery("");
    setSearchResults([]);
    setTab("friends");
  }

  function handleThemeToggle() {
    toggleTheme();
  }

  return (
    <div className="home-page">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span className="logo-small">💬 Connectly</span>
            <button className="theme-toggle-btn" onClick={handleThemeToggle} title="Toggle Dark Mode">
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
          </div>
          <div className="my-profile-badge">
            <span className="avatar">{myName[0]?.toUpperCase()}</span>
            <div>
              <strong>{myName}</strong>
              <span className={`badge ${isPublic ? "public" : "private"}`}>
                {isPublic ? "🌍 Public" : "🔒 Private"}
              </span>
            </div>
          </div>

          {!isPublic && inviteCode && (
            <div className="invite-box">
              <p className="invite-label">Your Invite Code</p>
              <div className="invite-code-row">
                <code className="invite-code">{inviteCode.slice(0, 16)}...</code>
                <button className="copy-btn" onClick={copyInviteCode}>
                  {copied ? "✅ Copied!" : "📋 Copy"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button className={`tab ${tab === "friends" ? "active" : ""}`} onClick={() => setTab("friends")}>
            👥 Friends
          </button>
          <button className={`tab ${tab === "search" ? "active" : ""}`} onClick={() => setTab("search")}>
            🔍 Search
          </button>
          <button className={`tab ${tab === "invite" ? "active" : ""}`} onClick={() => setTab("invite")}>
            🔗 Invite
          </button>
          <button className={`tab ${tab === "groups" ? "active" : ""}`} onClick={() => setTab("groups")}>
            👥 Groups
          </button>
        </div>

        {/* Tab Content */}
        {tab === "friends" && (
          <FriendsList onSelectChat={() => {}} />
        )}

        {tab === "search" && (
          <div className="search-section">
            <div className="search-row">
              <input
                className="search-input"
                type="text"
                placeholder="Search by name..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
              <button className="search-btn" onClick={handleSearch} disabled={searching}>
                {searching ? "..." : "Go"}
              </button>
            </div>
            <div className="search-results">
              {searchResults.length === 0 && query && !searching && (
                <p className="no-results">No public users found for "{query}"</p>
              )}
              {searchResults.map((user) => (
                <div key={user.socketId} className="search-result-item">
                  <span className="user-avatar">{user.name[0]?.toUpperCase()}</span>
                  <span className="user-name">{user.name}</span>
                  <button className="add-btn" onClick={() => handleAddFromSearch(user)}>
                    ➕ Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "invite" && (
          <div className="invite-section">
            <p className="invite-hint">Have a friend's invite code? Paste it below to add them.</p>
            <input
              className="text-input"
              type="text"
              placeholder="Paste invite code..."
              value={inviteInput}
              onChange={(e) => { setInviteInput(e.target.value); setInviteError(""); }}
            />
            {inviteError && <p className="error-msg">⚠️ {inviteError}</p>}
            <button className="enter-btn small" onClick={handleResolveInvite}>
              Add Friend →
            </button>
          </div>
        )}

        {tab === "groups" && (
          <GroupsPanel onSelectChat={() => {}} />
        )}
      </div>

      {/* Main area - Recent Chats or Empty State */}
      <div className="main-area">
        {tab === "friends" || tab === "search" || tab === "invite" ? (
          <RecentChats onSelectChat={() => {}} />
        ) : (
          <div className="empty-state">
            <span className="empty-icon">👥</span>
            <h3>No group selected</h3>
            <p>Select a group from the list to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
}
