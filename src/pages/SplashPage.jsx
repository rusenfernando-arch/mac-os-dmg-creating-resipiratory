import { useState } from "react";
import { useStore } from "../utils/store";

export default function SplashPage() {
  const setVerified = useStore((s) => s.setVerified);
  const [ageChecked, setAgeChecked] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleEnter() {
    if (!ageChecked) {
      setError("You must confirm you are 18 or older.");
      return;
    }
    setLoading(true);
    setTimeout(() => setVerified(true), 600);
  }

  return (
    <div className="splash-page">
      <div className="splash-card">
        <div className="splash-logo">
          <span className="logo-icon">💬</span>
          <h1 className="logo-text">Connectly</h1>
          <p className="logo-sub">Talk. Chat. Connect.</p>
        </div>

        <div className="splash-form">
          <div className="age-check">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={ageChecked}
                onChange={(e) => { setAgeChecked(e.target.checked); setError(""); }}
              />
              <span className="checkmark" />
              <span className="checkbox-text">
                I confirm that I am <strong>18 years or older</strong>
              </span>
            </label>
          </div>

          {error && <p className="error-msg">⚠️ {error}</p>}

          <button
            className={`enter-btn ${loading ? "loading" : ""}`}
            onClick={handleEnter}
            disabled={loading}
          >
            {loading ? "Entering..." : "Enter Connectly →"}
          </button>
        </div>

        <p className="splash-footer">No account needed. No data stored.</p>
      </div>
    </div>
  );
}
