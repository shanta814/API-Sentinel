const mongoose = require("mongoose");
const env = require("../config/env");
const { getDbStatus } = require("../config/db");

async function getHealth(req, res) {
  const dbStatus = getDbStatus();
  let dbPingOk = false;
  let dbPingMs = null;

  if (mongoose.connection.readyState === 1 && mongoose.connection.db) {
    const start = Date.now();
    try {
      await mongoose.connection.db.admin().ping();
      dbPingOk = true;
      dbPingMs = Date.now() - start;
    } catch {
      dbPingOk = false;
    }
  }

  const isHealthy = dbStatus === "connected" && dbPingOk;

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? "ok" : "degraded",
    service: "API Sentinel Backend",
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database: {
      status: dbStatus,
      name: mongoose.connection.name || null,
      pingOk: dbPingOk,
      pingMs: dbPingMs,
    },
  });
}

module.exports = { getHealth };
