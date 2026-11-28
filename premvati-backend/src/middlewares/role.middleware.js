const { ROLES } = require('../constants');

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required prior to authorization.'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. Role '${req.user.role}' is not authorized to access this resource. Required roles: ${allowedRoles.join(', ')}`
      });
    }

    next();
  };
};

// Explicit rule: Admins cannot order food directly from admin endpoints
const disallowAdminOrder = (req, res, next) => {
  if (req.user && req.user.role === ROLES.SUPER_ADMIN) {
    return res.status(403).json({
      success: false,
      message: 'Super Admins are restricted from ordering food directly from administrative portals. Please use the Customer App or place an order via the Counter Cashier POS.'
    });
  }
  next();
};

module.exports = {
  authorize,
  disallowAdminOrder
};
