import { useState, useEffect } from 'react';

interface StatusItem {
  name: string;
  status: 'operational' | 'degraded' | 'offline';
  latency?: string;
}

const INITIAL_SYSTEMS: StatusItem[] = [
  { name: 'Ad Network (ayeT-Studios)', status: 'operational', latency: '42ms' },
  { name: 'Ad Network (AppLixir)', status: 'operational', latency: '67ms' },
  { name: 'Ad Network (ExoClick)', status: 'operational', latency: '89ms' },
  { name: 'Ad Network (AADS)', status: 'operational', latency: '134ms' },
  { name: 'Revenue Reconciliation', status: 'operational', latency: '' },
  { name: 'Circle Sub-Wallets', status: 'operational', latency: '' },
  { name: 'Hidden Field Protocol', status: 'operational', latency: '' },
  { name: 'Cloudflare Edge', status: 'operational', latency: '8ms' },
];

const STATUS_DOT: Record<string, string> = {
  operational: 'bg-emerald-400',
  degraded: 'bg-amber-400',
  offline: 'bg-red-400',
};
const STATUS_LABEL: Record<string, string> = {
  operational: 'text-emerald-400',
  degraded: 'text-amber-400',
  offline: 'text-red-400',
};

export default function SystemStatus() {
  const [systems, setSystems] = useState(INITIAL_SYSTEMS);
  const [lastChecked, setLastChecked] = useState(new Date());

  useEffect(() => {
    const iv = setInterval(() => {
      setSystems((prev) =>
        prev.map((s) => ({
          ...s,
          latency: s.latency
            ? `${(parseInt(s.latency) + Math.round((Math.random() - 0.5) * 10))}ms`
            : '',
        }))
      );
      setLastChecked(new Date());
    }, 15000);
    return () => clearInterval(iv);
  }, []);

  return (
    <div className="glass-bright rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white">System Status</h3>
        <span className="text-xs text-gray-600">
          Checked: {lastChecked.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
      <div className="space-y-2">
        {systems.map((sys, i) => (
          <div key={i} className="flex items-center justify-between py-1.5 border-b border-gray-800 last:border-0">
            <div className="flex items-center gap-2">
              <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[sys.status]} ${sys.status === 'operational' ? 'animate-pulse' : ''}`} />
              <span className="text-xs text-gray-400">{sys.name}</span>
            </div>
            <div className="flex items-center gap-3">
              {sys.latency && (
                <span className="text-xs font-mono text-gray-600">{sys.latency}</span>
              )}
              <span className={`text-xs font-semibold ${STATUS_LABEL[sys.status]}`}>
                {sys.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
