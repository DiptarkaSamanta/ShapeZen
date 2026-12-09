export type PieceColor =
  | 'coral'
  | 'amber'
  | 'sky'
  | 'emerald'
  | 'violet'
  | 'rose'
  | 'orange'
  | 'indigo';

export type PieceShape =
  | 'star'
  | 'triangle'
  | 'circle'
  | 'diamond'
  | 'hexagon'
  | 'heart'
  | 'crown'
  | 'bolt';

export type GridSize = 3 | 4 | 5;
export type Difficulty = 'EASY' | 'NORMAL' | 'HARD' | 'MASTER';
export type BoardCategory = '3' | '4' | '5' | 'CUSTOM';

export interface Piece {
  id: string;
  color: PieceColor;
  shape: PieceShape;
}

export interface ClueCellConstraint {
  /** Row offset within the clue's bounding box (0 to height-1) */
  r: number;
  /** Col offset within the clue's bounding box (0 to width-1) */
  c: number;
  /** Whether this cell is part of the polyomino shape */
  active: boolean;
  /** Optional color constraint (if omitted and shape is present, renders as gray shape on white tile) */
  color?: PieceColor;
  /** Optional shape constraint (if omitted and color is present, renders as solid colored square) */
  shape?: PieceShape;
}

export interface Clue {
  id: string;
  /**
   * 'fixed': The clue represents the full N x N board or a fixed-anchor region at (anchorRow, anchorCol).
   * 'floating': The polyomino pattern (width x height) can appear at ANY valid translation on the board.
   */
  mode: 'fixed' | 'floating';
  /** If true, this clue has a red X over it: the pattern MUST NOT occur at the fixed anchor (or anywhere if floating). */
  isForbidden: boolean;
  width: number;
  height: number;
  /** For fixed clues, the top-left row/col on the main N x N board */
  anchorRow: number;
  anchorCol: number;
  cells: ClueCellConstraint[];
  /** Human-friendly deduction hint text shown when inspecting this clue */
  description: string;
}

export type ClueStatus = 'pending' | 'satisfied' | 'violated';

export interface ClueEvaluation {
  clueId: string;
  status: ClueStatus;
  /** Board coordinates (r, c) involved in matching or violating this clue */
  matchedCoords: Array<{ r: number; c: number }>;
}

export interface LevelConfig {
  id: string;
  levelNumber: number;
  title: string;
  difficulty: Difficulty;
  gridSize: GridSize;
  customColors?: PieceColor[];
  customShapes?: PieceShape[];
  isCustom?: boolean;
  solution: Piece[][]; // gridSize x gridSize
  clues: Clue[];
  parTimeSeconds: number;
}

export interface CustomPuzzleConfig {
  id: string;
  title: string;
  gridSize: GridSize;
  difficulty: Difficulty;
  colors: PieceColor[];
  shapes: PieceShape[];
  seed: number;
  /** Optional user-defined board arrangement */
  customSolution?: Piece[][];
  createdAt: number;
}

export interface LevelProgress {
  completed: boolean;
  bestTimeSeconds: number | null;
  stars: number; // 1 to 3
}
