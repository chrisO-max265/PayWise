import { useStore } from '../store/useStore';
import { motion } from 'framer-motion';

const SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    content: `By creating an account on AdGrid ("the Platform"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree, do not use the Platform. These Terms were last updated on January 1, 2025.

You must re-accept these Terms every 30 days to continue using the Platform. Failure to accept updated Terms will suspend your earning capability until you do.`,
  },
  {
    title: '2. Eligibility & Account Creation',
    content: `The Platform does not require identity verification. You create an account with a username and password only. No email address, phone number, government ID, or any form of KYC (Know Your Customer) documentation is collected.

You are responsible for maintaining the confidentiality of your credentials. The Platform is not responsible for unauthorized account access due to lost or shared credentials. Accounts are non-transferable.`,
  },
  {
    title: '3. Revenue Sharing & Earnings',
    content: `The Platform operates on an 80/20 revenue split: 20% of ad impression revenue is credited to the user; 80% is retained by the Platform.

Earnings are denominated in USD and paid in USDC (USD Coin) stablecoin. All earnings are estimates pending server-side reconciliation with ad network revenue APIs. The Platform reserves the right to adjust credits if reconciliation reveals discrepancies.

Daily earnings cap: $20.00. Hourly earnings cap: $2.00. These limits exist to prevent abuse and are enforced server-side.`,
  },
  {
    title: '4. The Two-Balance System',
    content: `Users have two balance states:

• Total Earned (Full Balance): The cumulative sum of all confirmed ad revenue credited at 20%. This balance cannot be directly withdrawn.

• Available to Withdraw: Funds that have been transferred to your personal sub-wallet in $25 batches. Only this balance can be withdrawn.

Funding occurs automatically when your Total Earned pending transfer reaches $25. The Platform uses Circle (USDC) infrastructure for sub-wallet management.`,
  },
  {
    title: '5. Withdrawals',
    content: `The minimum withdrawal amount is $15.00 USDC. Maximum 3 withdrawals per 24-hour period.

Network gas fees are deducted from your Available Balance at time of withdrawal. The Platform does not front gas costs. Supported networks: Polygon, Arbitrum, Ethereum mainnet.

Withdrawals are final and irreversible. The Platform is not responsible for funds sent to incorrect wallet addresses provided by the user. Always verify your address.

Withdrawals are sent from your personal sub-wallet (not a commingled pool) directly to your provided address.`,
  },
  {
    title: '6. Prohibited Conduct',
    content: `You agree not to:

• Use bots, scripts, automated tools, browser extensions, or any non-human means to simulate ad views or generate artificial earnings
• Manipulate, modify, or intercept client-side code, requests, or responses
• Use VPNs, proxies, or IP rotation to circumvent geographic restrictions
• Create multiple accounts to abuse earning limits
• Attempt to reverse-engineer the Platform's security mechanisms, hidden field protocols, or courier encryption
• Share sessions, credentials, or attempt to pool earnings across accounts

Violation results in silent ghosting (earnings removed), session termination, IP fingerprint ban, and forfeiture of accumulated balance.`,
  },
  {
    title: '7. Anti-Bot & Human Verification',
    content: `The Platform deploys multiple server-side verification systems including hidden field protocols, blind courier packages, and random interrupt challenges. These systems run at random intervals.

Failure to complete a human verification challenge within the allotted time pauses earnings and may trigger further review. Consistent failures may result in session block.

The Platform uses behavior analysis to detect non-human patterns including impossible event timing, tab-hiding during playback, and identical ad duration sequences.`,
  },
  {
    title: '8. Inactive Balances',
    content: `Accounts with no activity for 60 days will receive a warning notification (where possible). Accounts inactive for 90 days without response are subject to balance revocation.

The Platform reserves the right to reclaim unfunded balances (Total Earned that has not yet been transferred to a sub-wallet) from inactive accounts after 90 days. Funded sub-wallet balances are retained for 180 days of inactivity before revocation.`,
  },
  {
    title: '9. Geographic Restrictions',
    content: `The Platform currently operates in Nigeria only. Access from other regions is blocked at the network edge. This restriction may be modified at any time without notice.

The Platform does not store, log, or share user geographic data beyond what is necessary for access control. Geographic configuration is a business decision and does not constitute discrimination.`,
  },
  {
    title: '10. Limitation of Liability',
    content: `The Platform is provided "as is" without any warranty. Earnings are not guaranteed and depend on ad network availability, CPM rates, geographic factors, and Platform operational status.

The Platform is not liable for: loss of earnings due to ad network outages; wallet errors resulting from incorrect addresses; loss of account access due to forgotten credentials; balance revocation for inactive accounts following proper notice.

The maximum liability of the Platform to any user is limited to the user's Available to Withdraw balance at time of dispute.`,
  },
  {
    title: '11. Modifications & Termination',
    content: `The Platform reserves the right to modify these Terms at any time. Continued use after modifications constitutes acceptance. Material changes will trigger a re-acceptance requirement.

The Platform may terminate or suspend any account at any time for violation of these Terms, suspected fraud, or for any reason at Platform discretion. Funded sub-wallet balances of terminated accounts (not due to ToS violation) will be paid out within 30 days.`,
  },
  {
    title: '12. Governing Law',
    content: `These Terms are governed by and construed in accordance with the laws of the Federal Republic of Nigeria. Any disputes shall be resolved through binding arbitration in Lagos, Nigeria.`,
  },
];

export default function Terms() {
  const { view, setView, user } = useStore();
  const fromAuth = view === 'terms';

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Header */}
      <div className="glass border-b border-gray-800 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => setView(user ? 'dashboard' : 'landing')}
            className="text-gray-500 hover:text-white transition-colors flex items-center gap-2 text-sm"
          >
            ← Back
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-emerald-500 flex items-center justify-center text-xs font-bold text-black">AG</div>
            <span className="font-display font-bold text-sm">Terms of Service</span>
          </div>
          <div className="text-xs text-gray-600">v1.0 · Jan 2025</div>
        </div>
      </div>

      <div className="flex-1 max-w-4xl mx-auto w-full px-6 py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          {/* Header card */}
          <div className="stat-card mb-8">
            <div className="flex items-start gap-4">
              <div className="text-3xl">📜</div>
              <div>
                <h1 className="text-2xl font-display font-bold text-white mb-2">
                  AdGrid Terms of Service
                </h1>
                <p className="text-gray-400 text-sm leading-relaxed">
                  These Terms govern your use of AdGrid, an anonymous ad revenue sharing platform.
                  By using the Platform, you agree to these Terms in full.
                </p>
                <div className="flex flex-wrap gap-3 mt-4">
                  <span className="tag tag-green">No KYC</span>
                  <span className="tag tag-blue">20% Revenue Share</span>
                  <span className="tag tag-yellow">Nigeria Region</span>
                  <span className="tag tag-green">USDC Payouts</span>
                </div>
              </div>
            </div>
          </div>

          {/* Key points summary */}
          <div className="grid sm:grid-cols-2 gap-3 mb-8">
            {[
              { icon: '🕶️', text: 'No identity verification ever. Username + password only.' },
              { icon: '💰', text: '20% of ad revenue credited to you. 80% platform fee.' },
              { icon: '💸', text: '$15 minimum withdrawal. Max 3 per day. USDC only.' },
              { icon: '🛑', text: 'No bots. No scripts. Human verification enforced server-side.' },
              { icon: '⏱️', text: 'Inactive accounts warned at 60 days, revoked at 90 days.' },
              { icon: '🌍', text: 'Nigeria only (configurable). VPN circumvention prohibited.' },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-gray-900 border border-gray-800">
                <span className="text-lg shrink-0">{item.icon}</span>
                <span className="text-xs text-gray-400 leading-relaxed">{item.text}</span>
              </div>
            ))}
          </div>

          {/* Full ToS */}
          <div className="space-y-6">
            {SECTIONS.map((section, i) => (
              <div key={i} className="glass-bright rounded-xl p-6">
                <h2 className="font-display font-bold text-base text-white mb-3 pb-2 border-b border-gray-700">
                  {section.title}
                </h2>
                <div className="text-sm text-gray-400 leading-relaxed whitespace-pre-line">
                  {section.content}
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="text-center py-8 text-xs text-gray-700">
            AdGrid Terms of Service v1.0 — Effective January 1, 2025
            <br />
            Questions? Contact: support@adgrid.io (response not guaranteed)
          </div>

          {/* Action if coming from auth */}
          {fromAuth && (
            <div className="sticky bottom-6 flex justify-center">
              <button
                onClick={() => setView('auth')}
                className="btn-primary px-8 py-3 shadow-2xl shadow-emerald-500/20"
              >
                ← Back to Sign Up
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
