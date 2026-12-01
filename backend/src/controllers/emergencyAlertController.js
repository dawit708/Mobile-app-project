
const pool = require("../config/database");
const {
  createNotificationsForUsers,
} = require("../services/notificationService");

const getAuthenticatedUserId = (req) =>
  req.user?.user_id ?? req.user?.userId ?? req.user?.id;


// Send notifications to campus users
const notifyCampusUsers = async (alert) => {
  try {
    const usersResult = await pool.query(
      `SELECT u.user_id
       FROM users u
       JOIN roles r ON u.role_id = r.role_id
       WHERE r.role_name IN ('Student', 'Staff', 'Guest')
         AND u.account_status = 'active'`
    );

    const userIds = usersResult.rows.map((user) => user.user_id);

    await createNotificationsForUsers(userIds, {
      title: "Emergency Campus Alert",
      message: `${alert.title}: ${alert.message}`,
      notificationType: "emergency_alert",
      relatedEntityType: "emergency_alert",
      relatedEntityId: alert.alert_id,
    });
  } catch (error) {
    console.error("Emergency notification error:", error.message);
  }
};


// View active emergency alerts
const getEmergencyAlerts = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM emergency_alerts
       WHERE status = 'active'
         AND (starts_at IS NULL OR starts_at <= NOW())
         AND (expires_at IS NULL OR expires_at >= NOW())
       ORDER BY
         CASE severity
           WHEN 'critical' THEN 1
           WHEN 'high' THEN 2
           WHEN 'medium' THEN 3
           WHEN 'low' THEN 4
         END,
         created_at DESC`
    );

    return res.status(200).json({
      success: true,
      count: result.rowCount,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get emergency alerts error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve emergency alerts.",
    });
  }
};


// Admin: Create emergency alert
const createEmergencyAlert = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated Admin ID is missing.",
      });
    }

    const {
      title,
      message,
      severity,
      status,
      starts_at,
      expires_at,
    } = req.body;

    const result = await pool.query(
      `INSERT INTO emergency_alerts
       (title, message, severity, status, starts_at,
        expires_at, created_by, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
       RETURNING *`,
      [
        title.trim(),
        message.trim(),
        severity,
        status || "active",
        starts_at || null,
        expires_at || null,
        userId,
      ]
    );

    const alert = result.rows[0];

    // Notify campus users when the alert is created as active.
    if (
      alert.status === "active" &&
      (!alert.starts_at || new Date(alert.starts_at) <= new Date()) &&
      (!alert.expires_at || new Date(alert.expires_at) >= new Date())
    ) {
      await notifyCampusUsers(alert);
    }

    return res.status(201).json({
      success: true,
      message: "Emergency alert created successfully.",
      data: alert,
    });
  } catch (error) {
    console.error("Create emergency alert error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create emergency alert.",
    });
  }
};


// Admin: Update emergency alert status
const updateEmergencyAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const existingResult = await pool.query(
      `SELECT *
       FROM emergency_alerts
       WHERE alert_id = $1`,
      [id]
    );

    if (existingResult.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Emergency alert not found.",
      });
    }

    const previousAlert = existingResult.rows[0];

    const result = await pool.query(
      `UPDATE emergency_alerts
       SET status = $1
       WHERE alert_id = $2
       RETURNING *`,
      [status, id]
    );

    const updatedAlert = result.rows[0];

    // Notify users only when the alert changes from non-active to active.
    if (
      previousAlert.status !== "active" &&
      updatedAlert.status === "active" &&
      (!updatedAlert.starts_at ||
        new Date(updatedAlert.starts_at) <= new Date()) &&
      (!updatedAlert.expires_at ||
        new Date(updatedAlert.expires_at) >= new Date())
    ) {
      await notifyCampusUsers(updatedAlert);
    }

    return res.status(200).json({
      success: true,
      message: "Emergency alert updated successfully.",
      data: updatedAlert,
    });
  } catch (error) {
    console.error("Update emergency alert error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update emergency alert.",
    });
  }
};


// Admin: Delete emergency alert
const deleteEmergencyAlert = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM emergency_alerts
       WHERE alert_id = $1
       RETURNING alert_id`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Emergency alert not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Emergency alert deleted successfully.",
    });
  } catch (error) {
    console.error("Delete emergency alert error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete emergency alert.",
    });
  }
};


module.exports = {
  getEmergencyAlerts,
  createEmergencyAlert,
  updateEmergencyAlert,
  deleteEmergencyAlert,
};
