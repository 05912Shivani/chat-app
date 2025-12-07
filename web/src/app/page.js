// "use client";
// import { useRouter } from "next/navigation";

// export default function HomePage() {
//   const router = useRouter();

//   return (
//     <div className="relative min-h-screen w-full">
//       {/* Background Banner */}
//       <div
//         className="absolute inset-0 bg-cover bg-center"
//         style={{
//           backgroundImage:
//             "url('https://images.unsplash.com/photo-1525182008055-f88b95ff7980?auto=format&fit=crop&w=1600&q=80')",
//         }}
//       />

//       {/* Overlay */}
//       <div className="absolute inset-0 bg-black/60" />

//       {/* Content */}
//       <div className="relative flex flex-col items-center justify-center min-h-screen text-center text-white px-6">
//         <h1 className="text-5xl font-extrabold mb-4 drop-shadow-lg">
//           ChatApp – Connect Instantly
//         </h1>
//         <p className="text-lg max-w-xl mb-10 opacity-90">
//           Fast, secure and private messaging. Join the community and start
//           chatting in seconds!
//         </p>

//         <div className="flex gap-4">
//           <button
//             onClick={() => router.push("/login")}
//             className="bg-indigo-600 hover:bg-indigo-700 px-8 py-3 rounded-xl text-lg font-semibold transition"
//           >
//             Login
//           </button>

//           <button
//             onClick={() => router.push("/register")}
//             className="bg-white text-indigo-700 hover:bg-gray-200 px-8 py-3 rounded-xl text-lg font-semibold transition"
//           >
//             Register
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }


"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Page() {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(true);

  // Persist theme in localStorage
  useEffect(() => {
    const stored = localStorage.getItem("theme");
    if (stored) setDarkMode(stored === "dark");
  }, []);

  const toggleTheme = () => {
    setDarkMode(!darkMode);
    localStorage.setItem("theme", !darkMode ? "dark" : "light");
  };

  const bgClasses = darkMode ? "bg-gray-900 text-white" : "bg-white text-gray-900";
  const cardBg = darkMode ? "bg-gray-800" : "bg-gray-100";
  const cardText = darkMode ? "text-white" : "text-gray-900";
  const heroGradient = darkMode
    ? "bg-gradient-to-b from-gray-900 via-black/80 to-black/90"
    : "bg-gradient-to-b from-indigo-200 via-indigo-100 to-white";

  return (
    <div className={`relative min-h-screen w-full ${bgClasses}`}>
      {/* Theme Toggle */}
      <div className="absolute top-4 right-6 z-20">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full border border-gray-400 hover:bg-gray-200 transition flex items-center justify-center"
        >
          {darkMode ? (
            // Sun icon for Light Mode
            <svg
              className="w-6 h-6 text-yellow-400"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 4.354a1 1 0 011 1V7a1 1 0 11-2 0V5.354a1 1 0 011-1zM12 16a4 4 0 100-8 4 4 0 000 8zm7.657-1.657a1 1 0 010 1.414l-1.243 1.243a1 1 0 01-1.414-1.414l1.243-1.243a1 1 0 011.414 0zM4.586 6.343a1 1 0 011.414 0L7.243 7.586a1 1 0 01-1.414 1.414L4.586 7.757a1 1 0 010-1.414zM20 12a1 1 0 110 2h-1.646a1 1 0 110-2H20zm-15 0a1 1 0 110 2H3a1 1 0 110-2h2zM16.657 19.657a1 1 0 01-1.414 0l-1.243-1.243a1 1 0 011.414-1.414l1.243 1.243a1 1 0 010 1.414zM6.343 17.657a1 1 0 010-1.414L7.586 15a1 1 0 011.414 1.414l-1.243 1.243a1 1 0 01-1.414 0z"/>
            </svg>
          ) : (
            // Moon icon for Dark Mode
            <svg
              className="w-6 h-6 text-gray-900"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z"/>
            </svg>
          )}
        </button>
      </div>

      {/* Hero Section */}
      <div className="relative min-h-screen flex flex-col items-center justify-center text-center px-6">
        <div className={`absolute inset-0 ${heroGradient}`} />

        <div className="relative z-10 flex flex-col items-center gap-6">
          {/* Animated Chat Icon */}
          <div
            className={`mb-4 animate-bounce ${darkMode ? "text-indigo-500" : "text-indigo-600"}`}
          >
            <svg className="w-20 h-20" fill="currentColor" viewBox="0 0 24 24">
              <path d="M2 2v20l4-4h16V2H2zm18 12H6.83L4 18V4h16v10z"/>
            </svg>
          </div>

          <h1 className="text-5xl font-extrabold mb-2 drop-shadow-lg">
            ChatApp – Connect Instantly
          </h1>
          <p className="text-lg max-w-xl opacity-90">
            Secure, private, and lightning-fast messaging across devices.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => router.push("/login")}
              className="bg-indigo-600 hover:bg-indigo-700 px-8 py-3 rounded-xl shadow-lg text-lg font-semibold transition-transform transform hover:scale-105"
            >
              Login
            </button>
            <button
              onClick={() => router.push("/register")}
              className={`${darkMode ? "bg-white text-indigo-700 hover:bg-gray-200" : "bg-indigo-600 text-white hover:bg-indigo-700"} px-8 py-3 rounded-xl shadow-lg text-lg font-semibold transition-transform transform hover:scale-105`}
            >
              Register
            </button>
          </div>

          <p className="mt-4 text-sm opacity-80">
            No spam. No ads. Just your private messages.
          </p>
        </div>
      </div>

      {/* Features Section */}
      <div className="flex flex-col sm:flex-row justify-center gap-6 mt-16 px-6 text-center">
        <div className={`${cardBg} p-6 rounded-xl shadow-lg flex-1 flex flex-col items-center gap-3`}>
          <svg className="w-10 h-10 text-indigo-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
          <h3 className="text-xl font-semibold">Fast Messaging</h3>
          <p className={cardText}>Send messages instantly across devices.</p>
        </div>
        <div className={`${cardBg} p-6 rounded-xl shadow-lg flex-1 flex flex-col items-center gap-3`}>
          <svg className="w-10 h-10 text-indigo-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 1v22M1 12h22"/>
          </svg>
          <h3 className="text-xl font-semibold">End-to-End Encryption</h3>
          <p className={cardText}>Your chats are private & secure.</p>
        </div>
        <div className={`${cardBg} p-6 rounded-xl shadow-lg flex-1 flex flex-col items-center gap-3`}>
          <svg className="w-10 h-10 text-indigo-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M4 4h16v16H4z"/>
          </svg>
          <h3 className="text-xl font-semibold">Cross-Device Sync</h3>
          <p className={cardText}>Chat seamlessly on Web & Mobile.</p>
        </div>
      </div>

      {/* CTA Section */}
      <div className="mt-16 flex flex-col items-center gap-4 px-6 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold mb-2">Get Started Today</h2>
        <p className="max-w-xl opacity-90 mb-6">
          Join ChatApp and experience secure, private messaging on any device.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => router.push("/login")}
            className="bg-indigo-600 hover:bg-indigo-700 px-8 py-3 rounded-xl shadow-lg text-lg font-semibold transition-transform transform hover:scale-105"
          >
            Login
          </button>
          <button
            onClick={() => router.push("/register")}
            className={`${darkMode ? "bg-white text-indigo-700 hover:bg-gray-200" : "bg-indigo-600 text-white hover:bg-indigo-700"} px-8 py-3 rounded-xl shadow-lg text-lg font-semibold transition-transform transform hover:scale-105`}
          >
            Register
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className={`${bgClasses} text-center py-6 mt-16`}>
        <p>© 2025 ChatApp. Made with ❤️ using Next.js & React Native.</p>
        <div className="flex justify-center gap-4 mt-2">
          <a href="#" className="hover:underline">Privacy Policy</a>
          <a href="#" className="hover:underline">Terms</a>
          <a href="#" className="hover:underline">GitHub</a>
        </div>
      </footer>
    </div>
  );
}
