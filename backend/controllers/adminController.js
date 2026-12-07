const { db, runInTransaction } = require('../db/database');

exports.getAdminOverview = (req, res) => {
  const elections = db.prepare('SELECT * FROM elections ORDER BY id DESC').all();
  const parties = db
    .prepare('SELECT id, name, short_code AS shortCode, color_hex AS colorHex, symbol_name AS symbolName, headquarters FROM parties ORDER BY id ASC')
    .all();

  const recentAuditLogs = db
    .prepare(
      `SELECT id, election_id AS electionId, event_type AS eventType, actor_label AS actorLabel,
              reference_hash AS referenceHash, summary, created_at AS createdAt
       FROM audit_logs
       ORDER BY id DESC
       LIMIT 100`
    )
    .all();

  return res.json({
    elections: elections.map((e) => ({
      id: e.id,
      title: e.title,
      description: e.description,
      status: e.status,
      startsAt: e.starts_at,
      endsAt: e.ends_at,
    })),
    parties,
    auditLogs: recentAuditLogs,
  });
};

exports.updateElectionStatus = (req, res) => {
  const electionId = Number(req.params.id);
  const { status } = req.body || {};

  if (!['upcoming', 'active', 'ended'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status. Allowed values: upcoming, active, ended.' });
  }

  const election = db.prepare('SELECT * FROM elections WHERE id = ?').get(electionId);
  if (!election) {
    return res.status(404).json({ error: 'Election not found.' });
  }

  const nowIso = new Date().toISOString();

  runInTransaction(() => {
    db.prepare('UPDATE elections SET status = ? WHERE id = ?').run(status, electionId);
    const eventType =
      status === 'active'
        ? 'ELECTION_STARTED'
        : status === 'ended'
          ? 'ELECTION_ENDED'
          : 'ELECTION_PAUSED';

    db.prepare(
      `INSERT INTO audit_logs (election_id, event_type, actor_label, reference_hash, summary, created_at)
       VALUES (?, ?, ?, NULL, ?, ?)`
    ).run(
      electionId,
      eventType,
      `${req.user.full_name} (${req.user.epic_number})`,
      `Election status changed from "${election.status}" to "${status}".`,
      nowIso
    );
  });

  const updated = db.prepare('SELECT * FROM elections WHERE id = ?').get(electionId);
  return res.json({
    message: `Election status updated to ${status}.`,
    election: {
      id: updated.id,
      title: updated.title,
      description: updated.description,
      status: updated.status,
      startsAt: updated.starts_at,
      endsAt: updated.ends_at,
    },
  });
};

exports.addCandidateOrParty = (req, res) => {
  const {
    electionId,
    candidateName,
    constituency,
    state,
    manifesto,
    partyId,
    newParty,
  } = req.body || {};

  const parsedElectionId = Number(electionId);
  if (!Number.isInteger(parsedElectionId)) {
    return res.status(400).json({ error: 'Valid electionId is required.' });
  }

  const trimmedCandidate = String(candidateName || '').trim();
  const trimmedConstituency = String(constituency || '').trim();
  const trimmedState = String(state || '').trim();
  const trimmedManifesto = String(manifesto || '').trim();

  if (trimmedCandidate.length < 2 || trimmedConstituency.length < 2 || trimmedState.length < 2) {
    return res.status(400).json({ error: 'Candidate name, constituency, and state are required.' });
  }
  if (trimmedManifesto.length < 10) {
    return res.status(400).json({ error: 'Manifesto summary must be at least 10 characters.' });
  }

  try {
    const created = runInTransaction(() => {
      const election = db.prepare('SELECT id FROM elections WHERE id = ?').get(parsedElectionId);
      if (!election) {
        const err = new Error('Election not found.');
        err.statusCode = 404;
        throw err;
      }

      let resolvedPartyId = partyId ? Number(partyId) : null;

      if (!resolvedPartyId && newParty) {
        const pName = String(newParty.name || '').trim();
        const pCode = String(newParty.shortCode || '').trim().toUpperCase();
        const pColor = /^#[0-9A-Fa-f]{6}$/.test(newParty.colorHex || '') ? newParty.colorHex : '#1E3A8A';
        const pSymbol = String(newParty.symbolName || 'Civic Emblem').trim();

        if (pName.length < 2 || pCode.length < 2) {
          const err = new Error('New party name and short code are required.');
          err.statusCode = 400;
          throw err;
        }

        const existingParty = db
          .prepare('SELECT id FROM parties WHERE short_code = ? OR LOWER(name) = LOWER(?)')
          .get(pCode, pName);

        if (existingParty) {
          resolvedPartyId = existingParty.id;
        } else {
          const pRes = db
            .prepare(
              `INSERT INTO parties (name, short_code, color_hex, symbol_name, headquarters)
               VALUES (?, ?, ?, ?, ?)`
            )
            .run(pName, pCode, pColor, pSymbol, trimmedState);
          resolvedPartyId = Number(pRes.lastInsertRowid);
        }
      }

      if (!resolvedPartyId) {
        const err = new Error('Please select an existing party or provide new party details.');
        err.statusCode = 400;
        throw err;
      }

      const partyRow = db.prepare('SELECT * FROM parties WHERE id = ?').get(resolvedPartyId);
      if (!partyRow) {
        const err = new Error('Selected party does not exist.');
        err.statusCode = 404;
        throw err;
      }

      const cRes = db
        .prepare(
          `INSERT INTO candidates (election_id, party_id, name, constituency, state, manifesto)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
        .run(parsedElectionId, resolvedPartyId, trimmedCandidate, trimmedConstituency, trimmedState, trimmedManifesto);

      const candidateId = Number(cRes.lastInsertRowid);

      db.prepare(
        `INSERT INTO audit_logs (election_id, event_type, actor_label, reference_hash, summary, created_at)
         VALUES (?, 'CANDIDATE_ADDED', ?, NULL, ?, ?)`
      ).run(
        parsedElectionId,
        `${req.user.full_name} (${req.user.epic_number})`,
        `Added candidate ${trimmedCandidate} (${partyRow.short_code}) for ${trimmedConstituency}, ${trimmedState}.`,
        new Date().toISOString()
      );

      return {
        id: candidateId,
        name: trimmedCandidate,
        constituency: trimmedConstituency,
        state: trimmedState,
        manifesto: trimmedManifesto,
        partyId: partyRow.id,
        partyName: partyRow.name,
        partyCode: partyRow.short_code,
        partyColor: partyRow.color_hex,
        partySymbol: partyRow.symbol_name,
      };
    });

    return res.status(201).json({
      message: `Candidate ${created.name} (${created.partyCode}) added to the ballot.`,
      candidate: created,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ error: err.message || 'Failed to add candidate.' });
  }
};
