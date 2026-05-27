import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store/useStore';
import { motion } from 'framer-motion';

const TICKER_ITEMS = [
  { user: 'anon_k7x', amount: '$0.61', multiplier: '1024x' },
  { user: 'ghost_m2p', amount: '$0.04', multiplier: '64x' },
  { user: 'user_9qw', amount: '$0.12', multiplier: '256x' },
  { user: 'shadow_3t', amount: '$0.61', multiplier: '1024x' },
  { user: 'anon_fx8', amount: '$0.02', multiplier: '32x' },
  { user: 'user_7yz', amount: '$0.61', multiplier: '1024x' },
  { user: 'ghost_k1j', amount: '$0.08', multiplier: '128x' },
  { user: 'anon_b4r', amount: '$0.61', multiplier: '1024x' },
];

const MULTIPLIERS_DEMO = [1, 4, 16, 64, 256, 1024];

const STATS = [
  { label: 'Active Users', value: '2,847' },
  { label: 'Paid Out (USDC)', value: '$41,220' },
  { label: 'Ads Served Today', value: '1.2M' },
  { label: 'Avg. Earn/Day', value: '$3.40' },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Sign Up Anonymously',
    desc: 'No email. No phone. No ID. Just pick a username and password. You\'re in.',
    icon: '🕶️',
  },
  {
    step: '02',
    title: 'Start Watching Ads',
    desc: 'Hit START. Video ads load across your multiplier grid. Each completed ad earns you USDC.',
    icon: '▶️',
  },
  {
    step: '03',
    title: 'Multiply Your Slots',
    desc: 'Scale from 1x to 1024x simultaneous ad containers. More slots = more earnings per minute.',
    icon: '⚡',
  },
  {
    step: '04',
    title: 'Withdraw to Your Wallet',
    desc: 'Hit $15 minimum, provide your wallet address, receive USDC directly. No middleman.',
    icon: '💸',
  },
];

const NETWORKS = ['ayeT-Studios', 'AppLixir', 'ExoClick', 'AADS', 'AdMaven', 'Adshares'];

export default function Landing() {
  const { setView, setAuthMode } = useStore();
  const [liveCount, setLiveCount] = useState(2847);
  const [livePayout, setLivePayout] = useState(41220.5);
  const tickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveCount((c) => c + Math.floor(Math.random() * 3));
      setLivePayout((p) => parseFloat((p + Math.random() * 0.06).toFixed(2)));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const goAuth = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setView('auth');
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white overflow-x-hidden">
      {/* Live Ticker */}
      <div className="bg-gray-900 border-b border-gray-800 py-2 overflow-hidden">
        <div className="flex gap-0">
          <div className="animate-ticker flex gap-8 whitespace-nowrap" ref={tickerRef}>
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
              <span key={i} className="text-xs flex items-center gap-2 text-gray-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
                <span className="text-gray-500">{item.user}</span>
                <span className="text-emerald-400 font-mono font-bold">+{item.amount}</span>
                <span className="text-gray-600">@ {item.multiplier}</span>
                <span className="text-gray-700 mx-2">|</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="sticky top-0 z-50 glass border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center font-bold text-black text-sm">
              AG
            </div>
            <span className="font-display font-bold text-lg">AdGrid</span>
            <span className="tag tag-green hidden sm:inline-flex">BETA</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => goAuth('login')}
              className="btn-secondary px-4 py-2 text-sm"
            >
              Log In
            </button>
            <button
              onClick={() => goAuth('signup')}
              className="btn-primary px-5 py-2 text-sm"
            >
              Start Earning →
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-emerald-500/5 blur-[120px]" />
          <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-blue-500/5 blur-[80px]" />
        </div>

        <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-8">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{liveCount.toLocaleString()} users earning right now</span>
            </div>

            <h1 className="text-5xl sm:text-7xl font-display font-black leading-tight mb-6">
              Watch Ads.
              <br />
              <span className="text-emerald-400">Earn USDC.</span>
              <br />
              Stay Anonymous.
            </h1>

            <p className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
              Load up to <strong className="text-white">1024 simultaneous ad slots</strong> and earn 20% of every
              impression. No KYC. No email. No identity. Just earnings.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <button
                onClick={() => goAuth('signup')}
                className="btn-primary px-8 py-4 text-base w-full sm:w-auto"
              >
                Create Account — It's Free →
              </button>
              <button
                onClick={() => goAuth('login')}
                className="btn-secondary px-8 py-4 text-base w-full sm:w-auto"
              >
                Already have an account
              </button>
            </div>

            {/* Live stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto">
              {STATS.map((stat, i) => (
                <div key={i} className="stat-card text-center">
                  <div className="text-2xl font-display font-bold text-white mb-1">
                    {i === 0 ? liveCount.toLocaleString() : i === 1 ? `$${livePayout.toFixed(0)}` : stat.value}
                  </div>
                  <div className="text-xs text-gray-500 uppercase tracking-wider">{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Ad Grid Demo */}
      <section className="py-20 bg-gray-900/50 border-y border-gray-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">
              The Multiplier Grid
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Every cell is a live ad slot. Each completed ad credits your balance instantly.
              Scale to 1024 simultaneously.
            </p>
          </div>

          {/* 4x4 Demo Grid */}
          <div className="max-w-2xl mx-auto">
            <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
              {Array.from({ length: 16 }).map((_, i) => (
                <DemoAdSlot key={i} index={i} />
              ))}
            </div>
            <div className="mt-4 flex items-center justify-center gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500" /> Playing
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-amber-500" /> Loading
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-gray-700" /> Idle
              </span>
            </div>
          </div>

          {/* Multiplier scale showcase */}
          <div className="mt-12 grid grid-cols-3 sm:grid-cols-6 gap-3 max-w-2xl mx-auto">
            {MULTIPLIERS_DEMO.map((m) => (
              <div key={m} className="text-center">
                <div
                  className={`rounded-lg border py-3 px-2 font-display font-bold text-sm ${
                    m === 1024
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400'
                      : 'border-gray-700 bg-gray-800/50 text-gray-300'
                  }`}
                >
                  {m}x
                </div>
                <div className="text-xs text-gray-600 mt-1.5">
                  ${(m * 0.0006).toFixed(4)}/cycle
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">How It Works</h2>
            <p className="text-gray-400">Four steps from zero to earning.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="stat-card"
              >
                <div className="text-3xl mb-4">{item.icon}</div>
                <div className="text-xs font-mono text-emerald-500 mb-2">{item.step}</div>
                <h3 className="font-display font-bold text-lg mb-3">{item.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Revenue Split */}
      <section className="py-20 bg-gray-900/50 border-y border-gray-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">
                The 80/20 Split
              </h2>
              <p className="text-gray-400">Transparent. Immutable. Every impression.</p>
            </div>

            <div className="glass-bright rounded-2xl p-8">
              <div className="flex items-center gap-4 mb-8">
                <div className="flex-1">
                  <div className="h-12 rounded-xl bg-gray-800 overflow-hidden flex">
                    <div
                      className="h-full bg-gradient-to-r from-gray-600 to-gray-500 flex items-center justify-center text-sm font-bold"
                      style={{ width: '80%' }}
                    >
                      Platform 80%
                    </div>
                    <div
                      className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 flex items-center justify-center text-sm font-bold text-black"
                      style={{ width: '20%' }}
                    >
                      You
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-6 text-center">
                <div className="p-4 rounded-xl bg-gray-800/50 border border-gray-700">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">CPM (avg)</div>
                  <div className="text-2xl font-mono font-bold text-white">$3.00</div>
                  <div className="text-xs text-gray-600 mt-1">per 1000 impressions</div>
                </div>
                <div className="p-4 rounded-xl bg-gray-800/50 border border-gray-700">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">Your Cut</div>
                  <div className="text-2xl font-mono font-bold text-emerald-400">$0.0006</div>
                  <div className="text-xs text-gray-600 mt-1">per completed ad</div>
                </div>
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                  <div className="text-xs text-emerald-500 uppercase tracking-wider mb-2">At 1024x</div>
                  <div className="text-2xl font-mono font-bold text-emerald-400">$0.614</div>
                  <div className="text-xs text-emerald-600 mt-1">per full cycle</div>
                </div>
              </div>

              <div className="mt-6 p-4 rounded-xl bg-amber-500/5 border border-amber-500/20">
                <p className="text-xs text-amber-400/80 text-center">
                  💡 Even at Nigerian CPM ($0.067): 1024x earns ~$0.014/cycle. Platform keeps ~$0.055. Everyone profits.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy & Security */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">
              Built for Privacy
            </h2>
            <p className="text-gray-400 max-w-lg mx-auto">
              Zero identity. Maximum security. Your anonymity is non-negotiable.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: '🕶️', title: 'No KYC Ever', desc: 'Username and password only. We never ask for your name, email, phone, or ID.' },
              { icon: '🔐', title: 'Server-Side Truth', desc: 'All balances and validations happen server-side. The client is a display terminal.' },
              { icon: '🌍', title: 'Geo-Private', desc: 'We don\'t share your location data. Region configs are server-only.' },
              { icon: '⚡', title: 'USDC Payouts', desc: 'Receive directly to your crypto wallet. No bank. No wire. No paper trail.' },
              { icon: '🛡️', title: 'Hidden Validation', desc: 'Every request is validated with rotating hidden fields. Bots can\'t fake it.' },
              { icon: '🔒', title: 'Encrypted Couriers', desc: 'Blind encrypted tokens keep session integrity without exposing your identity.' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                viewport={{ once: true }}
                className="p-6 rounded-xl bg-gray-900 border border-gray-800 hover:border-gray-600 transition-colors"
              >
                <div className="text-2xl mb-3">{item.icon}</div>
                <h3 className="font-display font-semibold text-base mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Ad Networks */}
      <section className="py-16 bg-gray-900/30 border-y border-gray-800">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-xs text-gray-600 uppercase tracking-widest mb-6">Ad Networks Integrated</p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            {NETWORKS.map((n) => (
              <div key={n} className="px-5 py-2 rounded-full bg-gray-800 border border-gray-700 text-sm text-gray-400 font-medium">
                {n}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-4xl sm:text-5xl font-display font-black mb-6">
            Ready to Start Earning?
          </h2>
          <p className="text-gray-400 text-lg mb-10">
            No bank account. No paperwork. No waiting. Sign up in 30 seconds.
          </p>
          <button
            onClick={() => goAuth('signup')}
            className="btn-primary px-10 py-5 text-lg"
          >
            Create Free Account →
          </button>
          <p className="text-xs text-gray-700 mt-6">
            By signing up, you agree to our Terms of Service. Nigeria-region only.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-emerald-500 flex items-center justify-center text-xs font-bold text-black">AG</div>
            <span className="text-sm text-gray-600">AdGrid © 2025</span>
          </div>
          <div className="flex items-center gap-6 text-xs text-gray-700">
            <button onClick={() => setView('terms')} className="hover:text-gray-400 transition-colors">Terms of Service</button>
            <span>Minimum Withdrawal: $15 USDC</span>
            <span>20% user share</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function DemoAdSlot({ index }: { index: number }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing'>(() => {
    const r = Math.random();
    return r > 0.6 ? 'playing' : r > 0.3 ? 'loading' : 'idle';
  });
  const [progress, setProgress] = useState(() => Math.random() * 80);

  useEffect(() => {
    const interval = setInterval(() => {
      if (status === 'playing') {
        setProgress((p) => {
          if (p >= 100) {
            setTimeout(() => {
              setStatus('loading');
              setProgress(0);
              setTimeout(() => setStatus('playing'), 1500 + Math.random() * 2000);
            }, 300);
            return 100;
          }
          return p + 2 + Math.random() * 3;
        });
      }
    }, 200 + index * 17);
    return () => clearInterval(interval);
  }, [status, index]);

  const borderColor =
    status === 'playing' ? 'border-emerald-500/60' :
    status === 'loading' ? 'border-amber-500/60' :
    'border-gray-800';

  const dotColor =
    status === 'playing' ? 'bg-emerald-400' :
    status === 'loading' ? 'bg-amber-400' :
    'bg-gray-700';

  return (
    <div className={`rounded-lg border ${borderColor} bg-gray-900 aspect-video relative overflow-hidden`}>
      {status === 'loading' && (
        <div className="absolute inset-0 shimmer-bg" />
      )}
      {status === 'playing' && (
        <>
          <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900" />
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-800">
            <div
              className="h-full bg-emerald-500 transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </>
      )}
      <div className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${dotColor} ${status === 'playing' ? 'animate-pulse' : ''}`} />
    </div>
  );
}
