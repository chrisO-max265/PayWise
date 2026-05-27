import { useState } from 'react';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';

const MIN_WITHDRAWAL = 15;

function formatUSD(n: number): string {
  return '$' + n.toFixed(4);
}

export default function Withdraw() {
  const { user, setUser, setView, withdrawalStatus, withdrawalMessage, setWithdrawalStatus } = useStore();
  const [address, setAddress] = useState('');
  const [network, setNetwork] = useState<'polygon' | 'arbitrum' | 'ethereum'>('polygon');
  const [confirmed, setConfirmed] = useState(false);

  const networkFees: Record<string, number> = {
    polygon: 0.01,
    arbitrum: 0.05,
    ethereum: 2.50,
  };

  const fee = networkFees[network];
  const available = user?.withdrawableBalance || 0;
  const canWithdraw = available >= MIN_WITHDRAWAL;
  const netReceive = Math.max(0, available - fee);

  const isValidAddress = address.startsWith('0x') && address.length === 42;

  async function handleWithdraw(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !canWithdraw || !isValidAddress || !confirmed) return;

    setWithdrawalStatus('pending');

    await new Promise((r) => setTimeout(r, 2500 + Math.random() * 1500));

    // Simulate success
    const newUser = {
      ...user,
      withdrawableBalance: 0,
      fullBalance: user.fullBalance - user.withdrawableBalance,
    };
    setUser(newUser);
    setWithdrawalStatus('success', `Successfully sent ${formatUSD(netReceive)} USDC to ${address.slice(0, 6)}...${address.slice(-4)}`);
  }

  function handleReset() {
    setWithdrawalStatus('idle');
    setAddress('');
    setConfirmed(false);
    setView('dashboard');
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Header */}
      <div className="glass border-b border-gray-800 sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center gap-4">
          <button
            onClick={() => setView('dashboard')}
            className="text-gray-500 hover:text-white transition-colors flex items-center gap-2 text-sm"
          >
            ← Dashboard
          </button>
          <div className="flex items-center gap-2 ml-auto">
            <div className="w-6 h-6 rounded bg-emerald-500 flex items-center justify-center text-xs font-bold text-black">AG</div>
            <span className="font-display font-bold text-sm">Withdraw USDC</span>
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-2xl mx-auto w-full px-6 py-10">

        {/* Success State */}
        <AnimatePresence>
          {withdrawalStatus === 'success' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16"
            >
              <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-4xl mx-auto mb-6">
                ✅
              </div>
              <h2 className="text-2xl font-display font-bold text-white mb-3">Withdrawal Sent!</h2>
              <p className="text-gray-400 text-sm mb-2">{withdrawalMessage}</p>
              <p className="text-xs text-gray-600 mb-8">
                Confirmation may take 1-5 minutes depending on network congestion.
              </p>
              <button onClick={handleReset} className="btn-primary px-8 py-3">
                Back to Dashboard
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {withdrawalStatus !== 'success' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div>
              <h1 className="text-2xl font-display font-bold text-white mb-1">Withdraw Funds</h1>
              <p className="text-gray-500 text-sm">Send USDC directly to your external wallet. No KYC required.</p>
            </div>

            {/* Balance summary */}
            <div className="grid grid-cols-3 gap-3">
              <div className="stat-card text-center">
                <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Total Earned</div>
                <div className="text-lg font-mono font-bold text-white">{formatUSD(user.fullBalance)}</div>
              </div>
              <div className="stat-card text-center">
                <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Available</div>
                <div className={`text-lg font-mono font-bold ${canWithdraw ? 'text-emerald-400' : 'text-gray-500'}`}>
                  {formatUSD(available)}
                </div>
              </div>
              <div className="stat-card text-center">
                <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Minimum</div>
                <div className="text-lg font-mono font-bold text-gray-400">{formatUSD(MIN_WITHDRAWAL)}</div>
              </div>
            </div>

            {/* Not enough */}
            {!canWithdraw && (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
                <span className="text-xl">⚠️</span>
                <div>
                  <p className="text-sm text-amber-400 font-semibold mb-1">Minimum Not Reached</p>
                  <p className="text-xs text-amber-400/70">
                    You need at least <strong>${MIN_WITHDRAWAL}.00</strong> in your withdrawable balance.
                    Currently: <strong>{formatUSD(available)}</strong>.
                    Keep watching ads — your balance funds automatically in $25 batches.
                  </p>
                </div>
              </div>
            )}

            {/* Funding note */}
            {user.pendingFunding > 0 && (
              <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/20 flex items-start gap-3">
                <span className="text-xl">ℹ️</span>
                <div>
                  <p className="text-xs text-blue-400">
                    <strong>{formatUSD(user.pendingFunding)}</strong> is pending transfer to your sub-wallet.
                    This transfers automatically once you earn another <strong>{formatUSD(25 - user.pendingFunding % 25)}</strong>.
                  </p>
                </div>
              </div>
            )}

            {/* Withdrawal form */}
            <form onSubmit={handleWithdraw} className="space-y-5">
              {/* Network selection */}
              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-wider mb-3">
                  Select Network
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['polygon', 'arbitrum', 'ethereum'] as const).map((net) => (
                    <button
                      key={net}
                      type="button"
                      onClick={() => setNetwork(net)}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        network === net
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                          : 'border-gray-700 bg-gray-800/50 text-gray-400 hover:border-gray-600'
                      }`}
                    >
                      <div className="font-semibold capitalize text-sm">{net}</div>
                      <div className="text-xs mt-1 text-gray-500">~${networkFees[net].toFixed(2)} gas</div>
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-600 mt-2">
                  Recommended: Polygon for lowest fees. USDC (ERC-20 compatible).
                </p>
              </div>

              {/* Wallet address */}
              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">
                  Your Wallet Address (EVM)
                </label>
                <input
                  type="text"
                  className={`input-field font-mono text-sm ${
                    address && !isValidAddress ? 'border-red-500/50' : ''
                  } ${address && isValidAddress ? 'border-emerald-500/50' : ''}`}
                  placeholder="0x..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value.trim())}
                />
                {address && !isValidAddress && (
                  <p className="text-xs text-red-400 mt-1">
                    Enter a valid EVM address (0x... 42 characters)
                  </p>
                )}
                {address && isValidAddress && (
                  <p className="text-xs text-emerald-400 mt-1">✓ Valid address format</p>
                )}
              </div>

              {/* Fee breakdown */}
              {canWithdraw && (
                <div className="p-4 rounded-xl bg-gray-900 border border-gray-800 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Available Balance</span>
                    <span className="font-mono text-white">{formatUSD(available)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Network Fee ({network})</span>
                    <span className="font-mono text-red-400">- {formatUSD(fee)}</span>
                  </div>
                  <div className="border-t border-gray-800 pt-2 flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">You Receive</span>
                    <span className="font-mono font-bold text-emerald-400 text-lg">{formatUSD(netReceive)} USDC</span>
                  </div>
                </div>
              )}

              {/* Confirmation */}
              <label className="flex items-start gap-3 cursor-pointer group">
                <div className="relative mt-0.5">
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                  />
                  <div
                    className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                      confirmed
                        ? 'bg-emerald-500 border-emerald-500'
                        : 'border-gray-600 group-hover:border-gray-400'
                    }`}
                  >
                    {confirmed && <span className="text-black text-xs font-bold">✓</span>}
                  </div>
                </div>
                <span className="text-sm text-gray-400 leading-relaxed">
                  I confirm the wallet address above is correct. Withdrawals are <strong className="text-white">irreversible</strong>.
                  Platform is not liable for lost funds due to incorrect addresses.
                </span>
              </label>

              <button
                type="submit"
                disabled={
                  !canWithdraw ||
                  !isValidAddress ||
                  !confirmed ||
                  withdrawalStatus === 'pending'
                }
                className="btn-primary w-full py-4 text-base"
              >
                {withdrawalStatus === 'pending' ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    Processing Withdrawal...
                  </span>
                ) : (
                  `Withdraw ${canWithdraw ? formatUSD(netReceive) : ''} USDC →`
                )}
              </button>
            </form>

            {/* Info cards */}
            <div className="grid sm:grid-cols-2 gap-3 text-xs text-gray-600">
              <div className="p-3 rounded-lg bg-gray-900 border border-gray-800">
                <strong className="text-gray-400 block mb-1">No KYC</strong>
                We never verify your identity. Just provide a wallet address.
              </div>
              <div className="p-3 rounded-lg bg-gray-900 border border-gray-800">
                <strong className="text-gray-400 block mb-1">Sub-Wallet System</strong>
                Funds live in your isolated sub-wallet until you withdraw. Circle USDC rails.
              </div>
              <div className="p-3 rounded-lg bg-gray-900 border border-gray-800">
                <strong className="text-gray-400 block mb-1">Gas Handling</strong>
                Gas is deducted from your balance. Platform never fronts gas costs.
              </div>
              <div className="p-3 rounded-lg bg-gray-900 border border-gray-800">
                <strong className="text-gray-400 block mb-1">Max 3/Day</strong>
                You can make up to 3 withdrawal requests per 24 hours.
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
