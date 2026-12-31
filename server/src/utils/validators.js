const mongoose = require("mongoose");

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function validatePositiveInt(value, min, max) {
  const num = Number(value);
  return Number.isInteger(num) && num >= min && num <= max ? num : null;
}

function validateServiceInput(body, { isUpdate = false } = {}) {
  const errors = [];
  const data = {};

  if (!isUpdate || body.name !== undefined) {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      errors.push("Service name is required.");
    } else if (name.length > 80) {
      errors.push("Service name cannot exceed 80 characters.");
    } else {
      data.name = name;
    }
  }

  if (!isUpdate || body.url !== undefined) {
    const url = typeof body.url === "string" ? body.url.trim() : "";
    if (!url) {
      errors.push("API URL is required.");
    } else if (!isValidHttpUrl(url)) {
      errors.push("API URL must be a valid http:// or https:// URL.");
    } else {
      data.url = url;
    }
  }

  if (body.description !== undefined) {
    data.description = typeof body.description === "string" ? body.description.trim() : "";
    if (data.description.length > 240) {
      errors.push("Description cannot exceed 240 characters.");
    }
  }

  if (body.expectedStatus !== undefined && body.expectedStatus !== "") {
    const expectedStatus = validatePositiveInt(body.expectedStatus, 100, 599);
    if (expectedStatus === null) {
      errors.push("Expected HTTP status must be an integer between 100 and 599.");
    } else {
      data.expectedStatus = expectedStatus;
    }
  }

  if (body.slowThresholdMs !== undefined && body.slowThresholdMs !== "") {
    const slowThresholdMs = validatePositiveInt(body.slowThresholdMs, 100, 60000);
    if (slowThresholdMs === null) {
      errors.push("Slow threshold must be between 100 and 60000 ms.");
    } else {
      data.slowThresholdMs = slowThresholdMs;
    }
  }

  if (body.timeoutMs !== undefined && body.timeoutMs !== "") {
    const timeoutMs = validatePositiveInt(body.timeoutMs, 500, 30000);
    if (timeoutMs === null) {
      errors.push("Timeout must be between 500 and 30000 ms.");
    } else {
      data.timeoutMs = timeoutMs;
    }
  }

  if (body.failureThreshold !== undefined && body.failureThreshold !== "") {
    const failureThreshold = validatePositiveInt(body.failureThreshold, 1, 10);
    if (failureThreshold === null) {
      errors.push("Failure threshold must be between 1 and 10 consecutive failures.");
    } else {
      data.failureThreshold = failureThreshold;
    }
  }

  return { errors, data };
}

module.exports = { isValidObjectId, isValidHttpUrl, validateServiceInput };
