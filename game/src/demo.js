// Deterministic demo scenes (?demo=cover|cockpit|ring|landing|title) so the
// screenshots are real renders of the game in its best, most complete states.

import { airbornePlane } from "./physics.js";

export function demoScene(name) {
  const scenes = {
    // Cover: chase view over Kestrel Cay, runway and ring ahead, full HUD.
    cover: {
      mission: 0, objectiveIndex: 0, camera: "chase", seconds: 64, score: 0,
      plane: airbornePlane({
        x: -70, y: 285, z: -620, heading: 0.14, pitch: 0.05, bank: 0.16,
        speed: 57, throttle: 0.78, fuel: 91, hull: 100,
      }),
      message: "Thread the golden ring ahead",
    },
    // Cockpit: pilot's eye over Ember Isle, gauges lit, ring in the windscreen.
    cockpit: {
      mission: 1, objectiveIndex: 1, camera: "cockpit", seconds: 238, score: 650,
      plane: airbornePlane({
        x: 2680, y: 520, z: 1420, heading: 0.62, pitch: 0.02, bank: -0.1,
        speed: 63, throttle: 0.7, fuel: 74, hull: 96,
      }),
      message: "Mail for Ember Port — fly low over the marker",
    },
    // Ring: banking through the pine saddle ring at golden hour of mission 1.
    ring: {
      mission: 0, objectiveIndex: 2, camera: "chase", seconds: 141, score: 1300,
      plane: airbornePlane({
        x: -820, y: 505, z: 690, heading: -0.55, pitch: 0.03, bank: -0.44,
        speed: 61, throttle: 0.82, fuel: 83, hull: 100,
      }),
      message: "Ring cleared +650",
    },
    // Landing: final approach to Kestrel Strip, gear and flaps down.
    landing: {
      mission: 0, objectiveIndex: 6, camera: "chase", seconds: 287, score: 3900,
      plane: airbornePlane({
        x: 62, y: 118, z: -1280, heading: 0.12, pitch: -0.04, bank: 0.03,
        speed: 41, verticalSpeed: -3.2, throttle: 0.34, fuel: 57, hull: 100,
        gearDown: true, flaps: 2,
      }),
      message: "Final approach — gear down, flaps set",
    },
    title: {
      mission: 0, objectiveIndex: 0, camera: "chase", seconds: 0, score: 0,
      plane: airbornePlane({ x: 90, y: 330, z: -320, heading: 0.1, bank: 0.14 }),
      state: "title",
    },
  };
  return scenes[name] || null;
}
