import React from 'react';
import { PieceColor, PieceShape } from '../types/game';
import { COLOR_META } from '../utils/puzzleEngine';
import { ShapeColorSpec } from '../utils/themeEngine';

interface ShapeSvgProps {
  shape: PieceShape;
  color?: PieceColor; // If undefined, renders in neutral clue gray
  customColorSpec?: ShapeColorSpec;
  size?: number;
  glossy?: boolean;
  className?: string;
}

export const ShapeSvg: React.FC<ShapeSvgProps> = ({
  shape,
  color,
  customColorSpec,
  size = 44,
  glossy = true,
  className = '',
}) => {
  const palette = customColorSpec
    ? customColorSpec
    : color
    ? COLOR_META[color]
    : {
        name: 'Any Color',
        hex: '#A8A8A8',
        lightHex: '#C4C4C4',
        darkHex: '#828282',
        glow: 'rgba(168, 168, 168, 0.35)',
      };

  const gradId = `grad-${shape}-${color ?? 'gray'}-${palette.hex.replace('#', '')}-${size}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`overflow-visible select-none ${className}`}
      style={
        glossy
          ? {
              filter: `drop-shadow(0px 3px 5px ${palette.glow})`,
            }
          : undefined
      }
    >
      <defs>
        <linearGradient id={gradId} x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor={palette.lightHex} />
          <stop offset="55%" stopColor={palette.hex} />
          <stop offset="100%" stopColor={palette.darkHex} />
        </linearGradient>
      </defs>

      {shape === 'star' && (
        <g>
          <path
            d="M50 8 C53 8 55 11 57 16 L64 31 C65 33 67 34 69 35 L86 37 C91 38 94 42 90 47 L78 59 C76 61 75 63 76 65 L79 82 C80 88 76 92 70 89 L54 81 C52 80 48 80 46 81 L30 89 C24 92 20 88 21 82 L24 65 C25 63 24 61 22 59 L10 47 C6 42 9 38 14 37 L31 35 C33 34 35 33 36 31 L43 16 C45 11 47 8 50 8 Z"
            fill={glossy ? `url(#${gradId})` : palette.hex}
          />
          {glossy && (
            <ellipse
              cx="44"
              cy="34"
              rx="11"
              ry="6"
              transform="rotate(-22 44 34)"
              fill="rgba(255, 255, 255, 0.36)"
            />
          )}
        </g>
      )}

      {shape === 'triangle' && (
        <g>
          <path
            d="M43 14 C46 8 54 8 57 14 L87 74 C90 80 86 87 79 87 L21 87 C14 87 10 80 13 74 Z"
            fill={glossy ? `url(#${gradId})` : palette.hex}
          />
          {glossy && (
            <path
              d="M47 22 L30 58 C28 62 32 64 35 59 L51 26 C52 23 48 20 47 22 Z"
              fill="rgba(255, 255, 255, 0.35)"
            />
          )}
        </g>
      )}

      {shape === 'circle' && (
        <g>
          <circle
            cx="50"
            cy="50"
            r="39"
            fill={glossy ? `url(#${gradId})` : palette.hex}
          />
          {glossy && (
            <ellipse
              cx="37"
              cy="33"
              rx="14"
              ry="8"
              transform="rotate(-30 37 33)"
              fill="rgba(255, 255, 255, 0.42)"
            />
          )}
        </g>
      )}

      {shape === 'diamond' && (
        <g>
          <path
            d="M44 11 C47 7 53 7 56 11 L89 44 C93 47 93 53 89 56 L56 89 C53 93 47 93 44 89 L11 56 C7 53 7 47 11 44 Z"
            fill={glossy ? `url(#${gradId})` : palette.hex}
          />
          {glossy && (
            <path
              d="M48 19 L23 44 C21 46 24 49 27 46 L51 22 C53 20 50 17 48 19 Z"
              fill="rgba(255, 255, 255, 0.38)"
            />
          )}
        </g>
      )}

      {shape === 'hexagon' && (
        <g>
          <path
            d="M45 10 C48 8 52 8 55 10 L84 27 C87 29 89 32 89 36 L89 64 C89 68 87 71 84 73 L55 90 C52 92 48 92 45 90 L16 73 C13 71 11 68 11 64 L11 36 C11 32 13 29 16 27 Z"
            fill={glossy ? `url(#${gradId})` : palette.hex}
          />
          {glossy && (
            <ellipse
              cx="39"
              cy="31"
              rx="13"
              ry="6"
              transform="rotate(-26 39 31)"
              fill="rgba(255, 255, 255, 0.36)"
            />
          )}
        </g>
      )}

      {shape === 'heart' && (
        <g>
          <path
            d="M50 86 C47 86 14 63 14 36 C14 21 26 12 38 12 C45 12 48 16 50 20 C52 16 55 12 62 12 C74 12 86 21 86 36 C86 63 53 86 50 86 Z"
            fill={glossy ? `url(#${gradId})` : palette.hex}
          />
          {glossy && (
            <ellipse
              cx="33"
              cy="28"
              rx="10"
              ry="5"
              transform="rotate(-28 33 28)"
              fill="rgba(255, 255, 255, 0.4)"
            />
          )}
        </g>
      )}

      {shape === 'crown' && (
        <g>
          <path
            d="M14 76 L10 30 C10 26 15 24 18 28 L34 46 L46 20 C48 15 52 15 54 20 L66 46 L82 28 C85 24 90 26 90 30 L86 76 C85 81 81 84 76 84 L24 84 C19 84 15 81 14 76 Z"
            fill={glossy ? `url(#${gradId})` : palette.hex}
          />
          {glossy && (
            <ellipse
              cx="46"
              cy="44"
              rx="11"
              ry="5"
              transform="rotate(-15 46 44)"
              fill="rgba(255, 255, 255, 0.36)"
            />
          )}
        </g>
      )}

      {shape === 'bolt' && (
        <g>
          <path
            d="M56 10 L22 54 C19 58 22 62 27 62 L46 62 L38 89 C37 93 42 95 45 91 L80 45 C83 41 80 37 75 37 L55 37 L63 13 C64 9 59 7 56 10 Z"
            fill={glossy ? `url(#${gradId})` : palette.hex}
          />
          {glossy && (
            <path
              d="M53 19 L33 46 L42 46 L55 21 Z"
              fill="rgba(255, 255, 255, 0.38)"
            />
          )}
        </g>
      )}
    </svg>
  );
};
