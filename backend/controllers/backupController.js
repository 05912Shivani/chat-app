// backend/controllers/backupController.js
const Message = require('../models/ChatMessage');

// Export chat history for backup
exports.exportBackup = async (req, res) => {
  try {
    const userId = req.userId || req.query.userId;
    if (!userId) {
      return res.status(400).json({ message: 'User ID required' });
    }

    // Get all messages where user is sender or receiver
    const messages = await Message.find({
      $or: [
        { sender: userId },
        { receiver: userId }
      ]
    }).sort({ createdAt: 1 });

    // Return encrypted messages (server doesn't decrypt)
    const backup = {
      userId,
      exportDate: new Date().toISOString(),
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

    res.json(backup);
  } catch (err) {
    console.error('exportBackup error:', err);
    res.status(500).json({ message: 'Failed to export backup' });
  }
};

// Import chat history from backup
exports.importBackup = async (req, res) => {
  try {
    const userId = req.userId || req.body.userId;
    const { messages } = req.body;

    if (!userId || !messages || !Array.isArray(messages)) {
      return res.status(400).json({ message: 'Invalid backup data' });
    }

    // Filter messages to only import those belonging to this user
    const userMessages = messages.filter(msg => 
      String(msg.sender) === String(userId) || String(msg.receiver) === String(userId)
    );

    // Import messages (avoid duplicates by checking _id)
    const imported = [];
    for (const msg of userMessages) {
      const exists = await Message.findById(msg._id);
      if (!exists) {
        const newMsg = await Message.create({
          _id: msg._id,
          sender: msg.sender,
          receiver: msg.receiver,
          ciphertext: msg.ciphertext,
          iv: msg.iv || '',
          authTag: msg.authTag || '',
          createdAt: msg.createdAt,
          updatedAt: msg.updatedAt
        });
        imported.push(newMsg);
      }
    }

    res.json({
      message: 'Backup imported successfully',
      imported: imported.length,
      total: userMessages.length
    });
  } catch (err) {
    console.error('importBackup error:', err);
    res.status(500).json({ message: 'Failed to import backup' });
  }
};

