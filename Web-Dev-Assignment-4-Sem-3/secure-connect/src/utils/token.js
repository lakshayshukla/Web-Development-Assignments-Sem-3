const jwt = require('jsonwebtoken');

exports.signToken = (user) =>
  jwt.sign(
    { id: user._id.toString(), username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );

exports.verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);

// cookie-parser use nahi kar sakte (allowed libs only), isliye manual parse
exports.parseCookies = (header = '') =>
  header.split(';').reduce((acc, part) => {
    const idx = part.indexOf('=');
    if (idx > -1) acc[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    return acc;
  }, {});

// Authorization: Bearer <token> ya Cookie: token=<token> dono support
exports.extractToken = (headers) => {
  const auth = headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return exports.parseCookies(headers.cookie).token || null;
};
