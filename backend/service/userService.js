const { ForgotPassword, User, BMI } = require("../model/index");
const {
  hashPassword,
  comparePassword,
} = require("../middleware/bcryptMiddleware");
const sendEmail = require("./emailService");
const sequelize = require("../utils/dbConfig");

const createUserService = async (name, email, age, gender, role, password) => {
  const hashedPassword = await hashPassword(password);
  const result = await User.create({
    name,
    email,
    age,
    gender,
    role,
    password: hashedPassword,
  });
  const data = result.toJSON();
  delete data.password;
  return data;
};

const loginService = async (email, password) => {
  const user = await User.findOne({
    where: {
      email,
    },
  });

  if (!user) {
    return false;
  }

  const comparedPassword = await comparePassword(password, user.password);
  console.log(comparedPassword);
  if (!comparedPassword) {
    return false;
  }

  const data = user.toJSON();

  delete data.password;

  return data;
};

const forgotPasswordService = async (email) => {
  const transaction = await sequelize.transaction();

  let user;
  let resetRequest;

  try {
    user = await User.findOne({
      where: { email },
      transaction,
    });

    if (!user) {
      await transaction.rollback();
      return false;
    }

    await ForgotPassword.update(
      { isActive: false },
      {
        where: {
          userId: user.id,
          isActive: true,
        },
        transaction,
      },
    );

    resetRequest = await ForgotPassword.create(
      {
        userId: user.id,
        isActive: true,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      },
      { transaction },
    );

    await transaction.commit();
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    throw error;
  }

  // Send email AFTER database transaction commits
  try {
    const resetUrl = `${process.env.FRONTEND_URL}/loginAuth/reset-password.html?id=${resetRequest.id}`;

    await sendEmail(
      user.email,
      "Reset Password",
      `
        <p>You requested a password reset.</p>
        <a href="${resetUrl}">Reset Password</a>
        <p>This link expires in 30 minutes.</p>
      `,
    );

    return true;
  } catch (error) {
    console.error("Forgot password email error:", error);

    throw new Error("Unable to send password reset email.");
  }
};

const updatePasswordService = async (resetId, password) => {
  const transaction = await sequelize.transaction();

  try {
    const resetRequest = await ForgotPassword.findByPk(resetId, {
      transaction,
    });

    if (!resetRequest) {
      throw new Error("Invalid reset link");
    }

    if (!resetRequest.isActive) {
      throw new Error("Reset link has already been used");
    }

    const hashedPassword = await hashPassword(password);

    await User.update(
      { password: hashedPassword },
      {
        where: {
          id: resetRequest.userId,
        },
        transaction,
      },
    );

    await resetRequest.update(
      {
        isActive: false,
      },
      {
        transaction,
      },
    );

    await transaction.commit();

    return true;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const getAllUserService = async ({ page = 1, limit = 10, search = "" }) => {
  const offset = (page - 1) * limit;

  const where = {};

  if (search) {
    const { Op } = require("sequelize");

    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { email: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const result = await User.findAndCountAll({
    where,
    attributes: {
      exclude: ["password"],
    },
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });

  return {
    rows: result.rows,
    totalCount: result.count,
    currentPage: page,
    limit,
    totalPages: Math.ceil(result.count / limit),
  };
};

const getUserByIdService = async (id) => {
  return await User.findByPk(id, {
    attributes: ["id", "name", "email", "age", "gender", "role", "isPremium"],
    include: [
      {
        model: BMI,
        attributes: [
          "id",
          "name",
          "age",
          "weight",
          "height",
          "bmIndex",
          "bmr",
          "bfp",
          "createdAt",
        ],
        separate: true,
        limit: 1,
        order: [["createdAt", "DESC"]],
      },
    ],
  });
};

const updateUserByIdService = async (
  userId,
  name,
  email,
  age,
  gender,
  role,
) => {
  const user = await User.findByPk(userId);

  if (!user) {
    return "User does not exist";
  }

  const response = await user.update({
    name,
    email,
    age,
    gender,
    role,
  });

  return response;
};

const deleteUserByIdService = async (id) => {
  const response = await User.findByPk(id);
  return response.destroy();
};

module.exports = {
  createUserService,
  loginService,
  forgotPasswordService,
  updatePasswordService,
  getUserByIdService,
  updateUserByIdService,
  deleteUserByIdService,
  getAllUserService,
};
