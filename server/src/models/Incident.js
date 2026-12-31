const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
      index: true,
    },
    serviceName: {
      type: String,
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["open", "acknowledged", "resolved"],
      default: "open",
      index: true,
    },
    failureCount: {
      type: Number,
      default: 1,
    },
    reason: {
      type: String,
      required: true,
    },
    possibleCauses: {
      type: [String],
      default: [],
    },
    lastStatusCode: {
      type: Number,
      default: null,
    },
    lastResponseTimeMs: {
      type: Number,
      default: null,
    },
    recoveryDetected: {
      type: Boolean,
      default: false,
    },
    recoveredAt: {
      type: Date,
      default: null,
    },
    resolutionNote: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
    openedAt: {
      type: Date,
      default: Date.now,
    },
    lastFailedAt: {
      type: Date,
      default: Date.now,
    },
    acknowledgedAt: {
      type: Date,
      default: null,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Incident", incidentSchema);
