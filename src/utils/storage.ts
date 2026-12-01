import type { GuessNumber, PersistedData, StatsState } from '../types/game';
import { getPuzzleDateString } from './gameLogic';

const STORAGE_KEY = 'wordchain_puzzle_state_v1';

export function createDefaultStats(): StatsState {
  return {
    played: 0,
    won: 0,
    currentStreak: 0,
    maxStreak: 0,
    guessDistribution: {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
      6: 0,
    },
  };
}

export function createDefaultPersistedData(todayDate: string): PersistedData {
  return {
    version: 1,
    gameState: {
      puzzleDate: todayDate,
      guesses: [],
      status: 'IN_PROGRESS',
    },
    stats: createDefaultStats(),
    settings: {
      theme: 'dark',
      highContrast: false,
      wordChainMode: false,
    },
    hasSeenOnboarding: false,
  };
}

export function loadPersistedData(todayDate: string = getPuzzleDateString()): PersistedData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultPersistedData(todayDate);
    }
    const parsed = JSON.parse(raw) as Partial<PersistedData>;
    const defaults = createDefaultPersistedData(todayDate);

    const isSameDay = parsed.gameState?.puzzleDate === todayDate;

    return {
      version: 1,
      gameState: isSameDay && parsed.gameState
        ? {
            puzzleDate: parsed.gameState.puzzleDate,
            guesses: Array.isArray(parsed.gameState.guesses)
              ? parsed.gameState.guesses
              : [],
            status: parsed.gameState.status ?? 'IN_PROGRESS',
          }
        : defaults.gameState,
      stats: {
        ...defaults.stats,
        ...(parsed.stats ?? {}),
        guessDistribution: {
          ...defaults.stats.guessDistribution,
          ...(parsed.stats?.guessDistribution ?? {}),
        },
      },
      settings: {
        ...defaults.settings,
        ...(parsed.settings ?? {}),
      },
      hasSeenOnboarding: Boolean(parsed.hasSeenOnboarding),
      lastCompletedDate: parsed.lastCompletedDate,
    };
  } catch {
    return createDefaultPersistedData(todayDate);
  }
}

export function savePersistedData(data: PersistedData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function getYesterdayDateString(now: Date = new Date()): string {
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  return getPuzzleDateString(yesterday);
}

export function updateStatsAfterGame(
  stats: StatsState,
  won: boolean,
  guessCount: number,
  lastCompletedDate?: string,
  now: Date = new Date()
): { stats: StatsState; lastCompletedDate: string } {
  const today = getPuzzleDateString(now);
  const yesterday = getYesterdayDateString(now);

  const nextStats: StatsState = {
    ...stats,
    played: stats.played + 1,
    won: won ? stats.won + 1 : stats.won,
    guessDistribution: { ...stats.guessDistribution },
  };

  if (won) {
    const clamped = Math.min(6, Math.max(1, guessCount)) as GuessNumber;
    nextStats.guessDistribution[clamped] =
      (nextStats.guessDistribution[clamped] ?? 0) + 1;

    if (lastCompletedDate === yesterday) {
      nextStats.currentStreak = stats.currentStreak + 1;
    } else if (lastCompletedDate === today) {
      nextStats.currentStreak = stats.currentStreak;
    } else {
      nextStats.currentStreak = 1;
    }
    nextStats.maxStreak = Math.max(stats.maxStreak, nextStats.currentStreak);
  } else {
    nextStats.currentStreak = 0;
  }

  return { stats: nextStats, lastCompletedDate: today };
}
