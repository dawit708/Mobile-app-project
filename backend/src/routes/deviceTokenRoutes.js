const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");

const {
  registerDeviceToken,
  getMyDeviceTokens,
  deactivateDeviceToken,
  activateDeviceToken,
  deleteDeviceToken,
} = require("../controllers/deviceTokenController");

const {
  validateDeviceToken,
} = require("../validators/deviceTokenValidator");

/**
 * @swagger
 * tags:
 *   name: Device Tokens
 *   description: Mobile device token management
 */

/**
 * @swagger
 * /api/device-tokens:
 *   post:
 *     summary: Register a device token
 *     tags: [Device Tokens]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - push_token
 *               - platform
 *             properties:
 *               push_token:
 *                 type: string
 *                 example: ExpoPushToken[example-token]
 *               platform:
 *                 type: string
 *                 enum: [android, ios, web]
 *     responses:
 *       201:
 *         description: Device token registered successfully
 *       400:
 *         description: Invalid device token information
 *       409:
 *         description: Token already belongs to another user
 */
router.post(
  "/",
  authenticateToken,
  validateDeviceToken,
  registerDeviceToken
);

/**
 * @swagger
 * /api/device-tokens/my:
 *   get:
 *     summary: Get my registered devices
 *     tags: [Device Tokens]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Device tokens retrieved successfully
 */
router.get(
  "/my",
  authenticateToken,
  getMyDeviceTokens
);

/**
 * @swagger
 * /api/device-tokens/{id}/deactivate:
 *   patch:
 *     summary: Deactivate a device token
 *     tags: [Device Tokens]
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
 *         description: Device token deactivated
 *       404:
 *         description: Device token not found
 */
router.patch(
  "/:id/deactivate",
  authenticateToken,
  deactivateDeviceToken
);

/**
 * @swagger
 * /api/device-tokens/{id}/activate:
 *   patch:
 *     summary: Reactivate a device token
 *     tags: [Device Tokens]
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
 *         description: Device token activated
 *       404:
 *         description: Device token not found
 */
router.patch(
  "/:id/activate",
  authenticateToken,
  activateDeviceToken
);

/**
 * @swagger
 * /api/device-tokens/{id}:
 *   delete:
 *     summary: Delete my device token
 *     tags: [Device Tokens]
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
 *         description: Device token deleted
 *       404:
 *         description: Device token not found
 */
router.delete(
  "/:id",
  authenticateToken,
  deleteDeviceToken
);

module.exports = router;