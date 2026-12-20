
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {

    // Check authentication
    if (!req.user || !req.user.role) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Debugging log
    console.log("ROLE CHECK:", {
      actualRole: req.user.role,
      allowedRoles,
    });

    // Normalize role names
    const userRole = String(req.user.role)
      .trim()
      .toLowerCase();

    const normalizedAllowedRoles = allowedRoles.map((role) =>
      String(role).trim().toLowerCase()
    );

    // Check authorization
    if (!normalizedAllowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
    }

    next();
  };
};

module.exports = authorizeRoles;
