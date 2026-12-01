# **MVP Document: Daily Word Puzzle Game**

# **1\. Product Overview & Goal**

## **Concept**

A lightweight, browser-based daily word puzzle game where players attempt to guess a hidden 5-letter target word in 6 attempts or less. Each guess provides color-coded tile feedback reflecting letter presence and positional accuracy. The MVP incorporates an optional "Word Chain" mechanic where consecutive daily puzzles share thematic ties or transitional letter constraints (e.g., today's target word starts with the final letter of yesterday's target word).

## **Target Audience**

Casual mobile and desktop web users seeking a brief, friction-free 2-minute daily cognitive break accessible via any modern WebKit or Chromium browser without installation or registration.

## **Core Success Metrics**

* **Player Retention:** Day-1 retention \$\\ge 45%\$, Day-7 retention \$\\ge 20%\$.  
* **Virality:** Share-button click-through rate \$\\ge 15%\$ among players completing a puzzle.  
* **Performance:** Sub-1-second First Contentful Paint (FCP) and Time to Interactive (TTI) on mobile 4G networks.

---

# **2\. Core Gameplay Loop & Rules**

## **Step-by-Step Flow**

1. **Daily Puzzle Initialization:** The client resolves the current calendar day against a deterministic epoch index and loads the designated target word alongside client-side state.  
2. **Grid Interaction:** The user inputs characters into a 6-row by 5-column grid using an on-screen visual keyboard or a physical keyboard.  
3. **Submission & Validation:**  
   * Player presses `Enter`.  
   * Input string is validated for length (\$5\\text{ letters}\$) and cross-checked against a static allowed-dictionary lookup set.  
   * If invalid, the UI triggers a shake animation with an error toast; submission halts.  
4. **Tile Evaluation & Animation:**  
   * Tiles flip sequentially (left-to-right, \$250\\text{ms}\$ stagger).  
   * Visual feedback states map as follows:  
     * **Green (`Correct`):** Letter exists in the target word and is in the exact position.  
     * **Yellow (`Present`):** Letter exists in the target word but is in the wrong position.  
     * **Gray (`Absent`):** Letter does not exist in the remaining pool of target letters.  
5. **State Progression:** On-screen key colors update to reflect the highest precedence state evaluated (`Correct` \> `Present` \> `Absent`).  
6. **Game Conclusion:**  
   * **Win Condition:** Target word guessed within \$\\le 6\$ attempts.  
   * **Loss Condition:** 6 invalid target attempts completed.  
   * Modal displays game statistics (streak, guess distribution) and a one-click emoji grid share option.

## **Edge Cases & Input Rules**

* **Duplicate Letter Allocation:** Priority is given strictly to exact matches (`Correct`). Remaining instances of the same letter in a guess are evaluated left-to-right against the pool of unmatched target letters. Once the count of a specific letter in the target is exhausted, extra instances evaluate to `Absent`.  
* **Invalid Input Handling:** Submissions under 5 letters trigger a row shake animation and a transient alert ("Not enough letters"). Submissions not found in the validation dictionary trigger an alert ("Not in word list").  
* **Animation Lock:** Keypresses and deletion events are ignored during active tile flip animations (\$1.5\\text{s}\$ total lock duration) to preserve state sequence integrity.

---

# **3\. MVP Feature Scope (In-Scope vs. Out-of-Scope)**

| In-Scope (v1.0 MVP) | Out-of-Scope (Post-MVP v2.0) |
| :---- | :---- |
| **Deterministic Daily Seed:** Date-calculated index mapping without backend database requirements. | **User Accounts & Auth:** Third-party OAuth, cross-device sync, user profiles. |
| **Interactive Board:** 5x6 responsive grid with staggered Framer Motion tile flips. | **Global Leaderboards:** Real-time ranking tables and comparative player speed metrics. |
| **Dynamic Visual Keyboard:** On-screen QWERTY key states updating color priorities live. | **Multiplayer Modes:** Real-time head-to-head races or asynchronous challenge links. |
| **Local State Persistence:** Stores active board state, historical statistics, and streak counts in `localStorage`. | **Custom Puzzle Creator:** Tooling allowing users to construct and share custom word links. |
| **Spoiler-Free Native Sharing:** One-click clipboard copy (`navigator.clipboard`) with Web Share API fallback. | **Native Push Notifications:** Daily puzzle reminder prompts and browser notification workers. |
| **First-Time Onboarding:** Auto-showing modal detailing game mechanics on initial visit. | **Monetization & Ads:** Display ad integrations, subscription tiers, or hint purchases. |
| **Theme Controls:** Light, Dark, and High-Contrast (Colorblind) display options. | **Archive Access:** Historical access to past calendar puzzles. |

---

# **4\. Technical Architecture & Data Schema**

## **Recommended Stack**

* **Framework:** Next.js (App Router, Static Export mode) or React 18 \+ Vite.  
* **Language:** TypeScript (Strict mode enabled).  
* **Styling:** Tailwind CSS.  
* **Animations:** Framer Motion (Optimized layout animations and staggered transforms).  
* **Hosting:** Vercel Static Edge CDN.

## **Puzzle Selection Algorithm**

t  
const EPOCH\_DATE \= new Date('2024-01-01T00:00:00Z').getTime();

export function getDailyTargetWord(answers: string\[\]): { word: string; index: number } {  
const now \= new Date();  
const today \= new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())).getTime();  
const dayIndex \= Math.floor((today \- EPOCH\_DATE) / 86400000);  
const wordIndex \= Math.abs(dayIndex) % answers.length;

return {  
word: answers\[wordIndex\].toUpperCase(),  
index: wordIndex  
};  
}

````

### Word Lists Structure
* `answers.json`: Array of $\sim 2,300$ curated, non-obscure 5-letter words.
* `validGuesses.json`: Array of $\sim 12,000$ accepted English dictionary words. Converted to a Javascript `Set` at runtime for $O(1)$ verification overhead.

### LocalStorage State Schema
```json
{
  "version": 1,
  "gameState": {
    "puzzleDate": "2024-03-29",
    "guesses": [
      "CRANE",
      "SLATE"
    ],
    "status": "IN_PROGRESS"
  },
  "stats": {
    "played": 14,
    "won": 12,
    "currentStreak": 4,
    "maxStreak": 7,
    "guessDistribution": {
      "1": 0,
      "2": 1,
      "3": 4,
      "4": 5,
      "5": 2,
      "6": 0
    }
  },
  "settings": {
    "theme": "dark",
    "highContrast": false
  }
}
````

---

# **5\. UI/UX & Accessibility Requirements**

## **Responsive Viewport Constraints**

* Layout utilizes `100dvh` (Dynamic Viewport Height) to prevent mobile browser chrome (address bars) from forcing the keyboard off-screen.  
* Vertical spacing contracts fluidly on short viewports to guarantee that board and controls remain visible without scrolling.

## **Accessibility Features & Color Palettes**

* **High-Contrast Palette:** Standard green/yellow color pairings can be toggled to a high-contrast orange/blue scheme for enhanced accessibility:  
  * Standard Match: `#538D4E` (Green) \$\\rightarrow\$ High-Contrast Match: `#F5793A` (Orange)  
  * Standard Present: `#B59F3B` (Yellow) \$\\rightarrow\$ High-Contrast Present: `#85C0F9` (Blue)  
  * Absent State: `#3A3A3C` (Dark Gray)  
* **Screen Reader & Keyboard Accessibility:**  
  * Full physical keyboard navigation mapping standard letters, `Enter`, and `Backspace`.  
  * Tiles and virtual keys feature explicit `aria-label` attributes reflecting current state (e.g., `"Letter 1, C, Correct"`).  
  * Game status updates utilize `aria-live="polite"` regions for screen-reader announcements upon word submission.

---

# **6\. 1-Week Build Roadmap (Milestones)**

```
Day 1-2: Core Mechanics & Logic Validation
Day 3-4: UI Grid, Keyboard & Animations
Day 5: Persistence, Stats & Emoji Share
Day 6-7: Mobile Polish, A11y & Deployment
```

## **Day 1-2: Core Mechanics & Logic Validation**

* Set up Next.js / Vite TypeScript environment with Tailwind CSS.  
* Integrate and optimize `answers.json` and `validGuesses.json` data loaders.  
* Implement core word evaluation algorithm, including unit tests for duplicate letter edge cases.

## **Day 3-4: UI Grid, Keyboard & Animations**

* Build responsive 5x6 game board using CSS Grid and Flexbox layout components.  
* Build dynamic on-screen visual keyboard synced with evaluate state handlers.  
* Wire up Framer Motion animations for keypress pop, invalid row shake, and staggered tile flips.

## **Day 5: Persistence, Stats & Emoji Share**

* Implement local storage synchronization handlers for mid-game recovery and historical statistics.  
* Create Win/Loss completion modals featuring statistical bar graphs.  
* Build emoji grid generator leveraging `navigator.clipboard` and native fallback options.

## **Day 6-7: Mobile Polish, Accessibility & Deployment**

* Apply `100dvh` constraints and execute cross-browser testing on mobile WebKit and Chrome.  
* Implement High-Contrast visual mode and complete screen reader `aria-label` passes.  
* Configure static output builds and deploy production instance to Vercel CDN.

