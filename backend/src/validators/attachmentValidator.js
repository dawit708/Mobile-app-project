const fs = require("fs");

const validateAttachment = (req, res, next) => {
  const requestId = String(req.body.request_id || "").trim();
  const feedbackId = String(req.body.feedback_id || "").trim();

  const hasRequest = requestId !== "";
  const hasFeedback = feedbackId !== "";

  const removeUploadedFile = () => {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
  };

  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please select a file to upload.",
    });
  }

  if (hasRequest === hasFeedback) {
    removeUploadedFile();

    return res.status(400).json({
      success: false,
      message: "Provide either request_id or feedback_id, not both.",
    });
  }

  if (
    hasRequest &&
    (!Number.isSafeInteger(Number(requestId)) ||
      Number(requestId) <= 0)
  ) {
    removeUploadedFile();

    return res.status(400).json({
      success: false,
      message: "Invalid request_id.",
    });
  }

  if (
    hasFeedback &&
    (!Number.isSafeInteger(Number(feedbackId)) ||
      Number(feedbackId) <= 0)
  ) {
    removeUploadedFile();

    return res.status(400).json({
      success: false,
      message: "Invalid feedback_id.",
    });
  }

  req.body.request_id = hasRequest ? requestId : undefined;
  req.body.feedback_id = hasFeedback ? feedbackId : undefined;

  next();
};

module.exports = { validateAttachment };