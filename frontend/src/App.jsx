import React, { useCallback, useEffect, useState } from 'react';
import { api, getStoredToken, isStaticMode, resetStaticDemoData, setStoredToken } from './api/client';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import MobileBottomNav from './components/MobileBottomNav';
import DashboardPage from './pages/DashboardPage';
import VotePage from './pages/VotePage';
import ResultsPage from './pages/ResultsPage';
import VerifyReceiptPage from './pages/VerifyReceiptPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [user, setUser] = useState(null);
  const [resultsData, setResultsData] = useState(null);
  const [loadingResults, setLoadingResults] = useState(true);
  const [globalError, setGlobalError] = useState('');
  const [verifyHashTarget, setVerifyHashTarget] = useState('');
  const [staticActive, setStaticActive] = useState(isStaticMode());

  const navigateTo = useCallback((page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const loadResults = useCallback(async () => {
    setLoadingResults(true);
    try {
      const data = await api.getResults();
      setResultsData(data);
      setGlobalError('');
      setStaticActive(isStaticMode());
    } catch (err) {
      setGlobalError(err.message || 'Unable to connect to the CivicVote API.');
    } finally {
      setLoadingResults(false);
    }
  }, []);

  useEffect(() => {
    loadResults();
  }, [loadResults]);

  // Restore active session if token exists
  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;
    api
      .getMe()
      .then((res) => {
        setUser(res.user);
        setStaticActive(isStaticMode());
      })
      .catch(() => {
        setStoredToken(null);
        setUser(null);
      });
  }, []);

  const handleAuthSuccess = (token, authenticatedUser) => {
    setStoredToken(token);
    setUser(authenticatedUser);
  };

  const handleLogout = () => {
    setStoredToken(null);
    setUser(null);
  };

  const handleVerifyWithHash = (hash) => {
    setVerifyHashTarget(hash);
    navigateTo('verify');
  };

  const handleResetDemo = () => {
    resetStaticDemoData();
    setUser(null);
    setVerifyHashTarget('');
    loadResults();
    navigateTo('dashboard');
  };

  return (
    <div className="flex min-h-dvh bg-slate-50 text-slate-900">
      <Sidebar
        activePage={activePage}
        onNavigate={navigateTo}
        user={user}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        staticMode={staticActive}
        onResetDemo={handleResetDemo}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activePage={activePage}
          election={resultsData?.election}
          user={user}
          onLogout={handleLogout}
          onOpenMobile={() => setMobileMenuOpen(true)}
          onNavigate={navigateTo}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
          {globalError && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              <strong>Backend Connection Notice:</strong> {globalError}
            </div>
          )}

          {activePage === 'dashboard' && (
            <DashboardPage
              resultsData={resultsData}
              loading={loadingResults}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'vote' && (
            <VotePage
              user={user}
              onAuthSuccess={handleAuthSuccess}
              onUserUpdated={setUser}
              onVoteSuccess={loadResults}
              onNavigate={navigateTo}
              onVerifyWithHash={handleVerifyWithHash}
            />
          )}

          {activePage === 'results' && (
            <ResultsPage
              resultsData={resultsData}
              loading={loadingResults}
              onRefresh={loadResults}
            />
          )}

          {activePage === 'verify' && (
            <VerifyReceiptPage initialHash={verifyHashTarget} />
          )}

          {activePage === 'admin' && (
            <AdminPage
              user={user}
              onAuthSuccess={handleAuthSuccess}
              onElectionChanged={loadResults}
            />
          )}
        </main>

        <footer className="no-print border-t border-slate-200 bg-white px-4 py-4 pb-24 text-center text-xs text-slate-500 lg:px-6 lg:pb-4">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            <span>
              CivicVote India • Online Voting System {staticActive ? '• Static In-Browser Backend Active' : '• Full-Stack Edition'}
            </span>
            {staticActive && (
              <button
                type="button"
                onClick={handleResetDemo}
                className="rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-100"
              >
                Reset Demo Data
              </button>
            )}
          </div>
        </footer>
      </div>

      <MobileBottomNav
        activePage={activePage}
        onNavigate={navigateTo}
        user={user}
      />
    </div>
  );
}
