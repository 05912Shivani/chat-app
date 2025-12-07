// backend/controllers/chatController.js
const Message = require('../models/ChatMessage');

// Send message
exports.sendMessage = async (req, res) => {
  try {
    const { sender, receiver, ciphertext, iv } = req.body;

    const msg = await Message.create({ sender, receiver, ciphertext, iv });

    // emit the message to the receiver and sender rooms in real-time
    const io = req.app.get('io');
    if (io) {
      // Use the saved msg (as plain object) so clients receive timestamps/_id
      const payload = {
        _id: msg._id,
        sender: msg.sender,
        receiver: msg.receiver,
        ciphertext: msg.ciphertext,
        iv: msg.iv || '',
        authTag: msg.authTag || '',
        createdAt: msg.createdAt,
        updatedAt: msg.updatedAt,
      };
      // send to receiver's room
      io.to(String(receiver)).emit('receiveMessage', payload);
      // also emit to sender so their client receives confirmation instantly
      io.to(String(sender)).emit('receiveMessage', payload);
    }

    res.json(msg);
  } catch (err) {
    console.error('sendMessage error:', err);
    res.status(500).json({ message: err.message });
  }
};

// Get messages between two users
exports.getMessages = async (req, res) => {
  try {
    const { user1, user2 } = req.query;
    const messages = await Message.find({
      $or: [
        { sender: user1, receiver: user2 },
        { sender: user2, receiver: user1 }
      ]
    }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    console.error('getMessages error:', err);
    res.status(500).json({ message: err.message });
  }
};
