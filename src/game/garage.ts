import { CAR_LIST, CARS, getCarSkinSpec, isValidCarId, isValidSkinId } from './cars';
import { getGameItem, setGameItem } from './crazygames';
import { CarId, SkinId } from './types';

const WALLET_STORAGE_KEY = 'scr_wallet_money_v1';
const OWNED_CARS_STORAGE_KEY = 'scr_owned_cars_v1';
const OWNED_SKINS_BY_CAR_KEY = 'scr_owned_skins_by_car_v2';
const SELECTED_CAR_STORAGE_KEY = 'leonida_selected_car_v1';
const SELECTED_SKIN_BY_CAR_KEY = 'scr_selected_skin_by_car_v2';
const LEGACY_OWNED_SKINS_KEY = 'scr_owned_skins_v1';
const LEGACY_SELECTED_SKIN_KEY = 'scr_selected_skin_v1';

export interface GarageState {
  walletMoney: number;
  ownedCars: CarId[];
  ownedSkinsByCar: Record<CarId, SkinId[]>;
  selectedCar: CarId;
  selectedSkinByCar: Record<CarId, SkinId>;
  // Active car convenience mirrors
  ownedSkins: SkinId[];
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

function parseJsonRecord(raw: string | null): Record<string, unknown> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function defaultOwnedSkinsByCar(): Record<CarId, SkinId[]> {
  return {
    cheetah: ['factory'],
    banshee: ['factory'],
    comet: ['factory'],
    viper: ['factory'],
    apex: ['factory'],
  };
}

function defaultSelectedSkinByCar(): Record<CarId, SkinId> {
  return {
    cheetah: 'factory',
    banshee: 'factory',
    comet: 'factory',
    viper: 'factory',
    apex: 'factory',
  };
}

function withActiveCarSkinMirrors(
  base: Omit<GarageState, 'ownedSkins' | 'selectedSkin'>
): GarageState {
  const ownedSkins = base.ownedSkinsByCar[base.selectedCar] ?? ['factory'];
  const rawSel = base.selectedSkinByCar[base.selectedCar] ?? 'factory';
  const selectedSkin = ownedSkins.includes(rawSel) ? rawSel : 'factory';
  return {
    ...base,
    ownedSkins,
    selectedSkin,
  };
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

  const ownedSkinsByCar = defaultOwnedSkinsByCar();
  const rawOwnedByCar = getGameItem(OWNED_SKINS_BY_CAR_KEY);
  if (rawOwnedByCar) {
    const parsed = parseJsonRecord(rawOwnedByCar);
    for (const car of CAR_LIST) {
      const arr = Array.isArray(parsed[car.id]) ? (parsed[car.id] as unknown[]) : [];
      const set = new Set<SkinId>(['factory']);
      for (const item of arr) {
        if (typeof item === 'string' && isValidSkinId(item)) {
          set.add(item);
        }
      }
      ownedSkinsByCar[car.id] = Array.from(set);
    }
  } else {
    // Migrate legacy starter-car skins to cheetah only so other cars require buying their own skins
    const legacySkins = parseJsonArray(getGameItem(LEGACY_OWNED_SKINS_KEY));
    if (legacySkins.length > 0) {
      const set = new Set<SkinId>(['factory']);
      for (const s of legacySkins) {
        if (isValidSkinId(s)) set.add(s);
      }
      ownedSkinsByCar.cheetah = Array.from(set);
    }
  }

  const selectedSkinByCar = defaultSelectedSkinByCar();
  const rawSelectedByCar = getGameItem(SELECTED_SKIN_BY_CAR_KEY);
  if (rawSelectedByCar) {
    const parsed = parseJsonRecord(rawSelectedByCar);
    for (const car of CAR_LIST) {
      const candidate = parsed[car.id];
      if (
        typeof candidate === 'string' &&
        isValidSkinId(candidate) &&
        ownedSkinsByCar[car.id].includes(candidate)
      ) {
        selectedSkinByCar[car.id] = candidate;
      }
    }
  } else {
    const legacySelected = getGameItem(LEGACY_SELECTED_SKIN_KEY);
    if (
      legacySelected &&
      isValidSkinId(legacySelected) &&
      ownedSkinsByCar.cheetah.includes(legacySelected)
    ) {
      selectedSkinByCar.cheetah = legacySelected;
    }
  }

  const rawCar = getGameItem(SELECTED_CAR_STORAGE_KEY) ?? 'cheetah';
  const selectedCar: CarId =
    isValidCarId(rawCar) && ownedCarsSet.has(rawCar) ? rawCar : 'cheetah';

  return withActiveCarSkinMirrors({
    walletMoney,
    ownedCars,
    ownedSkinsByCar,
    selectedCar,
    selectedSkinByCar,
  });
}

function persistGarageState(
  state: Omit<GarageState, 'ownedSkins' | 'selectedSkin'>
): GarageState {
  const full = withActiveCarSkinMirrors(state);
  setGameItem(WALLET_STORAGE_KEY, String(Math.max(0, Math.round(full.walletMoney))));
  setGameItem(OWNED_CARS_STORAGE_KEY, JSON.stringify(full.ownedCars));
  setGameItem(OWNED_SKINS_BY_CAR_KEY, JSON.stringify(full.ownedSkinsByCar));
  setGameItem(SELECTED_CAR_STORAGE_KEY, full.selectedCar);
  setGameItem(SELECTED_SKIN_BY_CAR_KEY, JSON.stringify(full.selectedSkinByCar));
  return full;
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

export function selectOwnedSkin(skinId: SkinId, targetCarId?: CarId): GarageState {
  const current = loadGarageState();
  const carId = targetCarId ?? current.selectedCar;
  const carOwnedSkins = current.ownedSkinsByCar[carId] ?? ['factory'];
  if (!carOwnedSkins.includes(skinId)) return current;
  return persistGarageState({
    ...current,
    selectedCar: current.ownedCars.includes(carId) ? carId : current.selectedCar,
    selectedSkinByCar: {
      ...current.selectedSkinByCar,
      [carId]: skinId,
    },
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

export function buySkin(
  skinId: SkinId,
  targetCarId?: CarId
): { ok: boolean; state: GarageState; error?: string } {
  const current = loadGarageState();
  const carId = targetCarId ?? current.selectedCar;
  if (!current.ownedCars.includes(carId)) {
    return { ok: false, state: current, error: `Buy ${CARS[carId].name} first!` };
  }

  const carOwnedSkins = current.ownedSkinsByCar[carId] ?? ['factory'];
  if (carOwnedSkins.includes(skinId)) {
    const next = persistGarageState({
      ...current,
      selectedCar: carId,
      selectedSkinByCar: {
        ...current.selectedSkinByCar,
        [carId]: skinId,
      },
    });
    return { ok: true, state: next };
  }

  const skin = getCarSkinSpec(carId, skinId);
  if (!skin) {
    return { ok: false, state: current, error: 'Color not found.' };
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
    selectedCar: carId,
    ownedSkinsByCar: {
      ...current.ownedSkinsByCar,
      [carId]: [...carOwnedSkins, skinId],
    },
    selectedSkinByCar: {
      ...current.selectedSkinByCar,
      [carId]: skinId,
    },
  });
  return { ok: true, state: next };
}

export function unlockSkinByAd(skinId: SkinId, targetCarId?: CarId): GarageState {
  const current = loadGarageState();
  const carId = targetCarId ?? current.selectedCar;
  if (!current.ownedCars.includes(carId)) return current;
  const carOwnedSkins = current.ownedSkinsByCar[carId] ?? ['factory'];
  const nextOwned = carOwnedSkins.includes(skinId)
    ? carOwnedSkins
    : [...carOwnedSkins, skinId];
  return persistGarageState({
    ...current,
    selectedCar: carId,
    ownedSkinsByCar: {
      ...current.ownedSkinsByCar,
      [carId]: nextOwned,
    },
    selectedSkinByCar: {
      ...current.selectedSkinByCar,
      [carId]: skinId,
    },
  });
}
