# TheArcadeHub — Codebase Audit, Target Structure & Refactoring Roadmap

## 1. Current Codebase Audit

The project currently lives in **3 monolithic files** with no module boundaries, build tooling, or automated checks:

| File | Lines | Size | Current Responsibilities |
| --- | ---: | ---: | --- |
| [index.html](file:///e:/TheArcadeHub/index.html) | 1,424 | ~73.7 KB | App shell, 24 game cards across 3 category grids, modals (`authModal`, `gameOverModal`, `settingsModal`), inline `<style>` (lines 9–83), and an inline `<script>` (lines 556–1422) containing tab/theme logic plus full Tic Tac Toe & Paper.io implementations. |
| [style.css](file:///e:/TheArcadeHub/style.css) | 1,691 | ~50.4 KB | Base CSS variables, CRT scanlines, starfield/UFO/hero animations, navbar, modals, game grid cards, per-game card logo/deco animations, Connect 4 DOM styles, and theme classes. |
| [script.js](file:///e:/TheArcadeHub/script.js) | 6,047 | ~252.4 KB | `localStorage` persistence, auth, 12 SVG `pixelAvatars`, dynamically injected `profileModal` & `scoreboardModal`, settings, canvas lifecycle, particle helper, Web Audio BGM, homepage/UFO animations, and 22+ inline game implementations. |

### Current Game Inventory

- **Retro (`#retroGrid` — 13 cards):** `tetris`, `invaders` (Normal, Endless, Boss), `snake`, `pong`, `breakout`, `flappy`, `dodge`, `clicker`, `memory`, `typing`, `doodle`, `simon`, `platformer`
- **Brain (`#brainGrid` — 9 cards):** `2048`, `sudoku`, `minesweeper`, `wordle`, `tictactoe`, `math`, `chess`, `connect4`, `stroop`
- **New Era (`#newEraGrid` — 2 cards):** `crossy`, `paperio`
- **Unwired / Orphaned in `script.js`:**
  - `cycles` (`startCyclesGame()` exists at line 5827 and `updateGameControls` handles `'cycles'` at line 484, but `startGame()` has no branch and `index.html` has no card).
  - `pacman` (`startGame()` branches to `startPacmanGame()` at line 654, but the function and card do not exist).

### Key Structural Issues & Technical Debt Identified

1. **Split & Duplicate Logic Across `index.html` and `script.js`:**
   - `switchTab()`, `applyTheme()`, and `toggleThemeMode()` live in `index.html` instead of JS modules, mutating `window.setActiveGrid` in `script.js`.
   - Tic Tac Toe exists twice: `initTicTacToeGame()` in `index.html` (lines 755–1001, wired to the card button) and `startTicTacToeGame()` in `script.js` (line 1887).
   - Paper.io lives in `index.html` (`initPaperIOGame()`, lines 1021–1422), while `script.js` `startGame('paperio')` calls an undefined `startPaperIoGame()` (line 680).
   - Inline `<style>` in `index.html` overrides `:root` variables from `style.css` (`--accent`, `--main-font`).
2. **Fragile Lifecycle & Event Cleanup:**
   - Games rely on a single shared global `gameInterval` and overwrite `document.onkeydown`, `document.onkeyup`, `canvas.onclick`, and `canvas.oncontextmenu`.
   - `initTicTacToeGame` and `initPaperIOGame` bypass `loadGame()`/`endGame()`, clone-replace `#retryBtn`/`#exitBtn`, and wrap `#backToLibrary.onclick`, which can accumulate stale handlers or leave `requestAnimationFrame` loops running.
   - `showModal` is defined twice in `script.js` (lines 73 and 444), and `authModal` references `#rememberMeCheck` which is missing from `index.html`.
   - Profile & Scoreboard dropdown items in `index.html` have `alert('... Coming Soon!')` stubs that are replaced dynamically on `loginUser()`, and Profile/Scoreboard/Invaders Mode modals inject inline HTML/CSS instead of sharing modal templates/styles.
3. **Hardcoded Styling & Mixed Rendering:**
   - Dynamic modals in `script.js` hardcode hex colors instead of using CSS custom properties (`--bg-color`, `--accent`, `--text`), breaking Light Mode consistency.
   - All game cards (24 blocks of repetitive HTML + decorative markup) are hand-written in `index.html` rather than rendered from a central game registry/metadata config.

---

## 2. Proposed Target Project Structure

Use **native ES Modules** (`<script type="module" src="src/main.js">`) and modular CSS (`@import` or linked sheets). This keeps the project zero-dependency and directly runnable via any static dev server (e.g., VS Code Live Server, `npx serve`, or `python -m http.server`), while staying ready for Vite if bundling is added later.

```text
TheArcadeHub/
├── index.html                  # Clean semantic shell (navbar, hero, containers, static modal shells)
├── ROADMAP.md                  # This architecture & migration plan
├── styles/
│   ├── main.css                # Entry point importing base, layout, themes, and game styles
│   ├── tokens.css              # :root design tokens, dark/light & category theme variables
│   ├── base.css                # Reset, typography, buttons, scrollbars, CRT scanlines, animations
│   ├── layout.css              # Navbar, hamburger drawer, hero section, UFO/space background
│   ├── modals.css              # Unified modal styles (Auth, Profile, Scoreboard, Settings, GameOver)
│   ├── library.css             # Category tabs, game grid, game cards, loading & active game overlay
│   └── decorations.css         # Per-game card deco animations & Connect 4 DOM board styles
└── src/
    ├── main.js                 # App bootstrap, session restore, global event wiring
    ├── core/
    │   ├── storage.js          # localStorage schema, migration, user/settings/score helpers
    │   ├── auth.js             # Login, signup, logout, delete account, auth modal controller
    │   ├── audio.js            # Shared Web Audio context, BGM loop, and reusable SFX helper
    │   ├── theme.js            # Category tab switching + dark/light theme application & persistence
    │   ├── particles.js        # Shared canvas particle burst & render utilities
    │   └── gameRunner.js       # Central game lifecycle manager (mount, timer/rAF/listener cleanup, endGame)
    ├── data/
    │   ├── avatars.js          # 12 pixel SVG avatar definitions
    │   └── gamesRegistry.js    # Single source of truth: id, title, category, description, controls, deco, loader
    ├── ui/
    │   ├── libraryView.js      # Renders game cards from gamesRegistry, handles tab switching & active grid
    │   ├── navbar.js           # User greeting, avatar badge, hamburger dropdown menu
    │   ├── profileModal.js     # Profile stats, username rename, avatar picker
    │   ├── scoreboardModal.js  # Per-user high scores & play counts display
    │   ├── settingsModal.js    # Dark mode, Music, SFX, Delete Account controls
    │   ├── gameOverModal.js    # Win / glitch Game Over modal with Retry & Exit hooks
    │   └── homeAnimations.js   # Hero floating letters, homepage canvas bg, interactive UFO controller
    └── games/
        ├── retro/
        │   ├── tetris.js
        │   ├── invaders.js     # Includes Normal, Endless, Boss mode selector via UI helper
        │   ├── snake.js
        │   ├── pong.js
        │   ├── breakout.js
        │   ├── flappy.js
        │   ├── dodge.js
        │   ├── clicker.js
        │   ├── memory.js
        │   ├── typing.js
        │   ├── doodle.js
        │   ├── simon.js
        │   └── platformer.js
        ├── brain/
        │   ├── game2048.js
        │   ├── sudoku.js
        │   ├── minesweeper.js
        │   ├── wordle.js
        │   ├── tictactoe.js    # Unified single implementation (merges index.html & script.js versions)
        │   ├── mathMaster.js
        │   ├── chess.js
        │   ├── connect4.js
        │   └── stroop.js
        └── newera/
            ├── crossyChicken.js
            ├── paperIo.js      # Extracted from index.html, wired to gameRunner & high scores
            └── cyberCycles.js  # Extracted from script.js (startCyclesGame), wired to registry & grid
```

---

## 3. Implementation Roadmap

### Phase 1 — CSS & HTML Shell Cleanup (Zero Behavior Change)
- [x] Create `styles/` (`tokens.css`, `base.css`, `layout.css`, `modals.css`, `library.css`, `decorations.css`, `main.css`).
- [x] Move the inline `<style>` from `index.html` (lines 9–83) into `styles/tokens.css` & `styles/decorations.css`, resolving duplicate `:root` declarations.
- [x] Replace inline styles in `index.html` and dynamic JS modals with clean CSS classes using theme variables so dark/light mode applies uniformly.
- [x] Remove dead/stub inline `onclick="alert(...)"` links in `index.html` and restore/verify `#rememberMeCheck` in `authModal` if needed.

### Phase 2 — Core Infrastructure & UI Modules (`src/core/`, `src/data/`, `src/ui/`)
- [x] Extract `src/core/storage.js`, `src/data/avatars.js`, and `src/core/audio.js` (also adding a shared `playTone()` helper for games).
- [x] Extract `src/core/auth.js` (removing the duplicate `showModal` definition) and `src/ui/navbar.js`.
- [x] Extract `src/ui/profileModal.js`, `src/ui/scoreboardModal.js`, `src/ui/settingsModal.js`, `src/ui/gameOverModal.js`, and `src/ui/homeAnimations.js`.
- [x] Extract `src/core/theme.js` from `index.html` inline script (`switchTab`, `applyTheme`, `toggleThemeMode`) and persist dark/light preference in `arcadeData.settings`.
- [x] Create `src/data/gamesRegistry.js` and `src/ui/libraryView.js` to dynamically render game cards into `#retroGrid`, `#brainGrid`, and `#newEraGrid` (eliminating 250+ lines of repetitive HTML).

### Phase 3 — Unified Game Runner & Lifecycle Contract
- [x] Build `src/core/gameRunner.js` with a standard **Game Module Contract** (`start(context, explicitVariant)` returning optional cleanup).
- [x] Ensure `gameRunner.js` tracks and automatically tears down **all** `setInterval`, `setTimeout`, `requestAnimationFrame`, DOM listeners, and temporary DOM containers (like `#c4-container`, `#pioLeaderboard`, or mode modals) when switching games, retrying, or clicking **Back to Library**.
- [x] Route **all** games (including Tic Tac Toe, Paper.io, and Cyber Cycles) through `gameRunner.loadGame(id)` so high scores, play counts, controls text, and Game Over modal work identically everywhere.
- [x] Add `src/core/touchControls.js` with responsive virtual arcade controls (D-Pad, L/R + Action, Up/Down, Tap, Flag Mode toggle for Minesweeper, Number Pad for Sudoku, QWERTY keyboard for Wordle, Mobile Typing input for Word Rain, canvas swipe gestures, and scaled canvas coordinates).

### Phase 4 — Extract Games into `src/games/`
- [x] **Batch 1 (New Era + Duplicates First):**
  - Unified `tictactoe.js` (wave-based AI from `index.html`, routed through `gameRunner` & high scores).
  - Extracted `paperIo.js` into `src/games/newera/paperIo.js` and hooked high scores into `storage.js`.
  - Extracted `crossyChicken.js` and wired `cyberCycles.js` (`startCyclesGame`) into `gamesRegistry.js` under New Era.
- [x] **Batch 2 (Brain Games):** Extracted `game2048.js`, `sudoku.js`, `minesweeper.js`, `wordle.js`, `mathMaster.js`, `chess.js`, `connect4.js`, `stroop.js`.
- [x] **Batch 3 (Retro Games):** Extracted `tetris.js`, `invaders.js`, `snake.js`, `pong.js`, `breakout.js`, `flappy.js`, `dodge.js`, `clicker.js`, `memory.js`, `typing.js`, `doodle.js`, `simon.js`, `platformer.js`.
- [x] Support **dynamic `import()`** in `gamesRegistry.js` so each game module is only loaded when clicked, keeping initial page load fast.
- [x] Retire the monolithic `script.js`, `style.css`, and the inline `<script>` / `<style>` blocks in `index.html`.

### Phase 5 — Verification & Polish
- [ ] Serve locally over HTTP (required for ES modules, e.g. `npx serve .` or `python -m http.server`) and smoke-test:
  - Signup, Login, Remember Me, Profile edit/avatar switch, Scoreboard, Settings (Music/SFX/Dark-Light toggle), Account deletion.
  - Launching, playing, retrying, and exiting every game across Retro, Brain, and New Era without console errors, leaked intervals/rAF loops, or stuck key listeners.
- [ ] Optional next-step enhancements once modularized:
  - Responsive canvas scaling & touch/on-screen D-pad controls for mobile play.
  - Keyboard shortcuts (`Esc` to pause/exit), pause overlay, and global/local multi-user leaderboard view.
  - Add `package.json` with ESLint/Prettier or Vite for bundling/minification.
