import { useState } from 'react';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import type { User } from '../store/useStore';

const USERNAME_SUGGESTIONS = [
  'anon_ghost', 'shadow_earn', 'grid_runner', 'watch_earn', 'anon_stack',
  'blur_gain', 'pixel_hustle', 'ghost_loop', 'dark_clip', 'anon_flow',
];

function randomUsername() {
  const base = USERNAME_SUGGESTIONS[Math.floor(Math.random() * USERNAME_SUGGESTIONS.length)];
  return base + '_' + Math.floor(Math.random() * 9000 + 1000);
}

export default function Auth() {
  const { authMode, setAuthMode, setUser, setView, acceptTos } = useStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [tosChecked, setTosChecked] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [suggestion] = useState(randomUsername());

  const isSignup = authMode === 'signup';

  function validate() {
    if (!username.trim()) return 'Username is required';
    if (username.length < 3) return 'Username must be at least 3 characters';
    if (username.length > 24) return 'Username too long';
    if (!/^[a-z0-9_]+$/i.test(username)) return 'Username: letters, numbers, underscore only';
    if (!password) return 'Password is required';
    if (password.length < 6) return 'Password must be at least 6 characters';
    if (isSignup && password !== confirmPassword) return 'Passwords do not match';
    if (isSignup && !tosChecked) return 'You must accept the Terms of Service';
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true);

    // Simulate server round-trip
    await new Promise((r) => setTimeout(r, 1200 + Math.random() * 800));

    const newUser: User = {
      username: username.toLowerCase().trim(),
      fullBalance: isSignup ? 0 : 0.00142 + Math.random() * 0.02,
      withdrawableBalance: isSignup ? 0 : 0,
      pendingFunding: isSignup ? 0 : 0.00142 + Math.random() * 0.02,
      totalAdsWatched: isSignup ? 0 : Math.floor(Math.random() * 80),
      joinedAt: Date.now() - (isSignup ? 0 : Math.random() * 7 * 86400000),
      multiplier: 1,
      todayEarned: isSignup ? 0 : Math.random() * 0.3,
      hourlyEarned: 0,
      sessionEarned: 0,
      lifetimeEarned: isSignup ? 0 : Math.random() * 2,
    };

    if (isSignup) acceptTos();
    setUser(newUser);
    setLoading(false);
    setView('dashboard');
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
        <button
          onClick={() => setView('landing')}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-white transition-colors"
        >
          <span>←</span> Back
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-emerald-500 flex items-center justify-center text-xs font-bold text-black">AG</div>
          <span className="font-display font-bold text-sm text-white">AdGrid</span>
        </div>
        <button
          onClick={() => { setAuthMode(isSignup ? 'login' : 'signup'); setError(''); }}
          className="text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          {isSignup ? 'Log In' : 'Sign Up'}
        </button>
      </div>

      {/* Main */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <motion.div
          key={authMode}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-md"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-2xl mx-auto mb-5">
              {isSignup ? '🕶️' : '⚡'}
            </div>
            <h1 className="text-2xl font-display font-bold text-white mb-2">
              {isSignup ? 'Create Anonymous Account' : 'Welcome Back'}
            </h1>
            <p className="text-gray-500 text-sm">
              {isSignup
                ? 'No email. No phone. No ID required.'
                : 'Enter your credentials to continue earning.'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username */}
            <div>
              <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">Username</label>
              <input
                type="text"
                className="input-field font-mono"
                placeholder={suggestion}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                spellCheck={false}
              />
              {isSignup && (
                <button
                  type="button"
                  onClick={() => setUsername(suggestion)}
                  className="mt-1.5 text-xs text-emerald-500/70 hover:text-emerald-400 transition-colors"
                >
                  Use suggestion: {suggestion}
                </button>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input-field pr-12"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-400 transition-colors text-xs"
                >
                  {showPass ? 'HIDE' : 'SHOW'}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <AnimatePresence>
              {isSignup && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">Confirm Password</label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="input-field"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* ToS */}
            <AnimatePresence>
              {isSignup && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <div className="relative mt-0.5">
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={tosChecked}
                        onChange={(e) => setTosChecked(e.target.checked)}
                      />
                      <div
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                          tosChecked
                            ? 'bg-emerald-500 border-emerald-500'
                            : 'border-gray-600 group-hover:border-gray-400'
                        }`}
                      >
                        {tosChecked && <span className="text-black text-xs font-bold">✓</span>}
                      </div>
                    </div>
                    <span className="text-sm text-gray-400 leading-relaxed">
                      I agree to the{' '}
                      <button
                        type="button"
                        onClick={() => setView('terms')}
                        className="text-emerald-400 hover:underline"
                      >
                        Terms of Service
                      </button>
                      . I understand this platform uses ad revenue sharing (20% user / 80% platform),
                      has a $15 minimum withdrawal, and requires no KYC.
                    </span>
                  </label>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-4 text-base relative overflow-hidden"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  {isSignup ? 'Creating Account...' : 'Signing In...'}
                </span>
              ) : (
                isSignup ? 'Create Account & Start Earning →' : 'Sign In →'
              )}
            </button>
          </form>

          {/* Privacy note */}
          <div className="mt-6 p-4 rounded-xl bg-gray-900 border border-gray-800">
            <div className="flex items-start gap-3">
              <span className="text-lg mt-0.5">🔒</span>
              <div>
                <p className="text-xs text-gray-500 leading-relaxed">
                  <strong className="text-gray-400">Privacy First:</strong> We store only your username and hashed password.
                  No email, no phone, no real name. Ever. Your account is identified only by
                  a secure session token.
                </p>
              </div>
            </div>
          </div>

          {/* Switch mode */}
          <p className="text-center text-sm text-gray-600 mt-6">
            {isSignup ? 'Already have an account? ' : 'No account yet? '}
            <button
              onClick={() => { setAuthMode(isSignup ? 'login' : 'signup'); setError(''); }}
              className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
            >
              {isSignup ? 'Log In' : 'Sign Up Free'}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
