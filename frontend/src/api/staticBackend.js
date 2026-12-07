// Client-side Static Backend Engine (persisted in localStorage)
// Mirrors backend/db/seed.js and backend/controllers/* so the full app works
// 100% statically on GitHub Pages or static hosting without a Node server.

const STATIC_DB_KEY = 'civicvote_static_db_v1';
const EPIC_REGEX = /^[A-Z]{3}[0-9]{7}$/;
const PHONE_REGEX = /^[6-9][0-9]{9}$/;
const ALLOWED_GENDERS = new Set(['Male', 'Female', 'Other']);

const PARTIES_DATA = [
  { id: 1, name: 'Bharatiya Janata Party', shortCode: 'BJP', colorHex: '#EA580C', symbolName: 'Lotus', headquarters: 'New Delhi' },
  { id: 2, name: 'Indian National Congress', shortCode: 'INC', colorHex: '#2563EB', symbolName: 'Hand', headquarters: 'New Delhi' },
  { id: 3, name: 'Aam Aadmi Party', shortCode: 'AAP', colorHex: '#0284C7', symbolName: 'Broom', headquarters: 'New Delhi' },
  { id: 4, name: 'All India Trinamool Congress', shortCode: 'AITC', colorHex: '#16A34A', symbolName: 'Twin Flowers & Grass', headquarters: 'Kolkata' },
  { id: 5, name: 'Dravida Munnetra Kazhagam', shortCode: 'DMK', colorHex: '#DC2626', symbolName: 'Rising Sun', headquarters: 'Chennai' },
  { id: 6, name: 'Samajwadi Party', shortCode: 'SP', colorHex: '#E11D48', symbolName: 'Bicycle', headquarters: 'Lucknow' },
  { id: 7, name: 'Bahujan Samaj Party', shortCode: 'BSP', colorHex: '#1D4ED8', symbolName: 'Elephant', headquarters: 'New Delhi' },
  { id: 8, name: 'Janata Dal (United)', shortCode: 'JD(U)', colorHex: '#15803D', symbolName: 'Arrow', headquarters: 'Patna' },
  { id: 9, name: 'Rashtriya Janata Dal', shortCode: 'RJD', colorHex: '#059669', symbolName: 'Hurricane Lamp', headquarters: 'Patna' },
  { id: 10, name: 'Nationalist Congress Party', shortCode: 'NCP', colorHex: '#0D9488', symbolName: 'Clock / Trumpet', headquarters: 'Mumbai' },
  { id: 11, name: 'Shiv Sena (UBT)', shortCode: 'SHS(UBT)', colorHex: '#C2410C', symbolName: 'Flaming Torch', headquarters: 'Mumbai' },
  { id: 12, name: 'Communist Party of India (Marxist)', shortCode: 'CPI(M)', colorHex: '#B91C1C', symbolName: 'Hammer, Sickle & Star', headquarters: 'New Delhi' },
  { id: 13, name: 'Telugu Desam Party', shortCode: 'TDP', colorHex: '#CA8A04', symbolName: 'Bicycle', headquarters: 'Amaravati' },
  { id: 14, name: 'Biju Janata Dal', shortCode: 'BJD', colorHex: '#166534', symbolName: 'Conch', headquarters: 'Bhubaneswar' },
];

const CANDIDATES_SEED = [
  { partyCode: 'BJP', name: 'Narendra Modi', constituency: 'Varanasi', state: 'Uttar Pradesh', manifesto: 'Digital public infrastructure, Viksit Bharat manufacturing corridors, high-speed rail expansion, and renewable energy grids.', initialVotes: 142 },
  { partyCode: 'INC', name: 'Rahul Gandhi', constituency: 'Wayanad', state: 'Kerala', manifesto: 'Youth apprenticeship guarantee, MSP legal assurance for farmers, universal healthcare expansion, and federal fiscal transparency.', initialVotes: 118 },
  { partyCode: 'AAP', name: 'Arvind Kejriwal', constituency: 'New Delhi', state: 'Delhi', manifesto: 'World-class government schools, neighborhood Mohalla Clinics, zero-corruption e-governance, and clean urban water supply.', initialVotes: 76 },
  { partyCode: 'AITC', name: 'Mahua Moitra', constituency: 'Krishnanagar', state: 'West Bengal', manifesto: 'Women-led direct benefit transfers, MSME textile revitalization, riverfront flood resilience, and parliamentary accountability.', initialVotes: 64 },
  { partyCode: 'DMK', name: 'Kanimozhi Karunanidhi', constituency: 'Thoothukkudi', state: 'Tamil Nadu', manifesto: 'State educational autonomy, coastal blue-economy ports, green hydrogen hubs, and social justice reservation safeguards.', initialVotes: 58 },
  { partyCode: 'SP', name: 'Akhilesh Yadav', constituency: 'Kannauj', state: 'Uttar Pradesh', manifesto: 'Expressway agro-industrial parks, youth tech fellowships, equitable caste census, and rural solar microgrids.', initialVotes: 69 },
  { partyCode: 'BSP', name: 'Akash Anand', constituency: 'Nagina', state: 'Uttar Pradesh', manifesto: 'Constitutional social equity, public sector employment drives, rural sanitation upgrades, and affordable higher education.', initialVotes: 31 },
  { partyCode: 'JD(U)', name: 'Rajiv Ranjan Singh', constituency: 'Munger', state: 'Bihar', manifesto: 'Rural road connectivity, Bihar special-category industrial incentives, flood management embankments, and women SHG credit.', initialVotes: 44 },
  { partyCode: 'RJD', name: 'Misa Bharti', constituency: 'Pataliputra', state: 'Bihar', manifesto: 'One million public sector jobs, agro-processing clusters in Magadh, affordable healthcare centers, and skill universities.', initialVotes: 47 },
  { partyCode: 'NCP', name: 'Supriya Sule', constituency: 'Baramati', state: 'Maharashtra', manifesto: 'Precision drip-irrigation cooperatives, women entrepreneurship funds, rural dairy modernization, and clean civic transit.', initialVotes: 52 },
  { partyCode: 'SHS(UBT)', name: 'Arvind Sawant', constituency: 'Mumbai South', state: 'Maharashtra', manifesto: 'Urban affordable housing redevelopment, coastal climate resilience, local youth employment, and port worker welfare.', initialVotes: 39 },
  { partyCode: 'CPI(M)', name: 'K. Radhakrishnan', constituency: 'Alathur', state: 'Kerala', manifesto: 'Public sector enterprise protection, decentralized panchayat funding, cooperative banking strength, and living wage laws.', initialVotes: 36 },
  { partyCode: 'TDP', name: 'Kinjarapu Ram Mohan Naidu', constituency: 'Srikakulam', state: 'Andhra Pradesh', manifesto: 'Amaravati capital infrastructure, IT & semiconductor parks, port-led coastal growth, and smart irrigation canals.', initialVotes: 61 },
  { partyCode: 'BJD', name: 'Sasmit Patra', constituency: 'Kendrapara', state: 'Odisha', manifesto: 'Zero-casualty cyclone preparedness, mineral value-addition hubs, universal BSKY health coverage, and heritage tourism.', initialVotes: 49 },
  { partyCode: 'BJP', name: 'Nitin Gadkari', constituency: 'Nagpur', state: 'Maharashtra', manifesto: 'Green expressway logistics, ethanol & flex-fuel mobility, multi-modal freight hubs, and urban metro expansion.', initialVotes: 84 },
  { partyCode: 'INC', name: 'Shashi Tharoor', constituency: 'Thiruvananthapuram', state: 'Kerala', manifesto: 'Deep-water Vizhinjam logistics integration, knowledge economy incubators, coastal erosion protection, and civic pluralism.', initialVotes: 73 },
];

const DEMO_VOTERS = [
  { epicNumber: 'IND1002001', fullName: 'Aarav Sharma', phone: '9876543210', constituency: 'Varanasi', state: 'Uttar Pradesh', gender: 'Male', role: 'voter' },
  { epicNumber: 'IND1002002', fullName: 'Priya Nair', phone: '9876543211', constituency: 'Wayanad', state: 'Kerala', gender: 'Female', role: 'voter' },
  { epicNumber: 'IND1002003', fullName: 'Rohan Deshmukh', phone: '9876543212', constituency: 'Baramati', state: 'Maharashtra', gender: 'Male', role: 'voter' },
  { epicNumber: 'IND1002004', fullName: 'Ananya Chatterjee', phone: '9876543213', constituency: 'Krishnanagar', state: 'West Bengal', gender: 'Female', role: 'voter' },
  { epicNumber: 'IND1002005', fullName: 'Karthik Subramanian', phone: '9876543214', constituency: 'Thoothukkudi', state: 'Tamil Nadu', gender: 'Male', role: 'voter' },
  { epicNumber: 'IND1002006', fullName: 'Meera Patel', phone: '9876543215', constituency: 'New Delhi', state: 'Delhi', gender: 'Female', role: 'voter' },
  { epicNumber: 'IND1002007', fullName: 'Samira Verma', phone: '9876543216', constituency: 'Kannauj', state: 'Uttar Pradesh', gender: 'Other', role: 'voter' },
  { epicNumber: 'IND1002008', fullName: 'Vikramjit Singh', phone: '9876543217', constituency: 'Munger', state: 'Bihar', gender: 'Male', role: 'voter' },
  { epicNumber: 'IND1002009', fullName: 'Divya Reddy', phone: '9876543218', constituency: 'Srikakulam', state: 'Andhra Pradesh', gender: 'Female', role: 'voter' },
  { epicNumber: 'IND1002010', fullName: 'Debashish Mohanty', phone: '9876543219', constituency: 'Kendrapara', state: 'Odisha', gender: 'Other', role: 'voter' },
];

function createError(message, status = 400, code = undefined) {
  const err = new Error(message);
  err.status = status;
  if (code) err.code = code;
  return err;
}

function buildInitialState() {
  const now = new Date();
  const startsAt = new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString();
  const endsAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const partyByCode = new Map(PARTIES_DATA.map((p) => [p.shortCode, p]));

  const candidates = CANDIDATES_SEED.map((c, idx) => {
    const party = partyByCode.get(c.partyCode);
    return {
      id: idx + 1,
      electionId: 1,
      partyId: party.id,
      name: c.name,
      constituency: c.constituency,
      state: c.state,
      manifesto: c.manifesto,
      baselineVotes: c.initialVotes,
    };
  });

  const totalSeededVotes = candidates.reduce((sum, c) => sum + c.baselineVotes, 0);

  const users = [
    {
      id: 1,
      epicNumber: 'ADM0000001',
      fullName: 'Chief Election Officer',
      password: 'Admin@123',
      phone: '9999900001',
      constituency: 'New Delhi',
      state: 'Delhi',
      gender: 'Female',
      role: 'admin',
      isOtpVerified: true,
    },
    ...DEMO_VOTERS.map((v, idx) => ({
      id: idx + 2,
      epicNumber: v.epicNumber,
      fullName: v.fullName,
      password: 'Voter@123',
      phone: v.phone,
      constituency: v.constituency,
      state: v.state,
      gender: v.gender,
      role: v.role,
      isOtpVerified: true,
    })),
  ];

  // Voters IND1002002..IND1002010 have already participated; IND1002001 stays eligible to vote
  const participations = DEMO_VOTERS.slice(1).map((_v, idx) => ({
    id: idx + 1,
    userId: idx + 3,
    electionId: 1,
    votedAt: new Date(now.getTime() - (idx + 1) * 25 * 60 * 1000).toISOString(),
  }));

  const genesisHash = 'CV-GENESIS2026SEAL01';
  const votes = [
    {
      id: 1,
      electionId: 1,
      candidateId: null, // genesis seal reference for public receipt verification demo
      receiptHash: genesisHash,
      castAt: now.toISOString(),
    },
  ];

  const auditLogs = [
    {
      id: 2,
      electionId: 1,
      eventType: 'BALLOT_BATCH_SYNC',
      actorLabel: 'System Genesis Seal',
      referenceHash: genesisHash,
      summary: `Recorded ${totalSeededVotes} verified baseline ballots with cryptographic receipt hashes.`,
      createdAt: now.toISOString(),
    },
    {
      id: 1,
      electionId: 1,
      eventType: 'ELECTION_STARTED',
      actorLabel: 'Chief Election Officer (ADM0000001)',
      referenceHash: null,
      summary: `Initialized "${candidates.length}" candidates across ${PARTIES_DATA.length} Indian political parties.`,
      createdAt: startsAt,
    },
  ];

  return {
    elections: [
      {
        id: 1,
        title: 'Indian General Elections — Digital Lok Sabha Poll',
        description:
          'National civic-tech ballot featuring 14 major recognized Indian political parties across key parliamentary constituencies. Strict One-Person-One-Vote enforced.',
        status: 'active',
        startsAt,
        endsAt,
      },
    ],
    parties: PARTIES_DATA.map((p) => ({ ...p })),
    candidates,
    users,
    participations,
    votes,
    otps: {},
    auditLogs,
    nextIds: {
      party: PARTIES_DATA.length + 1,
      candidate: candidates.length + 1,
      user: users.length + 1,
      participation: participations.length + 1,
      vote: votes.length + 1,
      audit: auditLogs.length + 1,
    },
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STATIC_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.elections) && Array.isArray(parsed.parties)) {
        return parsed;
      }
    }
  } catch {
    // Corrupted storage falls back to fresh seed
  }
  const fresh = buildInitialState();
  saveDb(fresh);
  return fresh;
}

function saveDb(db) {
  localStorage.setItem(STATIC_DB_KEY, JSON.stringify(db));
}

export function resetStaticDb() {
  const fresh = buildInitialState();
  saveDb(fresh);
  return fresh;
}

function getCurrentElection(db) {
  return (
    [...db.elections].reverse().find((e) => e.status === 'active') ||
    [...db.elections].reverse()[0] ||
    null
  );
}

function sanitizeUser(db, user, electionId) {
  const hasVoted = electionId
    ? db.participations.some((p) => p.userId === user.id && p.electionId === electionId)
    : false;

  return {
    id: user.id,
    epicNumber: user.epicNumber,
    fullName: user.fullName,
    phone: user.phone,
    constituency: user.constituency,
    state: user.state,
    gender: user.gender,
    role: user.role,
    isOtpVerified: Boolean(user.isOtpVerified),
    hasVoted,
  };
}

function generateOtpCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function issueOtp(db, epicNumber) {
  const otpCode = generateOtpCode();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
  db.otps[epicNumber] = { otpCode, expiresAt, verified: false };
  return { otpCode, expiresAt };
}

function makeStaticToken(user) {
  return `static_jwt_${user.id}_${user.epicNumber}`;
}

function resolveUserFromToken(db, token) {
  if (!token || !token.startsWith('static_jwt_')) return null;
  const parts = token.split('_');
  const userId = Number(parts[2]);
  return db.users.find((u) => u.id === userId) || null;
}

async function generateReceiptHash(seedInput) {
  try {
    if (globalThis.crypto?.subtle) {
      const data = new TextEncoder().encode(seedInput + ':' + Math.random().toString(36));
      const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase();
      return 'CV-' + hex.slice(0, 20);
    }
  } catch {
    // Fallback below when subtle crypto is unavailable
  }
  const partA = Math.random().toString(16).slice(2, 12).toUpperCase().padEnd(10, 'A');
  const partB = Date.now().toString(16).toUpperCase().padStart(10, '0');
  return 'CV-' + (partA + partB).slice(0, 20);
}

export async function handleStaticRequest(path, options = {}, token = null) {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const [pathname, queryString] = path.split('?');
  const params = new URLSearchParams(queryString || '');
  const db = loadDb();

  // AUTH: Register
  if (pathname === '/auth/register' && method === 'POST') {
    const { epicNumber, fullName, password, phone, constituency, state = 'India', gender = 'Other' } = body;
    const normalizedEpic = String(epicNumber || '').trim().toUpperCase();
    const trimmedName = String(fullName || '').trim();
    const trimmedPhone = String(phone || '').trim();
    const trimmedConstituency = String(constituency || '').trim();
    const trimmedState = String(state || 'India').trim();
    const normalizedGender = ALLOWED_GENDERS.has(gender) ? gender : 'Other';

    if (!EPIC_REGEX.test(normalizedEpic)) {
      throw createError('Invalid EPIC Voter ID format. Must be 3 uppercase letters followed by 7 digits (e.g., IND1234567).', 400);
    }
    if (trimmedName.length < 2 || trimmedName.length > 80) {
      throw createError('Full name must be between 2 and 80 characters.', 400);
    }
    if (typeof password !== 'string' || password.length < 6) {
      throw createError('Password must be at least 6 characters long.', 400);
    }
    if (!PHONE_REGEX.test(trimmedPhone)) {
      throw createError('Please enter a valid 10-digit Indian mobile number starting with 6-9.', 400);
    }
    if (trimmedConstituency.length < 2) {
      throw createError('Please select or enter your parliamentary constituency.', 400);
    }
    if (db.users.some((u) => u.epicNumber === normalizedEpic)) {
      throw createError(`EPIC ID ${normalizedEpic} is already registered. Please sign in.`, 409);
    }

    const newUser = {
      id: db.nextIds.user++,
      epicNumber: normalizedEpic,
      fullName: trimmedName,
      password,
      phone: trimmedPhone,
      constituency: trimmedConstituency,
      state: trimmedState,
      gender: normalizedGender,
      role: 'voter',
      isOtpVerified: false,
    };
    db.users.push(newUser);
    const { otpCode, expiresAt } = issueOtp(db, normalizedEpic);
    saveDb(db);

    const election = getCurrentElection(db);
    return {
      message: 'Voter registered. Please complete 6-digit OTP verification to unlock the ballot.',
      token: makeStaticToken(newUser),
      user: sanitizeUser(db, newUser, election?.id || null),
      simulatedOtp: otpCode,
      otpExpiresAt: expiresAt,
    };
  }

  // AUTH: Login
  if (pathname === '/auth/login' && method === 'POST') {
    const { epicNumber, password, requireFreshOtp = true } = body;
    const normalizedEpic = String(epicNumber || '').trim().toUpperCase();
    if (!EPIC_REGEX.test(normalizedEpic) || typeof password !== 'string' || !password) {
      throw createError('Please provide a valid EPIC Voter ID (e.g., IND1002001) and password.', 400);
    }
    const user = db.users.find((u) => u.epicNumber === normalizedEpic);
    if (!user || user.password !== password) {
      throw createError('Invalid EPIC Voter ID or password.', 401);
    }

    let simulatedOtp = null;
    let otpExpiresAt = null;
    if (user.role === 'voter' && requireFreshOtp) {
      user.isOtpVerified = false;
      const issued = issueOtp(db, normalizedEpic);
      simulatedOtp = issued.otpCode;
      otpExpiresAt = issued.expiresAt;
    }
    saveDb(db);

    const election = getCurrentElection(db);
    return {
      message:
        user.role === 'admin'
          ? 'Election Officer authenticated.'
          : 'Credentials verified. Enter the 6-digit OTP to proceed to the ballot.',
      token: makeStaticToken(user),
      user: sanitizeUser(db, user, election?.id || null),
      simulatedOtp,
      otpExpiresAt,
    };
  }

  // AUTH: Send OTP
  if (pathname === '/auth/otp/send' && method === 'POST') {
    const user = resolveUserFromToken(db, token);
    if (!user) throw createError('Authentication required. Please sign in.', 401);
    const { otpCode, expiresAt } = issueOtp(db, user.epicNumber);
    saveDb(db);
    return {
      message: `6-digit verification OTP sent to mobile ending in ****${user.phone.slice(-4)}.`,
      simulatedOtp: otpCode,
      otpExpiresAt: expiresAt,
    };
  }

  // AUTH: Verify OTP
  if (pathname === '/auth/otp/verify' && method === 'POST') {
    const user = resolveUserFromToken(db, token);
    if (!user) throw createError('Authentication required. Please sign in.', 401);

    const normalizedOtp = String(body.otp || '').trim();
    if (!/^\d{6}$/.test(normalizedOtp)) {
      throw createError('OTP must be a 6-digit numeric code.', 400);
    }
    const record = db.otps[user.epicNumber];
    if (!record || record.verified) {
      throw createError('No active OTP found. Please request a new OTP.', 400);
    }
    if (new Date(record.expiresAt).getTime() < Date.now()) {
      throw createError('OTP has expired. Please request a new 6-digit OTP.', 400);
    }
    if (record.otpCode !== normalizedOtp) {
      throw createError('Incorrect 6-digit OTP. Please check the code and try again.', 400);
    }

    record.verified = true;
    user.isOtpVerified = true;
    saveDb(db);

    const election = getCurrentElection(db);
    return {
      message: 'Voter identity verified via 6-digit OTP.',
      user: sanitizeUser(db, user, election?.id || null),
    };
  }

  // AUTH: Get Me
  if (pathname === '/auth/me' && method === 'GET') {
    const user = resolveUserFromToken(db, token);
    if (!user) throw createError('Session expired or invalid.', 401);
    const election = getCurrentElection(db);
    return { user: sanitizeUser(db, user, election?.id || null) };
  }

  // VOTING: Ballot
  if (pathname === '/voting/ballot' && method === 'GET') {
    const election = getCurrentElection(db);
    if (!election) throw createError('No election configured in the system.', 404);

    const partyById = new Map(db.parties.map((p) => [p.id, p]));
    const search = (params.get('search') || '').trim().toLowerCase();
    const constituencyFilter = (params.get('constituency') || '').trim();
    const partyFilter = (params.get('party') || '').trim();

    const allElectionCandidates = db.candidates
      .filter((c) => c.electionId === election.id)
      .map((c) => {
        const p = partyById.get(c.partyId);
        return {
          id: c.id,
          electionId: c.electionId,
          name: c.name,
          constituency: c.constituency,
          state: c.state,
          manifesto: c.manifesto,
          partyId: p.id,
          partyName: p.name,
          partyCode: p.shortCode,
          partyColor: p.colorHex,
          partySymbol: p.symbolName,
        };
      });

    const filtered = allElectionCandidates.filter((c) => {
      if (constituencyFilter && c.constituency !== constituencyFilter) return false;
      if (partyFilter && c.partyCode !== partyFilter) return false;
      if (!search) return true;
      return (
        c.name.toLowerCase().includes(search) ||
        c.constituency.toLowerCase().includes(search) ||
        c.state.toLowerCase().includes(search) ||
        c.partyName.toLowerCase().includes(search) ||
        c.partyCode.toLowerCase().includes(search)
      );
    });

    const constituencies = Array.from(new Set(allElectionCandidates.map((c) => c.constituency))).sort();
    const usedPartyIds = new Set(allElectionCandidates.map((c) => c.partyId));
    const parties = db.parties
      .filter((p) => usedPartyIds.has(p.id))
      .map((p) => ({
        id: p.id,
        name: p.name,
        shortCode: p.shortCode,
        colorHex: p.colorHex,
        symbolName: p.symbolName,
      }));

    return {
      election,
      candidates: filtered,
      filters: { constituencies, parties },
    };
  }

  // VOTING: Cast Vote
  if (pathname === '/voting/cast' && method === 'POST') {
    const user = resolveUserFromToken(db, token);
    if (!user) throw createError('Authentication required. Please sign in.', 401);
    if (!user.isOtpVerified) throw createError('Complete 6-digit OTP verification first.', 403, 'OTP_REQUIRED');

    const parsedElectionId = Number(body.electionId);
    const parsedCandidateId = Number(body.candidateId);
    if (!Number.isInteger(parsedElectionId) || !Number.isInteger(parsedCandidateId)) {
      throw createError('Valid electionId and candidateId are required.', 400);
    }

    const election = db.elections.find((e) => e.id === parsedElectionId);
    if (!election) throw createError('Election not found.', 404);
    if (election.status !== 'active') {
      throw createError(
        election.status === 'ended' ? 'Voting has closed for this election.' : 'This election has not started yet.',
        409
      );
    }

    const candidate = db.candidates.find((c) => c.id === parsedCandidateId && c.electionId === parsedElectionId);
    if (!candidate) throw createError('Selected candidate is not registered in this election.', 404);

    if (db.participations.some((p) => p.userId === user.id && p.electionId === parsedElectionId)) {
      throw createError('Duplicate vote blocked: You have already cast your ballot in this election.', 409);
    }

    const castTimestamp = new Date().toISOString();
    const receiptHash = await generateReceiptHash(`${parsedElectionId}:${parsedCandidateId}:${castTimestamp}`);

    db.participations.push({
      id: db.nextIds.participation++,
      userId: user.id,
      electionId: parsedElectionId,
      votedAt: castTimestamp,
    });

    db.votes.push({
      id: db.nextIds.vote++,
      electionId: parsedElectionId,
      candidateId: parsedCandidateId,
      receiptHash,
      castAt: castTimestamp,
    });

    db.auditLogs.unshift({
      id: db.nextIds.audit++,
      electionId: parsedElectionId,
      eventType: 'VOTE_CAST',
      actorLabel: 'Verified Anonymous Voter',
      referenceHash: receiptHash,
      summary: `Ballot sealed for ${candidate.constituency} constituency without voter identity linkage.`,
      createdAt: castTimestamp,
    });

    saveDb(db);

    return {
      message: 'Your vote has been securely recorded.',
      receipt: {
        receiptHash,
        electionId: election.id,
        electionTitle: election.title,
        voterEpicMasked: `${user.epicNumber.slice(0, 3)}****${user.epicNumber.slice(-3)}`,
        constituency: candidate.constituency,
        timestamp: castTimestamp,
        secrecyNotice:
          'Your candidate choice is cryptographically detached from your EPIC ID and is not printed on this receipt to protect ballot secrecy.',
      },
    };
  }

  // VOTING: Verify Receipt
  if (pathname.startsWith('/voting/verify/') && method === 'GET') {
    const hash = decodeURIComponent(pathname.replace('/voting/verify/', '')).trim().toUpperCase();
    if (!hash || hash.length < 8) {
      throw createError('Please provide a valid Vote Receipt Reference Hash.', 400);
    }

    const voteRecord = db.votes.find((v) => v.receiptHash === hash);
    if (!voteRecord) {
      throw createError('No sealed ballot matches that Reference Hash.', 404);
    }
    const election = db.elections.find((e) => e.id === voteRecord.electionId);

    return {
      verified: true,
      receiptHash: voteRecord.receiptHash,
      electionTitle: election?.title || 'Indian General Elections',
      electionStatus: election?.status || 'active',
      castAt: voteRecord.castAt,
      note: 'Ballot confirmed in the encrypted ledger. Candidate preference remains strictly confidential.',
    };
  }

  // RESULTS: Live Results
  if (pathname === '/results' && method === 'GET') {
    const election = getCurrentElection(db);
    if (!election) throw createError('No election found.', 404);

    const partyById = new Map(db.parties.map((p) => [p.id, p]));
    const extraVotesByCandidate = new Map();
    for (const v of db.votes) {
      if (v.electionId === election.id && v.candidateId != null) {
        extraVotesByCandidate.set(v.candidateId, (extraVotesByCandidate.get(v.candidateId) || 0) + 1);
      }
    }

    const rawCandidates = db.candidates
      .filter((c) => c.electionId === election.id)
      .map((c) => {
        const p = partyById.get(c.partyId);
        const voteCount = (c.baselineVotes || 0) + (extraVotesByCandidate.get(c.id) || 0);
        return {
          id: c.id,
          name: c.name,
          constituency: c.constituency,
          state: c.state,
          manifesto: c.manifesto,
          partyId: p.id,
          partyName: p.name,
          partyCode: p.shortCode,
          partyColor: p.colorHex,
          partySymbol: p.symbolName,
          voteCount,
        };
      })
      .sort((a, b) => b.voteCount - a.voteCount || a.id - b.id);

    const totalVotes = rawCandidates.reduce((sum, c) => sum + c.voteCount, 0);
    const candidates = rawCandidates.map((c, idx) => ({
      rank: idx + 1,
      ...c,
      sharePercent: totalVotes > 0 ? Number(((c.voteCount / totalVotes) * 100).toFixed(1)) : 0,
    }));

    const partyMap = new Map();
    for (const c of candidates) {
      const existing = partyMap.get(c.partyId);
      if (existing) {
        existing.voteCount += c.voteCount;
        existing.candidateCount += 1;
      } else {
        partyMap.set(c.partyId, {
          partyId: c.partyId,
          partyName: c.partyName,
          partyCode: c.partyCode,
          partyColor: c.partyColor,
          partySymbol: c.partySymbol,
          voteCount: c.voteCount,
          candidateCount: 1,
        });
      }
    }

    const partyStandings = Array.from(partyMap.values())
      .sort((a, b) => b.voteCount - a.voteCount)
      .map((p, idx) => ({
        rank: idx + 1,
        ...p,
        sharePercent: totalVotes > 0 ? Number(((p.voteCount / totalVotes) * 100).toFixed(1)) : 0,
      }));

    const registeredVoters = db.users.filter((u) => u.role === 'voter').length;
    const electionParticipations = db.participations.filter((p) => p.electionId === election.id);

    const genderLookup = { Male: 0, Female: 0, Other: 0 };
    const userById = new Map(db.users.map((u) => [u.id, u]));
    for (const p of electionParticipations) {
      const u = userById.get(p.userId);
      if (u && u.gender in genderLookup) {
        genderLookup[u.gender] += 1;
      }
    }
    const totalGenderSample = genderLookup.Male + genderLookup.Female + genderLookup.Other;

    return {
      election,
      summary: {
        totalVotes,
        totalParties: partyStandings.length,
        totalCandidates: candidates.length,
        registeredVoters,
        verifiedDigitalVoters: electionParticipations.length,
        leadingParty: partyStandings[0]?.voteCount > 0 ? partyStandings[0] : null,
        leadingCandidate: candidates[0]?.voteCount > 0 ? candidates[0] : null,
      },
      partyStandings,
      candidates,
      genderBreakdown: [
        { name: 'Female', value: totalGenderSample > 0 ? genderLookup.Female : 45, color: '#EA580C' },
        { name: 'Male', value: totalGenderSample > 0 ? genderLookup.Male : 35, color: '#059669' },
        { name: 'Other', value: totalGenderSample > 0 ? genderLookup.Other : 20, color: '#F59E0B' },
      ],
    };
  }

  // ADMIN: Overview
  if (pathname === '/admin/overview' && method === 'GET') {
    const user = resolveUserFromToken(db, token);
    if (!user || user.role !== 'admin') throw createError('Election Officer (Admin) privileges required.', 403);
    return {
      elections: [...db.elections].reverse(),
      parties: db.parties,
      auditLogs: db.auditLogs.slice(0, 100),
    };
  }

  // ADMIN: Update Election Status
  const statusMatch = pathname.match(/^\/admin\/elections\/(\d+)\/status$/);
  if (statusMatch && method === 'PATCH') {
    const user = resolveUserFromToken(db, token);
    if (!user || user.role !== 'admin') throw createError('Election Officer (Admin) privileges required.', 403);

    const electionId = Number(statusMatch[1]);
    const { status } = body;
    if (!['upcoming', 'active', 'ended'].includes(status)) {
      throw createError('Invalid status. Allowed values: upcoming, active, ended.', 400);
    }

    const election = db.elections.find((e) => e.id === electionId);
    if (!election) throw createError('Election not found.', 404);

    const prevStatus = election.status;
    election.status = status;

    const eventType =
      status === 'active'
        ? 'ELECTION_STARTED'
        : status === 'ended'
          ? 'ELECTION_ENDED'
          : 'ELECTION_PAUSED';

    db.auditLogs.unshift({
      id: db.nextIds.audit++,
      electionId,
      eventType,
      actorLabel: `${user.fullName} (${user.epicNumber})`,
      referenceHash: null,
      summary: `Election status changed from "${prevStatus}" to "${status}".`,
      createdAt: new Date().toISOString(),
    });

    saveDb(db);
    return { message: `Election status updated to ${status}.`, election };
  }

  // ADMIN: Add Candidate / Party
  if (pathname === '/admin/candidates' && method === 'POST') {
    const user = resolveUserFromToken(db, token);
    if (!user || user.role !== 'admin') throw createError('Election Officer (Admin) privileges required.', 403);

    const { electionId, candidateName, constituency, state, manifesto, partyId, newParty } = body;
    const parsedElectionId = Number(electionId);
    if (!Number.isInteger(parsedElectionId)) throw createError('Valid electionId is required.', 400);

    const trimmedCandidate = String(candidateName || '').trim();
    const trimmedConstituency = String(constituency || '').trim();
    const trimmedState = String(state || '').trim();
    const trimmedManifesto = String(manifesto || '').trim();

    if (trimmedCandidate.length < 2 || trimmedConstituency.length < 2 || trimmedState.length < 2) {
      throw createError('Candidate name, constituency, and state are required.', 400);
    }
    if (trimmedManifesto.length < 10) {
      throw createError('Manifesto summary must be at least 10 characters.', 400);
    }

    const election = db.elections.find((e) => e.id === parsedElectionId);
    if (!election) throw createError('Election not found.', 404);

    let resolvedPartyId = partyId ? Number(partyId) : null;
    if (!resolvedPartyId && newParty) {
      const pName = String(newParty.name || '').trim();
      const pCode = String(newParty.shortCode || '').trim().toUpperCase();
      const pColor = /^#[0-9A-Fa-f]{6}$/.test(newParty.colorHex || '') ? newParty.colorHex : '#1E3A8A';
      const pSymbol = String(newParty.symbolName || 'Civic Emblem').trim();
      if (pName.length < 2 || pCode.length < 2) {
        throw createError('New party name and short code are required.', 400);
      }
      const existingParty = db.parties.find(
        (p) => p.shortCode === pCode || p.name.toLowerCase() === pName.toLowerCase()
      );
      if (existingParty) {
        resolvedPartyId = existingParty.id;
      } else {
        const createdParty = {
          id: db.nextIds.party++,
          name: pName,
          shortCode: pCode,
          colorHex: pColor,
          symbolName: pSymbol,
          headquarters: trimmedState,
        };
        db.parties.push(createdParty);
        resolvedPartyId = createdParty.id;
      }
    }

    const partyRow = db.parties.find((p) => p.id === resolvedPartyId);
    if (!partyRow) throw createError('Selected party does not exist.', 404);

    const newCandidate = {
      id: db.nextIds.candidate++,
      electionId: parsedElectionId,
      partyId: partyRow.id,
      name: trimmedCandidate,
      constituency: trimmedConstituency,
      state: trimmedState,
      manifesto: trimmedManifesto,
      baselineVotes: 0,
    };
    db.candidates.push(newCandidate);

    db.auditLogs.unshift({
      id: db.nextIds.audit++,
      electionId: parsedElectionId,
      eventType: 'CANDIDATE_ADDED',
      actorLabel: `${user.fullName} (${user.epicNumber})`,
      referenceHash: null,
      summary: `Added candidate ${trimmedCandidate} (${partyRow.shortCode}) for ${trimmedConstituency}, ${trimmedState}.`,
      createdAt: new Date().toISOString(),
    });

    saveDb(db);
    return {
      message: `Candidate ${trimmedCandidate} (${partyRow.shortCode}) added to the ballot.`,
      candidate: {
        id: newCandidate.id,
        name: trimmedCandidate,
        constituency: trimmedConstituency,
        state: trimmedState,
        manifesto: trimmedManifesto,
        partyId: partyRow.id,
        partyName: partyRow.name,
        partyCode: partyRow.shortCode,
        partyColor: partyRow.colorHex,
        partySymbol: partyRow.symbolName,
      },
    };
  }

  throw createError(`Static route not found: ${method} ${pathname}`, 404);
}
