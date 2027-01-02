const express = require("express");
const router = express.Router();
const testsController = require("../controllers/testsController");

router.post("/", testsController.addTest);
router.get("/", testsController.getTests);

module.exports = router;

