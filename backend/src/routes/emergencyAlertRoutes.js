
const express = require("express");
const router = express.Router();

const {
  getEmergencyAlerts,
  createEmergencyAlert,
  updateEmergencyAlert,
  deleteEmergencyAlert,
} = require("../controllers/emergencyAlertController");

const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  validateEmergencyAlert,
  validateAlertUpdate,
} = require("../validators/emergencyAlertValidator");

/**
 * @swagger
 * tags:
 *   name: Emergency Alerts
 *   description: Campus emergency alert management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     CreateEmergencyAlert:
 *       type: object
 *       required:
 *         - title
 *         - message
 *         - severity
 *       properties:
 *         title:
 *           type: string
 *           example: Campus Water Supply Interruption
 *         message:
 *           type: string
 *           example: The campus water supply is temporarily unavailable.
 *         severity:
 *           type: string
 *           enum: [low, medium, high, critical]
 *           example: high
 *         status:
 *           type: string
 *           enum: [draft, active, resolved, expired]
 *           example: active
 *         starts_at:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         expires_at:
 *           type: string
 *           format: date-time
 *           nullable: true
 *
 *     UpdateEmergencyAlert:
 *       type: object
 *       required:
 *         - status
 *       properties:
 *         status:
 *           type: string
 *           enum: [draft, active, resolved, expired]
 *           example: resolved
 */

/**
 * @swagger
 * /api/emergency-alerts:
 *   get:
 *     summary: Get active emergency alerts
 *     tags: [Emergency Alerts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Emergency alerts retrieved successfully.
 *       401:
 *         description: Authentication required.
 *       500:
 *         description: Internal server error.
 */
router.get(
  "/",
  authenticateToken,
  authorizeRoles("Student", "Staff", "Admin", "Guest"),
  getEmergencyAlerts
);

/**
 * @swagger
 * /api/emergency-alerts:
 *   post:
 *     summary: Create emergency alert
 *     tags: [Emergency Alerts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateEmergencyAlert'
 *     responses:
 *       201:
 *         description: Emergency alert created successfully.
 *       400:
 *         description: Invalid alert data.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required.
 */
router.post(
  "/",
  authenticateToken,
  authorizeRoles("Admin"),
  validateEmergencyAlert,
  createEmergencyAlert
);

/**
 * @swagger
 * /api/emergency-alerts/{id}:
 *   patch:
 *     summary: Update emergency alert status
 *     tags: [Emergency Alerts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Emergency alert ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateEmergencyAlert'
 *     responses:
 *       200:
 *         description: Emergency alert updated successfully.
 *       404:
 *         description: Emergency alert not found.
 */
router.patch(
  "/:id",
  authenticateToken,
  authorizeRoles("Admin"),
  validateAlertUpdate,
  updateEmergencyAlert
);

/**
 * @swagger
 * /api/emergency-alerts/{id}:
 *   delete:
 *     summary: Delete emergency alert
 *     tags: [Emergency Alerts]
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
 *         description: Emergency alert deleted successfully.
 *       404:
 *         description: Emergency alert not found.
 */
router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles("Admin"),
  deleteEmergencyAlert
);

module.exports = router;
