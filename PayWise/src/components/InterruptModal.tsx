import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';

const CHALLENGES = [
  { question: 'What is 7 + 8?', answer: '15' },
  { question: 'What is 12 × 3?', answer: '36' },
  { question: 'Spell the word: E-A-R-N', answer: 'earn' },
  { question: 'What is 100 ÷ 4?', answer: '25' },
  { question: 'How many letters in "ADGRID"?', answer: '6' },
  { question: 'What is 9 × 9?', answer: '81' },
  { question: 'What color is an emerald?', answer: 'green' },
  { question: 'What is 50 - 17?', answer: '33' },
];

export default function InterruptModal() {
  const { answerInterrupt } = useStore();
  const [challenge] = useState(() => CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)]);
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    const iv = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(iv);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (input.trim().toLowerCase() === challenge.answer.toLowerCase()) {
      answerInterrupt();
    } else {
      setError(true);
      setInput('');
      setTimeout(() => setError(false), 1500);
    }
  }

  const timerPct = (timeLeft / 30) * 100;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[999] flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ type: 'spring', damping: 20 }}
        className="w-full max-w-sm mx-4"
      >
        <div className="glass-bright rounded-2xl p-8 border border-emerald-500/30 shadow-2xl shadow-emerald-500/10">
          {/* Icon */}
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-3xl mb-4 animate-pulse">
              🤖
            </div>
            <h2 className="text-xl font-display font-bold text-white mb-2">
              Human Verification
            </h2>
            <p className="text-sm text-gray-400">
              Ads paused. Answer to resume earning.
            </p>
          </div>

          {/* Timer */}
          <div className="mb-5">
            <div className="flex items-center justify-between text-xs text-gray-600 mb-1.5">
              <span>Time remaining</span>
              <span className={`font-mono font-bold ${timeLeft < 10 ? 'text-red-400' : 'text-gray-400'}`}>
                {timeLeft}s
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-gray-800 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{
                  width: `${timerPct}%`,
                  background: timeLeft < 10 ? '#ef4444' : '#10b981',
                }}
              />
            </div>
          </div>

          {/* Challenge */}
          <div className="mb-5 p-4 rounded-xl bg-gray-900 border border-gray-700 text-center">
            <p className="text-gray-400 text-xs uppercase tracking-wider mb-2">Solve this:</p>
            <p className="text-2xl font-display font-bold text-white">{challenge.question}</p>
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="text"
              className={`input-field text-center text-lg font-mono ${error ? 'border-red-500' : ''}`}
              placeholder="Your answer"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              autoFocus
            />
            {error && (
              <p className="text-center text-xs text-red-400">Wrong answer. Try again.</p>
            )}
            {timeLeft === 0 ? (
              <div className="text-center text-sm text-red-400">
                Time expired. Session under review.
              </div>
            ) : (
              <button type="submit" className="btn-primary w-full py-3">
                Verify & Resume Ads
              </button>
            )}
          </form>

          <p className="text-center text-xs text-gray-700 mt-4">
            These checks run randomly to confirm human presence.
            Failure to complete pauses earnings.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
