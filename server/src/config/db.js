const mongoose = require("mongoose");
const env = require("./env");

const READY_STATES = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

async function connectDB() {
  mongoose.connection.on("connected", () => {
    console.log(
      `[MongoDB] Connected to database "${mongoose.connection.name}" at ${mongoose.connection.host}:${mongoose.connection.port}`
    );
  });

  mongoose.connection.on("error", (err) => {
    console.error("[MongoDB] Connection error:", err.message);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("[MongoDB] Disconnected");
  });

  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });
}

function getDbStatus() {
  return READY_STATES[mongoose.connection.readyState] || "unknown";
}

async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}

module.exports = { connectDB, getDbStatus, disconnectDB };
