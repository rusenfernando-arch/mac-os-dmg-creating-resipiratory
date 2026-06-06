# 💬 Connectly

A peer-to-peer chat & video call desktop app for Windows, built with **Tauri + React + Socket.io + PeerJS**.

No sign-in required. Just verify your age, pick a name, and start chatting.

---

## ✨ Features

- 🔒 **Age verification** (18+) + hCaptcha bot check
- 🙋 **No account needed** — just pick a display name
- 🌍 **Public profiles** — searchable by name
- 🔐 **Private profiles** — share invite codes to connect
- 💬 **Real-time text chat** with typing indicators
- 📞 **Voice & video call** support (PeerJS WebRTC)
- 🎨 **WhatsApp-inspired colorful UI**

---

## 🗂 Project Structure

```
connectly/
├── server/          ← Node.js signaling server (deploy to Render)
│   ├── server.js
│   └── package.json
├── src/             ← React frontend
│   ├── pages/
│   │   ├── SplashPage.jsx     ← Age check + CAPTCHA
│   │   ├── ProfilePage.jsx    ← Name + visibility setup
│   │   ├── HomePage.jsx       ← Search + invite codes
│   │   └── ChatPage.jsx       ← Real-time chat + call buttons
│   ├── components/
│   │   └── CallOverlay.jsx    ← Incoming/outgoing call UI
│   ├── hooks/
│   │   └── useSocketEvents.js ← Socket event listeners
│   ├── utils/
│   │   ├── socket.js          ← Socket.io client
│   │   └── store.js           ← Zustand global state
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
├── src-tauri/       ← Rust/Tauri config
│   ├── src/main.rs
│   ├── tauri.conf.json
│   └── Cargo.toml
├── index.html
├── package.json
├── vite.config.js
└── render.yaml      ← Deploy server to Render.com
```

---

## 🚀 Setup Guide

### Step 1 — Prerequisites

Install these on your Windows machine:

| Tool | Link |
|---|---|
| Node.js 18+ | https://nodejs.org |
| Rust | https://rustup.rs |
| Tauri CLI deps | https://tauri.app/v1/guides/getting-started/prerequisites |

---

### Step 2 — Deploy the Signaling Server to Railway.app

1. Push the `server/` folder to a GitHub repo
2. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**
3. Select your repo
4. Set the **Root Directory** to `server` under Settings
5. Railway auto-detects Node.js and runs `npm start`
6. Go to **Settings → Networking** → **Generate Domain**
7. Copy the URL (e.g. `https://connectly-server-production.up.railway.app`)

> 💡 **Keep server alive**: Add your Railway URL to [UptimeRobot](https://uptimerobot.com) (free) to ping it every 5 minutes so it never sleeps.

---

### Step 3 — Configure the App

Create a `.env` file in the root:

```env
VITE_SERVER_URL=https://connectly-server-production.up.railway.app
```

---

### Step 4 — Install Dependencies

```bash
# Install frontend deps
npm install

# Install server deps (for local dev)
cd server && npm install && cd ..
```

---

### Step 5 — Run in Development

```bash
# Terminal 1: Start the signaling server locally
cd server && node server.js

# Terminal 2: Start the Tauri app
npm run tauri dev
```

---

### Step 6 — Build for Windows (.exe)

```bash
npm run tauri build
```

The installer will be at:
`src-tauri/target/release/bundle/msi/Connectly_0.1.0_x64_en-US.msi`

---

## 🔑 hCaptcha Setup

1. Go to [hcaptcha.com](https://hcaptcha.com) → Sign up free
2. Add your site → get your **Site Key**
3. Replace in `src/pages/SplashPage.jsx`:
   ```js
   const HCAPTCHA_SITE_KEY = "your-real-site-key-here";
   ```

> The app ships with hCaptcha's test key `10000000-ffff-ffff-ffff-000000000001` which always passes in dev.

---

## 🛣 Roadmap

- [x] Phase 1: Text chat
- [ ] Phase 2: Voice calls (PeerJS audio)
- [ ] Phase 3: Video calls (PeerJS video)
- [ ] Phase 4: File sharing
- [ ] Phase 5: Mac/Linux builds

---

## 🧰 Tech Stack

| Layer | Tech |
|---|---|
| Desktop | Tauri v1 (Rust) |
| Frontend | React 18 + Vite |
| State | Zustand |
| Real-time | Socket.io |
| WebRTC | PeerJS |
| CAPTCHA | hCaptcha |
| Hosting | Render.com (free) |
