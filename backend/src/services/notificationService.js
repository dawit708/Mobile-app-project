const pool = require("../config/database");

// Create a notification for one user
const createNotification = async ({
  userId,
  title,
  message,
  notificationType,
  relatedEntityType = null,
  relatedEntityId = null,
}) => {
  try {
    if (!userId || !title || !message || !notificationType) {
      console.error("Notification skipped: required information is missing.");
      return null;
    }

    const result = await pool.query(
      `INSERT INTO notifications (
        user_id,
        title,
        message,
        notification_type,
        related_entity_type,
        related_entity_id,
        is_read,
        created_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, FALSE, CURRENT_TIMESTAMP)
      RETURNING notification_id, user_id, title, message, notification_type`,
      [
        userId,
        title,
        message,
        notificationType,
        relatedEntityType,
        relatedEntityId,
      ]
    );

    return result.rows[0];
  } catch (error) {
    // A notification failure must not cancel the main application action.
    console.error("Automatic notification error:", error.message);
    return null;
  }
};

// Create the same notification for multiple users
const createNotificationsForUsers = async (userIds, notification) => {
  if (!Array.isArray(userIds) || userIds.length === 0) {
    return [];
  }

  const uniqueUserIds = [...new Set(userIds)];

  const results = await Promise.all(
    uniqueUserIds.map((userId) =>
      createNotification({
        ...notification,
        userId,
      })
    )
  );

  return results.filter(Boolean);
};

module.exports = {
  createNotification,
  createNotificationsForUsers,
};