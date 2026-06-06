# 🎥 Phase 2 — Voice & Video Calls

Voice and video calling is now built in! Here's what was added:

## ✨ New Features

- 🎙️ **Voice Calls** — Real-time audio with PeerJS WebRTC
- 📹 **Video Calls** — HD video + audio together
- ⏱️ **Call Duration Timer** — Shows how long you've been on the call
- 📞 **Call Signaling** — Socket.io triggers WebRTC connections
- 🎛️ **Mute Button** — Disable mic during calls (UI ready, implement if needed)

---

## 🔧 How It Works

### Behind the Scenes

1. **User A clicks "Call" button** → Sends `call_request` via Socket.io
2. **User B gets notified** → CallOverlay shows incoming call UI
3. **User B clicks "Accept"** → Sends `call_response` + starts getting media
4. **PeerJS connects** → WebRTC P2P connection established
5. **Video/Audio streams flow** → Between the two peers directly (no server!)

### Tech Used

| Part | Technology |
|---|---|
| Call Signaling | Socket.io (server relays who's calling whom) |
| Media Streaming | WebRTC (peer-to-peer, encrypted) |
| Peer Discovery | PeerJS library (handles WebRTC complexity) |
| STUN Servers | Google's free STUN servers (NAT traversal) |

---

## 🚀 Testing Locally

Since WebRTC is peer-to-peer, you can test it **on the same machine**:

1. Open the app **twice** (or in 2 browser tabs)
2. Register with different names
3. In one instance, search for the other name and send a message
4. Click the **📞 Voice Call** or **📹 Video Call** button
5. In the other instance, click **✅ Accept**
6. **Video/audio should show!**

---

## 🌍 Testing with Multiple Machines

To test with a real friend:

1. Both deploy/run the app
2. Both connect to your Railway server
3. One searches for the other's name
4. Click call button
5. Accept on the other end
6. **Done!** Video streams over the internet

---

## 🎨 What Changed

### New Files

```
src/
  ├── hooks/
  │   └── usePeerConnection.js    ← WebRTC connection management
  └── components/
      └── VideoStream.jsx          ← Video display component

src/App.css  ← Added video call styles
```

### Updated Files

- `CallOverlay.jsx` — Now displays video/audio + call UI
- `App.css` — Video container styles + mini call card

---

## ⚙️ Configuration

The app uses **Google's public STUN servers** for NAT traversal:

```javascript
config: {
  iceServers: [
    { urls: ["stun:stun.l.google.com:19302"] },
    { urls: ["stun:stun1.l.google.com:19302"] },
  ],
}
```

If you want lower latency, you can add your own TURN server or use a service like:
- Metered.ca (free tier)
- Twillow TURN
- Your own coturn server

---

## 🐛 Known Limitations

1. **Mute button** is UI-only (not yet functional) — easy to add if needed
2. **Screen sharing** — not yet implemented
3. **Call recording** — not yet implemented
4. **Group calls** — currently only 1v1

---

## 🚀 Next Steps / Enhancements

- [ ] Add mute/unmute toggle
- [ ] Add video toggle (turn camera on/off mid-call)
- [ ] Add screen sharing
- [ ] Add call recording
- [ ] Add group calls
- [ ] Add chat history persistence

---

## 🧪 Testing Checklist

- [ ] Voice call works locally
- [ ] Video call works locally
- [ ] Call timer shows correctly
- [ ] Ending a call closes streams
- [ ] Declining a call rejects properly
- [ ] Works with remote users on Railway

---

## 💡 Common Issues

### "Camera/Microphone access denied"
- Check Windows settings → Privacy → Camera/Microphone
- Grant permission to the Connectly app
- Close and reopen the app

### "Call doesn't connect"
- Check both users are on the same server (Railway)
- Both users must have connected to chat first
- Try voice call first (simpler than video)

### "No video but audio works"
- Camera might be in use by another app
- Check device settings
- Try restarting the app

---

Great! Phase 2 is live. Happy calling! 🎉📞
