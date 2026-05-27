import { useEffect, useRef, useCallback } from 'react';
import { useStore } from '../store/useStore';
import type { AdSlot } from '../store/useStore';

const AD_NETWORKS = ['ayeT-Studios', 'AppLixir', 'ExoClick', 'AADS', 'AdMaven'];
const CPM_RATES: Record<string, number> = {
  'ayeT-Studios': 2.8,
  'AppLixir': 3.0,
  'ExoClick': 2.5,
  'AADS': 1.2,
  'AdMaven': 2.1,
};

const NETWORK_COLORS: Record<string, string> = {
  'ayeT-Studios': '#f59e0b',
  'AppLixir': '#3b82f6',
  'ExoClick': '#8b5cf6',
  'AADS': '#f97316',
  'AdMaven': '#ec4899',
};

// Per-impression user earning = CPM / 1000 * 0.20
function calcEarning(network: string): number {
  const cpm = CPM_RATES[network] || 2.0;
  return parseFloat(((cpm / 1000) * 0.2).toFixed(6));
}

function getGridColumns(count: number): number {
  if (count === 1) return 1;
  if (count <= 4) return 2;
  if (count <= 9) return 3;
  if (count <= 16) return 4;
  if (count <= 36) return 6;
  if (count <= 64) return 8;
  if (count <= 144) return 12;
  if (count <= 256) return 16;
  if (count <= 576) return 24;
  return 32;
}

export default function AdGrid() {
  const { adSlots, isRunning, updateSlot, creditUser, setInterrupt, multiplier } = useStore();
  const intervalsRef = useRef<Map<number, ReturnType<typeof setInterval>>>(new Map());
  const interruptTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runSlot = useCallback((slot: AdSlot) => {
    const existing = intervalsRef.current.get(slot.id);
    if (existing) clearInterval(existing);

    // Loading phase: 1-3 seconds
    updateSlot(slot.id, { status: 'loading', progress: 0, elapsed: 0 });

    const loadTime = 800 + Math.random() * 2200;

    setTimeout(() => {
      if (!useStore.getState().isRunning) return;
      updateSlot(slot.id, { status: 'playing', progress: 0, elapsed: 0 });

      const duration = 15 + Math.floor(Math.random() * 16); // 15-30s
      const network = AD_NETWORKS[slot.id % AD_NETWORKS.length];
      updateSlot(slot.id, { duration, network });

      let elapsed = 0;
      const tick = 250; // ms per tick

      const interval = setInterval(() => {
        if (!useStore.getState().isRunning) {
          clearInterval(interval);
          return;
        }

        elapsed += tick / 1000;
        const progress = Math.min((elapsed / duration) * 100, 100);
        updateSlot(slot.id, {
          elapsed: parseFloat(elapsed.toFixed(1)),
          progress,
        });

        if (elapsed >= duration) {
          clearInterval(interval);
          intervalsRef.current.delete(slot.id);

          // Ad completed — credit user
          const earning = calcEarning(network);
          updateSlot(slot.id, {
            status: 'completed',
            progress: 100,
            earningThisCycle: earning,
          });

          creditUser(earning, slot.id, network);

          // Restart after short pause
          setTimeout(() => {
            if (useStore.getState().isRunning) {
              const currentSlots = useStore.getState().adSlots;
              const currentSlot = currentSlots.find((s) => s.id === slot.id);
              if (currentSlot) runSlot(currentSlot);
            }
          }, 500 + Math.random() * 1000);
        }
      }, tick);

      intervalsRef.current.set(slot.id, interval);
    }, loadTime);
  }, [updateSlot, creditUser]);

  // Start all slots when running
  useEffect(() => {
    if (!isRunning || adSlots.length === 0) return;

    // Stagger slot starts
    adSlots.forEach((slot, i) => {
      setTimeout(() => {
        if (useStore.getState().isRunning) {
          runSlot(slot);
        }
      }, i * 80);
    });

    // Schedule random interrupt
    const scheduleInterrupt = () => {
      const delay = 45000 + Math.random() * 90000; // 45-135 seconds
      interruptTimerRef.current = setTimeout(() => {
        if (useStore.getState().isRunning) {
          setInterrupt(true);
        }
      }, delay);
    };
    scheduleInterrupt();

    return () => {
      intervalsRef.current.forEach((iv) => clearInterval(iv));
      intervalsRef.current.clear();
      if (interruptTimerRef.current) clearTimeout(interruptTimerRef.current);
    };
  }, [isRunning, adSlots.length, runSlot, setInterrupt]);

  // Stop all when not running
  useEffect(() => {
    if (!isRunning) {
      intervalsRef.current.forEach((iv) => clearInterval(iv));
      intervalsRef.current.clear();
      if (interruptTimerRef.current) clearTimeout(interruptTimerRef.current);
    }
  }, [isRunning]);

  if (!isRunning || adSlots.length === 0) return null;

  const cols = getGridColumns(multiplier);
  const slotSize = Math.max(40, Math.min(200, Math.floor(1200 / cols)));

  return (
    <div className="w-full overflow-auto">
      <div
        className="grid gap-1 mx-auto"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          maxWidth: multiplier <= 16 ? '100%' : '100%',
        }}
      >
        {adSlots.map((slot) => (
          <AdSlotCell key={slot.id} slot={slot} size={slotSize} cols={cols} />
        ))}
      </div>
    </div>
  );
}

function AdSlotCell({ slot, size: _size, cols }: { slot: AdSlot; size: number; cols: number }) {
  const isSmall = cols >= 12;
  const isTiny = cols >= 24;

  const borderColor =
    slot.status === 'playing' ? '#10b981' :
    slot.status === 'loading' ? '#f59e0b' :
    slot.status === 'completed' ? '#34d399' :
    slot.status === 'error' ? '#ef4444' :
    '#1f2937';

  const networkColor = NETWORK_COLORS[slot.network] || '#9ca3af';

  return (
    <div
      className="relative overflow-hidden rounded bg-gray-900 flex flex-col"
      style={{
        aspectRatio: '16/9',
        border: `1px solid ${borderColor}`,
        boxShadow: slot.status === 'playing' ? `0 0 6px ${borderColor}40` : undefined,
        transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
      }}
    >
      {/* Loading shimmer */}
      {slot.status === 'loading' && (
        <div className="absolute inset-0 shimmer-bg" />
      )}

      {/* Playing content */}
      {(slot.status === 'playing' || slot.status === 'completed') && (
        <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900" />
      )}

      {/* Network color strip */}
      {!isTiny && slot.status !== 'idle' && (
        <div
          className="absolute top-0 left-0 right-0 h-0.5"
          style={{ background: networkColor }}
        />
      )}

      {/* Status dot */}
      <div
        className={`absolute top-1 right-1 rounded-full ${slot.status === 'playing' ? 'animate-pulse' : ''}`}
        style={{
          width: isTiny ? '4px' : '6px',
          height: isTiny ? '4px' : '6px',
          background: borderColor,
        }}
      />

      {/* Info (only shown when not tiny) */}
      {!isSmall && (
        <div className="absolute inset-x-0 bottom-0 p-1.5 flex flex-col gap-0.5">
          {/* Progress bar */}
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${slot.progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-mono text-gray-600" style={{ fontSize: '8px' }}>
              {slot.sessionId}
            </span>
            <span className="font-mono text-emerald-600" style={{ fontSize: '8px' }}>
              {slot.status === 'playing' ? `${slot.elapsed.toFixed(0)}s` : slot.status.toUpperCase()}
            </span>
          </div>
        </div>
      )}

      {/* Minimal: just progress bar for medium grids */}
      {isSmall && !isTiny && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-800">
          <div
            className="h-full"
            style={{
              width: `${slot.progress}%`,
              background: borderColor,
              transition: 'width 0.25s linear',
            }}
          />
        </div>
      )}

      {/* Tiny: just colored border, no content */}
    </div>
  );
}
