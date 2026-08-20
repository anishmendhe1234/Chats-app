// Helper to generate RSA-OAEP Keypair (Public & Private)
async function generateKeyPair() {
  return await window.crypto.subtle.generateKey(
    {
      name: "RSA-OAEP",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true,
    ["encrypt", "decrypt"]
  );
}

// Export Public Key as String (PEM/JSON format to send to socket server)
async function exportPublicKey(key) {
  const exported = await window.crypto.subtle.exportKey("spki", key);
  return btoa(String.fromCharCode(...new Uint8Array(exported)));
}

// Import Other User's String Public Key into WebCrypto
async function importPublicKey(pemString) {
  const binaryDerString = atob(pemString);
  const binaryDer = new Uint8Array(binaryDerString.length);
  for (let i = 0; i < binaryDerString.length; i++) {
    binaryDer[i] = binaryDerString.charCodeAt(i);
  }
  return await window.crypto.subtle.importKey(
    "spki",
    binaryDer.buffer,
    { name: "RSA-OAEP", hash: "SHA-256" },
    true,
    ["encrypt"]
  );
}

// Encrypt Message using Recipient's Public Key
async function encryptMessage(textMessage, recipientPublicKey) {
  const encoder = new TextEncoder();
  const data = encoder.encode(textMessage);
  const encryptedBuffer = await window.crypto.subtle.encrypt(
    { name: "RSA-OAEP" },
    recipientPublicKey,
    data
  );
  return btoa(String.fromCharCode(...new Uint8Array(encryptedBuffer)));
}

// Decrypt Message using MY Private Key
async function decryptMessage(encryptedBase64Text, myPrivateKey) {
  const binaryString = atob(encryptedBase64Text);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const decryptedBuffer = await window.crypto.subtle.decrypt(
    { name: "RSA-OAEP" },
    myPrivateKey,
    bytes.buffer
  );
  const decoder = new TextDecoder();
  return decoder.decode(decryptedBuffer);
}
