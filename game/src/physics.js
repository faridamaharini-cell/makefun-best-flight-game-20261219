// Flight model for the little mail plane "Aurora": throttle, lift, stall,
// coordinated turns, gusts, ground roll, landing judgement and hull damage.

import { terrainHeight, onRunway, AIRFIELDS, runwayPoint } from "./terrain.js";

export function freshPlane(mission) {
  const field = AIRFIELDS[0];
  const start = runwayPoint(field, -field.length / 2 + 70, 0);
  return {
    x: start.x, y: terrainHeight(start.x, start.z) + 3, z: start.z,
    heading: field.heading, pitch: 0, bank: 0,
    speed: 0, verticalSpeed: 0, throttle: 0,
    fuel: mission.fuel, hull: 100,
    gearDown: true, flaps: 0, onGround: true, crashed: false, landed: false,
    stallWarning: false, gustPhase: Math.random() * 10,
  };
}

export function airbornePlane(overrides = {}) {
  return {
    x: 0, y: 420, z: -900, heading: 0.1, pitch: 0.04, bank: 0.12,
    speed: 58, verticalSpeed: 2, throttle: 0.72,
    fuel: 88, hull: 100, gearDown: false, flaps: 0,
    onGround: false, crashed: false, landed: false,
    stallWarning: false, gustPhase: 1.3, ...overrides,
  };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function stepFlight(plane, controls, mission, dt, events) {
  if (plane.crashed || plane.landed) return;
  plane.gustPhase += dt;

  // Throttle and engine: fuel starvation kills thrust, never the controls.
  plane.throttle = clamp(plane.throttle + controls.throttleDelta * dt * 0.55, 0, 1);
  const engine = plane.fuel > 0 ? plane.throttle : 0;
  if (!plane.onGround) plane.fuel = Math.max(0, plane.fuel - dt * (0.55 + engine * 1.15));
  else plane.fuel = Math.max(0, plane.fuel - dt * engine * 0.5);

  // Attitude: controls answer at every speed, softer when slow.
  const authority = clamp(plane.speed / 46, 0.25, 1.15);
  plane.bank = clamp(plane.bank + controls.roll * dt * 1.55 * authority, -1.15, 1.15);
  if (!controls.roll) plane.bank *= Math.pow(0.35, dt);
  plane.pitch = clamp(plane.pitch + controls.pitch * dt * 0.85 * authority, -0.62, 0.58);
  if (!controls.pitch && !plane.onGround) plane.pitch *= Math.pow(0.55, dt);
  plane.heading += (Math.tan(plane.bank) * 9.81 / Math.max(plane.speed, 18)) * dt
    + controls.rudder * dt * 0.22 * authority;

  // Energy: thrust against drag, gravity along the flight path, flap lift.
  const flapDrag = plane.flaps * 0.16;
  const gearDrag = plane.gearDown ? 0.05 : 0;
  const drag = 0.0019 * plane.speed * plane.speed * (1 + flapDrag + gearDrag + Math.abs(plane.bank) * 0.35);
  const accel = engine * 13.5 - drag - Math.sin(plane.pitch) * 9.81;
  plane.speed = clamp(plane.speed + accel * dt, 0, 118);

  const stallSpeed = 27 - plane.flaps * 4.5;
  plane.stallWarning = !plane.onGround && plane.speed < stallSpeed + 6;
  const liftFactor = clamp((plane.speed - stallSpeed) / 26, -0.55, 1);
  let climb = Math.sin(plane.pitch) * plane.speed * Math.max(liftFactor, -0.2);
  if (liftFactor < 0) climb -= (stallSpeed - plane.speed) * 0.55; // the nose drops, the ground arrives
  climb += Math.cos(plane.bank) * 0 - (1 - Math.cos(plane.bank)) * plane.speed * 0.16;

  // Gusts shove the airframe; the storm sortie makes them a real opponent.
  const gust = Math.sin(plane.gustPhase * 1.7) + Math.sin(plane.gustPhase * 4.3) * 0.5;
  climb += gust * mission.wind * 0.14;
  plane.heading += gust * mission.wind * 0.00045;

  if (plane.onGround) {
    plane.verticalSpeed = 0;
    plane.pitch = clamp(plane.pitch, -0.02, 0.16);
    const rolling = plane.speed > 4;
    plane.bank *= Math.pow(0.02, dt);
    if (controls.brake) plane.speed = Math.max(0, plane.speed - dt * 16);
    if (plane.speed > 34 && plane.pitch > 0.05) {
      plane.onGround = false;
      plane.y += 2;
      events.push({ kind: "liftoff", text: "Airborne — gear up with G when ready" });
    } else if (!rolling && engine < 0.05 && plane.speed < 0.5) {
      plane.speed = 0;
    }
  } else {
    plane.verticalSpeed = climb;
    plane.y += climb * dt;
  }

  plane.x += Math.sin(plane.heading) * plane.speed * Math.cos(plane.pitch) * dt;
  plane.z += Math.cos(plane.heading) * plane.speed * Math.cos(plane.pitch) * dt;

  // Ground contact: a judged landing on a strip, a scrape elsewhere, water is final.
  const ground = terrainHeight(plane.x, plane.z);
  if (!plane.onGround && plane.y <= ground + 3) {
    plane.y = ground + 3;
    const strip = onRunway(plane.x, plane.z);
    const gentle = plane.verticalSpeed > -6.5 && Math.abs(plane.bank) < 0.42;
    if (ground < 1) {
      plane.crashed = true;
      events.push({ kind: "crash", text: "Ditched in the sea. The mail is soggy, the pilot is fine." });
    } else if (strip && gentle && plane.gearDown) {
      plane.onGround = true;
      plane.verticalSpeed = 0;
      const smooth = plane.verticalSpeed > -2.5;
      events.push({ kind: "touchdown", field: strip.field, smooth,
        text: smooth ? `Greased it onto ${strip.field.name}` : `Firm arrival at ${strip.field.name}` });
    } else if (strip && !plane.gearDown) {
      plane.hull = Math.max(0, plane.hull - 34);
      plane.onGround = true;
      events.push({ kind: "damage", text: "Belly landing! Sparks, bent prop, hull damaged." });
    } else if (gentle && plane.speed < 46) {
      plane.hull = Math.max(0, plane.hull - 18);
      plane.onGround = true;
      events.push({ kind: "damage", text: "Rough-field landing — the undercarriage complains." });
    } else {
      plane.crashed = true;
      events.push({ kind: "crash", text: "That arrival bent more than the mail. Sortie over." });
    }
  }
  if (plane.hull <= 0 && !plane.crashed) {
    plane.crashed = true;
    events.push({ kind: "crash", text: "The Aurora can take no more. Sortie over." });
  }
  plane.y = Math.min(plane.y, 2400);
}

export function headingDegrees(plane) {
  const deg = (plane.heading * 180 / Math.PI) % 360;
  return (deg + 360) % 360;
}

export function knots(plane) { return Math.round(plane.speed * 1.944); }
export function feet(plane) { return Math.max(0, Math.round(plane.y * 3.281)); }
