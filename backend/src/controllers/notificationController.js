
const pool = require("../config/database");

// ======================================
// GET AUTHENTICATED USER ID
// ======================================

const getAuthenticatedUserId = (req) =>
  req.user?.user_id ??
  req.user?.userId ??
  req.user?.id;

// ======================================
// 1. ADMIN SENDS NOTIFICATION TO A ROLE
// OR ALL USERS
// ======================================

const createNotification = async (req, res) => {
  try {
    const senderId = getAuthenticatedUserId(req);

    const {
      role_id,
      title,
      message,
      notification_type,
      related_entity_type = null,
      related_entity_id = null,
    } = req.body;

    if (!senderId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user not found.",
      });
    }

    if (
      role_id === undefined ||
      typeof title !== "string" ||
      !title.trim() ||
      typeof message !== "string" ||
      !message.trim() ||
      typeof notification_type !== "string" ||
      !notification_type.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Role, title, message, and notification type are required.",
      });
    }

    if (title.trim().length > 255) {
      return res.status(400).json({
        success: false,
        message: "Title cannot exceed 255 characters.",
      });
    }

    let selectedRoleId = null;

    // null means all users
    if (role_id !== null) {
      selectedRoleId = Number(role_id);

      if (
        !Number.isInteger(selectedRoleId) ||
        selectedRoleId <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid recipient role.",
        });
      }

      const roleResult = await pool.query(
        `SELECT role_id
         FROM roles
         WHERE role_id = $1`,
        [selectedRoleId]
      );

      if (roleResult.rowCount === 0) {
        return res.status(404).json({
          success: false,
          message: "Selected role does not exist.",
        });
      }
    }

    const result = await pool.query(
      `INSERT INTO notifications (
        user_id,
        sender_id,
        title,
        message,
        notification_type,
        related_entity_type,
        related_entity_id,
        is_read,
        created_at
      )
      SELECT
        u.user_id,
        $7,
        $2,
        $3,
        $4,
        $5,
        $6,
        FALSE,
        CURRENT_TIMESTAMP
      FROM users u
      WHERE u.deleted_at IS NULL
        AND ($1::BIGINT IS NULL OR u.role_id = $1)
      RETURNING *`,
      [
        selectedRoleId,
        title.trim(),
        message.trim(),
        notification_type.trim(),
        related_entity_type,
        related_entity_id,
        senderId,
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "No eligible users found for this role.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Notifications sent successfully.",
      recipient_count: result.rowCount,
      data: result.rows,
    });

  } catch (error) {
    console.error("Create notification error:", error);

    if (error.code === "23503") {
      return res.status(404).json({
        success: false,
        message: "A related record or user does not exist.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to send notifications.",
    });
  }
};


// ======================================
// 2. STUDENT SENDS NOTIFICATION TO ADMIN
// STUDENT ONLY
// ======================================

const sendNotificationToAdmin = async (req, res) => {
  try {
    // Get the student ID from authentication
    const studentId = getAuthenticatedUserId(req);

    const { title, message } = req.body;

    if (!studentId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated student not found.",
      });
    }

    // Validate title and message
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required.",
      });
    }

    if (title.trim().length > 255) {
      return res.status(400).json({
        success: false,
        message: "Title cannot exceed 255 characters.",
      });
    }

    // Confirm the authenticated account is a student
    const studentResult = await pool.query(
      `SELECT user_id
       FROM users
       WHERE user_id = $1
         AND role_id = 1
         AND deleted_at IS NULL`,
      [studentId]
    );

    if (studentResult.rowCount === 0) {
      return res.status(403).json({
        success: false,
        message: "Only students can send notifications to Admin.",
      });
    }

    // Find all active Admin accounts and create
    // one notification for each Admin.
    const result = await pool.query(
      `INSERT INTO notifications (
        user_id,
        sender_id,
        title,
        message,
        notification_type,
        related_entity_type,
        related_entity_id,
        is_read,
        created_at
      )
      SELECT
        admin.user_id,
        $1,
        $2,
        $3,
        'student_message',
        NULL,
        NULL,
        FALSE,
        CURRENT_TIMESTAMP
      FROM users admin
      WHERE admin.role_id = 3
        AND admin.deleted_at IS NULL
      RETURNING *`,
      [
        studentId,
        title.trim(),
        message.trim(),
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "No active Admin account was found.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Your notification has been sent to Admin successfully.",
      recipient_count: result.rowCount,
      data: result.rows,
    });

  } catch (error) {
    console.error("Student-to-Admin notification error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send notification to Admin.",
    });
  }
};


// ======================================
// 3. GET LOGGED-IN USER'S NOTIFICATIONS
// ======================================

const getMyNotifications = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user not found.",
      });
    }

    const result = await pool.query(
      `SELECT
         n.*,
         sender.user_id AS sender_user_id
       FROM notifications n
       LEFT JOIN users sender
         ON sender.user_id = n.sender_id
       WHERE n.user_id = $1
       ORDER BY n.created_at DESC`,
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


// ======================================
// 4. GET LOGGED-IN USER'S UNREAD
// NOTIFICATIONS
// ======================================

const getUnreadNotifications = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user not found.",
      });
    }

    const result = await pool.query(
      `SELECT *
       FROM notifications
       WHERE user_id = $1
         AND is_read = FALSE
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


// ======================================
// 5. MARK ONE NOTIFICATION AS READ
// ======================================

const markNotificationAsRead = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user not found.",
      });
    }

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

    if (result.rowCount === 0) {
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


// ======================================
// 6. MARK ALL USER NOTIFICATIONS AS READ
// ======================================

const markAllNotificationsAsRead = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user not found.",
      });
    }

    const result = await pool.query(
      `UPDATE notifications
       SET is_read = TRUE,
           read_at = CURRENT_TIMESTAMP
       WHERE user_id = $1
         AND is_read = FALSE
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


// ======================================
// 7. DELETE ONE USER NOTIFICATION
// ======================================

const deleteNotification = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user not found.",
      });
    }

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID.",
      });
    }

    const result = await pool.query(
      `DELETE FROM notifications
       WHERE notification_id = $1
         AND user_id = $2
       RETURNING notification_id`,
      [id, userId]
    );

    if (result.rowCount === 0) {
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


// ======================================
// EXPORT CONTROLLERS
// ======================================

module.exports = {
  createNotification,
  sendNotificationToAdmin,
  getMyNotifications,
  getUnreadNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
};
