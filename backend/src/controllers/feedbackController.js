
const pool = require("../config/database");
const {
  createNotification,
} = require("../services/notificationService");

const getAuthenticatedUserId = (req) =>
  req.user?.user_id ?? req.user?.userId ?? req.user?.id;


// Student: Submit feedback
const createFeedback = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user ID not found.",
      });
    }

    const { subject, message, feedback_type } = req.body;

    const result = await pool.query(
      `INSERT INTO feedback
       (user_id, subject, message, feedback_type, status, created_at)
       VALUES ($1, $2, $3, $4, 'submitted', NOW())
       RETURNING *`,
      [
        userId,
        subject.trim(),
        message.trim(),
        feedback_type,
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Feedback submitted successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Create feedback error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit feedback.",
    });
  }
};


// Student: View own feedback
const getMyFeedback = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    const result = await pool.query(
      `SELECT *
       FROM feedback
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      count: result.rowCount,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get my feedback error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve your feedback.",
    });
  }
};


// Admin: View all feedback
const getAllFeedback = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
          f.*,
          u.full_name AS user_name,
          u.email AS user_email
       FROM feedback f
       JOIN users u ON f.user_id = u.user_id
       ORDER BY f.created_at DESC`
    );

    return res.status(200).json({
      success: true,
      count: result.rowCount,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get all feedback error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve feedback.",
    });
  }
};


// Admin: View feedback details
const getFeedbackById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT
          f.*,
          u.full_name AS user_name,
          u.email AS user_email
       FROM feedback f
       JOIN users u ON f.user_id = u.user_id
       WHERE f.feedback_id = $1`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Get feedback details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve feedback details.",
    });
  }
};


// Admin: Update feedback status and response
const updateFeedbackStatus = async (req, res) => {
  try {
    const adminId = getAuthenticatedUserId(req);
    const { id } = req.params;
    const { status, admin_response } = req.body;

    const existingFeedback = await pool.query(
      `SELECT feedback_id, user_id, subject
       FROM feedback
       WHERE feedback_id = $1`,
      [id]
    );

    if (existingFeedback.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found.",
      });
    }

    const feedback = existingFeedback.rows[0];

    let result;

    if (status === "responded") {
      if (!admin_response || !admin_response.trim()) {
        return res.status(400).json({
          success: false,
          message: "Admin response is required.",
        });
      }

      result = await pool.query(
        `UPDATE feedback
         SET status = $1,
             admin_response = $2,
             responded_by = $3,
             responded_at = NOW()
         WHERE feedback_id = $4
         RETURNING *`,
        [status, admin_response.trim(), adminId, id]
      );

      // AUTOMATIC NOTIFICATION TO THE STUDENT
      await createNotification({
        userId: feedback.user_id,
        title: "Your Feedback Has Been Answered",
        message: `The Admin has responded to your feedback: ${feedback.subject}.`,
        notificationType: "feedback_response",
        relatedEntityType: "feedback",
        relatedEntityId: feedback.feedback_id,
      });
    } else {
      result = await pool.query(
        `UPDATE feedback
         SET status = $1
         WHERE feedback_id = $2
         RETURNING *`,
        [status, id]
      );
    }

    return res.status(200).json({
      success: true,
      message: "Feedback status updated successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Update feedback status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update feedback status.",
    });
  }
};


module.exports = {
  createFeedback,
  getMyFeedback,
  getAllFeedback,
  getFeedbackById,
  updateFeedbackStatus,
};
