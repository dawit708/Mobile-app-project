
const validateServiceRequest = (req, res, next) => {
  const { title, description, category_id, priority, location_description } =
    req.body;

  const errors = [];

  if (!title || typeof title !== "string" || !title.trim()) {
    errors.push("Title is required.");
  }

  if (title && title.trim().length > 200) {
    errors.push("Title must not exceed 200 characters.");
  }

  if (
    !description ||
    typeof description !== "string" ||
    !description.trim()
  ) {
    errors.push("Description is required.");
  }

  if (
    category_id !== undefined &&
    category_id !== null &&
    (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0)
  ) {
    errors.push("Category ID must be a valid positive number.");
  }

  if (
    category_id === undefined ||
    category_id === null ||
    category_id === ""
  ) {
    errors.push("Category ID is required.");
  }

  const allowedPriorities = ["low", "normal", "high"];

  if (!priority || !allowedPriorities.includes(priority)) {
    errors.push("Priority must be low, normal, or high.");
  }

  if (
    location_description !== undefined &&
    location_description !== null &&
    typeof location_description !== "string"
  ) {
    errors.push("Location description must be text.");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors,
    });
  }

  next();
};

module.exports = validateServiceRequest;
