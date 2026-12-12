const { verifyToken, extractToken } = require('../utils/token');

// Protected route middleware: token verify karke req.user set karta hai
exports.authenticate = (req, res, next) => {
  const token = extractToken(req.headers);
  if (!token) return res.status(403).json({ message: 'No token provided' });
  try {
    req.user = verifyToken(token);
    next();
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
    res.status(401).json({ message });
  }
};

// RBAC: authorize('admin') ya authorize('admin', 'user')
exports.authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
  }
  next();
};
