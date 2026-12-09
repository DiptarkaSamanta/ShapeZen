# ShapeZen — Prism & Shape Logic Deduction Game

👉 **Play the Live Game Here:** **[https://diptarkasamanta.github.io/ShapeZen/](https://diptarkasamanta.github.io/ShapeZen/)**


![ShapeZen Gameplay Screenshot](public/assets/aistudio/image_d35bdf48.png)

**ShapeZen** is a tactile logic deduction puzzle game where players place unique combinations of colorful geometric shapes onto $3\times 3$, $4\times 4$, and $5\times 5$ grids to satisfy every spatial clue simultaneously.

---

## Key Features

- **1,200 Campaign Puzzles**:
  - **Board Sizes**: $3\times 3$ (9 pieces), $4\times 4$ (16 pieces), and $5\times 5$ (25 pieces).
  - **Difficulty Tiers**: `EASY`, `NORMAL`, `HARD`, and `MASTER` — featuring 100 levels per category.
- **Spatial Logic Clues**:
  - **Color Tile**: The cell at that relative position must contain a piece of that **color** (any shape).
  - **Gray Shape**: The cell at that relative position must contain a piece of that **shape** (any color).
  - **Colored Shape**: The cell must contain that exact **color + shape** piece.
  - **Red X (Forbidden Pattern)**: That combination must **not** appear in that arrangement on the board.
- **Custom Game Studio**:
  - Create and save custom puzzles by choosing your own grid size ($3\times 3$, $4\times 4$, or $5\times 5$), difficulty, custom colors, and custom shapes, or arranging pieces directly on the board.
- **Real-Time 8-Theme Engine & Auto Time-of-Day Mode**:
  - Includes **Mint Breeze**, **Neon Night**, **Sunny Day**, **Dreamy Pastel**, **Royal Gold**, **Ocean World**, **Forest Calm**, and **Cyber Arcade**.
  - **Auto Mode** transitions themes automatically based on local time of day (`05:00–11:00` Mint Breeze, `11:00–17:00` Sunny Day, `17:00–20:00` Dreamy Pastel, `20:00–05:00` Neon Night) without interrupting an active puzzle.
  - Includes a **Battery-Saving Mode** for lightweight animations and reduced particle load.
- **Audio & Visual Polish**:
  - Looped background theme music (`public/assets/aistudio/ShapeSweep_Theme_42d2d210.mp3`) with dedicated mute/unmute controls.
  - Web Audio API synthesized sound effects for picking up, snapping, returning, hint chimes, and victory fanfare.
  - Celebratory particle bursts for level victories, new personal best records, and winning streaks.
- **Zero-Scrollbar Responsive Layout**:
  - Designed to fit cleanly in a single viewport window across both mobile and desktop screens.

---

## How to Play

1. **Inspect the Clue Panel**: Every clue card shows a spatial pattern of cells. Tap any clue card to highlight its target cells on the board.
2. **Place Pieces**: Drag and drop pieces from the bottom tray onto the board—or tap a piece and tap a board tile to place or swap it. Double-click (or right-click) a placed piece to return it to the tray.
3. **Use Smart Hints**: Stuck on a deduction? Tap the **Lightbulb** button in the top bar to reveal and lock a verified piece in its true position.
4. **Solve the Board**: When every board tile is filled and all clue cards turn green, the level is complete!

---

## Running Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Build for production**:
   ```bash
   npm run build
   ```
