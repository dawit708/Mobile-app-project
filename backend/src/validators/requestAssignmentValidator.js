
const validateAssignment = (req, res, next) => {
  const { request_id, staff_id } = req.body;

  const errors = [];

  if (!request_id || !Number.isInteger(Number(request_id)) || Number(request_id) <= 0) {
    errors.push("A valid request ID is required.");
  }

  if (!staff_id || !Number.isInteger(Number(staff_id)) || Number(staff_id) <= 0) {
    errors.push("A valid Staff user ID is required.");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors,
    });
  }

  next();
};

const validateRequestStatus = (req, res, next) => {
  const { status, comment } = req.body;

  const allowedStatuses = [
    "accepted",
    "in_progress",
    "completed",
    "rejected",
  ];

  const errors = [];

  if (!status || !allowedStatuses.includes(status)) {
    errors.push("Invalid service request status.");
  }

  if (comment !== undefined && typeof comment !== "string") {
    errors.push("Comment must be text.");
  }

  if (comment && comment.length > 1000) {
    errors.push("Comment must not exceed 1000 characters.");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors,
    });
  }

  next();
};

module.exports = {
  validateAssignment,
  validateRequestStatus,
};
