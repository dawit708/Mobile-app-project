const validateCreateNotification = (req, res, next) => {
  const {
    role_id,
    title,
    message,
    notification_type,
    related_entity_type,
    related_entity_id,
  } = req.body;

  // role_id must be provided.
  // null means all users.
  if (role_id === undefined) {
    return res.status(400).json({
      success: false,
      message: "Recipient role is required. Use null for all users.",
    });
  }

  // Validate role ID
  if (
    role_id !== null &&
    (
      !Number.isInteger(Number(role_id)) ||
      Number(role_id) <= 0
    )
  ) {
    return res.status(400).json({
      success: false,
      message: "Recipient role must be a valid positive integer or null.",
    });
  }

  // Validate title
  if (
    typeof title !== "string" ||
    !title.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Notification title is required.",
    });
  }

  // Validate message
  if (
    typeof message !== "string" ||
    !message.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Notification message is required.",
    });
  }

  // Validate notification type
  if (
    typeof notification_type !== "string" ||
    !notification_type.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Notification type is required.",
    });
  }

  // Validate related entity type
  if (
    related_entity_type !== undefined &&
    related_entity_type !== null &&
    typeof related_entity_type !== "string"
  ) {
    return res.status(400).json({
      success: false,
      message: "Related entity type must be a string or null.",
    });
  }

  // Validate related entity ID
  if (
    related_entity_id !== undefined &&
    related_entity_id !== null &&
    (
      !Number.isInteger(Number(related_entity_id)) ||
      Number(related_entity_id) <= 0
    )
  ) {
    return res.status(400).json({
      success: false,
      message: "Related entity ID must be a positive integer or null.",
    });
  }

  next();
};

module.exports = {
  validateCreateNotification,
};