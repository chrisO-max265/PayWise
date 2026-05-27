import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';

function formatUSD(n: number): string {
  if (n < 0.01) return '+$' + n.toFixed(6);
  return '+$' + n.toFixed(4);
}

export default function EarningTicker() {
  const { earningHistory } = useStore();
  const [visible, setVisible] = useState<typeof earningHistory>([]);

  useEffect(() => {
    if (earningHistory.length === 0) return;
    const latest = earningHistory[0];
    setVisible((v) => [latest, ...v].slice(0, 5));
  }, [earningHistory.length, earningHistory[0]?.id]);

  if (visible.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 space-y-2 pointer-events-none">
      <AnimatePresence>
        {visible.slice(0, 3).map((ev) => (
          <motion.div
            key={ev.id}
            initial={{ opacity: 0, x: 60, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.9 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl glass border border-emerald-500/30 shadow-lg shadow-emerald-500/10"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="text-xs text-gray-400">Slot #{ev.slotId + 1}</span>
            <span className="text-xs text-gray-600">·</span>
            <span className="text-xs text-gray-500">{ev.network}</span>
            <span className="text-sm font-mono font-bold text-emerald-400">{formatUSD(ev.amount)}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
