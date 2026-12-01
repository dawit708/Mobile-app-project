const pool = require("../config/database");

const getUserId = (req) =>
  req.user?.user_id ?? req.user?.userId ?? req.user?.id;

const isValidId = (value) =>
  /^\d+$/.test(String(value)) && Number(value) > 0;

// Register a device token
const registerDeviceToken = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { push_token, platform } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user ID not found.",
      });
    }

    const result = await pool.query(
      `INSERT INTO device_tokens
       (
         user_id,
         push_token,
         platform,
         is_active,
         created_at,
         updated_at
       )
       VALUES ($1, $2, $3, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       ON CONFLICT (push_token)
       DO UPDATE SET
         platform = EXCLUDED.platform,
         is_active = TRUE,
         updated_at = CURRENT_TIMESTAMP
       WHERE device_tokens.user_id = EXCLUDED.user_id
       RETURNING
         device_token_id,
         user_id,
         push_token,
         platform,
         is_active,
         created_at,
         updated_at`,
      [userId, push_token, platform]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({
        success: false,
        message: "This device token is already registered to another user.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Device token registered successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Register device token error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to register device token.",
    });
  }
};

// Get devices belonging to the logged-in user
const getMyDeviceTokens = async (req, res) => {
  try {
    const userId = getUserId(req);

    const result = await pool.query(
      `SELECT
         device_token_id,
         user_id,
         push_token,
         platform,
         is_active,
         created_at,
         updated_at
       FROM device_tokens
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
    console.error("Get device tokens error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve device tokens.",
    });
  }
};

// Activate or deactivate a device
const updateDeviceTokenStatus = async (req, res, isActive) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid device token ID.",
      });
    }

    const result = await pool.query(
      `UPDATE device_tokens
       SET
         is_active = $1,
         updated_at = CURRENT_TIMESTAMP
       WHERE device_token_id = $2
         AND user_id = $3
       RETURNING
         device_token_id,
         user_id,
         platform,
         is_active,
         created_at,
         updated_at`,
      [isActive, Number(id), userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Device token not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Device token activated successfully."
        : "Device token deactivated successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Update device token status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update device token status.",
    });
  }
};

const deactivateDeviceToken = (req, res) =>
  updateDeviceTokenStatus(req, res, false);

const activateDeviceToken = (req, res) =>
  updateDeviceTokenStatus(req, res, true);

// Delete a device token belonging to the logged-in user
const deleteDeviceToken = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid device token ID.",
      });
    }

    const result = await pool.query(
      `DELETE FROM device_tokens
       WHERE device_token_id = $1
         AND user_id = $2
       RETURNING device_token_id`,
      [Number(id), userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Device token not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Device token deleted successfully.",
    });
  } catch (error) {
    console.error("Delete device token error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete device token.",
    });
  }
};

module.exports = {
  registerDeviceToken,
  getMyDeviceTokens,
  deactivateDeviceToken,
  activateDeviceToken,
  deleteDeviceToken,
};