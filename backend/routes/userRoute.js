const express = require("express");
const { loginLimiter } = require("../middleware/rateLimitingMiddleware");
const authMiddleware = require("../middleware/authenticateMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const {
  createUserController,
  loginController,
  forgotPasswordController,
  updatePasswordController,
  updateUserbyIdController,
  getUserByMeController,
  deleteUserController,
  getAllUserController
} = require("../controller/userController");

const router = express.Router();

router.post("/user/register", createUserController);
router.post("/user/login", loginLimiter, loginController);
router.post("/user/password/forgotPassword", forgotPasswordController);
router.get("/user/all", authMiddleware,authorizeRoles("admin"), getAllUserController);
router.get("/user/me", authMiddleware, getUserByMeController);
router.patch(
  "/user/:id",
  authMiddleware,
  updateUserbyIdController,
);
router.patch(
  "/user/password/reset/:id",
  authMiddleware,
  updatePasswordController,
);
router.delete(
  "/user/:id",
  authMiddleware,
  authorizeRoles("admin"),
  deleteUserController,
);

module.exports = router;
