const CheckLog = require("../models/CheckLog");
const { isValidObjectId } = require("../utils/validators");

const ALLOWED_STATUSES = ["healthy", "slow", "failing"];

async function listLogs(req, res, next) {
  try {
    const filter = {};

    if (req.query.serviceId) {
      if (!isValidObjectId(req.query.serviceId)) {
        return res.status(400).json({ error: "Invalid ID", message: "serviceId is not valid." });
      }
      filter.service = req.query.serviceId;
    }

    if (req.query.status && ALLOWED_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const rawLimit = Number(req.query.limit) || 50;
    const limit = Math.min(Math.max(rawLimit, 1), 200);

    const logs = await CheckLog.find(filter).sort({ checkedAt: -1 }).limit(limit);
    res.json({ logs });
  } catch (err) {
    next(err);
  }
}

module.exports = { listLogs };
