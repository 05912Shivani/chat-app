// "use client";
// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import api from "../../utils/api";

// export default function Register() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const router = useRouter();

//   const handleRegister = async () => {
//     if (!email || !password) {
//       alert("Please enter both email and password");
//       return;
//     }
    
//     try {
//       const res = await api.post("/auth/register", { email, password });
//       alert(res.data.message || "Registration successful!");
//       router.push("/login");
//     } catch (err) {
//       console.error("Registration error:", err);
//       const errorMessage = err.response?.data?.message || 
//                            err.message || 
//                            (err.code === 'ECONNREFUSED' ? "Cannot connect to server. Make sure the backend is running on port 5000." : "Error registering");
//       alert(errorMessage);
//     }
//   };

//   return (
//     <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-purple-400 to-indigo-600 p-6">
//       <div className="bg-white p-8 rounded-2xl shadow-2xl w-96 text-center">
//         <h2 className="text-3xl font-bold mb-6 text-indigo-700">Create Account</h2>

//         <input
//           className="w-full p-3 border rounded-lg mb-4 placeholder-gray-600 text-black"
//           placeholder="Enter Email"
//           type="email"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//         />

//         <input
//           className="w-full p-3 border rounded-lg mb-6 placeholder-gray-600 text-black"
//           placeholder="Enter Password"
//           type="password"
//           value={password}
//           onChange={(e) => setPassword(e.target.value)}
//         />

//         <button
//           onClick={handleRegister}
//           className="bg-indigo-600 text-white w-full py-3 rounded-lg hover:bg-indigo-700 transition font-semibold"
//         >
//           Register
//         </button>

//         <p className="mt-4 text-gray-700">
//           Already have an account?{" "}
//           <span
//             className="text-indigo-700 font-semibold cursor-pointer"
//             onClick={() => router.push("/login")}
//           >
//             Login
//           </span>
//         </p>
//       </div>
//     </div>
//   );
// }


"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "../../utils/api";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleRegister = async () => {
    if (!email || !password) {
      alert("Please enter both email and password");
      return;
    }
    
    try {
      const res = await api.post("/auth/register", { email, password });
      alert(res.data.message || "Registration successful!");
      router.push("/login");
    } catch (err) {
      console.error("Registration error:", err);
      const errorMessage = err.response?.data?.message || 
                           err.message || 
                           (err.code === 'ECONNREFUSED' ? "Cannot connect to server. Make sure the backend is running on port 5000." : "Error registering");
      alert(errorMessage);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-purple-600 to-indigo-700 p-6">
      <div className="bg-white dark:bg-gray-900 p-10 rounded-3xl shadow-2xl w-full max-w-md text-center relative">
        
        {/* Header */}
        <h2 className="text-4xl font-extrabold mb-6 text-indigo-600 dark:text-indigo-400 drop-shadow-md">
          Create Account
        </h2>

        {/* Inputs */}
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

        {/* Register Button */}
        <button
          onClick={handleRegister}
          className="bg-indigo-600 hover:bg-indigo-700 text-white w-full py-3 rounded-xl font-semibold shadow-md transform transition hover:scale-105"
        >
          Register
        </button>

        {/* Login Link */}
        <p className="mt-6 text-gray-700 dark:text-gray-300">
          Already have an account?{" "}
          <span
            className="text-indigo-600 dark:text-indigo-400 font-semibold cursor-pointer hover:underline"
            onClick={() => router.push("/login")}
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
}
