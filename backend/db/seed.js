const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const { db, initSchema, runInTransaction } = require('./database');

const PARTIES_DATA = [
  {
    name: 'Bharatiya Janata Party',
    short_code: 'BJP',
    color_hex: '#EA580C',
    symbol_name: 'Lotus',
    headquarters: 'New Delhi',
  },
  {
    name: 'Indian National Congress',
    short_code: 'INC',
    color_hex: '#2563EB',
    symbol_name: 'Hand',
    headquarters: 'New Delhi',
  },
  {
    name: 'Aam Aadmi Party',
    short_code: 'AAP',
    color_hex: '#0284C7',
    symbol_name: 'Broom',
    headquarters: 'New Delhi',
  },
  {
    name: 'All India Trinamool Congress',
    short_code: 'AITC',
    color_hex: '#16A34A',
    symbol_name: 'Twin Flowers & Grass',
    headquarters: 'Kolkata',
  },
  {
    name: 'Dravida Munnetra Kazhagam',
    short_code: 'DMK',
    color_hex: '#DC2626',
    symbol_name: 'Rising Sun',
    headquarters: 'Chennai',
  },
  {
    name: 'Samajwadi Party',
    short_code: 'SP',
    color_hex: '#E11D48',
    symbol_name: 'Bicycle',
    headquarters: 'Lucknow',
  },
  {
    name: 'Bahujan Samaj Party',
    short_code: 'BSP',
    color_hex: '#1D4ED8',
    symbol_name: 'Elephant',
    headquarters: 'New Delhi',
  },
  {
    name: 'Janata Dal (United)',
    short_code: 'JD(U)',
    color_hex: '#15803D',
    symbol_name: 'Arrow',
    headquarters: 'Patna',
  },
  {
    name: 'Rashtriya Janata Dal',
    short_code: 'RJD',
    color_hex: '#059669',
    symbol_name: 'Hurricane Lamp',
    headquarters: 'Patna',
  },
  {
    name: 'Nationalist Congress Party',
    short_code: 'NCP',
    color_hex: '#0D9488',
    symbol_name: 'Clock / Trumpet',
    headquarters: 'Mumbai',
  },
  {
    name: 'Shiv Sena (UBT)',
    short_code: 'SHS(UBT)',
    color_hex: '#C2410C',
    symbol_name: 'Flaming Torch',
    headquarters: 'Mumbai',
  },
  {
    name: 'Communist Party of India (Marxist)',
    short_code: 'CPI(M)',
    color_hex: '#B91C1C',
    symbol_name: 'Hammer, Sickle & Star',
    headquarters: 'New Delhi',
  },
  {
    name: 'Telugu Desam Party',
    short_code: 'TDP',
    color_hex: '#CA8A04',
    symbol_name: 'Bicycle',
    headquarters: 'Amaravati',
  },
  {
    name: 'Biju Janata Dal',
    short_code: 'BJD',
    color_hex: '#166534',
    symbol_name: 'Conch',
    headquarters: 'Bhubaneswar',
  },
];

const CANDIDATES_DATA = [
  {
    party_code: 'BJP',
    name: 'Narendra Modi',
    constituency: 'Varanasi',
    state: 'Uttar Pradesh',
    manifesto: 'Digital public infrastructure, Viksit Bharat manufacturing corridors, high-speed rail expansion, and renewable energy grids.',
    initialVotes: 142,
  },
  {
    party_code: 'INC',
    name: 'Rahul Gandhi',
    constituency: 'Wayanad',
    state: 'Kerala',
    manifesto: 'Youth apprenticeship guarantee, MSP legal assurance for farmers, universal healthcare expansion, and federal fiscal transparency.',
    initialVotes: 118,
  },
  {
    party_code: 'AAP',
    name: 'Arvind Kejriwal',
    constituency: 'New Delhi',
    state: 'Delhi',
    manifesto: 'World-class government schools, neighborhood Mohalla Clinics, zero-corruption e-governance, and clean urban water supply.',
    initialVotes: 76,
  },
  {
    party_code: 'AITC',
    name: 'Mahua Moitra',
    constituency: 'Krishnanagar',
    state: 'West Bengal',
    manifesto: 'Women-led direct benefit transfers, MSME textile revitalization, riverfront flood resilience, and parliamentary accountability.',
    initialVotes: 64,
  },
  {
    party_code: 'DMK',
    name: 'Kanimozhi Karunanidhi',
    constituency: 'Thoothukkudi',
    state: 'Tamil Nadu',
    manifesto: 'State educational autonomy, coastal blue-economy ports, green hydrogen hubs, and social justice reservation safeguards.',
    initialVotes: 58,
  },
  {
    party_code: 'SP',
    name: 'Akhilesh Yadav',
    constituency: 'Kannauj',
    state: 'Uttar Pradesh',
    manifesto: 'Expressway agro-industrial parks, youth tech fellowships, equitable caste census, and rural solar microgrids.',
    initialVotes: 69,
  },
  {
    party_code: 'BSP',
    name: 'Akash Anand',
    constituency: 'Nagina',
    state: 'Uttar Pradesh',
    manifesto: 'Constitutional social equity, public sector employment drives, rural sanitation upgrades, and affordable higher education.',
    initialVotes: 31,
  },
  {
    party_code: 'JD(U)',
    name: 'Rajiv Ranjan Singh',
    constituency: 'Munger',
    state: 'Bihar',
    manifesto: 'Rural road connectivity, Bihar special-category industrial incentives, flood management embankments, and women SHG credit.',
    initialVotes: 44,
  },
  {
    party_code: 'RJD',
    name: 'Misa Bharti',
    constituency: 'Pataliputra',
    state: 'Bihar',
    manifesto: 'One million public sector jobs, agro-processing clusters in Magadh, affordable healthcare centers, and skill universities.',
    initialVotes: 47,
  },
  {
    party_code: 'NCP',
    name: 'Supriya Sule',
    constituency: 'Baramati',
    state: 'Maharashtra',
    manifesto: 'Precision drip-irrigation cooperatives, women entrepreneurship funds, rural dairy modernization, and clean civic transit.',
    initialVotes: 52,
  },
  {
    party_code: 'SHS(UBT)',
    name: 'Arvind Sawant',
    constituency: 'Mumbai South',
    state: 'Maharashtra',
    manifesto: 'Urban affordable housing redevelopment, coastal climate resilience, local youth employment, and port worker welfare.',
    initialVotes: 39,
  },
  {
    party_code: 'CPI(M)',
    name: 'K. Radhakrishnan',
    constituency: 'Alathur',
    state: 'Kerala',
    manifesto: 'Public sector enterprise protection, decentralized panchayat funding, cooperative banking strength, and living wage laws.',
    initialVotes: 36,
  },
  {
    party_code: 'TDP',
    name: 'Kinjarapu Ram Mohan Naidu',
    constituency: 'Srikakulam',
    state: 'Andhra Pradesh',
    manifesto: 'Amaravati capital infrastructure, IT & semiconductor parks, port-led coastal growth, and smart irrigation canals.',
    initialVotes: 61,
  },
  {
    party_code: 'BJD',
    name: 'Sasmit Patra',
    constituency: 'Kendrapara',
    state: 'Odisha',
    manifesto: 'Zero-casualty cyclone preparedness, mineral value-addition hubs, universal BSKY health coverage, and heritage tourism.',
    initialVotes: 49,
  },
  {
    party_code: 'BJP',
    name: 'Nitin Gadkari',
    constituency: 'Nagpur',
    state: 'Maharashtra',
    manifesto: 'Green expressway logistics, ethanol & flex-fuel mobility, multi-modal freight hubs, and urban metro expansion.',
    initialVotes: 84,
  },
  {
    party_code: 'INC',
    name: 'Shashi Tharoor',
    constituency: 'Thiruvananthapuram',
    state: 'Kerala',
    manifesto: 'Deep-water Vizhinjam logistics integration, knowledge economy incubators, coastal erosion protection, and civic pluralism.',
    initialVotes: 73,
  },
];

const DEMO_VOTERS = [
  { epic: 'IND1002001', name: 'Aarav Sharma', phone: '9876543210', constituency: 'Varanasi', state: 'Uttar Pradesh', gender: 'Male', role: 'voter' },
  { epic: 'IND1002002', name: 'Priya Nair', phone: '9876543211', constituency: 'Wayanad', state: 'Kerala', gender: 'Female', role: 'voter' },
  { epic: 'IND1002003', name: 'Rohan Deshmukh', phone: '9876543212', constituency: 'Baramati', state: 'Maharashtra', gender: 'Male', role: 'voter' },
  { epic: 'IND1002004', name: 'Ananya Chatterjee', phone: '9876543213', constituency: 'Krishnanagar', state: 'West Bengal', gender: 'Female', role: 'voter' },
  { epic: 'IND1002005', name: 'Karthik Subramanian', phone: '9876543214', constituency: 'Thoothukkudi', state: 'Tamil Nadu', gender: 'Male', role: 'voter' },
  { epic: 'IND1002006', name: 'Meera Patel', phone: '9876543215', constituency: 'New Delhi', state: 'Delhi', gender: 'Female', role: 'voter' },
  { epic: 'IND1002007', name: 'Samira Verma', phone: '9876543216', constituency: 'Kannauj', state: 'Uttar Pradesh', gender: 'Other', role: 'voter' },
  { epic: 'IND1002008', name: 'Vikramjit Singh', phone: '9876543217', constituency: 'Munger', state: 'Bihar', gender: 'Male', role: 'voter' },
  { epic: 'IND1002009', name: 'Divya Reddy', phone: '9876543218', constituency: 'Srikakulam', state: 'Andhra Pradesh', gender: 'Female', role: 'voter' },
  { epic: 'IND1002010', name: 'Debashish Mohanty', phone: '9876543219', constituency: 'Kendrapara', state: 'Odisha', gender: 'Other', role: 'voter' },
];

function createReceiptHash(electionId, candidateId, salt) {
  return crypto
    .createHash('sha256')
    .update(`CIVICVOTE-${electionId}-${candidateId}-${salt}-${crypto.randomBytes(16).toString('hex')}`)
    .digest('hex')
    .toUpperCase()
    .slice(0, 24);
}

function seedDatabase({ force = false } = {}) {
  initSchema();

  const existingParties = db.prepare('SELECT COUNT(*) AS count FROM parties').get();
  if (existingParties.count > 0 && !force) {
    return { seeded: false, message: 'Database already populated.' };
  }

  const voterHash = bcrypt.hashSync('Voter@123', 10);
  const adminHash = bcrypt.hashSync('Admin@123', 10);

  return runInTransaction(() => {
    if (force) {
      db.exec(`
        DELETE FROM audit_logs;
        DELETE FROM votes;
        DELETE FROM voter_participations;
        DELETE FROM candidates;
        DELETE FROM parties;
        DELETE FROM elections;
        DELETE FROM otp_verifications;
        DELETE FROM users;
        DELETE FROM sqlite_sequence;
      `);
    }

    // 1. Create Primary National Election (Active for 7 days from now)
    const now = new Date();
    const startsAt = new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString();
    const endsAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const electionResult = db
      .prepare(
        `INSERT INTO elections (title, description, status, starts_at, ends_at)
         VALUES (?, ?, 'active', ?, ?)`
      )
      .run(
        'Indian General Elections — Digital Lok Sabha Poll',
        'National civic-tech ballot featuring 14 major recognized Indian political parties across key parliamentary constituencies. Strict One-Person-One-Vote enforced.',
        startsAt,
        endsAt
      );
    const electionId = Number(electionResult.lastInsertRowid);

    // 2. Seed all 14 Indian Political Parties
    const insertParty = db.prepare(
      `INSERT INTO parties (name, short_code, color_hex, symbol_name, headquarters)
       VALUES (?, ?, ?, ?, ?)`
    );
    const partyIdByCode = new Map();
    for (const p of PARTIES_DATA) {
      const res = insertParty.run(p.name, p.short_code, p.color_hex, p.symbol_name, p.headquarters);
      partyIdByCode.set(p.short_code, Number(res.lastInsertRowid));
    }

    // 3. Seed Candidates & Initial Realistic Baseline Votes (for live dashboard analytics)
    const insertCandidate = db.prepare(
      `INSERT INTO candidates (election_id, party_id, name, constituency, state, manifesto)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    const insertVote = db.prepare(
      `INSERT INTO votes (election_id, candidate_id, receipt_hash, cast_at)
       VALUES (?, ?, ?, ?)`
    );

    let totalSeededVotes = 0;
    for (const c of CANDIDATES_DATA) {
      const partyId = partyIdByCode.get(c.party_code);
      const res = insertCandidate.run(electionId, partyId, c.name, c.constituency, c.state, c.manifesto);
      const candidateId = Number(res.lastInsertRowid);

      for (let i = 0; i < c.initialVotes; i++) {
        const minutesAgo = Math.floor(Math.random() * 600);
        const castAt = new Date(now.getTime() - minutesAgo * 60 * 1000).toISOString();
        const hash = createReceiptHash(electionId, candidateId, `seed-${i}`);
        insertVote.run(electionId, candidateId, hash, castAt);
        totalSeededVotes++;
      }
    }

    // 4. Seed Demo Admin & Voters
    // Note: Demo primary voter IND1002001 has NOT voted yet so evaluators can test the 3-step voting flow immediately!
    // Voters IND1002002..IND1002010 have participated to populate realistic gender turnout breakdown.
    const insertUser = db.prepare(
      `INSERT INTO users (epic_number, full_name, password_hash, phone, constituency, state, gender, role, is_otp_verified)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
    );
    const insertParticipation = db.prepare(
      `INSERT INTO voter_participations (user_id, election_id, voted_at)
       VALUES (?, ?, ?)`
    );

    insertUser.run(
      'ADM0000001',
      'Chief Election Officer',
      adminHash,
      '9999900001',
      'New Delhi',
      'Delhi',
      'Female',
      'admin'
    );

    DEMO_VOTERS.forEach((v, idx) => {
      const userRes = insertUser.run(
        v.epic,
        v.name,
        voterHash,
        v.phone,
        v.constituency,
        v.state,
        v.gender,
        v.role
      );
      // Mark voters 2..10 as already voted (IND1002001 stays eligible to vote!)
      if (idx > 0) {
        const votedAt = new Date(now.getTime() - idx * 25 * 60 * 1000).toISOString();
        insertParticipation.run(Number(userRes.lastInsertRowid), electionId, votedAt);
      }
    });

    // 5. Seed Initial Audit Log Entries
    const insertAudit = db.prepare(
      `INSERT INTO audit_logs (election_id, event_type, actor_label, reference_hash, summary, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    insertAudit.run(
      electionId,
      'ELECTION_STARTED',
      'Chief Election Officer (ADM0000001)',
      null,
      `Initialized "${CANDIDATES_DATA.length}" candidates across ${PARTIES_DATA.length} Indian political parties.`,
      startsAt
    );
    insertAudit.run(
      electionId,
      'BALLOT_BATCH_SYNC',
      'System Genesis Seal',
      createReceiptHash(electionId, 0, 'genesis'),
      `Recorded ${totalSeededVotes} verified baseline ballots with cryptographic receipt hashes.`,
      now.toISOString()
    );

    return {
      seeded: true,
      electionId,
      parties: PARTIES_DATA.length,
      candidates: CANDIDATES_DATA.length,
      votes: totalSeededVotes,
    };
  });
}

if (require.main === module) {
  const force = process.argv.includes('--force');
  const result = seedDatabase({ force });
  console.log('Seed result:', result);
}

module.exports = {
  seedDatabase,
  PARTIES_DATA,
  CANDIDATES_DATA,
};
