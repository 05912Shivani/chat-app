// backend/utils/encryption.js
const crypto = require('crypto');

// Generate a user-specific encryption key from password/secret
// In production, this should be derived from user's master password
function generateUserKey(userId, masterSecret = 'default-secret') {
  return crypto
    .createHash('sha256')
    .update(`${userId}-${masterSecret}`)
    .digest();
}

// Encrypt message with AES-256-GCM
function encryptMessage(text, userId, masterSecret) {
  const key = generateUserKey(userId, masterSecret);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  return {
    ciphertext: encrypted,
    iv: iv.toString('hex'),
    authTag: authTag.toString('hex')
  };
}

// Decrypt message with AES-256-GCM
function decryptMessage(encryptedData, userId, masterSecret) {
  try {
    const key = generateUserKey(userId, masterSecret);
    const iv = Buffer.from(encryptedData.iv, 'hex');
    const authTag = Buffer.from(encryptedData.authTag, 'hex');
    const encrypted = encryptedData.ciphertext;
    
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (err) {
    throw new Error('Decryption failed: ' + err.message);
  }
}

module.exports = {
  encryptMessage,
  decryptMessage,
  generateUserKey
};

