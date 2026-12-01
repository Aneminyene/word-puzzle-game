import { BarChart3, HelpCircle, Link2, Settings } from 'lucide-react';

interface HeaderProps {
  wordChainMode: boolean;
  chainLetter?: string;
  onOpenHelp: () => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
}

export function Header({
  wordChainMode,
  chainLetter,
  onOpenHelp,
  onOpenStats,
  onOpenSettings,
}: HeaderProps) {
  return (
    <header className="w-full max-w-lg mx-auto px-2 sm:px-3 pt-[max(0.375rem,env(safe-area-inset-top))] pb-1.5 sm:py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onOpenHelp}
          aria-label="How to play"
          className="p-2 rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-col items-center">
        <div className="flex items-center gap-1.5">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            WordChain
          </h1>
          {wordChainMode && (
            <span
              title="Word Chain Mode Active"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
            >
              <Link2 className="w-3 h-3" />
              Chain
            </span>
          )}
        </div>
        {wordChainMode && chainLetter && (
          <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 leading-tight">
            Starts with <span className="font-bold text-indigo-600 dark:text-indigo-400">{chainLetter}</span>
          </p>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onOpenStats}
          aria-label="Statistics"
          className="p-2 rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          <BarChart3 className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Settings"
          className="p-2 rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
