const jwt = require('jsonwebtoken');
const { db } = require('../db/database');

const JWT_SECRET = process.env.JWT_SECRET || 'bharat-civic-vote-super-secret-jwt-key-2025';

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      epic: user.epic_number,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: '12h' }
  );
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Please log in with your EPIC ID.' });
  }

  const token = authHeader.slice(7).trim();
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = db
      .prepare(
        `SELECT id, epic_number, full_name, phone, constituency, state, gender, role, is_otp_verified, created_at
         FROM users WHERE id = ?`
      )
      .get(payload.sub);

    if (!user) {
      return res.status(401).json({ error: 'Voter account not found. Please log in again.' });
    }

    req.user = {
      ...user,
      is_otp_verified: Boolean(user.is_otp_verified),
    };
    return next();
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid token. Please log in again.' });
  }
}

function requireOtpVerified(req, res, next) {
  if (!req.user?.is_otp_verified) {
    return res.status(403).json({
      error: '6-digit OTP verification is required before accessing the electronic ballot.',
      code: 'OTP_REQUIRED',
    });
  }
  return next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Restricted: Election Officer (Admin) privileges required.' });
  }
  return next();
}

module.exports = {
  JWT_SECRET,
  signToken,
  requireAuth,
  requireOtpVerified,
  requireAdmin,
};
