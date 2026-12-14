const express = require('express');
const https = require('https');
const fs = require('fs');
const path = require('path');
const selfsigned = require('selfsigned');
const { Server } = require('socket.io');

const app = express();
const PORT = 3000;

// Serve static UI files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Auto-generate SSL keys if missing
const keyPath = path.join(__dirname, 'key.pem');
const certPath = path.join(__dirname, 'cert.pem');

if (!fs.existsSync(keyPath) || !fs.existsSync(certPath)) {
  console.log('🔑 Generating self-signed SSL keys...');
  const attrs = [{ name: 'commonName', value: 'localhost' }];
  const pems = selfsigned.generate(attrs, { days: 365 });
  fs.writeFileSync(keyPath, pems.private);
  fs.writeFileSync(certPath, pems.cert);
  console.log('✅ SSL Keys generated successfully!');
}

const sslOptions = {
  key: fs.readFileSync(keyPath),
  cert: fs.readFileSync(certPath)
};

const server = https.createServer(sslOptions, app);

// Increased buffer size to 50MB for media uploads
const io = new Server(server, {
  maxHttpBufferSize: 5e7 
});

let activeUsersCount = 0;

// ALL socket event listeners MUST be placed INSIDE this connection block
io.on('connection', (socket) => {
  activeUsersCount++;
  io.emit('user count', activeUsersCount);

  // 1. Broadcast messages
  socket.on('chat message', (data) => {
    io.emit('chat message', data);
  });

  // 2. Delete message for everyone
  socket.on('delete message', (messageId) => {
    io.emit('delete message', messageId);
  });

  // 3. Broadcast typing status
  socket.on('typing', (username) => {
    socket.broadcast.emit('typing', username);
  });

  // 4. Secure Server-Side PIN Check
  socket.on('verify pin', (enteredPin) => {
    // The secret PIN is ONLY stored here on the backend
    if (enteredPin === '1607') {
      socket.emit('pin result', { success: true });
    } else {
      socket.emit('pin result', { success: false });
    }
  });

  // 5. Handle Disconnect
  socket.on('disconnect', () => {
    activeUsersCount = Math.max(0, activeUsersCount - 1);
    io.emit('user count', activeUsersCount);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`🔒 Secure Chat Server running at https://localhost:${PORT}`);
});
