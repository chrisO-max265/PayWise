import { create } from 'zustand';

export type AppView = 'landing' | 'auth' | 'dashboard' | 'withdraw' | 'terms';
export type AuthMode = 'login' | 'signup';
export type AdSlotStatus = 'idle' | 'loading' | 'playing' | 'completed' | 'error';

export interface AdSlot {
  id: number;
  sessionId: string;
  adUnitId: string;
  status: AdSlotStatus;
  network: string;
  progress: number; // 0-100
  duration: number; // seconds
  elapsed: number;
  earningThisCycle: number;
}

export interface EarningEvent {
  id: string;
  amount: number;
  timestamp: number;
  slotId: number;
  network: string;
}

export interface User {
  username: string;
  fullBalance: number;
  withdrawableBalance: number;
  pendingFunding: number;
  totalAdsWatched: number;
  joinedAt: number;
  multiplier: number;
  todayEarned: number;
  hourlyEarned: number;
  sessionEarned: number;
  lifetimeEarned: number;
}

interface AppState {
  view: AppView;
  authMode: AuthMode;
  user: User | null;
  adSlots: AdSlot[];
  isRunning: boolean;
  multiplier: number;
  earningHistory: EarningEvent[];
  interruptActive: boolean;
  interruptAnswered: boolean;
  withdrawalStatus: 'idle' | 'pending' | 'success' | 'error';
  withdrawalMessage: string;
  tosAccepted: boolean;
  sessionStartTime: number | null;

  // Actions
  setView: (view: AppView) => void;
  setAuthMode: (mode: AuthMode) => void;
  setUser: (user: User) => void;
  setMultiplier: (n: number) => void;
  setRunning: (running: boolean) => void;
  updateSlot: (id: number, updates: Partial<AdSlot>) => void;
  initSlots: (count: number) => void;
  addEarning: (event: EarningEvent) => void;
  creditUser: (amount: number, slotId: number, network: string) => void;
  setInterrupt: (active: boolean) => void;
  answerInterrupt: () => void;
  setWithdrawalStatus: (status: 'idle' | 'pending' | 'success' | 'error', message?: string) => void;
  acceptTos: () => void;
  logout: () => void;
}

const AD_NETWORKS = ['ayeT-Studios', 'AppLixir', 'ExoClick', 'AADS', 'AdMaven'];

function generateSessionId(): string {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}

function generateAdUnitId(): string {
  return 'AU-' + Math.random().toString(36).slice(2, 8).toUpperCase();
}

function createSlot(id: number): AdSlot {
  return {
    id,
    sessionId: generateSessionId(),
    adUnitId: generateAdUnitId(),
    status: 'idle',
    network: AD_NETWORKS[id % AD_NETWORKS.length],
    progress: 0,
    duration: 15 + Math.floor(Math.random() * 16), // 15-30s
    elapsed: 0,
    earningThisCycle: 0,
  };
}

export const useStore = create<AppState>((set, get) => ({
  view: 'landing',
  authMode: 'signup',
  user: null,
  adSlots: [],
  isRunning: false,
  multiplier: 1,
  earningHistory: [],
  interruptActive: false,
  interruptAnswered: true,
  withdrawalStatus: 'idle',
  withdrawalMessage: '',
  tosAccepted: false,
  sessionStartTime: null,

  setView: (view) => set({ view }),
  setAuthMode: (authMode) => set({ authMode }),
  setUser: (user) => set({ user }),

  setMultiplier: (n) => {
    set({ multiplier: n });
    const { isRunning } = get();
    if (isRunning) {
      get().initSlots(n);
    }
  },

  setRunning: (running) => {
    set({ isRunning: running, sessionStartTime: running ? Date.now() : null });
    if (running) {
      get().initSlots(get().multiplier);
    } else {
      set({ adSlots: [] });
    }
  },

  updateSlot: (id, updates) =>
    set((state) => ({
      adSlots: state.adSlots.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    })),

  initSlots: (count) => {
    const slots = Array.from({ length: count }, (_, i) => createSlot(i));
    set({ adSlots: slots });
  },

  addEarning: (event) =>
    set((state) => ({
      earningHistory: [event, ...state.earningHistory].slice(0, 100),
    })),

  creditUser: (amount, slotId, network) => {
    const { user } = get();
    if (!user) return;

    const newFull = user.fullBalance + amount;
    const newPending = user.pendingFunding + amount;
    let newWithdrawable = user.withdrawableBalance;
    let finalPending = newPending;

    // Batch funding: every $25 pending → fund sub-wallet
    if (newPending >= 25) {
      const batches = Math.floor(newPending / 25);
      newWithdrawable += batches * 25;
      finalPending = newPending - batches * 25;
    }

    const newUser: User = {
      ...user,
      fullBalance: parseFloat(newFull.toFixed(6)),
      withdrawableBalance: parseFloat(newWithdrawable.toFixed(6)),
      pendingFunding: parseFloat(finalPending.toFixed(6)),
      totalAdsWatched: user.totalAdsWatched + 1,
      todayEarned: parseFloat((user.todayEarned + amount).toFixed(6)),
      hourlyEarned: parseFloat((user.hourlyEarned + amount).toFixed(6)),
      sessionEarned: parseFloat((user.sessionEarned + amount).toFixed(6)),
      lifetimeEarned: parseFloat((user.lifetimeEarned + amount).toFixed(6)),
    };

    const event: EarningEvent = {
      id: Math.random().toString(36).slice(2),
      amount,
      timestamp: Date.now(),
      slotId,
      network,
    };

    set({ user: newUser });
    get().addEarning(event);
  },

  setInterrupt: (active) => set({ interruptActive: active, interruptAnswered: !active }),
  answerInterrupt: () => set({ interruptActive: false, interruptAnswered: true }),

  setWithdrawalStatus: (status, message = '') =>
    set({ withdrawalStatus: status, withdrawalMessage: message }),

  acceptTos: () => set({ tosAccepted: true }),

  logout: () =>
    set({
      user: null,
      view: 'landing',
      adSlots: [],
      isRunning: false,
      multiplier: 1,
      earningHistory: [],
      interruptActive: false,
      interruptAnswered: true,
      withdrawalStatus: 'idle',
      sessionStartTime: null,
    }),
}));
