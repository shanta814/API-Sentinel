const app = require("./app");
const env = require("./config/env");
const { connectDB, disconnectDB } = require("./config/db");

let server;

async function startServer() {
  try {
    await connectDB();

    server = app.listen(env.port, () => {
      console.log(
        `[Server] API Sentinel running on http://localhost:${env.port} (${env.nodeEnv})`
      );
      console.log(`[Server] Health check: http://localhost:${env.port}/api/health`);
    });

    server.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.error(
          `[Server] Port ${env.port} is already in use. Stop the other process or change PORT in server/.env.`
        );
      } else {
        console.error("[Server] HTTP server error:", err.message);
      }
      process.exit(1);
    });
  } catch (err) {
    console.error("[Startup] Failed to start server:", err.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  await disconnectDB();
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
