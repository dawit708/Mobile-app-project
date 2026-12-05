
const express = require("express");
const router = express.Router();

const {
  createServiceRequest,
  getMyServiceRequests,
  getAllServiceRequests,
  getServiceRequestById,
  cancelServiceRequest,
  deleteServiceRequest,
} = require("../controllers/serviceRequestController");

// Authentication middleware.
const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const validateServiceRequest = require("../validators/serviceRequestValidator");


/**
 * @swagger
 * tags:
 *   - name: Service Requests
 *     description: Service request management
 */


/**
 * @swagger
 * /api/service-requests:
 *   post:
 *     summary: Submit a new service request
 *     tags: [Service Requests]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - category_id
 *               - title
 *               - description
 *               - priority
 *             properties:
 *               client_request_id:
 *                 type: string
 *                 format: uuid
 *               category_id:
 *                 type: integer
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               priority:
 *                 type: string
 *                 enum: [low, normal, high]
 *               location_description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Service request created
 *       400:
 *         description: Invalid request data
 *       401:
 *         description: Authentication required
 */


/**
 * @swagger
 * /api/service-requests/my:
 *   get:
 *     summary: Get my service requests
 *     tags: [Service Requests]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: My service requests retrieved successfully
 */


/**
 * @swagger
 * /api/service-requests/admin/all:
 *   get:
 *     summary: Admin retrieves all service requests
 *     tags: [Service Requests]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All service requests retrieved successfully
 */


/**
 * @swagger
 * /api/service-requests/{id}:
 *   get:
 *     summary: Get service request details and history
 *     tags: [Service Requests]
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
 *         description: Request details and history retrieved
 *       403:
 *         description: Permission denied
 *       404:
 *         description: Service request not found
 *
 *   delete:
 *     summary: Permanently delete my service request
 *     tags: [Service Requests]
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
 *         description: Service request permanently deleted
 *       400:
 *         description: Invalid request ID
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Cannot delete another user's request
 *       404:
 *         description: Service request not found
 *       500:
 *         description: Server error
 */


/**
 * @swagger
 * /api/service-requests/{id}/cancel:
 *   patch:
 *     summary: Cancel my submitted service request
 *     tags: [Service Requests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               comment:
 *                 type: string
 *     responses:
 *       200:
 *         description: Request cancelled successfully
 *       400:
 *         description: Request cannot be cancelled
 *       403:
 *         description: Permission denied
 *       404:
 *         description: Request not found
 */


// All service request endpoints require authentication.
router.use(authenticateToken);


// Student creates a request.
router.post(
  "/",
  authorizeRoles("Student"),
  validateServiceRequest,
  createServiceRequest
);


// Student views their own requests.
router.get(
  "/my",
  authorizeRoles("Student"),
  getMyServiceRequests
);


// Admin views all requests.
router.get(
  "/admin/all",
  authorizeRoles("Admin"),
  getAllServiceRequests
);


// Student, assigned Staff, or Admin views request details.
router.get(
  "/:id",
  authorizeRoles("Student", "Staff", "Admin"),
  getServiceRequestById
);


// Student cancels their own submitted request.
router.patch(
  "/:id/cancel",
  authorizeRoles("Student"),
  cancelServiceRequest
);


// Student permanently deletes their own request.
router.delete(
  "/:id",
  authorizeRoles("Student"),
  deleteServiceRequest
);


module.exports = router;
