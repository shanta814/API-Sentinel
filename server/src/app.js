const express = require("express");
const cors = require("cors");
const env = require("./config/env");
const healthRoutes = require("./routes/healthRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const incidentRoutes = require("./routes/incidentRoutes");
const logRoutes = require("./routes/logRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const simulatorRoutes = require("./routes/simulatorRoutes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();

// Allow requests from the React frontend during development and deployment
app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// Basic root route so visiting http://localhost:5001 gives a clear response
app.get("/", (req, res) => {
  res.json({
    message: "API Sentinel backend is running",
    healthCheck: "/api/health",
  });
});

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/simulator", simulatorRoutes);

// Handle unknown routes and unexpected errors
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
