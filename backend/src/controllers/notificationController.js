
const pool = require("../config/database");

const getAuthenticatedUserId = (req) =>
  req.user?.user_id ?? req.user?.userId ?? req.user?.id;

// 1. Create notification for a user (Admin)
const createNotification = async (req, res) => {
  try {
    const {
      user_id,
      title,
      message,
      notification_type,
      related_entity_type = null,
      related_entity_id = null,
    } = req.body;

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
      RETURNING *`,
      [
        user_id,
        title.trim(),
        message.trim(),
        notification_type.trim(),
        related_entity_type,
        related_entity_id,
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Notification created successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Create notification error:", error);

    if (error.code === "23503") {
      return res.status(404).json({
        success: false,
        message: "The specified user or related record does not exist.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create notification.",
    });
  }
};

// 2. Get logged-in user's notifications
const getMyNotifications = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    const result = await pool.query(
      `SELECT *
       FROM notifications
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get notifications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve notifications.",
    });
  }
};

// 3. Get logged-in user's unread notifications
const getUnreadNotifications = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    const result = await pool.query(
      `SELECT *
       FROM notifications
       WHERE user_id = $1 AND is_read = FALSE
       ORDER BY created_at DESC`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get unread notifications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve unread notifications.",
    });
  }
};

// 4. Mark one notification as read
const markNotificationAsRead = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID.",
      });
    }

    const result = await pool.query(
      `UPDATE notifications
       SET is_read = TRUE,
           read_at = CURRENT_TIMESTAMP
       WHERE notification_id = $1
         AND user_id = $2
       RETURNING *`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Mark notification as read error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update notification.",
    });
  }
};

// 5. Mark all logged-in user's notifications as read
const markAllNotificationsAsRead = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    const result = await pool.query(
      `UPDATE notifications
       SET is_read = TRUE,
           read_at = CURRENT_TIMESTAMP
       WHERE user_id = $1 AND is_read = FALSE
       RETURNING notification_id`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read.",
      updated_count: result.rowCount,
    });
  } catch (error) {
    console.error("Mark all notifications as read error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update notifications.",
    });
  }
};

// 6. Delete one of the logged-in user's notifications
const deleteNotification = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID.",
      });
    }

    const result = await pool.query(
      `DELETE FROM notifications
       WHERE notification_id = $1 AND user_id = $2
       RETURNING notification_id`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification deleted successfully.",
    });
  } catch (error) {
    console.error("Delete notification error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete notification.",
    });
  }
};

module.exports = {
  createNotification,
  getMyNotifications,
  getUnreadNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
};
