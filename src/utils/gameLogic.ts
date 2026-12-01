import type { EvaluatedState } from '../types/game';

export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;
export const FLIP_STAGGER_MS = 250;
export const ANIMATION_LOCK_MS = 1500;

export const EPOCH_DATE = new Date('2024-01-01T00:00:00Z').getTime();

export function getDayIndex(now: Date = new Date()): number {
  const today = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  ).getTime();
  return Math.floor((today - EPOCH_DATE) / 86400000);
}

export function getPuzzleDateString(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTargetWordByIndex(
  answers: string[],
  puzzleIndex: number
): { word: string; index: number; dayIndex: number } {
  const wordIndex = Math.abs(puzzleIndex) % answers.length;

  return {
    word: answers[wordIndex].toUpperCase(),
    index: wordIndex,
    dayIndex: puzzleIndex,
  };
}

export function getDailyTargetWord(
  answers: string[],
  now: Date = new Date()
): { word: string; index: number; dayIndex: number } {
  return getTargetWordByIndex(answers, getDayIndex(now));
}

/**
 * Deterministic Word Chain target selection:
 * Each puzzle's word starts with the final letter of the previous puzzle's word.
 */
export function getWordChainTargetWordByIndex(
  answers: string[],
  puzzleIndex: number
): {
  word: string;
  dayIndex: number;
  previousWord: string;
  requiredStartLetter: string;
} {
  const targetIndex = Math.max(0, puzzleIndex);
  const byFirstLetter = new Map<string, string[]>();
  for (const w of answers) {
    const upper = w.toUpperCase();
    const first = upper[0];
    const list = byFirstLetter.get(first);
    if (list) {
      list.push(upper);
    } else {
      byFirstLetter.set(first, [upper]);
    }
  }

  let current = answers[0].toUpperCase();
  let previous = current;

  for (let d = 1; d <= targetIndex; d++) {
    previous = current;
    const neededStart = previous[WORD_LENGTH - 1];
    const candidates = byFirstLetter.get(neededStart);
    if (candidates && candidates.length > 0) {
      // Deterministic pseudo-random pick avoiding immediate repeats when possible
      const pickIdx = (d * 31 + 7) % candidates.length;
      let nextWord = candidates[pickIdx];
      if (nextWord === previous && candidates.length > 1) {
        nextWord = candidates[(pickIdx + 1) % candidates.length];
      }
      current = nextWord;
    } else {
      current = answers[d % answers.length].toUpperCase();
    }
  }

  return {
    word: current,
    dayIndex: targetIndex,
    previousWord: previous,
    requiredStartLetter: previous[WORD_LENGTH - 1],
  };
}

export function getWordChainTargetWord(
  answers: string[],
  now: Date = new Date()
): {
  word: string;
  dayIndex: number;
  previousWord: string;
  requiredStartLetter: string;
} {
  return getWordChainTargetWordByIndex(answers, getDayIndex(now));
}

/**
 * Evaluates a 5-letter guess against a 5-letter target word.
 * Pass 1: Exact positional matches ('correct').
 * Pass 2: Left-to-right pool matching ('present' vs 'absent').
 */
export function evaluateGuess(guess: string, target: string): EvaluatedState[] {
  const normalizedGuess = guess.toUpperCase();
  const normalizedTarget = target.toUpperCase();
  const result: EvaluatedState[] = new Array(WORD_LENGTH).fill('absent');
  const remainingCounts: Record<string, number> = {};

  // Pass 1: Exact matches
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (normalizedGuess[i] === normalizedTarget[i]) {
      result[i] = 'correct';
    } else {
      const targetChar = normalizedTarget[i];
      remainingCounts[targetChar] = (remainingCounts[targetChar] ?? 0) + 1;
    }
  }

  // Pass 2: Misplaced matches (left-to-right against remaining target pool)
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] === 'correct') continue;
    const guessChar = normalizedGuess[i];
    if ((remainingCounts[guessChar] ?? 0) > 0) {
      result[i] = 'present';
      remainingCounts[guessChar] -= 1;
    }
  }

  return result;
}

const STATE_PRECEDENCE: Record<EvaluatedState, number> = {
  absent: 1,
  present: 2,
  correct: 3,
};

export function getKeyboardStates(
  guesses: string[],
  target: string
): Record<string, EvaluatedState> {
  const keyMap: Record<string, EvaluatedState> = {};

  for (const guess of guesses) {
    const evaluation = evaluateGuess(guess, target);
    for (let i = 0; i < guess.length; i++) {
      const letter = guess[i].toUpperCase();
      const nextState = evaluation[i];
      const existing = keyMap[letter];
      if (!existing || STATE_PRECEDENCE[nextState] > STATE_PRECEDENCE[existing]) {
        keyMap[letter] = nextState;
      }
    }
  }

  return keyMap;
}

export function generateShareText(params: {
  dayIndex: number;
  guesses: string[];
  target: string;
  won: boolean;
  highContrast: boolean;
  wordChainMode: boolean;
}): string {
  const { dayIndex, guesses, target, won, highContrast, wordChainMode } = params;
  const score = won ? `${guesses.length}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`;
  const modeLabel = wordChainMode ? ' (Chain)' : '';
  const header = `WordChain #${dayIndex}${modeLabel} ${score}`;

  const correctEmoji = highContrast ? '🟧' : '🟩';
  const presentEmoji = highContrast ? '🟦' : '🟨';
  const absentEmoji = '⬛';

  const rows = guesses.map((guess) =>
    evaluateGuess(guess, target)
      .map((state) => {
        if (state === 'correct') return correctEmoji;
        if (state === 'present') return presentEmoji;
        return absentEmoji;
      })
      .join('')
  );

  return `${header}\n\n${rows.join('\n')}`;
}
