const Service = require("../models/Service");
const CheckLog = require("../models/CheckLog");
const Incident = require("../models/Incident");
const { performHealthCheck, checkAllServices } = require("../services/monitorService");
const { isValidObjectId, validateServiceInput } = require("../utils/validators");

async function listServices(req, res, next) {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    res.json({ services });
  } catch (err) {
    next(err);
  }
}

async function getService(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid ID", message: "Service ID is not valid." });
    }

    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ error: "Not Found", message: "Service not found." });
    }

    res.json({ service });
  } catch (err) {
    next(err);
  }
}

async function createService(req, res, next) {
  try {
    const { errors, data } = validateServiceInput(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: "Validation Error", message: errors.join(" "), errors });
    }

    const service = await Service.create(data);
    res.status(201).json({ service });
  } catch (err) {
    next(err);
  }
}

async function updateService(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid ID", message: "Service ID is not valid." });
    }

    const { errors, data } = validateServiceInput(req.body, { isUpdate: true });
    if (errors.length > 0) {
      return res.status(400).json({ error: "Validation Error", message: errors.join(" "), errors });
    }

    const service = await Service.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });

    if (!service) {
      return res.status(404).json({ error: "Not Found", message: "Service not found." });
    }

    res.json({ service });
  } catch (err) {
    next(err);
  }
}

async function deleteService(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid ID", message: "Service ID is not valid." });
    }

    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) {
      return res.status(404).json({ error: "Not Found", message: "Service not found." });
    }

    // Clean up logs and incidents linked to the deleted service so stats stay accurate
    await Promise.all([
      CheckLog.deleteMany({ service: service._id }),
      Incident.deleteMany({ service: service._id }),
    ]);

    res.json({ message: "Service deleted successfully.", deletedId: service._id });
  } catch (err) {
    next(err);
  }
}

async function checkService(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid ID", message: "Service ID is not valid." });
    }

    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ error: "Not Found", message: "Service not found." });
    }

    const result = await performHealthCheck(service);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function checkAll(req, res, next) {
  try {
    const results = await checkAllServices();
    res.json({ checkedCount: results.length, results });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listServices,
  getService,
  createService,
  updateService,
  deleteService,
  checkService,
  checkAll,
};
