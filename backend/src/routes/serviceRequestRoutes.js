
const express = require("express");
const router = express.Router();

const {
  createServiceRequest,
  getMyServiceRequests,
  getAllServiceRequests,
  getServiceRequestById,
  addAdminResponse,
  cancelServiceRequest,
  deleteServiceRequest,
  getAssignedServiceRequests,
  updateAssignedRequestStatus,

  // ADMIN: STAFF ASSIGNMENT
  getAvailableStaffMembers,
  assignServiceRequestToStaff,
} = require("../controllers/serviceRequestController");

const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const validateServiceRequest = require("../validators/serviceRequestValidator");

/**
 * @swagger
 * tags:
 *   - name: Service Requests
 *     description: Student, Staff and Admin service request management
 */

/**
 * @swagger
 * /api/service-requests:
 *   post:
 *     summary: Student or Staff submits a service request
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
 *     summary: Student or Staff retrieves their own requests
 *     tags: [Service Requests]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Personal requests retrieved successfully
 */

/**
 * @swagger
 * /api/service-requests/admin/all:
 *   get:
 *     summary: Admin retrieves all Student and Staff requests
 *     tags: [Service Requests]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All requests retrieved successfully
 */

/**
 * @swagger
 * /api/service-requests/admin/staff:
 *   get:
 *     summary: Admin retrieves available Staff members
 *     tags: [Service Requests]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Staff members retrieved successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin permission required
 */

/**
 * @swagger
 * /api/service-requests/{id}/assign:
 *   post:
 *     summary: Admin assigns a service request to a Staff member
 *     tags: [Service Requests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Service request ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - staff_id
 *             properties:
 *               staff_id:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       201:
 *         description: Service request assigned successfully
 *       400:
 *         description: Invalid request or request status
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin permission required
 *       404:
 *         description: Request or Staff member not found
 *       409:
 *         description: Request already has an active assignment
 */

/**
 * @swagger
 * /api/service-requests/staff/assigned:
 *   get:
 *     summary: Staff retrieves their actively assigned service requests
 *     tags: [Service Requests]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Assigned requests retrieved successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Staff permission required
 */

/**
 * @swagger
 * /api/service-requests/{id}/status:
 *   patch:
 *     summary: Staff updates the status of their assigned request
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
 *                 enum: [accepted, in_progress, completed, rejected]
 *               comment:
 *                 type: string
 *                 maxLength: 1000
 *     responses:
 *       200:
 *         description: Request status updated successfully
 *       400:
 *         description: Invalid status or status transition
 *       403:
 *         description: Request is not assigned to this Staff member
 *       404:
 *         description: Request not found
 */

/**
 * @swagger
 * /api/service-requests/{id}:
 *   get:
 *     summary: Get request details, history and permitted responses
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
 *         description: Request details retrieved
 *       403:
 *         description: Permission denied
 *       404:
 *         description: Request not found
 *
 *   delete:
 *     summary: Student permanently deletes their own request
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
 *         description: Request deleted
 *       403:
 *         description: Cannot delete another user's request
 *       404:
 *         description: Request not found
 */

/**
 * @swagger
 * /api/service-requests/{id}/responses:
 *   post:
 *     summary: Admin sends a response to a service request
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
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - response_message
 *             properties:
 *               response_message:
 *                 type: string
 *                 example: Your request has been received and is under review.
 *     responses:
 *       201:
 *         description: Admin response submitted successfully
 *       400:
 *         description: Invalid response
 *       403:
 *         description: Admin permission required
 *       404:
 *         description: Request not found
 */

/**
 * @swagger
 * /api/service-requests/{id}/cancel:
 *   patch:
 *     summary: Student cancels their own submitted request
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
 *         description: Request cancelled
 *       400:
 *         description: Request cannot be cancelled
 *       403:
 *         description: Permission denied
 *       404:
 *         description: Request not found
 */

// ALL ROUTES REQUIRE AUTHENTICATION
router.use(authenticateToken);

// STUDENT AND STAFF: CREATE REQUEST
router.post(
  "/",
  authorizeRoles("Student", "Staff"),
  validateServiceRequest,
  createServiceRequest
);

// STUDENT AND STAFF: VIEW THEIR OWN REQUESTS
router.get(
  "/my",
  authorizeRoles("Student", "Staff"),
  getMyServiceRequests
);

// ADMIN: VIEW ALL REQUESTS
router.get(
  "/admin/all",
  authorizeRoles("Admin"),
  getAllServiceRequests
);

// ADMIN: GET AVAILABLE STAFF MEMBERS
router.get(
  "/admin/staff",
  authorizeRoles("Admin"),
  getAvailableStaffMembers
);

// ADMIN: ASSIGN SERVICE REQUEST TO STAFF
router.post(
  "/:id/assign",
  authorizeRoles("Admin"),
  assignServiceRequestToStaff
);

// STAFF: VIEW ACTIVELY ASSIGNED REQUESTS
router.get(
  "/staff/assigned",
  authorizeRoles("Staff"),
  getAssignedServiceRequests
);

// ADMIN: RESPOND TO A REQUEST
router.post(
  "/:id/responses",
  authorizeRoles("Admin"),
  addAdminResponse
);

// STAFF: UPDATE STATUS OF AN ASSIGNED REQUEST
router.patch(
  "/:id/status",
  authorizeRoles("Staff"),
  updateAssignedRequestStatus
);

// STUDENT, ASSIGNED STAFF OR ADMIN: VIEW REQUEST DETAILS
router.get(
  "/:id",
  authorizeRoles("Student", "Staff", "Admin"),
  getServiceRequestById
);

// STUDENT: CANCEL OWN REQUEST
router.patch(
  "/:id/cancel",
  authorizeRoles("Student"),
  cancelServiceRequest
);

// STUDENT: DELETE OWN REQUEST
router.delete(
  "/:id",
  authorizeRoles("Student"),
  deleteServiceRequest
);

module.exports = router;
