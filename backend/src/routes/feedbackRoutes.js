
const express = require("express");
const router = express.Router();

const {
  createFeedback,
  getMyFeedback,
  getAllFeedback,
  getFeedbackById,
  updateFeedbackStatus,
} = require("../controllers/feedbackController");

const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  validateFeedback,
  validateFeedbackStatus,
} = require("../validators/feedbackValidator");

/**
 * @swagger
 * tags:
 *   name: Feedback
 *   description: Student feedback submission and Admin feedback management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     CreateFeedback:
 *       type: object
 *       required:
 *         - subject
 *         - message
 *         - feedback_type
 *       properties:
 *         subject:
 *           type: string
 *           example: Improvement of Campus Internet
 *         message:
 *           type: string
 *           example: The internet connection in the computer laboratory is unstable.
 *         feedback_type:
 *           type: string
 *           enum: [general, suggestion, complaint, other]
 *           example: suggestion
 *
 *     UpdateFeedbackStatus:
 *       type: object
 *       required:
 *         - status
 *       properties:
 *         status:
 *           type: string
 *           enum: [under_review, responded, closed]
 *           example: responded
 *         admin_response:
 *           type: string
 *           example: Thank you for your suggestion. We will review it.
 *
 *     FeedbackResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Feedback submitted successfully.
 *         data:
 *           type: object
 *           properties:
 *             feedback_id:
 *               type: integer
 *               example: 1
 *             user_id:
 *               type: integer
 *               example: 5
 *             subject:
 *               type: string
 *               example: Improvement of Campus Internet
 *             message:
 *               type: string
 *               example: The internet connection is unstable.
 *             feedback_type:
 *               type: string
 *               example: suggestion
 *             status:
 *               type: string
 *               example: submitted
 */

/**
 * @swagger
 * /api/feedback:
 *   post:
 *     summary: Submit feedback
 *     description: Allows an authenticated Student to submit feedback.
 *     tags: [Feedback]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateFeedback'
 *     responses:
 *       201:
 *         description: Feedback submitted successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FeedbackResponse'
 *       400:
 *         description: Invalid feedback data.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Only Students can submit feedback.
 *       500:
 *         description: Internal server error.
 */
router.post(
  "/",
  authenticateToken,
  authorizeRoles("Student"),
  validateFeedback,
  createFeedback
);

/**
 * @swagger
 * /api/feedback/my:
 *   get:
 *     summary: Get my feedback
 *     description: Retrieves feedback submitted by the authenticated Student.
 *     tags: [Feedback]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Student feedback retrieved successfully.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Only Students can access this endpoint.
 *       500:
 *         description: Internal server error.
 */
router.get(
  "/my",
  authenticateToken,
  authorizeRoles("Student"),
  getMyFeedback
);

/**
 * @swagger
 * /api/feedback/admin/all:
 *   get:
 *     summary: Get all feedback
 *     description: Allows Admin to retrieve all submitted feedback.
 *     tags: [Feedback]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All feedback retrieved successfully.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required.
 *       500:
 *         description: Internal server error.
 */
router.get(
  "/admin/all",
  authenticateToken,
  authorizeRoles("Admin"),
  getAllFeedback
);

/**
 * @swagger
 * /api/feedback/{id}:
 *   get:
 *     summary: Get feedback by ID
 *     description: Allows Admin to retrieve feedback details.
 *     tags: [Feedback]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Feedback ID
 *     responses:
 *       200:
 *         description: Feedback details retrieved successfully.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required.
 *       404:
 *         description: Feedback not found.
 *       500:
 *         description: Internal server error.
 */
router.get(
  "/:id",
  authenticateToken,
  authorizeRoles("Admin"),
  getFeedbackById
);

/**
 * @swagger
 * /api/feedback/{id}/status:
 *   patch:
 *     summary: Update feedback status and response
 *     description: Allows Admin to review, respond to, or close feedback.
 *     tags: [Feedback]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Feedback ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateFeedbackStatus'
 *     responses:
 *       200:
 *         description: Feedback status updated successfully.
 *       400:
 *         description: Invalid feedback status or response.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required.
 *       404:
 *         description: Feedback not found.
 *       500:
 *         description: Internal server error.
 */
router.patch(
  "/:id/status",
  authenticateToken,
  authorizeRoles("Admin"),
  validateFeedbackStatus,
  updateFeedbackStatus
);

module.exports = router;
