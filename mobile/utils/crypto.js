// mobile/utils/crypto.js
import CryptoJS from 'crypto-js';

// Generate user-specific key from master secret
function generateUserKey(userId, masterSecret = 'default-secret') {
  return CryptoJS.SHA256(`${userId}-${masterSecret}`).toString();
}

// Encrypt message with AES
export function encrypt(text, userId, masterSecret = 'default-secret') {
  try {
    const key = generateUserKey(userId, masterSecret);
    const encrypted = CryptoJS.AES.encrypt(text, key).toString();
    return encrypted;
  } catch (err) {
    console.error('Encryption error:', err);
    throw err;
  }
}

// Decrypt message with AES
export function decrypt(ciphertext, userId, masterSecret = 'default-secret') {
  try {
    const key = generateUserKey(userId, masterSecret);
    const bytes = CryptoJS.AES.decrypt(ciphertext, key);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    if (!decrypted) {
      throw new Error('Decryption failed - empty result');
    }
    return decrypted;
  } catch (err) {
    console.error('Decryption error:', err);
    throw err;
  }
}

// Export backup data
export function exportBackupData(messages, userId) {
  const backup = {
    userId,
    exportDate: new Date().toISOString(),
    version: '1.0',
    messages: messages.map(msg => ({
      _id: msg._id,
      sender: msg.sender,
      receiver: msg.receiver,
      ciphertext: msg.ciphertext,
      iv: msg.iv || '',
      authTag: msg.authTag || '',
      createdAt: msg.createdAt,
      updatedAt: msg.updatedAt
    }))
  };
  return JSON.stringify(backup, null, 2);
}

// Import backup data
export function importBackupData(backupJson) {
  try {
    const backup = JSON.parse(backupJson);
    if (!backup.messages || !Array.isArray(backup.messages)) {
      throw new Error('Invalid backup format');
    }
    return backup;
  } catch (err) {
    console.error('Import error:', err);
    throw new Error('Failed to parse backup file');
  }
}

