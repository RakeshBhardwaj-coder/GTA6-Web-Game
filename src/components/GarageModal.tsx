import React, { useEffect, useRef, useState } from 'react';
import {
  Car,
  Check,
  Coins,
  Film,
  Lock,
  Palette,
  Sparkles,
  X,
} from 'lucide-react';
import { CARS, CAR_LIST, getSkinsForCar } from '../game/cars';
import { requestRewardedAd } from '../game/crazygames';
import { GarageState } from '../game/garage';
import { CarId, SkinId } from '../game/types';
import { CarIllustration } from './CarIllustration';

interface GarageModalProps {
  garage: GarageState;
  initialTab: 'cars' | 'skins';
  onClose: () => void;
  onSelectCar: (id: CarId) => void;
  onBuyCar: (id: CarId) => { ok: boolean; error?: string };
  onSelectSkin: (id: SkinId, carId?: CarId) => void;
  onBuySkin: (id: SkinId, carId?: CarId) => { ok: boolean; error?: string };
  onUnlockSkinByAd: (id: SkinId, carId?: CarId) => void;
  adRewardAmount?: number;
  onWatchAdBonusCoins: (amount: number) => void;
}

export const GarageModal: React.FC<GarageModalProps> = ({
  garage,
  initialTab,
  onClose,
  onSelectCar,
  onBuyCar,
  onSelectSkin,
  onBuySkin,
  onUnlockSkinByAd,
  adRewardAmount = 50,
  onWatchAdBonusCoins,
}) => {
  const [tab, setTab] = useState<'cars' | 'skins'>(initialTab);
  const [skinCarId, setSkinCarId] = useState<CarId>(garage.selectedCar);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null);
  const [adBusyTarget, setAdBusyTarget] = useState<string | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setSkinCarId(garage.selectedCar);
  }, [garage.selectedCar]);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const showFeedback = (kind: 'error' | 'ok', text: string) => {
    setFeedback({ kind, text });
  };

  const handleBuyCar = (id: CarId) => {
    const res = onBuyCar(id);
    if (!res.ok && res.error) {
      showFeedback('error', res.error);
    } else {
      setSkinCarId(id);
      showFeedback('ok', `${CARS[id].name} unlocked & equipped!`);
    }
  };

  const handleBuySkin = (id: SkinId, name: string, targetCar: CarId) => {
    const res = onBuySkin(id, targetCar);
    if (!res.ok && res.error) {
      showFeedback('error', res.error);
    } else {
      showFeedback('ok', `${name} equipped for ${CARS[targetCar].name}!`);
    }
  };

  const handleWatchAdForSkin = (id: SkinId, name: string, targetCar: CarId) => {
    if (adBusyTarget) return;
    if (!garage.ownedCars.includes(targetCar)) {
      showFeedback('error', `Buy ${CARS[targetCar].name} first to unlock its colors!`);
      return;
    }
    setAdBusyTarget(`${targetCar}:${id}`);
    setFeedback(null);
    void requestRewardedAd(
      () => {
        onUnlockSkinByAd(id, targetCar);
        if (mountedRef.current) {
          setAdBusyTarget(null);
          showFeedback('ok', `${name} unlocked via Ad for ${CARS[targetCar].name}!`);
        }
      },
      () => {
        if (mountedRef.current) {
          setAdBusyTarget(null);
          showFeedback('error', 'Ad not completed — try again.');
        }
      }
    );
  };

  const handleWatchAdCoins = () => {
    if (adBusyTarget) return;
    setAdBusyTarget('coins');
    setFeedback(null);
    void requestRewardedAd(
      () => {
        onWatchAdBonusCoins(adRewardAmount);
        if (mountedRef.current) {
          setAdBusyTarget(null);
          showFeedback('ok', `+$${adRewardAmount} added to your Collection!`);
        }
      },
      () => {
        if (mountedRef.current) {
          setAdBusyTarget(null);
          showFeedback('error', 'Ad not completed — try again.');
        }
      }
    );
  };

  const activeCar = CARS[skinCarId] ?? CARS[garage.selectedCar] ?? CARS.cheetah;
  const activeCarSkins = getSkinsForCar(activeCar.id);
  const activeCarOwnedSkins = garage.ownedSkinsByCar[activeCar.id] ?? ['factory'];
  const activeCarSelectedSkin = garage.selectedSkinByCar[activeCar.id] ?? 'factory';
  const activeCarOwned = garage.ownedCars.includes(activeCar.id);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center bg-[#0B0D14]/90 p-3 sm:p-4 overflow-y-auto touch-pan-y text-center"
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#131826] border border-white/12 p-4 sm:p-5 shadow-2xl my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="relative flex items-center justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2 text-left min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#FFB347]/15 border border-[#FFB347]/35 flex items-center justify-center text-[#FFB347] shrink-0">
              <Car className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white leading-none truncate">
                Garage &amp; Skins
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-400 truncate">
                Buy cars &amp; skins or watch an ad to unlock skins
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close garage"
            className="flex items-center justify-center w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Collection Wallet + Free Coins Ad Row */}
        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-[#0B0D14]/80 border border-[#34D399]/30 px-3 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <Coins className="w-4 h-4 text-[#34D399] shrink-0" />
            <div className="text-left min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Collection Bank
              </div>
              <div className="font-display font-extrabold text-xl leading-none text-[#34D399] tabular-nums">
                ${garage.walletMoney.toLocaleString()}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={adBusyTarget !== null}
            onClick={handleWatchAdCoins}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FBBF24] hover:bg-[#FDE047] disabled:opacity-60 text-[#0B0D14] font-display font-extrabold text-xs sm:text-sm transition-colors cursor-pointer shrink-0"
          >
            <Film className="w-3.5 h-3.5 shrink-0" />
            <span>{adBusyTarget === 'coins' ? 'Loading...' : `Watch Ad +$${adRewardAmount}`}</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('cars');
              setFeedback(null);
            }}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl font-display font-bold text-sm transition-colors cursor-pointer border ${
              tab === 'cars'
                ? 'bg-[#FF5E7E]/20 border-[#FF5E7E]/65 text-white'
                : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            <Car className="w-4 h-4 shrink-0 text-[#FF5E7E]" />
            <span>
              Cars ({garage.ownedCars.length}/{CAR_LIST.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('skins');
              setSkinCarId(garage.selectedCar);
              setFeedback(null);
            }}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl font-display font-bold text-sm transition-colors cursor-pointer border ${
              tab === 'skins'
                ? 'bg-[#2DD4BF]/20 border-[#2DD4BF]/65 text-white'
                : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            <Palette className="w-4 h-4 shrink-0 text-[#2DD4BF]" />
            <span>
              Skins ({activeCarOwnedSkins.length}/{activeCarSkins.length})
            </span>
          </button>
        </div>

        {/* Inline Feedback */}
        {feedback && (
          <div
            className={`mt-2.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              feedback.kind === 'error'
                ? 'bg-[#EF4444]/15 border-[#EF4444]/40 text-[#FCA5A5]'
                : 'bg-[#10B981]/15 border-[#10B981]/40 text-[#34D399]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Per-Car Selector inside Skins Tab */}
        {tab === 'skins' && (
          <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1">
            {CAR_LIST.map((car) => {
              const carOwned = garage.ownedCars.includes(car.id);
              const isViewing = activeCar.id === car.id;
              const carSkinCount = (garage.ownedSkinsByCar[car.id] ?? ['factory']).length;
              const carTotalSkins = getSkinsForCar(car.id).length;
              return (
                <button
                  key={car.id}
                  type="button"
                  onClick={() => {
                    setSkinCarId(car.id);
                    if (carOwned) {
                      onSelectCar(car.id);
                    }
                    setFeedback(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors shrink-0 cursor-pointer ${
                    isViewing
                      ? 'bg-[#2DD4BF]/18 border-[#2DD4BF]/65 text-white'
                      : 'bg-[#0B0D14]/65 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-white/30 shrink-0"
                    style={{ backgroundColor: car.bodyColor }}
                  />
                  <span>{car.name}</span>
                  {carOwned ? (
                    <span className="text-[10px] font-mono-num text-[#2DD4BF]">
                      {carSkinCount}/{carTotalSkins}
                    </span>
                  ) : (
                    <Lock className="w-3 h-3 text-[#FFB347] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Scrollable List */}
        <div className="mt-3 flex-1 overflow-y-auto touch-pan-y overscroll-contain space-y-2.5 min-h-[220px] pr-0.5">
          {tab === 'cars'
            ? CAR_LIST.map((car) => {
                const owned = garage.ownedCars.includes(car.id);
                const selected = garage.selectedCar === car.id;
                const affordable = garage.walletMoney >= car.price;
                const carSkinId = garage.selectedSkinByCar[car.id] ?? 'factory';
                const carOwnedSkinCount = (garage.ownedSkinsByCar[car.id] ?? ['factory']).length;
                const carTotalSkinCount = getSkinsForCar(car.id).length;
                return (
                  <div
                    key={car.id}
                    className={`flex items-center justify-between gap-3 rounded-xl p-3 border text-left transition-colors ${
                      selected
                        ? 'bg-[#FF5E7E]/12 border-[#FF5E7E]/60'
                        : 'bg-[#0B0D14]/65 border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-12 h-16 rounded-lg bg-[#131826] border border-white/10 flex items-center justify-center shrink-0">
                        <CarIllustration
                          car={car}
                          skinId={carSkinId}
                          className="w-8 h-14"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-display font-extrabold text-base sm:text-lg text-white truncate">
                            {car.name}
                          </span>
                          {!owned && <Lock className="w-3.5 h-3.5 text-[#FFB347] shrink-0" />}
                        </div>
                        <p className="text-[11px] text-slate-400 truncate">{car.tagline}</p>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10px] font-mono-num text-slate-300">
                          <span className="text-[#38BDF8]">{car.displayTopMph} mph</span>
                          <span>HP {car.maxHealth}</span>
                          <span>Nitro {car.nitroCapacity}</span>
                          <span className="text-[#2DD4BF]">
                            Colors {carOwnedSkinCount}/{carTotalSkinCount}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {selected ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#10B981]/20 border border-[#10B981]/45 text-[#34D399] text-xs font-bold">
                          <Check className="w-3.5 h-3.5" />
                          Equipped
                        </span>
                      ) : owned ? (
                        <button
                          type="button"
                          onClick={() => onSelectCar(car.id)}
                          className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          Select
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleBuyCar(car.id)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-display font-extrabold text-xs sm:text-sm transition-colors cursor-pointer ${
                            affordable
                              ? 'bg-[#34D399] hover:bg-[#6EE7B7] text-[#0B0D14]'
                              : 'bg-white/10 hover:bg-white/15 text-[#FFB347] border border-[#FFB347]/35'
                          }`}
                        >
                          <Coins className="w-3.5 h-3.5 shrink-0" />
                          <span>${car.price.toLocaleString()}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            : activeCarSkins.map((skin) => {
                const owned = activeCarOwned && activeCarOwnedSkins.includes(skin.id);
                const selected = activeCarOwned && activeCarSelectedSkin === skin.id;
                const affordable = garage.walletMoney >= skin.price;
                const isBusy = adBusyTarget === `${activeCar.id}:${skin.id}`;
                const stripeLabel =
                  skin.stripeStyle === 'twin'
                    ? 'Twin Stripes'
                    : skin.stripeStyle === 'side'
                    ? 'Side Trim'
                    : 'Center Stripe';

                return (
                  <div
                    key={`${activeCar.id}-${skin.id}`}
                    className={`flex items-center justify-between gap-2.5 rounded-xl p-3 border text-left transition-colors ${
                      selected
                        ? 'bg-[#2DD4BF]/12 border-[#2DD4BF]/60'
                        : 'bg-[#0B0D14]/65 border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-12 h-16 rounded-lg bg-[#131826] border border-white/10 flex items-center justify-center shrink-0">
                        <CarIllustration
                          car={activeCar}
                          skinId={skin.id}
                          className="w-8 h-14"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-display font-extrabold text-base text-white truncate">
                            {skin.name}
                          </span>
                          {skin.underglow && (
                            <Sparkles
                              className="w-3.5 h-3.5 shrink-0"
                              style={{ color: skin.underglow }}
                            />
                          )}
                        </div>

                        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                          <span
                            className="inline-block w-2.5 h-2.5 rounded-full border border-white/25 shrink-0"
                            style={{
                              backgroundColor:
                                skin.id === 'factory' ? activeCar.bodyColor : skin.bodyColor,
                            }}
                          />
                          <span className="truncate">{stripeLabel}</span>
                          {skin.underglow && (
                            <span className="text-[#2DD4BF] font-semibold">· Glow</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 flex flex-col sm:flex-row items-end sm:items-center gap-1.5">
                      {!activeCarOwned ? (
                        <button
                          type="button"
                          onClick={() => {
                            setTab('cars');
                            showFeedback('error', `Unlock ${activeCar.name} ($${activeCar.price.toLocaleString()}) first!`);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 border border-[#FFB347]/35 text-[#FFB347] text-xs font-bold cursor-pointer"
                        >
                          <Lock className="w-3 h-3 shrink-0" />
                          <span>${skin.price.toLocaleString()}</span>
                        </button>
                      ) : selected ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#10B981]/20 border border-[#10B981]/45 text-[#34D399] text-xs font-bold">
                          <Check className="w-3.5 h-3.5" />
                          Equipped
                        </span>
                      ) : owned ? (
                        <button
                          type="button"
                          onClick={() => onSelectSkin(skin.id, activeCar.id)}
                          className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          Equip
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleBuySkin(skin.id, skin.name, activeCar.id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-display font-extrabold text-xs transition-colors cursor-pointer ${
                              affordable
                                ? 'bg-[#34D399] hover:bg-[#6EE7B7] text-[#0B0D14]'
                                : 'bg-white/10 hover:bg-white/15 text-[#FFB347] border border-[#FFB347]/35'
                            }`}
                          >
                            <Coins className="w-3 h-3 shrink-0" />
                            <span>${skin.price.toLocaleString()}</span>
                          </button>
                          <button
                            type="button"
                            disabled={adBusyTarget !== null}
                            onClick={() => handleWatchAdForSkin(skin.id, skin.name, activeCar.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#38BDF8] hover:bg-[#7DD3FC] disabled:opacity-60 text-[#0B0D14] font-display font-extrabold text-xs transition-colors cursor-pointer"
                          >
                            <Film className="w-3 h-3 shrink-0" />
                            <span>{isBusy ? '...' : 'Ad Free'}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
        </div>

        {/* Footer */}
        <button
          type="button"
          onClick={onClose}
          className="mt-3.5 w-full py-2.5 rounded-xl bg-[#FF5E7E] hover:bg-[#FF7490] text-[#0B0D14] font-display font-extrabold text-base tracking-wide transition-colors cursor-pointer"
        >
          Done &amp; Race
        </button>
      </div>
    </div>
  );
};
