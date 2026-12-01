# WordChain — Daily Word Puzzle Game

A lightweight, responsive browser-based daily 5-letter word puzzle game with an optional **Word Chain** mode, built with React, TypeScript, Tailwind CSS, and Framer Motion.

## Features

- **Deterministic Daily Puzzle:** Synchronizes daily 5-letter target words across clients using a deterministic epoch index (`2024-01-01T00:00:00Z`) without requiring a backend database.
- **Optional Word Chain Mode:** Toggle **Word Chain Mode** in Settings to play a linked daily sequence where today's target word starts with the final letter of yesterday's target word.
- **Interactive 5×6 Board & Dynamic Keyboard:**
  - Staggered left-to-right tile flip animations (`250ms` stagger, `1.5s` animation lock) and invalid-row shake feedback.
  - Full physical keyboard and responsive on-screen QWERTY keyboard with live color precedence (`Correct` > `Present` > `Absent`).
  - Accurate duplicate-letter evaluation (exact matches take priority before left-to-right pool matching).
- **Local Persistence & Statistics:** Saves active daily board progress, win rate, current/max streak, and 1–6 guess distribution in `localStorage`.
- **Spoiler-Free Sharing:** One-click emoji grid copy via Clipboard API with Web Share API fallback.
- **Responsive & Accessible:**
  - `100dvh` container-query layout keeps the board and keyboard visible without scrolling on mobile, tablet, and desktop.
  - Light, Dark, and High-Contrast (colorblind-friendly `#F5793A` / `#85C0F9`) themes.
  - `aria-label` tile/key descriptions and `aria-live="polite"` status announcements.

## Tech Stack

- **Framework:** React 18 + Vite
- **Language:** TypeScript (Strict mode)
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Testing:** Vitest

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run unit tests
npm test

# Build production static bundle
npm run build
```

## Project Structure

```text
src/
├── components/
│   ├── GameBoard.tsx       # 5×6 responsive tile grid & flip/shake animations
│   ├── Header.tsx          # Top navigation bar & Word Chain indicator
│   ├── HowToPlayModal.tsx  # First-visit onboarding & rules
│   ├── Keyboard.tsx        # Dynamic on-screen QWERTY keyboard
│   ├── Modal.tsx           # Accessible dialog wrapper
│   ├── SettingsModal.tsx   # Theme, High-Contrast & Word Chain toggles
│   └── StatsModal.tsx      # Statistics, guess distribution & emoji share
├── data/
│   ├── answers.json        # Curated 5-letter target words
│   └── validGuesses.json   # Extended 5-letter valid English guesses
├── types/
│   └── game.ts             # Strict TypeScript interfaces
└── utils/
    ├── dictionary.ts       # O(1) Set-based word validation
    ├── gameLogic.ts        # Daily seed, Word Chain & guess evaluation
    ├── gameLogic.test.ts   # Unit tests for evaluation & edge cases
    └── storage.ts          # localStorage persistence & streak tracking
```
