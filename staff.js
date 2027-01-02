const express = require("express");
const router = express.Router();
const staffController = require("../controllers/staffController");

router.get("/appointments", staffController.getStaffAppointments);
router.get("/medicines", staffController.getStaffMedicines);

module.exports = router;

