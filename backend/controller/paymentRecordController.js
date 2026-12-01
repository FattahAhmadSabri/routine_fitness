const {
  getPaymentStatus,
  getAllPaymentService,
} = require("../service/paymentStoreService");

const {
  successResponse,
  errorResponse,
} = require("../middleware/responseHandleMiddleware");

const getPaymentController = async (req, res) => {
  try {
    const { orderId } = req.params;

    const response = await getPaymentStatus(orderId);

    if (!response) {
      return errorResponse(res, 404, "Payment record not found");
    }

    return successResponse(res, 200, "Payment fetched successfully", response);
  } catch (error) {
    console.error("Get Payment Error:", error);
    return errorResponse(res, 500, "Unable to fetch payment");
  }
};


const getAllPaymentController = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const search = String(req.query.search || "").trim();

    let status = String(req.query.status || "").toLowerCase();

    if (status === "failed") {
      status = "failure";
    }

    if (status && !["success", "pending", "failure"].includes(status)) {
      return errorResponse(res, 400, "Invalid payment status");
    }

    const response = await getAllPaymentService({
      page,
      limit,
      search,
      status,
    });

    return successResponse(
      res,
      200,
      "All payments fetched successfully",
      response
    );
  } catch (error) {
    console.error("Get All Payment Error:", error);
    return errorResponse(res, 500, "Unable to fetch payments");
  }
};


module.exports = {
  getPaymentController,
  getAllPaymentController,
};
