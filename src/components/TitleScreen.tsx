import React, { useRef } from 'react';
import {
  Volume2,
  VolumeX,
  ArrowLeft,
  ArrowRight,
  MoveHorizontal,
  Zap,
  Coins,
  Palette,
  Crown,
  Lock,
  Car,
} from 'lucide-react';
import { CAR_LIST, CARS, getCarSkinSpec, resolveCarAppearance } from '../game/cars';
import { GarageState } from '../game/garage';
import { CarId, ChallengeInfo } from '../game/types';

interface TitleScreenProps {
  garage: GarageState;
  onSelectCar: (id: CarId) => void;
  onOpenGarage: (tab: 'cars' | 'skins') => void;
  onOpenLeaderboard: () => void;
  challenge: ChallengeInfo | null;
  onClearChallenge: () => void;
  onStart: () => void;
  isTouchDevice: boolean;
  muted: boolean;
  onToggleMute: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  garage,
  onSelectCar,
  onOpenGarage,
  onOpenLeaderboard,
  challenge,
  onClearChallenge,
  onStart,
  isTouchDevice,
  muted,
  onToggleMute,
}) => {
  const gestureRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    started: boolean;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    started: false,
  });

  const triggerStart = () => {
    if (gestureRef.current.started) return;
    gestureRef.current.started = true;
    gestureRef.current.pointerId = null;
    onStart();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    gestureRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      started: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (g.started || g.pointerId !== e.pointerId) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    if (dx * dx + dy * dy >= 16 * 16) {
      triggerStart();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (g.started || g.pointerId !== e.pointerId) return;
    triggerStart();
  };

  const activeCar = CARS[garage.selectedCar] ?? CARS.cheetah;
  const activeSkin = getCarSkinSpec(activeCar.id, garage.selectedSkin);
  const activeColor = resolveCarAppearance(activeCar.id, garage.selectedSkin).bodyColor;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Tap or swipe anywhere to start Super Car Racing"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerStart();
        }
      }}
      className="fixed inset-0 z-20 flex flex-col items-center justify-between px-4 pt-5 pb-12 sm:pt-7 sm:pb-16 select-none cursor-pointer touch-none"
    >
      {/* Subtle Top Gradient Scrim so title stays crisp over live gameplay background */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-52 bg-gradient-to-b from-[#0B0D14]/80 via-[#0B0D14]/35 to-transparent"
        aria-hidden="true"
      />

      {/* Audio Mute Button (top-right) */}
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          onToggleMute();
        }}
        aria-label={muted ? 'Unmute audio' : 'Mute audio'}
        className="fixed top-4 right-4 sm:top-5 sm:right-6 z-30 flex items-center justify-center w-10 h-10 rounded-xl bg-[#0B0D14]/55 backdrop-blur-[3px] border border-white/15 text-slate-200 hover:text-white hover:border-white/30 transition-colors cursor-pointer"
      >
        {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
      </button>

      {/* Top Game Title Lockup + Front Panel Garage / Collection / Skins / Leaderboard */}
      <div className="relative z-10 flex flex-col items-center text-center pt-1 sm:pt-0 max-w-full">
        <h1 className="font-display italic font-extrabold text-4xl sm:text-6xl leading-none tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#FFF7ED] via-[#FFB347] to-[#FF5E7E] drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)] px-10 sm:px-0">
          SUPER CAR RACING
        </h1>

        {/* 3-tone sunset speed accent bar */}
        <div className="mt-2 flex items-center justify-center gap-1.5" aria-hidden="true">
          <span className="w-16 sm:w-24 h-1 rounded-full bg-[#FF5E7E]" />
          <span className="w-10 sm:w-14 h-1 rounded-full bg-[#FFB347]" />
          <span className="w-6 sm:w-10 h-1 rounded-full bg-[#2DD4BF]" />
        </div>

        {/* Front Panel Collection Bank + Garage & Leaderboard Actions */}
        <div
          className="mt-3 flex flex-wrap items-center justify-center gap-2 max-w-full"
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B0D14]/65 backdrop-blur-[3px] border border-[#34D399]/40 text-xs sm:text-sm font-display font-extrabold text-[#34D399] tabular-nums"
            title="Collected Money Bank"
          >
            <Coins className="w-3.5 h-3.5 shrink-0" />
            <span>${garage.walletMoney.toLocaleString()}</span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenGarage('cars');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B0D14]/65 hover:bg-[#131826] backdrop-blur-[3px] border border-[#FF5E7E]/45 text-xs sm:text-sm font-display font-bold text-white transition-colors cursor-pointer"
          >
            <Car className="w-3.5 h-3.5 text-[#FF5E7E] shrink-0" />
            <span>Buy Cars</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenGarage('skins');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B0D14]/65 hover:bg-[#131826] backdrop-blur-[3px] border border-[#2DD4BF]/45 text-xs sm:text-sm font-display font-bold text-[#2DD4BF] transition-colors cursor-pointer"
          >
            <span
              className="w-3 h-3 rounded-full border border-white/40 shrink-0"
              style={{ backgroundColor: activeColor }}
            />
            <Palette className="w-3.5 h-3.5 shrink-0" />
            <span>Skins · Ad / $</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenLeaderboard();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B0D14]/65 hover:bg-[#131826] backdrop-blur-[3px] border border-[#FFB347]/45 text-xs sm:text-sm font-display font-bold text-[#FFB347] transition-colors cursor-pointer"
          >
            <Crown className="w-3.5 h-3.5 shrink-0" />
            <span>Leaderboard</span>
          </button>
        </div>

        {/* Quick 5-Car Front Panel Swatches (owned equip immediately; locked opens Buy Cars) */}
        <div
          className="mt-2 flex items-center justify-center gap-2 px-3 py-1.5 rounded-full bg-[#0B0D14]/55 backdrop-blur-[3px] border border-white/12"
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          {CAR_LIST.map((car) => {
            const owned = garage.ownedCars.includes(car.id);
            const active = garage.selectedCar === car.id;
            const swatchColor = owned
              ? resolveCarAppearance(car.id, garage.selectedSkinByCar[car.id] ?? 'factory').bodyColor
              : car.bodyColor;
            return (
              <button
                key={car.id}
                type="button"
                aria-label={owned ? `Select ${car.name}` : `Unlock ${car.name} for $${car.price}`}
                aria-pressed={active}
                title={owned ? car.name : `${car.name} ($${car.price})`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (owned) {
                    onSelectCar(car.id);
                  } else {
                    onOpenGarage('cars');
                  }
                }}
                className={`relative flex items-center justify-center w-6 h-6 rounded-full transition-transform cursor-pointer ${
                  active
                    ? 'scale-115 ring-2 ring-white ring-offset-2 ring-offset-[#0B0D14]'
                    : owned
                    ? 'opacity-80 hover:opacity-100'
                    : 'opacity-65 hover:opacity-100'
                }`}
                style={{ backgroundColor: swatchColor }}
              >
                {!owned && (
                  <Lock className="w-3 h-3 text-[#0B0D14] drop-shadow-[0_1px_1px_rgba(255,255,255,0.65)]" />
                )}
              </button>
            );
          })}
          <span className="ml-1 text-[11px] font-semibold text-slate-200 hidden sm:inline">
            {activeCar.name} · {activeSkin.name}
          </span>
        </div>

        {/* Incoming Challenge Notice (only shown when racing a rival link) */}
        {challenge && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="mt-2.5 flex items-center gap-2.5 px-3.5 py-1.5 rounded-lg bg-[#0B0D14]/70 backdrop-blur-[3px] border border-[#FFB347]/45 text-xs"
          >
            <span className="font-semibold text-[#FFB347] tabular-nums">
              {challenge.targetDistance
                ? `Target ${challenge.targetDistance.toLocaleString()}m`
                : challenge.targetScore
                ? `Target $${challenge.targetScore.toLocaleString()}`
                : 'Rival Challenge Active'}
            </span>
            <button
              type="button"
              onClick={onClearChallenge}
              className="text-slate-300 hover:text-white underline cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Bottom Floating Glowing Arcade Start & Control Text */}
      <div className="relative z-10 pointer-events-none flex flex-col items-center gap-2 text-center">
        <div className="px-6 py-3 rounded-2xl bg-gradient-to-t from-[#0B0D14]/70 via-[#0B0D14]/45 to-transparent flex flex-col items-center gap-2 animate-gaming-prompt">
          <div className="flex items-center justify-center gap-2.5 sm:gap-3">
            <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 text-[#2DD4BF] animate-swipe-glide shrink-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]" />
            <span className="font-display italic font-extrabold text-2xl sm:text-4xl tracking-wider uppercase bg-gradient-to-r from-[#FFF7ED] via-[#FFB347] to-[#FF5E7E] bg-clip-text text-transparent drop-shadow-[0_3px_12px_rgba(0,0,0,0.95)]">
              {isTouchDevice ? 'TAP OR SWIPE TO RACE' : 'CLICK, SWIPE OR PRESS ANY KEY'}
            </span>
            <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 text-[#FF5E7E] animate-swipe-glide shrink-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]" />
          </div>

          {isTouchDevice ? (
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-display italic font-bold text-sm sm:text-base tracking-wide uppercase [text-shadow:0_2px_8px_rgba(0,0,0,0.95)]">
              <span className="inline-flex items-center gap-1 text-[#2DD4BF]">
                <MoveHorizontal className="w-4 h-4" />
                <span>Left / Right Steer</span>
              </span>
              <span className="text-white/40" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#FF5E7E]">
                <Zap className="w-4 h-4 fill-current" />
                <span>Boost</span>
              </span>
              <span className="text-white/40" aria-hidden="true">·</span>
              <span className="text-[#FFB347]">Drift</span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 font-display italic font-bold text-sm sm:text-base tracking-wide uppercase [text-shadow:0_2px_8px_rgba(0,0,0,0.95)]">
              <span className="inline-flex items-center gap-1">
                <kbd className="not-italic px-1.5 py-0.5 rounded bg-[#0B0D14]/75 border border-white/30 font-mono-num text-[11px] text-white">◀</kbd>
                <kbd className="not-italic px-1.5 py-0.5 rounded bg-[#0B0D14]/75 border border-white/30 font-mono-num text-[11px] text-white">▶</kbd>
                <span className="text-slate-300 text-xs">/</span>
                <kbd className="not-italic px-1.5 py-0.5 rounded bg-[#0B0D14]/75 border border-white/30 font-mono-num text-[11px] text-white">A</kbd>
                <kbd className="not-italic px-1.5 py-0.5 rounded bg-[#0B0D14]/75 border border-white/30 font-mono-num text-[11px] text-white">D</kbd>
                <span className="text-[#2DD4BF] ml-0.5">Steer</span>
              </span>
              <span className="text-white/40" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <kbd className="not-italic px-1.5 py-0.5 rounded bg-[#0B0D14]/75 border border-white/30 font-mono-num text-[11px] text-white">▲</kbd>
                <span className="text-[#FFB347]">Boost</span>
              </span>
              <span className="text-white/40" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <kbd className="not-italic px-1.5 py-0.5 rounded bg-[#0B0D14]/75 border border-white/30 font-mono-num text-[11px] text-white">Space</kbd>
                <span className="text-[#FDE047]">Drift</span>
              </span>
              <span className="text-white/40" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <kbd className="not-italic px-1.5 py-0.5 rounded bg-[#0B0D14]/75 border border-white/30 font-mono-num text-[11px] text-white">Shift</kbd>
                <span className="text-[#FF5E7E]">Nitro</span>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
