const { User, Payment } = require("../model/index");
const { Op } = require("sequelize");

const getPaymentStatus = async (orderId) => {
  return await Payment.findOne({
    where: { orderId },
  });
};

const getAllPaymentService = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "",
}) => {
  const offset = (page - 1) * limit;

  const where = {};

  if (status) {
    where.status = status;
  }

  if (search) {
    where[Op.or] = [
      { orderId: { [Op.iLike]: `%${search}%` } },
      { paymentId: { [Op.iLike]: `%${search}%` } },
      { "$User.name$": { [Op.iLike]: `%${search}%` } },
      { "$User.email$": { [Op.iLike]: `%${search}%` } },
    ];
  }

  const result = await Payment.findAndCountAll({
    where,
    include: [
      {
        model: User,
        attributes: ["id", "name", "email"],
      },
    ],
    order: [["createdAt", "DESC"]],
    limit,
    offset,
    distinct: true,
  });

  return {
    rows: result.rows,
    totalCount: result.count,
    currentPage: page,
    limit,
    totalPages: Math.ceil(result.count / limit),
  };
};

module.exports = {
  getPaymentStatus,
  getAllPaymentService,
};
