// Hardware hints are optional. Frame timing corrects the initial estimate.
export function initialQuality() {
  const memory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory;
  if ((memory && memory <= 4) || navigator.hardwareConcurrency <= 4) return 0;
  return matchMedia("(pointer: coarse)").matches || innerWidth < 1000 ? 1 : 2;
}

export const profiles = [
  { name: "low", ratio: 0.8, pixels: 480000 },
  { name: "medium", ratio: 1.15, pixels: 1050000 },
  { name: "high", ratio: 1.6, pixels: 2200000 },
];

export function adaptiveQuality(initial: number) {
  let level = initial;
  let slow = 0;
  let fast = 0;
  return (dt: number) => {
    slow = dt > 0.027 ? slow + 1 : Math.max(0, slow - 1);
    fast = dt < 0.019 ? fast + 1 : Math.max(0, fast - 6);
    // A quick downgrade and a longer recovery window avoid rapid oscillation.
    if (slow >= 14 && level > 0) {
      level--;
    } else if (fast >= 240 && level < profiles.length - 1) {
      level++;
    } else return level;
    slow = fast = 0;
    return level;
  };
}
