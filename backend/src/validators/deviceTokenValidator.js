const validateDeviceToken = (req, res, next) => {
  const { push_token, platform } = req.body;

  if (
    typeof push_token !== "string" ||
    push_token.trim().length === 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Push token is required.",
    });
  }

  if (push_token.trim().length > 4096) {
    return res.status(400).json({
      success: false,
      message: "Push token is too long.",
    });
  }

  const allowedPlatforms = ["android", "ios", "web"];

  if (
    typeof platform !== "string" ||
    !allowedPlatforms.includes(platform.trim().toLowerCase())
  ) {
    return res.status(400).json({
      success: false,
      message: "Platform must be android, ios, or web.",
    });
  }

  req.body.push_token = push_token.trim();
  req.body.platform = platform.trim().toLowerCase();

  next();
};

module.exports = { validateDeviceToken };