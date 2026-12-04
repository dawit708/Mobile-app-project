
const pool = require("../config/database");
const bcrypt = require("bcryptjs");

const getAuthenticatedUserId = (req) =>
  req.user?.user_id ?? req.user?.userId ?? req.user?.id;

// Change the authenticated user's password
const changePassword = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    const {
      current_password,
      new_password,
      confirm_password,
    } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!current_password || !new_password || !confirm_password) {
      return res.status(400).json({
        success: false,
        message: "All password fields are required.",
      });
    }

    if (new_password.length < 8 || new_password.length > 72) {
      return res.status(400).json({
        success: false,
        message: "New password must be between 8 and 72 characters.",
      });
    }

    if (new_password !== confirm_password) {
      return res.status(400).json({
        success: false,
        message: "New password and confirmation do not match.",
      });
    }

    if (current_password === new_password) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password.",
      });
    }

    // Find the authenticated user
    const userResult = await pool.query(
      `SELECT user_id, password_hash
       FROM users
       WHERE user_id = $1
         AND deleted_at IS NULL`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    const user = userResult.rows[0];

    // Verify the current password
    const isCurrentPasswordValid = await bcrypt.compare(
      current_password,
      user.password_hash
    );

    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(new_password, 12);

    // Update the database
    await pool.query(
      `UPDATE users
       SET password_hash = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $2`,
      [hashedPassword, userId]
    );

    return res.status(200).json({
      success: true,
      message: "Password changed successfully.",
    });
  } catch (error) {
    console.error("Change password error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to change password.",
    });
  }
};

module.exports = {
  changePassword,
};
