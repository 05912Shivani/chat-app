"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import QRCode from "react-qr-code";
import api, { startTokenRefresh, stopTokenRefresh } from "../../utils/api";
import { encrypt, decrypt, exportBackupData, importBackupData } from "../../utils/crypto";
import MessageList from "../../components/MessageList";
import MessageInput from "../../components/ChatBox";
import { io as ioClient } from "socket.io-client";

let socket;

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [decryptedMessages, setDecryptedMessages] = useState([]);
  const [statusMsg, setStatusMsg] = useState("");
  const [currentUserId, setCurrentUserId] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  const [showQR, setShowQR] = useState(false);
  const [qrToken, setQrToken] = useState("");
  const [qrStatus, setQrStatus] = useState("pending");
  const scrollRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    const uid = localStorage.getItem("userId");
    if (!uid) {
      router.push("/login");
      return;
    }
    setCurrentUserId(uid);
    setMounted(true);

    // Start token refresh
    startTokenRefresh();

    return () => {
      stopTokenRefresh();
    };
  }, [router]);

  // Socket connection
  useEffect(() => {
    if (!currentUserId) return;

    socket = ioClient("http://localhost:5000", {
      withCredentials: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
      socket.emit("join", currentUserId);
      setIsOnline(true);
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected");
      setIsOnline(false);
    });

    socket.on("receiveMessage", (msg) => {
      setMessages((prev) => {
        if (prev.some((m) => String(m._id) === String(msg._id))) return prev;
        return [...prev, msg].sort((a, b) =>
          new Date(a.createdAt) - new Date(b.createdAt)
        );
      });
    });

    return () => {
      if (socket) {
        socket.emit("leave", currentUserId);
        socket.disconnect();
      }
    };
  }, [currentUserId]);

  // Decrypt messages when they change
  useEffect(() => {
    const decryptAll = async () => {
      try {
        const decrypted = messages.map(msg => {
          try {
            const decryptedText = decrypt(msg.ciphertext, currentUserId);
            return {
              ...msg,
              text: decryptedText,
              isSent: String(msg.sender) === String(currentUserId)
            };
          } catch (err) {
            console.error("Decryption error for message:", msg._id, err);
            return {
              ...msg,
              text: "[Encrypted - Decryption failed]",
              isSent: String(msg.sender) === String(currentUserId)
            };
          }
        });
        setDecryptedMessages(decrypted);
        setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
      } catch (err) {
        console.error("Decrypt all error:", err);
      }
    };

    if (messages.length > 0 && currentUserId) {
      decryptAll();
    }
  }, [messages, currentUserId]);

  // Fetch messages on mount and when coming back online
  const fetchMessages = async () => {
    if (!currentUserId) return;
    try {
      // For personal chat, user chats with themselves (sender = receiver = userId)
      const res = await api.get("/chat/messages", {
        params: { user1: currentUserId, user2: currentUserId }
      });
      setMessages(res.data || []);
    } catch (err) {
      console.error("fetchMessages error:", err);
      if (err.response?.status === 401) {
        router.push("/login");
      }
    }
  };

  useEffect(() => {
    if (currentUserId) {
      fetchMessages();
    }
  }, [currentUserId]);

  // Sync when coming back online
  useEffect(() => {
    if (isOnline && currentUserId) {
      fetchMessages();
    }
  }, [isOnline, currentUserId]);

  const handleSend = async (text) => {
    if (!currentUserId || !text.trim()) {
      setStatusMsg("Please enter a message.");
      return;
    }
    setStatusMsg("");

    try {
      // Encrypt message
      const encrypted = encrypt(text, currentUserId);

      // For personal chat, send to self
      await api.post("/chat/send", {
        sender: currentUserId,
        receiver: currentUserId,
        ciphertext: encrypted,
        iv: "",
      });
    } catch (err) {
      console.error("handleSend error:", err);
      setStatusMsg("Failed to send message.");
      if (err.response?.status === 401) {
        router.push("/login");
      }
    }
  };

  const handleExportBackup = async () => {
    try {
      const res = await api.get("/backup/export");
      const backupJson = exportBackupData(res.data.messages, currentUserId);

      // Download as file
      const blob = new Blob([backupJson], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `chat-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setStatusMsg("Backup exported successfully!");
      setTimeout(() => setStatusMsg(""), 3000);
    } catch (err) {
      console.error("Export error:", err);
      setStatusMsg("Failed to export backup.");
    }
  };

  const handleImportBackup = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const backup = importBackupData(text);

      await api.post("/backup/import", {
        messages: backup.messages
      });

      setStatusMsg("Backup imported successfully! Refreshing messages...");
      setTimeout(() => {
        fetchMessages();
        setStatusMsg("");
      }, 2000);
    } catch (err) {
      console.error("Import error:", err);
      setStatusMsg("Failed to import backup. " + (err.message || ""));
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.error("Logout error:", err);
    }
    stopTokenRefresh();
    localStorage.removeItem("sessionToken");
    localStorage.removeItem("userId");
    localStorage.removeItem("userEmail");
    router.push("/login");
  };

  // QR Generation & Polling
  useEffect(() => {
    if (!showQR) {
      setQrToken("");
      setQrStatus("pending");
      return;
    }

    const generateQR = async () => {
      try {
        setQrStatus("pending");
        const res = await api.get("/auth/qr/generate");
        setQrToken(res.data.qrToken);
      } catch (err) {
        console.error("QR Gen error:", err);
      }
    };
    generateQR();
  }, [showQR]);

  useEffect(() => {
    if (!qrToken || !showQR || qrStatus === "verified") return;

    const interval = setInterval(async () => {
      try {
        const res = await api.get("/auth/qr/status", { params: { qrToken } });
        if (res.data.status === "verified") {
          setQrStatus("verified");
          setTimeout(() => setShowQR(false), 2000); // Close after 2s
          setStatusMsg("Mobile device connected successfully!");
        }
      } catch (err) {
        if (err.response?.status === 404) {
          setQrStatus("expired");
        }
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [qrToken, showQR, qrStatus]);

  if (!mounted) return null;

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-purple-400 to-indigo-600">
      {/* Header */}
      <div className="bg-indigo-600 text-white p-4 px-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="font-bold text-xl">Personal Chat</h1>
            <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-400' : 'bg-red-400'}`}
              title={isOnline ? "Online" : "Offline"} />
          </div>
          <div className="flex items-center gap-3">
            <div className="text-sm opacity-90">
              {localStorage.getItem("userEmail") || currentUserId?.slice(0, 8)}
            </div>
            <button
              onClick={() => setShowQR(true)}
              className="bg-purple-500 hover:bg-purple-600 px-3 py-1 rounded text-sm transition"
              title="Login on Mobile"
            >
              Mobile Login
            </button>
            <button
              onClick={handleExportBackup}
              className="bg-green-500 hover:bg-green-600 px-3 py-1 rounded text-sm transition"
              title="Export Backup"
            >
              Export
            </button>
            <label className="bg-blue-500 hover:bg-blue-600 px-3 py-1 rounded text-sm transition cursor-pointer">
              Import
              <input
                type="file"
                accept=".json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </label>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded text-sm transition"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 bg-white rounded-t-2xl shadow-2xl flex flex-col overflow-hidden m-4 mb-0">
        <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
          {decryptedMessages.length > 0 ? (
            <>
              <MessageList messages={decryptedMessages} scrollRef={scrollRef} currentUser={currentUserId} />
              <div ref={scrollRef} />
            </>
          ) : (
            <div className="text-gray-500 text-center mt-8">
              <p className="text-lg mb-2">No messages yet</p>
              <p className="text-sm">Start chatting with yourself across devices!</p>
            </div>
          )}
        </div>

        <div className="p-4 border-t bg-white">
          <MessageInput onSend={handleSend} />
          {statusMsg && (
            <div className={`text-sm mt-2 ${statusMsg.includes("success") ? "text-green-600" : "text-red-600"
              }`}>
              {statusMsg}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Login Modal */}
      {showQR && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 shadow-2xl max-w-sm w-full text-center relative">
            <button
              onClick={() => setShowQR(false)}
              className="absolute top-2 right-4 text-gray-500 hover:text-gray-800 text-2xl"
            >
              &times;
            </button>
            <h2 className="text-2xl font-bold mb-2 text-indigo-700">Mobile Login</h2>
            <p className="text-sm text-gray-600 mb-4">Scan this code with your mobile app</p>

            <div className="flex justify-center mb-4 p-2 bg-white rounded">
              {qrToken ? (
                <QRCode value={qrToken} size={200} />
              ) : (
                <div className="w-[200px] h-[200px] flex items-center justify-center bg-gray-100 rounded">
                  <span className="text-gray-400">Generating...</span>
                </div>
              )}
            </div>

            <div className={`p-2 rounded text-sm font-medium ${qrStatus === "verified" ? "bg-green-100 text-green-700" :
              qrStatus === "expired" ? "bg-red-100 text-red-700" :
                "bg-yellow-50 text-yellow-700"
              }`}>
              {qrStatus === "verified" ? "Success! Mobile logged in." :
                qrStatus === "expired" ? "Expired. Please close and reopen." :
                  "Waiting for scan..."}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
