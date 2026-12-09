import {
  Clue,
  ClueCellConstraint,
  ClueEvaluation,
  CustomPuzzleConfig,
  Difficulty,
  GridSize,
  LevelConfig,
  Piece,
  PieceColor,
  PieceShape,
} from '../types/game';

export const ALL_COLORS: PieceColor[] = [
  'coral',
  'amber',
  'sky',
  'emerald',
  'violet',
  'rose',
  'orange',
  'indigo',
];

export const ALL_SHAPES: PieceShape[] = [
  'star',
  'triangle',
  'circle',
  'diamond',
  'hexagon',
  'heart',
  'crown',
  'bolt',
];

export const COLOR_META: Record<
  PieceColor,
  { name: string; hex: string; lightHex: string; darkHex: string; glow: string }
> = {
  coral: {
    name: 'Coral Red',
    hex: '#FF7461',
    lightHex: '#FF988A',
    darkHex: '#D94B38',
    glow: 'rgba(255, 116, 97, 0.55)',
  },
  amber: {
    name: 'Sunny Gold',
    hex: '#FFD056',
    lightHex: '#FFE18D',
    darkHex: '#D9A426',
    glow: 'rgba(255, 208, 86, 0.55)',
  },
  sky: {
    name: 'Sky Cyan',
    hex: '#48D1FF',
    lightHex: '#8AE3FF',
    darkHex: '#1BA1D1',
    glow: 'rgba(72, 209, 255, 0.55)',
  },
  emerald: {
    name: 'Mint Emerald',
    hex: '#34D399',
    lightHex: '#6EE7B7',
    darkHex: '#059669',
    glow: 'rgba(52, 211, 153, 0.55)',
  },
  violet: {
    name: 'Electric Violet',
    hex: '#A78BFA',
    lightHex: '#C4B5FD',
    darkHex: '#7C3AED',
    glow: 'rgba(167, 139, 250, 0.55)',
  },
  rose: {
    name: 'Hot Pink',
    hex: '#F472B6',
    lightHex: '#F9A8D4',
    darkHex: '#DB2777',
    glow: 'rgba(244, 114, 182, 0.55)',
  },
  orange: {
    name: 'Tangerine',
    hex: '#FB923C',
    lightHex: '#FDBA74',
    darkHex: '#EA580C',
    glow: 'rgba(251, 146, 60, 0.55)',
  },
  indigo: {
    name: 'Royal Indigo',
    hex: '#60A5FA',
    lightHex: '#93C5FD',
    darkHex: '#2563EB',
    glow: 'rgba(96, 165, 250, 0.55)',
  },
};

export const SHAPE_META: Record<PieceShape, { name: string }> = {
  star: { name: 'Star' },
  triangle: { name: 'Triangle' },
  circle: { name: 'Circle' },
  diamond: { name: 'Diamond' },
  hexagon: { name: 'Hexagon' },
  heart: { name: 'Heart' },
  crown: { name: 'Crown' },
  bolt: { name: 'Bolt' },
};

// Deterministic PRNG (Mulberry32) so every numbered level is consistent across reloads
function createRng(seed: number) {
  let t = seed + 0x6d2b79f5;
  return function () {
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates all N*N unique pieces for a given gridSize (using customColors/customShapes if provided)
 */
export function createDeckForGridSize(
  gridSize: GridSize,
  customColors?: PieceColor[],
  customShapes?: PieceShape[]
): Piece[] {
  const colors =
    customColors && customColors.length === gridSize
      ? customColors
      : ALL_COLORS.slice(0, gridSize);
  const shapes =
    customShapes && customShapes.length === gridSize
      ? customShapes
      : ALL_SHAPES.slice(0, gridSize);

  const deck: Piece[] = [];
  for (const shape of shapes) {
    for (const color of colors) {
      deck.push({
        id: `${color}-${shape}`,
        color,
        shape,
      });
    }
  }
  return deck;
}

/**
 * Checks whether a single board piece satisfies a ClueCellConstraint
 */
export function pieceMatchesConstraint(piece: Piece, cell: ClueCellConstraint): boolean {
  if (!cell.active) return true;
  if (cell.color && piece.color !== cell.color) return false;
  if (cell.shape && piece.shape !== cell.shape) return false;
  return true;
}

/**
 * Evaluates a single clue against the current N x N board state.
 */
export function evaluateClue(
  clue: Clue,
  board: (Piece | null)[][]
): ClueEvaluation {
  const gridSize = board.length;

  const checkPlacement = (
    baseR: number,
    baseC: number
  ): {
    allFilled: boolean;
    anyMismatch: boolean;
    allMatched: boolean;
    coords: Array<{ r: number; c: number }>;
  } => {
    let allFilled = true;
    let anyMismatch = false;
    const coords: Array<{ r: number; c: number }> = [];

    for (const cell of clue.cells) {
      if (!cell.active) continue;
      const r = baseR + cell.r;
      const c = baseC + cell.c;
      coords.push({ r, c });

      if (!cell.color && !cell.shape) continue;

      const piece = board[r]?.[c] ?? null;
      if (!piece) {
        allFilled = false;
      } else if (!pieceMatchesConstraint(piece, cell)) {
        anyMismatch = true;
      }
    }

    return {
      allFilled,
      anyMismatch,
      allMatched: allFilled && !anyMismatch,
      coords,
    };
  };

  if (clue.mode === 'fixed') {
    const res = checkPlacement(clue.anchorRow, clue.anchorCol);

    if (!clue.isForbidden) {
      if (res.anyMismatch) {
        return { clueId: clue.id, status: 'violated', matchedCoords: res.coords };
      }
      if (res.allMatched) {
        return { clueId: clue.id, status: 'satisfied', matchedCoords: res.coords };
      }
      return { clueId: clue.id, status: 'pending', matchedCoords: res.coords };
    } else {
      if (res.allMatched) {
        return { clueId: clue.id, status: 'violated', matchedCoords: res.coords };
      }
      if (res.anyMismatch || res.allFilled) {
        return { clueId: clue.id, status: 'satisfied', matchedCoords: res.coords };
      }
      return { clueId: clue.id, status: 'pending', matchedCoords: res.coords };
    }
  }

  const maxR = gridSize - clue.height;
  const maxC = gridSize - clue.width;

  const placements: Array<ReturnType<typeof checkPlacement>> = [];
  for (let r = 0; r <= maxR; r++) {
    for (let c = 0; c <= maxC; c++) {
      placements.push(checkPlacement(r, c));
    }
  }

  if (!clue.isForbidden) {
    const fullMatch = placements.find((p) => p.allMatched);
    if (fullMatch) {
      return { clueId: clue.id, status: 'satisfied', matchedCoords: fullMatch.coords };
    }
    const possibleCandidate = placements.find((p) => !p.anyMismatch);
    if (!possibleCandidate) {
      return {
        clueId: clue.id,
        status: 'violated',
        matchedCoords: placements[0]?.coords ?? [],
      };
    }
    return {
      clueId: clue.id,
      status: 'pending',
      matchedCoords: possibleCandidate.coords,
    };
  } else {
    const forbiddenTriggered = placements.find((p) => p.allMatched);
    if (forbiddenTriggered) {
      return {
        clueId: clue.id,
        status: 'violated',
        matchedCoords: forbiddenTriggered.coords,
      };
    }
    const allResolvedSafe = placements.every((p) => p.anyMismatch || p.allFilled);
    if (allResolvedSafe) {
      return {
        clueId: clue.id,
        status: 'satisfied',
        matchedCoords: [],
      };
    }
    return {
      clueId: clue.id,
      status: 'pending',
      matchedCoords: [],
    };
  }
}

function buildClueDescription(clue: Omit<Clue, 'description'>, gridSize: GridSize): string {
  const constrained = clue.cells.filter((c) => c.active && (c.color || c.shape));
  const parts = constrained.map((c) => {
    const colorName = c.color ? COLOR_META[c.color].name : '';
    const shapeName = c.shape ? SHAPE_META[c.shape].name : 'piece';
    const label = [colorName, shapeName].filter(Boolean).join(' ');
    if (clue.mode === 'fixed') {
      const rowNum = clue.anchorRow + c.r + 1;
      const colNum = clue.anchorCol + c.c + 1;
      return `R${rowNum}C${colNum}: ${label}`;
    }
    return label;
  });

  if (clue.isForbidden) {
    if (clue.mode === 'fixed') {
      return `Forbidden (Red X): Cannot place ${parts.join(' AND ')} together.`;
    }
    return `Forbidden Pattern (Red X): ${clue.width}×${clue.height} (${parts.join(' + ')}) must NOT appear.`;
  }

  if (clue.mode === 'fixed') {
    if (clue.width === gridSize && clue.height === gridSize) {
      return `Board Map Clue: ${parts.join(' · ')}`;
    }
    return `Fixed Region Clue: ${parts.join(' · ')}`;
  }

  return `Floating ${clue.width}×${clue.height} Pattern: Find where ${parts.join(' + ')} fit.`;
}

/**
 * Generates a complete Dr. Logic level for any of the 100+ campaign levels OR a CustomPuzzleConfig!
 */
export function generateLevel(
  gridSize: GridSize,
  difficulty: Difficulty,
  levelNumber: number,
  customConfig?: CustomPuzzleConfig
): LevelConfig {
  const activeGridSize = customConfig ? customConfig.gridSize : gridSize;
  const activeDifficulty = customConfig ? customConfig.difficulty : difficulty;
  const activeColors = customConfig?.colors ?? ALL_COLORS.slice(0, activeGridSize);
  const activeShapes = customConfig?.shapes ?? ALL_SHAPES.slice(0, activeGridSize);

  const seed = customConfig
    ? customConfig.seed
    : activeGridSize * 100000 +
      (['EASY', 'NORMAL', 'HARD', 'MASTER'].indexOf(activeDifficulty) + 1) * 10000 +
      levelNumber * 97;
  const rng = createRng(seed);

  let solution: Piece[][] = [];
  if (
    customConfig?.customSolution &&
    customConfig.customSolution.length === activeGridSize
  ) {
    solution = customConfig.customSolution.map((row) => [...row]);
  } else {
    const deck = shuffleWithRng(
      createDeckForGridSize(activeGridSize, activeColors, activeShapes),
      rng
    );
    for (let r = 0; r < activeGridSize; r++) {
      solution.push(deck.slice(r * activeGridSize, (r + 1) * activeGridSize));
    }
  }

  const clues: Clue[] = [];
  let clueIndex = 1;

  const addClue = (partial: Omit<Clue, 'id' | 'description'>) => {
    const id = `clue-${clueIndex++}`;
    const description = buildClueDescription({ ...partial, id }, activeGridSize);
    clues.push({
      ...partial,
      id,
      description,
    });
  };

  const colorCovered: boolean[][] = Array.from({ length: activeGridSize }, () =>
    Array(activeGridSize).fill(false)
  );
  const shapeCovered: boolean[][] = Array.from({ length: activeGridSize }, () =>
    Array(activeGridSize).fill(false)
  );

  const polyominoTemplates = [
    [
      [0, 1, 1],
      [0, 1, 1],
      [1, 1, 1],
    ],
    [
      [1, 1, 0],
      [1, 1, 0],
      [1, 1, 1],
    ],
    [
      [1, 1, 1],
      [1, 1, 0],
      [0, 1, 0],
    ],
    [
      [1, 1, 1],
      [1, 1, 1],
      [0, 1, 0],
    ],
    [
      [1, 1, 1],
      [0, 0, 1],
    ],
    [
      [1, 1, 1],
      [0, 1, 1],
    ],
  ];

  if (activeDifficulty === 'EASY') {
    const numClues = activeGridSize === 3 ? 6 : activeGridSize === 4 ? 8 : 9;

    for (let i = 0; i < numClues; i++) {
      const template = polyominoTemplates[i % polyominoTemplates.length];
      const h = Math.min(activeGridSize, template.length);
      const w = Math.min(activeGridSize, template[0].length);
      const anchorR = activeGridSize > h ? Math.floor(rng() * (activeGridSize - h + 1)) : 0;
      const anchorC = activeGridSize > w ? Math.floor(rng() * (activeGridSize - w + 1)) : 0;

      const activeCoords: Array<{ r: number; c: number }> = [];
      for (let r = 0; r < h; r++) {
        for (let c = 0; c < w; c++) {
          if (template[r][c] === 1) {
            activeCoords.push({ r, c });
          }
        }
      }

      const shuffledActive = shuffleWithRng(activeCoords, rng);
      const chosen = new Map<string, 'color' | 'shape' | 'both'>();

      shuffledActive.sort((a, b) => {
        const aUncovered =
          (!colorCovered[anchorR + a.r][anchorC + a.c] ? 1 : 0) +
          (!shapeCovered[anchorR + a.r][anchorC + a.c] ? 1 : 0);
        const bUncovered =
          (!colorCovered[anchorR + b.r][anchorC + b.c] ? 1 : 0) +
          (!shapeCovered[anchorR + b.r][anchorC + b.c] ? 1 : 0);
        return bUncovered - aUncovered;
      });

      const revealCount = Math.min(3, shuffledActive.length);
      for (let k = 0; k < revealCount; k++) {
        const coord = shuffledActive[k];
        const br = anchorR + coord.r;
        const bc = anchorC + coord.c;
        const key = `${coord.r},${coord.c}`;

        const roll = rng();
        if (!colorCovered[br][bc] && (roll < 0.45 || shapeCovered[br][bc])) {
          chosen.set(key, 'color');
          colorCovered[br][bc] = true;
        } else if (!shapeCovered[br][bc] && roll < 0.85) {
          chosen.set(key, 'shape');
          shapeCovered[br][bc] = true;
        } else {
          chosen.set(key, 'both');
          colorCovered[br][bc] = true;
          shapeCovered[br][bc] = true;
        }
      }

      const cells: ClueCellConstraint[] = [];
      for (let r = 0; r < h; r++) {
        for (let c = 0; c < w; c++) {
          const isActive = template[r][c] === 1;
          const mode = chosen.get(`${r},${c}`);
          const solPiece = solution[anchorR + r][anchorC + c];
          cells.push({
            r,
            c,
            active: isActive,
            color: mode === 'color' || mode === 'both' ? solPiece.color : undefined,
            shape: mode === 'shape' || mode === 'both' ? solPiece.shape : undefined,
          });
        }
      }

      addClue({
        mode: 'fixed',
        isForbidden: false,
        width: w,
        height: h,
        anchorRow: anchorR,
        anchorCol: anchorC,
        cells,
      });
    }
  } else {
    const targetPositiveClues =
      activeGridSize === 3 ? 6 : activeGridSize === 4 ? 8 : 9;
    const forbiddenCount =
      activeDifficulty === 'NORMAL' ? 0 : activeDifficulty === 'HARD' ? 1 : 2;

    const shapesPool: Array<{ w: number; h: number; mask: number[][]; floating: boolean }> = [
      {
        w: 1,
        h: 3,
        mask: [[1], [1], [1]],
        floating: true,
      },
      {
        w: 2,
        h: 3,
        mask: [
          [0, 1],
          [1, 1],
          [1, 0],
        ],
        floating: true,
      },
      {
        w: 2,
        h: 2,
        mask: [
          [1, 1],
          [0, 1],
        ],
        floating: true,
      },
      {
        w: 3,
        h: 2,
        mask: [
          [1, 1, 1],
          [1, 1, 0],
        ],
        floating: false,
      },
      {
        w: 3,
        h: 3,
        mask: [
          [1, 0, 0],
          [1, 1, 0],
          [1, 1, 1],
        ],
        floating: false,
      },
      {
        w: 1,
        h: 2,
        mask: [[1], [1]],
        floating: true,
      },
      {
        w: 3,
        h: 3,
        mask: [
          [0, 1, 1],
          [0, 1, 1],
          [1, 1, 0],
        ],
        floating: false,
      },
      {
        w: 2,
        h: 2,
        mask: [
          [0, 1],
          [1, 0],
        ],
        floating: true,
      },
    ];

    for (let i = 0; i < targetPositiveClues; i++) {
      const spec = shapesPool[i % shapesPool.length];
      const h = Math.min(activeGridSize, spec.h);
      const w = Math.min(activeGridSize, spec.w);
      const anchorR = Math.floor(rng() * (activeGridSize - h + 1));
      const anchorC = Math.floor(rng() * (activeGridSize - w + 1));

      const activeCoords: Array<{ r: number; c: number }> = [];
      for (let r = 0; r < h; r++) {
        for (let c = 0; c < w; c++) {
          if (spec.mask[r]?.[c] === 1) {
            activeCoords.push({ r, c });
          }
        }
      }

      const sorted = shuffleWithRng(activeCoords, rng).sort((a, b) => {
        const aScore =
          (!colorCovered[anchorR + a.r][anchorC + a.c] ? 1 : 0) +
          (!shapeCovered[anchorR + a.r][anchorC + a.c] ? 1 : 0);
        const bScore =
          (!colorCovered[anchorR + b.r][anchorC + b.c] ? 1 : 0) +
          (!shapeCovered[anchorR + b.r][anchorC + b.c] ? 1 : 0);
        return bScore - aScore;
      });

      const chosen = new Map<string, 'color' | 'shape' | 'both'>();
      const countToReveal = Math.min(sorted.length, activeDifficulty === 'MASTER' ? 2 : 3);

      for (let k = 0; k < countToReveal; k++) {
        const coord = sorted[k];
        const br = anchorR + coord.r;
        const bc = anchorC + coord.c;
        const key = `${coord.r},${coord.c}`;
        const roll = rng();

        if (!colorCovered[br][bc] && roll < 0.42) {
          chosen.set(key, 'color');
          colorCovered[br][bc] = true;
        } else if (!shapeCovered[br][bc] && roll < 0.82) {
          chosen.set(key, 'shape');
          shapeCovered[br][bc] = true;
        } else {
          chosen.set(key, 'both');
          colorCovered[br][bc] = true;
          shapeCovered[br][bc] = true;
        }
      }

      const cells: ClueCellConstraint[] = [];
      for (let r = 0; r < h; r++) {
        for (let c = 0; c < w; c++) {
          const isActive = spec.mask[r]?.[c] === 1;
          const mode = chosen.get(`${r},${c}`);
          const solPiece = solution[anchorR + r][anchorC + c];
          cells.push({
            r,
            c,
            active: isActive,
            color: mode === 'color' || mode === 'both' ? solPiece.color : undefined,
            shape: mode === 'shape' || mode === 'both' ? solPiece.shape : undefined,
          });
        }
      }

      addClue({
        mode: spec.floating && w < activeGridSize ? 'floating' : 'fixed',
        isForbidden: false,
        width: w,
        height: h,
        anchorRow: anchorR,
        anchorCol: anchorC,
        cells,
      });
    }

    for (let f = 0; f < forbiddenCount; f++) {
      const isHorizontal = f % 2 === 1;
      const w = isHorizontal ? Math.min(3, activeGridSize) : 1;
      const h = isHorizontal ? 1 : 2;
      const anchorR = Math.floor(rng() * (activeGridSize - h + 1));
      const anchorC = Math.floor(rng() * (activeGridSize - w + 1));

      const realFirst = solution[anchorR][anchorC];
      const wrongColor =
        activeColors.find((col) => col !== realFirst.color) ?? activeColors[0];
      const wrongShape =
        activeShapes.find((sh) => sh !== realFirst.shape) ?? activeShapes[0];

      const cells: ClueCellConstraint[] = [];
      if (isHorizontal) {
        for (let c = 0; c < w; c++) {
          if (c === 0) {
            cells.push({ r: 0, c, active: true, color: wrongColor, shape: wrongShape });
          } else if (c === w - 1) {
            cells.push({ r: 0, c, active: true, shape: wrongShape });
          } else {
            cells.push({ r: 0, c, active: true });
          }
        }
      } else {
        cells.push({ r: 0, c: 0, active: true, color: wrongColor, shape: activeShapes[0] });
        cells.push({ r: 1, c: 0, active: true, color: realFirst.color });
      }

      const candidateClue: Clue = {
        id: 'temp',
        mode: 'fixed',
        isForbidden: true,
        width: w,
        height: h,
        anchorRow: anchorR,
        anchorCol: anchorC,
        cells,
        description: '',
      };

      const checkEval = evaluateClue(candidateClue, solution);
      if (checkEval.status === 'satisfied') {
        addClue({
          mode: 'fixed',
          isForbidden: true,
          width: w,
          height: h,
          anchorRow: anchorR,
          anchorCol: anchorC,
          cells,
        });
      }
    }
  }

  const maxTotalClues =
    activeDifficulty === 'EASY' ? 6 : activeDifficulty === 'NORMAL' ? 8 : 10;

  const uncoveredCoords: Array<{ r: number; c: number }> = [];
  for (let r = 0; r < activeGridSize; r++) {
    for (let c = 0; c < activeGridSize; c++) {
      if (!colorCovered[r][c] || !shapeCovered[r][c]) {
        uncoveredCoords.push({ r, c });
      }
    }
  }

  const chunkSize = activeGridSize === 5 ? 6 : activeGridSize === 4 ? 5 : 4;
  for (
    let i = 0;
    i < uncoveredCoords.length && clues.length < maxTotalClues;
    i += chunkSize
  ) {
    const chunk = uncoveredCoords.slice(i, i + chunkSize);
    const minR = Math.min(...chunk.map((pt) => pt.r));
    const maxR = Math.max(...chunk.map((pt) => pt.r));
    const minC = Math.min(...chunk.map((pt) => pt.c));
    const maxC = Math.max(...chunk.map((pt) => pt.c));
    const h = Math.max(2, maxR - minR + 1);
    const w = Math.max(2, maxC - minC + 1);
    const anchorR = Math.min(minR, activeGridSize - h);
    const anchorC = Math.min(minC, activeGridSize - w);

    const chunkMap = new Set(chunk.map((pt) => `${pt.r},${pt.c}`));
    const cells: ClueCellConstraint[] = [];

    for (let r = 0; r < h; r++) {
      for (let c = 0; c < w; c++) {
        const br = anchorR + r;
        const bc = anchorC + c;
        const inChunk = chunkMap.has(`${br},${bc}`);
        const solPiece = solution[br][bc];

        const isActive = inChunk || (r === 0 && c === 0) || (r === h - 1 && c === w - 1);
        cells.push({
          r,
          c,
          active: isActive,
          color: inChunk && !colorCovered[br][bc] ? solPiece.color : undefined,
          shape: inChunk && !shapeCovered[br][bc] ? solPiece.shape : undefined,
        });
      }
    }

    addClue({
      mode: 'fixed',
      isForbidden: false,
      width: w,
      height: h,
      anchorRow: anchorR,
      anchorCol: anchorC,
      cells,
    });
  }

  // Ensure clues never exceed maxTotalClues so they always fit side-by-side in 2 rows
  if (clues.length > maxTotalClues) {
    clues.length = maxTotalClues;
  }

  const baseTime = activeGridSize === 3 ? 45 : activeGridSize === 4 ? 95 : 160;
  const diffMultiplier =
    activeDifficulty === 'EASY'
      ? 1
      : activeDifficulty === 'NORMAL'
      ? 1.3
      : activeDifficulty === 'HARD'
      ? 1.6
      : 2.0;

  return {
    id: customConfig
      ? customConfig.id
      : `${activeGridSize}x${activeGridSize}-${activeDifficulty}-${levelNumber}`,
    levelNumber,
    title: customConfig ? customConfig.title : `${activeDifficulty} ${levelNumber}`,
    difficulty: activeDifficulty,
    gridSize: activeGridSize,
    customColors: activeColors,
    customShapes: activeShapes,
    isCustom: Boolean(customConfig),
    solution,
    clues,
    parTimeSeconds: Math.round(baseTime * diffMultiplier),
  };
}
