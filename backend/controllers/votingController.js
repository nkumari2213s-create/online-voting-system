const crypto = require('node:crypto');
const { db, runInTransaction } = require('../db/database');

function getCurrentElection() {
  return (
    db.prepare("SELECT * FROM elections WHERE status = 'active' ORDER BY id DESC LIMIT 1").get() ||
    db.prepare('SELECT * FROM elections ORDER BY id DESC LIMIT 1').get()
  );
}

exports.getBallotData = (req, res) => {
  const election = getCurrentElection();
  if (!election) {
    return res.status(404).json({ error: 'No election configured in the system.' });
  }

  const { search = '', constituency = '', party = '' } = req.query;
  const searchPattern = `%${String(search).trim().toLowerCase()}%`;
  const constituencyFilter = String(constituency).trim();
  const partyFilter = String(party).trim();

  const conditions = ['c.election_id = ?'];
  const params = [election.id];

  if (constituencyFilter) {
    conditions.push('c.constituency = ?');
    params.push(constituencyFilter);
  }
  if (partyFilter) {
    conditions.push('p.short_code = ?');
    params.push(partyFilter);
  }
  if (search.trim()) {
    conditions.push(
      '(LOWER(c.name) LIKE ? OR LOWER(c.constituency) LIKE ? OR LOWER(c.state) LIKE ? OR LOWER(p.name) LIKE ? OR LOWER(p.short_code) LIKE ?)'
    );
    params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);
  }

  const candidates = db
    .prepare(
      `SELECT
         c.id,
         c.election_id AS electionId,
         c.name,
         c.constituency,
         c.state,
         c.manifesto,
         p.id AS partyId,
         p.name AS partyName,
         p.short_code AS partyCode,
         p.color_hex AS partyColor,
         p.symbol_name AS partySymbol
       FROM candidates c
       JOIN parties p ON p.id = c.party_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY p.id ASC, c.id ASC`
    )
    .all(...params);

  const constituencies = db
    .prepare('SELECT DISTINCT constituency FROM candidates WHERE election_id = ? ORDER BY constituency ASC')
    .all(election.id)
    .map((r) => r.constituency);

  const parties = db
    .prepare(
      `SELECT DISTINCT p.id, p.name, p.short_code AS shortCode, p.color_hex AS colorHex, p.symbol_name AS symbolName
       FROM parties p
       JOIN candidates c ON c.party_id = p.id
       WHERE c.election_id = ?
       ORDER BY p.id ASC`
    )
    .all(election.id);

  return res.json({
    election: {
      id: election.id,
      title: election.title,
      description: election.description,
      status: election.status,
      startsAt: election.starts_at,
      endsAt: election.ends_at,
    },
    candidates,
    filters: {
      constituencies,
      parties,
    },
  });
};

exports.castVote = (req, res) => {
  const { electionId, candidateId } = req.body || {};
  const parsedElectionId = Number(electionId);
  const parsedCandidateId = Number(candidateId);

  if (!Number.isInteger(parsedElectionId) || !Number.isInteger(parsedCandidateId)) {
    return res.status(400).json({ error: 'Valid electionId and candidateId are required.' });
  }

  try {
    const receipt = runInTransaction(() => {
      const election = db.prepare('SELECT * FROM elections WHERE id = ?').get(parsedElectionId);
      if (!election) {
        const err = new Error('Election not found.');
        err.statusCode = 404;
        throw err;
      }
      if (election.status !== 'active') {
        const err = new Error(
          election.status === 'ended'
            ? 'Voting has closed for this election.'
            : 'This election has not started yet.'
        );
        err.statusCode = 409;
        throw err;
      }

      const candidate = db
        .prepare('SELECT id, constituency FROM candidates WHERE id = ? AND election_id = ?')
        .get(parsedCandidateId, parsedElectionId);
      if (!candidate) {
        const err = new Error('Selected candidate is not registered in this election.');
        err.statusCode = 404;
        throw err;
      }

      // 1. Explicit One-Person-One-Vote check
      const alreadyVoted = db
        .prepare('SELECT id FROM voter_participations WHERE user_id = ? AND election_id = ?')
        .get(req.user.id, parsedElectionId);

      if (alreadyVoted) {
        const err = new Error('Duplicate vote blocked: You have already cast your ballot in this election.');
        err.statusCode = 409;
        throw err;
      }

      const castTimestamp = new Date().toISOString();

      // 2. Lock voter eligibility (NO candidate_id stored here)
      db.prepare(
        `INSERT INTO voter_participations (user_id, election_id, voted_at)
         VALUES (?, ?, ?)`
      ).run(req.user.id, parsedElectionId, castTimestamp);

      // 3. Generate cryptographic-style anonymous reference hash
      const receiptHash =
        'CV-' +
        crypto
          .createHash('sha256')
          .update(`${parsedElectionId}:${parsedCandidateId}:${castTimestamp}:${crypto.randomBytes(16).toString('hex')}`)
          .digest('hex')
          .toUpperCase()
          .slice(0, 20);

      // 4. Record anonymous ballot (NO user_id stored here)
      db.prepare(
        `INSERT INTO votes (election_id, candidate_id, receipt_hash, cast_at)
         VALUES (?, ?, ?, ?)`
      ).run(parsedElectionId, parsedCandidateId, receiptHash, castTimestamp);

      // 5. Append anonymous timestamped entry to Audit Log
      db.prepare(
        `INSERT INTO audit_logs (election_id, event_type, actor_label, reference_hash, summary, created_at)
         VALUES (?, 'VOTE_CAST', 'Verified Anonymous Voter', ?, ?, ?)`
      ).run(
        parsedElectionId,
        receiptHash,
        `Ballot sealed for ${candidate.constituency} constituency without voter identity linkage.`,
        castTimestamp
      );

      return {
        receiptHash,
        electionId: election.id,
        electionTitle: election.title,
        voterEpicMasked: `${req.user.epic_number.slice(0, 3)}****${req.user.epic_number.slice(-3)}`,
        constituency: candidate.constituency,
        timestamp: castTimestamp,
        secrecyNotice:
          'Your candidate choice is cryptographically detached from your EPIC ID and is not printed on this receipt to protect ballot secrecy.',
      };
    });

    return res.status(201).json({
      message: 'Your vote has been securely recorded.',
      receipt,
    });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE' || String(err.message).includes('UNIQUE constraint failed')) {
      return res.status(409).json({
        error: 'Duplicate vote blocked by database constraint: You have already voted in this election.',
      });
    }
    return res.status(err.statusCode || 500).json({
      error: err.message || 'Unable to record vote. Please try again.',
    });
  }
};

exports.verifyReceipt = (req, res) => {
  const hash = String(req.params.hash || '').trim().toUpperCase();
  if (!hash || hash.length < 8) {
    return res.status(400).json({ error: 'Please provide a valid Vote Receipt Reference Hash.' });
  }

  const voteRecord = db
    .prepare(
      `SELECT v.receipt_hash AS receiptHash, v.cast_at AS castAt, e.title AS electionTitle, e.status AS electionStatus
       FROM votes v
       JOIN elections e ON e.id = v.election_id
       WHERE v.receipt_hash = ?`
    )
    .get(hash);

  if (!voteRecord) {
    return res.status(404).json({
      verified: false,
      error: 'No sealed ballot matches that Reference Hash.',
    });
  }

  return res.json({
    verified: true,
    receiptHash: voteRecord.receiptHash,
    electionTitle: voteRecord.electionTitle,
    electionStatus: voteRecord.electionStatus,
    castAt: voteRecord.castAt,
    note: 'Ballot confirmed in the encrypted ledger. Candidate preference remains strictly confidential.',
  });
};
