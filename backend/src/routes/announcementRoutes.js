
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const optionalAuthMiddleware = require("../middleware/optionalAuthMiddleware");
const {
  createAnnouncement,
  getAllAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement,
} = require("../controllers/announcementController");

/**
 * @swagger
 * tags:
 *   name: Announcements
 *   description: University campus announcement management
 */

/**
 * @swagger
 * /api/announcements:
 *   post:
 *     summary: Create a new announcement
 *     tags: [Announcements]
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
 *               - content
 *               - audience
 *               - status
 *             properties:
 *               title:
 *                 type: string
 *                 example: Campus Orientation
 *               content:
 *                 type: string
 *                 example: Welcome to our university campus.
 *               audience:
 *                 type: string
 *                 enum: [all, student, staff, guest]
 *                 example: student
 *               status:
 *                 type: string
 *                 enum: [draft, published]
 *                 example: published
 *               published_at:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *               expires_at:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *     responses:
 *       201:
 *         description: Announcement created successfully
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */
router.post(
  "/",
  authenticateToken,
  authorizeRoles("Admin"),
  createAnnouncement
);

/**
 * @swagger
 * /api/announcements:
 *   get:
 *     summary: Get all announcements
 *     tags: [Announcements]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [draft, published]
 *         description: Optional Admin filter
 *       - in: query
 *         name: audience
 *         schema:
 *           type: string
 *           enum: [all, student, staff, guest]
 *         description: Optional Admin filter
 *     responses:
 *       200:
 *         description: Announcements retrieved successfully
 *       500:
 *         description: Failed to retrieve announcements
 */
router.get("/", optionalAuthMiddleware, getAllAnnouncements);

/**
 * @swagger
 * /api/announcements/{id}:
 *   get:
 *     summary: Get an announcement by ID
 *     tags: [Announcements]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Announcement retrieved successfully
 *       400:
 *         description: Invalid announcement ID
 *       404:
 *         description: Announcement not found
 */
router.get("/:id", optionalAuthMiddleware, getAnnouncementById);

/**
 * @swagger
 * /api/announcements/{id}:
 *   patch:
 *     summary: Update an announcement
 *     tags: [Announcements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               audience:
 *                 type: string
 *                 enum: [all, student, staff, guest]
 *               status:
 *                 type: string
 *                 enum: [draft, published]
 *               published_at:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *               expires_at:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *     responses:
 *       200:
 *         description: Announcement updated successfully
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 *       404:
 *         description: Announcement not found
 */
router.patch(
  "/:id",
  authenticateToken,
  authorizeRoles("Admin"),
  updateAnnouncement
);

/**
 * @swagger
 * /api/announcements/{id}:
 *   delete:
 *     summary: Delete an announcement
 *     tags: [Announcements]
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
 *         description: Announcement deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 *       404:
 *         description: Announcement not found
 */
router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles("Admin"),
  deleteAnnouncement
);

module.exports = router;
