const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  uploadAttachment,
  getRequestAttachments,
  getFeedbackAttachments,
  deleteAttachment,
} = require("../controllers/attachmentController");

const { validateAttachment } = require("../validators/attachmentValidator");

/**
 * @swagger
 * tags:
 *   name: Attachments
 *   description: File attachment management
 */

/**
 * @swagger
 * /api/attachments:
 *   post:
 *     summary: Upload an attachment
 *     tags: [Attachments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               request_id:
 *                 type: integer
 *               feedback_id:
 *                 type: integer
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Attachment uploaded successfully
 *       400:
 *         description: Invalid upload information
 */
router.post(
  "/",
  authenticateToken,
  upload.single("file"),
  validateAttachment,
  uploadAttachment
);

/**
 * @swagger
 * /api/attachments/request/{requestId}:
 *   get:
 *     summary: Get attachments for a service request
 *     tags: [Attachments]
 *     security:
 *       - bearerAuth: []
 */
router.get(
  "/request/:requestId",
  authenticateToken,
  getRequestAttachments
);

/**
 * @swagger
 * /api/attachments/feedback/{feedbackId}:
 *   get:
 *     summary: Get attachments for feedback
 *     tags: [Attachments]
 *     security:
 *       - bearerAuth: []
 */
router.get(
  "/feedback/:feedbackId",
  authenticateToken,
  getFeedbackAttachments
);

/**
 * @swagger
 * /api/attachments/{id}:
 *   delete:
 *     summary: Delete an attachment
 *     tags: [Attachments]
 *     security:
 *       - bearerAuth: []
 */
router.delete(
  "/:id",
  authenticateToken,
  deleteAttachment
);

module.exports = router;