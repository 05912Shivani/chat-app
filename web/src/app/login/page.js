// "use client";
// import { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import api from "../../utils/api";
// import QRCode from "react-qr-code";

// export default function Login() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [qrToken, setQrToken] = useState(null);
//   const [polling, setPolling] = useState(false);
//   const router = useRouter();

//   const handleLogin = async () => {
//     try {
//       const res = await api.post("/auth/login", { email, password });
//       localStorage.setItem("sessionToken", res.data.sessionToken);
//       localStorage.setItem("userId", res.data.user._id);
//       localStorage.setItem("userEmail", res.data.user.email);
      
//       // Start token refresh
//       const { startTokenRefresh } = await import("../../utils/api");
//       startTokenRefresh();
      
//       router.push("/chat");
//     } catch (err) {
//       alert(err.response?.data?.message || "Error logging in");
//     }
//   };

//   const handleGenerateQR = async () => {
//     try {
//       const res = await api.get("/auth/qr/generate");
//       setQrToken(res.data.qrToken);
//       setPolling(true);
//     } catch (err) {
//       console.error("QR generation failed", err);
//     }
//   };

//   useEffect(() => {
//     if (!polling || !qrToken) return;
//     const interval = setInterval(async () => {
//       try {
//         const res = await api.get("/auth/qr/status", { params: { qrToken } });
//         if (res.data.status === "verified") {
//           localStorage.setItem("userId", res.data.userId);
//           if (res.data.sessionToken) {
//             localStorage.setItem("sessionToken", res.data.sessionToken);
//             // Start token refresh
//             const { startTokenRefresh } = await import("../../utils/api");
//             startTokenRefresh();
//           }
//           setPolling(false);
//           router.push("/chat");
//         }
//       } catch (err) {
//         console.error("Polling error", err);
//       }
//     }, 2000);
//     return () => clearInterval(interval);
//   }, [polling, qrToken]);

//   return (
//     <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-600 to-purple-400 p-6">
//       <div className="bg-white p-8 rounded-2xl shadow-2xl w-96 text-center">
//         <h2 className="text-3xl font-bold mb-6 text-indigo-700">Login</h2>

//         <input className="w-full p-3 border rounded-lg mb-4 placeholder-gray-600 text-black"
//           placeholder="Enter Email" value={email} type="email" onChange={(e) => setEmail(e.target.value)}
//         />
//         <input className="w-full p-3 border rounded-lg mb-6 placeholder-gray-600 text-black"
//           placeholder="Enter Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
//         />

//         <button onClick={handleLogin} className="bg-indigo-600 text-white w-full py-3 rounded-lg hover:bg-indigo-700 transition font-semibold mb-4">
//           Login
//         </button>

//         {/* <button onClick={handleGenerateQR} className="bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600 transition mb-2">
//           Login via QR
//         </button> */}

//         {qrToken && <div className="mt-2 text-center">
//           <QRCode value={qrToken} size={180} />
//           <p className="text-sm text-gray-600 mt-2">Scan this QR code with mobile app</p>
//         </div>}
//       </div>
//     </div>
//   );
// }


"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "../../utils/api";
import QRCode from "react-qr-code";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [qrToken, setQrToken] = useState(null);
  const [polling, setPolling] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    try {
      const res = await api.post("/auth/login", { email, password });
      localStorage.setItem("sessionToken", res.data.sessionToken);
      localStorage.setItem("userId", res.data.user._id);
      localStorage.setItem("userEmail", res.data.user.email);

      const { startTokenRefresh } = await import("../../utils/api");
      startTokenRefresh();

      router.push("/chat");
    } catch (err) {
      alert(err.response?.data?.message || "Error logging in");
    }
  };

  const handleGenerateQR = async () => {
    try {
      const res = await api.get("/auth/qr/generate");
      setQrToken(res.data.qrToken);
      setPolling(true);
    } catch (err) {
      console.error("QR generation failed", err);
    }
  };

  useEffect(() => {
    if (!polling || !qrToken) return;
    const interval = setInterval(async () => {
      try {
        const res = await api.get("/auth/qr/status", { params: { qrToken } });
        if (res.data.status === "verified") {
          localStorage.setItem("userId", res.data.userId);
          if (res.data.sessionToken) {
            localStorage.setItem("sessionToken", res.data.sessionToken);
            const { startTokenRefresh } = await import("../../utils/api");
            startTokenRefresh();
          }
          setPolling(false);
          router.push("/chat");
        }
      } catch (err) {
        console.error("Polling error", err);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [polling, qrToken]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-600 to-purple-500 p-6">
      <div className="bg-white dark:bg-gray-900 p-10 rounded-3xl shadow-2xl w-full max-w-md text-center relative overflow-hidden">
        
        <h2 className="text-4xl font-extrabold mb-6 text-indigo-600 dark:text-indigo-400 drop-shadow-md">
          Login
        </h2>

        <input
          className="w-full p-4 border border-gray-300 dark:border-gray-700 rounded-xl mb-4 placeholder-gray-400 text-gray-900 dark:text-gray-200 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition"
          placeholder="Enter Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="w-full p-4 border border-gray-300 dark:border-gray-700 rounded-xl mb-6 placeholder-gray-400 text-gray-900 dark:text-gray-200 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition"
          placeholder="Enter Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={handleLogin}
          className="bg-indigo-600 hover:bg-indigo-700 text-white w-full py-3 rounded-xl font-semibold shadow-md transform transition hover:scale-105 mb-4"
        >
          Login
        </button>

        {/* QR Section */}
        {/* <button onClick={handleGenerateQR} className="bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600 transition mb-2">
          Login via QR
        </button> */}

        {qrToken && (
          <div className="mt-4 text-center">
            <QRCode value={qrToken} size={180} />
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Scan this QR code with mobile app
            </p>
          </div>
        )}

        <p className="mt-6 text-gray-700 dark:text-gray-300">
          Don't have an account?{" "}
          <span
            className="text-indigo-600 dark:text-indigo-400 font-semibold cursor-pointer hover:underline"
            onClick={() => router.push("/register")}
          >
            Register
          </span>
        </p>
      </div>
    </div>
  );
}
