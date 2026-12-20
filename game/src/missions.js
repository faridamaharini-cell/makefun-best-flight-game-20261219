// Three sorties for the Aurora Courier: ring run, mail drops, and a storm rescue.
// Each objective is a place to reach in order; the last one is always a landing.

export const MISSIONS = [
  {
    id: "ring-run",
    title: "1 · Ring Run over Kestrel Cay",
    brief: "Thread every golden ring, then land back at Kestrel Strip.",
    sky: "morning",
    wind: 2,
    fuel: 100,
    parSeconds: 300,
    objectives: [
      { kind: "ring", label: "Ring 1 — harbour climb", x: 240, y: 330, z: 700, radius: 85 },
      { kind: "ring", label: "Ring 2 — town gate", x: -420, y: 430, z: 1500, radius: 80 },
      { kind: "ring", label: "Ring 3 — pine saddle", x: -1150, y: 520, z: 900, radius: 78 },
      { kind: "ring", label: "Ring 4 — west shore", x: -1450, y: 380, z: -250, radius: 80 },
      { kind: "ring", label: "Ring 5 — lagoon turn", x: -700, y: 300, z: -1250, radius: 84 },
      { kind: "ring", label: "Ring 6 — final approach gate", x: 160, y: 240, z: -1050, radius: 88 },
      { kind: "land", label: "Land at Kestrel Strip", field: 0 },
    ],
  },
  {
    id: "mail-drop",
    title: "2 · Island Mail Run",
    brief: "Carry the mail sacks to Ember, Vela and Mira, then come home.",
    sky: "midday",
    wind: 5,
    fuel: 100,
    parSeconds: 720,
    objectives: [
      { kind: "ring", label: "Departure gate", x: 500, y: 360, z: 900, radius: 90 },
      { kind: "drop", label: "Mail for Ember Port — fly low over the marker", x: 3850, y: 260, z: 3000, radius: 260 },
      { kind: "ring", label: "Tern Rock pass", x: 1500, y: 700, z: 6200, radius: 95 },
      { kind: "drop", label: "Mail for Vela Village — fly low over the marker", x: -3950, y: 240, z: 3650, radius: 260 },
      { kind: "drop", label: "Mail for Mira Mill — fly low over the marker", x: -2850, y: 230, z: -3050, radius: 260 },
      { kind: "land", label: "Land at Kestrel Strip", field: 0 },
    ],
  },
  {
    id: "storm-rescue",
    title: "3 · Dusk Rescue at Tern Light",
    brief: "Gusts, fading light, one keeper waiting. Reach the light, then land at Ember.",
    sky: "dusk",
    wind: 14,
    fuel: 82,
    parSeconds: 600,
    objectives: [
      { kind: "ring", label: "Climb through the squall gate", x: 700, y: 520, z: 1800, radius: 90 },
      { kind: "ring", label: "Ember summit ring", x: 3400, y: 760, z: 2600, radius: 88 },
      { kind: "drop", label: "Drop supplies at Tern Light — fly low", x: 1500, y: 560, z: 6650, radius: 300 },
      { kind: "ring", label: "Homeward ring", x: 2500, y: 620, z: 4300, radius: 92 },
      { kind: "land", label: "Land at Ember Field", field: 1 },
    ],
  },
];

export function objectiveTarget(objective, airfields) {
  if (objective.kind === "land") {
    const field = airfields[objective.field];
    return { x: field.x, y: 30, z: field.z };
  }
  return { x: objective.x, y: objective.y, z: objective.z };
}

export function gradeSortie(score, hull, seconds, parSeconds) {
  const timeBonus = Math.max(0, parSeconds - seconds) * 2;
  const total = Math.round(score + hull * 6 + timeBonus);
  const grade = total > 4200 ? "S — Postmaster" : total > 3200 ? "A — Senior Courier"
    : total > 2300 ? "B — Courier" : total > 1400 ? "C — Relief Pilot" : "D — Still learning the islands";
  return { total, grade, timeBonus: Math.round(timeBonus) };
}
