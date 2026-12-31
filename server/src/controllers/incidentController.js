const Incident = require("../models/Incident");
const { isValidObjectId } = require("../utils/validators");

const ALLOWED_STATUSES = ["open", "acknowledged", "resolved"];

async function listIncidents(req, res, next) {
  try {
    const filter = {};
    if (req.query.status && ALLOWED_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const [incidents, openCount, acknowledgedCount, resolvedCount] = await Promise.all([
      Incident.find(filter).sort({ openedAt: -1 }),
      Incident.countDocuments({ status: "open" }),
      Incident.countDocuments({ status: "acknowledged" }),
      Incident.countDocuments({ status: "resolved" }),
    ]);

    res.json({
      incidents,
      counts: {
        all: openCount + acknowledgedCount + resolvedCount,
        open: openCount,
        acknowledged: acknowledgedCount,
        resolved: resolvedCount,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getIncident(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid ID", message: "Incident ID is not valid." });
    }

    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ error: "Not Found", message: "Incident not found." });
    }

    res.json({ incident });
  } catch (err) {
    next(err);
  }
}

async function acknowledgeIncident(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid ID", message: "Incident ID is not valid." });
    }

    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ error: "Not Found", message: "Incident not found." });
    }

    if (incident.status !== "open") {
      return res.status(400).json({
        error: "Invalid Transition",
        message: `Only open incidents can be acknowledged (current status: ${incident.status}).`,
      });
    }

    incident.status = "acknowledged";
    incident.acknowledgedAt = new Date();
    await incident.save();

    res.json({ incident });
  } catch (err) {
    next(err);
  }
}

async function resolveIncident(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid ID", message: "Incident ID is not valid." });
    }

    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ error: "Not Found", message: "Incident not found." });
    }

    if (incident.status === "resolved") {
      return res.status(400).json({
        error: "Invalid Transition",
        message: "Incident is already resolved.",
      });
    }

    const resolutionNote =
      typeof req.body?.resolutionNote === "string" ? req.body.resolutionNote.trim().slice(0, 300) : "";

    incident.status = "resolved";
    incident.resolvedAt = new Date();
    if (!incident.acknowledgedAt) {
      incident.acknowledgedAt = incident.resolvedAt;
    }
    if (resolutionNote) {
      incident.resolutionNote = resolutionNote;
    }
    await incident.save();

    res.json({ incident });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listIncidents,
  getIncident,
  acknowledgeIncident,
  resolveIncident,
};
