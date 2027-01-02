const express = require("express");
const router = express.Router();
const patientController = require("../controllers/patientController");

router.post("/", patientController.addPatient);
router.get("/", patientController.getPatients);
// Patient profile helpers
router.get("/me", patientController.getPatientByUserId);
router.put("/:id", patientController.updatePatient);
router.get("/:id", patientController.getPatientById);

module.exports = router;
