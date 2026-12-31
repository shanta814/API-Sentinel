const axios = require("axios");
const Service = require("../models/Service");
const CheckLog = require("../models/CheckLog");
const Incident = require("../models/Incident");
const { explainFailure } = require("./failureExplainer");

async function performHealthCheck(service) {
  const startTime = Date.now();
  let status = "healthy";
  let statusCode = null;
  let errorCode = null;
  let errorMessage = null;

  try {
    const response = await axios.get(service.url, {
      timeout: service.timeoutMs,
      // Do not throw on 4xx/5xx so we can record and classify every HTTP status
      validateStatus: () => true,
      headers: {
        "User-Agent": "API-Sentinel-Monitor/1.0",
      },
    });

    statusCode = response.status;
    const responseTimeMs = Date.now() - startTime;

    if (statusCode !== service.expectedStatus) {
      status = "failing";
      errorMessage = `Expected HTTP ${service.expectedStatus}, got HTTP ${statusCode}`;
    } else if (responseTimeMs > service.slowThresholdMs) {
      status = "slow";
    } else {
      status = "healthy";
    }

    return await saveCheckOutcome(service, {
      status,
      statusCode,
      responseTimeMs,
      errorCode,
      errorMessage,
    });
  } catch (err) {
    const responseTimeMs = Date.now() - startTime;
    errorCode = err.code || null;
    errorMessage =
      errorCode === "ECONNABORTED"
        ? `Request timed out after ${service.timeoutMs} ms`
        : err.message || "Network error during health check";

    return await saveCheckOutcome(service, {
      status: "failing",
      statusCode: null,
      responseTimeMs,
      errorCode,
      errorMessage,
    });
  }
}

async function saveCheckOutcome(service, outcome) {
  const checkedAt = new Date();

  const log = await CheckLog.create({
    service: service._id,
    serviceName: service.name,
    url: service.url,
    status: outcome.status,
    statusCode: outcome.statusCode,
    responseTimeMs: outcome.responseTimeMs,
    errorMessage: outcome.errorMessage,
    checkedAt,
  });

  service.status = outcome.status;
  service.lastStatusCode = outcome.statusCode;
  service.lastResponseTimeMs = outcome.responseTimeMs;
  service.lastError = outcome.errorMessage;
  service.lastCheckedAt = checkedAt;

  let incident = null;

  if (outcome.status === "failing") {
    service.consecutiveFailures += 1;

    if (service.consecutiveFailures >= service.failureThreshold) {
      const explanation = explainFailure({
        statusCode: outcome.statusCode,
        expectedStatus: service.expectedStatus,
        errorCode: outcome.errorCode,
        errorMessage: outcome.errorMessage,
        timeoutMs: service.timeoutMs,
      });

      // Prevent duplicate open/acknowledged incidents for the same service
      const existingIncident = await Incident.findOne({
        service: service._id,
        status: { $in: ["open", "acknowledged"] },
      });

      if (existingIncident) {
        existingIncident.failureCount += 1;
        existingIncident.lastFailedAt = checkedAt;
        existingIncident.reason = explanation.reason;
        existingIncident.possibleCauses = explanation.possibleCauses;
        existingIncident.lastStatusCode = outcome.statusCode;
        existingIncident.lastResponseTimeMs = outcome.responseTimeMs;
        existingIncident.recoveryDetected = false;
        existingIncident.recoveredAt = null;
        await existingIncident.save();
        incident = existingIncident;
      } else {
        incident = await Incident.create({
          service: service._id,
          serviceName: service.name,
          url: service.url,
          status: "open",
          failureCount: service.consecutiveFailures,
          reason: explanation.reason,
          possibleCauses: explanation.possibleCauses,
          lastStatusCode: outcome.statusCode,
          lastResponseTimeMs: outcome.responseTimeMs,
          openedAt: checkedAt,
          lastFailedAt: checkedAt,
        });
      }
    }
  } else {
    service.consecutiveFailures = 0;

    // Flag active incidents when the service starts responding successfully again
    const activeIncident = await Incident.findOne({
      service: service._id,
      status: { $in: ["open", "acknowledged"] },
    });

    if (activeIncident && !activeIncident.recoveryDetected) {
      activeIncident.recoveryDetected = true;
      activeIncident.recoveredAt = checkedAt;
      await activeIncident.save();
      incident = activeIncident;
    }
  }

  await service.save();

  return { service, log, incident };
}

async function checkAllServices() {
  const services = await Service.find().sort({ createdAt: -1 });
  const results = await Promise.allSettled(
    services.map((service) => performHealthCheck(service))
  );

  return results.map((result, index) => {
    if (result.status === "fulfilled") {
      return {
        serviceId: services[index]._id,
        ok: true,
        status: result.value.log.status,
        responseTimeMs: result.value.log.responseTimeMs,
      };
    }

    return {
      serviceId: services[index]._id,
      ok: false,
      error: result.reason?.message || "Check failed unexpectedly",
    };
  });
}

module.exports = { performHealthCheck, checkAllServices };
