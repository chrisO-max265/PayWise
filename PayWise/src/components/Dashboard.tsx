import { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import AdGrid from './AdGrid';
import InterruptModal from './InterruptModal';
import EarningTicker from './EarningTicker';
import SystemStatus from './SystemStatus';

const MULTIPLIER_OPTIONS = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024];

function formatUSD(n: number): string {
  if (n === 0) return '$0.000000';
  if (n < 0.01) return '$' + n.toFixed(6);
  return '$' + n.toFixed(4);
}

function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  if (h > 0) return `${h}h ${m % 60}m`;
  if (m > 0) return `${m}m ${s % 60}s`;
  return `${s}s`;
}

export default function Dashboard() {
  const {
    user, adSlots, isRunning, multiplier, setMultiplier, setRunning,
    earningHistory, interruptActive, logout, setView,
  } = useStore();

  const [sessionTimer, setSessionTimer] = useState(0);
  const [prevBalance, setPrevBalance] = useState(user?.fullBalance || 0);
  const [balanceFlash, setBalanceFlash] = useState(false);
  const [multiplierCooldown, setMultiplierCooldown] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionStartRef = useRef<number | null>(null);

  useEffect(() => {
    if (isRunning) {
      sessionStartRef.current = sessionStartRef.current ?? Date.now();
      timerRef.current = setInterval(() => {
        setSessionTimer(Date.now() - (sessionStartRef.current || Date.now()));
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      sessionStartRef.current = null;
      setSessionTimer(0);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRunning]);

  // Flash balance on change
  useEffect(() => {
    if (!user) return;
    if (user.fullBalance !== prevBalance) {
      setPrevBalance(user.fullBalance);
      setBalanceFlash(true);
      setTimeout(() => setBalanceFlash(false), 500);
    }
  }, [user?.fullBalance]);

  const handleMultiplierChange = (m: number) => {
    if (multiplierCooldown) return;
    setMultiplier(m);
    if (isRunning) {
      setMultiplierCooldown(true);
      setTimeout(() => setMultiplierCooldown(false), 30000);
    }
  };

  const handleToggle = () => {
    setRunning(!isRunning);
    if (isRunning) sessionStartRef.current = null;
    else sessionStartRef.current = Date.now();
  };

  const playingSlots = adSlots.filter((s) => s.status === 'playing').length;
  const loadingSlots = adSlots.filter((s) => s.status === 'loading').length;

  const withdrawProgress = user ? Math.min((user.withdrawableBalance / 15) * 100, 100) : 0;
  const fullProgress = user ? Math.min((user.fullBalance / 15) * 100, 100) : 0;

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Interrupt Modal */}
      <AnimatePresence>
        {interruptActive && <InterruptModal />}
      </AnimatePresence>

      {/* Earning Ticker */}
      <EarningTicker />

      {/* Top Nav */}
      <header className="glass border-b border-gray-800 sticky top-0 z-40">
        <div className="max-w-screen-2xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded bg-emerald-500 flex items-center justify-center text-xs font-bold text-black">AG</div>
            <span className="font-display font-bold text-sm hidden sm:block">AdGrid</span>
          </div>

          {/* Session stats */}
          <div className="flex items-center gap-4 text-xs text-gray-500">
            {isRunning && (
              <>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-emerald-400 font-mono">{playingSlots} playing</span>
                </span>
                <span className="hidden sm:flex items-center gap-1 font-mono">
                  ⏱ {formatTime(sessionTimer)}
                </span>
              </>
            )}
            <span className="hidden md:block">
              Today: <span className="text-white font-mono">{formatUSD(user.todayEarned)}</span>
            </span>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setView('withdraw')}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              Withdraw
            </button>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-800 border border-gray-700">
              <span className="text-xs text-gray-400 font-mono">{user.username}</span>
            </div>
            <button onClick={logout} className="text-gray-600 hover:text-gray-400 transition-colors p-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-screen-2xl mx-auto w-full px-4 py-6 flex flex-col gap-6">

        {/* Balance Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Earned */}
          <motion.div
            className={`stat-card col-span-1 ${balanceFlash ? 'animate-pulse-glow' : ''}`}
            animate={balanceFlash ? { scale: [1, 1.02, 1] } : {}}
            transition={{ duration: 0.3 }}
          >
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Total Earned</div>
            <div className={`text-xl sm:text-2xl font-mono font-bold ${balanceFlash ? 'text-emerald-400' : 'text-white'} transition-colors`}>
              {formatUSD(user.fullBalance)}
            </div>
            <div className="mt-2 progress-bar">
              <div className="progress-fill" style={{ width: `${fullProgress}%` }} />
            </div>
            <div className="text-xs text-gray-600 mt-1">{fullProgress.toFixed(1)}% to $15 threshold</div>
          </motion.div>

          {/* Withdrawable */}
          <div className="stat-card col-span-1">
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Available to Withdraw</div>
            <div className="text-xl sm:text-2xl font-mono font-bold text-emerald-400">
              {formatUSD(user.withdrawableBalance)}
            </div>
            <div className="mt-2 progress-bar">
              <div className="progress-fill" style={{ width: `${withdrawProgress}%` }} />
            </div>
            <div className="text-xs text-gray-600 mt-1">${(15 - user.withdrawableBalance).toFixed(4)} until min. withdrawal</div>
          </div>

          {/* Pending Funding */}
          <div className="stat-card col-span-1">
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Pending Transfer</div>
            <div className="text-xl sm:text-2xl font-mono font-bold text-amber-400">
              {formatUSD(user.pendingFunding)}
            </div>
            <div className="text-xs text-gray-600 mt-2">
              Funds to sub-wallet when ${(25 - user.pendingFunding % 25).toFixed(4)} more earned
            </div>
          </div>

          {/* Session */}
          <div className="stat-card col-span-1">
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">This Session</div>
            <div className="text-xl sm:text-2xl font-mono font-bold text-blue-400">
              {formatUSD(user.sessionEarned)}
            </div>
            <div className="text-xs text-gray-600 mt-2">
              {user.totalAdsWatched} ads confirmed
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="glass-bright rounded-xl p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* START/STOP */}
            <button
              onClick={handleToggle}
              disabled={interruptActive}
              className={`px-8 py-3 rounded-xl font-display font-bold text-base transition-all duration-300 shrink-0 ${
                isRunning
                  ? 'bg-red-500/20 border border-red-500/50 text-red-400 hover:bg-red-500/30'
                  : 'btn-primary'
              } ${interruptActive ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isRunning ? '⏹ STOP' : '▶ START'}
            </button>

            {/* Multiplier selector */}
            <div className="flex-1 w-full">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs text-gray-500 uppercase tracking-wider">Multiplier</span>
                <span className="tag tag-green">{multiplier}x</span>
                {multiplierCooldown && (
                  <span className="tag tag-yellow">30s cooldown</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {MULTIPLIER_OPTIONS.map((m) => (
                  <button
                    key={m}
                    onClick={() => handleMultiplierChange(m)}
                    disabled={multiplierCooldown && isRunning}
                    className={`multiplier-btn px-3 py-1.5 rounded-lg text-sm font-mono font-semibold border transition-all ${
                      multiplier === m
                        ? 'bg-emerald-500 border-emerald-500 text-black shadow-lg shadow-emerald-500/30'
                        : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white'
                    } ${multiplierCooldown && isRunning && multiplier !== m ? 'opacity-40 cursor-not-allowed' : ''}`}
                  >
                    {m}x
                  </button>
                ))}
              </div>
              <div className="mt-2 text-xs text-gray-600">
                {multiplier}x slots → ~{formatUSD(multiplier * 0.0006)}/cycle · {(multiplier * 15 / 60).toFixed(1)} min avg cycle
              </div>
            </div>
          </div>
        </div>

        {/* Ad Grid */}
        <AnimatePresence>
          {isRunning && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-bright rounded-xl p-4 overflow-hidden"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-white">Ad Grid</span>
                  <span className="tag tag-green animate-pulse">LIVE</span>
                  <span className="text-xs text-gray-500">{playingSlots} playing · {loadingSlots} loading</span>
                </div>
                <div className="flex gap-3 text-xs text-gray-600">
                  <span>Session: {formatUSD(user.sessionEarned)}</span>
                </div>
              </div>
              <AdGrid />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Not running placeholder */}
        {!isRunning && (
          <div className="flex-1 flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 rounded-2xl bg-gray-800 border border-gray-700 flex items-center justify-center text-4xl mb-6">
              ▶
            </div>
            <h3 className="text-xl font-display font-bold text-white mb-2">Ready to Earn</h3>
            <p className="text-gray-500 text-sm max-w-sm mb-6">
              Select your multiplier above and click START to begin loading ads into your grid.
              Each completed ad credits your balance instantly.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-gray-700">
              <span>✓ No tab switching penalty while active</span>
              <span>✓ Server-verified earnings</span>
              <span>✓ Instant balance updates</span>
            </div>
          </div>
        )}

        {/* Bottom row: earning history + rate limits */}
        <div className="grid lg:grid-cols-2 gap-4">
          {/* Earning History */}
          <div className="glass-bright rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white">Recent Earnings</h3>
              {earningHistory.length > 0 && (
                <span className="tag tag-green">{earningHistory.length} confirmed</span>
              )}
            </div>
            {earningHistory.length === 0 ? (
              <div className="text-center py-8 text-gray-600 text-sm">
                No earnings yet. Hit START to begin.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                <AnimatePresence initial={false}>
                  {earningHistory.slice(0, 20).map((ev) => (
                    <motion.div
                      key={ev.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-gray-800/50 border border-gray-800"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span className="text-xs text-gray-400 font-mono">Slot #{ev.slotId + 1}</span>
                        <span className="text-xs text-gray-600">{ev.network}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-600">
                          {new Date(ev.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                        <span className="text-xs font-mono font-bold text-emerald-400">+{formatUSD(ev.amount)}</span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Rate Limits & Info */}
          <div className="glass-bright rounded-xl p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Session Limits</h3>
            <div className="space-y-3">
              <LimitBar label="Hourly Earnings" current={user.hourlyEarned} max={2} unit="$" />
              <LimitBar label="Daily Earnings" current={user.todayEarned} max={20} unit="$" />
              <LimitBar label="Today's Ads" current={user.totalAdsWatched % 200} max={200} unit="" />
            </div>
            <div className="mt-5 space-y-2 text-xs text-gray-600">
              <div className="flex items-center justify-between py-2 border-t border-gray-800">
                <span>Min. Withdrawal</span>
                <span className="text-white font-mono">$15.00</span>
              </div>
              <div className="flex items-center justify-between py-2 border-t border-gray-800">
                <span>Batch Funding Threshold</span>
                <span className="text-white font-mono">$25.00</span>
              </div>
              <div className="flex items-center justify-between py-2 border-t border-gray-800">
                <span>Max Withdrawals/Day</span>
                <span className="text-white font-mono">3</span>
              </div>
              <div className="flex items-center justify-between py-2 border-t border-gray-800">
                <span>Your Revenue Share</span>
                <span className="text-emerald-400 font-mono font-bold">20%</span>
              </div>
            </div>
          </div>
        </div>

        {/* System Status */}
        <SystemStatus />

      </div>
    </div>
  );
}

function LimitBar({ label, current, max, unit }: { label: string; current: number; max: number; unit: string }) {
  const pct = Math.min((current / max) * 100, 100);
  const color = pct > 80 ? '#ef4444' : pct > 60 ? '#f59e0b' : '#10b981';

  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-gray-500">{label}</span>
        <span className="text-gray-400 font-mono">
          {unit}{current.toFixed(4)} / {unit}{max}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-gray-800 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}
