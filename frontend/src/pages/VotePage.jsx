import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ShieldCheck,
  KeyRound,
  UserPlus,
  LogIn,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Lock,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { api, getLocalReceipt, saveLocalReceipt } from '../api/client';
import StepIndicator from '../components/StepIndicator';
import CandidateCard from '../components/CandidateCard';
import ConfirmVoteModal from '../components/ConfirmVoteModal';
import VoteReceipt from '../components/VoteReceipt';

export default function VotePage({
  user,
  onAuthSuccess,
  onUserUpdated,
  onVoteSuccess,
  onNavigate,
  onVerifyWithHash,
}) {
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);

  // Login / Register fields
  const [epicNumber, setEpicNumber] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [constituency, setConstituency] = useState('Varanasi');
  const [stateName, setStateName] = useState('Uttar Pradesh');
  const [gender, setGender] = useState('Male');

  // OTP State
  const [otpInput, setOtpInput] = useState('');
  const [simulatedOtp, setSimulatedOtp] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authInfo, setAuthInfo] = useState('');

  // Ballot State
  const [ballotData, setBallotData] = useState(null);
  const [ballotLoading, setBallotLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [constituencyFilter, setConstituencyFilter] = useState('');
  const [partyFilter, setPartyFilter] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  // Confirmation & Receipt State
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [castSubmitting, setCastSubmitting] = useState(false);
  const [castError, setCastError] = useState('');
  const [receipt, setReceipt] = useState(null);

  // Load Ballot & Filters
  const fetchBallot = async () => {
    setBallotLoading(true);
    try {
      const data = await api.getBallot();
      setBallotData(data);
    } catch (err) {
      setCastError(err.message);
    } finally {
      setBallotLoading(false);
    }
  };

  useEffect(() => {
    fetchBallot();
  }, []);

  // Restore saved receipt from localStorage if user already voted
  useEffect(() => {
    if (user?.hasVoted && ballotData?.election?.id && !receipt) {
      const saved = getLocalReceipt(user.epicNumber, ballotData.election.id);
      if (saved) {
        setReceipt(saved);
      }
    }
  }, [user, ballotData?.election?.id, receipt]);

  const currentStep = useMemo(() => {
    if (receipt || user?.hasVoted) return 3;
    if (user && user.isOtpVerified) return 2;
    return 1;
  }, [user, receipt]);

  const filteredCandidates = useMemo(() => {
    const list = ballotData?.candidates || [];
    const q = searchQuery.trim().toLowerCase();
    return list.filter((c) => {
      if (constituencyFilter && c.constituency !== constituencyFilter) return false;
      if (partyFilter && c.partyCode !== partyFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.partyName.toLowerCase().includes(q) ||
        c.partyCode.toLowerCase().includes(q) ||
        c.constituency.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q)
      );
    });
  }, [ballotData, searchQuery, constituencyFilter, partyFilter]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');
    setAuthLoading(true);
    try {
      const res = await api.login({ epicNumber, password, requireFreshOtp: true });
      onAuthSuccess(res.token, res.user);
      if (res.simulatedOtp) {
        setSimulatedOtp(res.simulatedOtp);
        setAuthInfo(`Credentials verified. Enter the 6-digit OTP sent to ****${res.user.phone.slice(-4)}.`);
      }
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');
    setAuthLoading(true);
    try {
      const res = await api.register({
        epicNumber,
        fullName,
        password,
        phone,
        constituency,
        state: stateName,
        gender,
      });
      onAuthSuccess(res.token, res.user);
      if (res.simulatedOtp) {
        setSimulatedOtp(res.simulatedOtp);
        setAuthInfo('Registration complete! Enter the 6-digit OTP below to unlock your electronic ballot.');
      }
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSendOtp = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await api.sendOtp();
      setSimulatedOtp(res.simulatedOtp);
      setAuthInfo(res.message);
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await api.verifyOtp(otpInput);
      onUserUpdated(res.user);
      setSimulatedOtp('');
      setOtpInput('');
      setAuthInfo('');
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleConfirmVote = async () => {
    if (!selectedCandidate || !ballotData?.election?.id) return;
    setCastError('');
    setCastSubmitting(true);
    try {
      const res = await api.castVote(ballotData.election.id, selectedCandidate.id);
      saveLocalReceipt(user.epicNumber, res.receipt);
      setReceipt(res.receipt);
      setConfirmOpen(false);
      setSelectedCandidate(null);
      onUserUpdated({ ...user, hasVoted: true });
      onVoteSuccess();
    } catch (err) {
      setCastError(err.message);
      setConfirmOpen(false);
    } finally {
      setCastSubmitting(false);
    }
  };

  const fillDemoVoter = () => {
    setAuthMode('login');
    setEpicNumber('IND1002001');
    setPassword('Voter@123');
    setAuthError('');
  };

  const election = ballotData?.election;
  const isElectionActive = election?.status === 'active';

  return (
    <div className="space-y-6">
      <StepIndicator currentStep={currentStep} />

      {/* STEP 1: VOTER AUTHENTICATION + 6-DIGIT OTP VERIFICATION */}
      {currentStep === 1 && (
        <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8">
          {!user ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {authMode === 'login' ? 'Voter Identity Verification' : 'New Voter EPIC Registration'}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Authenticate with your Election Photo Identity Card (EPIC) number
                  </p>
                </div>

                <button
                  type="button"
                  onClick={fillDemoVoter}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-900 hover:bg-blue-100"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Demo Voter (IND1002001)</span>
                </button>
              </div>

              {/* Mode Switcher */}
              <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                  }}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors ${
                    authMode === 'login'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Existing Voter Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError('');
                  }}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors ${
                    authMode === 'register'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Register EPIC ID</span>
                </button>
              </div>

              {authError && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}

              {authMode === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="login-epic" className="block text-xs font-semibold text-slate-700">
                      EPIC Voter ID <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="login-epic"
                      name="epicNumber"
                      type="text"
                      required
                      autoComplete="username"
                      spellCheck={false}
                      autoCapitalize="characters"
                      value={epicNumber}
                      onChange={(e) => setEpicNumber(e.target.value.toUpperCase())}
                      placeholder="e.g., IND1002001"
                      aria-describedby="epic-help"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                    <span id="epic-help" className="mt-1 block text-[11px] text-slate-500">
                      Format: 3 uppercase letters + 7 digits (e.g., IND1002001).
                    </span>
                  </div>

                  <div>
                    <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">
                      Password <span className="text-red-600">*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        id="login-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-11 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-pressed={showPassword}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>{authLoading ? 'Verifying Credentials...' : 'Verify & Send 6-Digit OTP'}</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="reg-epic" className="block text-xs font-semibold text-slate-700">
                        EPIC Voter ID <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="reg-epic"
                        name="epicNumber"
                        type="text"
                        required
                        pattern="[A-Z]{3}[0-9]{7}"
                        spellCheck={false}
                        value={epicNumber}
                        onChange={(e) => setEpicNumber(e.target.value.toUpperCase())}
                        placeholder="IND9988776"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="reg-phone" className="block text-xs font-semibold text-slate-700">
                        Mobile Number <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="reg-phone"
                        name="phone"
                        type="tel"
                        inputMode="numeric"
                        required
                        pattern="[6-9][0-9]{9}"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="9876543210"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700">
                      Full Name (as per Electoral Roll) <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="reg-name"
                      name="fullName"
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Kavya Iyer"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label htmlFor="reg-constituency" className="block text-xs font-semibold text-slate-700">
                        Constituency <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="reg-constituency"
                        name="constituency"
                        type="text"
                        required
                        value={constituency}
                        onChange={(e) => setConstituency(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="reg-state" className="block text-xs font-semibold text-slate-700">
                        State / UT <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="reg-state"
                        name="state"
                        type="text"
                        required
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="reg-gender" className="block text-xs font-semibold text-slate-700">
                        Gender
                      </label>
                      <select
                        id="reg-gender"
                        name="gender"
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700">
                      Create Password (min 6 chars) <span className="text-red-600">*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        id="reg-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-11 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-pressed={showPassword}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    <span>{authLoading ? 'Registering EPIC...' : 'Register & Generate OTP'}</span>
                  </button>
                </form>
              )}
            </>
          ) : (
            /* Authenticated but OTP not yet verified */
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-800">
                    <KeyRound className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Two-Factor 6-Digit OTP Verification
                    </h2>
                    <p className="text-xs text-slate-500">
                      EPIC: <span className="font-mono font-semibold">{user.epicNumber}</span> • Mobile ****
                      {user.phone?.slice(-4)}
                    </p>
                  </div>
                </div>
              </div>

              {authInfo && (
                <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
                  {authInfo}
                </div>
              )}

              {simulatedOtp ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                      Simulated SMS Gateway (Dev Mode)
                    </p>
                    <p className="mt-1 text-sm text-amber-950">
                      Your 6-digit verification code is:{' '}
                      <code className="rounded bg-white px-2 py-0.5 font-mono text-base font-bold text-slate-900 ring-1 ring-amber-300">
                        {simulatedOtp}
                      </code>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOtpInput(simulatedOtp)}
                    className="rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600"
                  >
                    Auto-fill OTP
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs text-slate-700">
                    Need a fresh 6-digit OTP to unlock your ballot?
                  </p>
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={handleSendOtp}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Send 6-Digit OTP</span>
                  </button>
                </div>
              )}

              {authError && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label htmlFor="otp-code" className="block text-xs font-semibold text-slate-700">
                    6-Digit OTP Code <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="otp-code"
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    pattern="\d{6}"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit code"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-4 py-3 text-center font-mono text-xl font-bold tracking-[0.35em] text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={handleSendOtp}
                    className="text-xs font-semibold text-blue-800 hover:underline"
                  >
                    Resend 6-digit OTP
                  </button>

                  <button
                    type="submit"
                    disabled={authLoading || otpInput.length !== 6}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>{authLoading ? 'Verifying...' : 'Verify OTP & Enter Ballot'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* STEP 2: DIGITAL BALLOT SCREEN */}
      {currentStep === 2 && (
        <div className="space-y-5">
          {/* Verified Voter Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-950">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>
                Verified Voter: <strong>{user.fullName}</strong> (EPIC{' '}
                <code className="font-mono font-bold">{user.epicNumber}</code>) • Constituency:{' '}
                <strong>{user.constituency}</strong>
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 font-semibold text-emerald-800 ring-1 ring-emerald-200">
              <Lock className="h-3 w-3" aria-hidden="true" />
              1-Person-1-Vote Active
            </span>
          </div>

          {!isElectionActive && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
              <strong>Voting Currently Closed:</strong> Election status is currently{' '}
              <span className="font-semibold uppercase">{election?.status}</span>. An Election Officer (Admin) can reopen polls from the Admin Control panel.
            </div>
          )}

          {castError && (
            <div
              role="alert"
              aria-live="polite"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
              <span>{castError}</span>
            </div>
          )}

          {/* Filter & Search Bar */}
          <search className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search candidates by name, party, or constituency"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search candidate, party, or constituency..."
                  className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
                />
              </div>

              <div className="md:col-span-3">
                <select
                  aria-label="Filter by constituency"
                  value={constituencyFilter}
                  onChange={(e) => setConstituencyFilter(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-blue-700 focus:outline-none"
                >
                  <option value="">All Constituencies</option>
                  {(ballotData?.filters?.constituencies || []).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <select
                  aria-label="Filter by political party"
                  value={partyFilter}
                  onChange={(e) => setPartyFilter(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-blue-700 focus:outline-none"
                >
                  <option value="">All 14+ Parties</option>
                  {(ballotData?.filters?.parties || []).map((p) => (
                    <option key={p.id} value={p.shortCode}>
                      {p.shortCode} — {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center md:col-span-1">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setConstituencyFilter('');
                    setPartyFilter('');
                  }}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Reset
                </button>
              </div>
            </div>
          </search>

          {/* Sticky Selection Action Bar */}
          {selectedCandidate && (
            <div className="sticky top-[62px] z-10 flex flex-col justify-between gap-3 rounded-xl border border-blue-700 bg-blue-950 p-3.5 text-white shadow-md sm:top-16 sm:flex-row sm:items-center sm:p-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-200">
                  Ballot Selection Ready
                </p>
                <p className="font-display text-sm font-bold sm:text-base">
                  {selectedCandidate.name}{' '}
                  <span className="font-normal text-blue-200">
                    ({selectedCandidate.partyCode} — {selectedCandidate.constituency})
                  </span>
                </p>
              </div>

              <button
                type="button"
                disabled={!isElectionActive}
                onClick={() => setConfirmOpen(true)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-500 disabled:opacity-50 sm:w-auto"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Review &amp; Cast Vote</span>
              </button>
            </div>
          )}

          {/* Candidate Ballot Grid */}
          {ballotLoading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-56 animate-pulse rounded-xl bg-slate-200" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredCandidates.map((c) => (
                <CandidateCard
                  key={c.id}
                  candidate={c}
                  selected={selectedCandidate?.id === c.id}
                  disabled={!isElectionActive}
                  onSelect={(cand) => {
                    setSelectedCandidate(cand);
                    setCastError('');
                  }}
                />
              ))}
            </div>
          )}

          {!ballotLoading && filteredCandidates.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              No candidates match your filter criteria.
            </div>
          )}
        </div>
      )}

      {/* STEP 3: RECEIPT OR ALREADY VOTED */}
      {currentStep === 3 && (
        <div className="space-y-4">
          {receipt ? (
            <VoteReceipt
              receipt={receipt}
              onGoToResults={() => onNavigate('results')}
              onGoToVerify={(hash) => onVerifyWithHash(hash)}
            />
          ) : (
            <div className="mx-auto max-w-xl rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
                Your Vote Has Already Been Recorded
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Strict <strong>One-Person-One-Vote</strong> enforcement confirms EPIC{' '}
                <code className="font-mono font-bold text-slate-900">{user?.epicNumber}</code> has already participated in this election.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('results')}
                  className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  View Live Results
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('verify')}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Verify Receipt Hash
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmVoteModal
        open={confirmOpen}
        candidate={selectedCandidate}
        electionTitle={election?.title || 'Indian General Elections'}
        submitting={castSubmitting}
        onConfirm={handleConfirmVote}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
