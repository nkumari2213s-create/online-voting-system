const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const { db } = require('../db/database');
const { signToken } = require('../middleware/auth');

const EPIC_REGEX = /^[A-Z]{3}[0-9]{7}$/;
const PHONE_REGEX = /^[6-9][0-9]{9}$/;
const ALLOWED_GENDERS = new Set(['Male', 'Female', 'Other']);

function generateOtpCode() {
  return String(crypto.randomInt(100000, 1000000));
}

function issueOtpForEpic(epicNumber) {
  const otpCode = generateOtpCode();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

  db.prepare('DELETE FROM otp_verifications WHERE epic_number = ? AND verified = 0').run(epicNumber);
  db.prepare(
    `INSERT INTO otp_verifications (epic_number, otp_code, expires_at, verified)
     VALUES (?, ?, ?, 0)`
  ).run(epicNumber, otpCode, expiresAt);

  return { otpCode, expiresAt };
}

function sanitizeUser(user, activeElectionId = null) {
  let hasVoted = false;
  if (activeElectionId) {
    const participation = db
      .prepare('SELECT id FROM voter_participations WHERE user_id = ? AND election_id = ?')
      .get(user.id, activeElectionId);
    hasVoted = Boolean(participation);
  }

  return {
    id: user.id,
    epicNumber: user.epic_number,
    fullName: user.full_name,
    phone: user.phone,
    constituency: user.constituency,
    state: user.state,
    gender: user.gender,
    role: user.role,
    isOtpVerified: Boolean(user.is_otp_verified),
    hasVoted,
  };
}

function getLatestElectionId() {
  const election =
    db.prepare("SELECT id FROM elections WHERE status = 'active' ORDER BY id DESC LIMIT 1").get() ||
    db.prepare('SELECT id FROM elections ORDER BY id DESC LIMIT 1').get();
  return election ? election.id : null;
}

exports.register = (req, res) => {
  const { epicNumber, fullName, password, phone, constituency, state = 'India', gender = 'Other' } = req.body || {};

  const normalizedEpic = String(epicNumber || '').trim().toUpperCase();
  const trimmedName = String(fullName || '').trim();
  const trimmedPhone = String(phone || '').trim();
  const trimmedConstituency = String(constituency || '').trim();
  const trimmedState = String(state || 'India').trim();
  const normalizedGender = ALLOWED_GENDERS.has(gender) ? gender : 'Other';

  if (!EPIC_REGEX.test(normalizedEpic)) {
    return res.status(400).json({
      error: 'Invalid EPIC Voter ID format. Must be 3 uppercase letters followed by 7 digits (e.g., IND1234567).',
    });
  }
  if (trimmedName.length < 2 || trimmedName.length > 80) {
    return res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
  }
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }
  if (!PHONE_REGEX.test(trimmedPhone)) {
    return res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number starting with 6-9.' });
  }
  if (trimmedConstituency.length < 2) {
    return res.status(400).json({ error: 'Please select or enter your parliamentary constituency.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE epic_number = ?').get(normalizedEpic);
  if (existing) {
    return res.status(409).json({ error: `EPIC ID ${normalizedEpic} is already registered. Please sign in.` });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const insertResult = db
    .prepare(
      `INSERT INTO users (epic_number, full_name, password_hash, phone, constituency, state, gender, role, is_otp_verified)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'voter', 0)`
    )
    .run(normalizedEpic, trimmedName, passwordHash, trimmedPhone, trimmedConstituency, trimmedState, normalizedGender);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(insertResult.lastInsertRowid));
  const { otpCode, expiresAt } = issueOtpForEpic(normalizedEpic);
  const token = signToken(user);

  return res.status(201).json({
    message: 'Voter registered. Please complete 6-digit OTP verification to unlock the ballot.',
    token,
    user: sanitizeUser(user, getLatestElectionId()),
    simulatedOtp: otpCode,
    otpExpiresAt: expiresAt,
  });
};

exports.login = (req, res) => {
  const { epicNumber, password, requireFreshOtp = true } = req.body || {};
  const normalizedEpic = String(epicNumber || '').trim().toUpperCase();

  if (!EPIC_REGEX.test(normalizedEpic) || typeof password !== 'string' || !password) {
    return res.status(400).json({ error: 'Please provide a valid EPIC Voter ID (e.g., IND1002001) and password.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE epic_number = ?').get(normalizedEpic);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid EPIC Voter ID or password.' });
  }

  // For voters, reset OTP verification on fresh sign-in so the 6-digit OTP step is cleanly demonstrated
  let simulatedOtp = null;
  let otpExpiresAt = null;
  if (user.role === 'voter' && requireFreshOtp) {
    db.prepare('UPDATE users SET is_otp_verified = 0 WHERE id = ?').run(user.id);
    user.is_otp_verified = 0;
    const issued = issueOtpForEpic(normalizedEpic);
    simulatedOtp = issued.otpCode;
    otpExpiresAt = issued.expiresAt;
  }

  const token = signToken(user);
  return res.json({
    message: user.role === 'admin'
      ? 'Election Officer authenticated.'
      : 'Credentials verified. Enter the 6-digit OTP to proceed to the ballot.',
    token,
    user: sanitizeUser(user, getLatestElectionId()),
    simulatedOtp,
    otpExpiresAt,
  });
};

exports.sendOtp = (req, res) => {
  const user = req.user;
  const { otpCode, expiresAt } = issueOtpForEpic(user.epic_number);
  return res.json({
    message: `6-digit verification OTP sent to mobile ending in ****${user.phone.slice(-4)}.`,
    simulatedOtp: otpCode,
    otpExpiresAt: expiresAt,
  });
};

exports.verifyOtp = (req, res) => {
  const { otp } = req.body || {};
  const normalizedOtp = String(otp || '').trim();

  if (!/^\d{6}$/.test(normalizedOtp)) {
    return res.status(400).json({ error: 'OTP must be a 6-digit numeric code.' });
  }

  const record = db
    .prepare(
      `SELECT * FROM otp_verifications
       WHERE epic_number = ? AND verified = 0
       ORDER BY id DESC LIMIT 1`
    )
    .get(req.user.epic_number);

  if (!record) {
    return res.status(400).json({ error: 'No active OTP found. Please request a new OTP.' });
  }
  if (new Date(record.expires_at).getTime() < Date.now()) {
    return res.status(400).json({ error: 'OTP has expired. Please request a new 6-digit OTP.' });
  }
  if (record.otp_code !== normalizedOtp) {
    return res.status(400).json({ error: 'Incorrect 6-digit OTP. Please check the code and try again.' });
  }

  db.prepare('UPDATE otp_verifications SET verified = 1 WHERE id = ?').run(record.id);
  db.prepare('UPDATE users SET is_otp_verified = 1 WHERE id = ?').run(req.user.id);

  const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  return res.json({
    message: 'Voter identity verified via 6-digit OTP.',
    user: sanitizeUser(updatedUser, getLatestElectionId()),
  });
};

exports.getMe = (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  return res.json({
    user: sanitizeUser(user, getLatestElectionId()),
  });
};
