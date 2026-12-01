const express = require("express");
const router = express.Router();

const {
  createBmi,
  getAllBMIController,
  getBMIById,
  sortData,
  sortValue,
  generatePDF,
  generateCsv,
} = require("../controller/bmiController");
const authMiddleware = require("../middleware/authenticateMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

router.post("/bmi/create", authMiddleware, createBmi);
router.get("/bmi/all", authMiddleware, authorizeRoles("admin"), getAllBMIController);
router.get("/bmi/:id", authMiddleware, getBMIById);
router.post("/sort", sortData);
router.post("/sort-value", sortValue);
router.post("/bmi/generate-pdf", authMiddleware, generatePDF);
router.post("/generate-csv", authMiddleware, generateCsv);

module.exports = router;
