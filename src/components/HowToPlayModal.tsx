import { Modal } from './Modal';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
  highContrast: boolean;
}

export function HowToPlayModal({
  isOpen,
  onClose,
  highContrast,
}: HowToPlayModalProps) {
  const correctBg = highContrast ? 'bg-[#F5793A]' : 'bg-[#538D4E]';
  const presentBg = highContrast
    ? 'bg-[#85C0F9] text-zinc-950'
    : 'bg-[#B59F3B] text-white';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="How To Play">
      <div className="space-y-4 text-sm text-zinc-700 dark:text-zinc-300">
        <p>
          Guess the hidden <strong>5-letter word</strong> in <strong>6 tries</strong>.
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Each guess must be a valid 5-letter word.</li>
          <li>
            The color of the tiles will change to show how close your guess was to the word.
          </li>
        </ul>

        <div className="border-t border-zinc-200 dark:border-zinc-800 pt-3 space-y-3">
          <p className="font-semibold text-zinc-900 dark:text-zinc-100">Examples</p>

          <div className="space-y-1.5">
            <div className="flex gap-1.5">
              <div className={`w-9 h-9 flex items-center justify-center rounded font-bold text-white ${correctBg}`}>
                W
              </div>
              {['E', 'A', 'R', 'Y'].map((l) => (
                <div
                  key={l}
                  className="w-9 h-9 flex items-center justify-center rounded font-bold border-2 border-zinc-300 dark:border-zinc-700"
                >
                  {l}
                </div>
              ))}
            </div>
            <p className="text-xs">
              <strong>W</strong> is in the word and in the correct spot.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex gap-1.5">
              <div className="w-9 h-9 flex items-center justify-center rounded font-bold border-2 border-zinc-300 dark:border-zinc-700">
                P
              </div>
              <div className={`w-9 h-9 flex items-center justify-center rounded font-bold ${presentBg}`}>
                I
              </div>
              {['L', 'L', 'S'].map((l, i) => (
                <div
                  key={i}
                  className="w-9 h-9 flex items-center justify-center rounded font-bold border-2 border-zinc-300 dark:border-zinc-700"
                >
                  {l}
                </div>
              ))}
            </div>
            <p className="text-xs">
              <strong>I</strong> is in the word but in the wrong spot.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex gap-1.5">
              {['V', 'A', 'G'].map((l) => (
                <div
                  key={l}
                  className="w-9 h-9 flex items-center justify-center rounded font-bold border-2 border-zinc-300 dark:border-zinc-700"
                >
                  {l}
                </div>
              ))}
              <div className="w-9 h-9 flex items-center justify-center rounded font-bold bg-[#3A3A3C] text-white">
                U
              </div>
              <div className="w-9 h-9 flex items-center justify-center rounded font-bold border-2 border-zinc-300 dark:border-zinc-700">
                E
              </div>
            </div>
            <p className="text-xs">
              <strong>U</strong> is not in the word in any spot.
            </p>
          </div>
        </div>

        <div className="border-t border-zinc-200 dark:border-zinc-800 pt-3">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            <strong>Optional Word Chain Mode:</strong> Enable Word Chain in Settings to play a linked daily sequence where today&apos;s target word starts with the final letter of yesterday&apos;s target word.
          </p>
        </div>
      </div>
    </Modal>
  );
}
