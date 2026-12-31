const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Service name is required"],
      trim: true,
      maxlength: [80, "Service name cannot exceed 80 characters"],
    },
    url: {
      type: String,
      required: [true, "API URL is required"],
      trim: true,
      maxlength: [500, "API URL cannot exceed 500 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [240, "Description cannot exceed 240 characters"],
      default: "",
    },
    expectedStatus: {
      type: Number,
      default: 200,
      min: 100,
      max: 599,
    },
    slowThresholdMs: {
      type: Number,
      default: 1500,
      min: 100,
      max: 60000,
    },
    timeoutMs: {
      type: Number,
      default: 5000,
      min: 500,
      max: 30000,
    },
    failureThreshold: {
      type: Number,
      default: 2,
      min: 1,
      max: 10,
    },
    status: {
      type: String,
      enum: ["unknown", "healthy", "slow", "failing"],
      default: "unknown",
    },
    consecutiveFailures: {
      type: Number,
      default: 0,
    },
    lastStatusCode: {
      type: Number,
      default: null,
    },
    lastResponseTimeMs: {
      type: Number,
      default: null,
    },
    lastError: {
      type: String,
      default: null,
    },
    lastCheckedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Service", serviceSchema);
