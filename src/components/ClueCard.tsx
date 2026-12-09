import React from 'react';
import { Check, AlertTriangle } from 'lucide-react';
import { Clue, ClueStatus, GridSize, PieceColor } from '../types/game';
import { COLOR_META } from '../utils/puzzleEngine';
import { ShapeColorSpec } from '../utils/themeEngine';
import { ShapeSvg } from './ShapeSvg';

interface ClueCardProps {
  clue: Clue;
  status: ClueStatus;
  gridSize: GridSize;
  totalClues: number;
  isSelected: boolean;
  shapePalette?: Record<PieceColor, ShapeColorSpec>;
  onSelect: () => void;
}

export const ClueCard: React.FC<ClueCardProps> = ({
  clue,
  status,
  gridSize,
  totalClues,
  isSelected,
  shapePalette,
  onSelect,
}) => {
  // Uniform mini-tile size across ALL clues in the level, scaled to fit laptop & mobile viewports
  const basePx =
    gridSize === 5
      ? 11
      : gridSize === 4
      ? 13
      : totalClues > 8
      ? 14
      : 15;
  const shapePx = Math.round(basePx * 0.78);

  const cellMap = new Map<string, (typeof clue.cells)[0]>();
  for (const c of clue.cells) {
    cellMap.set(`${c.r},${c.c}`, c);
  }

  const stateOutline = isSelected
    ? 'ring-2 ring-cyan-300 bg-white/18 shadow-[0_0_14px_rgba(45,212,191,0.45)]'
    : status === 'satisfied'
    ? 'ring-1 ring-emerald-400/70 bg-emerald-500/20'
    : status === 'violated'
    ? 'ring-2 ring-rose-400 bg-rose-500/25 animate-gentle-shake'
    : 'ring-1 ring-white/15 bg-white/[0.07] hover:bg-white/[0.13]';

  return (
    <button
      type="button"
      onClick={onSelect}
      title={clue.description}
      style={{
        height: 'clamp(52px, 8.8dvh, 74px)',
      }}
      className={`relative w-full flex items-center justify-center p-1.5 rounded-xl transition-all duration-150 cursor-pointer select-none ${stateOutline}`}
    >
      {/* Subtle satisfied / violated indicator in top-right corner */}
      {status === 'satisfied' && (
        <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center shadow-sm z-10">
          <Check className="w-2.5 h-2.5 stroke-[3]" />
        </span>
      )}
      {status === 'violated' && (
        <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-sm z-10">
          <AlertTriangle className="w-2.5 h-2.5 stroke-[2.5]" />
        </span>
      )}

      {/* Polyomino mini-grid container centered inside the uniform clue box */}
      <div className="relative flex items-center justify-center">
        <div
          className="grid gap-[2px]"
          style={{
            gridTemplateColumns: `repeat(${clue.width}, ${basePx}px)`,
            gridTemplateRows: `repeat(${clue.height}, ${basePx}px)`,
          }}
        >
          {Array.from({ length: clue.height }).map((_, r) =>
            Array.from({ length: clue.width }).map((__, c) => {
              const cell = cellMap.get(`${r},${c}`);
              if (!cell || !cell.active) {
                return (
                  <div
                    key={`${r}-${c}`}
                    style={{ width: basePx, height: basePx }}
                    className="rounded-[3px] bg-transparent"
                  />
                );
              }

              const hasColorOnly = Boolean(cell.color && !cell.shape);
              const hasShape = Boolean(cell.shape);
              const colMeta = cell.color
                ? shapePalette?.[cell.color] ?? COLOR_META[cell.color]
                : undefined;

              if (hasColorOnly && colMeta) {
                return (
                  <div
                    key={`${r}-${c}`}
                    style={{
                      width: basePx,
                      height: basePx,
                      background: `linear-gradient(145deg, ${colMeta.lightHex}, ${colMeta.hex})`,
                      boxShadow: `0 1px 2px rgba(0,0,0,0.28), inset 0 1px 1px rgba(255,255,255,0.45)`,
                    }}
                    className="rounded-[3px] flex items-center justify-center"
                  />
                );
              }

              return (
                <div
                  key={`${r}-${c}`}
                  style={{
                    width: basePx,
                    height: basePx,
                    boxShadow:
                      '0 1px 2px rgba(0,0,0,0.25), inset 0 1px 1px rgba(255,255,255,0.9)',
                  }}
                  className="rounded-[3px] bg-white flex items-center justify-center"
                >
                  {hasShape && cell.shape && (
                    <ShapeSvg
                      shape={cell.shape}
                      color={cell.color}
                      customColorSpec={colMeta}
                      size={shapePx}
                      glossy={false}
                    />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Forbidden Red X Overlay */}
        {clue.isForbidden && (
          <svg
            viewBox="0 0 100 100"
            className="absolute inset-[-4px] w-[calc(100%+8px)] h-[calc(100%+8px)] pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]"
          >
            <line
              x1="10"
              y1="10"
              x2="90"
              y2="90"
              stroke="#E15B4C"
              strokeWidth="13"
              strokeLinecap="round"
              opacity="0.9"
            />
            <line
              x1="90"
              y1="10"
              x2="10"
              y2="90"
              stroke="#E15B4C"
              strokeWidth="13"
              strokeLinecap="round"
              opacity="0.9"
            />
          </svg>
        )}
      </div>
    </button>
  );
};
