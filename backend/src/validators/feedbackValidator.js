
const allowedFeedbackTypes = [
  "general",
  "suggestion",
  "complaint",
  "other",
];

const allowedFeedbackStatuses = [
  "under_review",
  "responded",
  "closed",
];

const validateFeedback = (req, res, next) => {
  const { subject, message, feedback_type } = req.body;

  if (!subject || typeof subject !== "string" || !subject.trim()) {
    return res.status(400).json({
      success: false,
      message: "Subject is required.",
    });
  }

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      success: false,
      message: "Message is required.",
    });
  }

  if (!allowedFeedbackTypes.includes(feedback_type)) {
    return res.status(400).json({
      success: false,
      message: "Invalid feedback type.",
      allowed_types: allowedFeedbackTypes,
    });
  }

  next();
};

const validateFeedbackStatus = (req, res, next) => {
  const { status, admin_response } = req.body;

  if (!allowedFeedbackStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid feedback status.",
      allowed_statuses: allowedFeedbackStatuses,
    });
  }

  if (
    admin_response !== undefined &&
    typeof admin_response !== "string"
  ) {
    return res.status(400).json({
      success: false,
      message: "Admin response must be text.",
    });
  }

  if (
    status === "responded" &&
    (!admin_response || !admin_response.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "Admin response is required when status is responded.",
    });
  }

  if (admin_response && admin_response.length > 5000) {
    return res.status(400).json({
      success: false,
      message: "Admin response cannot exceed 5000 characters.",
    });
  }

  next();
};

module.exports = {
  validateFeedback,
  validateFeedbackStatus,
};
