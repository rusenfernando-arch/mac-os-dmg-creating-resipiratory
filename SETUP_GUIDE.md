# Connectly Pro - Setup & Deployment Guide

## Quick Start (Local Development)

### Prerequisites
- Node.js 16+ and npm
- Git
- A modern web browser with WebRTC support

### Installation

1. **Clone or extract the project**
   ```bash
   cd connectly
   ```

2. **Install dependencies**
   ```bash
   # Install frontend dependencies
   npm install
   
   # Install server dependencies
   cd server && npm install && cd ..
   ```

3. **Start the development server**
   ```bash
   # Terminal 1: Start the backend
   cd server
   npm start
   # Server runs on http://localhost:3001
   
   # Terminal 2: Start the frontend
   npm run dev
   # Frontend runs on http://localhost:5173
   ```

4. **Open in browser**
   - Navigate to `http://localhost:5173`
   - Create a profile and start chatting!

---

## Project Structure

```
connectly/
├── src/
│   ├── components/          # React components
│   │   ├── CallControls.jsx
│   │   ├── CallOverlay.jsx
│   │   ├── FileTransfer.jsx
│   │   ├── FriendsList.jsx
│   │   ├── GroupChatModal.jsx
│   │   ├── GroupsPanel.jsx
│   │   ├── RecentChats.jsx
│   │   ├── UserStatus.jsx
│   │   └── VideoStream.jsx
│   ├── hooks/               # Custom React hooks
│   │   ├── useFileTransfer.js
│   │   ├── usePeerConnection.js
│   │   └── useSocketEvents.js
│   ├── pages/               # Page components
│   │   ├── ChatPage.jsx
│   │   ├── GroupChatPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── ProfilePage.jsx
│   │   └── SplashPage.jsx
│   ├── utils/               # Utilities
│   │   ├── socket.js        # Socket.io setup
│   │   └── store.js         # Zustand state management
│   ├── App.jsx              # Main app component
│   ├── App.css              # Global styles
│   └── main.jsx             # Entry point
├── server/
│   ├── server.js            # Express + Socket.io server
│   └── package.json
├── index.html               # HTML entry point
├── package.json             # Frontend dependencies
├── vite.config.js           # Vite configuration
├── ENHANCEMENTS.md          # Feature documentation
├── SETUP_GUIDE.md           # This file
└── README.md                # Project overview
```

---

## Configuration

### Environment Variables

Create a `.env` file in the project root (optional):

```env
# Frontend
VITE_SERVER_URL=http://localhost:3001

# Server
PORT=3001
NODE_ENV=development
```

### Server Configuration

Edit `server/server.js` to customize:

```javascript
// Port
const PORT = process.env.PORT || 3001;

// CORS settings
const corsOptions = {
  origin: process.env.CORS_ORIGIN || "*",
  methods: ["GET", "POST"]
};

// PeerJS settings
const peerServerOptions = {
  debug: true,
  path: "/"
};
```

---

## Features Overview

### 1. User Authentication
- **Splash Page**: Age verification with hCaptcha
- **Profile Setup**: Choose username and visibility (public/private)
- **Invite Codes**: Share private invite codes with friends

### 2. Messaging
- **Direct Messages**: One-on-one chat with friends
- **Group Chat**: Create and manage group conversations
- **Message Persistence**: Messages saved to localStorage
- **Typing Indicators**: See when others are typing
- **File Transfer**: Share files with friends

### 3. Voice & Video Calls
- **Audio Calls**: Crystal-clear voice communication
- **Video Calls**: Face-to-face conversations
- **Call Controls**: Mute/unmute and camera toggle
- **WebRTC P2P**: Direct peer-to-peer connections

### 4. User Discovery
- **Public Profile**: Make your profile discoverable
- **User Search**: Find friends by name
- **Friend Management**: Add/remove friends easily
- **Status Indicators**: See who's online

### 5. Customization
- **Dark Mode**: Easy on the eyes, especially at night
- **Theme Persistence**: Your preference is saved
- **Responsive Design**: Works on desktop and tablet

---

## Building for Production

### Frontend Build

```bash
# Create optimized production build
npm run build

# Output is in dist/ directory
```

### Server Deployment

#### Option 1: Railway (Recommended)

1. **Create Railway account** at railway.app
2. **Connect GitHub repository**
3. **Create new project**
4. **Add environment variables**:
   ```
   PORT=3001
   NODE_ENV=production
   ```
5. **Deploy automatically on push**

#### Option 2: Heroku

```bash
# Install Heroku CLI
npm install -g heroku

# Login to Heroku
heroku login

# Create app
heroku create your-app-name

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

#### Option 3: Docker

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

COPY . .

# Build frontend
RUN npm run build

# Expose port
EXPOSE 3001

# Start server
CMD ["node", "server/server.js"]
```

Build and run:

```bash
docker build -t connectly .
docker run -p 3001:3001 connectly
```

#### Option 4: Traditional VPS

1. **SSH into your server**
2. **Install Node.js**
3. **Clone repository**
4. **Install dependencies**: `npm install && cd server && npm install`
5. **Build frontend**: `npm run build`
6. **Start server**: `node server/server.js`
7. **Use PM2 for process management**:
   ```bash
   npm install -g pm2
   pm2 start server/server.js --name connectly
   pm2 startup
   pm2 save
   ```
8. **Setup Nginx reverse proxy**
9. **Enable HTTPS with Let's Encrypt**

---

## Troubleshooting

### Issue: "Cannot find module 'socket.io'"

**Solution**: Install server dependencies
```bash
cd server && npm install && cd ..
```

### Issue: "WebRTC connection failed"

**Possible causes**:
- Firewall blocking WebRTC
- PeerJS server not running
- Network connectivity issues

**Solutions**:
- Check firewall settings
- Ensure server is running on correct port
- Try different network
- Check browser console for errors

### Issue: "Messages not persisting"

**Possible causes**:
- localStorage disabled
- Storage quota exceeded
- Private browsing mode

**Solutions**:
- Enable localStorage in browser settings
- Clear browser cache
- Use normal browsing mode
- Check browser console for errors

### Issue: "Dark mode not applying"

**Solution**: Clear browser cache and reload
```bash
Ctrl+Shift+R (Windows/Linux)
Cmd+Shift+R (Mac)
```

### Issue: "File transfer not working"

**Possible causes**:
- Large file size
- Network interruption
- Browser compatibility

**Solutions**:
- Try smaller file
- Check network connection
- Use modern browser
- Check console for errors

---

## Performance Optimization

### Frontend Optimization

1. **Enable compression**
   - Vite automatically minifies production builds
   - Enable gzip on server

2. **Lazy loading**
   - Components load on demand
   - Reduces initial bundle size

3. **Caching**
   - Browser caches static assets
   - Service Worker support (future)

### Server Optimization

1. **Use Redis** for session management
   - Replace in-memory storage
   - Enables horizontal scaling

2. **Database** for persistence
   - MongoDB or PostgreSQL
   - Backup and recovery

3. **Load balancing**
   - Multiple server instances
   - Distribute traffic

4. **CDN** for static files
   - Faster content delivery
   - Reduced server load

---

## Security Considerations

### Current Implementation
- Client-side message storage
- Socket.io real-time communication
- Base64 encoding for files

### Recommended for Production

1. **HTTPS/WSS**
   - All connections encrypted
   - Use Let's Encrypt for certificates

2. **Authentication**
   - User accounts with passwords
   - JWT tokens
   - Session management

3. **Authorization**
   - Role-based access control
   - Permission checks

4. **Encryption**
   - End-to-end message encryption
   - Database encryption at rest

5. **Validation**
   - Input sanitization
   - Rate limiting
   - CORS configuration

6. **Monitoring**
   - Error tracking (Sentry)
   - Performance monitoring
   - Security audits

---

## Database Integration (Future)

### Recommended Stack
- **Database**: MongoDB or PostgreSQL
- **ORM**: Mongoose or Sequelize
- **Cache**: Redis

### Migration Path

1. **Phase 1**: Add database for user accounts
2. **Phase 2**: Persist messages to database
3. **Phase 3**: Add message search and history
4. **Phase 4**: Analytics and reporting

---

## Scaling Strategy

### Current Limitations
- Single server instance
- In-memory storage (lost on restart)
- No horizontal scaling

### Scaling Solutions

1. **Vertical Scaling**
   - Increase server resources
   - Upgrade CPU, RAM, storage

2. **Horizontal Scaling**
   - Multiple server instances
   - Load balancer
   - Shared session store (Redis)
   - Shared database

3. **Microservices**
   - Separate services for messaging, calls, files
   - API gateway
   - Service discovery

---

## Monitoring & Logging

### Server Logs

```bash
# View server logs
tail -f server.log

# With PM2
pm2 logs connectly
```

### Error Tracking

Setup Sentry for error tracking:

```javascript
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: process.env.NODE_ENV
});
```

### Performance Monitoring

Use tools like:
- New Relic
- DataDog
- Prometheus + Grafana

---

## Backup & Recovery

### Regular Backups

1. **Database backups**
   ```bash
   # MongoDB
   mongodump --out ./backups
   
   # PostgreSQL
   pg_dump dbname > backup.sql
   ```

2. **File backups**
   - Backup uploaded files
   - Store in S3 or similar

3. **Configuration backups**
   - Save environment variables
   - Version control

### Disaster Recovery

1. **Restore from backup**
2. **Verify data integrity**
3. **Test in staging**
4. **Deploy to production**

---

## Support & Resources

### Documentation
- [Socket.io Docs](https://socket.io/docs/)
- [PeerJS Docs](https://peerjs.com/docs)
- [React Docs](https://react.dev)
- [Vite Docs](https://vitejs.dev)

### Community
- GitHub Issues
- Stack Overflow
- Discord Communities

### Getting Help
1. Check documentation
2. Search existing issues
3. Create detailed bug report
4. Include error logs and steps to reproduce

---

## Roadmap

### Version 2.1 (Next)
- User profiles with avatars
- Message reactions
- Voice messages
- Better file sharing UI

### Version 2.2
- End-to-end encryption
- Message editing/deletion
- Search functionality
- User blocking

### Version 3.0
- Screen sharing
- Call recording
- Message history export
- Admin dashboard
- Database integration

---

## License

Same as main Connectly project

---

**Last Updated**: June 2026
**Version**: 2.0.0
