
const pool = require("../config/database");

// Extract the authenticated user's ID from the JWT payload.
const getAuthenticatedUserId = (req) => {
  return req.user?.user_id ?? req.user?.userId ?? req.user?.id;
};

// CREATE SERVICE REQUEST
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
      message: "Authenticated user ID is missing from the access token.",
    });
  }

  let client;
  let transactionStarted = false;

  try {
    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    // Verify that the service category exists and is active.
    const categoryResult = await client.query(
      `SELECT category_id
       FROM service_categories
       WHERE category_id = $1 AND is_active = TRUE`,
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

    // Check duplicate client request ID.
    if (client_request_id) {
      const existingRequest = await client.query(
        `SELECT request_id, user_id
         FROM service_requests
         WHERE client_request_id = $1`,
        [client_request_id]
      );

      if (existingRequest.rows.length > 0) {
        const existing = existingRequest.rows[0];

        if (String(existing.user_id) !== String(userId)) {
          await client.query("ROLLBACK");
          transactionStarted = false;

          return res.status(409).json({
            success: false,
            message: "This client request ID is already in use.",
          });
        }

        await client.query("COMMIT");
        transactionStarted = false;

        return res.status(200).json({
          success: true,
          message: "This request was already submitted.",
          data: {
            request_id: existing.request_id,
          },
        });
      }
    }

    // Create service request.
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
        location_description || null,
      ]
    );

    const newRequest = insertResult.rows[0];

    // Record initial request history.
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
    if (client) {
      client.release();
    }
  }
};


// GET MY SERVICE REQUESTS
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
          sc.category_name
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


// GET ALL SERVICE REQUESTS (ADMIN)
const getAllServiceRequests = async (req, res) => {
  try {
    const result = await pool.query(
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


// GET SERVICE REQUEST DETAILS AND HISTORY
const getServiceRequestById = async (req, res) => {
  try {
    const requestId = req.params.id;
    const userId = getAuthenticatedUserId(req);
    const userRole = req.user?.role;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user ID is missing.",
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

    let allowed =
      userRole === "Admin" ||
      String(request.user_id) === String(userId);

    // Staff can access requests assigned to them.
    if (userRole === "Staff") {
      const assignmentResult = await pool.query(
        `SELECT assignment_id
         FROM request_assignments
         WHERE request_id = $1
           AND staff_id = $2`,
        [requestId, userId]
      );

      allowed = assignmentResult.rows.length > 0;
    }

    if (!allowed) {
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

    return res.status(200).json({
      success: true,
      message: "Service request details retrieved successfully.",
      data: {
        request,
        history: historyResult.rows,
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


// CANCEL SERVICE REQUEST
const cancelServiceRequest = async (req, res) => {
  let client;
  let transactionStarted = false;

  try {
    const requestId = req.params.id;
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user ID is missing.",
      });
    }

    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    // Lock the request.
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

    // Update status.
    const updateResult = await client.query(
      `UPDATE service_requests
       SET status = 'cancelled',
           updated_at = CURRENT_TIMESTAMP
       WHERE request_id = $1
       RETURNING *`,
      [requestId]
    );

    // Record cancellation history.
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
    if (client) {
      client.release();
    }
  }
};


// PERMANENTLY DELETE MY SERVICE REQUEST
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

    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid service request ID.",
      });
    }

    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    // Find and lock the request.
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

    // Students can delete only their own requests.
    if (String(request.user_id) !== String(userId)) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(403).json({
        success: false,
        message: "You can only delete your own service requests.",
      });
    }

    // Permanently delete the request.
    // Related database records are deleted using ON DELETE CASCADE.
    const deleteResult = await client.query(
      `DELETE FROM service_requests
       WHERE request_id = $1
       RETURNING request_id`,
      [requestId]
    );

    if (deleteResult.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Service request could not be deleted.",
      });
    }

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      success: true,
      message: "Service request permanently deleted successfully.",
      data: {
        request_id: requestId,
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
    if (client) {
      client.release();
    }
  }
};


module.exports = {
  createServiceRequest,
  getMyServiceRequests,
  getAllServiceRequests,
  getServiceRequestById,
  cancelServiceRequest,
  deleteServiceRequest,
};
