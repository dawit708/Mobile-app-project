
const validateCreateEmergencyContact = (req, res, next) => {
  const {
    contact_name,
    department,
    phone_number,
    email,
    description,
    is_active,
  } = req.body;

  if (
    !contact_name ||
    typeof contact_name !== "string" ||
    !contact_name.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Contact name is required.",
    });
  }

  if (
    !phone_number ||
    typeof phone_number !== "string" ||
    !phone_number.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Phone number is required.",
    });
  }

  if (
    email !== undefined &&
    email !== null &&
    email !== "" &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid email address.",
    });
  }

  if (
    is_active !== undefined &&
    typeof is_active !== "boolean"
  ) {
    return res.status(400).json({
      success: false,
      message: "is_active must be true or false.",
    });
  }

  if (
    department !== undefined &&
    department !== null &&
    typeof department !== "string"
  ) {
    return res.status(400).json({
      success: false,
      message: "Department must be a string or null.",
    });
  }

  if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
  ) {
    return res.status(400).json({
      success: false,
      message: "Description must be a string or null.",
    });
  }

  next();
};

const validateUpdateEmergencyContact = (req, res, next) => {
  const allowedFields = [
    "contact_name",
    "department",
    "phone_number",
    "email",
    "description",
    "is_active",
  ];

  const suppliedFields = Object.keys(req.body);

  if (suppliedFields.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Provide at least one field to update.",
    });
  }

  const invalidFields = suppliedFields.filter(
    (field) => !allowedFields.includes(field)
  );

  if (invalidFields.length > 0) {
    return res.status(400).json({
      success: false,
      message: `Invalid fields: ${invalidFields.join(", ")}`,
    });
  }

  const {
    contact_name,
    department,
    phone_number,
    email,
    description,
    is_active,
  } = req.body;

  if (
    contact_name !== undefined &&
    (typeof contact_name !== "string" || !contact_name.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "Contact name cannot be empty.",
    });
  }

  if (
    phone_number !== undefined &&
    (typeof phone_number !== "string" || !phone_number.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "Phone number cannot be empty.",
    });
  }

  if (
    email !== undefined &&
    email !== null &&
    email !== "" &&
    (typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid email address.",
    });
  }

  if (
    department !== undefined &&
    department !== null &&
    typeof department !== "string"
  ) {
    return res.status(400).json({
      success: false,
      message: "Department must be a string or null.",
    });
  }

  if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
  ) {
    return res.status(400).json({
      success: false,
      message: "Description must be a string or null.",
    });
  }

  if (
    is_active !== undefined &&
    typeof is_active !== "boolean"
  ) {
    return res.status(400).json({
      success: false,
      message: "is_active must be true or false.",
    });
  }

  next();
};

module.exports = {
  validateCreateEmergencyContact,
  validateUpdateEmergencyContact,
};
