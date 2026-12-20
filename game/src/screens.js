// Title, pause and sortie-report screens, drawn over the live scene so the
// islands stay visible behind every menu.

import { MISSIONS, gradeSortie } from "./missions.js";
import { formatClock } from "./hud.js";

function shade(ctx, w, h) {
  ctx.fillStyle = "rgba(6,18,30,0.45)";
  ctx.fillRect(0, 0, w, h);
}

function card(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(8,24,40,0.88)";
  ctx.strokeStyle = "rgba(255,209,102,0.9)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill(); ctx.stroke();
}

export function drawTitle(ctx, w, h, time) {
  shade(ctx, w, h);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd166";
  ctx.font = "bold 84px Trebuchet MS";
  ctx.strokeStyle = "rgba(60,30,0,0.85)";
  ctx.lineWidth = 8;
  ctx.strokeText("AURORA COURIER", w / 2, 150);
  ctx.fillText("AURORA COURIER", w / 2, 150);
  ctx.fillStyle = "#eaf4ff";
  ctx.font = "italic 27px Trebuchet MS";
  ctx.fillText("Island mail, golden rings, and landings that count", w / 2, 192);

  MISSIONS.forEach((mission, i) => {
    const x = w / 2 - 470 + i * 320;
    const y = 250;
    card(ctx, x, y, 300, 238);
    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 22px Trebuchet MS";
    const titleLines = mission.title.split("·").map((s) => s.trim());
    ctx.fillText(titleLines[0], x + 150, y + 42);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px Trebuchet MS";
    wrapText(ctx, titleLines[1] || "", x + 150, y + 78, 262, 29, 2);
    ctx.fillStyle = "#cfe6ff";
    ctx.font = "17px Trebuchet MS";
    wrapText(ctx, mission.brief, x + 150, y + 148, 258, 23, 3);
    ctx.fillStyle = "#8fe3ff";
    ctx.font = "bold 16px Trebuchet MS";
    ctx.fillText(`${mission.objectives.length} objectives · par ${formatClock(mission.parSeconds)}`, x + 150, y + 216);
  });

  const pulse = 0.75 + Math.sin(time * 4) * 0.25;
  ctx.fillStyle = `rgba(255,209,102,${pulse})`;
  ctx.font = "bold 30px Trebuchet MS";
  ctx.fillText("Press 1, 2 or 3 to fly that sortie", w / 2, 566);
  ctx.fillStyle = "#eaf4ff";
  ctx.font = "19px Trebuchet MS";
  ctx.fillText("W/S throttle · arrows bank and pitch · F flaps · G gear · C cockpit · mouse drag also steers", w / 2, 610);
  ctx.fillStyle = "#9fc3dd";
  ctx.font = "17px Trebuchet MS";
  ctx.fillText("Take off from Kestrel Strip, mind the fuel and the hull, and grease the landing.", w / 2, 644);
}

function wrapText(ctx, text, cx, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((l, i) => ctx.fillText(l, cx, y + i * lineHeight));
}

export function drawPause(ctx, w, h) {
  shade(ctx, w, h);
  card(ctx, w / 2 - 300, h / 2 - 170, 600, 340);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd166";
  ctx.font = "bold 52px Trebuchet MS";
  ctx.fillText("PAUSED", w / 2, h / 2 - 96);
  ctx.fillStyle = "#eaf4ff";
  ctx.font = "21px Trebuchet MS";
  const lines = [
    "W/S throttle · ←/→ or A/D bank · ↑/↓ pitch (pull to climb)",
    "Q/E rudder · F flaps · G gear · B or Space brake",
    "C cockpit / chase camera · M mute · R restart sortie",
    "Fly through gold rings, skim low over mail markers,",
    "then land gently on the named strip to finish.",
  ];
  lines.forEach((line, i) => ctx.fillText(line, w / 2, h / 2 - 40 + i * 38));
  ctx.fillStyle = "#ffd166";
  ctx.font = "bold 24px Trebuchet MS";
  ctx.fillText("Press P to keep flying", w / 2, h / 2 + 132);
}

export function drawReport(ctx, w, h, game) {
  shade(ctx, w, h);
  card(ctx, w / 2 - 340, 150, 680, 470);
  ctx.textAlign = "center";
  const won = game.state === "complete";
  ctx.fillStyle = won ? "#3dff7a" : "#ff8a7a";
  ctx.font = "bold 54px Trebuchet MS";
  ctx.fillText(won ? "MAIL DELIVERED!" : "SORTIE OVER", w / 2, 232);
  ctx.fillStyle = "#eaf4ff";
  ctx.font = "22px Trebuchet MS";
  wrapText(ctx, game.endReason || "", w / 2, 278, 580, 30, 2);

  const { total, grade, timeBonus } = gradeSortie(
    game.score, game.plane.hull, game.seconds, game.mission.parSeconds);
  const rows = [
    ["Objectives", `${game.objectiveIndex} of ${game.mission.objectives.length}`],
    ["Flying score", String(game.score)],
    ["Hull bonus", `${Math.round(game.plane.hull * 6)}  (hull ${Math.round(game.plane.hull)}%)`],
    ["Time bonus", String(timeBonus)],
    ["Sortie time", formatClock(game.seconds)],
    ["TOTAL", String(total)],
  ];
  rows.forEach(([label, value], i) => {
    const y = 356 + i * 38;
    ctx.textAlign = "left";
    ctx.fillStyle = label === "TOTAL" ? "#ffd166" : "#9fc3dd";
    ctx.font = label === "TOTAL" ? "bold 26px Trebuchet MS" : "20px Trebuchet MS";
    ctx.fillText(label, w / 2 - 240, y);
    ctx.textAlign = "right";
    ctx.fillStyle = label === "TOTAL" ? "#ffd166" : "#ffffff";
    ctx.fillText(value, w / 2 + 240, y);
  });
  ctx.textAlign = "center";
  ctx.fillStyle = "#8fe3ff";
  ctx.font = "bold 26px Trebuchet MS";
  ctx.fillText(grade, w / 2, 356 + rows.length * 38 + 6);
  ctx.fillStyle = "#ffd166";
  ctx.font = "bold 22px Trebuchet MS";
  ctx.fillText("Press R to fly it again · 1/2/3 for another sortie", w / 2, 596);
}
