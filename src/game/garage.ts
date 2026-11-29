import { CARS, CAR_SKINS, isValidCarId, isValidSkinId } from './cars';
import { getGameItem, setGameItem } from './crazygames';
import { CarId, SkinId } from './types';

const WALLET_STORAGE_KEY = 'scr_wallet_money_v1';
const OWNED_CARS_STORAGE_KEY = 'scr_owned_cars_v1';
const OWNED_SKINS_STORAGE_KEY = 'scr_owned_skins_v1';
const SELECTED_CAR_STORAGE_KEY = 'leonida_selected_car_v1';
const SELECTED_SKIN_STORAGE_KEY = 'scr_selected_skin_v1';

export interface GarageState {
  walletMoney: number;
  ownedCars: CarId[];
  ownedSkins: SkinId[];
  selectedCar: CarId;
  selectedSkin: SkinId;
}

function parseJsonArray(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function loadGarageState(): GarageState {
  let walletMoney = 0;
  try {
    const rawWallet = getGameItem(WALLET_STORAGE_KEY);
    const parsed = rawWallet ? parseInt(rawWallet, 10) : 0;
    walletMoney = Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    walletMoney = 0;
  }

  const ownedCarsSet = new Set<CarId>(['cheetah']);
  for (const id of parseJsonArray(getGameItem(OWNED_CARS_STORAGE_KEY))) {
    if (isValidCarId(id)) {
      ownedCarsSet.add(id);
    }
  }
  const ownedCars = Array.from(ownedCarsSet);

  const ownedSkinsSet = new Set<SkinId>(['factory']);
  for (const id of parseJsonArray(getGameItem(OWNED_SKINS_STORAGE_KEY))) {
    if (isValidSkinId(id)) {
      ownedSkinsSet.add(id);
    }
  }
  const ownedSkins = Array.from(ownedSkinsSet);

  const rawCar = getGameItem(SELECTED_CAR_STORAGE_KEY) ?? 'cheetah';
  const selectedCar: CarId =
    isValidCarId(rawCar) && ownedCarsSet.has(rawCar) ? rawCar : 'cheetah';

  const rawSkin = getGameItem(SELECTED_SKIN_STORAGE_KEY) ?? 'factory';
  const selectedSkin: SkinId =
    isValidSkinId(rawSkin) && ownedSkinsSet.has(rawSkin) ? rawSkin : 'factory';

  return {
    walletMoney,
    ownedCars,
    ownedSkins,
    selectedCar,
    selectedSkin,
  };
}

function persistGarageState(state: GarageState): GarageState {
  setGameItem(WALLET_STORAGE_KEY, String(Math.max(0, Math.round(state.walletMoney))));
  setGameItem(OWNED_CARS_STORAGE_KEY, JSON.stringify(state.ownedCars));
  setGameItem(OWNED_SKINS_STORAGE_KEY, JSON.stringify(state.ownedSkins));
  setGameItem(SELECTED_CAR_STORAGE_KEY, state.selectedCar);
  setGameItem(SELECTED_SKIN_STORAGE_KEY, state.selectedSkin);
  return state;
}

export function addWalletMoney(amount: number): GarageState {
  const safeAdd = Math.max(0, Math.round(amount));
  const current = loadGarageState();
  if (safeAdd <= 0) return current;
  return persistGarageState({
    ...current,
    walletMoney: current.walletMoney + safeAdd,
  });
}

export function selectOwnedCar(carId: CarId): GarageState {
  const current = loadGarageState();
  if (!current.ownedCars.includes(carId)) return current;
  return persistGarageState({
    ...current,
    selectedCar: carId,
  });
}

export function selectOwnedSkin(skinId: SkinId): GarageState {
  const current = loadGarageState();
  if (!current.ownedSkins.includes(skinId)) return current;
  return persistGarageState({
    ...current,
    selectedSkin: skinId,
  });
}

export function buyCar(carId: CarId): { ok: boolean; state: GarageState; error?: string } {
  const current = loadGarageState();
  if (current.ownedCars.includes(carId)) {
    const next = persistGarageState({ ...current, selectedCar: carId });
    return { ok: true, state: next };
  }
  const spec = CARS[carId];
  if (!spec) {
    return { ok: false, state: current, error: 'Car not found.' };
  }
  if (current.walletMoney < spec.price) {
    return {
      ok: false,
      state: current,
      error: `Need $${(spec.price - current.walletMoney).toLocaleString()} more!`,
    };
  }
  const next = persistGarageState({
    ...current,
    walletMoney: current.walletMoney - spec.price,
    ownedCars: [...current.ownedCars, carId],
    selectedCar: carId,
  });
  return { ok: true, state: next };
}

export function buySkin(skinId: SkinId): { ok: boolean; state: GarageState; error?: string } {
  const current = loadGarageState();
  if (current.ownedSkins.includes(skinId)) {
    const next = persistGarageState({ ...current, selectedSkin: skinId });
    return { ok: true, state: next };
  }
  const skin = CAR_SKINS[skinId];
  if (!skin) {
    return { ok: false, state: current, error: 'Skin not found.' };
  }
  if (current.walletMoney < skin.price) {
    return {
      ok: false,
      state: current,
      error: `Need $${(skin.price - current.walletMoney).toLocaleString()} more!`,
    };
  }
  const next = persistGarageState({
    ...current,
    walletMoney: current.walletMoney - skin.price,
    ownedSkins: [...current.ownedSkins, skinId],
    selectedSkin: skinId,
  });
  return { ok: true, state: next };
}

export function unlockSkinByAd(skinId: SkinId): GarageState {
  const current = loadGarageState();
  const ownedSkins = current.ownedSkins.includes(skinId)
    ? current.ownedSkins
    : [...current.ownedSkins, skinId];
  return persistGarageState({
    ...current,
    ownedSkins,
    selectedSkin: skinId,
  });
}
