import { motion } from 'framer-motion';
import type { EvaluatedState, TileState } from '../types/game';
import {
  evaluateGuess,
  FLIP_STAGGER_MS,
  MAX_GUESSES,
  WORD_LENGTH,
} from '../utils/gameLogic';

interface GameBoardProps {
  guesses: string[];
  currentGuess: string;
  targetWord: string;
  highContrast: boolean;
  shakeRowIndex: number | null;
  revealingRowIndex: number | null;
  winningRowIndex: number | null;
}

function getTileColors(state: TileState, highContrast: boolean): string {
  switch (state) {
    case 'correct':
      return highContrast
        ? 'bg-[#F5793A] border-[#F5793A] text-white'
        : 'bg-[#538D4E] border-[#538D4E] text-white';
    case 'present':
      return highContrast
        ? 'bg-[#85C0F9] border-[#85C0F9] text-zinc-950'
        : 'bg-[#B59F3B] border-[#B59F3B] text-white';
    case 'absent':
      return 'bg-[#3A3A3C] border-[#3A3A3C] text-white';
    case 'tbd':
      return 'bg-transparent border-zinc-500 dark:border-zinc-400 text-zinc-900 dark:text-zinc-50';
    case 'empty':
    default:
      return 'bg-transparent border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50';
  }
}

function getStateLabel(state: TileState): string {
  switch (state) {
    case 'correct':
      return 'Correct';
    case 'present':
      return 'Present';
    case 'absent':
      return 'Absent';
    case 'tbd':
      return 'Entered';
    case 'empty':
    default:
      return 'Empty';
  }
}

export function GameBoard({
  guesses,
  currentGuess,
  targetWord,
  highContrast,
  shakeRowIndex,
  revealingRowIndex,
  winningRowIndex,
}: GameBoardProps) {
  const rows = Array.from({ length: MAX_GUESSES });

  return (
    <div
      className="flex-1 flex items-center justify-center min-h-0 w-full px-2 sm:px-3 py-1.5 sm:py-2"
      style={{ containerType: 'size' }}
      role="grid"
      aria-label="Word puzzle board"
    >
      <div
        className="grid grid-rows-6 gap-1 sm:gap-1.5 aspect-[5/6]"
        style={{
          width: 'min(94cqw, calc(96cqh * 5 / 6), 360px)',
        }}
      >
        {rows.map((_, rowIndex) => {
          const isSubmitted = rowIndex < guesses.length;
          const isCurrent = rowIndex === guesses.length;
          const word = isSubmitted
            ? guesses[rowIndex]
            : isCurrent
              ? currentGuess
              : '';

          const evaluations: EvaluatedState[] | null = isSubmitted
            ? evaluateGuess(word, targetWord)
            : null;

          const isShaking = shakeRowIndex === rowIndex;
          const isRevealing = revealingRowIndex === rowIndex;
          const isWinningRow = winningRowIndex === rowIndex;

          return (
            <motion.div
              key={rowIndex}
              role="row"
              animate={
                isShaking
                  ? { x: [0, -7, 7, -7, 7, -4, 4, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.45 }}
              className="grid grid-cols-5 gap-1 sm:gap-1.5 perspective-500"
            >
              {Array.from({ length: WORD_LENGTH }).map((__, colIndex) => {
                const letter = word[colIndex] ?? '';
                const state: TileState = evaluations
                  ? evaluations[colIndex]
                  : letter
                    ? 'tbd'
                    : 'empty';

                const colorClasses = getTileColors(state, highContrast);
                const delaySec = (colIndex * FLIP_STAGGER_MS) / 1000;
                const ariaLabel = letter
                  ? `Letter ${colIndex + 1}, ${letter}, ${getStateLabel(state)}`
                  : `Letter ${colIndex + 1}, Empty`;

                return (
                  <motion.div
                    key={`${rowIndex}-${colIndex}-${isSubmitted ? 'sub' : letter || 'empty'}`}
                    role="gridcell"
                    aria-label={ariaLabel}
                    initial={
                      isSubmitted && isRevealing
                        ? { rotateX: 0 }
                        : !isSubmitted && letter
                          ? { scale: 0.85 }
                          : false
                    }
                    animate={
                      isSubmitted && isRevealing
                        ? { rotateX: [0, 90, 0] }
                        : isWinningRow
                          ? { y: [0, -10, 0] }
                          : !isSubmitted && letter
                            ? { scale: [0.85, 1.08, 1] }
                            : { scale: 1 }
                    }
                    transition={
                      isSubmitted && isRevealing
                        ? {
                            duration: 0.5,
                            delay: delaySec,
                            ease: 'easeInOut',
                          }
                        : isWinningRow
                          ? {
                              duration: 0.4,
                              delay: colIndex * 0.08,
                              ease: 'easeOut',
                            }
                          : { duration: 0.12 }
                    }
                    style={
                      isSubmitted && isRevealing
                        ? {
                            transitionProperty: 'background-color, border-color, color',
                            transitionDuration: '1ms',
                            transitionDelay: `${colIndex * FLIP_STAGGER_MS + 250}ms`,
                          }
                        : undefined
                    }
                    className={`flex items-center justify-center border-2 rounded-md sm:rounded-lg font-extrabold text-[clamp(1.1rem,5.5cqh,1.875rem)] leading-none uppercase select-none ${colorClasses}`}
                  >
                    {letter}
                  </motion.div>
                );
              })}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
