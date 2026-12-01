export type EvaluatedState = 'correct' | 'present' | 'absent';
export type TileState = 'empty' | 'tbd' | 'correct' | 'present' | 'absent';
export type GameStatus = 'IN_PROGRESS' | 'WON' | 'LOST';
export type ThemeMode = 'dark' | 'light';

export interface GameState {
  puzzleIndex: number;
  guesses: string[];
  status: GameStatus;
}

export type GuessNumber = 1 | 2 | 3 | 4 | 5 | 6;

export interface StatsState {
  played: number;
  won: number;
  currentStreak: number;
  maxStreak: number;
  guessDistribution: Record<GuessNumber, number>;
}

export interface SettingsState {
  theme: ThemeMode;
  highContrast: boolean;
  wordChainMode: boolean;
}

export interface PersistedData {
  version: 1;
  gameState: GameState;
  stats: StatsState;
  settings: SettingsState;
  hasSeenOnboarding: boolean;
  lastCompletedDate?: string;
}
