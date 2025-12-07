const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    sender: { type: String, required: true },
    receiver: { type: String, required: true },
    ciphertext: { type: String, required: true },
    iv: { type: String, default: "" },
    authTag: { type: String, default: "" }, // For AES-GCM authentication
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);
