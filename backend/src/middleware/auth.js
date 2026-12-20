const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authGuard = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Unauthorized: Token missing'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'fallback_secret'
    );

    // Always fetch the latest account state from DB.
    const user = await User.findById(decoded.id).select(
      '_id email role employeeId mustChangePassword isActive'
    );

    if (!user || !user.isActive) {
      return res.status(401).json({
        error: 'Unauthorized: Account not found or inactive'
      });
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      employeeId: user.employeeId,
      mustChangePassword: user.mustChangePassword
    };

    // Allow forced password change endpoint only.
    const isChangePasswordRoute =
      req.originalUrl.split('?')[0].endsWith('/auth/change-password');

    if (
      user.role !== 'Admin' &&
      user.mustChangePassword &&
      !isChangePasswordRoute
    ) {
      return res.status(403).json({
        code: 'PASSWORD_CHANGE_REQUIRED',
        error: 'You must change your temporary password before accessing the system.'
      });
    }

    next();
  } catch (err) {
    return res.status(401).json({
      error: 'Unauthorized: Invalid or expired token'
    });
  }
};

const roleGuard = (allowedRoles) => (req, res, next) => {
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      error: 'Forbidden: Insufficient permissions'
    });
  }

  next();
};

module.exports = { authGuard, roleGuard };