const {
  createUserService,
  loginService,
  forgotPasswordService,
  updatePasswordService,
  getUserByIdService,
  getAllUserService,
  updateUserByIdService,
  deleteUserByIdService,
} = require("../service/userService");
const { generateToken, verifyToken } = require("../utils/jwtConfig");
const {
  successResponse,
  errorResponse,
} = require("../middleware/responseHandleMiddleware");

const createUserController = async (req, res) => {
  try {
    const { name, email, age, gender, role, password } = req.body;

    const response = await createUserService(
      name,
      email,
      age,
      gender,
      role,
      password,
    );
    return successResponse(res, 201, "User added successfully", response);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    const response = await loginService(email, password);

    if (!response) {
      return errorResponse(res, 401, "Invalid email or password");
    }
    const token = generateToken(response.id);
    return successResponse(res, 200, "Login successfully", response, token);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

const forgotPasswordController = async (req, res) => {
  try {
    const { email } = req.body;
    const response = await forgotPasswordService(email);
    return successResponse(res, 200, "Email sent successfully", response);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

const getUserByMeController = async (req, res) => {
  try {
    const response = await getUserByIdService(req.user.id);

    return successResponse(res, 200, "User fetched successfully", response);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

const getAllUserController = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10),
    );

    const search = String(req.query.search || "").trim();

    const response = await getAllUserService({
      page,
      limit,
      search,
    });

    return successResponse(res, 200, "Users fetched successfully", response);
  } catch (error) {
    console.error("Get All Users Error:", error);
    return errorResponse(res, 500, "Unable to fetch users");
  }
};

const updateUserbyIdController = async (req, res) => {
  try {
    const userId = req.params.id;

    const { name, email, age, gender, role } = req.body;

    const response = await updateUserByIdService(
      userId,
      name,
      email,
      age,
      gender,
      role,
    );

    if (!response) {
      return errorResponse(res, 404, "User does not exist");
    }

    return successResponse(res, 200, "User updated successfully", response);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

const updatePasswordController = async (req, res) => {
  try {
    const userId = req.user.id;
    const { password } = req.body;

    const response = await updatePasswordService(userId, password);

    return res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteUserController = async (req, res) => {
  try {
    const { id } = req.params;

    const response = await deleteUserByIdService(id);

    return res.status(200).json({
      success: true,
      message: "deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createUserController,
  loginController,
  forgotPasswordController,
  getUserByMeController,
  updatePasswordController,
  updateUserbyIdController,
  deleteUserController,
  getAllUserController,
};
