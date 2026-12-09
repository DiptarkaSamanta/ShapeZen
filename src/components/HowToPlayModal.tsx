import React from 'react';
import { X, Sparkles, Compass } from 'lucide-react';
import { ShapeSvg } from './ShapeSvg';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md">
      <div className="relative w-full max-w-2xl rounded-2xl bg-[#103834] border border-teal-400/25 shadow-2xl p-6 md:p-8 text-white max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div>
            <h2 className="text-2xl font-bold font-display tracking-tight text-white">
              How to Play ShapeZen
            </h2>
            <p className="text-sm text-teal-100/75 mt-0.5">
              Place every unique colored shape onto the board so that all logic clues turn green.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-teal-100/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
          {/* Rule 1: Color-only tile */}
          <div className="p-4 rounded-xl bg-white/[0.06] border border-white/10 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#FF7461] shrink-0 shadow-md border border-white/30" />
            <div>
              <h3 className="text-sm font-semibold text-white">Solid Color Tile</h3>
              <p className="text-xs text-teal-100/75 mt-1 leading-relaxed">
                A solid colored square with no symbol inside means that cell must contain a{' '}
                <strong className="text-white">Coral Red piece of any shape</strong> (Star, Triangle, Circle, etc.).
              </p>
            </div>
          </div>

          {/* Rule 2: Gray Shape on White Tile */}
          <div className="p-4 rounded-xl bg-white/[0.06] border border-white/10 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-white shrink-0 shadow-md flex items-center justify-center">
              <ShapeSvg shape="star" size={28} glossy={false} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Gray Shape on White Tile</h3>
              <p className="text-xs text-teal-100/75 mt-1 leading-relaxed">
                A gray shape inside a white square means that cell must contain a{' '}
                <strong className="text-white">Star of any color</strong> (Coral, Gold, Cyan, Mint, or Violet).
              </p>
            </div>
          </div>

          {/* Rule 3: Colored Shape on White Tile */}
          <div className="p-4 rounded-xl bg-white/[0.06] border border-white/10 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-white shrink-0 shadow-md flex items-center justify-center">
              <ShapeSvg shape="triangle" color="sky" size={28} glossy={false} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Colored Shape Tile</h3>
              <p className="text-xs text-teal-100/75 mt-1 leading-relaxed">
                A colored shape inside a white square tells you the{' '}
                <strong className="text-white">exact piece</strong> (here, the Sky Cyan Triangle) that belongs in that cell.
              </p>
            </div>
          </div>

          {/* Rule 4: Forbidden Red X Clue */}
          <div className="p-4 rounded-xl bg-white/[0.06] border border-white/10 flex items-start gap-3.5">
            <div className="relative w-10 h-10 rounded-lg bg-white shrink-0 shadow-md flex items-center justify-center">
              <ShapeSvg shape="circle" color="amber" size={26} glossy={false} />
              <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
                <line x1="15" y1="15" x2="85" y2="85" stroke="#E15B4C" strokeWidth="14" strokeLinecap="round" />
                <line x1="85" y1="15" x2="15" y2="85" stroke="#E15B4C" strokeWidth="14" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Forbidden Clue (Red X)</h3>
              <p className="text-xs text-teal-100/75 mt-1 leading-relaxed">
                In <strong className="text-white">HARD</strong> and <strong className="text-white">MASTER</strong> levels, a red{' '}
                <strong className="text-rose-300">X</strong> means that specific pattern is{' '}
                <strong className="text-white">forbidden</strong> at those coordinates.
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-teal-950/60 border border-teal-400/20 text-xs text-teal-100/85 space-y-2">
          <div className="flex items-center gap-2 font-semibold text-teal-200">
            <Compass className="w-4 h-4 shrink-0" />
            <span>Fixed Clues vs. Floating Clues</span>
          </div>
          <p className="leading-relaxed">
            Clues labeled <strong className="text-white">R1·C1</strong> or <strong className="text-white">Full Map</strong> are anchored to those exact rows and columns. Clues labeled <strong className="text-white">Any Spot</strong> can fit anywhere on the board without rotating. Click any clue card to highlight its target cells on the board!
          </p>
          <div className="flex items-center gap-2 font-semibold text-amber-300 pt-1">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Controls & Smart Hints</span>
          </div>
          <p className="leading-relaxed">
            Drag and drop pieces from the bottom tray onto the glossy board—or simply click a piece and click a square. Stuck? Click <strong className="text-white">Hint</strong> to magnetically lock a verified piece into place.
          </p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-teal-400 hover:bg-teal-300 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
          >
            Got It, Let&apos;s Play
          </button>
        </div>
      </div>
    </div>
  );
};
