import { useState } from 'react';
import { ArrowRight, Check, RotateCcw, Share2 } from 'lucide-react';
import type { GameStatus, GuessNumber, StatsState } from '../types/game';
import { Modal } from './Modal';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: StatsState;
  gameStatus: GameStatus;
  guessesCount: number;
  targetWord: string;
  highContrast: boolean;
  onShare: () => Promise<boolean>;
  onNextPuzzle: () => void;
}

export function StatsModal({
  isOpen,
  onClose,
  stats,
  gameStatus,
  guessesCount,
  targetWord,
  highContrast,
  onShare,
  onNextPuzzle,
}: StatsModalProps) {
  const [copied, setCopied] = useState(false);

  const winPercentage =
    stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;

  const distributionValues = Object.values(stats.guessDistribution);
  const maxDistribution = Math.max(1, ...distributionValues);

  const handleShareClick = async () => {
    const ok = await onShare();
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const highlightBg = highContrast ? 'bg-[#F5793A]' : 'bg-[#538D4E]';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Statistics">
      <div className="space-y-5">
        {gameStatus === 'LOST' && (
          <div className="rounded-xl bg-zinc-100 dark:bg-zinc-800/80 px-4 py-2.5 text-center text-sm">
            The word was{' '}
            <span className="font-extrabold tracking-widest text-zinc-900 dark:text-white">
              {targetWord}
            </span>
          </div>
        )}

        <div className="grid grid-cols-4 gap-1 sm:gap-2 text-center">
          {[
            { label: 'Played', value: stats.played },
            { label: 'Win %', value: winPercentage },
            { label: 'Current Streak', value: stats.currentStreak },
            { label: 'Max Streak', value: stats.maxStreak },
          ].map((item) => (
            <div key={item.label} className="flex flex-col items-center">
              <span className="text-xl sm:text-3xl font-extrabold tabular-nums">
                {item.value}
              </span>
              <span className="text-[10px] sm:text-[11px] text-zinc-500 dark:text-zinc-400 leading-tight mt-0.5">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Guess Distribution
          </h3>
          <div className="space-y-1.5">
            {([1, 2, 3, 4, 5, 6] as GuessNumber[]).map((num) => {
              const count = stats.guessDistribution[num] ?? 0;
              const widthPct = Math.max(8, Math.round((count / maxDistribution) * 100));
              const isCurrentWin = gameStatus === 'WON' && guessesCount === num;

              return (
                <div key={num} className="flex items-center gap-2 text-xs">
                  <span className="w-3 font-bold tabular-nums text-zinc-600 dark:text-zinc-400">
                    {num}
                  </span>
                  <div className="flex-1 flex items-center">
                    <div
                      style={{ width: `${count > 0 ? widthPct : 7}%` }}
                      className={`h-5 rounded px-2 flex items-center justify-end font-bold text-white transition-all duration-300 ${
                        isCurrentWin
                          ? highlightBg
                          : 'bg-zinc-500 dark:bg-zinc-600'
                      }`}
                    >
                      {count}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {gameStatus !== 'IN_PROGRESS' && (
          <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={handleShareClick}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-transform active:scale-95"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  Share
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onNextPuzzle}
              className={`flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-white shadow-sm transition-transform active:scale-95 ${highlightBg} hover:opacity-95`}
            >
              {gameStatus === 'WON' ? (
                <>
                  Next Word
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <RotateCcw className="w-4 h-4" />
                  Play Again
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
