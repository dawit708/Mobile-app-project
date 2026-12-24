
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  createNotification,
  sendNotificationToAdmin,
  getMyNotifications,
  getUnreadNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} = require("../controllers/notificationController");

const {
  validateCreateNotification,
} = require("../validators/notificationValidator");

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: User notification management
 */

// ======================================
// 1. GET LOGGED-IN USER'S NOTIFICATIONS
// STUDENT, STAFF, ADMIN
// ======================================

/**
 * @swagger
 * /api/notifications:
 *   get:
 *     summary: Get logged-in user's notifications
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notifications retrieved successfully
 *       401:
 *         description: Authentication required
 */

router.get(
  "/",
  authenticateToken,
  getMyNotifications
);


// ======================================
// 2. GET UNREAD NOTIFICATIONS
// ======================================

/**
 * @swagger
 * /api/notifications/unread:
 *   get:
 *     summary: Get logged-in user's unread notifications
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Unread notifications retrieved successfully
 */

router.get(
  "/unread",
  authenticateToken,
  getUnreadNotifications
);


// ======================================
// 3. STUDENT SENDS NOTIFICATION TO ADMIN
// STUDENT ONLY
// ======================================

/**
 * @swagger
 * /api/notifications/to-admin:
 *   post:
 *     summary: Student sends a notification to Admin
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - message
 *             properties:
 *               title:
 *                 type: string
 *                 example: Campus Facility Problem
 *               message:
 *                 type: string
 *                 example: There is a problem with the campus library.
 *     responses:
 *       201:
 *         description: Notification sent to Admin successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Student access required
 *       404:
 *         description: No Admin account found
 */

router.post(
  "/to-admin",
  authenticateToken,
  authorizeRoles("Student"),
  sendNotificationToAdmin
);


// ======================================
// 4. ADMIN SENDS NOTIFICATION TO A ROLE
// OR ALL USERS
// ADMIN ONLY
// ======================================

/**
 * @swagger
 * /api/notifications:
 *   post:
 *     summary: Admin sends notifications to a selected role or all users
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - role_id
 *               - title
 *               - message
 *               - notification_type
 *             properties:
 *               role_id:
 *                 type: integer
 *                 nullable: true
 *                 description: Use null to send to all users
 *                 example: 1
 *               title:
 *                 type: string
 *                 example: Campus Announcement
 *               message:
 *                 type: string
 *                 example: A new campus announcement is available.
 *               notification_type:
 *                 type: string
 *                 example: announcement
 *               related_entity_type:
 *                 type: string
 *                 nullable: true
 *               related_entity_id:
 *                 type: integer
 *                 nullable: true
 *     responses:
 *       201:
 *         description: Notifications sent successfully
 *       400:
 *         description: Validation error
 *       403:
 *         description: Admin access required
 */

router.post(
  "/",
  authenticateToken,
  authorizeRoles("Admin"),
  validateCreateNotification,
  createNotification
);


// ======================================
// 5. MARK ALL NOTIFICATIONS AS READ
// ======================================

/**
 * @swagger
 * /api/notifications/read-all:
 *   patch:
 *     summary: Mark all logged-in user's notifications as read
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notifications marked as read
 */

router.patch(
  "/read-all",
  authenticateToken,
  markAllNotificationsAsRead
);


// ======================================
// 6. MARK ONE NOTIFICATION AS READ
// ======================================

/**
 * @swagger
 * /api/notifications/{id}/read:
 *   patch:
 *     summary: Mark one notification as read
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Notification marked as read
 *       404:
 *         description: Notification not found
 */

router.patch(
  "/:id/read",
  authenticateToken,
  markNotificationAsRead
);


// ======================================
// 7. DELETE ONE NOTIFICATION
// ======================================

/**
 * @swagger
 * /api/notifications/{id}:
 *   delete:
 *     summary: Delete one of the logged-in user's notifications
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Notification deleted successfully
 *       404:
 *         description: Notification not found
 */

router.delete(
  "/:id",
  authenticateToken,
  deleteNotification
);

module.exports = router;
