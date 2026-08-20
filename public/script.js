const socket = io();

// UI Elements
const chatForm = document.getElementById('chat-form');
const usernameInput = document.getElementById('username');
const messageInput = document.getElementById('message');
const messagesContainer = document.getElementById('messages');
const clearBtn = document.getElementById('clear-btn');
const themeBtn = document.getElementById('theme-btn');
const exportBtn = document.getElementById('export-btn');
const onlineCount = document.getElementById('online-count');
const typingIndicator = document.getElementById('typing-indicator');
const typingText = document.getElementById('typing-text');

// Attachment Controls
const attachBtn = document.getElementById('attach-btn');
const attachmentMenu = document.getElementById('attachment-menu');
const imageInput = document.getElementById('image-input');
const documentInput = document.getElementById('document-input');
const customStickerInput = document.getElementById('custom-sticker-input');

// Sticker Drawer Controls
const stickerToggleBtn = document.getElementById('sticker-toggle-btn');
const stickerDrawer = document.getElementById('sticker-drawer');
const stickerGrid = document.getElementById('sticker-grid');
const tabBtns = document.querySelectorAll('.tab-btn');

// Voice Recording Controls
const voiceBtn = document.getElementById('voice-btn');
const recordingBar = document.getElementById('recording-bar');
const recordingTimer = document.getElementById('recording-timer');
const cancelRecordingBtn = document.getElementById('cancel-recording-btn');
const stopSendVoiceBtn = document.getElementById('stop-send-voice-btn');

// Global App Variables
let mediaRecorder;
let audioChunks = [];
let recordingInterval;
let secondsRecorded = 0;
let isCancelled = false;
let typingTimeout;
let chatHistory = [];

// Static Sticker Packs
const STICKER_PACKS = {
  custom: [
    'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExcGNqcm53Y2V6M2Z0ZjNhcTZzMDNpaGdmdjR2bmMxbTltMXpjeDhtMSZlcD12MV9zdGlja2Vyc19zZWFyY2gmY3Q9cw/MDJ9IbxxvDUQM/giphy.gif'
  ],
  memes: [
    'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExcWhsM3pua3VreGV6OTc0dDVpNzBxcWVxZWlsNHM5Y2NsaWN2YnVrcyZlcD12MV9zdGlja2Vyc19zZWFyY2gmY3Q9cw/L3X9GvpmP9l0O9QuuY/giphy.gif'
  ],
  gifs: [
    'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExM3Zsd24xbHFhOWxmeGJtb3V5bjFhMnEycjN4NnY4aTByN3BhNndzeSZlcD12MV9zdGlja2Vyc19zZWFyY2gmY3Q9cw/3o7TKSjRrfIPjeiVyM/giphy.gif'
  ],
  emojis: ['😂', '🔥', '🚀', '❤️', '🎉', '👍', '💯', '😎', '😍']
};

// ==========================================
// 🌙 1. DARK / LIGHT MODE TOGGLE
// ==========================================
const savedTheme = localStorage.getItem('theme') || 'light';
if (savedTheme === 'dark') {
  document.body.classList.add('dark-theme');
  if (themeBtn) themeBtn.innerText = '☀️';
}

if (themeBtn) {
  themeBtn.onclick = () => {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    themeBtn.innerText = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  };
}

// ==========================================
// 🔊 2. AUDIO SYNTHESIZER CHIMES
// ==========================================
function playAudioChime(type) {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'sent') {
      osc.frequency.setValueAtTime(600, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.1);
    } else {
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1000, audioCtx.currentTime + 0.12);
    }

    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.12);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.12);
  } catch (e) {}
}

// ==========================================
// 🟢 3. TYPING INDICATOR & ONLINE COUNTER
// ==========================================
if (messageInput) {
  messageInput.addEventListener('input', () => {
    const username = usernameInput.value.trim();
    if (username) socket.emit('typing', username);
  });
}

socket.on('typing', (username) => {
  if (typingText && typingIndicator && username !== usernameInput.value.trim()) {
    typingText.innerText = `${username} is typing...`;
    typingIndicator.classList.remove('hidden');

    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
      typingIndicator.classList.add('hidden');
    }, 2000);
  }
});

socket.on('user count', (count) => {
  if (onlineCount) onlineCount.innerText = count;
});

// ==========================================
// 📄 4. EXPORT CHAT HISTORY
// ==========================================
if (exportBtn) {
  exportBtn.onclick = () => {
    if (chatHistory.length === 0) return alert('No messages to export!');
    const fileContent = chatHistory
      .map(m => `[${m.time}] ${m.username}: ${m.text || '[Attachment/Sticker/Audio]'}`)
      .join('\n');

    const blob = new Blob([fileContent], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `chat-history-${Date.now()}.txt`;
    a.click();
  };
}

// ==========================================
// 🎨 5. STICKERS AND ATTACHMENTS UI TOGGLES
// ==========================================
if (attachBtn) {
  attachBtn.onclick = () => {
    attachmentMenu.classList.toggle('hidden');
    if (stickerDrawer) stickerDrawer.classList.add('hidden');
  };
}

if (stickerToggleBtn) {
  stickerToggleBtn.onclick = () => {
    stickerDrawer.classList.toggle('hidden');
    if (attachmentMenu) attachmentMenu.classList.add('hidden');
    loadStickerTab('custom');
  };
}

tabBtns.forEach(btn => {
  btn.onclick = () => {
    tabBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    loadStickerTab(btn.dataset.tab);
  };
});

function loadStickerTab(tabKey) {
  if (!stickerGrid) return;
  stickerGrid.innerHTML = '';
  const items = STICKER_PACKS[tabKey] || [];

  if (tabKey === 'emojis') {
    items.forEach(emoji => {
      const span = document.createElement('span');
      span.innerText = emoji;
      span.style.fontSize = '24px';
      span.style.cursor = 'pointer';
      span.onclick = () => { messageInput.value += emoji; };
      stickerGrid.appendChild(span);
    });
  } else {
    items.forEach(url => {
      const img = document.createElement('img');
      img.src = url;
      img.style.width = '60px';
      img.style.cursor = 'pointer';
      img.onclick = () => {
        sendMessage({ stickerUrl: url });
        stickerDrawer.classList.add('hidden');
      };
      stickerGrid.appendChild(img);
    });
  }
}

// ==========================================
// 📁 6. ATTACHMENT FILE HANDLING
// ==========================================
if (customStickerInput) {
  customStickerInput.onchange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => sendMessage({ stickerUrl: reader.result });
      reader.readAsDataURL(file);
    }
    attachmentMenu.classList.add('hidden');
  };
}

if (imageInput) {
  imageInput.onchange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Set limit to 500 MB (500 * 1024 * 1024 bytes)
      if (file.size > 500 * 1024 * 1024) {
        return alert('File is too large! Please select a file under 500MB.');
      }

      const isVideo = file.type.startsWith('video/');
      const reader = new FileReader();
      
      reader.onload = () => {
        if (isVideo) {
          sendMessage({ video: reader.result });
        } else {
          sendMessage({ image: reader.result });
        }
      };
      
      // Warning: Reading 500MB here may freeze the browser for 10-30 seconds
      reader.readAsDataURL(file);
    }
    attachmentMenu.classList.add('hidden');
  };
}

// ==========================================
// 🎙️ 7. LIVE VOICE NOTES
// ==========================================
if (voiceBtn) {
  voiceBtn.onclick = async () => {
    if (!usernameInput.value.trim()) return alert('Please enter your name first!');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return alert('Microphone access requires HTTPS connection.');
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder = new MediaRecorder(stream);
      audioChunks = [];
      isCancelled = false;

      mediaRecorder.ondataavailable = (e) => audioChunks.push(e.data);
      mediaRecorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop());
        clearInterval(recordingInterval);

        if (!isCancelled && audioChunks.length > 0) {
          const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
          const reader = new FileReader();
          reader.onload = () => sendMessage({ audio: reader.result });
          reader.readAsDataURL(audioBlob);
        }
      };

      mediaRecorder.start();
      recordingBar.classList.remove('hidden');

      secondsRecorded = 0;
      recordingTimer.innerText = "00:00";
      recordingInterval = setInterval(() => {
        secondsRecorded++;
        const mins = String(Math.floor(secondsRecorded / 60)).padStart(2, '0');
        const secs = String(secondsRecorded % 60).padStart(2, '0');
        recordingTimer.innerText = `${mins}:${secs}`;
      }, 1000);

    } catch (err) {
      alert('Could not access microphone: ' + err.message);
    }
  };
}

if (stopSendVoiceBtn) {
  stopSendVoiceBtn.onclick = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      isCancelled = false;
      mediaRecorder.stop();
      recordingBar.classList.add('hidden');
    }
  };
}

if (cancelRecordingBtn) {
  cancelRecordingBtn.onclick = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      isCancelled = true;
      mediaRecorder.stop();
      recordingBar.classList.add('hidden');
    }
  };
}

// ==========================================
// 🚀 8. FORM SUBMISSION & SENDING MESSAGES
// ==========================================
if (chatForm) {
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = messageInput.value.trim();
    if (text) {
      sendMessage({ text });
      messageInput.value = '';
      messageInput.focus();
    }
  });
}

function sendMessage(content) {
  const username = usernameInput.value.trim();
  if (!username) return alert('Please enter your name first!');

  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const messageId = 'msg-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);

  socket.emit('chat message', {
    id: messageId,
    username,
    time,
    ...content
  });
}

// Receiving Socket Messages
socket.on('chat message', (data) => {
  const isMine = data.username === usernameInput.value.trim();
  chatHistory.push(data);
  playAudioChime(isMine ? 'sent' : 'received');

  if (typingIndicator) typingIndicator.classList.add('hidden');

  const bubble = document.createElement('div');
  bubble.classList.add('message-bubble', isMine ? 'mine' : 'other');
  bubble.setAttribute('id', data.id);

  let contentHTML = '';
  
  if (data.text) {
    contentHTML += `<span class="msg-text">${escapeHTML(data.text)}</span>`;
  }
  
  // 🖼️ Render Image with Download Button
  if (data.image) {
    contentHTML += `<img src="${data.image}" class="chat-img" />`;
    contentHTML += `<div style="text-align: right;"><a href="${data.image}" download="photo-${Math.floor(Math.random() * 10000)}.png" class="media-download-btn">⬇️ Save Photo</a></div>`;
  }
  
  // 🎥 Render Video with Download Button
  if (data.video) {
    contentHTML += `<video src="${data.video}" controls class="chat-img" style="max-width:100%; border-radius:10px; margin-top:6px;"></video>`;
    contentHTML += `<div style="text-align: right;"><a href="${data.video}" download="video-${Math.floor(Math.random() * 10000)}.mp4" class="media-download-btn">⬇️ Save Video</a></div>`;
  }
  
  if (data.stickerUrl) {
    contentHTML += `<img src="${data.stickerUrl}" class="custom-sticker-img" />`;
  }
  
  if (data.doc) {
    contentHTML += `<a href="${data.doc}" download="${data.fileName}" class="chat-doc">📄 ${escapeHTML(data.fileName)}</a>`;
  }
  
  if (data.audio) {
    contentHTML += `<div class="voice-note-container">🎙️ <audio controls src="${data.audio}"></audio></div>`;
  }



  const deleteBtnHTML = isMine 
    ? `<button class="delete-msg-btn" onclick="deleteForEveryone('${data.id}')" title="Delete for Everyone">🗑️</button>` 
    : '';

  bubble.innerHTML = `
    ${!isMine ? `<div class="sender-name">${escapeHTML(data.username)}</div>` : ''}
    ${contentHTML}
    <div class="msg-footer" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
      <div class="timestamp">${data.time || ''}</div>
      ${deleteBtnHTML}
    </div>
  `;

  messagesContainer.appendChild(bubble);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
});

// ==========================================
// 🗑️ 9. DELETE FOR EVERYONE & UTILITIES
// ==========================================
function deleteForEveryone(messageId) {
  if (confirm('Delete this message for everyone?')) {
    socket.emit('delete message', messageId);
  }
}

socket.on('delete message', (messageId) => {
  const targetMessage = document.getElementById(messageId);
  if (targetMessage) {
    targetMessage.innerHTML = `<i style="opacity: 0.65; font-size: 13px;">🚫 This message was deleted</i>`;
    targetMessage.classList.add('deleted-bubble');
  }
});

// Clear Local Screen Chat
if (clearBtn) {
  clearBtn.onclick = () => {
    if (confirm('Clear local chat screen?')) {
      messagesContainer.innerHTML = '';
      chatHistory = [];
    }
  };
}

// Security: Prevent HTML Injection
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag));
}


// ==========================================
// 🔒 10. SECURE SERVER-SIDE CHAT LOCK
// ==========================================
const lockScreen = document.getElementById('lock-screen');
const pinInput = document.getElementById('pin-input');
const pinSubmitBtn = document.getElementById('pin-submit-btn');
const lockBtn = document.getElementById('lock-btn'); // Top header lock button

// Focus the input automatically when the page loads
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => pinInput.focus(), 500);
});

// Submit PIN to the server when clicking Unlock or pressing Enter
if (pinSubmitBtn) {
  pinSubmitBtn.onclick = submitSecurePin;
}

if (pinInput) {
  pinInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') submitSecurePin();
  });
}

function submitSecurePin() {
  const val = pinInput.value.trim();
  if (val.length < 4) return alert('PIN must be 4 digits long.');
  
  // Ask the backend if the PIN is correct (keeps the real PIN hidden!)
  socket.emit('verify pin', val);
}

// Listen for the server's answer
socket.on('pin result', (response) => {
  if (response.success) {
    lockScreen.classList.add('hidden'); // Unlock!
    pinInput.value = ''; // Clear it for next time
  } else {
    alert('❌ Incorrect PIN! Access Denied.');
    pinInput.value = '';
    pinInput.focus();
  }
});

// Manually lock the chat again if the lock button is clicked
if (lockBtn) {
  lockBtn.onclick = () => {
    lockScreen.classList.remove('hidden');
    setTimeout(() => pinInput.focus(), 100);
  };
}
