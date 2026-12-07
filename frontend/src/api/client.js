import { handleStaticRequest, resetStaticDb } from './staticBackend';

const API_BASE = '/api';

const TOKEN_KEY = 'civicvote_jwt_token';
const RECEIPT_STORAGE_PREFIX = 'civicvote_receipt_';

// Auto-detect static deployment (GitHub Pages, file://, or explicit VITE_STATIC_MODE)
let staticModeActive =
  import.meta.env.VITE_STATIC_MODE === 'true' ||
  (typeof window !== 'undefined' &&
    (window.location.hostname.endsWith('github.io') ||
      window.location.protocol === 'file:'));

export function isStaticMode() {
  return staticModeActive;
}

export function resetStaticDemoData() {
  resetStaticDb();
  localStorage.removeItem(TOKEN_KEY);
  Object.keys(localStorage)
    .filter((k) => k.startsWith(RECEIPT_STORAGE_PREFIX))
    .forEach((k) => localStorage.removeItem(k));
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function saveLocalReceipt(epicNumber, receipt) {
  if (!epicNumber || !receipt) return;
  localStorage.setItem(`${RECEIPT_STORAGE_PREFIX}${epicNumber}_${receipt.electionId}`, JSON.stringify(receipt));
}

export function getLocalReceipt(epicNumber, electionId) {
  if (!epicNumber || !electionId) return null;
  try {
    const raw = localStorage.getItem(`${RECEIPT_STORAGE_PREFIX}${epicNumber}_${electionId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();

  // If static mode is active or token was issued by static backend, route directly to static engine
  if (staticModeActive || (token && token.startsWith('static_jwt_'))) {
    staticModeActive = true;
    return handleStaticRequest(path, options, token);
  }

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');

    // If static file server returns HTML (e.g. SPA fallback or 404/405 HTML page), switch to static backend
    if (!isJson && (response.status === 404 || response.status === 405 || response.ok)) {
      staticModeActive = true;
      return handleStaticRequest(path, options, token);
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      // Proxy 502/503/504 when backend server isn't running locally -> fall back to static engine
      if (response.status >= 502 && response.status <= 504) {
        staticModeActive = true;
        return handleStaticRequest(path, options, token);
      }
      const error = new Error(data.error || `Request failed (${response.status})`);
      error.status = response.status;
      error.code = data.code;
      throw error;
    }

    return data;
  } catch (err) {
    // Network / connection refused -> fall back to static backend transparently
    if (err instanceof TypeError || err.name === 'TypeError') {
      staticModeActive = true;
      return handleStaticRequest(path, options, token);
    }
    throw err;
  }
}

export const api = {
  // Auth
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  sendOtp: () => request('/auth/otp/send', { method: 'POST' }),
  verifyOtp: (otp) => request('/auth/otp/verify', { method: 'POST', body: JSON.stringify({ otp }) }),
  getMe: () => request('/auth/me'),

  // Voting
  getBallot: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.constituency) qs.set('constituency', params.constituency);
    if (params.party) qs.set('party', params.party);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/voting/ballot${suffix}`);
  },
  castVote: (electionId, candidateId) =>
    request('/voting/cast', {
      method: 'POST',
      body: JSON.stringify({ electionId, candidateId }),
    }),
  verifyReceipt: (hash) => request(`/voting/verify/${encodeURIComponent(hash)}`),

  // Results
  getResults: () => request('/results'),

  // Admin
  getAdminOverview: () => request('/admin/overview'),
  updateElectionStatus: (electionId, status) =>
    request(`/admin/elections/${electionId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  addCandidate: (payload) =>
    request('/admin/candidates', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
