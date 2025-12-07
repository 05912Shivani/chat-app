"use client";
import { useEffect, useState } from "react";
import QRCode from "react-qr-code";
import { useRouter } from "next/navigation";
import api, { startTokenRefresh } from "../../utils/api";

export default function QRLoginPage() {
  const [qrToken, setQrToken] = useState("");
  const [status, setStatus] = useState("pending"); // pending | verified
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const sessionToken = localStorage.getItem("sessionToken");
    const userId = localStorage.getItem("userId");
    
    if (!sessionToken || !userId) {
      router.push("/login");
      return;
    }

    const fetchToken = async () => {
      try {
        const res = await api.get("/auth/qr/generate");
        setQrToken(res.data.qrToken);
      } catch (err) {
        console.error("Failed to get QR token:", err);
        if (err.response?.status === 401) {
          router.push("/login");
        }
      }
    };
    fetchToken();
  }, [router]);

  // Poll QR token status every 2 seconds
  useEffect(() => {
    if (!qrToken) return;
    const interval = setInterval(async () => {
      try {
        const res = await api.get("/auth/qr/status", { params: { qrToken } });
        if (res.data.status === "verified" && res.data.userId) {
          setStatus("verified");
          localStorage.setItem("userId", res.data.userId);
          if (res.data.sessionToken) {
            localStorage.setItem("sessionToken", res.data.sessionToken);
            startTokenRefresh();
          }
          clearInterval(interval);
          setTimeout(() => router.push("/chat"), 500);
        }
      } catch (err) {
        console.error("QR status check failed:", err);
        if (err.response?.status === 404) {
          setStatus("expired");
          clearInterval(interval);
        }
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [qrToken, router]);

  if (!qrToken) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-600 to-purple-400">
        <div className="text-white text-xl">Loading QR code...</div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-600 to-purple-400 p-6">
      <div className="bg-white p-8 rounded-2xl shadow-2xl text-center max-w-md">
        <h2 className="text-3xl font-bold mb-4 text-indigo-700">Login on Mobile</h2>
        <p className="mb-6 text-gray-700">Scan this QR code with your Mobile app to log in:</p>
        <div className="flex justify-center mb-6 p-4 bg-white rounded-lg">
          <QRCode value={qrToken} size={200} />
        </div>
        <div className={`p-3 rounded-lg ${
          status === "pending" ? "bg-yellow-100 text-yellow-800" :
          status === "verified" ? "bg-green-100 text-green-800" :
          "bg-red-100 text-red-800"
        }`}>
          Status: {status === "pending" ? "Waiting for scan..." : 
                  status === "verified" ? "✓ Verified! Redirecting..." : 
                  "Expired - Please refresh"}
        </div>
        {status === "expired" && (
          <button
            onClick={() => window.location.reload()}
            className="mt-4 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            Generate New QR Code
          </button>
        )}
      </div>
    </div>
  );
}
