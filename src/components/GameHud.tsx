import React from 'react';
import {
  Pause,
  Zap,
  Shield,
  ShieldCheck,
  Gauge,
  Hand,
  Gamepad2,
  MoveHorizontal,
} from 'lucide-react';
import { ControlMode, HudSnapshot, PraiseStyle } from '../game/types';

const PRAISE_STYLE_CLASSES: Record<PraiseStyle, string> = {
  wow: 'text-[#FFB347] font-display italic font-extrabold text-xl sm:text-3xl tracking-wider uppercase [text-shadow:0_2px_10px_rgba(0,0,0,0.95),0_0_22px_rgba(255,179,71,0.55)]',
  awesome:
    'text-[#FF5E7E] font-display italic font-extrabold text-xl sm:text-3xl tracking-wider uppercase [text-shadow:0_2px_10px_rgba(0,0,0,0.95),0_0_22px_rgba(255,94,126,0.55)]',
  great:
    'text-[#2DD4BF] font-display italic font-extrabold text-lg sm:text-2xl tracking-wider uppercase [text-shadow:0_2px_10px_rgba(0,0,0,0.95),0_0_20px_rgba(45,212,191,0.5)]',
  clutch:
    'text-[#34D399] font-display italic font-extrabold text-lg sm:text-2xl tracking-wider uppercase [text-shadow:0_2px_10px_rgba(0,0,0,0.95),0_0_22px_rgba(52,211,153,0.55)]',
  warm:
    'text-[#FDE68A] font-display italic font-bold text-base sm:text-xl tracking-wide uppercase [text-shadow:0_2px_10px_rgba(0,0,0,0.95),0_0_18px_rgba(253,230,138,0.45)]',
};

const DriftCarIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Curved tire skid trails */}
    <path
      d="M4 23C6.5 19.5 10.5 17.5 15 17"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeOpacity="0.85"
    />
    <path
      d="M8.5 25C11 22 14.5 20.5 19 20"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeOpacity="0.65"
    />
    {/* Angled drifting car silhouette */}
    <g transform="translate(15 11) rotate(-26)">
      <rect
        x="-5.5"
        y="-7.5"
        width="11"
        height="15"
        rx="3"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M-3 -2.5H3M-2.5 3.5H2.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </g>
    {/* Drift motion sparks */}
    <circle cx="5.5" cy="18.5" r="1.2" fill="currentColor" />
    <circle cx="22.5" cy="17.5" r="1.1" fill="currentColor" fillOpacity="0.7" />
  </svg>
);

const SteerLeftIcon: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M15.5 6.5L8 14L15.5 21.5"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M21 8.5L15.5 14L21 19.5"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeOpacity="0.45"
    />
  </svg>
);

const SteerRightIcon: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12.5 6.5L20 14L12.5 21.5"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7 8.5L12.5 14L7 19.5"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeOpacity="0.45"
    />
  </svg>
);

interface GameHudProps {
  hud: HudSnapshot;
  controlMode: ControlMode;
  isTouchDevice: boolean;
  onToggleControlMode: () => void;
  onPause: () => void;
  onTouchInput: (patch: {
    steer?: number;
    drift?: boolean;
    nitro?: boolean;
  }) => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  controlMode,
  isTouchDevice,
  onToggleControlMode,
  onPause,
  onTouchInput,
}) => {
  const healthPct = Math.max(0, Math.min(100, Math.round((hud.health / hud.maxHealth) * 100)));
  const distMetersText = `${Math.max(0, Math.round(hud.distanceMeters)).toLocaleString()} m`;
  const showStartHint = hud.elapsedSec < 4.5;
  const hasTarget = hud.targetDistance !== null || hud.targetScore !== null;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-2.5 sm:p-5 select-none text-center overflow-hidden">
      {/* Top Perimeter Stack */}
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2 sm:gap-4">
          {/* Top-Left: Locked-Size Haul, Combo & Distance Card (never changes width/height when x2 or numbers update) */}
          <div className="bg-[#0B0D14]/55 backdrop-blur-[3px] border border-white/15 rounded-xl px-2.5 py-1.5 sm:px-3.5 sm:py-2 w-[132px] sm:w-[196px] shrink-0 overflow-hidden text-center">
            <div className="flex items-baseline justify-center gap-1.5 h-7 sm:h-9">
              <span className="font-display font-extrabold text-xl sm:text-3xl leading-none text-[#FFB347] tabular-nums truncate">
                ${hud.haul.toLocaleString()}
              </span>
              <span
                className={`font-display font-extrabold text-xs sm:text-lg leading-none text-[#2DD4BF] tabular-nums shrink-0 transition-opacity duration-150 ${
                  hud.combo > 1 ? 'opacity-100' : 'opacity-0'
                }`}
                aria-hidden={hud.combo <= 1}
              >
                x{hud.combo}
              </span>
            </div>

            {/* Always-reserved 4px combo bar slot so height never jumps */}
            <div className="mt-1 h-1 w-full bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#2DD4BF] transition-none"
                style={{
                  width: hud.combo > 1 ? `${Math.round(hud.comboTimer * 100)}%` : '0%',
                }}
              />
            </div>

            <div className="mt-1 flex items-center justify-center gap-1 text-[11px] sm:text-xs text-slate-200 font-mono-num tabular-nums truncate">
              <span>{distMetersText}</span>
            </div>

            {hasTarget && (
              <div className="mt-0.5 text-[10px] sm:text-xs font-medium tabular-nums text-slate-200 text-center truncate">
                {hud.targetDistance !== null ? (
                  hud.distanceMeters >= hud.targetDistance ? (
                    <span className="text-[#34D399]">
                      Ahead (+{Math.round(hud.distanceMeters - hud.targetDistance).toLocaleString()}m)
                    </span>
                  ) : (
                    <span className="text-[#38BDF8]">
                      Target {hud.targetDistance.toLocaleString()}m
                    </span>
                  )
                ) : hud.targetScore !== null ? (
                  hud.haul >= hud.targetScore ? (
                    <span className="text-[#34D399]">
                      Ahead (+${(hud.haul - hud.targetScore).toLocaleString()})
                    </span>
                  ) : (
                    <span className="text-[#FFB347]">
                      Target ${hud.targetScore.toLocaleString()}
                    </span>
                  )
                ) : null}
              </div>
            )}
          </div>

          {/* Top-Right: Stars + Compact Mobile Mode Switch + Always-Visible Pause */}
          <div className="flex items-start gap-1.5 sm:gap-2 shrink-0">
            <div className="bg-[#0B0D14]/55 backdrop-blur-[3px] border border-white/15 rounded-xl px-2 sm:px-3 h-9 sm:h-10 flex items-center justify-center shrink-0">
              <div
                className="flex items-center justify-center gap-0.5 sm:gap-1"
                aria-label={`Wanted level ${hud.wantedLevel} of 5`}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <svg
                    key={star}
                    viewBox="0 0 24 24"
                    className={`w-3 h-3 sm:w-5 sm:h-5 ${
                      star <= hud.wantedLevel
                        ? 'text-[#FF5E7E] fill-current'
                        : 'text-white/20 fill-current'
                    }`}
                  >
                    <path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9L12 2.5z" />
                  </svg>
                ))}
              </div>
            </div>

            <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
              {isTouchDevice && (
                <button
                  type="button"
                  onClick={onToggleControlMode}
                  aria-label={`Switch mobile controls (currently ${controlMode})`}
                  className="flex flex-col items-center justify-center w-10 h-9 rounded-xl bg-[#0B0D14]/55 backdrop-blur-[3px] border border-[#2DD4BF]/45 text-[#2DD4BF] active:scale-95 transition-transform cursor-pointer shrink-0"
                >
                  {controlMode === 'SWIPE' ? (
                    <Hand className="w-3.5 h-3.5" />
                  ) : (
                    <Gamepad2 className="w-3.5 h-3.5" />
                  )}
                  <span className="mt-0.5 text-[8px] font-bold leading-none tracking-wider uppercase">
                    {controlMode === 'SWIPE' ? 'Swipe' : 'Btn'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={onPause}
                aria-label="Pause game"
                className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#0B0D14]/55 backdrop-blur-[3px] border border-white/18 text-slate-100 hover:text-white active:scale-95 transition-transform cursor-pointer shrink-0"
              >
                <Pause className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Top Slim Telemetry Bar (Fixed equal flex-1 boxes so they fit every mobile width without changing size) */}
        {isTouchDevice && (
          <div className="flex items-stretch justify-between gap-2 w-full">
            {/* Compact Fixed-Height Health / Armor Box */}
            <div
              className={`flex-1 min-w-0 max-w-[164px] h-[44px] bg-[#0B0D14]/45 backdrop-blur-[2px] border rounded-lg px-2.5 py-1.5 flex flex-col justify-between overflow-hidden ${
                hud.armorTimer > 0 ? 'border-[#FACC15]/60' : 'border-white/14'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-[11px] font-semibold leading-none">
                <div className="flex items-center gap-1 min-w-0">
                  {hud.armorTimer > 0 ? (
                    <ShieldCheck className="w-3.5 h-3.5 text-[#FACC15] shrink-0" aria-label="Beast Armor" />
                  ) : (
                    <Shield className="w-3.5 h-3.5 text-[#34D399] shrink-0" aria-label="Armor" />
                  )}
                  <span
                    className={`font-mono-num tabular-nums ${
                      healthPct <= 30 ? 'text-[#EF4444]' : 'text-slate-100'
                    }`}
                  >
                    {healthPct}%
                  </span>
                </div>
                <span
                  className={`font-mono-num tabular-nums text-[10px] text-[#FACC15] shrink-0 transition-opacity ${
                    hud.armorTimer > 0 ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  {hud.armorTimer > 0 ? `${Math.ceil(hud.armorTimer)}s` : '0s'}
                </span>
              </div>
              <div className="h-1.5 w-full bg-white/15 rounded-full overflow-hidden">
                <div
                  className="h-full transition-all duration-100"
                  style={{
                    width: `${healthPct}%`,
                    backgroundColor:
                      hud.armorTimer > 0
                        ? '#FACC15'
                        : healthPct <= 30
                        ? '#EF4444'
                        : healthPct <= 60
                        ? '#F59E0B'
                        : '#34D399',
                  }}
                />
              </div>
            </div>

            {/* Compact Fixed-Height Speed & Nitro Box */}
            <div className="flex-1 min-w-0 max-w-[164px] h-[44px] bg-[#0B0D14]/45 backdrop-blur-[2px] border border-white/14 rounded-lg px-2.5 py-1.5 flex flex-col justify-between overflow-hidden">
              <div className="flex items-baseline justify-between gap-1 leading-none">
                <div className="flex items-baseline gap-1 text-white min-w-0">
                  <Gauge className="w-3.5 h-3.5 text-slate-300 self-center shrink-0" aria-label="Speed" />
                  <span className="font-display font-extrabold text-base text-white tabular-nums w-[3ch] text-left">
                    {hud.speedMph}
                  </span>
                  <span className="text-[9px] font-bold uppercase text-slate-400">mph</span>
                </div>
                <div className="flex items-center gap-0.5 text-[#38BDF8] shrink-0 text-[11px] font-semibold">
                  <Zap className="w-3 h-3 shrink-0" aria-label="Nitro" />
                  <span className="font-mono-num tabular-nums w-[3.5ch] text-right">
                    {hud.nitro}%
                  </span>
                </div>
              </div>
              <div className="h-1.5 w-full bg-white/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#38BDF8]"
                  style={{ width: `${hud.nitro}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Fixed Top-Center Start Hint or Praise Banner (out of normal flex flow so it NEVER pushes or resizes any HUD box) */}
      {(showStartHint || hud.praiseMessage) && (
        <div
          className={`pointer-events-none fixed left-1/2 -translate-x-1/2 z-10 flex justify-center w-[min(94vw,460px)] ${
            isTouchDevice ? 'top-[138px] sm:top-5' : 'top-5'
          }`}
        >
          {showStartHint ? (
            <div className="mx-auto px-3 py-1 animate-gaming-hint-fade text-center">
              {isTouchDevice ? (
                controlMode === 'SWIPE' ? (
                  <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 font-display italic font-extrabold text-sm sm:text-xl tracking-wide uppercase [text-shadow:0_2px_10px_rgba(0,0,0,0.95)]">
                    <span className="inline-flex items-center gap-1 text-[#2DD4BF]">
                      <MoveHorizontal className="w-4 h-4 animate-swipe-glide" />
                      <span>Swipe Left / Right</span>
                    </span>
                    <span className="text-white/45" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[#FF5E7E]">
                      <Zap className="w-4 h-4 fill-current" />
                      <span>Boost</span>
                    </span>
                    <span className="text-white/45" aria-hidden="true">·</span>
                    <span className="text-[#FFB347]">Drift</span>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 font-display italic font-extrabold text-sm sm:text-xl tracking-wide uppercase [text-shadow:0_2px_10px_rgba(0,0,0,0.95)]">
                    <span className="inline-flex items-center gap-1 text-[#2DD4BF]">
                      <SteerLeftIcon className="w-4 h-4" />
                      <SteerRightIcon className="w-4 h-4" />
                      <span>Tap Steer</span>
                    </span>
                    <span className="text-white/45" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[#FF5E7E]">
                      <Zap className="w-4 h-4 fill-current" />
                      <span>Boost</span>
                    </span>
                    <span className="text-white/45" aria-hidden="true">·</span>
                    <span className="text-[#FFB347]">Drift</span>
                  </div>
                )
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-display italic font-extrabold text-sm sm:text-lg tracking-wide uppercase [text-shadow:0_2px_10px_rgba(0,0,0,0.95)]">
                  <span className="inline-flex items-center gap-1">
                    <kbd className="not-italic px-1.5 py-0.5 rounded bg-[#0B0D14]/75 border border-white/30 font-mono-num text-[11px] text-white">◀</kbd>
                    <kbd className="not-italic px-1.5 py-0.5 rounded bg-[#0B0D14]/75 border border-white/30 font-mono-num text-[11px] text-white">▶</kbd>
                    <span className="text-slate-300 text-xs">/</span>
                    <kbd className="not-italic px-1.5 py-0.5 rounded bg-[#0B0D14]/75 border border-white/30 font-mono-num text-[11px] text-white">A</kbd>
                    <kbd className="not-italic px-1.5 py-0.5 rounded bg-[#0B0D14]/75 border border-white/30 font-mono-num text-[11px] text-white">D</kbd>
                    <span className="text-[#2DD4BF]">Steer</span>
                  </span>
                  <span className="text-white/45" aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <kbd className="not-italic px-1.5 py-0.5 rounded bg-[#0B0D14]/75 border border-white/30 font-mono-num text-[11px] text-white">▲</kbd>
                    <span className="text-[#FFB347]">Boost</span>
                  </span>
                  <span className="text-white/45" aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <kbd className="not-italic px-1.5 py-0.5 rounded bg-[#0B0D14]/75 border border-white/30 font-mono-num text-[11px] text-white">Space</kbd>
                    <span className="text-[#FDE047]">Drift</span>
                  </span>
                  <span className="text-white/45" aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <kbd className="not-italic px-1.5 py-0.5 rounded bg-[#0B0D14]/75 border border-white/30 font-mono-num text-[11px] text-white">Shift</kbd>
                    <span className="text-[#FF5E7E]">Nitro</span>
                  </span>
                </div>
              )}
            </div>
          ) : hud.praiseMessage ? (
            <div
              key={`${hud.praiseStyle}-${hud.praiseMessage}`}
              className={`mx-auto px-3 py-0.5 max-w-full truncate animate-praise-pop ${
                PRAISE_STYLE_CLASSES[hud.praiseStyle] ?? PRAISE_STYLE_CLASSES.great
              }`}
            >
              <span className="inline-block animate-text-bounce">{hud.praiseMessage}</span>
            </div>
          ) : null}
        </div>
      )}

      {/* Bottom Area */}
      <div className="flex flex-col gap-3">
        {/* Mobile Thumb-Friendly Controls: Sleek elevated glass pads with crisp icons & low visual obstruction */}
        {isTouchDevice && (
          <div className="pointer-events-auto flex items-end justify-between gap-3 pb-5 px-0.5">
            {/* Boost Button FIRST, then Drift Button SECOND */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Boost Speed"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onTouchInput({ nitro: true });
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  onTouchInput({ nitro: false });
                }}
                onPointerLeave={() => onTouchInput({ nitro: false })}
                onPointerCancel={() => onTouchInput({ nitro: false })}
                className="touch-none select-none flex flex-col items-center justify-center w-[62px] h-[62px] rounded-2xl bg-[#0B0D14]/45 backdrop-blur-[3px] border border-[#FF5E7E]/55 shadow-[0_4px_18px_rgba(255,94,126,0.22)] text-white active:bg-[#FF5E7E]/45 active:scale-95 transition-transform"
              >
                <Zap className="w-6 h-6 text-[#FF5E7E] fill-current drop-shadow-[0_0_8px_rgba(255,94,126,0.6)]" />
                <span className="mt-0.5 text-[10px] font-bold tracking-wider uppercase text-white/90">
                  Boost
                </span>
              </button>

              <button
                type="button"
                aria-label="Drift"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onTouchInput({ drift: true });
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  onTouchInput({ drift: false });
                }}
                onPointerLeave={() => onTouchInput({ drift: false })}
                onPointerCancel={() => onTouchInput({ drift: false })}
                className={`touch-none select-none flex flex-col items-center justify-center w-[62px] h-[62px] rounded-2xl backdrop-blur-[3px] border transition-all ${
                  hud.driftTier === 3
                    ? 'bg-[#2DD4BF]/50 border-white text-white shadow-[0_0_20px_rgba(45,212,191,0.7)] scale-105'
                    : hud.driftTier === 2
                    ? 'bg-[#FF5E7E]/45 border-[#FECDD3] text-white shadow-[0_0_15px_rgba(255,94,126,0.5)]'
                    : hud.driftTier === 1
                    ? 'bg-[#F59E0B]/35 border-[#FDE68A] text-white shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                    : 'bg-[#0B0D14]/45 border-[#2DD4BF]/55 text-[#2DD4BF] shadow-[0_4px_18px_rgba(45,212,191,0.18)] active:bg-[#2DD4BF]/35 active:scale-95'
                }`}
              >
                <DriftCarIcon className="w-6 h-6 drop-shadow-[0_0_8px_rgba(45,212,191,0.5)]" />
                <span className="mt-0.5 text-[9px] font-bold tracking-wider uppercase text-white/90">
                  {hud.driftTier === 3 ? 'MEGA!' : hud.driftTier === 2 ? 'SUPER!' : hud.driftTier === 1 ? 'MINI' : 'Drift'}
                </span>
              </button>
            </div>

            {/* Right Thumb Steering Buttons when BUTTONS mode */}
            {controlMode === 'BUTTONS' ? (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  aria-label="Steer left"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onTouchInput({ steer: -1 });
                  }}
                  onPointerUp={(e) => {
                    e.stopPropagation();
                    onTouchInput({ steer: 0 });
                  }}
                  onPointerLeave={() => onTouchInput({ steer: 0 })}
                  onPointerCancel={() => onTouchInput({ steer: 0 })}
                  className="touch-none select-none w-[64px] h-[62px] rounded-2xl bg-[#0B0D14]/45 backdrop-blur-[3px] border border-white/25 shadow-[0_4px_16px_rgba(0,0,0,0.35)] text-white flex items-center justify-center active:bg-white/25 active:scale-95 transition-transform"
                >
                  <SteerLeftIcon className="w-7 h-7 drop-shadow-[0_0_8px_rgba(255,255,255,0.45)]" />
                </button>
                <button
                  type="button"
                  aria-label="Steer right"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onTouchInput({ steer: 1 });
                  }}
                  onPointerUp={(e) => {
                    e.stopPropagation();
                    onTouchInput({ steer: 0 });
                  }}
                  onPointerLeave={() => onTouchInput({ steer: 0 })}
                  onPointerCancel={() => onTouchInput({ steer: 0 })}
                  className="touch-none select-none w-[64px] h-[62px] rounded-2xl bg-[#0B0D14]/45 backdrop-blur-[3px] border border-white/25 shadow-[0_4px_16px_rgba(0,0,0,0.35)] text-white flex items-center justify-center active:bg-white/25 active:scale-95 transition-transform"
                >
                  <SteerRightIcon className="w-7 h-7 drop-shadow-[0_0_8px_rgba(255,255,255,0.45)]" />
                </button>
              </div>
            ) : (
              <div />
            )}
          </div>
        )}

        {/* Desktop Perimeter Gauges (Locked height & width so armor/speed changes never resize boxes) */}
        {!isTouchDevice && (
          <div className="flex items-end justify-between gap-4">
            {/* Fixed-Size Health / Beast Armor Box */}
            <div
              className={`bg-[#0B0D14]/55 backdrop-blur-[2px] border rounded-xl px-3.5 py-2.5 w-[196px] h-[88px] flex flex-col justify-between shrink-0 overflow-hidden ${
                hud.armorTimer > 0
                  ? 'border-[#FACC15]/70 shadow-[0_0_16px_rgba(250,204,21,0.22)]'
                  : 'border-white/12'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                <div className="flex items-center gap-1.5">
                  {hud.armorTimer > 0 ? (
                    <ShieldCheck className="w-4 h-4 text-[#FACC15] shrink-0" aria-label="Beast Armor" />
                  ) : (
                    <Shield className="w-4 h-4 text-[#34D399] shrink-0" aria-label="Armor" />
                  )}
                  <span
                    className={`font-mono-num tabular-nums ${
                      healthPct <= 30 ? 'text-[#EF4444]' : 'text-slate-100'
                    }`}
                  >
                    {healthPct}%
                  </span>
                </div>
                <span
                  className={`font-mono-num tabular-nums text-xs font-bold text-[#FACC15] transition-opacity ${
                    hud.armorTimer > 0 ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  {hud.armorTimer > 0 ? `Shield ${Math.ceil(hud.armorTimer)}s` : 'Shield'}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full transition-all duration-100"
                    style={{
                      width: `${healthPct}%`,
                      backgroundColor:
                        hud.armorTimer > 0
                          ? '#FACC15'
                          : healthPct <= 30
                          ? '#EF4444'
                          : healthPct <= 60
                          ? '#F59E0B'
                          : '#34D399',
                    }}
                  />
                </div>
                {/* Always-reserved thin armor progress bar */}
                <div className="h-1 w-full bg-white/8 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#FACC15]"
                    style={{
                      width:
                        hud.armorTimer > 0
                          ? `${Math.max(
                              0,
                              Math.min(100, (hud.armorTimer / Math.max(1, hud.armorMaxTimer)) * 100)
                            )}%`
                          : '0%',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Fixed-Size Easy-to-Read Speed & Nitro Box */}
            <div className="bg-[#0B0D14]/55 backdrop-blur-[2px] border border-white/12 rounded-xl px-3.5 py-2.5 w-[196px] h-[88px] flex flex-col justify-between shrink-0 overflow-hidden">
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1.5">
                  <Gauge className="w-4 h-4 text-slate-300 self-center shrink-0" aria-label="Speed" />
                  <span className="font-display font-extrabold text-3xl leading-none text-white tabular-nums w-[3ch] text-left">
                    {hud.speedMph}
                  </span>
                  <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400">
                    mph
                  </span>
                </div>
                <div className="flex items-center gap-0.5 text-xs font-semibold text-[#38BDF8] shrink-0">
                  <Zap className="w-3.5 h-3.5 shrink-0" aria-label="Nitro" />
                  <span className="font-mono-num tabular-nums w-[3.5ch] text-right">
                    {hud.nitro}%
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#38BDF8]"
                    style={{ width: `${hud.nitro}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400">
                  <span>SPEED</span>
                  <span className="text-[#38BDF8]">NITRO</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Dynamic Drift Turbo Charge Feedback Banner (Shows on mobile and desktop when actively drifting and charging boost) */}
      {hud.driftTier > 0 && (
        <div className="pointer-events-none fixed bottom-[88px] sm:bottom-[98px] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
          <div
            className={`px-3.5 py-1 rounded-full font-display font-extrabold italic text-xs sm:text-sm tracking-wider uppercase border shadow-lg backdrop-blur-md transition-all ${
              hud.driftTier === 3
                ? 'bg-[#2DD4BF]/95 text-slate-950 border-white shadow-[0_0_24px_rgba(45,212,191,0.95)] scale-105 animate-pulse'
                : hud.driftTier === 2
                ? 'bg-[#FF5E7E]/90 text-white border-[#FECDD3] shadow-[0_0_18px_rgba(255,94,126,0.75)]'
                : 'bg-[#F59E0B]/85 text-white border-[#FDE68A] shadow-[0_0_14px_rgba(245,158,11,0.6)]'
            }`}
          >
            {hud.driftTier === 3 && '⚡ MEGA TURBO! RELEASE TO LAUNCH!'}
            {hud.driftTier === 2 && '🔥 SUPER TURBO CHARGED!'}
            {hud.driftTier === 1 && '⚡ MINI TURBO CHARGED'}
          </div>
          <span className="text-[10px] font-bold text-white/95 drop-shadow mt-0.5 tracking-wider uppercase">
            +Refueling Nitro • Release For Speed Surge
          </span>
        </div>
      )}
    </div>
  );
};
