// Heads-up display: compass tape, altitude and speed tapes, mission card,
// fuel and hull bars, island minimap, target arrow and warning banners.

import { ISLANDS, AIRFIELDS } from "./terrain.js";
import { headingDegrees, knots, feet } from "./physics.js";

function panel(ctx, x, y, w, h, radius = 12) {
  ctx.fillStyle = "rgba(8,22,36,0.72)";
  ctx.strokeStyle = "rgba(255,209,102,0.75)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.stroke();
}

function compassTape(ctx, w, heading) {
  const tapeW = 460, x0 = w / 2 - tapeW / 2, y = 18;
  panel(ctx, x0, y, tapeW, 52, 10);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x0 + 4, y + 4, tapeW - 8, 44, 8); ctx.clip();
  const names = { 0: "N", 45: "NE", 90: "E", 135: "SE", 180: "S", 225: "SW", 270: "W", 315: "NW" };
  for (let d = -70; d <= 70; d += 5) {
    const deg = (Math.round((heading + d) / 5) * 5 + 360) % 360;
    const x = w / 2 + d * 3.1;
    ctx.strokeStyle = "#cfe6ff";
    ctx.lineWidth = deg % 45 === 0 ? 2.4 : 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y + 36);
    ctx.lineTo(x, y + (deg % 45 === 0 ? 22 : 29));
    ctx.stroke();
    if (names[deg]) {
      ctx.fillStyle = deg === 0 ? "#ffd166" : "#eaf4ff";
      ctx.font = "bold 19px Trebuchet MS";
      ctx.textAlign = "center";
      ctx.fillText(names[deg], x, y + 19);
    }
  }
  ctx.restore();
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.moveTo(w / 2 - 9, y + 52); ctx.lineTo(w / 2 + 9, y + 52); ctx.lineTo(w / 2, y + 40);
  ctx.closePath(); ctx.fill();
  ctx.font = "bold 21px Trebuchet MS";
  ctx.textAlign = "center";
  ctx.fillStyle = "#0b1c2c";
  ctx.fillText(`HDG ${String(Math.round(heading)).padStart(3, "0")}°`, w / 2, y + 84);
  ctx.fillStyle = "#ffd166";
  ctx.fillText(`HDG ${String(Math.round(heading)).padStart(3, "0")}°`, w / 2, y + 83);
}

function tape(ctx, x, y, label, value, unit, step, colour) {
  panel(ctx, x, y, 104, 300, 12);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x + 4, y + 34, 96, 226, 8); ctx.clip();
  const centreY = y + 148;
  for (let i = -6; i <= 6; i++) {
    const v = Math.round((value + i * step) / step) * step;
    if (v < 0) continue;
    const ty = centreY - (v - value) * (34 / step);
    ctx.strokeStyle = "rgba(207,230,255,0.8)";
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x + 66, ty); ctx.lineTo(x + 96, ty); ctx.stroke();
    ctx.fillStyle = "#cfe6ff";
    ctx.font = "15px Trebuchet MS";
    ctx.textAlign = "right";
    ctx.fillText(String(v), x + 62, ty + 5);
  }
  ctx.restore();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x + 4, centreY - 15); ctx.lineTo(x + 100, centreY - 15);
  ctx.lineTo(x + 100, centreY + 15); ctx.lineTo(x + 4, centreY + 15);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#0b1c2c";
  ctx.font = "bold 23px Trebuchet MS";
  ctx.textAlign = "center";
  ctx.fillText(String(value), x + 52, centreY + 8);
  ctx.fillStyle = "#ffd166";
  ctx.font = "bold 17px Trebuchet MS";
  ctx.fillText(label, x + 52, y + 24);
  ctx.fillStyle = "#9fc3dd";
  ctx.font = "14px Trebuchet MS";
  ctx.fillText(unit, x + 52, y + 288);
}

function bar(ctx, x, y, w, label, fraction, colour) {
  ctx.fillStyle = "#eaf4ff";
  ctx.font = "bold 15px Trebuchet MS";
  ctx.textAlign = "left";
  ctx.fillText(label, x, y - 6);
  ctx.fillStyle = "rgba(8,22,36,0.75)";
  ctx.beginPath(); ctx.roundRect(x, y, w, 17, 8); ctx.fill();
  ctx.fillStyle = fraction < 0.2 ? "#ff5a4e" : colour;
  if (fraction > 0.01) {
    ctx.beginPath(); ctx.roundRect(x + 2, y + 2, (w - 4) * Math.min(1, fraction), 13, 6); ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,209,102,0.7)";
  ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.roundRect(x, y, w, 17, 8); ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 13px Trebuchet MS";
  ctx.textAlign = "right";
  ctx.fillText(`${Math.round(fraction * 100)}%`, x + w - 6, y + 13);
}

function minimap(ctx, x, y, size, plane, target) {
  panel(ctx, x, y, size, size, 12);
  const scale = size / 15000;
  const toMap = (wx, wz) => [x + size / 2 + wx * scale, y + size / 2 - wz * scale];
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x + 3, y + 3, size - 6, size - 6, 10); ctx.clip();
  ctx.fillStyle = "#175a7d";
  ctx.fillRect(x, y, size, size);
  for (const island of ISLANDS) {
    const [ix, iy] = toMap(island.x, island.z);
    ctx.fillStyle = "#5da463";
    ctx.beginPath(); ctx.arc(ix, iy, island.radius * scale, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e8d29a";
    ctx.beginPath(); ctx.arc(ix, iy, island.radius * scale * 0.86, 0, Math.PI * 2); ctx.globalAlpha = 0.35; ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.4;
  for (const field of AIRFIELDS) {
    const [fx, fy] = toMap(field.x, field.z);
    ctx.beginPath();
    ctx.moveTo(fx - Math.sin(field.heading) * 9, fy + Math.cos(field.heading) * 9);
    ctx.lineTo(fx + Math.sin(field.heading) * 9, fy - Math.cos(field.heading) * 9);
    ctx.stroke();
  }
  if (target) {
    const [tx, ty] = toMap(target.x, target.z);
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(tx, ty, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.arc(tx, ty, 3, 0, Math.PI * 2); ctx.fill();
  }
  const [px, py] = toMap(plane.x, plane.z);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(plane.heading);
  ctx.fillStyle = "#ff6b4a";
  ctx.beginPath();
  ctx.moveTo(0, -11); ctx.lineTo(7, 8); ctx.lineTo(0, 4); ctx.lineTo(-7, 8);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.restore();
  ctx.fillStyle = "#ffd166";
  ctx.font = "bold 14px Trebuchet MS";
  ctx.textAlign = "left";
  ctx.fillText("AURORA ISLES", x + 10, y + 20);
}

export function drawHud(ctx, w, h, game, target, targetDistance) {
  const plane = game.plane;
  const heading = headingDegrees(plane);
  compassTape(ctx, w, heading);
  tape(ctx, 22, h * 0.3, "ALT", feet(plane), "feet", 200, "#8fe3ff");
  tape(ctx, w - 126, h * 0.3, "SPD", knots(plane), "knots", 20, "#ffd166");

  // Mission card, top left.
  panel(ctx, 22, 18, 392, 118, 12);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd166";
  ctx.font = "bold 19px Trebuchet MS";
  ctx.fillText(game.mission.title.toUpperCase(), 38, 46);
  ctx.fillStyle = "#eaf4ff";
  ctx.font = "17px Trebuchet MS";
  const objective = game.mission.objectives[game.objectiveIndex];
  ctx.fillText(objective ? objective.label : "Sortie complete", 38, 74);
  ctx.fillStyle = "#9fc3dd";
  ctx.font = "15px Trebuchet MS";
  const done = game.objectiveIndex;
  const total = game.mission.objectives.length;
  ctx.fillText(`Objective ${Math.min(done + 1, total)} of ${total} · Score ${game.score} · ${formatClock(game.seconds)}`, 38, 100);
  // Objective pips.
  for (let i = 0; i < total; i++) {
    ctx.fillStyle = i < done ? "#3dff7a" : i === done ? "#ffd166" : "rgba(160,190,215,0.5)";
    ctx.beginPath(); ctx.arc(46 + i * 24, 122, 7, 0, Math.PI * 2); ctx.fill();
  }

  minimap(ctx, w - 222, 18, 200, plane, target);
  bar(ctx, 22, h - 86, 230, "FUEL", plane.fuel / 100, "#ffb84d");
  bar(ctx, 22, h - 42, 230, "HULL", plane.hull / 100, "#3dff7a");

  // Throttle, flaps and gear readout, bottom right.
  panel(ctx, w - 252, h - 108, 230, 90, 12);
  ctx.fillStyle = "#eaf4ff";
  ctx.font = "bold 16px Trebuchet MS";
  ctx.textAlign = "left";
  ctx.fillText(`THROTTLE ${Math.round(plane.throttle * 100)}%`, w - 234, h - 78);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(w - 234, h - 70, 194, 10);
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(w - 234, h - 70, 194 * plane.throttle, 10);
  ctx.fillStyle = plane.gearDown ? "#3dff7a" : "#9fc3dd";
  ctx.fillText(plane.gearDown ? "GEAR DOWN" : "GEAR UP", w - 234, h - 38);
  ctx.fillStyle = plane.flaps ? "#ffd166" : "#9fc3dd";
  ctx.textAlign = "right";
  ctx.fillText(plane.flaps ? `FLAPS ${plane.flaps}` : "FLAPS UP", w - 40, h - 38);

  // Target arrow and range under the compass.
  if (target) {
    const bearing = Math.atan2(target.x - plane.x, target.z - plane.z);
    let diff = bearing - plane.heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    ctx.save();
    ctx.translate(w / 2, 128);
    ctx.rotate(diff);
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(0, -17); ctx.lineTo(10, 10); ctx.lineTo(0, 4); ctx.lineTo(-10, 10);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 17px Trebuchet MS";
    ctx.textAlign = "center";
    ctx.strokeStyle = "rgba(8,22,36,0.8)";
    ctx.lineWidth = 4;
    const range = targetDistance > 1000
      ? `${(targetDistance / 1000).toFixed(1)} km to target`
      : `${Math.round(targetDistance)} m to target`;
    ctx.strokeText(range, w / 2, 168);
    ctx.fillText(range, w / 2, 168);
  }

  // Centre reticle the pilot flies through.
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.46, 17, 0, Math.PI * 2);
  ctx.moveTo(w / 2 - 34, h * 0.46); ctx.lineTo(w / 2 - 20, h * 0.46);
  ctx.moveTo(w / 2 + 20, h * 0.46); ctx.lineTo(w / 2 + 34, h * 0.46);
  ctx.stroke();

  // Warnings stack above the reticle.
  const warnings = [];
  if (plane.stallWarning) warnings.push(["STALL — nose down, add throttle", "#ff5a4e"]);
  if (plane.fuel < 18 && !plane.onGround) warnings.push(["LOW FUEL — land soon", "#ffb84d"]);
  if (!plane.gearDown && plane.y < 130 && plane.verticalSpeed < -2) warnings.push(["GEAR UP — press G before landing", "#ffb84d"]);
  if (game.message && game.messageUntil > game.seconds) warnings.push([game.message, "#b8ffd0"]);
  warnings.forEach(([text, colour], i) => {
    ctx.font = "bold 22px Trebuchet MS";
    ctx.textAlign = "center";
    ctx.strokeStyle = "rgba(8,22,36,0.85)";
    ctx.lineWidth = 5;
    ctx.strokeText(text, w / 2, h * 0.24 + i * 32);
    ctx.fillStyle = colour;
    ctx.fillText(text, w / 2, h * 0.24 + i * 32);
  });
}

export function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
