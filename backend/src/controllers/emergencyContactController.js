
const pool = require("../config/database");

// Get the authenticated user's ID from the available JWT field.
const getAuthenticatedUserId = (req) =>
  req.user?.user_id ?? req.user?.userId ?? req.user?.id ?? null;

// 1. Public: Get active emergency contacts
const getActiveEmergencyContacts = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         contact_id,
         contact_name,
         department,
         phone_number,
         email,
         description,
         is_active,
         created_at,
         updated_at
       FROM emergency_contacts
       WHERE is_active = TRUE
       ORDER BY contact_name ASC`
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get emergency contacts error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve emergency contacts.",
    });
  }
};

// 2. Admin: Get all contacts, including inactive ones
const getAllEmergencyContacts = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         contact_id,
         contact_name,
         department,
         phone_number,
         email,
         description,
         is_active,
         created_by,
         created_at,
         updated_at
       FROM emergency_contacts
       ORDER BY created_at DESC`
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get all emergency contacts error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve emergency contacts.",
    });
  }
};

// 3. Public: Get one active contact
const getEmergencyContactById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid contact ID.",
      });
    }

    const result = await pool.query(
      `SELECT
         contact_id,
         contact_name,
         department,
         phone_number,
         email,
         description,
         is_active,
         created_at,
         updated_at
       FROM emergency_contacts
       WHERE contact_id = $1 AND is_active = TRUE`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Active emergency contact not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Get emergency contact error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve emergency contact.",
    });
  }
};

// 4. Admin: Create an emergency contact
const createEmergencyContact = async (req, res) => {
  try {
    const {
      contact_name,
      department = null,
      phone_number,
      email = null,
      description = null,
      is_active = true,
    } = req.body;

    const createdBy = getAuthenticatedUserId(req);

    const result = await pool.query(
      `INSERT INTO emergency_contacts (
         contact_name,
         department,
         phone_number,
         email,
         description,
         is_active,
         created_by,
         created_at,
         updated_at
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING *`,
      [
        contact_name.trim(),
        department?.trim() || null,
        phone_number.trim(),
        email?.trim() || null,
        description?.trim() || null,
        is_active,
        createdBy,
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Emergency contact created successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Create emergency contact error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create emergency contact.",
    });
  }
};

// 5. Admin: Update an emergency contact
const updateEmergencyContact = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid contact ID.",
      });
    }

    const allowedFields = [
      "contact_name",
      "department",
      "phone_number",
      "email",
      "description",
      "is_active",
    ];

    const updates = [];
    const values = [];

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        let value = req.body[field];

        if (
          ["contact_name", "phone_number"].includes(field)
        ) {
          value = value.trim();
        }

        if (
          ["department", "email", "description"].includes(field) &&
          typeof value === "string"
        ) {
          value = value.trim() || null;
        }

        values.push(value);
        updates.push(`${field} = $${values.length}`);
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    values.push(id);

    const result = await pool.query(
      `UPDATE emergency_contacts
       SET ${updates.join(", ")},
           updated_at = CURRENT_TIMESTAMP
       WHERE contact_id = $${values.length}
       RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Emergency contact not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Emergency contact updated successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Update emergency contact error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update emergency contact.",
    });
  }
};

// 6. Admin: Deactivate a contact (soft delete)
const deactivateEmergencyContact = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid contact ID.",
      });
    }

    const result = await pool.query(
      `UPDATE emergency_contacts
       SET is_active = FALSE,
           updated_at = CURRENT_TIMESTAMP
       WHERE contact_id = $1 AND is_active = TRUE
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Active emergency contact not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Emergency contact deactivated successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Deactivate emergency contact error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to deactivate emergency contact.",
    });
  }
};

module.exports = {
  getActiveEmergencyContacts,
  getAllEmergencyContacts,
  getEmergencyContactById,
  createEmergencyContact,
  updateEmergencyContact,
  deactivateEmergencyContact,
};
