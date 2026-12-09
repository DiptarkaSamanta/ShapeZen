import React from 'react';
import {
  Clock,
  Check,
  Sparkles,
  BatteryCharging,
  Palette,
  ArrowLeft,
} from 'lucide-react';
import {
  THEME_LIST,
  ThemeDefinition,
  ThemeId,
  ThemeMode,
  getAutoThemeForLocalTime,
} from '../utils/themeEngine';
import { ShapeSvg } from './ShapeSvg';
import { sound } from '../utils/sound';

interface ThemeGalleryViewProps {
  activeTheme: ThemeDefinition;
  themeMode: ThemeMode;
  pendingAutoThemeId: ThemeId | null;
  batterySaver: boolean;
  onSelectThemeMode: (mode: ThemeMode) => void;
  onSelectManualTheme: (id: ThemeId) => void;
  onToggleBatterySaver: () => void;
  onClose: () => void;
}

export const ThemeGalleryView: React.FC<ThemeGalleryViewProps> = ({
  activeTheme,
  themeMode,
  pendingAutoThemeId,
  batterySaver,
  onSelectThemeMode,
  onSelectManualTheme,
  onToggleBatterySaver,
  onClose,
}) => {
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const recommendedAutoId = getAutoThemeForLocalTime(now);

  return (
    <div className="h-full min-h-0 flex flex-col gap-3 overflow-hidden">
      {/* Top Control Header for Theme Gallery */}
      <div
        className="shrink-0 p-3 sm:p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 shadow-md transition-colors duration-300"
        style={{
          backgroundColor: activeTheme.vars['--theme-surface'],
          borderColor: activeTheme.vars['--theme-border'],
        }}
      >
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            title="Return"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4" style={{ color: activeTheme.vars['--theme-accent'] }} />
              <h2 className="text-base sm:text-lg font-bold font-display">
                Real-Time Theme Engine &amp; Gallery
              </h2>
            </div>
            <p className="text-xs opacity-75">
              8 dynamic visual worlds with live time-of-day switching ({timeStr} local time)
            </p>
          </div>
        </div>

        {/* Mode Switcher: Auto (Time-Based) vs Manual + Battery Saver Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-black/30 border border-white/12">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onSelectThemeMode('auto');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                themeMode === 'auto'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Auto Time-Sync</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onSelectThemeMode('manual');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                themeMode === 'manual'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Manual Selection</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onToggleBatterySaver();
            }}
            title="Reduces particle counts and continuous floating animations to save battery"
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              batterySaver
                ? 'bg-emerald-400/25 border-emerald-300 text-emerald-200'
                : 'bg-white/10 border-white/15 text-white/80 hover:bg-white/20'
            }`}
          >
            <BatteryCharging className="w-3.5 h-3.5" />
            <span>Battery Saver: {batterySaver ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* Auto Time Schedule Strip */}
      <div
        className="shrink-0 px-3.5 py-2 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs transition-colors duration-300"
        style={{
          backgroundColor: activeTheme.vars['--theme-surface'],
          borderColor: activeTheme.vars['--theme-border'],
        }}
      >
        <div className="flex items-center gap-2 font-medium">
          <Clock className="w-3.5 h-3.5 shrink-0" style={{ color: activeTheme.vars['--theme-timer'] }} />
          <span>
            Auto Schedule: 05:00–11:00 Mint Breeze · 11:00–17:00 Sunny Day · 17:00–20:00 Dreamy Pastel · 20:00–05:00 Neon Night
          </span>
        </div>
        {pendingAutoThemeId && (
          <span className="text-amber-300 font-semibold">
            Queued for next round: {pendingAutoThemeId}
          </span>
        )}
      </div>

      {/* 8 Theme Visual Preview Grid (4x2 on desktop, scrollable on small mobile) */}
      <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 overflow-y-auto custom-scrollbar pr-0.5">
        {THEME_LIST.map((theme) => {
          const isActive = activeTheme.id === theme.id;
          const isRecommendedNow = recommendedAutoId === theme.id;

          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => {
                sound.playClick();
                onSelectManualTheme(theme.id);
              }}
              className={`group relative rounded-2xl p-3.5 text-left transition-all duration-200 flex flex-col justify-between cursor-pointer overflow-hidden border ${
                isActive
                  ? 'ring-2 ring-white scale-[1.01] shadow-xl'
                  : 'hover:scale-[1.01] opacity-90 hover:opacity-100'
              }`}
              style={{
                background: theme.vars['--theme-bg-gradient'],
                borderColor: isActive ? '#FFFFFF' : theme.vars['--theme-border'],
                color: theme.vars['--theme-text-primary'],
              }}
            >
              {/* Top Row: Theme Title & Active / Auto Time Window Status */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold font-display tracking-tight flex items-center gap-1.5">
                    <span>{theme.name}</span>
                    {isRecommendedNow && (
                      <span className="text-[10px] font-mono font-semibold opacity-80">
                        · Active Window
                      </span>
                    )}
                  </h3>
                  <p className="text-[11px] opacity-80 leading-snug mt-0.5">
                    {theme.tagline}
                  </p>
                </div>

                {isActive && (
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 shadow-md"
                    style={{
                      backgroundColor: theme.vars['--theme-btn-primary-bg'],
                      color: theme.vars['--theme-btn-primary-text'],
                    }}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                )}
              </div>

              {/* Center Visual Mini-Board Preview */}
              <div
                className="my-2.5 p-2.5 rounded-xl border flex items-center justify-around gap-2"
                style={{
                  backgroundColor: theme.vars['--theme-surface'],
                  borderColor: theme.vars['--theme-border'],
                }}
              >
                {(['star', 'triangle', 'circle'] as const).map((shapeName, idx) => {
                  const colorKey = (['coral', 'amber', 'sky'] as const)[idx];
                  const customSpec = theme.shapePalette[colorKey];
                  return (
                    <div
                      key={shapeName}
                      className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
                      style={{
                        background: theme.vars['--theme-tile-bg'],
                        boxShadow: `0 3px 0 ${theme.vars['--theme-tile-lip']}`,
                      }}
                    >
                      <ShapeSvg
                        shape={shapeName}
                        color={colorKey}
                        customColorSpec={customSpec}
                        size={26}
                        glossy={true}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Bottom Swatches & Time Schedule Tag */}
              <div className="flex items-center justify-between pt-1.5 border-t border-white/10 text-[11px]">
                <div className="flex items-center gap-1.5">
                  {theme.previewSwatches.map((hex, i) => (
                    <span
                      key={i}
                      className="w-3.5 h-3.5 rounded-full border border-white/30 shadow-xs"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <span className="font-mono opacity-80">
                  {theme.timeWindowLabel ? theme.timeWindowLabel : 'Manual / Custom'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
