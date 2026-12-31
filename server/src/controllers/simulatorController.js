// In-memory state for the built-in demo API target so you can test
// healthy, slow, and failing responses without needing an external broken API.
const simulatorState = {
  mode: "healthy", // "healthy" | "slow" | "failing"
  slowDelayMs: 2000,
  failStatusCode: 503,
  updatedAt: new Date().toISOString(),
};

const VALID_MODES = ["healthy", "slow", "failing"];

function getSimulatorStatus(req, res) {
  res.json({
    ...simulatorState,
    targetUrl: `${req.protocol}://${req.get("host")}/api/simulator/target`,
  });
}

function setSimulatorMode(req, res) {
  const { mode, slowDelayMs, failStatusCode } = req.body || {};

  if (!VALID_MODES.includes(mode)) {
    return res.status(400).json({
      error: "Validation Error",
      message: 'mode must be one of: "healthy", "slow", "failing".',
    });
  }

  simulatorState.mode = mode;

  if (slowDelayMs !== undefined) {
    const parsedDelay = Number(slowDelayMs);
    if (Number.isInteger(parsedDelay) && parsedDelay >= 200 && parsedDelay <= 10000) {
      simulatorState.slowDelayMs = parsedDelay;
    }
  }

  if (failStatusCode !== undefined) {
    const parsedCode = Number(failStatusCode);
    if (Number.isInteger(parsedCode) && parsedCode >= 400 && parsedCode <= 599) {
      simulatorState.failStatusCode = parsedCode;
    }
  }

  simulatorState.updatedAt = new Date().toISOString();

  res.json({
    message: `Simulator target switched to "${mode}" mode.`,
    ...simulatorState,
    targetUrl: `${req.protocol}://${req.get("host")}/api/simulator/target`,
  });
}

function handleTarget(req, res) {
  if (simulatorState.mode === "slow") {
    return setTimeout(() => {
      res.status(200).json({
        status: "slow",
        message: `Simulated slow response (${simulatorState.slowDelayMs} ms delay)`,
        timestamp: new Date().toISOString(),
      });
    }, simulatorState.slowDelayMs);
  }

  if (simulatorState.mode === "failing") {
    return res.status(simulatorState.failStatusCode).json({
      status: "failing",
      message: `Simulated server failure (HTTP ${simulatorState.failStatusCode})`,
      timestamp: new Date().toISOString(),
    });
  }

  return res.status(200).json({
    status: "healthy",
    message: "Simulated healthy API response",
    timestamp: new Date().toISOString(),
  });
}

function handleHealthy(req, res) {
  res.status(200).json({
    status: "healthy",
    message: "Static healthy simulation endpoint",
    timestamp: new Date().toISOString(),
  });
}

function handleSlow(req, res) {
  const delayMs = Math.min(Math.max(Number(req.query.delayMs) || 2000, 200), 10000);
  setTimeout(() => {
    res.status(200).json({
      status: "slow",
      message: `Static slow simulation endpoint (${delayMs} ms delay)`,
      timestamp: new Date().toISOString(),
    });
  }, delayMs);
}

function handleFail(req, res) {
  const code = Number(req.query.code) || 503;
  const statusCode = code >= 400 && code <= 599 ? code : 503;
  res.status(statusCode).json({
    status: "failing",
    message: `Static failure simulation endpoint (HTTP ${statusCode})`,
    timestamp: new Date().toISOString(),
  });
}

module.exports = {
  getSimulatorStatus,
  setSimulatorMode,
  handleTarget,
  handleHealthy,
  handleSlow,
  handleFail,
};
