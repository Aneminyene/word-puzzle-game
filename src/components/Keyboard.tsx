import { Delete } from 'lucide-react';
import type { EvaluatedState } from '../types/game';

interface KeyboardProps {
  keyStates: Record<string, EvaluatedState>;
  highContrast: boolean;
  onKey: (key: string) => void;
  onEnter: () => void;
  onBackspace: () => void;
}

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE'],
];

function getKeyStyle(state: EvaluatedState | undefined, highContrast: boolean): string {
  switch (state) {
    case 'correct':
      return highContrast
        ? 'bg-[#F5793A] text-white border-[#F5793A]'
        : 'bg-[#538D4E] text-white border-[#538D4E]';
    case 'present':
      return highContrast
        ? 'bg-[#85C0F9] text-zinc-950 border-[#85C0F9]'
        : 'bg-[#B59F3B] text-white border-[#B59F3B]';
    case 'absent':
      return 'bg-[#3A3A3C] text-white border-[#3A3A3C]';
    default:
      return 'bg-zinc-200 hover:bg-zinc-300 text-zinc-900 dark:bg-zinc-600 dark:hover:bg-zinc-500 dark:text-zinc-50 border-transparent';
  }
}

export function Keyboard({
  keyStates,
  highContrast,
  onKey,
  onEnter,
  onBackspace,
}: KeyboardProps) {
  return (
    <div
      className="w-full max-w-lg mx-auto px-1 sm:px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:pb-4 pt-1 shrink-0 select-none"
      role="group"
      aria-label="On-screen keyboard"
    >
      <div className="flex flex-col gap-1 sm:gap-1.5">
        {KEYBOARD_ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className="flex justify-center gap-1 sm:gap-1.5">
            {row.map((key) => {
              const isEnter = key === 'ENTER';
              const isBackspace = key === 'BACKSPACE';
              const state = !isEnter && !isBackspace ? keyStates[key] : undefined;
              const styleClass = getKeyStyle(state, highContrast);

              const ariaLabel = isEnter
                ? 'Enter'
                : isBackspace
                  ? 'Backspace'
                  : state
                    ? `${key}, ${state}`
                    : key;

              return (
                <button
                  key={key}
                  type="button"
                  aria-label={ariaLabel}
                  onClick={() => {
                    if (isEnter) onEnter();
                    else if (isBackspace) onBackspace();
                    else onKey(key);
                  }}
                  className={`h-[clamp(2.35rem,6.5dvh,3.5rem)] flex items-center justify-center rounded-md font-bold text-[clamp(0.68rem,2.4vw,0.875rem)] uppercase border transition-colors active:scale-95 ${
                    isEnter || isBackspace
                      ? 'px-1.5 sm:px-3.5 flex-[1.5] max-w-[68px]'
                      : 'flex-1 max-w-[44px]'
                  } ${styleClass}`}
                >
                  {isBackspace ? <Delete className="w-4 h-4 sm:w-5 sm:h-5" /> : key}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
