cat << 'EOF' > /root/chats-app/README.md
# 💬 ChatsApp — Real-Time Messenger

A fast, lightweight, real-time chat application inspired by the modern Hike Messenger interface. Built with Node.js, Express, and Socket.IO, featuring end-to-end media sharing, ephemeral room controls, and a server-verified security lock.

---

## ✨ Features

* **Real-Time Messaging:** Instant bi-directional communication powered by Socket.IO over WebSockets.
* **Hike-Inspired UI:** Modern gradient aesthetics, floating dynamic input bar, and responsive layout.
* **Media & File Sharing:**
  * Photos & custom stickers
  * In-chat video player with custom controls
  * Voice notes recorded directly via the browser `MediaRecorder` API
  * Document transfer with download buttons
* **Server-Enforced PIN Lock:**
  * Zero-knowledge frontend architecture (the secret PIN is verified server-side and never exposed to browser inspection).
  * Built-in brute-force protection with IP-based rate limiting (5 attempts before a 5-minute lockout).
* **Interactive Chat Utilities:**
  * Real-time typing indicators
  * "Delete for Everyone" synchronization
  * "Hike Nudge" screen-shake alerts
  * Chat export & local memory clearing
  * Dynamic online user counter
  * Light / Dark mode toggle

---

## 🛠️ Tech Stack

* **Backend:** Node.js, Express.js, Socket.IO (`https` enabled)
* **Frontend:** Vanilla JavaScript (ES6+), HTML5, CSS3 Variables & Flexbox
* **Security:** `selfsigned` (automated SSL certificate generation), rate-limited authentication handlers
* **Process Management:** PM2 (for 24/7 background persistence)

---

## 📁 Project Structure

```text
chats-app/
├── public/
│   ├── index.html       # Single-page UI markup & lock modal
│   ├── style.css        # Hike gradient themes & responsive CSS
│   └── script.js        # Client-side Socket.IO & Media APIs
├── cert.pem             # SSL Certificate (auto-generated)
├── key.pem              # SSL Private Key (auto-generated)
├── server.js            # Node.js HTTPS server & socket handlers
├── package.json         # Project metadata & dependencies
└── .gitignore           # Ignores keys, logs, and node_modules
