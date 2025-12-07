const User = require('../models/User');
const crypto = require('crypto');
const redisClient = require('../utils/redisClient');
const bcrypt = require('bcryptjs');

// Use Node.js built-in crypto for UUID generation
const uuidv4 = () => crypto.randomUUID();

// Register
exports.register = async (req, res) => {
  try {
    const { email, password } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const user = await User.create({ email, password });
    res.status(201).json({ message: 'User registered', userId: user._id });
  } catch (err) {
    console.error('register error:', err);
    res.status(500).json({ message: err.message });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const sessionToken = uuidv4();

    // store session token (15 minutes expiration)
    await redisClient.setEx(sessionToken, 15 * 60, user._id.toString());

    res.json({
      message: 'Login successful',
      sessionToken,
      user: { _id: user._id, email: user.email }
    });
  } catch (err) {
    console.error('login error:', err);
    res.status(500).json({ message: err.message });
  }
};

// Refresh token endpoint
exports.refreshToken = async (req, res) => {
  try {
    const oldToken = req.headers['authorization']?.replace('Bearer ', '') || 
                    req.cookies?.sessionToken ||
                    req.body?.sessionToken;
    
    if (!oldToken) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const userId = await redisClient.get(oldToken);
    if (!userId) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    // Generate new token
    const newToken = uuidv4();
    await redisClient.setEx(newToken, 15 * 60, userId); // 15 minutes
    await redisClient.del(oldToken); // Delete old token

    res.json({
      sessionToken: newToken,
      message: 'Token refreshed'
    });
  } catch (err) {
    console.error('refreshToken error:', err);
    res.status(500).json({ message: 'Token refresh failed' });
  }
};

// Logout
exports.logout = async (req, res) => {
  try {
    const token = req.headers['authorization']?.replace('Bearer ', '') || 
                  req.cookies?.sessionToken ||
                  req.body?.sessionToken;
    
    if (token) {
      await redisClient.del(token);
    }
    
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    console.error('logout error:', err);
    res.status(500).json({ message: 'Logout failed' });
  }
};

// ------------------ QR Login ------------------

// Generate QR Token for Web login (requires authentication)
exports.generateQRToken = async (req, res) => {
  try {
    // Get userId from session token (user must be logged in)
    const token = req.headers['authorization']?.replace('Bearer ', '') || 
                  req.cookies?.sessionToken ||
                  req.query?.sessionToken;
    
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userId = await redisClient.get(token);
    if (!userId) {
      return res.status(401).json({ message: 'Invalid or expired session' });
    }

    const qrToken = uuidv4();
    // store token with status "pending" and associated userId, expires in 2 minutes
    await redisClient.setEx(`qr:${qrToken}`, 120, JSON.stringify({ 
      status: 'pending', 
      userId: userId // Associate with logged-in user
    }));
    res.json({ qrToken });
  } catch (err) {
    console.error('generateQRToken error:', err);
    res.status(500).json({ message: 'Failed to generate QR token' });
  }
};

// Check QR Token Status (Web polls)
exports.checkQRStatus = async (req, res) => {
  try {
    const { qrToken } = req.query;
    const data = await redisClient.get(`qr:${qrToken}`);
    if (!data) return res.status(404).json({ message: 'QR token not found or expired' });

    const parsed = JSON.parse(data);
    res.json(parsed); // { status: 'pending'|'verified', userId: ..., sessionToken: ... }
  } catch (err) {
    console.error('checkQRStatus error:', err);
    res.status(500).json({ message: 'Failed to check QR status' });
  }
};

// Verify QR Token (Mobile calls this)
exports.verifyQRToken = async (req, res) => {
  try {
    const { qrToken } = req.body;
    const data = await redisClient.get(`qr:${qrToken}`);
    if (!data) return res.status(404).json({ message: 'QR token not found or expired' });

    const parsed = JSON.parse(data);
    if (parsed.status === 'verified') return res.status(400).json({ message: 'QR token already used' });

    // Get userId from QR token (set when QR was generated by logged-in user)
    const userId = parsed.userId;
    if (!userId) {
      return res.status(400).json({ message: 'QR token not associated with a user' });
    }

    // Generate session token for mobile
    const sessionToken = uuidv4();
    await redisClient.setEx(sessionToken, 15 * 60, userId); // 15 minutes

    // mark as verified and store userId + sessionToken
    await redisClient.setEx(`qr:${qrToken}`, 60, JSON.stringify({ 
      status: 'verified', 
      userId,
      sessionToken 
    }));
    
    res.json({ 
      message: 'QR token verified successfully',
      sessionToken,
      userId
    });
  } catch (err) {
    console.error('verifyQRToken error:', err);
    res.status(500).json({ message: 'Failed to verify QR token' });
  }
};
