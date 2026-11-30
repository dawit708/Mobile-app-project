
const express = require("express");
const router = express.Router();

const {
  assignRequestToStaff,
  getMyAssignedRequests,
  updateAssignedRequestStatus,
} = require("../controllers/requestAssignmentController");

const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  validateAssignment,
  validateRequestStatus,
} = require("../validators/requestAssignmentValidator");


/**
 * @swagger
 * tags:
 *   - name: Request Assignments
 *     description: Admin assignment and Staff request processing
 */

/**
 * @swagger
 * /api/request-assignments:
 *   post:
 *     summary: Admin assigns a service request to Staff
 *     tags: [Request Assignments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - request_id
 *               - staff_id
 *             properties:
 *               request_id:
 *                 type: integer
 *               staff_id:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Request assigned successfully
 *       400:
 *         description: Invalid request or Staff
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 *       404:
 *         description: Service request not found
 *       409:
 *         description: Request already assigned
 */

/**
 * @swagger
 * /api/request-assignments/my:
 *   get:
 *     summary: Staff retrieves their assigned requests
 *     tags: [Request Assignments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Assigned requests retrieved
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Staff access required
 */

/**
 * @swagger
 * /api/request-assignments/{id}/status:
 *   patch:
 *     summary: Staff updates the status of an assigned request
 *     tags: [Request Assignments]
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
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [in_progress, completed, rejected]
 *               comment:
 *                 type: string
 *     responses:
 *       200:
 *         description: Status updated successfully
 *       400:
 *         description: Invalid status transition
 *       403:
 *         description: Staff cannot update this assignment
 *       404:
 *         description: Assignment not found
 */


router.use(authenticateToken);

// Admin assigns a request to Staff.
router.post(
  "/",
  authorizeRoles("Admin"),
  validateAssignment,
  assignRequestToStaff
);

// Staff views their assigned requests.
router.get(
  "/my",
  authorizeRoles("Staff"),
  getMyAssignedRequests
);

// Staff updates the status of their assignment.
router.patch(
  "/:id/status",
  authorizeRoles("Staff"),
  validateRequestStatus,
  updateAssignedRequestStatus
);

module.exports = router;
