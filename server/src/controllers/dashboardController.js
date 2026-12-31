const Service = require("../models/Service");
const CheckLog = require("../models/CheckLog");
const Incident = require("../models/Incident");

async function getDashboardSummary(req, res, next) {
  try {
    const [
      services,
      openIncidents,
      acknowledgedIncidents,
      resolvedIncidents,
      totalChecks,
      failedChecks,
      avgStats,
      recentChecks,
      activeIncidents,
      trendLogs,
    ] = await Promise.all([
      Service.find({}, "name url status lastResponseTimeMs lastCheckedAt"),
      Incident.countDocuments({ status: "open" }),
      Incident.countDocuments({ status: "acknowledged" }),
      Incident.countDocuments({ status: "resolved" }),
      CheckLog.countDocuments(),
      CheckLog.countDocuments({ status: "failing" }),
      CheckLog.aggregate([
        {
          $group: {
            _id: null,
            averageResponseTimeMs: { $avg: "$responseTimeMs" },
          },
        },
      ]),
      CheckLog.find().sort({ checkedAt: -1 }).limit(8),
      Incident.find({ status: { $in: ["open", "acknowledged"] } })
        .sort({ openedAt: -1 })
        .limit(5),
      CheckLog.find().sort({ checkedAt: -1 }).limit(20),
    ]);

    const serviceCounts = {
      total: services.length,
      healthy: 0,
      slow: 0,
      failing: 0,
      unknown: 0,
    };

    for (const service of services) {
      if (serviceCounts[service.status] !== undefined) {
        serviceCounts[service.status] += 1;
      }
    }

    const averageResponseTimeMs =
      avgStats.length > 0 ? Math.round(avgStats[0].averageResponseTimeMs) : 0;

    // Reverse so the response-time chart reads oldest -> newest left-to-right
    const responseTrend = trendLogs
      .slice()
      .reverse()
      .map((log) => ({
        id: log._id,
        serviceName: log.serviceName,
        responseTimeMs: log.responseTimeMs,
        status: log.status,
        checkedAt: log.checkedAt,
      }));

    res.json({
      services: {
        ...serviceCounts,
        unhealthy: serviceCounts.failing,
      },
      incidents: {
        open: openIncidents,
        acknowledged: acknowledgedIncidents,
        resolved: resolvedIncidents,
        active: openIncidents + acknowledgedIncidents,
      },
      checks: {
        total: totalChecks,
        failed: failedChecks,
        averageResponseTimeMs,
      },
      recentChecks,
      activeIncidents,
      responseTrend,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getDashboardSummary };
