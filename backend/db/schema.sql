-- CivicVote India - Online Voting System Database Schema (SQLite)
-- Designed for strict One-Person-One-Vote + Cryptographic Ballot Secrecy

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  epic_number TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  phone TEXT NOT NULL,
  constituency TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'National',
  gender TEXT NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')) DEFAULT 'Other',
  role TEXT NOT NULL CHECK (role IN ('voter', 'admin')) DEFAULT 'voter',
  is_otp_verified INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS otp_verifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  epic_number TEXT NOT NULL,
  otp_code TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  verified INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS elections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('upcoming', 'active', 'ended')) DEFAULT 'active',
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS parties (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  short_code TEXT NOT NULL UNIQUE,
  color_hex TEXT NOT NULL,
  symbol_name TEXT NOT NULL,
  headquarters TEXT NOT NULL DEFAULT 'New Delhi',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS candidates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  election_id INTEGER NOT NULL,
  party_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  constituency TEXT NOT NULL,
  state TEXT NOT NULL,
  manifesto TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (election_id) REFERENCES elections(id) ON DELETE CASCADE,
  FOREIGN KEY (party_id) REFERENCES parties(id) ON DELETE CASCADE
);

-- Enforces Strict One-Person-One-Vote at the database layer.
-- Intentionally contains NO candidate_id or receipt_hash so voter identity
-- can never be joined to candidate choice.
CREATE TABLE IF NOT EXISTS voter_participations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  election_id INTEGER NOT NULL,
  voted_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (election_id) REFERENCES elections(id) ON DELETE CASCADE,
  UNIQUE (user_id, election_id)
);

-- Anonymous Ballot Box: stores candidate_id and cryptographic receipt_hash
-- with ZERO reference to user_id, preserving complete ballot secrecy.
CREATE TABLE IF NOT EXISTS votes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  election_id INTEGER NOT NULL,
  candidate_id INTEGER NOT NULL,
  receipt_hash TEXT NOT NULL UNIQUE,
  cast_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (election_id) REFERENCES elections(id) ON DELETE CASCADE,
  FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE
);

-- Immutable Audit Log: records election lifecycle changes and anonymized
-- vote timestamps + reference hashes without exposing voter-to-candidate links.
CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  election_id INTEGER,
  event_type TEXT NOT NULL,
  actor_label TEXT NOT NULL,
  reference_hash TEXT,
  summary TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (election_id) REFERENCES elections(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_candidates_election ON candidates(election_id);
CREATE INDEX IF NOT EXISTS idx_votes_election_candidate ON votes(election_id, candidate_id);
CREATE INDEX IF NOT EXISTS idx_votes_receipt_hash ON votes(receipt_hash);
CREATE INDEX IF NOT EXISTS idx_audit_election ON audit_logs(election_id, created_at DESC);
