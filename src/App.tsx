import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GameBoard } from './components/GameBoard';
import { Header } from './components/Header';
import { HowToPlayModal } from './components/HowToPlayModal';
import { Keyboard } from './components/Keyboard';
import { SettingsModal } from './components/SettingsModal';
import { StatsModal } from './components/StatsModal';
import type { PersistedData, SettingsState } from './types/game';
import { ANSWERS, isValidWord } from './utils/dictionary';
import {
  ANIMATION_LOCK_MS,
  evaluateGuess,
  generateShareText,
  getKeyboardStates,
  getTargetWordByIndex,
  getWordChainTargetWordByIndex,
  MAX_GUESSES,
  WORD_LENGTH,
} from './utils/gameLogic';
import {
  loadPersistedData,
  savePersistedData,
  updateStatsAfterGame,
} from './utils/storage';

const WIN_MESSAGES = [
  'Genius!',
  'Magnificent!',
  'Impressive!',
  'Splendid!',
  'Great!',
  'Phew!',
];

export function App() {
  const [data, setData] = useState<PersistedData>(() => loadPersistedData());
  const [currentGuess, setCurrentGuess] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [shakeRowIndex, setShakeRowIndex] = useState<number | null>(null);
  const [revealingRowIndex, setRevealingRowIndex] = useState<number | null>(null);
  const [winningRowIndex, setWinningRowIndex] = useState<number | null>(null);

  const [isHelpOpen, setIsHelpOpen] = useState(() => !data.hasSeenOnboarding);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const isAnimatingRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);

  const { gameState, stats, settings } = data;

  const currentPuzzle = useMemo(() => {
    if (settings.wordChainMode) {
      return getWordChainTargetWordByIndex(ANSWERS, gameState.puzzleIndex);
    }
    const standard = getTargetWordByIndex(ANSWERS, gameState.puzzleIndex);
    return {
      word: standard.word,
      dayIndex: standard.dayIndex,
      previousWord: undefined,
      requiredStartLetter: undefined,
    };
  }, [gameState.puzzleIndex, settings.wordChainMode]);

  const targetWord = currentPuzzle.word;

  // Sync dark theme class on root element
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings.theme]);

  // Persist state changes
  useEffect(() => {
    savePersistedData(data);
  }, [data]);

  const showToast = useCallback((message: string, durationMs = 1800) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, durationMs);
  }, []);

  const triggerShake = useCallback((rowIdx: number) => {
    setShakeRowIndex(rowIdx);
    window.setTimeout(() => {
      setShakeRowIndex((prev) => (prev === rowIdx ? null : prev));
    }, 500);
  }, []);

  const keyboardStates = useMemo(
    () => getKeyboardStates(gameState.guesses, targetWord),
    [gameState.guesses, targetWord]
  );

  const handleKeyInput = useCallback(
    (letter: string) => {
      if (isAnimatingRef.current || gameState.status !== 'IN_PROGRESS') return;
      setCurrentGuess((prev) => {
        if (prev.length >= WORD_LENGTH) return prev;
        return prev + letter.toUpperCase();
      });
    },
    [gameState.status]
  );

  const handleBackspace = useCallback(() => {
    if (isAnimatingRef.current || gameState.status !== 'IN_PROGRESS') return;
    setCurrentGuess((prev) => prev.slice(0, -1));
  }, [gameState.status]);

  const handleSubmit = useCallback(() => {
    if (isAnimatingRef.current || gameState.status !== 'IN_PROGRESS') return;

    const currentRow = gameState.guesses.length;

    if (currentGuess.length < WORD_LENGTH) {
      triggerShake(currentRow);
      showToast('Not enough letters');
      setLiveAnnouncement('Not enough letters');
      return;
    }

    if (!isValidWord(currentGuess)) {
      triggerShake(currentRow);
      showToast('Not in word list');
      setLiveAnnouncement('Not in word list');
      return;
    }

    const submittedGuess = currentGuess.toUpperCase();
    const nextGuesses = [...gameState.guesses, submittedGuess];
    const isWin = submittedGuess === targetWord;
    const isLoss = !isWin && nextGuesses.length >= MAX_GUESSES;
    const nextStatus = isWin ? 'WON' : isLoss ? 'LOST' : 'IN_PROGRESS';

    const evaluation = evaluateGuess(submittedGuess, targetWord);
    const announcementText = submittedGuess
      .split('')
      .map((ch, idx) => `${ch} ${evaluation[idx]}`)
      .join(', ');

    isAnimatingRef.current = true;
    setRevealingRowIndex(currentRow);
    setCurrentGuess('');

    setData((prev) => ({
      ...prev,
      gameState: {
        ...prev.gameState,
        guesses: nextGuesses,
        status: nextStatus,
      },
    }));

    window.setTimeout(() => {
      isAnimatingRef.current = false;
      setRevealingRowIndex(null);
      setLiveAnnouncement(
        `Guess ${nextGuesses.length}: ${announcementText}.${
          isWin ? ' You won!' : isLoss ? ` Game over. The word was ${targetWord}.` : ''
        }`
      );

      if (isWin || isLoss) {
        setData((prev) => ({
          ...prev,
          stats: updateStatsAfterGame(prev.stats, isWin, nextGuesses.length),
        }));

        if (isWin) {
          setWinningRowIndex(currentRow);
          showToast(WIN_MESSAGES[nextGuesses.length - 1] ?? 'Great!', 2200);
          window.setTimeout(() => {
            setWinningRowIndex(null);
            setIsStatsOpen(true);
          }, 900);
        } else {
          showToast(targetWord, 3000);
          window.setTimeout(() => {
            setIsStatsOpen(true);
          }, 1100);
        }
      }
    }, ANIMATION_LOCK_MS);
  }, [
    currentGuess,
    gameState.guesses,
    gameState.status,
    showToast,
    targetWord,
    triggerShake,
  ]);

  // Physical keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isHelpOpen || isStatsOpen || isSettingsOpen) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        handleKeyInput(e.key.toUpperCase());
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleBackspace,
    handleKeyInput,
    handleSubmit,
    isHelpOpen,
    isSettingsOpen,
    isStatsOpen,
  ]);

  const handleCloseHelp = () => {
    setIsHelpOpen(false);
    if (!data.hasSeenOnboarding) {
      setData((prev) => ({ ...prev, hasSeenOnboarding: true }));
    }
  };

  const handleUpdateSettings = (partial: Partial<SettingsState>) => {
    setData((prev) => {
      const switchingChainMode =
        partial.wordChainMode !== undefined &&
        partial.wordChainMode !== prev.settings.wordChainMode;

      return {
        ...prev,
        settings: { ...prev.settings, ...partial },
        gameState: switchingChainMode
          ? {
              puzzleIndex: prev.gameState.puzzleIndex,
              guesses: [],
              status: 'IN_PROGRESS',
            }
          : prev.gameState,
      };
    });
    if (partial.wordChainMode !== undefined) {
      setCurrentGuess('');
      showToast(
        partial.wordChainMode
          ? 'Word Chain mode enabled'
          : 'Standard mode enabled'
      );
    }
  };

  const handleNextPuzzle = () => {
    setData((prev) => ({
      ...prev,
      gameState: {
        puzzleIndex: prev.gameState.puzzleIndex + 1,
        guesses: [],
        status: 'IN_PROGRESS',
      },
    }));
    setCurrentGuess('');
    setIsStatsOpen(false);
  };

  const handleShare = async (): Promise<boolean> => {
    const text = generateShareText({
      dayIndex: currentPuzzle.dayIndex,
      guesses: gameState.guesses,
      target: targetWord,
      won: gameState.status === 'WON',
      highContrast: settings.highContrast,
      wordChainMode: settings.wordChainMode,
    });

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        showToast('Copied results to clipboard');
        return true;
      }
      if (navigator.share) {
        await navigator.share({ text });
        return true;
      }
    } catch {
      // Fallback to Web Share API if clipboard failed
      if (navigator.share) {
        try {
          await navigator.share({ text });
          return true;
        } catch {
          return false;
        }
      }
    }
    showToast('Unable to copy results');
    return false;
  };

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 transition-colors overflow-hidden">
      <Header
        wordChainMode={settings.wordChainMode}
        chainLetter={currentPuzzle.requiredStartLetter}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenStats={() => setIsStatsOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Screen reader live region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Transient toast notifications */}
      <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 pointer-events-none">
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.15 }}
              className="px-4 py-2 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-bold text-sm shadow-lg"
            >
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <main className="flex-1 flex flex-col justify-between min-h-0 w-full max-w-lg mx-auto">
        <GameBoard
          guesses={gameState.guesses}
          currentGuess={currentGuess}
          targetWord={targetWord}
          highContrast={settings.highContrast}
          shakeRowIndex={shakeRowIndex}
          revealingRowIndex={revealingRowIndex}
          winningRowIndex={winningRowIndex}
        />

        <Keyboard
          keyStates={keyboardStates}
          highContrast={settings.highContrast}
          onKey={handleKeyInput}
          onEnter={handleSubmit}
          onBackspace={handleBackspace}
        />
      </main>

      <HowToPlayModal
        isOpen={isHelpOpen}
        onClose={handleCloseHelp}
        highContrast={settings.highContrast}
      />

      <StatsModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        stats={stats}
        gameStatus={gameState.status}
        guessesCount={gameState.guesses.length}
        targetWord={targetWord}
        highContrast={settings.highContrast}
        onShare={handleShare}
        onNextPuzzle={handleNextPuzzle}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />
    </div>
  );
}

export default App;
