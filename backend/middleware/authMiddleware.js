// backend/middleware/authMiddleware.js
const redisClient = require('../utils/redisClient');


// Verify session token
async function verifyToken(req, res, next) {
  try {
    const token = req.headers['authorization']?.replace('Bearer ', '') ||
      req.cookies?.sessionToken ||
      req.body?.sessionToken;

    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    // Check Redis for token
    const userId = await redisClient.get(token);
    if (!userId) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    req.userId = userId;
    req.sessionToken = token;
    next();
  } catch (err) {
    console.error('verifyToken error:', err);
    res.status(500).json({ message: 'Token verification failed' });
  }
}

// Refresh session token
async function refreshToken(req, res, next) {
  try {
    const oldToken = req.sessionToken;
    if (!oldToken) {
      return res.status(401).json({ message: 'No token to refresh' });
    }

    const userId = await redisClient.get(oldToken);
    if (!userId) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    // Generate new token
    // Dynamic import for ESM-only uuid package
    const { v4: uuidv4 } = await import('uuid');
    const newToken = uuidv4();
    await redisClient.setEx(newToken, 15 * 60, userId); // 15 minutes
    await redisClient.del(oldToken); // Delete old token

    req.newSessionToken = newToken;
    next();
  } catch (err) {
    console.error('refreshToken error:', err);
    res.status(500).json({ message: 'Token refresh failed' });
  }
}

module.exports = {
  verifyToken,
  refreshToken
};

