const express = require("express");
const {
  listIncidents,
  getIncident,
  acknowledgeIncident,
  resolveIncident,
} = require("../controllers/incidentController");

const router = express.Router();

router.get("/", listIncidents);
router.get("/:id", getIncident);
router.patch("/:id/acknowledge", acknowledgeIncident);
router.patch("/:id/resolve", resolveIncident);

module.exports = router;
