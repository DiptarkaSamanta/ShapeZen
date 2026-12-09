import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  rotation: number;
  vRot: number;
  shape: 'circle' | 'square' | 'star' | 'triangle';
}

interface ParticleCanvasProps {
  triggerKey: number; // Increment to trigger a burst
  mode: 'win' | 'hint' | 'record' | 'streak' | 'idle';
  customPalette?: string[];
  batterySaver?: boolean;
}

const DEFAULT_PALETTE = [
  '#FFD700',
  '#FBBF24',
  '#48D1FF',
  '#34D399',
  '#A78BFA',
  '#FFFFFF',
];

export const ParticleCanvas: React.FC<ParticleCanvasProps> = ({
  triggerKey,
  mode,
  customPalette,
  batterySaver = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (triggerKey === 0 || mode === 'idle') return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const palette =
      customPalette && customPalette.length > 0 ? customPalette : DEFAULT_PALETTE;
    const particles: Particle[] = [];

    const baseCount =
      mode === 'record'
        ? 170
        : mode === 'win'
        ? 135
        : mode === 'streak'
        ? 90
        : 38;
    const count = batterySaver ? Math.max(16, Math.round(baseCount * 0.35)) : baseCount;
    const shapes: Particle['shape'][] =
      mode === 'win' || mode === 'record'
        ? ['star', 'star', 'circle', 'triangle']
        : ['star', 'triangle', 'circle', 'square'];

    for (let i = 0; i < count; i++) {
      const originX =
        mode === 'win' || mode === 'record'
          ? canvas.width * (0.2 + Math.random() * 0.6)
          : canvas.width * 0.5;
      const originY =
        mode === 'win' || mode === 'record'
          ? canvas.height * (0.3 + Math.random() * 0.3)
          : canvas.height * 0.48;

      const angle = Math.random() * Math.PI * 2;
      const speed =
        mode === 'win' || mode === 'record'
          ? 4 + Math.random() * 14
          : 2.5 + Math.random() * 7;

      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (mode === 'win' || mode === 'record' ? 5.5 : 2),
        size:
          mode === 'win' || mode === 'record'
            ? 8 + Math.random() * 12
            : 5 + Math.random() * 7,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.18,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
      });
    }

    let animId = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      for (const p of particles) {
        if (p.alpha <= 0.01) continue;
        alive = true;

        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.26;
        p.vx *= 0.985;
        p.rotation += p.vRot;
        p.alpha -= mode === 'win' || mode === 'record' ? 0.011 : 0.022;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (!batterySaver) {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
        }

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'square') {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        } else if (p.shape === 'triangle') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 0.65);
          ctx.lineTo(p.size * 0.6, p.size * 0.5);
          ctx.lineTo(-p.size * 0.6, p.size * 0.5);
          ctx.closePath();
          ctx.fill();
        } else {
          // 5-pointed star particle
          ctx.beginPath();
          for (let s = 0; s < 5; s++) {
            const outerAngle = (s * 4 * Math.PI) / 5 - Math.PI / 2;
            const px = Math.cos(outerAngle) * p.size * 0.72;
            const py = Math.sin(outerAngle) * p.size * 0.72;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
      }

      if (alive) {
        animId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [triggerKey, mode, customPalette, batterySaver]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50"
    />
  );
};
