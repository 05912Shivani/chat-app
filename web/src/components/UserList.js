"use client";
import { useState, useEffect } from "react";
import api from "../utils/api";

export default function UserList({ currentUserId, onSelectUser, selectedUserId }) {
  const [users, setUsers] = useState([]);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/user/list");
      const otherUsers = res.data.filter(u => String(u._id) !== String(currentUserId));
      setUsers(otherUsers);
    } catch (err) {
      console.error("fetchUsers error:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
    const interval = setInterval(fetchUsers, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-56 bg-gray-100 p-2 flex flex-col gap-2 overflow-y-auto border-r">
      <h3 className="font-bold text-gray-700 mb-2">Users</h3>
      {users.map(user => (
        <button key={user._id} onClick={() => onSelectUser(user._id)}
          className={`text-left p-2 rounded hover:bg-indigo-200 transition ${
            selectedUserId === user._id ? "bg-indigo-300 font-bold" : "text-gray-800"
          }`}
        >
          {user.email}
        </button>
      ))}
      {users.length === 0 && <div className="text-gray-500 text-sm">No other users</div>}
    </div>
  );
}
