import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Lightbulb,
  RotateCcw,
  Volume2,
  VolumeX,
  Trophy,
  ArrowRight,
  HelpCircle,
  CheckCircle2,
  Sparkles,
  Undo2,
  Lock,
  Award,
  Plus,
  Play,
  LogOut,
  Sliders,
  Palette,
  Pause,
  Flame,
  Star,
  Clock,
  Music,
} from 'lucide-react';
import {
  BoardCategory,
  ClueEvaluation,
  CustomPuzzleConfig,
  Difficulty,
  GridSize,
  LevelConfig,
  LevelProgress,
  Piece,
} from './types/game';
import {
  COLOR_META,
  SHAPE_META,
  createDeckForGridSize,
  evaluateClue,
  generateLevel,
} from './utils/puzzleEngine';
import {
  THEMES,
  ThemeId,
  ThemeMode,
  getAutoThemeForLocalTime,
} from './utils/themeEngine';
import { ShapeSvg } from './components/ShapeSvg';
import { ClueCard } from './components/ClueCard';
import { ParticleCanvas } from './components/ParticleCanvas';
import { HowToPlayModal } from './components/HowToPlayModal';
import { CustomCreatorView } from './components/CustomCreatorView';
import { ThemeGalleryView } from './components/ThemeGalleryView';
import { sound } from './utils/sound';

const DIFFICULTIES: Difficulty[] = ['EASY', 'NORMAL', 'HARD', 'MASTER'];
const GRID_SIZES: GridSize[] = [3, 4, 5];
const LEVELS_PER_TIER = 100;
const LEVELS_PER_PAGE = 20;

const DEFAULT_CUSTOM_PUZZLES: CustomPuzzleConfig[] = [
  {
    id: 'custom-preset-1',
    title: 'Royal Hearts & Crowns',
    gridSize: 3,
    difficulty: 'EASY',
    colors: ['rose', 'amber', 'indigo'],
    shapes: ['crown', 'heart', 'star'],
    seed: 482910,
    createdAt: 1730000000000,
  },
  {
    id: 'custom-preset-2',
    title: 'Neon Voltage 4×4',
    gridSize: 4,
    difficulty: 'NORMAL',
    colors: ['orange', 'violet', 'sky', 'emerald'],
    shapes: ['bolt', 'diamond', 'crown', 'hexagon'],
    seed: 719345,
    createdAt: 1730000001000,
  },
];

interface BoardHistorySnapshot {
  board: (Piece | null)[][];
}

export default function App() {
  // Screen state: 'menu' | 'play'
  // Menu sub-views: 'levels' | 'builder' | 'themes'
  const [screen, setScreen] = useState<'menu' | 'play'>('menu');
  const [menuMode, setMenuMode] = useState<'levels' | 'builder' | 'themes'>('levels');

  // Theme Engine state (persisted in localStorage)
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('shapesweep_theme_mode');
    return saved === 'manual' || saved === 'auto' ? saved : 'auto';
  });

  const [manualThemeId, setManualThemeId] = useState<ThemeId>(() => {
    const saved = localStorage.getItem('shapesweep_manual_theme') as ThemeId | null;
    return saved && THEMES[saved] ? saved : 'mint-breeze';
  });

  const [activeThemeId, setActiveThemeId] = useState<ThemeId>(() => {
    const savedMode = localStorage.getItem('shapesweep_theme_mode');
    const savedManual = localStorage.getItem('shapesweep_manual_theme') as ThemeId | null;
    if (savedMode === 'manual' && savedManual && THEMES[savedManual]) {
      return savedManual;
    }
    return getAutoThemeForLocalTime();
  });

  const [pendingAutoThemeId, setPendingAutoThemeId] = useState<ThemeId | null>(null);

  const [batterySaver, setBatterySaver] = useState<boolean>(() => {
    return localStorage.getItem('shapesweep_battery_saver') === 'true';
  });

  const activeTheme = useMemo(
    () => THEMES[activeThemeId] ?? THEMES['mint-breeze'],
    [activeThemeId]
  );

  // Sync CSS variables to :root whenever activeTheme changes
  useEffect(() => {
    const root = document.documentElement;
    Object.entries(activeTheme.vars).forEach(([key, val]) => {
      root.style.setProperty(key, val);
    });
  }, [activeTheme]);

  // Game configuration state
  const [boardCategory, setBoardCategory] = useState<BoardCategory>('3');
  const [gridSize, setGridSize] = useState<GridSize>(3);
  const [difficulty, setDifficulty] = useState<Difficulty>('EASY');
  const [levelNumber, setLevelNumber] = useState<number>(1);
  const [levelPage, setLevelPage] = useState<number>(0);

  // Saved Custom Puzzles in localStorage
  const [customPuzzles, setCustomPuzzles] = useState<CustomPuzzleConfig[]>(() => {
    try {
      const saved = localStorage.getItem('dr_logic_custom_puzzles_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore error
    }
    return DEFAULT_CUSTOM_PUZZLES;
  });

  const [activeCustomId, setActiveCustomId] = useState<string>(() =>
    customPuzzles[0]?.id ?? 'custom-preset-1'
  );

  const activeCustomConfig = useMemo(
    () =>
      customPuzzles.find((c) => c.id === activeCustomId) ??
      customPuzzles[0] ??
      undefined,
    [customPuzzles, activeCustomId]
  );

  // Active level & board state
  const levelConfig: LevelConfig = useMemo(() => {
    if (boardCategory === 'CUSTOM' && activeCustomConfig) {
      return generateLevel(
        activeCustomConfig.gridSize,
        activeCustomConfig.difficulty,
        1,
        activeCustomConfig
      );
    }
    return generateLevel(gridSize, difficulty, levelNumber);
  }, [boardCategory, activeCustomConfig, gridSize, difficulty, levelNumber]);

  const effectiveGridSize = levelConfig.gridSize;

  const [board, setBoard] = useState<(Piece | null)[][]>(() =>
    Array.from({ length: 3 }, () => Array(3).fill(null))
  );
  const [lockedCells, setLockedCells] = useState<Set<string>>(() => new Set());
  const [history, setHistory] = useState<BoardHistorySnapshot[]>([]);

  // Selection & Drag state
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [selectedClueId, setSelectedClueId] = useState<string | null>(null);
  const [draggedPiece, setDraggedPiece] = useState<{
    piece: Piece;
    fromBoard?: { r: number; c: number };
  } | null>(null);
  const [dragOverCell, setDragOverCell] = useState<{ r: number; c: number } | null>(null);

  // Timer, Pause, Score, Streak & Feedback state
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isWon, setIsWon] = useState<boolean>(false);
  const [isNewRecord, setIsNewRecord] = useState<boolean>(false);
  const [lastRoundScore, setLastRoundScore] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => sound.isEnabled());
  const [musicEnabled, setMusicEnabled] = useState<boolean>(() => sound.isMusicEnabled());
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState<boolean>(false);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [lastHintedCellKey, setLastHintedCellKey] = useState<string | null>(null);
  const [boardShake, setBoardShake] = useState<boolean>(false);

  const [totalScore, setTotalScore] = useState<number>(() => {
    const saved = localStorage.getItem('shapesweep_total_score');
    return saved ? parseInt(saved, 10) || 0 : 0;
  });

  const [streakCount, setStreakCount] = useState<number>(() => {
    const saved = localStorage.getItem('shapesweep_streak');
    return saved ? parseInt(saved, 10) || 0 : 0;
  });

  // Particle burst triggers
  const [particleTrigger, setParticleTrigger] = useState<number>(0);
  const [particleMode, setParticleMode] = useState<
    'win' | 'hint' | 'record' | 'streak' | 'idle'
  >('idle');

  // Persistent progress map in localStorage
  const [progressMap, setProgressMap] = useState<Record<string, LevelProgress>>(() => {
    try {
      const saved = localStorage.getItem('dr_logic_progress_v1');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Set of piece IDs currently placed on the board
  const placedPieceIds = useMemo(() => {
    const set = new Set<string>();
    for (const row of board) {
      for (const cell of row) {
        if (cell) set.add(cell.id);
      }
    }
    return set;
  }, [board]);

  // Automatic Time-Based Theme Switching (Safe Transition: never interrupts an ongoing puzzle!)
  const checkAutoTheme = useCallback(() => {
    if (themeMode !== 'auto') {
      setPendingAutoThemeId(null);
      return;
    }
    const targetAutoId = getAutoThemeForLocalTime();
    if (targetAutoId === activeThemeId) {
      setPendingAutoThemeId(null);
      return;
    }

    // If a puzzle is actively in progress on the play screen, queue it for the next round/menu transition
    const puzzleInProgress =
      screen === 'play' && !isWon && (placedPieceIds.size > 0 || elapsedSeconds > 2);
    if (puzzleInProgress) {
      setPendingAutoThemeId(targetAutoId);
    } else {
      setActiveThemeId(targetAutoId);
      setPendingAutoThemeId(null);
    }
  }, [themeMode, activeThemeId, screen, isWon, placedPieceIds.size, elapsedSeconds]);

  // Check auto theme periodically & on window focus / visibilitychange
  useEffect(() => {
    checkAutoTheme();
    const interval = setInterval(checkAutoTheme, 30000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkAutoTheme();
      }
    };
    window.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', checkAutoTheme);
    return () => {
      clearInterval(interval);
      window.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', checkAutoTheme);
    };
  }, [checkAutoTheme]);

  // Apply any queued auto-theme immediately when returning to menu or finishing a round
  useEffect(() => {
    if (pendingAutoThemeId && (screen === 'menu' || isWon)) {
      setActiveThemeId(pendingAutoThemeId);
      setPendingAutoThemeId(null);
    }
  }, [pendingAutoThemeId, screen, isWon]);

  const handleSelectThemeMode = (mode: ThemeMode) => {
    setThemeMode(mode);
    localStorage.setItem('shapesweep_theme_mode', mode);
    if (mode === 'auto') {
      const targetAuto = getAutoThemeForLocalTime();
      setActiveThemeId(targetAuto);
      setPendingAutoThemeId(null);
    } else {
      setActiveThemeId(manualThemeId);
      setPendingAutoThemeId(null);
    }
  };

  const handleSelectManualTheme = (id: ThemeId) => {
    setThemeMode('manual');
    setManualThemeId(id);
    setActiveThemeId(id);
    setPendingAutoThemeId(null);
    localStorage.setItem('shapesweep_theme_mode', 'manual');
    localStorage.setItem('shapesweep_manual_theme', id);
  };

  const handleToggleBatterySaver = () => {
    setBatterySaver((prev) => {
      const next = !prev;
      localStorage.setItem('shapesweep_battery_saver', String(next));
      return next;
    });
  };

  // Reset board whenever levelConfig changes
  const initBoardForLevel = useCallback((size: GridSize) => {
    setBoard(Array.from({ length: size }, () => Array(size).fill(null)));
    setLockedCells(new Set());
    setHistory([]);
    setSelectedPieceId(null);
    setSelectedClueId(null);
    setElapsedSeconds(0);
    setIsPaused(false);
    setIsWon(false);
    setIsNewRecord(false);
    setHintsUsed(0);
    setLastHintedCellKey(null);
  }, []);

  useEffect(() => {
    initBoardForLevel(levelConfig.gridSize);
  }, [levelConfig, initBoardForLevel]);

  useEffect(() => {
    setLevelPage(Math.floor((levelNumber - 1) / LEVELS_PER_PAGE));
  }, [levelNumber]);

  // Live 1-second timer while playing and not paused
  useEffect(() => {
    if (isWon || isPaused || screen !== 'play') return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isWon, isPaused, screen]);

  const formattedTime = useMemo(() => {
    const mins = Math.floor(elapsedSeconds / 60);
    const secs = elapsedSeconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }, [elapsedSeconds]);

  // Full deck of unique pieces for current levelConfig
  const fullDeck = useMemo(
    () =>
      createDeckForGridSize(
        levelConfig.gridSize,
        levelConfig.customColors,
        levelConfig.customShapes
      ),
    [levelConfig]
  );

  // Available pieces remaining in the bottom tray
  const trayPieces = useMemo(
    () => fullDeck.filter((p) => !placedPieceIds.has(p.id)),
    [fullDeck, placedPieceIds]
  );

  // Evaluate all clues against the current board state
  const clueEvaluations: Record<string, ClueEvaluation> = useMemo(() => {
    const map: Record<string, ClueEvaluation> = {};
    for (const clue of levelConfig.clues) {
      map[clue.id] = evaluateClue(clue, board);
    }
    return map;
  }, [levelConfig.clues, board]);

  const satisfiedCount = useMemo(
    () =>
      Object.values(clueEvaluations).filter((ev) => ev.status === 'satisfied').length,
    [clueEvaluations]
  );

  const violatedCount = useMemo(
    () =>
      Object.values(clueEvaluations).filter((ev) => ev.status === 'violated').length,
    [clueEvaluations]
  );

  // Highlighted board cells from the currently selected clue
  const highlightedCellKeys = useMemo(() => {
    const set = new Set<string>();
    if (!selectedClueId) return set;
    const clue = levelConfig.clues.find((c) => c.id === selectedClueId);
    if (!clue) return set;

    if (clue.mode === 'fixed') {
      for (const cell of clue.cells) {
        if (cell.active) {
          set.add(`${clue.anchorRow + cell.r},${clue.anchorCol + cell.c}`);
        }
      }
    } else {
      const ev = clueEvaluations[selectedClueId];
      if (ev) {
        for (const pt of ev.matchedCoords) {
          set.add(`${pt.r},${pt.c}`);
        }
      }
    }
    return set;
  }, [selectedClueId, levelConfig.clues, clueEvaluations]);

  // Check for win condition whenever board changes
  useEffect(() => {
    if (isWon) return;
    const totalCells = effectiveGridSize * effectiveGridSize;
    if (placedPieceIds.size === totalCells) {
      const allSatisfied = levelConfig.clues.every(
        (c) => clueEvaluations[c.id]?.status === 'satisfied'
      );
      if (allSatisfied) {
        setIsWon(true);
        sound.playWin();

        const stars =
          hintsUsed === 0 && elapsedSeconds <= levelConfig.parTimeSeconds
            ? 3
            : hintsUsed <= 1
            ? 2
            : 1;

        const existing = progressMap[levelConfig.id];
        const beatRecord =
          !existing?.completed ||
          (existing.bestTimeSeconds != null && elapsedSeconds < existing.bestTimeSeconds);
        setIsNewRecord(beatRecord);

        const nextStreak = streakCount + 1;
        setStreakCount(nextStreak);
        localStorage.setItem('shapesweep_streak', String(nextStreak));

        const basePoints = effectiveGridSize * 150;
        const speedBonus = Math.max(0, (levelConfig.parTimeSeconds - elapsedSeconds) * 5);
        const streakBonus = Math.min(500, nextStreak * 40);
        const roundPoints = Math.max(100, basePoints + speedBonus + streakBonus - hintsUsed * 75);
        setLastRoundScore(roundPoints);

        setTotalScore((prev) => {
          const updatedScore = prev + roundPoints;
          localStorage.setItem('shapesweep_total_score', String(updatedScore));
          return updatedScore;
        });

        setParticleMode(beatRecord ? 'record' : nextStreak >= 3 ? 'streak' : 'win');
        setParticleTrigger((prev) => prev + 1);

        setProgressMap((prev) => {
          const prevEntry = prev[levelConfig.id];
          const bestTime =
            prevEntry?.bestTimeSeconds != null
              ? Math.min(prevEntry.bestTimeSeconds, elapsedSeconds)
              : elapsedSeconds;
          const bestStars = prevEntry ? Math.max(prevEntry.stars, stars) : stars;
          const updated = {
            ...prev,
            [levelConfig.id]: {
              completed: true,
              bestTimeSeconds: bestTime,
              stars: bestStars,
            },
          };
          try {
            localStorage.setItem('dr_logic_progress_v1', JSON.stringify(updated));
          } catch {
            // ignore storage errors
          }
          return updated;
        });
      }
    }
  }, [
    isWon,
    effectiveGridSize,
    placedPieceIds.size,
    levelConfig,
    clueEvaluations,
    elapsedSeconds,
    hintsUsed,
    progressMap,
    streakCount,
  ]);

  const triggerGentleFeedbackShake = () => {
    setBoardShake(true);
    setTimeout(() => setBoardShake(false), 380);
  };

  const pushHistory = (currentBoard: (Piece | null)[][]) => {
    const cloned = currentBoard.map((row) => [...row]);
    setHistory((prev) => [...prev.slice(-24), { board: cloned }]);
  };

  const placePieceAt = (
    piece: Piece,
    targetR: number,
    targetC: number,
    sourceCoords?: { r: number; c: number }
  ) => {
    if (isWon || isPaused) return;
    if (lockedCells.has(`${targetR},${targetC}`)) {
      sound.playConflict();
      triggerGentleFeedbackShake();
      return;
    }
    if (
      sourceCoords &&
      lockedCells.has(`${sourceCoords.r},${sourceCoords.c}`)
    ) {
      sound.playConflict();
      triggerGentleFeedbackShake();
      return;
    }

    pushHistory(board);

    const nextBoard = board.map((row) => [...row]);
    const existingAtTarget = nextBoard[targetR][targetC];

    for (let r = 0; r < effectiveGridSize; r++) {
      for (let c = 0; c < effectiveGridSize; c++) {
        if (nextBoard[r][c]?.id === piece.id) {
          nextBoard[r][c] = null;
        }
      }
    }

    if (sourceCoords && existingAtTarget && existingAtTarget.id !== piece.id) {
      nextBoard[sourceCoords.r][sourceCoords.c] = existingAtTarget;
    }

    nextBoard[targetR][targetC] = piece;

    let nextSatisfied = 0;
    let nextViolated = 0;
    for (const clue of levelConfig.clues) {
      const ev = evaluateClue(clue, nextBoard);
      if (ev.status === 'satisfied') nextSatisfied++;
      if (ev.status === 'violated') nextViolated++;
    }

    if (nextViolated > violatedCount) {
      sound.playConflict();
      triggerGentleFeedbackShake();
    } else {
      sound.playDrop(nextSatisfied > satisfiedCount);
    }

    setBoard(nextBoard);
    setSelectedPieceId(null);
  };

  const removePieceFromBoard = (r: number, c: number) => {
    if (isWon || isPaused) return;
    if (lockedCells.has(`${r},${c}`)) {
      sound.playConflict();
      triggerGentleFeedbackShake();
      return;
    }
    if (!board[r][c]) return;

    pushHistory(board);
    const nextBoard = board.map((row) => [...row]);
    nextBoard[r][c] = null;
    setBoard(nextBoard);
    sound.playReturn();
  };

  const handleUndoOrReset = () => {
    if (isWon || isPaused) return;
    if (history.length > 0) {
      const last = history[history.length - 1];
      setBoard(last.board);
      setHistory((prev) => prev.slice(0, -1));
      sound.playReturn();
    } else {
      sound.playReturn();
      initBoardForLevel(effectiveGridSize);
    }
  };

  const handleUseHint = () => {
    if (isWon || isPaused) return;

    const candidates: Array<{ r: number; c: number; isCorrection: boolean }> = [];
    for (let r = 0; r < effectiveGridSize; r++) {
      for (let c = 0; c < effectiveGridSize; c++) {
        const current = board[r][c];
        const target = levelConfig.solution[r][c];
        if (!current) {
          candidates.push({ r, c, isCorrection: false });
        } else if (current.id !== target.id) {
          candidates.push({ r, c, isCorrection: true });
        }
      }
    }

    if (candidates.length === 0) return;

    candidates.sort((a, b) => (b.isCorrection ? 1 : 0) - (a.isCorrection ? 1 : 0));
    const chosen = candidates[0];
    const truePiece = levelConfig.solution[chosen.r][chosen.c];
    const targetKey = `${chosen.r},${chosen.c}`;

    pushHistory(board);
    const nextBoard = board.map((row) => [...row]);

    for (let r = 0; r < effectiveGridSize; r++) {
      for (let c = 0; c < effectiveGridSize; c++) {
        if (nextBoard[r][c]?.id === truePiece.id) {
          nextBoard[r][c] = null;
        }
      }
    }

    nextBoard[chosen.r][chosen.c] = truePiece;
    setBoard(nextBoard);
    setLockedCells((prev) => {
      const next = new Set(prev);
      next.add(targetKey);
      return next;
    });
    setHintsUsed((prev) => prev + 1);
    setLastHintedCellKey(targetKey);

    sound.playHint();
    setParticleMode('hint');
    setParticleTrigger((prev) => prev + 1);
  };

  const handleToggleSound = () => {
    const nextState = sound.toggleSound();
    setSoundEnabled(nextState);
  };

  const handleToggleMusic = () => {
    sound.playClick();
    const nextMusic = sound.toggleMusic();
    setMusicEnabled(nextMusic);
  };

  const handleNextLevel = () => {
    sound.playClick();
    if (pendingAutoThemeId) {
      setActiveThemeId(pendingAutoThemeId);
      setPendingAutoThemeId(null);
    }

    if (boardCategory === 'CUSTOM') {
      const idx = customPuzzles.findIndex((c) => c.id === activeCustomId);
      if (idx !== -1 && customPuzzles.length > 1) {
        const nextCustom = customPuzzles[(idx + 1) % customPuzzles.length];
        setActiveCustomId(nextCustom.id);
      } else {
        initBoardForLevel(effectiveGridSize);
      }
      return;
    }

    if (levelNumber < LEVELS_PER_TIER) {
      setLevelNumber((prev) => prev + 1);
    } else {
      const currDiffIdx = DIFFICULTIES.indexOf(difficulty);
      if (currDiffIdx < DIFFICULTIES.length - 1) {
        setDifficulty(DIFFICULTIES[currDiffIdx + 1]);
        setLevelNumber(1);
      } else {
        setLevelNumber(1);
      }
    }
  };

  // Custom puzzle persistence handlers
  const handleSaveAndPlayCustom = (newConfig: CustomPuzzleConfig) => {
    const updated = [newConfig, ...customPuzzles];
    setCustomPuzzles(updated);
    try {
      localStorage.setItem('dr_logic_custom_puzzles_v1', JSON.stringify(updated));
    } catch {
      // ignore
    }
    setActiveCustomId(newConfig.id);
    setBoardCategory('CUSTOM');
    setMenuMode('levels');
    setScreen('play');
  };

  const handleDeleteCustomPuzzle = (id: string) => {
    const updated = customPuzzles.filter((c) => c.id !== id);
    setCustomPuzzles(updated);
    try {
      localStorage.setItem('dr_logic_custom_puzzles_v1', JSON.stringify(updated));
    } catch {
      // ignore
    }
    if (activeCustomId === id && updated.length > 0) {
      setActiveCustomId(updated[0].id);
    }
  };

  const selectedPieceObj = useMemo(
    () => fullDeck.find((p) => p.id === selectedPieceId) ?? null,
    [fullDeck, selectedPieceId]
  );

  // Viewport-height-aware tile dimensions so 3x3, 4x4, and 5x5 boards NEVER overlap the Clue Panel or Piece Tray on laptop or mobile
  const tileSizeCss =
    effectiveGridSize === 3
      ? 'clamp(48px, min(13.8dvh, 22vw), 82px)'
      : effectiveGridSize === 4
      ? 'clamp(38px, min(10.3dvh, 17vw), 62px)'
      : 'clamp(30px, min(8.2dvh, 13.5vw), 50px)';

  const boardShapeSize = effectiveGridSize === 3 ? 42 : effectiveGridSize === 4 ? 32 : 24;
  const trayShapeSize = effectiveGridSize === 3 ? 30 : effectiveGridSize === 4 ? 25 : 20;

  // Dynamic column count for the side-by-side 2-row clue panel (ZERO scrollbars!)
  const clueGridColsClass =
    levelConfig.clues.length <= 6
      ? 'grid-cols-3'
      : levelConfig.clues.length <= 8
      ? 'grid-cols-4'
      : 'grid-cols-5';

  const totalCompletedLevels = Object.values(progressMap).filter((p) => p.completed).length;
  const totalEarnedStars = Object.values(progressMap).reduce(
    (acc, p) => acc + (p.completed ? p.stars : 0),
    0
  );

  const clueProgressPercent = Math.round(
    (satisfiedCount / Math.max(1, levelConfig.clues.length)) * 100
  );

  return (
    <div
      className={`h-[100dvh] w-screen overflow-hidden flex flex-col relative select-none transition-colors duration-300 ${
        batterySaver ? 'battery-saver' : ''
      }`}
      style={{
        background: activeTheme.vars['--theme-bg-gradient'],
        color: activeTheme.vars['--theme-text-primary'],
      }}
    >
      {/* Dynamic Theme-Aware Particle Canvas */}
      <ParticleCanvas
        triggerKey={particleTrigger}
        mode={particleMode}
        customPalette={
          particleMode === 'win' || particleMode === 'record'
            ? activeTheme.winParticlePalette
            : activeTheme.particlePalette
        }
        batterySaver={batterySaver}
      />

      {screen === 'menu' ? (
        /* ============================================================================
           FIRST PAGE OF THE GAME (ShapeZen Hub: Categories, Themes, 100 Levels, Custom Studio)
           ============================================================================ */
        <div className="flex-1 min-h-0 w-full max-w-6xl mx-auto px-3 sm:px-6 py-3 sm:py-4 flex flex-col gap-3 overflow-hidden">
          {/* Top Brand & Player Stats Header on First Page */}
          <header
            className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl border shadow-md transition-colors duration-300"
            style={{
              backgroundColor: activeTheme.vars['--theme-surface'],
              borderColor: activeTheme.vars['--theme-border'],
            }}
          >
            <div className="flex items-center gap-3">
              <span className="text-xl sm:text-2xl font-extrabold font-display tracking-tight">
                ShapeZen
              </span>
              <div className="hidden sm:flex items-center gap-2 text-xs font-mono tabular-nums opacity-85">
                <span>·</span>
                <span className="flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5" style={{ color: activeTheme.vars['--theme-timer'] }} />
                  {totalScore.toLocaleString()} pts
                </span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-current" style={{ color: activeTheme.vars['--theme-timer'] }} />
                  {totalEarnedStars}
                </span>
                {streakCount > 0 && (
                  <>
                    <span>·</span>
                    <span className="flex items-center gap-1 text-amber-300 font-bold">
                      <Flame className="w-3.5 h-3.5 fill-current" />
                      {streakCount} Streak
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Theme Gallery Trigger Button */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setMenuMode(menuMode === 'themes' ? 'levels' : 'themes');
                }}
                title="Open Real-Time Theme Engine & Gallery"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  menuMode === 'themes'
                    ? 'bg-white text-slate-950 border-white shadow-sm'
                    : 'bg-white/10 hover:bg-white/20 border-white/15'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>{activeTheme.name}</span>
                {themeMode === 'auto' && (
                  <Clock className="w-3 h-3 opacity-75" />
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleMusic}
                title={musicEnabled ? 'Mute Background Music' : 'Play Background Music'}
                className={`p-2 rounded-xl transition-colors cursor-pointer relative ${
                  musicEnabled
                    ? 'bg-teal-400/20 hover:bg-teal-400/30 border border-teal-300/35 text-teal-300'
                    : 'bg-white/10 hover:bg-white/20 text-rose-300 opacity-75'
                }`}
              >
                <Music className="w-4 h-4" />
                {!musicEnabled && (
                  <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="w-4 h-0.5 bg-rose-400 rotate-45 rounded-full" />
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleSound}
                title={soundEnabled ? 'Mute Sound Effects' : 'Enable Sound Effects'}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-teal-300" />
                ) : (
                  <VolumeX className="w-4 h-4 text-rose-300" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setIsHowToPlayOpen(true);
                }}
                title="How to Play"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setScreen('play');
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: activeTheme.vars['--theme-btn-primary-bg'],
                  color: activeTheme.vars['--theme-btn-primary-text'],
                }}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>
                  Play {boardCategory === 'CUSTOM' ? levelConfig.title : `${difficulty} ${levelNumber}`}
                </span>
              </button>
            </div>
          </header>

          {/* Category, Difficulty & Theme Selection Bar on First Page */}
          {menuMode !== 'themes' && (
            <section
              className="shrink-0 flex flex-wrap items-center justify-between gap-2 p-2.5 sm:p-3 rounded-2xl border shadow-md transition-colors duration-300"
              style={{
                backgroundColor: activeTheme.vars['--theme-surface'],
                borderColor: activeTheme.vars['--theme-border'],
              }}
            >
              {/* Grid Size & Custom Section Selector */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-black/25 border border-white/10">
                {GRID_SIZES.map((size) => {
                  const cat = String(size) as BoardCategory;
                  const isActive = boardCategory === cat && menuMode === 'levels';
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setBoardCategory(cat);
                        setGridSize(size);
                        setMenuMode('levels');
                      }}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'shadow-sm'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                      style={
                        isActive
                          ? {
                              backgroundColor: activeTheme.vars['--theme-accent'],
                              color: activeTheme.vars['--theme-accent-text'],
                            }
                          : undefined
                      }
                    >
                      {size}×{size} ({size * size})
                    </button>
                  );
                })}

                {/* Custom Section beside 5x5 */}
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setBoardCategory('CUSTOM');
                    setMenuMode('levels');
                  }}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                    boardCategory === 'CUSTOM' && menuMode === 'levels'
                      ? 'bg-amber-400 text-slate-950 shadow-sm'
                      : 'text-amber-200 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Custom ({customPuzzles.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setMenuMode(menuMode === 'builder' ? 'levels' : 'builder');
                  }}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                    menuMode === 'builder'
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'bg-white/10 hover:bg-white/20'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Create Custom</span>
                </button>
              </div>

              {/* Difficulty Tabs (EASY, NORMAL, HARD, MASTER) */}
              {boardCategory !== 'CUSTOM' && menuMode === 'levels' && (
                <div className="flex items-center gap-1 p-1 rounded-xl bg-black/25 border border-white/10">
                  {DIFFICULTIES.map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setDifficulty(diff);
                      }}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                        difficulty === diff
                          ? 'bg-white text-slate-950 shadow-sm'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Main First-Page Workspace: Theme Gallery, Custom Creator, Custom Library, or 100-Level Grid */}
          <div className="flex-1 min-h-0 overflow-hidden">
            {menuMode === 'themes' ? (
              <ThemeGalleryView
                activeTheme={activeTheme}
                themeMode={themeMode}
                pendingAutoThemeId={pendingAutoThemeId}
                batterySaver={batterySaver}
                onSelectThemeMode={handleSelectThemeMode}
                onSelectManualTheme={handleSelectManualTheme}
                onToggleBatterySaver={handleToggleBatterySaver}
                onClose={() => setMenuMode('levels')}
              />
            ) : menuMode === 'builder' ? (
              <CustomCreatorView
                customPuzzles={customPuzzles}
                activeCustomId={activeCustomId}
                onSaveAndPlay={handleSaveAndPlayCustom}
                onSelectCustomPuzzle={(id) => {
                  setActiveCustomId(id);
                  setBoardCategory('CUSTOM');
                  setMenuMode('levels');
                  setScreen('play');
                }}
                onDeleteCustomPuzzle={handleDeleteCustomPuzzle}
              />
            ) : boardCategory === 'CUSTOM' ? (
              /* Custom Games Library Grid on First Page */
              <section
                className="h-full min-h-0 p-4 rounded-2xl border flex flex-col justify-between overflow-hidden transition-colors duration-300"
                style={{
                  backgroundColor: activeTheme.vars['--theme-surface'],
                  borderColor: activeTheme.vars['--theme-border'],
                }}
              >
                <div className="flex items-center justify-between pb-3 border-b border-white/12">
                  <div>
                    <h2 className="text-lg font-bold font-display">
                      Custom Logic Games ({customPuzzles.length})
                    </h2>
                    <p className="text-xs opacity-75">
                      Tap any custom puzzle below to play, or tap &ldquo;+ Create Custom&rdquo; to design a new one.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMenuMode('builder')}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-xs cursor-pointer"
                    style={{
                      backgroundColor: activeTheme.vars['--theme-accent'],
                      color: activeTheme.vars['--theme-accent-text'],
                    }}
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>New Custom Game</span>
                  </button>
                </div>

                <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 my-3 overflow-y-auto custom-scrollbar pr-1 content-start">
                  {customPuzzles.map((cp) => (
                    <div
                      key={cp.id}
                      onClick={() => {
                        sound.playClick();
                        setActiveCustomId(cp.id);
                        setBoardCategory('CUSTOM');
                        setScreen('play');
                      }}
                      className="p-4 rounded-2xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 flex flex-col justify-between gap-3 cursor-pointer transition-all"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-amber-300">
                            {cp.gridSize}×{cp.gridSize} · {cp.difficulty}
                          </span>
                          <span className="flex items-center gap-1">
                            {cp.colors.map((col) => (
                              <span
                                key={col}
                                className="w-2.5 h-2.5 rounded-full"
                                style={{
                                  backgroundColor:
                                    activeTheme.shapePalette[col]?.hex ??
                                    COLOR_META[col].hex,
                                }}
                              />
                            ))}
                          </span>
                        </div>
                        <h3 className="text-base font-extrabold font-display mt-1">
                          {cp.title}
                        </h3>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-white/10">
                        <span className="text-xs opacity-75">
                          {cp.gridSize * cp.gridSize} Custom Pieces
                        </span>
                        <span
                          className="px-3 py-1 rounded-lg font-bold text-xs flex items-center gap-1"
                          style={{
                            backgroundColor: activeTheme.vars['--theme-accent'],
                            color: activeTheme.vars['--theme-accent-text'],
                          }}
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Play</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : (
              /* 100-Level Selector for Selected Grid Size & Difficulty */
              <section
                className="h-full min-h-0 p-3.5 sm:p-4 rounded-2xl border flex flex-col justify-between overflow-hidden transition-colors duration-300"
                style={{
                  backgroundColor: activeTheme.vars['--theme-surface'],
                  borderColor: activeTheme.vars['--theme-border'],
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/12">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold font-display">
                      {gridSize}×{gridSize} Board — {difficulty} (100 Levels)
                    </h2>
                    <p className="text-xs opacity-75">
                      Tap any level card below to start playing ({totalCompletedLevels} solved).
                    </p>
                  </div>

                  {/* Page range tabs: 1-20, 21-40, 41-60, 61-80, 81-100 */}
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-black/25 border border-white/10">
                    {[0, 1, 2, 3, 4].map((pageIdx) => {
                      const start = pageIdx * LEVELS_PER_PAGE + 1;
                      const end = (pageIdx + 1) * LEVELS_PER_PAGE;
                      const isPageActive = levelPage === pageIdx;
                      return (
                        <button
                          key={pageIdx}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setLevelPage(pageIdx);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                            isPageActive ? 'shadow-sm' : 'opacity-75 hover:opacity-100'
                          }`}
                          style={
                            isPageActive
                              ? {
                                  backgroundColor: activeTheme.vars['--theme-accent'],
                                  color: activeTheme.vars['--theme-accent-text'],
                                }
                              : undefined
                          }
                        >
                          {start}–{end}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 20 Levels per Page */}
                <div className="flex-1 min-h-0 grid grid-cols-4 sm:grid-cols-5 gap-2 my-2.5 overflow-y-auto custom-scrollbar pr-0.5">
                  {Array.from({ length: LEVELS_PER_PAGE }).map((_, idx) => {
                    const num = levelPage * LEVELS_PER_PAGE + idx + 1;
                    const id = `${gridSize}x${gridSize}-${difficulty}-${num}`;
                    const prog = progressMap[id];
                    const isCurrent = num === levelNumber;

                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setLevelNumber(num);
                          setScreen('play');
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                          isCurrent
                            ? 'ring-2 ring-white bg-white/18 shadow-md'
                            : prog?.completed
                            ? 'bg-emerald-500/20 border-emerald-400/40 hover:bg-emerald-500/30'
                            : 'bg-white/[0.06] border-white/12 hover:bg-white/[0.14]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold opacity-80">
                            {difficulty}
                          </span>
                          {prog?.completed && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          )}
                        </div>
                        <div className="text-sm sm:text-base font-extrabold font-display leading-tight">
                          Level {num}
                        </div>
                        <div className="flex items-center justify-between text-[10px] opacity-80 font-mono tabular-nums">
                          <span>
                            {prog?.bestTimeSeconds != null
                              ? `${Math.floor(prog.bestTimeSeconds / 60)}:${
                                  prog.bestTimeSeconds % 60 < 10 ? '0' : ''
                                }${prog.bestTimeSeconds % 60}`
                              : 'Play'}
                          </span>
                          <span style={{ color: activeTheme.vars['--theme-timer'] }}>
                            {prog?.completed
                              ? '★'.repeat(prog.stars) + '☆'.repeat(3 - prog.stars)
                              : '☆☆☆'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>
      ) : (
        /* ============================================================================
           CLEAN GAMEPLAY SCREEN (Top HUD + Animated Progress Bar + All Clues Side-by-Side + Board + Piece Tray)
           ============================================================================ */
        <div className="flex-1 min-h-0 w-full max-w-xl mx-auto px-3 sm:px-5 py-2 sm:py-3 flex flex-col justify-between gap-1.5 sm:gap-2 overflow-hidden">
          {/* 1. MINIMALIST TOP BAR WITH LEVEL, TIMER, SCORE, STREAK, PAUSE & HINT */}
          <header className="shrink-0 flex items-center justify-between px-1">
            {/* Top-Left: Return to First Page Menu + Pause + Theme Quick-Switch */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setScreen('menu');
                }}
                title="Back to Main Menu & Level Select"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4 sm:w-5 sm:h-5 rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  sound.pauseMusicTemporary();
                  setIsPaused(true);
                }}
                title="Pause Game"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
              >
                <Pause className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setMenuMode('themes');
                  setScreen('menu');
                }}
                title={`Active Theme: ${activeTheme.name} (Click for Theme Gallery)`}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
              >
                <Palette className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Top-Center: Level Title, Golden Timer, Score & Streak */}
            <div className="text-center">
              <div className="flex items-center justify-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold font-display tracking-wide leading-none uppercase">
                  {boardCategory === 'CUSTOM'
                    ? levelConfig.title
                    : `${difficulty} ${levelNumber}`}
                </h1>
                {streakCount > 0 && (
                  <span
                    title={`Winning Streak: ${streakCount}`}
                    className="flex items-center gap-0.5 text-xs font-bold text-amber-300"
                  >
                    <Flame className="w-3.5 h-3.5 fill-current" />
                    {streakCount}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-center gap-2 text-xs font-mono font-bold tabular-nums mt-0.5 leading-none">
                <span style={{ color: activeTheme.vars['--theme-timer'] }}>
                  {formattedTime}
                </span>
                <span className="opacity-50">·</span>
                <span className="opacity-85">{totalScore.toLocaleString()} pts</span>
              </div>
            </div>

            {/* Top-Right: Smart Hint (Lightbulb), Undo/Reset, Sound */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleUseHint}
                disabled={isWon || isPaused}
                title="Smart Hint"
                className="p-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/40 text-amber-300 disabled:opacity-40 transition-colors cursor-pointer"
              >
                <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
              </button>
              <button
                type="button"
                onClick={handleUndoOrReset}
                disabled={isWon || isPaused}
                title={history.length > 0 ? 'Undo Move' : 'Reset Board'}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
              >
                {history.length > 0 ? (
                  <Undo2 className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : (
                  <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </button>
              <button
                type="button"
                onClick={handleToggleMusic}
                title={musicEnabled ? 'Mute Background Music' : 'Play Background Music'}
                className={`p-2 rounded-xl transition-colors cursor-pointer relative ${
                  musicEnabled
                    ? 'bg-teal-400/20 hover:bg-teal-400/30 border border-teal-300/35 text-teal-300'
                    : 'bg-white/10 hover:bg-white/20 text-rose-300 opacity-75'
                }`}
              >
                <Music className="w-4 h-4 sm:w-5 sm:h-5" />
                {!musicEnabled && (
                  <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="w-4 h-0.5 bg-rose-400 rotate-45 rounded-full" />
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={handleToggleSound}
                title={soundEnabled ? 'Mute Sound Effects' : 'Enable Sound Effects'}
                className="hidden sm:flex p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4 text-rose-300" />
                )}
              </button>
            </div>
          </header>

          {/* Animated Level Clue Completion Progress Indicator */}
          <div className="shrink-0 w-full h-1.5 rounded-full bg-black/25 overflow-hidden">
            <div
              className="h-full transition-all duration-300 rounded-full"
              style={{
                width: `${clueProgressPercent}%`,
                backgroundColor: activeTheme.vars['--theme-accent'],
              }}
            />
          </div>

          {/* 2. CLUE PANEL: Every single clue box has the exact same size, arranged side-by-side in 2 clean rows — ZERO scrollbars! */}
          <section className="shrink-0 w-full rounded-2xl glossy-clue-panel border p-2 sm:p-2.5">
            <div
              className={`grid ${clueGridColsClass} auto-rows-fr gap-1.5 sm:gap-2 items-stretch justify-items-stretch`}
            >
              {levelConfig.clues.map((clue) => {
                const ev = clueEvaluations[clue.id];
                return (
                  <ClueCard
                    key={clue.id}
                    clue={clue}
                    status={ev?.status ?? 'pending'}
                    gridSize={effectiveGridSize}
                    totalClues={levelConfig.clues.length}
                    isSelected={selectedClueId === clue.id}
                    shapePalette={activeTheme.shapePalette}
                    onSelect={() => {
                      sound.playClick();
                      setSelectedClueId((prev) =>
                        prev === clue.id ? null : clue.id
                      );
                    }}
                  />
                );
              })}
            </div>
          </section>

          {/* 3. CENTER GLOSSY BOARD (Viewport-scaled so it never overlaps Clues or Piece Tray) */}
          <section className="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden py-1">
            <div
              className={`grid gap-2 sm:gap-2.5 ${
                boardShake ? 'animate-gentle-shake' : ''
              }`}
              style={{
                gridTemplateColumns: `repeat(${effectiveGridSize}, minmax(0, 1fr))`,
              }}
            >
              {board.map((row, r) =>
                row.map((cellPiece, c) => {
                  const cellKey = `${r},${c}`;
                  const isLocked = lockedCells.has(cellKey);
                  const isHintPulse = lastHintedCellKey === cellKey;
                  const isClueHighlighted = highlightedCellKeys.has(cellKey);
                  const isDragOver =
                    dragOverCell?.r === r && dragOverCell?.c === c;
                  const isSelectedOnBoard =
                    cellPiece && selectedPieceId === cellPiece.id;

                  const tileClass =
                    isDragOver || isClueHighlighted || isSelectedOnBoard
                      ? 'glossy-tile-highlight scale-[1.03]'
                      : cellPiece
                      ? 'glossy-tile-filled hover:scale-[1.02]'
                      : 'glossy-tile-empty hover:scale-[1.02]';

                  return (
                    <div
                      key={cellKey}
                      style={{
                        width: tileSizeCss,
                        height: tileSizeCss,
                      }}
                      draggable={Boolean(cellPiece && !isLocked && !isWon && !isPaused)}
                      onDragStart={(e) => {
                        if (!cellPiece || isLocked || isWon || isPaused) {
                          e.preventDefault();
                          return;
                        }
                        sound.playPickup();
                        setDraggedPiece({
                          piece: cellPiece,
                          fromBoard: { r, c },
                        });
                        e.dataTransfer.setData('text/plain', cellPiece.id);
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (
                          !dragOverCell ||
                          dragOverCell.r !== r ||
                          dragOverCell.c !== c
                        ) {
                          setDragOverCell({ r, c });
                        }
                      }}
                      onDragLeave={() => {
                        setDragOverCell(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOverCell(null);
                        if (draggedPiece) {
                          placePieceAt(
                            draggedPiece.piece,
                            r,
                            c,
                            draggedPiece.fromBoard
                          );
                          setDraggedPiece(null);
                        }
                      }}
                      onClick={() => {
                        if (isWon || isPaused) return;
                        if (selectedPieceObj) {
                          if (cellPiece?.id === selectedPieceObj.id) {
                            setSelectedPieceId(null);
                          } else {
                            let sourceCoords: { r: number; c: number } | undefined;
                            for (let br = 0; br < effectiveGridSize; br++) {
                              for (let bc = 0; bc < effectiveGridSize; bc++) {
                                if (board[br][bc]?.id === selectedPieceObj.id) {
                                  sourceCoords = { r: br, c: bc };
                                }
                              }
                            }
                            placePieceAt(selectedPieceObj, r, c, sourceCoords);
                          }
                        } else if (cellPiece) {
                          if (isLocked) {
                            sound.playConflict();
                            triggerGentleFeedbackShake();
                            return;
                          }
                          sound.playPickup();
                          setSelectedPieceId(cellPiece.id);
                        }
                      }}
                      onDoubleClick={() => {
                        if (cellPiece && !isLocked) {
                          removePieceFromBoard(r, c);
                        }
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        if (cellPiece && !isLocked) {
                          removePieceFromBoard(r, c);
                        }
                      }}
                      className={`relative rounded-xl sm:rounded-2xl flex items-center justify-center transition-transform duration-150 cursor-pointer select-none ${tileClass} ${
                        isHintPulse ? 'animate-hint-pulse' : ''
                      }`}
                    >
                      {cellPiece && (
                        <div className="relative flex items-center justify-center animate-float-slow">
                          <ShapeSvg
                            shape={cellPiece.shape}
                            color={cellPiece.color}
                            customColorSpec={activeTheme.shapePalette[cellPiece.color]}
                            size={boardShapeSize}
                            glossy={true}
                          />
                        </div>
                      )}

                      {isLocked && (
                        <span
                          title="Verified Hint Piece"
                          className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow"
                        >
                          <Lock className="w-2.5 h-2.5 stroke-[2.5]" />
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* 4. BOTTOM PIECE TRAY (All pieces visible side-by-side with zero scrollbar!) */}
          <section
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (draggedPiece?.fromBoard) {
                removePieceFromBoard(
                  draggedPiece.fromBoard.r,
                  draggedPiece.fromBoard.c
                );
                setDraggedPiece(null);
              }
            }}
            className="shrink-0 w-full min-h-[68px] sm:min-h-[78px] px-3 py-2 rounded-2xl glossy-clue-panel border flex items-center justify-center"
          >
            {trayPieces.length === 0 ? (
              <span className="text-xs opacity-80 font-medium text-center">
                All pieces placed on board — tap any two tiles to swap if needed.
              </span>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                {trayPieces.map((piece) => {
                  const isSelected = selectedPieceId === piece.id;
                  const colSpec = activeTheme.shapePalette[piece.color];
                  return (
                    <button
                      key={piece.id}
                      type="button"
                      draggable={!isWon && !isPaused}
                      onDragStart={(e) => {
                        sound.playPickup();
                        setDraggedPiece({ piece });
                        setSelectedPieceId(piece.id);
                        e.dataTransfer.setData('text/plain', piece.id);
                      }}
                      onDragEnd={() => {
                        setDraggedPiece(null);
                        setDragOverCell(null);
                      }}
                      onClick={() => {
                        sound.playPickup();
                        setSelectedPieceId((prev) =>
                          prev === piece.id ? null : piece.id
                        );
                      }}
                      title={`${colSpec.name} ${SHAPE_META[piece.shape].name}`}
                      className={`p-1 rounded-xl transition-transform duration-150 cursor-grab active:cursor-grabbing flex items-center justify-center ${
                        isSelected
                          ? 'ring-2 ring-amber-300 scale-115 bg-white/25'
                          : 'hover:scale-110'
                      }`}
                    >
                      <ShapeSvg
                        shape={piece.shape}
                        color={piece.color}
                        customColorSpec={colSpec}
                        size={trayShapeSize}
                        glossy={true}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* PAUSE MODAL OVERLAY */}
      {isPaused && !isWon && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-3xl glossy-board-container border p-6 text-center shadow-2xl">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mb-3">
              <Pause className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-extrabold font-display">
              Game Paused
            </h2>
            <p className="text-xs opacity-80 mt-1">
              {boardCategory === 'CUSTOM'
                ? levelConfig.title
                : `${difficulty} ${levelNumber}`}{' '}
              · Elapsed: {formattedTime}
            </p>

            <div className="my-5 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  sound.resumeMusicIfEnabled();
                  setIsPaused(false);
                }}
                className="w-full py-2.5 rounded-xl font-bold text-sm shadow-md transition-all cursor-pointer"
                style={{
                  backgroundColor: activeTheme.vars['--theme-btn-primary-bg'],
                  color: activeTheme.vars['--theme-btn-primary-text'],
                }}
              >
                Resume Puzzle
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleToggleMusic}
                  className="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Music className="w-3.5 h-3.5" />
                  <span>Music: {musicEnabled ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleSound}
                  className="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-rose-300" />
                  )}
                  <span>SFX: {soundEnabled ? 'ON' : 'OFF'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  sound.playReturn();
                  sound.resumeMusicIfEnabled();
                  initBoardForLevel(effectiveGridSize);
                }}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 font-semibold text-xs transition-colors cursor-pointer"
              >
                Restart Level
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  sound.resumeMusicIfEnabled();
                  setIsPaused(false);
                  setMenuMode('themes');
                  setScreen('menu');
                }}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <Palette className="w-4 h-4" />
                <span>Switch Theme ({activeTheme.name})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  sound.resumeMusicIfEnabled();
                  setIsPaused(false);
                  setScreen('menu');
                }}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 font-semibold text-xs transition-colors cursor-pointer"
              >
                Main Menu &amp; Level Select
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY MODAL OVERLAY WITH HIGH-SCORE TROPHY & STREAK EFFECTS */}
      {isWon && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl glossy-board-container border p-6 text-center shadow-2xl">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-300 mb-3 shadow-[0_0_30px_rgba(251,191,36,0.4)]">
              <Trophy className="w-8 h-8" />
            </div>

            {isNewRecord && (
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300 uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>New Personal Best Record!</span>
              </div>
            )}

            <h2 className="text-2xl font-extrabold font-display">
              ShapeZen Solved!
            </h2>
            <p className="text-xs opacity-80 mt-1">
              You cracked <strong className="font-bold">{levelConfig.title}</strong> on the{' '}
              {effectiveGridSize}×{effectiveGridSize} board!
            </p>

            {/* Star Rating Display */}
            <div className="flex items-center justify-center gap-2 my-3.5">
              {[1, 2, 3].map((starIdx) => {
                const earned =
                  progressMap[levelConfig.id]?.stars != null
                    ? starIdx <= progressMap[levelConfig.id].stars
                    : true;
                return (
                  <div
                    key={starIdx}
                    className={`p-1.5 rounded-xl transition-transform ${
                      earned ? 'text-amber-300 scale-110' : 'opacity-25'
                    }`}
                  >
                    <Award className="w-7 h-7 fill-current" />
                  </div>
                );
              })}
            </div>

            {/* Score, Time, Par & Winning Streak Summary */}
            <div className="py-2.5 px-4 rounded-xl bg-black/30 border border-white/10 flex flex-wrap items-center justify-center gap-2.5 text-xs font-mono tabular-nums">
              <span className="font-bold text-amber-300">+{lastRoundScore} pts</span>
              <span>·</span>
              <span>Time: {formattedTime}</span>
              <span>·</span>
              <span>
                Par: {Math.floor(levelConfig.parTimeSeconds / 60)}:
                {levelConfig.parTimeSeconds % 60 < 10 ? '0' : ''}
                {levelConfig.parTimeSeconds % 60}
              </span>
              {streakCount >= 2 && (
                <>
                  <span>·</span>
                  <span className="text-amber-300 font-bold flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 fill-current" />
                    {streakCount} Streak
                  </span>
                </>
              )}
            </div>

            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setScreen('menu');
                }}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Level Select
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  initBoardForLevel(effectiveGridSize);
                }}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Replay
              </button>
              <button
                type="button"
                onClick={handleNextLevel}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl font-bold text-xs shadow-lg transition-all cursor-pointer whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: activeTheme.vars['--theme-btn-primary-bg'],
                  color: activeTheme.vars['--theme-btn-primary-text'],
                }}
              >
                <span>Next Level</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* How to Play Guide Modal */}
      <HowToPlayModal
        isOpen={isHowToPlayOpen}
        onClose={() => setIsHowToPlayOpen(false)}
      />
    </div>
  );
}
