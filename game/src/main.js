// Aurora Courier — island mail flight game. Game loop, objective tracking,
// scoring, camera switching and the wiring between every other module.

import { MISSIONS, objectiveTarget } from "./missions.js";
import { freshPlane, stepFlight, headingDegrees, knots, feet } from "./physics.js";
import { AIRFIELDS, scatterProps, cloudField, terrainHeight } from "./terrain.js";
import { SKIES, makeCamera, project, drawSky, drawSea, drawTerrain, drawRunways,
  drawProps, drawLandmarks, drawRing, drawClouds } from "./render.js";
import { drawChasePlane, drawCockpit } from "./aircraft.js";
import { drawHud } from "./hud.js";
import { drawTitle, drawPause, drawReport } from "./screens.js";
import { createControls } from "./input.js";
import { createAudio } from "./audio.js";
import { demoScene } from "./demo.js";

const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");
const W = canvas.width;
const H = canvas.height;
const props = scatterProps();
const clouds = cloudField();
const audio = createAudio();

const game = {
  state: "title", // title | flying | paused | complete | crashed
  mission: MISSIONS[0],
  plane: null,
  objectiveIndex: 0,
  score: 0,
  seconds: 0,
  camera: "chase",
  message: "",
  messageUntil: 0,
  endReason: "",
  stallBeepAt: 0,
};
game.plane = freshPlane(game.mission);

function say(text, seconds = 4) {
  game.message = text;
  game.messageUntil = game.seconds + seconds;
}

function startMission(index) {
  game.mission = MISSIONS[index];
  game.plane = freshPlane(game.mission);
  game.objectiveIndex = 0;
  game.score = 0;
  game.seconds = 0;
  game.state = "flying";
  game.camera = "chase";
  game.endReason = "";
  say(`${game.mission.title} — throttle up with W, pull back to climb`, 6);
  audio.unlock();
}

const controls = createControls((action) => {
  audio.unlock();
  if (action === "mission1") startMission(0);
  else if (action === "mission2") startMission(1);
  else if (action === "mission3") startMission(2);
  else if (action === "restart" && game.state !== "title") {
    startMission(MISSIONS.indexOf(game.mission));
  } else if (action === "pause") {
    if (game.state === "flying") game.state = "paused";
    else if (game.state === "paused") game.state = "flying";
  } else if (action === "camera" && game.state === "flying") {
    game.camera = game.camera === "chase" ? "cockpit" : "chase";
    say(game.camera === "cockpit" ? "Cockpit view" : "Chase view", 2);
  } else if (action === "gear" && game.state === "flying" && !game.plane.onGround) {
    game.plane.gearDown = !game.plane.gearDown;
    say(game.plane.gearDown ? "Gear down" : "Gear up", 2);
  } else if (action === "flaps" && game.state === "flying") {
    game.plane.flaps = (game.plane.flaps + 1) % 3;
    say(game.plane.flaps ? `Flaps ${game.plane.flaps}` : "Flaps up", 2);
  } else if (action === "mute") {
    say(audio.toggleMute() ? "Sound off" : "Sound on", 2);
  }
});
controls.attachMouse(canvas);
canvas.addEventListener("pointerdown", () => audio.unlock());

function currentObjective() {
  return game.mission.objectives[game.objectiveIndex] || null;
}

function checkObjective() {
  const objective = currentObjective();
  if (!objective || game.plane.crashed) return;
  const plane = game.plane;
  if (objective.kind === "ring") {
    const d = Math.hypot(plane.x - objective.x, plane.y - objective.y, plane.z - objective.z);
    if (d < objective.radius) {
      game.score += 650;
      game.objectiveIndex++;
      audio.ring();
      say(`Ring cleared +650 — ${currentObjective()?.label || "bring her home"}`, 4);
    }
  } else if (objective.kind === "drop") {
    const ground = terrainHeight(objective.x, objective.z);
    const d = Math.hypot(plane.x - objective.x, plane.z - objective.z);
    if (d < objective.radius && plane.y < ground + 230 && !plane.onGround) {
      game.score += 800;
      game.objectiveIndex++;
      audio.drop();
      say(`Mail away +800 — ${currentObjective()?.label || "bring her home"}`, 4);
    }
  }
}

function handleEvents(events) {
  for (const event of events) {
    if (event.kind === "liftoff") say(event.text, 4);
    else if (event.kind === "damage") { audio.damage(); say(event.text, 5); }
    else if (event.kind === "crash") {
      audio.damage();
      game.state = "crashed";
      game.endReason = event.text;
    } else if (event.kind === "touchdown") {
      audio.touchdown();
      const objective = currentObjective();
      const wanted = objective?.kind === "land" ? AIRFIELDS[objective.field] : null;
      if (wanted && event.field === wanted && game.plane.speed < 52) {
        // Roll-out: the sortie completes once the plane slows on the strip.
        game.pendingLanding = event.smooth;
        say(`${event.text} — brake with B to finish the sortie`, 6);
      } else {
        say(`${event.text}. ${wanted ? `The mail goes to ${wanted.name}.` : "Take off again when ready."}`, 5);
      }
    }
  }
  if (game.pendingLanding !== undefined && game.plane.onGround && game.plane.speed < 3) {
    game.score += game.pendingLanding ? 900 : 550;
    game.objectiveIndex = game.mission.objectives.length;
    game.state = "complete";
    game.endReason = game.pendingLanding
      ? "A greased landing with every sack aboard. The island post office applauds."
      : "Down safely with the mail. The postmaster pretends not to wince.";
    game.pendingLanding = undefined;
    audio.fanfare();
  }
}

function update(dt) {
  if (game.state !== "flying") return;
  game.seconds += dt;
  const events = [];
  stepFlight(game.plane, controls.read(), game.mission, dt, events);
  handleEvents(events);
  checkObjective();
  audio.update(game.plane.throttle, game.plane.speed, !game.plane.onGround);
  if (game.plane.stallWarning && game.seconds > game.stallBeepAt) {
    audio.stall();
    game.stallBeepAt = game.seconds + 0.9;
  }
}

function draw(time) {
  const sky = SKIES[game.mission.sky];
  const plane = game.plane;
  const cam = makeCamera(plane, W, H);
  drawSky(ctx, W, H, sky, plane, time);
  drawSea(ctx, W, H, cam, sky, time);
  drawTerrain(ctx, W, H, cam, sky);
  const objective = currentObjective();
  const activeField = objective?.kind === "land" ? AIRFIELDS[objective.field] : null;
  drawRunways(ctx, cam, activeField);
  drawProps(ctx, cam, props, W, H);
  drawLandmarks(ctx, cam, time);

  // Every ring is visible: gold for next, pale for later, green once cleared.
  game.mission.objectives.forEach((obj, i) => {
    if (obj.kind === "land") return;
    const state = i < game.objectiveIndex ? "done" : i === game.objectiveIndex ? "next" : "later";
    const ringDistance = Math.hypot(plane.x - obj.x, plane.y - obj.y, plane.z - obj.z);
    if (state === "done" && ringDistance < 520) return; // cleared rings fade out up close
    drawRing(ctx, cam, obj, state, time);
  });
  drawClouds(ctx, cam, clouds, W, H, game.mission.sky);

  if (game.camera === "cockpit" && game.state !== "title") {
    drawCockpit(ctx, W, H, plane, {
      knots: knots(plane), feet: feet(plane), heading: headingDegrees(plane),
    }, time);
  } else {
    const planeScale = plane.onGround ? 0.92 : 1.02;
    drawChasePlane(ctx, W / 2, H * 0.58 - plane.pitch * 130, planeScale, plane, time);
  }

  if (game.state === "title") {
    drawTitle(ctx, W, H, time);
    return;
  }
  const target = objective ? objectiveTarget(objective, AIRFIELDS) : null;
  const distance = target
    ? Math.hypot(plane.x - target.x, plane.y - target.y, plane.z - target.z) : 0;
  drawHud(ctx, W, H, game, target, distance);
  if (game.state === "paused") drawPause(ctx, W, H);
  if (game.state === "complete" || game.state === "crashed") drawReport(ctx, W, H, game);
}

// Demo scenes freeze a composed moment for screenshots.
const demoName = new URLSearchParams(location.search).get("demo");
const demo = demoName ? demoScene(demoName) : null;
if (demo) {
  document.body.style.padding = "0";
  document.getElementById("helpbar").style.display = "none";
  document.getElementById("stage").style.width = "1280px";
  canvas.style.border = "none";
  canvas.style.borderRadius = "0";
  game.mission = MISSIONS[demo.mission];
  game.plane = demo.plane;
  game.objectiveIndex = demo.objectiveIndex;
  game.camera = demo.camera;
  game.seconds = demo.seconds;
  game.score = demo.score;
  game.state = demo.state || "flying";
  if (demo.message) say(demo.message, 9999);
  draw(12.5);
  window.__auroraReady = true;
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw(now / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
