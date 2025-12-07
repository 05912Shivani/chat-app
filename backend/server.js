// backend/server.js
require('dotenv').config();
const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const userRoutes = require("./routes/userRoutes");

const app = express();
const server = http.createServer(app);

// Socket.IO
const { Server } = require('socket.io');
const io = new Server(server, {
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:19006', 'exp://*'], // Allow web and Expo
    methods: ['GET','POST'],
    credentials: true
  }
});

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:19006', 'exp://*'], // Allow web and Expo
  credentials: true
}));

// Make io available in req.app.get('io') inside controllers
app.set('io', io);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use("/api/user", require("./routes/userRoutes"));
app.use("/api/backup", require("./routes/backupRoutes"));


// MongoDB connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/chat-app';

mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected to:', MONGO_URI))
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
    console.error('Make sure MongoDB is running. You can install it from: https://www.mongodb.com/try/download/community');
    console.error('Or use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas');
  });

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Socket connected:', socket.id);

  // client should emit 'join' with their userId after connecting
  socket.on('join', (userId) => {
    if (!userId) return;
    socket.join(userId); // join a room named by the userId
    console.log(`Socket ${socket.id} joined room ${userId}`);
  });

  socket.on('leave', (userId) => {
    if (!userId) return;
    socket.leave(userId);
    console.log(`Socket ${socket.id} left room ${userId}`);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected:', socket.id);
  });
});

// Start server (use server.listen because of socket.io)
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
