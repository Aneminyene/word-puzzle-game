import answers from '../data/answers.json';
import validGuesses from '../data/validGuesses.json';

export const ANSWERS: string[] = answers;

const VALID_WORD_SET: Set<string> = new Set([
  ...answers.map((w) => w.toUpperCase()),
  ...validGuesses.map((w) => w.toUpperCase()),
]);

export function isValidWord(word: string): boolean {
  return VALID_WORD_SET.has(word.toUpperCase());
}
