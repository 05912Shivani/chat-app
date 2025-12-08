# Personal Chat App

A secure, end-to-end encrypted personal chat application that allows you to chat with yourself across multiple devices (Web and Mobile). Built with Next.js (Web), React Native Expo (Mobile), and Node.js/Express (Backend).

## Features

- ✅ **User Authentication**: Register and login with email/password on Web
- ✅ **QR Code Login**: Scan QR code from Web to login on Mobile (no password needed)
- ✅ **End-to-End Encryption**: Messages are encrypted with AES-256 before sending to server
- ✅ **Real-time Messaging**: Socket.IO for instant message delivery across devices
- ✅ **Offline Sync**: Messages sync automatically when device comes back online
- ✅ **Backup & Restore**: Export chat history as JSON and import on another device
- ✅ **Token Security**: Session tokens auto-refresh every 15 minutes
- ✅ **Modern UI/UX**: Clean, responsive design for both Web and Mobile

## Project Structure

```
chat-app/
├── backend/          # Node.js/Express backend
│   ├── controllers/ # Request handlers
│   ├── models/      # MongoDB models
│   ├── routes/      # API routes
│   ├── middleware/  # Auth middleware
│   ├── utils/       # Utilities (encryption, Redis)
│   └── server.js    # Entry point
├── web/             # Next.js web app
│   └── src/
│       ├── app/     # Pages (login, register, chat, qr-login)
│       ├── components/ # React components
│       └── utils/   # API client, crypto utilities
└── mobile/          # React Native Expo app
    ├── screens/     # App screens
    └── utils/       # API client, crypto utilities
```

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or cloud instance - MongoDB Atlas recommended for easy setup)
- For Mobile: Expo CLI and Expo Go app on your device

**Note**: Redis is not required - the app uses in-memory storage for sessions by default. Sessions will reset on server restart, but this is fine for development.

## Setup Instructions

### 1. Backend Setup

```bash
cd Assignment/chat-app/backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
# MongoDB Connection
MONGO_URI=mongodb://localhost:27017/chat-app
# Or use MongoDB Atlas (recommended):
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/chat-app

# Server Port (optional, defaults to 5000)
PORT=5000

# Note: Redis is not required - using in-memory storage
```

Start the backend server:

```bash
npm start
# Or for development:
# node server.js
```

The backend will run on `http://localhost:5000`

### 2. Web App Setup

```bash
cd Assignment/chat-app/web
npm install
```

Start the development server:

```bash
npm run dev
```

The web app will run on `http://localhost:3000`

### 3. Mobile App Setup

```bash
cd Assignment/chat-app/mobile
npm install
```

**Important**: Before running the mobile app, update the API URLs:

1. Open `mobile/utils/api.js` and `mobile/screens/Chat.js`
2. Replace `localhost` with your computer's IP address (e.g., `192.168.1.100`)
3. Make sure your mobile device and computer are on the same network

Start the Expo development server:

```bash
npm start
# Or:
# expo start
```

Scan the QR code with Expo Go app (iOS) or Camera app (Android).

## How to Use

### Web App

1. **Register**: Go to `http://localhost:3000/register` and create an account
2. **Login**: Go to `http://localhost:3000/login` and login with your credentials
3. **Chat**: After login, you'll be taken to the chat screen where you can:
   - Send messages to yourself (they'll appear on your mobile device)
   - Export backup (click "Export" button)
   - Import backup (click "Import" and select a JSON file)
   - Logout

4. **QR Login for Mobile**:
   - Click "Login via QR" on the login page, OR
   - Go to `http://localhost:3000/qr-login`
   - A QR code will appear - scan it with your mobile app

### Mobile App

1. **Open the app** on your device
2. **Scan QR Code**: Tap "Login via QR Code" and scan the QR code from the web app
3. **Chat**: After login, you can:
   - Send and receive messages in real-time
   - Messages sync automatically across devices
   - Export/Import backup (basic implementation)
   - Logout

## End-to-End Encryption

Messages are encrypted using AES-256 encryption with a user-specific key derived from:
- User ID
- Master secret (default: 'default-secret')

**Important**: The server stores only encrypted messages (ciphertext). Decryption happens only on the client side. The server cannot read your messages.

### How it works:

1. **Encryption (Client-side)**:
   - User types a message
   - Message is encrypted with AES using user-specific key
   - Encrypted message (ciphertext) is sent to server

2. **Storage (Server)**:
   - Server stores only the encrypted ciphertext
   - Server cannot decrypt or read messages

3. **Decryption (Client-side)**:
   - When receiving messages, client decrypts using the same user-specific key
   - Decrypted messages are stored locally in readable form

## Token Security

- Session tokens are stored in Redis with 15-minute expiration
- Tokens automatically refresh every 15 minutes
- Tokens are invalidated on logout
- QR login tokens expire after 2 minutes

## Backup & Restore

### Export Backup

1. Click "Export" button in the chat screen
2. A JSON file will be downloaded (Web) or prepared (Mobile)
3. The backup contains all your encrypted messages with metadata

### Import Backup

1. Click "Import" button
2. Select the backup JSON file
3. Messages will be imported and appear in chronological order

**Note**: Backups contain encrypted messages. They can only be decrypted by the same user account.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/refresh` - Refresh session token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/qr/generate` - Generate QR token for mobile login
- `GET /api/auth/qr/status` - Check QR token status (polling)
- `POST /api/auth/qr/verify` - Verify QR token (mobile)

### Chat
- `POST /api/chat/send` - Send a message
- `GET /api/chat/messages?user1=...&user2=...` - Get messages between users

### Backup
- `GET /api/backup/export` - Export chat history
- `POST /api/backup/import` - Import chat history

## AI Usage

This project was built using AI-enabled development tools (Cursor AI):

- **Code Generation**: AI was used to generate boilerplate code, components, and API endpoints
- **Refactoring**: AI assisted in refactoring and optimizing code structure
- **Component Building**: UI components were designed and built with AI assistance
- **Documentation**: README and code comments were generated with AI help
- **Debugging**: AI helped identify and fix bugs throughout development

## Troubleshooting

### Mobile app can't connect to backend

- Make sure your computer and mobile device are on the same network
- Update `localhost` to your computer's IP address in mobile code
- Check that the backend server is running
- Verify firewall settings allow connections on port 5000

### QR code login not working

- Make sure you're logged in on the web app first
- QR tokens expire after 2 minutes - generate a new one if expired
- Check that Redis is running and accessible

### Messages not syncing

- Check Socket.IO connection (look for "Socket connected" in console)
- Verify both devices are online
- Try refreshing the page/app

### Encryption/Decryption errors

- Make sure you're using the same user account on both devices
- Check that the master secret is the same (default: 'default-secret')

## Future Improvements

- [ ] Add user-to-user chat (currently personal chat only)
- [ ] Implement proper key exchange for multi-user encryption
- [ ] Add message search functionality
- [ ] Implement push notifications for mobile
- [ ] Add file/image sharing
- [ ] Improve mobile backup/restore with proper file picker
- [ ] Add message read receipts
- [ ] Implement message deletion

      Video Link of how this project works:
      https://drive.google.com/file/d/1D95YW4hltGHUW0M-MxfVCG_2-fzqUZth/view?usp=sharing


