import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import io from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
// Note: For file operations, you may need to install:
// expo install expo-document-picker expo-file-system expo-sharing
// For now, using a simpler approach
import api, { startTokenRefresh, stopTokenRefresh, API_URL } from '../utils/api';
import { encrypt, decrypt, exportBackupData, importBackupData } from '../utils/crypto';

// Get IP from API_URL in api.js
const SOCKET_URL = API_URL;

export default function Chat({ navigation }) {
  const [messages, setMessages] = useState([]);
  const [decryptedMessages, setDecryptedMessages] = useState([]);
  const [text, setText] = useState('');
  const [userId, setUserId] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const socketRef = useRef(null);
  const flatListRef = useRef(null);

  useEffect(() => {
    loadUser();
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      stopTokenRefresh();
    };
  }, []);

  const loadUser = async () => {
    try {
      const uid = await AsyncStorage.getItem('userId');
      if (!uid) {
        navigation.replace('Home');
        return;
      }
      setUserId(uid);
      startTokenRefresh();
      setupSocket(uid);
      fetchMessages(uid);
    } catch (err) {
      console.error('Load user error:', err);
      navigation.replace('Home');
    }
  };

  const setupSocket = (uid) => {
    socketRef.current = io(SOCKET_URL, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socketRef.current.on('connect', () => {
      console.log('Socket connected');
      socketRef.current.emit('join', uid);
      setIsOnline(true);
    });

    socketRef.current.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsOnline(false);
    });

    socketRef.current.on('receiveMessage', (msg) => {
      setMessages((prev) => {
        if (prev.some((m) => String(m._id) === String(msg._id))) return prev;
        return [...prev, msg].sort((a, b) =>
          new Date(a.createdAt) - new Date(b.createdAt)
        );
      });
    });
  };

  const fetchMessages = async (uid) => {
    try {
      setLoading(true);
      // For personal chat, user chats with themselves
      const res = await api.get('/chat/messages', {
        params: { user1: uid, user2: uid }
      });
      setMessages(res.data || []);
    } catch (err) {
      console.error('Fetch messages error:', err);
      if (err.response?.status === 401) {
        await AsyncStorage.multiRemove(['sessionToken', 'userId']);
        navigation.replace('Home');
      }
    } finally {
      setLoading(false);
    }
  };

  // Decrypt messages when they change
  useEffect(() => {
    if (messages.length > 0 && userId) {
      const decrypted = messages.map(msg => {
        try {
          const decryptedText = decrypt(msg.ciphertext, userId);
          return {
            ...msg,
            text: decryptedText,
            isSent: String(msg.sender) === String(userId)
          };
        } catch (err) {
          console.error('Decryption error:', err);
          return {
            ...msg,
            text: '[Encrypted - Decryption failed]',
            isSent: String(msg.sender) === String(userId)
          };
        }
      });
      setDecryptedMessages(decrypted);
    }
  }, [messages, userId]);

  // Sync when coming back online
  useEffect(() => {
    if (isOnline && userId) {
      fetchMessages(userId);
    }
  }, [isOnline, userId]);

  const sendMessage = async () => {
    if (!text.trim() || !userId) return;

    const messageText = text.trim();
    setText('');

    try {
      // Encrypt message
      const encrypted = encrypt(messageText, userId);

      // For personal chat, send to self
      await api.post('/chat/send', {
        sender: userId,
        receiver: userId,
        ciphertext: encrypted,
        iv: '',
      });
    } catch (err) {
      console.error('Send message error:', err);
      Alert.alert('Error', 'Failed to send message');
      if (err.response?.status === 401) {
        await AsyncStorage.multiRemove(['sessionToken', 'userId']);
        navigation.replace('Home');
      }
    }
  };

  const handleExportBackup = async () => {
    try {
      const res = await api.get('/backup/export');
      const backupJson = exportBackupData(res.data.messages, userId);

      // Store in AsyncStorage and show alert with instructions
      await AsyncStorage.setItem('lastBackup', backupJson);
      Alert.alert(
        'Backup Exported',
        'Backup data has been prepared. In a full implementation, this would be saved to a file. For now, the backup is stored locally.',
        [{ text: 'OK' }]
      );
    } catch (err) {
      console.error('Export error:', err);
      Alert.alert('Error', 'Failed to export backup');
    }
  };

  const handleImportBackup = async () => {
    Alert.alert(
      'Import Backup',
      'To import a backup, you would select a JSON file. For now, you can use the web app to import backups.',
      [{ text: 'OK' }]
    );
    // Full implementation would use DocumentPicker:
    // const result = await DocumentPicker.getDocumentAsync({ type: 'application/json' });
    // const fileContent = await FileSystem.readAsStringAsync(result.uri);
    // const backup = importBackupData(fileContent);
    // await api.post('/backup/import', { messages: backup.messages });
  };

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout error:', err);
    }
    stopTokenRefresh();
    await AsyncStorage.multiRemove(['sessionToken', 'userId', 'userEmail']);
    navigation.replace('Home');
  };

  const renderMessage = ({ item }) => {
    const isSent = item.isSent;
    const timestamp = item.createdAt || item.timestamp;

    return (
      <View style={[styles.messageContainer, isSent ? styles.sentMessage : styles.receivedMessage]}>
        <View style={[styles.messageBubble, isSent ? styles.sentBubble : styles.receivedBubble]}>
          <Text style={[styles.messageText, isSent ? styles.sentText : styles.receivedText]}>
            {item.text || item.ciphertext}
          </Text>
          <Text style={[styles.timestamp, isSent ? styles.sentTimestamp : styles.receivedTimestamp]}>
            {timestamp ? new Date(timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            }) : ''}
          </Text>
        </View>
      </View>
    );
  };

  if (loading && decryptedMessages.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Loading messages...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
       behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      // keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      //  behavior="padding"
       keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 70} // adjust according to your header
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.statusDot, isOnline && styles.statusDotOnline]} />
          <Text style={styles.headerTitle}>Personal Chat</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={handleExportBackup} style={styles.headerButton}>
            <Text style={styles.headerButtonText}>Export</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleImportBackup} style={styles.headerButton}>
            <Text style={styles.headerButtonText}>Import</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout} style={[styles.headerButton, styles.logoutButton]}>
            <Text style={styles.headerButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={decryptedMessages}
        keyExtractor={(item) => item._id || Math.random().toString()}
        renderItem={renderMessage}
        style={styles.messagesList}
        contentContainerStyle={styles.messagesContent}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No messages yet</Text>
            <Text style={styles.emptySubtext}>Start chatting with yourself across devices!</Text>
          </View>
        }
      />

      {/* Input */}
      <View style={[styles.inputContainer, { paddingBottom: Platform.OS === "android" ? 50 : 10 }]}>

        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Type a message..."
          placeholderTextColor="#9ca3af"
          multiline
          maxLength={1000}
        />
        <TouchableOpacity
          style={[styles.sendButton, !text.trim() && styles.sendButtonDisabled]}
          onPress={sendMessage}
          disabled={!text.trim()}
        >
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6366f1',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 50,
    backgroundColor: '#6366f1',
    borderBottomWidth: 1,
    borderBottomColor: '#4f46e5',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ef4444',
    marginRight: 8,
  },
  statusDotOnline: {
    backgroundColor: '#10b981',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 6,
  },
  logoutButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.8)',
  },
  headerButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
  },
  messageContainer: {
    marginBottom: 12,
  },
  sentMessage: {
    alignItems: 'flex-end',
  },
  receivedMessage: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 16,
  },
  sentBubble: {
    backgroundColor: '#6366f1',
    borderBottomRightRadius: 4,
  },
  receivedBubble: {
    backgroundColor: '#e5e7eb',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    marginBottom: 4,
  },
  sentText: {
    color: '#fff',
  },
  receivedText: {
    color: '#111827',
  },
  timestamp: {
    fontSize: 11,
    alignSelf: 'flex-end',
  },
  sentTimestamp: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  receivedTimestamp: {
    color: '#6b7280',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    color: '#6b7280',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    maxHeight: 100,
    fontSize: 16,
    color: '#111827',
  },
  sendButton: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#9ca3af',
    opacity: 0.5,
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
