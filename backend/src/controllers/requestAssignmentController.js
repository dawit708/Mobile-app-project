
const pool = require("../config/database");
const {
  createNotification,
} = require("../services/notificationService");

const getAuthenticatedUserId = (req) => {
  return req.user?.user_id ?? req.user?.userId ?? req.user?.id;
};


// ADMIN ASSIGNS REQUEST TO STAFF
const assignRequestToStaff = async (req, res) => {
  const adminId = getAuthenticatedUserId(req);
  const { request_id, staff_id } = req.body;

  if (!adminId) {
    return res.status(401).json({
      success: false,
      message: "Authenticated Admin ID is missing.",
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the service request.
    const requestResult = await client.query(
      `SELECT *
       FROM service_requests
       WHERE request_id = $1
       FOR UPDATE`,
      [request_id]
    );

    if (requestResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Service request not found.",
      });
    }

    const serviceRequest = requestResult.rows[0];

    if (
      ["completed", "rejected", "cancelled"].includes(serviceRequest.status)
    ) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "This request cannot be assigned in its current status.",
      });
    }

    // Verify that the selected user is an active Staff member.
    const staffResult = await client.query(
      `SELECT u.user_id, u.full_name
       FROM users u
       JOIN roles r ON u.role_id = r.role_id
       WHERE u.user_id = $1
         AND r.role_name = 'Staff'
         AND u.account_status = 'active'`,
      [staff_id]
    );

    if (staffResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "The selected Staff member is not active or does not exist.",
      });
    }

    // Prevent duplicate assignments for the same request.
    const existingAssignment = await client.query(
      `SELECT assignment_id
       FROM request_assignments
       WHERE request_id = $1`,
      [request_id]
    );

    if (existingAssignment.rows.length > 0) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        success: false,
        message: "This request already has an assignment.",
      });
    }

    // Create the assignment.
    const assignmentResult = await client.query(
      `INSERT INTO request_assignments (
          request_id,
          staff_id,
          assigned_by
       )
       VALUES ($1, $2, $3)
       RETURNING *`,
      [request_id, staff_id, adminId]
    );

    // Change service request status to accepted.
    const updatedRequestResult = await client.query(
      `UPDATE service_requests
       SET status = 'accepted',
           updated_at = CURRENT_TIMESTAMP
       WHERE request_id = $1
       RETURNING *`,
      [request_id]
    );

    // Record status history.
    await client.query(
      `INSERT INTO request_status_history (
          request_id,
          changed_by,
          old_status,
          new_status,
          comment
       )
       VALUES ($1, $2, $3, $4, $5)`,
      [
        request_id,
        adminId,
        serviceRequest.status,
        "accepted",
        `Request assigned to ${staffResult.rows[0].full_name}.`,
      ]
    );

    await client.query("COMMIT");

    // AUTOMATIC NOTIFICATION TO ASSIGNED STAFF
    await createNotification({
      userId: staff_id,
      title: "New Service Request Assigned",
      message: `You have been assigned service request #${request_id}.`,
      notificationType: "service_request_assigned",
      relatedEntityType: "service_request",
      relatedEntityId: request_id,
    });

    return res.status(201).json({
      success: true,
      message: "Request assigned to Staff successfully.",
      data: {
        assignment: assignmentResult.rows[0],
        service_request: updatedRequestResult.rows[0],
        staff: staffResult.rows[0],
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Assign request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to assign service request.",
    });
  } finally {
    client.release();
  }
};


// STAFF GETS THEIR ASSIGNED REQUESTS
const getMyAssignedRequests = async (req, res) => {
  try {
    const staffId = getAuthenticatedUserId(req);

    if (!staffId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated Staff ID is missing.",
      });
    }

    const result = await pool.query(
      `SELECT
          ra.assignment_id,
          ra.request_id,
          ra.staff_id,
          ra.assigned_by,
          sr.title,
          sr.description,
          sr.priority,
          sr.status,
          sr.location_description,
          sr.submitted_at,
          sr.updated_at,
          sr.completed_at,
          sc.category_name,
          u.full_name AS requester_name,
          u.email AS requester_email
       FROM request_assignments ra
       JOIN service_requests sr
         ON ra.request_id = sr.request_id
       LEFT JOIN service_categories sc
         ON sr.category_id = sc.category_id
       JOIN users u
         ON sr.user_id = u.user_id
       WHERE ra.staff_id = $1
       ORDER BY sr.updated_at DESC`,
      [staffId]
    );

    return res.status(200).json({
      success: true,
      message: "Assigned requests retrieved successfully.",
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get assigned requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve assigned requests.",
    });
  }
};


// STAFF UPDATES ASSIGNED REQUEST STATUS
const updateAssignedRequestStatus = async (req, res) => {
  const staffId = getAuthenticatedUserId(req);
  const assignmentId = req.params.id;
  const { status, comment } = req.body;

  if (!staffId) {
    return res.status(401).json({
      success: false,
      message: "Authenticated Staff ID is missing.",
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the assignment and request.
    const assignmentResult = await client.query(
      `SELECT
          ra.assignment_id,
          ra.request_id,
          ra.staff_id,
          sr.status,
          sr.user_id
       FROM request_assignments ra
       JOIN service_requests sr
         ON ra.request_id = sr.request_id
       WHERE ra.assignment_id = $1
       FOR UPDATE OF ra, sr`,
      [assignmentId]
    );

    if (assignmentResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Assignment not found.",
      });
    }

    const assignment = assignmentResult.rows[0];

    // Staff may update only their own assignments.
    if (String(assignment.staff_id) !== String(staffId)) {
      await client.query("ROLLBACK");

      return res.status(403).json({
        success: false,
        message: "You can only update requests assigned to you.",
      });
    }

    const oldStatus = assignment.status;

    // Allowed status transitions.
    const allowedTransitions = {
      accepted: ["in_progress", "rejected"],
      in_progress: ["completed", "rejected"],
    };

    if (
      !allowedTransitions[oldStatus] ||
      !allowedTransitions[oldStatus].includes(status)
    ) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: `Status transition from ${oldStatus} to ${status} is not allowed.`,
      });
    }

    // Update service request status.
    const updateResult = await client.query(
      `UPDATE service_requests
       SET status = $1,
           updated_at = CURRENT_TIMESTAMP,
           completed_at = CASE
             WHEN $1 = 'completed' THEN CURRENT_TIMESTAMP
             ELSE completed_at
           END
       WHERE request_id = $2
       RETURNING *`,
      [status, assignment.request_id]
    );

    // Add status history.
    await client.query(
      `INSERT INTO request_status_history (
          request_id,
          changed_by,
          old_status,
          new_status,
          comment
       )
       VALUES ($1, $2, $3, $4, $5)`,
      [
        assignment.request_id,
        staffId,
        oldStatus,
        status,
        comment || null,
      ]
    );

    await client.query("COMMIT");

    // AUTOMATIC NOTIFICATION TO THE STUDENT
    await createNotification({
      userId: assignment.user_id,
      title: "Service Request Status Updated",
      message: `Your service request #${assignment.request_id} status has changed to ${status.replace(
        "_",
        " "
      )}.`,
      notificationType: "service_request_update",
      relatedEntityType: "service_request",
      relatedEntityId: assignment.request_id,
    });

    return res.status(200).json({
      success: true,
      message: "Service request status updated successfully.",
      data: updateResult.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Update assigned request status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update request status.",
    });
  } finally {
    client.release();
  }
};


module.exports = {
  assignRequestToStaff,
  getMyAssignedRequests,
  updateAssignedRequestStatus,
};
