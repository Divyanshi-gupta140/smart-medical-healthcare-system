const express = require("express");
const router = express.Router();
const doctorController = require("../controllers/doctorController");

router.get("/", doctorController.getDoctors);
router.get("/me", doctorController.getDoctorByUserId);
router.put("/:id", doctorController.updateDoctorProfile);

module.exports = router;
