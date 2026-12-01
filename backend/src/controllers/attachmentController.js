const pool = require("../config/database");
const fs = require("fs");
const path = require("path");

const getUserId = (req) =>
  req.user?.user_id ?? req.user?.userId ?? req.user?.id;

const isValidId = (value) =>
  /^\d+$/.test(String(value)) && Number(value) > 0;

const isAdmin = (req) =>
  String(req.user?.role || "").toLowerCase() === "admin";

const getParentAccess = async (req, requestId, feedbackId) => {
  const userId = getUserId(req);

  if (isAdmin(req)) {
    return true;
  }

  if (!userId) {
    return false;
  }

  if (requestId) {
    const result = await pool.query(
      `SELECT request_id
       FROM service_requests
       WHERE request_id = $1 AND user_id = $2`,
      [requestId, userId]
    );

    return result.rows.length > 0;
  }

  if (feedbackId) {
    const result = await pool.query(
      `SELECT feedback_id
       FROM feedback
       WHERE feedback_id = $1 AND user_id = $2`,
      [feedbackId, userId]
    );

    return result.rows.length > 0;
  }

  return false;
};

// Upload attachment
const uploadAttachment = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a file to upload.",
      });
    }

    const { request_id, feedback_id } = req.body;

    const allowed = await getParentAccess(
      req,
      request_id ? Number(request_id) : null,
      feedback_id ? Number(feedback_id) : null
    );

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to attach a file to this record.",
      });
    }

    const result = await pool.query(
      `INSERT INTO attachments
       (
         request_id,
         feedback_id,
         file_name,
         file_url,
         mime_type,
         file_size,
         uploaded_by,
         uploaded_at
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
       RETURNING *`,
      [
        request_id ? Number(request_id) : null,
        feedback_id ? Number(feedback_id) : null,
        req.file.originalname,
        `/uploads/${req.file.filename}`,
        req.file.mimetype,
        req.file.size,
        getUserId(req),
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Attachment uploaded successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Upload attachment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload attachment.",
    });
  }
};

// Get request attachments
const getRequestAttachments = async (req, res) => {
  try {
    const { requestId } = req.params;

    if (!isValidId(requestId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID. Provide a positive numeric ID.",
      });
    }

    const allowed = await getParentAccess(req, Number(requestId), null);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to view these attachments.",
      });
    }

    const result = await pool.query(
      `SELECT *
       FROM attachments
       WHERE request_id = $1
       ORDER BY uploaded_at DESC`,
      [Number(requestId)]
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get request attachments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve request attachments.",
    });
  }
};

// Get feedback attachments
const getFeedbackAttachments = async (req, res) => {
  try {
    const { feedbackId } = req.params;

    if (!isValidId(feedbackId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid feedback ID. Provide a positive numeric ID.",
      });
    }

    const allowed = await getParentAccess(req, null, Number(feedbackId));

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to view these attachments.",
      });
    }

    const result = await pool.query(
      `SELECT *
       FROM attachments
       WHERE feedback_id = $1
       ORDER BY uploaded_at DESC`,
      [Number(feedbackId)]
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get feedback attachments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve feedback attachments.",
    });
  }
};

// Delete attachment
const deleteAttachment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attachment ID. Provide a positive numeric ID.",
      });
    }

    const result = await pool.query(
      `SELECT *
       FROM attachments
       WHERE attachment_id = $1`,
      [Number(id)]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Attachment not found.",
      });
    }

    const attachment = result.rows[0];

    const allowed = await getParentAccess(
      req,
      attachment.request_id,
      attachment.feedback_id
    );

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this attachment.",
      });
    }

    await pool.query(
      `DELETE FROM attachments WHERE attachment_id = $1`,
      [Number(id)]
    );

    const uploadDirectory = path.resolve(__dirname, "../../uploads");
    const filename = path.basename(attachment.file_url);
    const filePath = path.resolve(uploadDirectory, filename);

    if (
      attachment.file_url.startsWith("/uploads/") &&
      path.dirname(filePath) === uploadDirectory &&
      fs.existsSync(filePath)
    ) {
      fs.unlinkSync(filePath);
    }

    return res.status(200).json({
      success: true,
      message: "Attachment deleted successfully.",
    });
  } catch (error) {
    console.error("Delete attachment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete attachment.",
    });
  }
};

module.exports = {
  uploadAttachment,
  getRequestAttachments,
  getFeedbackAttachments,
  deleteAttachment,
};