# CivicVote India — Online Voting System (Full-Stack Major Project)

A production-ready, civic-tech **Online Voting System** built with **React, Tailwind CSS, Recharts, Node.js, Express.js, and SQLite**, pre-seeded with **14 major Indian political parties** and realistic parliamentary constituencies.

---

## Project Structure

```text
varsha/
├── package.json
├── README.md
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── server.js                  # Express API + auto-initialization & seeding
│   ├── db/
│   │   ├── schema.sql             # SQLite schema with UNIQUE(user_id, election_id)
│   │   ├── database.js            # SQLite connection & IMMEDIATE transactions
│   │   └── seed.js                # 14 Indian parties, 16 candidates, demo voter & admin
│   ├── middleware/
│   │   └── auth.js                # JWT verification, OTP gate, Admin role check
│   ├── controllers/
│   │   ├── authController.js      # Register, Login (EPIC ID), 6-digit OTP send/verify
│   │   ├── votingController.js    # Ballot fetch, atomic vote casting, receipt verifier
│   │   ├── resultsController.js   # Live totals, party shares, gender turnout breakdown
│   │   └── adminController.js     # Election start/pause/end, add candidate/party, audit log
│   └── routes/
│       ├── authRoutes.js
│       ├── votingRoutes.js
│       ├── resultsRoutes.js
│       └── adminRoutes.js
└── frontend/
    ├── package.json
    ├── vite.config.js             # Dev proxy /api -> http://localhost:5000
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/client.js
        ├── components/
        │   ├── Sidebar.jsx
        │   ├── Header.jsx
        │   ├── ElectionBanner.jsx
        │   ├── StepIndicator.jsx
        │   ├── CandidateCard.jsx
        │   ├── ConfirmVoteModal.jsx
        │   ├── VoteReceipt.jsx
        │   └── LiveResultsCharts.jsx
        └── pages/
            ├── DashboardPage.jsx
            ├── VotePage.jsx
            ├── ResultsPage.jsx
            ├── VerifyReceiptPage.jsx
            └── AdminPage.jsx
```

---

## Key Security & Civic-Tech Features

- **Strict One-Person-One-Vote:** Enforced both in backend transaction logic and at the SQLite database layer via `UNIQUE(user_id, election_id)` on `voter_participations`.
- **Cryptographic Ballot Secrecy:** `voter_participations` records *who* voted without storing `candidate_id`, while the anonymous `votes` table stores `candidate_id` + SHA-256 `receipt_hash` without storing `user_id`.
- **2FA EPIC + 6-Digit OTP Verification:** Validates Indian EPIC format (`^[A-Z]{3}[0-9]{7}$`), hashes passwords with `bcryptjs`, issues JWT tokens, and gates ballot access behind a 6-digit OTP verification step.
- **Anonymous Digital Vote Receipt:** Downloadable `.txt` and print-ready official receipt with a `CV-...` Reference Hash and independent ledger verification (`/verify`) without exposing candidate choice.
- **Admin Control Panel:** Role-based Election Officer dashboard to start/pause/end polls, add candidates or new parties, and inspect the immutable Audit Log.

---

## Pre-Seeded Indian Political Parties (14 Parties)

1. Bharatiya Janata Party (`BJP`)
2. Indian National Congress (`INC`)
3. Aam Aadmi Party (`AAP`)
4. All India Trinamool Congress (`AITC`)
5. Dravida Munnetra Kazhagam (`DMK`)
6. Samajwadi Party (`SP`)
7. Bahujan Samaj Party (`BSP`)
8. Janata Dal (United) (`JD(U)`)
9. Rashtriya Janata Dal (`RJD`)
10. Nationalist Congress Party (`NCP`)
11. Shiv Sena (UBT) (`SHS(UBT)`)
12. Communist Party of India (Marxist) (`CPI(M)`)
13. Telugu Desam Party (`TDP`)
14. Biju Janata Dal (`BJD`)

---

## Demo Credentials (Out-of-the-Box Testing)

- **Eligible Voter (has not voted yet):**
  - **EPIC ID:** `IND1002001`
  - **Password:** `Voter@123`
  - *(Simulated 6-digit OTP is displayed on-screen in Dev Mode during login/registration.)*
- **Election Officer (Admin):**
  - **EPIC ID:** `ADM0000001`
  - **Password:** `Admin@123`

---

## Step-by-Step Local Setup Instructions

> **Prerequisite:** Node.js `v22.5+` (or `v24.x`) and npm installed. Uses Node's built-in `node:sqlite` module so no C++ compiler is required.

1. **Install dependencies (Backend & Frontend):**
   ```bash
   npm run install:all
   ```
   *(Or run `npm install` separately inside `backend/` and `frontend/`.)*

2. **Optional — Reset & Re-seed Database:**
   The backend automatically initializes `schema.sql` and seeds all 14 parties on first boot. To force-reset the database anytime:
   ```bash
   node backend/db/seed.js --force
   ```

3. **Start the Backend API Server (Terminal 1):**
   ```bash
   npm run dev:backend
   ```
   Runs on `http://localhost:5000`.

4. **Start the React Frontend (Terminal 2):**
   ```bash
   npm run dev:frontend
   ```
   Runs on `http://localhost:5173` (proxies `/api` to `http://localhost:5000`).
