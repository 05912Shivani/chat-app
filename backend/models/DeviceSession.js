const mongoose = require("mongoose");

const DeviceSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  deviceName: { type: String, default: "Web" },
  sessionToken: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("DeviceSession", DeviceSessionSchema);
