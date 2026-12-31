const express = require("express");
const {
  listServices,
  getService,
  createService,
  updateService,
  deleteService,
  checkService,
  checkAll,
} = require("../controllers/serviceController");

const router = express.Router();

router.get("/", listServices);
router.post("/check-all", checkAll);
router.get("/:id", getService);
router.post("/", createService);
router.put("/:id", updateService);
router.delete("/:id", deleteService);
router.post("/:id/check", checkService);

module.exports = router;
