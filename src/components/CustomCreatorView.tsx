import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Shuffle,
  Play,
  Plus,
  Trash2,
  Check,
  Sliders,
} from 'lucide-react';
import {
  CustomPuzzleConfig,
  Difficulty,
  GridSize,
  Piece,
  PieceColor,
  PieceShape,
} from '../types/game';
import {
  ALL_COLORS,
  ALL_SHAPES,
  COLOR_META,
  SHAPE_META,
  createDeckForGridSize,
} from '../utils/puzzleEngine';
import { ShapeSvg } from './ShapeSvg';
import { sound } from '../utils/sound';

interface CustomCreatorViewProps {
  customPuzzles: CustomPuzzleConfig[];
  activeCustomId: string | null;
  onSaveAndPlay: (config: CustomPuzzleConfig) => void;
  onSelectCustomPuzzle: (id: string) => void;
  onDeleteCustomPuzzle: (id: string) => void;
}

const DIFFICULTIES: Difficulty[] = ['EASY', 'NORMAL', 'HARD', 'MASTER'];
const SIZES: GridSize[] = [3, 4, 5];

export const CustomCreatorView: React.FC<CustomCreatorViewProps> = ({
  customPuzzles,
  activeCustomId,
  onSaveAndPlay,
  onSelectCustomPuzzle,
  onDeleteCustomPuzzle,
}) => {
  const [title, setTitle] = useState<string>(`Custom Logic #${customPuzzles.length + 1}`);
  const [gridSize, setGridSize] = useState<GridSize>(3);
  const [difficulty, setDifficulty] = useState<Difficulty>('NORMAL');
  const [selectedColors, setSelectedColors] = useState<PieceColor[]>(() =>
    ALL_COLORS.slice(0, 3)
  );
  const [selectedShapes, setSelectedShapes] = useState<PieceShape[]>(() =>
    ALL_SHAPES.slice(0, 3)
  );
  const [previewBoard, setPreviewBoard] = useState<Piece[][]>([]);
  const [swapCoord, setSwapCoord] = useState<{ r: number; c: number } | null>(null);

  // Sync selectedColors and selectedShapes counts whenever gridSize changes
  const handleGridSizeChange = (newSize: GridSize) => {
    sound.playClick();
    setGridSize(newSize);

    setSelectedColors((prev) => {
      if (prev.length === newSize) return prev;
      if (prev.length > newSize) return prev.slice(0, newSize);
      const needed = newSize - prev.length;
      const extras = ALL_COLORS.filter((c) => !prev.includes(c)).slice(0, needed);
      return [...prev, ...extras];
    });

    setSelectedShapes((prev) => {
      if (prev.length === newSize) return prev;
      if (prev.length > newSize) return prev.slice(0, newSize);
      const needed = newSize - prev.length;
      const extras = ALL_SHAPES.filter((s) => !prev.includes(s)).slice(0, needed);
      return [...prev, ...extras];
    });
  };

  // Rebuild preview board whenever gridSize, selectedColors, or selectedShapes change
  useEffect(() => {
    if (selectedColors.length !== gridSize || selectedShapes.length !== gridSize) return;
    const deck = createDeckForGridSize(gridSize, selectedColors, selectedShapes);
    const rows: Piece[][] = [];
    for (let r = 0; r < gridSize; r++) {
      rows.push(deck.slice(r * gridSize, (r + 1) * gridSize));
    }
    setPreviewBoard(rows);
    setSwapCoord(null);
  }, [gridSize, selectedColors, selectedShapes]);

  const toggleColor = (color: PieceColor) => {
    sound.playClick();
    if (selectedColors.includes(color)) {
      if (selectedColors.length <= 1) return;
      setSelectedColors((prev) => prev.filter((c) => c !== color));
    } else {
      if (selectedColors.length >= gridSize) {
        // Replace the oldest selected color so it's always easy and one-click!
        setSelectedColors((prev) => [...prev.slice(1), color]);
      } else {
        setSelectedColors((prev) => [...prev, color]);
      }
    }
  };

  const toggleShape = (shape: PieceShape) => {
    sound.playClick();
    if (selectedShapes.includes(shape)) {
      if (selectedShapes.length <= 1) return;
      setSelectedShapes((prev) => prev.filter((s) => s !== shape));
    } else {
      if (selectedShapes.length >= gridSize) {
        setSelectedShapes((prev) => [...prev.slice(1), shape]);
      } else {
        setSelectedShapes((prev) => [...prev, shape]);
      }
    }
  };

  const handleShufflePreview = () => {
    sound.playPickup();
    const flat = previewBoard.flat();
    for (let i = flat.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [flat[i], flat[j]] = [flat[j], flat[i]];
    }
    const rows: Piece[][] = [];
    for (let r = 0; r < gridSize; r++) {
      rows.push(flat.slice(r * gridSize, (r + 1) * gridSize));
    }
    setPreviewBoard(rows);
    setSwapCoord(null);
  };

  const handleCellClick = (r: number, c: number) => {
    sound.playPickup();
    if (!swapCoord) {
      setSwapCoord({ r, c });
      return;
    }
    if (swapCoord.r === r && swapCoord.c === c) {
      setSwapCoord(null);
      return;
    }
    const next = previewBoard.map((row) => [...row]);
    const temp = next[swapCoord.r][swapCoord.c];
    next[swapCoord.r][swapCoord.c] = next[r][c];
    next[r][c] = temp;
    setPreviewBoard(next);
    setSwapCoord(null);
  };

  const isReady =
    selectedColors.length === gridSize &&
    selectedShapes.length === gridSize &&
    previewBoard.length === gridSize;

  const handleCreate = () => {
    if (!isReady) return;
    sound.playWin();
    const newConfig: CustomPuzzleConfig = {
      id: `custom-${Date.now()}`,
      title: title.trim() || `Custom ${gridSize}×${gridSize} Puzzle`,
      gridSize,
      difficulty,
      colors: selectedColors,
      shapes: selectedShapes,
      seed: Math.floor(Math.random() * 900000) + 100000,
      customSolution: previewBoard,
      createdAt: Date.now(),
    };
    onSaveAndPlay(newConfig);
    setTitle(`Custom Logic #${customPuzzles.length + 2}`);
  };

  const cellSizeClass =
    gridSize === 3
      ? 'w-14 h-14'
      : gridSize === 4
      ? 'w-12 h-12'
      : 'w-10 h-10';
  const shapePx = gridSize === 3 ? 36 : gridSize === 4 ? 30 : 24;

  return (
    <div className="h-full min-h-0 flex flex-col lg:grid lg:grid-cols-12 gap-3 lg:gap-4 overflow-y-auto custom-scrollbar lg:overflow-hidden pr-0.5 lg:pr-0">
      {/* LEFT COLUMN: Custom Game Designer Controls (7 cols) */}
      <div className="lg:col-span-7 shrink-0 lg:h-full lg:min-h-0 rounded-2xl glossy-clue-panel border border-white/15 p-3 sm:p-4 flex flex-col justify-between gap-2.5 lg:overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-teal-300" />
            <h2 className="text-base font-bold font-display text-white">
              Create Your Own Custom Logic Game
            </h2>
          </div>
          <span className="text-xs text-teal-200/80">
            Select {gridSize} Colors &amp; {gridSize} Shapes ({gridSize * gridSize} pieces)
          </span>
        </div>

        {/* Row 1: Puzzle Name + Grid Size + Clue Style */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-2">
          <div>
            <label className="block text-[11px] font-semibold text-teal-100/80 mb-1">
              Custom Game Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={28}
              placeholder="My Custom Puzzle"
              className="w-full px-3 py-1.5 rounded-lg bg-[#082421] border border-white/15 text-xs text-white focus:outline-none focus:border-teal-300"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-teal-100/80 mb-1">
              Board Grid Size
            </label>
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#082421] border border-white/10">
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleGridSizeChange(s)}
                  className={`flex-1 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                    gridSize === s
                      ? 'bg-teal-400 text-slate-950'
                      : 'text-teal-100/75 hover:text-white'
                  }`}
                >
                  {s}×{s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-teal-100/80 mb-1">
              Clue Logic Style
            </label>
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#082421] border border-white/10">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setDifficulty(d);
                  }}
                  className={`flex-1 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                    difficulty === d
                      ? 'bg-white text-slate-950'
                      : 'text-teal-100/75 hover:text-white'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Row 2: Choose N Custom Colors from 8 Colors */}
        <div className="my-1">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-white">
              1. Choose Your {gridSize} Colors ({selectedColors.length}/{gridSize} selected)
            </span>
            <span className="text-[11px] text-teal-200/75">
              Click any color swatch to swap into your palette
            </span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {ALL_COLORS.map((colorKey) => {
              const meta = COLOR_META[colorKey];
              const isSelected = selectedColors.includes(colorKey);
              return (
                <button
                  key={colorKey}
                  type="button"
                  onClick={() => toggleColor(colorKey)}
                  className={`relative p-2 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white/18 border-teal-300 shadow-[0_0_12px_rgba(45,212,191,0.35)] scale-[1.02]'
                      : 'bg-white/[0.04] border-white/10 opacity-65 hover:opacity-100'
                  }`}
                >
                  <span
                    className="w-6 h-6 rounded-lg shadow-sm flex items-center justify-center"
                    style={{
                      background: `linear-gradient(145deg, ${meta.lightHex}, ${meta.hex})`,
                    }}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 text-slate-950 stroke-[3]" />}
                  </span>
                  <span className="text-[10px] font-medium text-white truncate max-w-full">
                    {meta.name.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 3: Choose N Custom Shapes from 8 Shapes */}
        <div className="my-1">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-white">
              2. Choose Your {gridSize} Piece Shapes ({selectedShapes.length}/{gridSize} selected)
            </span>
            <span className="text-[11px] text-teal-200/75">
              Click any piece shape to include it in your set
            </span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {ALL_SHAPES.map((shapeKey, idx) => {
              const meta = SHAPE_META[shapeKey];
              const isSelected = selectedShapes.includes(shapeKey);
              const sampleColor =
                selectedColors[idx % selectedColors.length] ?? 'amber';
              return (
                <button
                  key={shapeKey}
                  type="button"
                  onClick={() => toggleShape(shapeKey)}
                  className={`relative p-2 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white/18 border-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.35)] scale-[1.02]'
                      : 'bg-white/[0.04] border-white/10 opacity-65 hover:opacity-100'
                  }`}
                >
                  <ShapeSvg
                    shape={shapeKey}
                    color={isSelected ? sampleColor : undefined}
                    size={26}
                    glossy={isSelected}
                  />
                  <span className="text-[10px] font-medium text-white truncate max-w-full">
                    {meta.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 4: Save & Play CTA */}
        <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3">
          <span className="text-xs text-teal-100/75">
            Clues are automatically generated from your secret board arrangement on the right.
          </span>
          <button
            type="button"
            onClick={handleCreate}
            disabled={!isReady}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 disabled:opacity-40 text-slate-950 font-bold text-xs shadow-[0_0_20px_rgba(45,212,191,0.4)] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add to Custom Section &amp; Play</span>
          </button>
        </div>
      </div>

      {/* RIGHT COLUMN: Secret Solution Arranger & Saved Custom Games List (5 cols) */}
      <div className="lg:col-span-5 shrink-0 lg:h-full lg:min-h-0 flex flex-col gap-3 lg:overflow-hidden">
        {/* Top Box: Arrange Custom Board Solution */}
        <div className="p-3.5 rounded-2xl glossy-board-container border border-white/15 flex flex-col items-center justify-between">
          <div className="w-full flex items-center justify-between mb-2">
            <div>
              <h3 className="text-xs font-bold text-white">
                3. Secret Board Solution Preview
              </h3>
              <p className="text-[11px] text-teal-100/70">
                Click any two tiles to swap positions, or shuffle
              </p>
            </div>
            <button
              type="button"
              onClick={handleShufflePreview}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Shuffle</span>
            </button>
          </div>

          <div
            className="grid gap-1.5 my-1"
            style={{
              gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
            }}
          >
            {previewBoard.map((row, r) =>
              row.map((piece, c) => {
                const isSwapSource =
                  swapCoord?.r === r && swapCoord?.c === c;
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => handleCellClick(r, c)}
                    className={`${cellSizeClass} rounded-xl flex items-center justify-center transition-transform cursor-pointer ${
                      isSwapSource
                        ? 'glossy-tile-highlight scale-105 ring-2 ring-amber-300'
                        : 'glossy-tile-filled hover:scale-105'
                    }`}
                  >
                    <ShapeSvg
                      shape={piece.shape}
                      color={piece.color}
                      size={shapePx}
                      glossy={true}
                    />
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Bottom Box: Saved Custom Games Library */}
        <div className="flex-1 min-h-0 rounded-2xl glossy-clue-panel border border-white/15 p-3.5 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Your Saved Custom Games ({customPuzzles.length})</span>
            </h3>
            <span className="text-[11px] text-teal-100/65">
              Click Play to launch
            </span>
          </div>

          {customPuzzles.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-center text-xs text-teal-100/65 px-4">
              No custom puzzles saved yet. Pick your favorite colors and shapes on the left and click &ldquo;Add to Custom Section &amp; Play&rdquo;!
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-1">
              {customPuzzles.map((cp) => {
                const isCurrent = cp.id === activeCustomId;
                return (
                  <div
                    key={cp.id}
                    className={`p-2 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                      isCurrent
                        ? 'bg-teal-400/20 border-teal-300'
                        : 'bg-white/[0.05] border-white/10 hover:bg-white/[0.1]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {cp.title}
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] text-teal-100/75">
                        <span>
                          {cp.gridSize}×{cp.gridSize} Box
                        </span>
                        <span>·</span>
                        <span>{cp.difficulty}</span>
                        <span>·</span>
                        <span className="flex items-center gap-0.5">
                          {cp.colors.map((col) => (
                            <span
                              key={col}
                              className="w-2 h-2 rounded-full inline-block"
                              style={{ backgroundColor: COLOR_META[col].hex }}
                            />
                          ))}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          onSelectCustomPuzzle(cp.id);
                        }}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold text-[11px] transition-colors cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Play</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playReturn();
                          onDeleteCustomPuzzle(cp.id);
                        }}
                        title="Delete Custom Game"
                        className="p-1.5 rounded-lg bg-white/10 hover:bg-rose-500/30 text-rose-200 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
