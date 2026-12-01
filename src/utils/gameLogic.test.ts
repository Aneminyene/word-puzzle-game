import { describe, expect, it } from 'vitest';
import {
  evaluateGuess,
  generateShareText,
  getDailyTargetWord,
  getKeyboardStates,
  getWordChainTargetWord,
} from './gameLogic';
import { ANSWERS, isValidWord } from './dictionary';

describe('evaluateGuess', () => {
  it('evaluates all correct letters', () => {
    expect(evaluateGuess('CRANE', 'CRANE')).toEqual([
      'correct',
      'correct',
      'correct',
      'correct',
      'correct',
    ]);
  });

  it('evaluates all absent letters', () => {
    expect(evaluateGuess('BLIMP', 'CRANE')).toEqual([
      'absent',
      'absent',
      'absent',
      'absent',
      'absent',
    ]);
  });

  it('gives priority to exact matches over earlier duplicate letters', () => {
    // Target: CRANE (one E at index 4)
    // Guess:  EERIE -> E at index 0 should be absent because index 4 is exact match
    expect(evaluateGuess('EERIE', 'CRANE')).toEqual([
      'absent',
      'absent',
      'present',
      'absent',
      'correct',
    ]);
  });

  it('allocates duplicate letters left-to-right against remaining target pool', () => {
    // Target: ABBEY (two Bs at 1,2; E at 3)
    // Guess:  BABES -> B0 present (matches B1), A1 present, B2 correct, E3 correct, S4 absent
    expect(evaluateGuess('BABES', 'ABBEY')).toEqual([
      'present',
      'present',
      'correct',
      'correct',
      'absent',
    ]);
  });

  it('marks extra duplicate letters as absent once target pool is exhausted', () => {
    // Target: APPLE (two Ps at 1,2)
    // Guess:  PUPPY -> P0 present, U1 absent, P2 correct, P3 absent, Y4 absent
    expect(evaluateGuess('PUPPY', 'APPLE')).toEqual([
      'present',
      'absent',
      'correct',
      'absent',
      'absent',
    ]);
  });

  it('handles lowercase inputs consistently', () => {
    expect(evaluateGuess('crane', 'CRANE')).toEqual([
      'correct',
      'correct',
      'correct',
      'correct',
      'correct',
    ]);
  });
});

describe('getKeyboardStates', () => {
  it('maintains precedence correct > present > absent across guesses', () => {
    const states = getKeyboardStates(['SLATE', 'CRANE'], 'CRANE');
    expect(states['A']).toBe('correct');
    expect(states['E']).toBe('correct');
    expect(states['S']).toBe('absent');
    expect(states['L']).toBe('absent');
    expect(states['C']).toBe('correct');

    const statesWithDowngradeAttempt = getKeyboardStates(['CRANE', 'EERIE'], 'CRANE');
    // E was correct in CRANE, and stays correct even if E0 in EERIE is absent
    expect(statesWithDowngradeAttempt['E']).toBe('correct');
    expect(statesWithDowngradeAttempt['R']).toBe('correct');
  });
});

describe('daily puzzle selection & word chain', () => {
  it('returns deterministic daily target words for a given date', () => {
    const d1 = new Date('2026-12-01T08:00:00Z');
    const d2 = new Date('2026-12-01T22:00:00Z');
    const res1 = getDailyTargetWord(ANSWERS, d1);
    const res2 = getDailyTargetWord(ANSWERS, d2);
    expect(res1.word).toBe(res2.word);
    expect(res1.index).toBe(res2.index);
  });

  it('maintains transitional starting letter in Word Chain mode', () => {
    const d1 = new Date('2026-12-01T12:00:00Z');
    const d2 = new Date('2026-12-02T12:00:00Z');
    const day1 = getWordChainTargetWord(ANSWERS, d1);
    const day2 = getWordChainTargetWord(ANSWERS, d2);

    expect(day2.previousWord).toBe(day1.word);
    expect(day2.word[0]).toBe(day1.word[4]);
    expect(day2.requiredStartLetter).toBe(day1.word[4]);
  });

  it('validates all answers are in the runtime dictionary', () => {
    for (const ans of ANSWERS) {
      expect(ans).toMatch(/^[A-Z]{5}$/);
      expect(isValidWord(ans)).toBe(true);
    }
  });
});

describe('generateShareText', () => {
  it('formats standard and high-contrast emoji grids', () => {
    const standard = generateShareText({
      dayIndex: 100,
      guesses: ['SLATE', 'CRANE'],
      target: 'CRANE',
      won: true,
      highContrast: false,
      wordChainMode: false,
    });
    expect(standard).toContain('WordChain #100 2/6');
    expect(standard).toContain('⬛⬛🟩⬛🟩');
    expect(standard).toContain('🟩🟩🟩🟩🟩');

    const hcChainLoss = generateShareText({
      dayIndex: 100,
      guesses: ['BLIMP', 'BLIMP', 'BLIMP', 'BLIMP', 'BLIMP', 'BLIMP'],
      target: 'CRANE',
      won: false,
      highContrast: true,
      wordChainMode: true,
    });
    expect(hcChainLoss).toContain('WordChain #100 (Chain) X/6');
    expect(hcChainLoss).toContain('⬛⬛⬛⬛⬛');
  });
});
