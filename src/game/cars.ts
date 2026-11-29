import { CarId, CarSkinSpec, CarSpec, SkinId, StripeStyle } from './types';

export const CARS: Record<CarId, CarSpec> = {
  cheetah: {
    id: 'cheetah',
    name: 'Coral GT',
    tagline: 'Balanced street racer',
    price: 0,
    bodyColor: '#FF5A36',
    accentColor: '#FFB347',
    stripeColor: '#FFF7ED',
    topSpeed: 980,
    displayTopMph: 186,
    accel: 680,
    handling: 1.05,
    maxHealth: 100,
    nitroCapacity: 100,
    driftGrip: 0.92,
  },
  banshee: {
    id: 'banshee',
    name: 'Teal Turbo',
    tagline: 'High-speed highway interceptor',
    price: 6000,
    bodyColor: '#0D9488',
    accentColor: '#5EEAD4',
    stripeColor: '#F8FAFC',
    topSpeed: 1080,
    displayTopMph: 208,
    accel: 740,
    handling: 0.98,
    maxHealth: 95,
    nitroCapacity: 120,
    driftGrip: 0.87,
  },
  comet: {
    id: 'comet',
    name: 'Gold Muscle',
    tagline: 'Armored heavy cruiser',
    price: 15000,
    bodyColor: '#F59E0B',
    accentColor: '#FDE68A',
    stripeColor: '#1E293B',
    topSpeed: 960,
    displayTopMph: 182,
    accel: 720,
    handling: 1.02,
    maxHealth: 135,
    nitroCapacity: 100,
    driftGrip: 0.96,
  },
  viper: {
    id: 'viper',
    name: 'Crimson Viper',
    tagline: 'Razor-sharp drift specialist',
    price: 32000,
    bodyColor: '#E11D48',
    accentColor: '#FDA4AF',
    stripeColor: '#FFF1F2',
    topSpeed: 1120,
    displayTopMph: 215,
    accel: 780,
    handling: 1.14,
    maxHealth: 110,
    nitroCapacity: 130,
    driftGrip: 0.98,
  },
  apex: {
    id: 'apex',
    name: 'Phantom Apex',
    tagline: 'Pro hypercar legend',
    price: 60000,
    bodyColor: '#6366F1',
    accentColor: '#38BDF8',
    stripeColor: '#F8FAFC',
    topSpeed: 1170,
    displayTopMph: 228,
    accel: 820,
    handling: 1.12,
    maxHealth: 130,
    nitroCapacity: 140,
    driftGrip: 0.97,
  },
};

export const CAR_LIST: CarSpec[] = [
  CARS.cheetah,
  CARS.banshee,
  CARS.comet,
  CARS.viper,
  CARS.apex,
];

export const CAR_SKINS: Record<SkinId, CarSkinSpec> = {
  factory: {
    id: 'factory',
    name: 'Stock Paint',
    price: 0,
    bodyColor: '#FF5A36',
    stripeColor: '#FFF7ED',
    accentColor: '#FFB347',
    stripeStyle: 'single',
    underglow: null,
  },
  sunset_flame: {
    id: 'sunset_flame',
    name: 'Sunset Blaze',
    price: 2500,
    bodyColor: '#F97316',
    stripeColor: '#FEF08A',
    accentColor: '#FF5E7E',
    stripeStyle: 'twin',
    underglow: '#FB923C',
  },
  cyber_mint: {
    id: 'cyber_mint',
    name: 'Cyber Mint',
    price: 5000,
    bodyColor: '#0F172A',
    stripeColor: '#2DD4BF',
    accentColor: '#38BDF8',
    stripeStyle: 'twin',
    underglow: '#2DD4BF',
  },
  midnight_stealth: {
    id: 'midnight_stealth',
    name: 'Stealth Carbon',
    price: 9000,
    bodyColor: '#18181B',
    stripeColor: '#EF4444',
    accentColor: '#71717A',
    stripeStyle: 'side',
    underglow: '#EF4444',
  },
  gold_rush: {
    id: 'gold_rush',
    name: '24K Gold',
    price: 16000,
    bodyColor: '#F59E0B',
    stripeColor: '#111827',
    accentColor: '#FEF08A',
    stripeStyle: 'single',
    underglow: '#FACC15',
  },
  arctic_chrome: {
    id: 'arctic_chrome',
    name: 'Arctic Ice',
    price: 25000,
    bodyColor: '#F1F5F9',
    stripeColor: '#0284C7',
    accentColor: '#7DD3FC',
    stripeStyle: 'twin',
    underglow: '#38BDF8',
  },
  toxic_lime: {
    id: 'toxic_lime',
    name: 'Volt Viper',
    price: 38000,
    bodyColor: '#1E293B',
    stripeColor: '#A3E635',
    accentColor: '#4ADE80',
    stripeStyle: 'side',
    underglow: '#A3E635',
  },
  royal_violet: {
    id: 'royal_violet',
    name: 'Royal Amethyst',
    price: 50000,
    bodyColor: '#6D28D9',
    stripeColor: '#FBBF24',
    accentColor: '#C4B5FD',
    stripeStyle: 'twin',
    underglow: '#A78BFA',
  },
};

export const SKIN_LIST: CarSkinSpec[] = [
  CAR_SKINS.factory,
  CAR_SKINS.sunset_flame,
  CAR_SKINS.cyber_mint,
  CAR_SKINS.midnight_stealth,
  CAR_SKINS.gold_rush,
  CAR_SKINS.arctic_chrome,
  CAR_SKINS.toxic_lime,
  CAR_SKINS.royal_violet,
];

export interface ResolvedCarAppearance {
  bodyColor: string;
  stripeColor: string;
  accentColor: string;
  stripeStyle: StripeStyle;
  underglow: string | null;
}

export function resolveCarAppearance(carId: CarId, skinId: SkinId = 'factory'): ResolvedCarAppearance {
  const car = CARS[carId] ?? CARS.cheetah;
  const skin = CAR_SKINS[skinId];
  if (!skin || skin.id === 'factory') {
    return {
      bodyColor: car.bodyColor,
      stripeColor: car.stripeColor,
      accentColor: car.accentColor,
      stripeStyle: 'single',
      underglow: null,
    };
  }
  return {
    bodyColor: skin.bodyColor,
    stripeColor: skin.stripeColor,
    accentColor: skin.accentColor,
    stripeStyle: skin.stripeStyle,
    underglow: skin.underglow,
  };
}

export function isValidCarId(value: string): value is CarId {
  return value === 'cheetah' || value === 'banshee' || value === 'comet' || value === 'viper' || value === 'apex';
}

export function isValidSkinId(value: string): value is SkinId {
  return value in CAR_SKINS;
}

export const DISTRICTS = [
  {
    name: 'Sunset Beach Strip',
    startMeters: 0,
    endMeters: 1500,
  },
  {
    name: 'Keys Causeway',
    startMeters: 1500,
    endMeters: 3000,
  },
  {
    name: 'Neon Bay Expressway',
    startMeters: 3000,
    endMeters: 4500,
  },
] as const;
