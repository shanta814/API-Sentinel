const express = require("express");
const {
  getSimulatorStatus,
  setSimulatorMode,
  handleTarget,
  handleHealthy,
  handleSlow,
  handleFail,
} = require("../controllers/simulatorController");

const router = express.Router();

router.get("/status", getSimulatorStatus);
router.post("/mode", setSimulatorMode);
router.get("/target", handleTarget);
router.get("/healthy", handleHealthy);
router.get("/slow", handleSlow);
router.get("/fail", handleFail);

module.exports = router;
