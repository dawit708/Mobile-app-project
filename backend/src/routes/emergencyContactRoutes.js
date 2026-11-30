
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  getActiveEmergencyContacts,
  getAllEmergencyContacts,
  getEmergencyContactById,
  createEmergencyContact,
  updateEmergencyContact,
  deactivateEmergencyContact,
} = require("../controllers/emergencyContactController");

const {
  validateCreateEmergencyContact,
  validateUpdateEmergencyContact,
} = require("../validators/emergencyContactValidator");

/**
 * @swagger
 * tags:
 *   name: Emergency Contacts
 *   description: Campus emergency contact management
 */

/**
 * @swagger
 * /api/emergency-contacts:
 *   get:
 *     summary: Get all active emergency contacts
 *     tags: [Emergency Contacts]
 *     responses:
 *       200:
 *         description: Active emergency contacts retrieved successfully
 */
router.get("/", getActiveEmergencyContacts);

/**
 * @swagger
 * /api/emergency-contacts/admin/all:
 *   get:
 *     summary: Admin gets all emergency contacts
 *     tags: [Emergency Contacts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All emergency contacts retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */
router.get(
  "/admin/all",
  authenticateToken,
  authorizeRoles("Admin"),
  getAllEmergencyContacts
);

/**
 * @swagger
 * /api/emergency-contacts:
 *   post:
 *     summary: Create an emergency contact
 *     tags: [Emergency Contacts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - contact_name
 *               - phone_number
 *             properties:
 *               contact_name:
 *                 type: string
 *                 example: Campus Security
 *               department:
 *                 type: string
 *                 example: Security Department
 *               phone_number:
 *                 type: string
 *                 example: "+251911000000"
 *               email:
 *                 type: string
 *                 example: security@university.edu
 *               description:
 *                 type: string
 *                 example: Contact for campus security emergencies.
 *               is_active:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Emergency contact created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */
router.post(
  "/",
  authenticateToken,
  authorizeRoles("Admin"),
  validateCreateEmergencyContact,
  createEmergencyContact
);

/**
 * @swagger
 * /api/emergency-contacts/{id}:
 *   get:
 *     summary: Get one active emergency contact
 *     tags: [Emergency Contacts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Emergency contact retrieved successfully
 *       404:
 *         description: Emergency contact not found
 */
router.get("/:id", getEmergencyContactById);

/**
 * @swagger
 * /api/emergency-contacts/{id}:
 *   patch:
 *     summary: Update an emergency contact
 *     tags: [Emergency Contacts]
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
 *               contact_name:
 *                 type: string
 *               department:
 *                 type: string
 *                 nullable: true
 *               phone_number:
 *                 type: string
 *               email:
 *                 type: string
 *                 nullable: true
 *               description:
 *                 type: string
 *                 nullable: true
 *               is_active:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Emergency contact updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Emergency contact not found
 */
router.patch(
  "/:id",
  authenticateToken,
  authorizeRoles("Admin"),
  validateUpdateEmergencyContact,
  updateEmergencyContact
);

/**
 * @swagger
 * /api/emergency-contacts/{id}:
 *   delete:
 *     summary: Deactivate an emergency contact
 *     tags: [Emergency Contacts]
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
 *         description: Emergency contact deactivated successfully
 *       404:
 *         description: Active emergency contact not found
 */
router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles("Admin"),
  deactivateEmergencyContact
);

module.exports = router;
