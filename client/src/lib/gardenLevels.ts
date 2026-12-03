/**
 * Garden progression. Nothing here is a game rule the app enforces: it only
 * turns "courses finished" into something you can watch grow.
 */

export const LEVELS = [
  { min: 0, name: "Semillero" },
  { min: 1, name: "Primer brote" },
  { min: 3, name: "Jardín en flor" },
  { min: 6, name: "Jardín encantado" },
  { min: 10, name: "Jardín legendario" },
] as const;

export type UnlockKey = "mariposas" | "cerca" | "estanque" | "faroles" | "arcoiris";

export const UNLOCKS: { at: number; key: UnlockKey; label: string }[] = [
  { at: 1, key: "mariposas", label: "las mariposas" },
  { at: 2, key: "cerca", label: "la cerca de madera" },
  { at: 3, key: "estanque", label: "el estanque" },
  { at: 6, key: "faroles", label: "los faroles" },
  { at: 10, key: "arcoiris", label: "el arcoíris" },
];

export function gardenLevel(flowers: number) {
  let index = 0;
  LEVELS.forEach((l, i) => {
    if (flowers >= l.min) index = i;
  });
  const current = LEVELS[index];
  const next = LEVELS[index + 1];
  const progress = next ? (flowers - current.min) / (next.min - current.min) : 1;
  return { number: index + 1, name: current.name, next, progress };
}

export function unlocked(flowers: number): Set<UnlockKey> {
  return new Set(UNLOCKS.filter(u => flowers >= u.at).map(u => u.key));
}

export function nextUnlock(flowers: number) {
  const u = UNLOCKS.find(x => flowers < x.at);
  return u ? { ...u, missing: u.at - flowers } : null;
}

export type Rarity = "comun" | "rara" | "legendaria";

/** Rarity follows the hours you actually put into the course. */
export function rarityFor(hours: number | null | undefined): Rarity {
  if ((hours ?? 0) >= 20) return "legendaria";
  if ((hours ?? 0) >= 6) return "rara";
  return "comun";
}

export const RARITY_LABEL: Record<Rarity, string> = {
  comun: "Común",
  rara: "Rara",
  legendaria: "Legendaria",
};

export type TimeOfDay = "amanecer" | "dia" | "atardecer" | "noche";

export function timeFromClock(date = new Date()): TimeOfDay {
  const h = date.getHours();
  if (h >= 5 && h < 8) return "amanecer";
  if (h >= 8 && h < 17) return "dia";
  if (h >= 17 && h < 19) return "atardecer";
  return "noche";
}
