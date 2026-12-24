
const pool = require("../config/database");

// GET AUTHENTICATED USER ID
const getAuthenticatedUserId = (req) => {
  return req.user?.user_id ?? req.user?.userId ?? req.user?.id;
};

// VALIDATE POSITIVE INTEGER ID
const isValidId = (id) => {
  return Number.isSafeInteger(Number(id)) && Number(id) > 0;
};

// CREATE SERVICE REQUEST (STUDENT AND STAFF)
const createServiceRequest = async (req, res) => {
  const userId = getAuthenticatedUserId(req);

  const {
    client_request_id,
    category_id,
    title,
    description,
    priority,
    location_description,
  } = req.body;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authenticated user ID is missing.",
    });
  }

  if (
    !title?.trim() ||
    !description?.trim() ||
    !category_id ||
    !["low", "normal", "high"].includes(priority)
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide valid request information.",
    });
  }

  let client;
  let transactionStarted = false;

  try {
    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const categoryResult = await client.query(
      `SELECT category_id
       FROM service_categories
       WHERE category_id = $1
         AND is_active = TRUE`,
      [category_id]
    );

    if (categoryResult.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        success: false,
        message: "The selected service category is not available.",
      });
    }

    // Prevent duplicate offline submissions.
    if (client_request_id) {
      const existingResult = await client.query(
        `SELECT request_id, user_id
         FROM service_requests
         WHERE client_request_id = $1`,
        [client_request_id]
      );

      if (existingResult.rows.length > 0) {
        const existing = existingResult.rows[0];

        await client.query("ROLLBACK");
        transactionStarted = false;

        if (String(existing.user_id) !== String(userId)) {
          return res.status(409).json({
            success: false,
            message: "This client request ID is already in use.",
          });
        }

        return res.status(200).json({
          success: true,
          message: "This request was already submitted.",
          data: {
            request_id: existing.request_id,
          },
        });
      }
    }

    const insertResult = await client.query(
      `INSERT INTO service_requests (
          client_request_id,
          user_id,
          category_id,
          title,
          description,
          priority,
          status,
          location_description
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        client_request_id || null,
        userId,
        category_id,
        title.trim(),
        description.trim(),
        priority,
        "submitted",
        location_description?.trim() || null,
      ]
    );

    const newRequest = insertResult.rows[0];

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
        newRequest.request_id,
        userId,
        null,
        "submitted",
        "Service request submitted.",
      ]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(201).json({
      success: true,
      message: "Service request submitted successfully.",
      data: newRequest,
    });
  } catch (error) {
    if (client && transactionStarted) {
      await client.query("ROLLBACK").catch(console.error);
    }

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A request with this client request ID already exists.",
      });
    }

    console.error("Create service request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create service request.",
    });
  } finally {
    if (client) client.release();
  }
};


// GET MY SERVICE REQUESTS (STUDENT AND STAFF)
const getMyServiceRequests = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user ID is missing.",
      });
    }

    const result = await pool.query(
      `SELECT
          sr.*,
          sc.category_name,

          (
            SELECT COUNT(*)::INTEGER
            FROM service_request_responses rr
            WHERE rr.request_id = sr.request_id
          ) AS response_count,

          (
            SELECT rr.response_message
            FROM service_request_responses rr
            WHERE rr.request_id = sr.request_id
            ORDER BY rr.created_at DESC
            LIMIT 1
          ) AS latest_admin_response,

          (
            SELECT rr.created_at
            FROM service_request_responses rr
            WHERE rr.request_id = sr.request_id
            ORDER BY rr.created_at DESC
            LIMIT 1
          ) AS latest_response_at

       FROM service_requests sr
       LEFT JOIN service_categories sc
         ON sr.category_id = sc.category_id
       WHERE sr.user_id = $1
       ORDER BY sr.submitted_at DESC`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      message: "Your service requests retrieved successfully.",
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get my service requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve your service requests.",
    });
  }
};


// GET ALL SERVICE REQUESTS (ADMIN ONLY)
const getAllServiceRequests = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
          sr.*,
          sc.category_name,
          u.full_name AS requester_name,
          u.email AS requester_email,

          (
            SELECT COUNT(*)::INTEGER
            FROM service_request_responses rr
            WHERE rr.request_id = sr.request_id
          ) AS response_count,

          (
            SELECT rr.response_message
            FROM service_request_responses rr
            WHERE rr.request_id = sr.request_id
            ORDER BY rr.created_at DESC
            LIMIT 1
          ) AS latest_admin_response

       FROM service_requests sr
       LEFT JOIN service_categories sc
         ON sr.category_id = sc.category_id
       JOIN users u
         ON sr.user_id = u.user_id
       ORDER BY sr.submitted_at DESC`
    );

    return res.status(200).json({
      success: true,
      message: "All service requests retrieved successfully.",
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get all service requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve service requests.",
    });
  }
};


// GET REQUEST DETAILS, HISTORY AND ADMIN RESPONSES
const getServiceRequestById = async (req, res) => {
  try {
    const requestId = Number(req.params.id);
    const userId = getAuthenticatedUserId(req);
    const userRole = req.user?.role;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user ID is missing.",
      });
    }

    if (!isValidId(requestId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service request ID.",
      });
    }

    const requestResult = await pool.query(
      `SELECT
          sr.*,
          sc.category_name,
          u.full_name AS requester_name,
          u.email AS requester_email
       FROM service_requests sr
       LEFT JOIN service_categories sc
         ON sr.category_id = sc.category_id
       JOIN users u
         ON sr.user_id = u.user_id
       WHERE sr.request_id = $1`,
      [requestId]
    );

    if (requestResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Service request not found.",
      });
    }

    const request = requestResult.rows[0];

    const isAdmin = userRole === "Admin";
    const isOwner = String(request.user_id) === String(userId);

    let isAssignedStaff = false;

    if (userRole === "Staff" && !isOwner) {
      const assignmentResult = await pool.query(
        `SELECT assignment_id
         FROM request_assignments
         WHERE request_id = $1
           AND staff_id = $2`,
        [requestId, userId]
      );

      isAssignedStaff = assignmentResult.rows.length > 0;
    }

    if (!isAdmin && !isOwner && !isAssignedStaff) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view this request.",
      });
    }

    const historyResult = await pool.query(
      `SELECT
          h.*,
          u.full_name AS changed_by_name
       FROM request_status_history h
       LEFT JOIN users u
         ON h.changed_by = u.user_id
       WHERE h.request_id = $1
       ORDER BY h.changed_at ASC`,
      [requestId]
    );

    // Only the Admin and the original requester receive Admin responses.
    // Assigned Staff can still view the request and its status history.
    let responses = [];

    if (isAdmin || isOwner) {
      const responsesResult = await pool.query(
        `SELECT
            r.response_id,
            r.request_id,
            r.admin_id,
            r.response_message,
            r.created_at,
            u.full_name AS admin_name
         FROM service_request_responses r
         JOIN users u
           ON r.admin_id = u.user_id
         WHERE r.request_id = $1
         ORDER BY r.created_at ASC`,
        [requestId]
      );

      responses = responsesResult.rows;
    }

    return res.status(200).json({
      success: true,
      message: "Service request details retrieved successfully.",
      data: {
        request,
        history: historyResult.rows,
        responses,
      },
    });
  } catch (error) {
    console.error("Get service request details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve request details.",
    });
  }
};


// ADMIN RESPONDS TO A SERVICE REQUEST
const addAdminResponse = async (req, res) => {
  try {
    const requestId = Number(req.params.id);
    const adminId = getAuthenticatedUserId(req);
    const { response_message } = req.body;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated Admin ID is missing.",
      });
    }

    if (!isValidId(requestId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service request ID.",
      });
    }

    if (
      typeof response_message !== "string" ||
      !response_message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Response message is required.",
      });
    }

    if (response_message.trim().length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Response cannot exceed 5000 characters.",
      });
    }

    const requestResult = await pool.query(
      `SELECT request_id
       FROM service_requests
       WHERE request_id = $1`,
      [requestId]
    );

    if (requestResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Service request not found.",
      });
    }

    const result = await pool.query(
      `INSERT INTO service_request_responses (
          request_id,
          admin_id,
          response_message
       )
       VALUES ($1, $2, $3)
       RETURNING
          response_id,
          request_id,
          admin_id,
          response_message,
          created_at`,
      [requestId, adminId, response_message.trim()]
    );

    return res.status(201).json({
      success: true,
      message: "Admin response submitted successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Add Admin response error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit Admin response.",
    });
  }
};


// CANCEL MY SERVICE REQUEST (STUDENT ROUTE)
const cancelServiceRequest = async (req, res) => {
  let client;
  let transactionStarted = false;

  try {
    const requestId = Number(req.params.id);
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user ID is missing.",
      });
    }

    if (!isValidId(requestId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service request ID.",
      });
    }

    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const requestResult = await client.query(
      `SELECT *
       FROM service_requests
       WHERE request_id = $1
       FOR UPDATE`,
      [requestId]
    );

    if (requestResult.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Service request not found.",
      });
    }

    const request = requestResult.rows[0];

    if (String(request.user_id) !== String(userId)) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(403).json({
        success: false,
        message: "You can only cancel your own requests.",
      });
    }

    if (request.status !== "submitted") {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        success: false,
        message: "Only submitted requests can be cancelled.",
      });
    }

    const updateResult = await client.query(
      `UPDATE service_requests
       SET status = 'cancelled',
           updated_at = CURRENT_TIMESTAMP
       WHERE request_id = $1
       RETURNING *`,
      [requestId]
    );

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
        requestId,
        userId,
        request.status,
        "cancelled",
        req.body?.comment || "Request cancelled by requester.",
      ]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      success: true,
      message: "Service request cancelled successfully.",
      data: updateResult.rows[0],
    });
  } catch (error) {
    if (client && transactionStarted) {
      await client.query("ROLLBACK").catch(console.error);
    }

    console.error("Cancel service request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel service request.",
    });
  } finally {
    if (client) client.release();
  }
};


// PERMANENTLY DELETE MY SERVICE REQUEST (STUDENT ROUTE)
const deleteServiceRequest = async (req, res) => {
  let client;
  let transactionStarted = false;

  try {
    const requestId = Number(req.params.id);
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user ID is missing.",
      });
    }

    if (!isValidId(requestId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service request ID.",
      });
    }

    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const requestResult = await client.query(
      `SELECT request_id, user_id
       FROM service_requests
       WHERE request_id = $1
       FOR UPDATE`,
      [requestId]
    );

    if (requestResult.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Service request not found.",
      });
    }

    const request = requestResult.rows[0];

    if (String(request.user_id) !== String(userId)) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(403).json({
        success: false,
        message: "You can only delete your own service requests.",
      });
    }

    const deleteResult = await client.query(
      `DELETE FROM service_requests
       WHERE request_id = $1
       RETURNING request_id`,
      [requestId]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      success: true,
      message: "Service request permanently deleted successfully.",
      data: {
        request_id: deleteResult.rows[0].request_id,
      },
    });
  } catch (error) {
    if (client && transactionStarted) {
      await client.query("ROLLBACK").catch(console.error);
    }

    console.error("Delete service request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete service request.",
    });
  } finally {
    if (client) client.release();
  }
};


module.exports = {
  createServiceRequest,
  getMyServiceRequests,
  getAllServiceRequests,
  getServiceRequestById,
  addAdminResponse,
  cancelServiceRequest,
  deleteServiceRequest,
};
