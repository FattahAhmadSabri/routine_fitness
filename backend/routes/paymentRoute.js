const express = require("express");
const authMiddleware = require("../middleware/authenticateMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const {
  cashfreeOrderController,
  getOrderStatusCashfreeController,
} = require("../controller/cashfreeOrderController");

const {
  getPaymentController,
  getAllPaymentController,
} = require("../controller/paymentRecordController");

const router = express.Router();

// Create Cashfree order
router.post("/payments/create_order", authMiddleware, cashfreeOrderController);

// Get all payment records from PostgreSQL
router.get("/payments/all", authMiddleware,authorizeRoles("admin"), getAllPaymentController);

// Get payment record from PostgreSQL
router.get("/payments/status/:orderId", authMiddleware, getPaymentController);

// Get individual order payment status from Cashfree
router.get(
  "/payments/:orderId",
  authMiddleware,
  getOrderStatusCashfreeController,
);

module.exports = router;
