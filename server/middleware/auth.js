import jwt from 'jsonwebtoken';

const readToken = (req) => {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
};

function verify(req, res, next, role, key, expiredMsg) {
  const token = readToken(req);
  if (!token) return res.status(401).json({ message: 'Not authorized' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== role) throw new Error('wrong role');
    req[key] = payload;
    next();
  } catch {
    res.status(401).json({ message: expiredMsg });
  }
}

export const requireAdmin = (req, res, next) =>
  verify(req, res, next, 'admin', 'admin', 'Session expired, please login again');

export const requireUser = (req, res, next) =>
  verify(req, res, next, 'user', 'user', 'Your session has expired. Please login again');
