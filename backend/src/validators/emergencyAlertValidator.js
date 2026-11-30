
const allowedSeverities = ["low", "medium", "high", "critical"];

const allowedStatuses = ["draft", "active", "resolved", "expired"];

const validateEmergencyAlert = (req, res, next) => {
  const { title, message, severity, starts_at, expires_at } = req.body;

  if (!title || typeof title !== "string" || !title.trim()) {
    return res.status(400).json({
      success: false,
      message: "Alert title is required.",
    });
  }

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      success: false,
      message: "Alert message is required.",
    });
  }

  if (!allowedSeverities.includes(severity)) {
    return res.status(400).json({
      success: false,
      message: "Invalid severity.",
      allowed_severities: allowedSeverities,
    });
  }

  if (
    starts_at &&
    Number.isNaN(Date.parse(starts_at))
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid starts_at date.",
    });
  }

  if (
    expires_at &&
    Number.isNaN(Date.parse(expires_at))
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid expires_at date.",
    });
  }

  if (
    starts_at &&
    expires_at &&
    new Date(expires_at) < new Date(starts_at)
  ) {
    return res.status(400).json({
      success: false,
      message: "Expiration date cannot be earlier than start date.",
    });
  }

  next();
};

const validateAlertUpdate = (req, res, next) => {
  const { status } = req.body;

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid alert status.",
      allowed_statuses: allowedStatuses,
    });
  }

  next();
};

module.exports = {
  validateEmergencyAlert,
  validateAlertUpdate,
};
