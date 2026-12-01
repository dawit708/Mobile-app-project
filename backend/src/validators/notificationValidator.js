
const validateCreateNotification = (req, res, next) => {
  const {
    user_id,
    title,
    message,
    notification_type,
    related_entity_type,
    related_entity_id,
  } = req.body;

  if (!user_id || !Number.isInteger(Number(user_id)) || Number(user_id) <= 0) {
    return res.status(400).json({
      success: false,
      message: "A valid user_id is required.",
    });
  }

  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({
      success: false,
      message: "Notification title is required.",
    });
  }

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      success: false,
      message: "Notification message is required.",
    });
  }

  if (
    typeof notification_type !== "string" ||
    !notification_type.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Notification type is required.",
    });
  }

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

  if (
    related_entity_id !== undefined &&
    related_entity_id !== null &&
    (!Number.isInteger(Number(related_entity_id)) ||
      Number(related_entity_id) <= 0)
  ) {
    return res.status(400).json({
      success: false,
      message: "Related entity ID must be a positive integer.",
    });
  }

  next();
};

module.exports = { validateCreateNotification };
