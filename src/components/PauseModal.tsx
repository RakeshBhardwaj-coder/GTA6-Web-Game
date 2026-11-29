import React from 'react';
import {
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Home,
  Hand,
  Gamepad2,
  Pause,
  Gauge,
} from 'lucide-react';
import { ControlMode } from '../game/types';

interface PauseModalProps {
  muted: boolean;
  soundVolume: number;
  musicVolume: number;
  controlMode: ControlMode;
  isTouchDevice: boolean;
  onToggleControlMode: () => void;
  onResume: () => void;
  onRestart: () => void;
  onToggleMute: () => void;
  onChangeSoundVolume: (v: number) => void;
  onChangeMusicVolume: (v: number) => void;
  onQuit: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  muted,
  soundVolume,
  musicVolume,
  controlMode,
  isTouchDevice,
  onToggleControlMode,
  onResume,
  onRestart,
  onToggleMute,
  onChangeSoundVolume,
  onChangeMusicVolume,
  onQuit,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0D14]/88 p-4 overflow-y-auto touch-pan-y text-center animate-fade-in select-none"
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Glow Backdrop Accent */}
      <div
        className="pointer-events-none absolute w-72 h-72 rounded-full bg-[#FF5E7E]/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-sm rounded-2xl bg-[#131826] border border-white/15 p-5 sm:p-6 shadow-[0_12px_48px_rgba(0,0,0,0.85)] my-auto text-center">
        {/* Header Badge */}
        <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF5E7E]/25 to-[#FFB347]/25 border border-[#FF5E7E]/50 flex items-center justify-center text-[#FF5E7E] mb-3 shadow-[0_0_20px_rgba(255,94,126,0.3)]">
          <Pause className="w-6 h-6 fill-current" />
        </div>

        <h2 className="font-display italic font-extrabold text-3xl sm:text-4xl text-transparent bg-clip-text bg-gradient-to-r from-white via-[#FFB347] to-[#FF5E7E] tracking-wide">
          GAME PAUSED
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Take a breather or adjust your racing settings
        </p>

        {/* Fancy Action Buttons Grid */}
        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#FF5E7E] hover:bg-[#FF7490] text-[#0B0D14] font-display font-extrabold text-base tracking-wide transition-all cursor-pointer shadow-[0_4px_16px_rgba(255,94,126,0.35)] active:scale-98"
          >
            <Play className="w-4 h-4 fill-current shrink-0" />
            <span>Resume Race</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 text-white font-display font-bold text-sm tracking-wide transition-all cursor-pointer active:scale-98"
          >
            <RotateCcw className="w-4 h-4 shrink-0 text-[#38BDF8]" />
            <span>Restart Run</span>
          </button>

          {isTouchDevice && (
            <button
              type="button"
              onClick={onToggleControlMode}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#2DD4BF]/15 hover:bg-[#2DD4BF]/25 border border-[#2DD4BF]/40 text-[#2DD4BF] font-display font-bold text-sm tracking-wide transition-all cursor-pointer active:scale-98"
            >
              {controlMode === 'SWIPE' ? (
                <Hand className="w-4 h-4 shrink-0" />
              ) : (
                <Gamepad2 className="w-4 h-4 shrink-0" />
              )}
              <span>
                Controls: {controlMode === 'SWIPE' ? 'Swipe & Drag' : 'On-Screen Buttons'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-200 font-medium text-sm transition-all cursor-pointer active:scale-98"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 shrink-0 text-[#FCA5A5]" />
            ) : (
              <Volume2 className="w-4 h-4 shrink-0 text-[#34D399]" />
            )}
            <span>{muted ? 'Unmute All Audio' : 'Mute All Audio'}</span>
          </button>

          {/* Volume Sliders Box */}
          <div className="bg-white/[0.03] border border-white/10 rounded-xl p-3.5 space-y-3 text-left">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                <span>Game Sound (SFX)</span>
                <span className="font-mono-num text-[#34D399]">{Math.round(soundVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={soundVolume}
                onChange={(e) => onChangeSoundVolume(parseFloat(e.target.value))}
                aria-label="Game Sound Volume"
                className="w-full accent-[#34D399] cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                <span>Game Music</span>
                <span className="font-mono-num text-[#38BDF8]">{Math.round(musicVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={musicVolume}
                onChange={(e) => onChangeMusicVolume(parseFloat(e.target.value))}
                aria-label="Game Music Volume"
                className="w-full accent-[#38BDF8] cursor-pointer"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onQuit}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/8 text-slate-300 hover:text-white font-medium text-sm transition-all cursor-pointer active:scale-98"
          >
            <Home className="w-4 h-4 shrink-0 text-slate-400" />
            <span>Main Menu</span>
          </button>
        </div>

        <div className="mt-4 pt-3 border-t border-white/8 flex items-center justify-between text-[11px] text-slate-500 font-mono-num">
          <span>Super Car Racing</span>
          <span className="text-[#FFB347] font-semibold">v1.2.0</span>
        </div>
      </div>
    </div>
  );
};
