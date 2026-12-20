// The Aurora archipelago: seeded island heightfield, airfields, towns and landmarks.
// World units are metres. Sea level is height 0; x runs east, z runs north.

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const ISLANDS = [
  { name: "Kestrel Cay", x: 0, z: 0, radius: 1500, peak: 210, hue: 0 },
  { name: "Ember Isle", x: 3400, z: 2600, radius: 1250, peak: 330, hue: 1 },
  { name: "Vela Shoal", x: -3600, z: 3300, radius: 1100, peak: 160, hue: 2 },
  { name: "Tern Rock", x: 1500, z: 6200, radius: 950, peak: 420, hue: 3 },
  { name: "Mira Lagoon", x: -2400, z: -3400, radius: 1300, peak: 190, hue: 4 },
  { name: "Sable Head", x: 4200, z: -2600, radius: 1050, peak: 280, hue: 5 },
];

export const AIRFIELDS = [
  { name: "Kestrel Strip", island: 0, x: 120, z: -420, heading: 0.12, length: 760, width: 46 },
  { name: "Ember Field", island: 1, x: 3150, z: 2150, heading: -0.55, length: 680, width: 42 },
  { name: "Vela Landing", island: 2, x: -3450, z: 2950, heading: 0.9, length: 620, width: 40 },
  { name: "Mira Strip", island: 4, x: -2250, z: -3750, heading: -0.2, length: 700, width: 44 },
];

export const LANDMARKS = [
  { kind: "lighthouse", name: "Tern Light", x: 1500, z: 6650 },
  { kind: "town", name: "Kestrel Town", x: -520, z: 260 },
  { kind: "town", name: "Ember Port", x: 3850, z: 3000 },
  { kind: "town", name: "Vela Village", x: -3950, z: 3650 },
  { kind: "windmill", name: "Mira Mill", x: -2850, z: -3050 },
  { kind: "town", name: "Sable Camp", x: 4550, z: -2250 },
];

const ridgeNoise = (x, z) =>
  Math.sin(x * 0.0016 + z * 0.0009) * 0.45 +
  Math.sin(x * -0.0007 + z * 0.0021 + 1.7) * 0.35 +
  Math.sin((x + z) * 0.0042) * 0.2;

function islandHeight(island, x, z) {
  const dx = x - island.x;
  const dz = z - island.z;
  const d = Math.hypot(dx, dz) / island.radius;
  if (d >= 1.35) return -30;
  const dome = Math.max(0, 1 - d * d);
  const ridges = 1 + ridgeNoise(x, z) * 0.55 * dome;
  return dome * dome * island.peak * ridges - 26 * Math.max(0, d - 0.82);
}

function flattenForAirfield(field, x, z, height) {
  const dx = x - field.x;
  const dz = z - field.z;
  const along = dx * Math.sin(field.heading) + dz * Math.cos(field.heading);
  const across = dx * Math.cos(field.heading) - dz * Math.sin(field.heading);
  const halfLen = field.length / 2 + 130;
  const halfWid = field.width / 2 + 95;
  if (Math.abs(along) > halfLen || Math.abs(across) > halfWid) return height;
  const padHeight = 14 + field.island * 3;
  const t = Math.min(1, Math.max(0, 1 - Math.max(Math.abs(along) / halfLen, Math.abs(across) / halfWid)));
  const blend = t * t * (3 - 2 * t);
  return height * (1 - blend) + padHeight * blend;
}

export function terrainHeight(x, z) {
  let height = -30;
  for (const island of ISLANDS) height = Math.max(height, islandHeight(island, x, z));
  for (const field of AIRFIELDS) height = flattenForAirfield(field, x, z, height);
  return height;
}

export function runwayPoint(field, along, across) {
  return {
    x: field.x + Math.sin(field.heading) * along + Math.cos(field.heading) * across,
    z: field.z + Math.cos(field.heading) * along - Math.sin(field.heading) * across,
  };
}

export function onRunway(x, z) {
  for (const field of AIRFIELDS) {
    const dx = x - field.x;
    const dz = z - field.z;
    const along = dx * Math.sin(field.heading) + dz * Math.cos(field.heading);
    const across = dx * Math.cos(field.heading) - dz * Math.sin(field.heading);
    if (Math.abs(along) <= field.length / 2 && Math.abs(across) <= field.width / 2) {
      return { field, along, across };
    }
  }
  return null;
}

export function terrainColour(height, slope, seedShade) {
  if (height < 1.5) return [232, 205, 150]; // wet sand
  if (height < 9) return [238, 220, 165]; // dry beach
  if (slope > 1.15) return [128, 116, 106]; // bare rock faces only
  if (height > 365) return [240, 244, 248]; // snow cap
  if (height > 305) return [150, 138, 122]; // high crag
  if (height > 150) return [62, 128, 70]; // pine slopes
  if (height > 70) return [76, 150, 78]; // green hills
  const greens = [[104, 180, 86], [88, 168, 94], [122, 190, 90], [78, 154, 100]];
  const base = greens[Math.abs(seedShade) % greens.length];
  return base;
}

// Deterministic scatter: pine trees, houses and rocks the renderer can reuse.
export function scatterProps() {
  const rand = mulberry(20261219);
  const props = [];
  for (const island of ISLANDS) {
    for (let i = 0; i < 260; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * island.radius * 0.92;
      const x = island.x + Math.cos(angle) * dist;
      const z = island.z + Math.sin(angle) * dist;
      const h = terrainHeight(x, z);
      if (h < 6 || h > 240 || onRunway(x, z)) continue;
      props.push({ kind: rand() < 0.82 ? "pine" : "rock", x, z, h, size: 9 + rand() * 15, tone: rand() });
    }
  }
  for (const mark of LANDMARKS) {
    if (mark.kind !== "town") continue;
    for (let i = 0; i < 26; i++) {
      const x = mark.x + (rand() - 0.5) * 520;
      const z = mark.z + (rand() - 0.5) * 520;
      const h = terrainHeight(x, z);
      if (h < 4 || onRunway(x, z)) continue;
      props.push({ kind: "house", x, z, h, size: 13 + rand() * 12, tone: rand(), roof: rand() });
    }
  }
  return props;
}

export function cloudField() {
  const rand = mulberry(777);
  const clouds = [];
  for (let i = 0; i < 90; i++) {
    clouds.push({
      x: (rand() - 0.5) * 16000,
      z: (rand() - 0.5) * 16000,
      y: 620 + rand() * 520,
      size: 180 + rand() * 420,
      tone: rand(),
    });
  }
  return clouds;
}
