// Chase-camera renderer: projected island terrain, sea, runways, target
// rings, towns, lighthouse, clouds and birds, all drawn on one canvas.

import { terrainHeight, terrainColour, AIRFIELDS, LANDMARKS, runwayPoint } from "./terrain.js";

export const SKIES = {
  morning: { top: "#5fb2e8", mid: "#a8dcf2", low: "#ffe9c4", sun: "#fff3b0", sunY: 0.24, fog: "rgba(214,238,248," },
  midday: { top: "#3f9be0", mid: "#8fd0f2", low: "#e8f7ff", sun: "#ffffff", sunY: 0.13, fog: "rgba(220,242,252," },
  dusk: { top: "#3b3f6e", mid: "#b45a7a", low: "#ffb36b", sun: "#ffcf87", sunY: 0.42, fog: "rgba(240,190,160," },
};

export function makeCamera(plane, w, h) {
  const back = 46;
  const cam = {
    x: plane.x - Math.sin(plane.heading) * back,
    y: plane.y + 13 - plane.pitch * 26,
    z: plane.z - Math.cos(plane.heading) * back,
    heading: plane.heading,
    pitch: plane.pitch * 0.72 - 0.045,
    bank: plane.bank * 0.55,
    focal: h * 1.05,
    cx: w / 2,
    cy: h * 0.46,
  };
  cam.sinH = Math.sin(cam.heading); cam.cosH = Math.cos(cam.heading);
  cam.sinP = Math.sin(cam.pitch); cam.cosP = Math.cos(cam.pitch);
  cam.sinB = Math.sin(cam.bank); cam.cosB = Math.cos(cam.bank);
  return cam;
}

export function project(cam, x, y, z) {
  let dx = x - cam.x, dy = y - cam.y, dz = z - cam.z;
  // Into camera space: forward is +z after the heading rotation.
  const fx = dx * cam.cosH - dz * cam.sinH;
  const fz = dx * cam.sinH + dz * cam.cosH;
  const py = dy * cam.cosP - fz * cam.sinP;
  const pz = dy * cam.sinP + fz * cam.cosP;
  if (pz < 4) return null;
  let sx = cam.cx + (fx / pz) * cam.focal;
  let sy = cam.cy - (py / pz) * cam.focal;
  // Roll the whole frame around the centre.
  const rx = sx - cam.cx, ry = sy - cam.cy;
  sx = cam.cx + rx * cam.cosB - ry * cam.sinB;
  sy = cam.cy + rx * cam.sinB + ry * cam.cosB;
  return { x: sx, y: sy, depth: pz, scale: cam.focal / pz };
}

function shade(colour, factor, fog, fogAmount) {
  const r = Math.min(255, colour[0] * factor);
  const g = Math.min(255, colour[1] * factor);
  const b = Math.min(255, colour[2] * factor);
  if (fogAmount <= 0.01) return `rgb(${r | 0},${g | 0},${b | 0})`;
  return fog + Math.min(0.88, fogAmount).toFixed(3) + ")";
}

export function drawSky(ctx, w, h, sky, plane, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  grad.addColorStop(0, sky.top);
  grad.addColorStop(0.55, sky.mid);
  grad.addColorStop(1, sky.low);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  // Sun with a warm halo, drifting slowly against the heading.
  const sunX = w * (0.72 - ((plane.heading * 180 / Math.PI) % 360) / 900);
  const sunY = h * sky.sunY + plane.pitch * 120;
  const halo = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 230);
  halo.addColorStop(0, sky.sun);
  halo.addColorStop(0.18, "rgba(255,240,190,0.55)");
  halo.addColorStop(1, "rgba(255,240,190,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 240, sunY - 240, 480, 480);
  ctx.fillStyle = sky.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  // A few high birds riding the same wind.
  ctx.strokeStyle = "rgba(30,50,70,0.75)";
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 7; i++) {
    const bx = ((i * 197 + time * 26) % (w + 160)) - 80;
    const by = 90 + (i % 3) * 44 + Math.sin(time * 2 + i) * 7;
    const flap = Math.sin(time * 9 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
}

export function drawSea(ctx, w, h, cam, sky, time) {
  // The sea is one huge quad at height 0, shaded toward the horizon.
  const corners = [
    [cam.x - 14000, 0, cam.z - 14000], [cam.x + 14000, 0, cam.z - 14000],
    [cam.x + 14000, 0, cam.z + 14000], [cam.x - 14000, 0, cam.z + 14000],
  ].map(([x, y, z]) => project(cam, x, y, z));
  const horizon = h * 0.46 + cam.pitch * h * 0.55;
  const grad = ctx.createLinearGradient(0, horizon, 0, h);
  grad.addColorStop(0, sky.mid);
  grad.addColorStop(0.25, "#2e7fa8");
  grad.addColorStop(1, "#14425f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, Math.max(0, horizon - 2), w, h);
  if (corners.every(Boolean)) {
    ctx.beginPath();
    corners.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.fill();
  }
  // Sun glitter: short bright dashes scattered on the water ahead.
  ctx.strokeStyle = "rgba(255,246,200,0.5)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const wx = cam.x + Math.sin(i * 37.7) * 2600 + Math.sin(cam.heading) * (400 + i * 55);
    const wz = cam.z + Math.cos(i * 53.1) * 2600 + Math.cos(cam.heading) * (400 + i * 55);
    if (terrainHeight(wx, wz) > 0) continue;
    const p = project(cam, wx, 0.4, wz);
    if (!p || p.x < 0 || p.x > w || p.y > h) continue;
    const len = Math.max(3, p.scale * 26) * (0.6 + 0.4 * Math.sin(time * 3 + i));
    ctx.beginPath(); ctx.moveTo(p.x - len / 2, p.y); ctx.lineTo(p.x + len / 2, p.y); ctx.stroke();
  }
}

export function drawTerrain(ctx, w, h, cam, sky) {
  const step = 150;
  const range = 5200;
  const tris = [];
  const gx0 = Math.floor((cam.x - range) / step);
  const gz0 = Math.floor((cam.z - range) / step);
  const cells = Math.ceil((range * 2) / step);
  const heights = new Map();
  const heightAt = (gx, gz) => {
    const key = gx * 100000 + gz;
    if (!heights.has(key)) heights.set(key, terrainHeight(gx * step, gz * step));
    return heights.get(key);
  };
  for (let i = 0; i < cells; i++) {
    for (let j = 0; j < cells; j++) {
      const gx = gx0 + i, gz = gz0 + j;
      const x = gx * step, z = gz * step;
      const dx = x - cam.x, dz = z - cam.z;
      const forward = dx * cam.sinH + dz * cam.cosH;
      if (forward < -step * 2 || forward > range) continue;
      const side = Math.abs(dx * cam.cosH - dz * cam.sinH);
      if (side > range * 0.85) continue;
      const h00 = heightAt(gx, gz), h10 = heightAt(gx + 1, gz);
      const h01 = heightAt(gx, gz + 1), h11 = heightAt(gx + 1, gz + 1);
      const top = Math.max(h00, h10, h01, h11);
      if (top < -4) continue; // open water, the sea quad covers it
      const quad = [
        [x, h00, z], [x + step, h10, z], [x + step, h11, z + step], [x, h01, z + step],
      ];
      const slope = Math.max(Math.abs(h10 - h00), Math.abs(h01 - h00)) / step;
      const avg = (h00 + h10 + h01 + h11) / 4;
      tris.push({ quad, avg, slope, depth: forward, seed: gx * 31 + gz * 17 });
    }
  }
  tris.sort((a, b) => b.depth - a.depth);
  for (const tri of tris) {
    const pts = tri.quad.map(([x, y, z]) => project(cam, x, Math.max(y, -2), z));
    if (pts.some((p) => !p)) continue;
    if (pts.every((p) => p.x < -80 || p.x > w + 80 || p.y < -80 || p.y > h + 80)) continue;
    const light = 0.82 + Math.min(0.35, tri.avg / 700) - tri.slope * 0.16;
    const fogAmount = Math.max(0, (tri.depth - 2400) / 5200);
    ctx.fillStyle = shade(terrainColour(tri.avg, tri.slope, tri.seed), light, sky.fog, fogAmount);
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.fill();
  }
}

export function drawRunways(ctx, cam, activeField) {
  for (const field of AIRFIELDS) {
    const half = field.length / 2, hw = field.width / 2;
    const corners = [[-half, -hw], [-half, hw], [half, hw], [half, -hw]].map(([a, c]) => {
      const p = runwayPoint(field, a, c);
      return project(cam, p.x, terrainHeight(p.x, p.z) + 1.2, p.z);
    });
    if (corners.some((p) => !p)) continue;
    ctx.fillStyle = field === activeField ? "#4a4f57" : "#3c4148";
    ctx.beginPath();
    corners.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath(); ctx.fill();
    // Threshold bars, centreline dashes and edge lights.
    ctx.fillStyle = "#f4f6f8";
    for (let s = -1; s <= 1; s += 2) {
      for (let b = -2; b <= 2; b++) {
        const p0 = runwayPoint(field, s * (half - 26), b * 8 - 2.4);
        const p1 = runwayPoint(field, s * (half - 4), b * 8 + 2.4);
        const a = project(cam, p0.x, terrainHeight(p0.x, p0.z) + 1.6, p0.z);
        const c = project(cam, p1.x, terrainHeight(p1.x, p1.z) + 1.6, p1.z);
        if (!a || !c) continue;
        ctx.lineWidth = Math.max(1.5, a.scale * 4.4);
        ctx.strokeStyle = "#f4f6f8";
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y); ctx.stroke();
      }
    }
    ctx.strokeStyle = "#ffd166";
    for (let a = -half + 60; a < half - 40; a += 64) {
      const p0 = runwayPoint(field, a, 0);
      const p1 = runwayPoint(field, a + 34, 0);
      const u = project(cam, p0.x, terrainHeight(p0.x, p0.z) + 1.6, p0.z);
      const v = project(cam, p1.x, terrainHeight(p1.x, p1.z) + 1.6, p1.z);
      if (!u || !v) continue;
      ctx.lineWidth = Math.max(1.2, u.scale * 2.6);
      ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(v.x, v.y); ctx.stroke();
    }
    for (let a = -half; a <= half; a += 95) {
      for (const side of [-1, 1]) {
        const p0 = runwayPoint(field, a, side * (hw + 3));
        const p = project(cam, p0.x, terrainHeight(p0.x, p0.z) + 2, p0.z);
        if (!p) continue;
        ctx.fillStyle = "#ffe9a3";
        ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.4, p.scale * 2.2), 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}

export function drawProps(ctx, cam, props, w, h) {
  const visible = [];
  for (const prop of props) {
    const dx = prop.x - cam.x, dz = prop.z - cam.z;
    const forward = dx * cam.sinH + dz * cam.cosH;
    if (forward < 30 || forward > 3400) continue;
    const p = project(cam, prop.x, prop.h, prop.z);
    if (!p || p.x < -60 || p.x > w + 60 || p.y < -80 || p.y > h + 40) continue;
    visible.push({ prop, p, forward });
  }
  visible.sort((a, b) => b.forward - a.forward);
  for (const { prop, p } of visible) {
    const s = p.scale * prop.size;
    if (s < 2.2) continue;
    if (prop.kind === "pine") {
      ctx.fillStyle = "#5a4028";
      ctx.fillRect(p.x - s * 0.05, p.y - s * 0.35, s * 0.1, s * 0.35);
      const greens = ["#2e6b3e", "#35784a", "#2a5f46", "#3d8552"];
      ctx.fillStyle = greens[Math.floor(prop.tone * greens.length)];
      for (let tier = 0; tier < 3; tier++) {
        const tw = s * (0.62 - tier * 0.16);
        const ty = p.y - s * (0.3 + tier * 0.34);
        ctx.beginPath();
        ctx.moveTo(p.x - tw / 2, ty);
        ctx.lineTo(p.x + tw / 2, ty);
        ctx.lineTo(p.x, ty - s * 0.52);
        ctx.closePath(); ctx.fill();
      }
    } else if (prop.kind === "house") {
      const bw = s * 1.15, bh = s * 0.62;
      ctx.fillStyle = ["#f2e3c2", "#e8d8b8", "#f6ead6"][Math.floor(prop.tone * 3)];
      ctx.fillRect(p.x - bw / 2, p.y - bh, bw, bh);
      ctx.fillStyle = ["#b3402e", "#8e5a2b", "#3d6e8e"][Math.floor(prop.roof * 3)];
      ctx.beginPath();
      ctx.moveTo(p.x - bw * 0.62, p.y - bh);
      ctx.lineTo(p.x + bw * 0.62, p.y - bh);
      ctx.lineTo(p.x, p.y - bh - s * 0.5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,214,120,0.95)";
      ctx.fillRect(p.x - bw * 0.28, p.y - bh * 0.62, bw * 0.18, bh * 0.3);
      ctx.fillRect(p.x + bw * 0.12, p.y - bh * 0.62, bw * 0.18, bh * 0.3);
    } else {
      ctx.fillStyle = "#8a8178";
      ctx.beginPath();
      ctx.moveTo(p.x - s * 0.5, p.y);
      ctx.lineTo(p.x - s * 0.18, p.y - s * 0.55);
      ctx.lineTo(p.x + s * 0.3, p.y - s * 0.4);
      ctx.lineTo(p.x + s * 0.52, p.y);
      ctx.closePath(); ctx.fill();
    }
  }
}

export function drawLandmarks(ctx, cam, time) {
  for (const mark of LANDMARKS) {
    const ground = terrainHeight(mark.x, mark.z);
    const base = project(cam, mark.x, ground, mark.z);
    if (!base || base.depth > 6000) continue;
    const s = base.scale;
    if (mark.kind === "lighthouse") {
      const height = 88 * s;
      for (let band = 0; band < 5; band++) {
        ctx.fillStyle = band % 2 ? "#f4ead2" : "#c0392b";
        const bw = (17 - band * 1.7) * s;
        ctx.fillRect(base.x - bw / 2, base.y - height * (band + 1) / 5, bw, height / 5);
      }
      ctx.fillStyle = "#22303c";
      ctx.fillRect(base.x - 9 * s, base.y - height - 13 * s, 18 * s, 13 * s);
      const beam = Math.sin(time * 0.9) * 0.7;
      ctx.fillStyle = "rgba(255,240,170,0.4)";
      ctx.beginPath();
      ctx.moveTo(base.x, base.y - height - 7 * s);
      ctx.lineTo(base.x + Math.cos(beam) * 340 * s, base.y - height + Math.sin(beam) * 90 * s);
      ctx.lineTo(base.x + Math.cos(beam + 0.16) * 340 * s, base.y - height + Math.sin(beam + 0.16) * 90 * s + 26 * s);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff6c8";
      ctx.beginPath(); ctx.arc(base.x, base.y - height - 7 * s, Math.max(2.5, 6 * s), 0, Math.PI * 2); ctx.fill();
    } else if (mark.kind === "windmill") {
      ctx.fillStyle = "#e8dcc0";
      ctx.beginPath();
      ctx.moveTo(base.x - 13 * s, base.y);
      ctx.lineTo(base.x - 6 * s, base.y - 62 * s);
      ctx.lineTo(base.x + 6 * s, base.y - 62 * s);
      ctx.lineTo(base.x + 13 * s, base.y);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#6e5228";
      ctx.lineWidth = Math.max(1.5, 3 * s);
      for (let blade = 0; blade < 4; blade++) {
        const a = time * 0.8 + blade * Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(base.x, base.y - 58 * s);
        ctx.lineTo(base.x + Math.cos(a) * 44 * s, base.y - 58 * s + Math.sin(a) * 44 * s);
        ctx.stroke();
      }
    }
  }
}

export function drawRing(ctx, cam, objective, state, time) {
  // state: "next" (gold, pulsing), "later" (pale), "done" (green, fading)
  const centre = project(cam, objective.x, objective.y, objective.z);
  if (!centre) return;
  const r = Math.max(6, centre.scale * objective.radius);
  const colours = { next: "#ffd166", later: "rgba(220,238,250,0.65)", done: "#3dff7a" };
  ctx.save();
  ctx.translate(centre.x, centre.y);
  ctx.strokeStyle = colours[state];
  ctx.lineWidth = Math.max(3, centre.scale * 7);
  ctx.shadowColor = colours[state];
  ctx.shadowBlur = state === "next" ? 22 : 6;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  // Chevron markers around the rim point the way through.
  ctx.fillStyle = colours[state];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + (state === "next" ? time * 0.7 : 0);
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(r, -r * 0.09); ctx.lineTo(r + r * 0.14, 0); ctx.lineTo(r, r * 0.09);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  if (state === "next") {
    ctx.font = `bold ${Math.max(15, Math.min(30, centre.scale * 34))}px Trebuchet MS`;
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff7dd";
    ctx.strokeStyle = "rgba(60,35,0,0.8)";
    ctx.lineWidth = 4;
    const label = objective.kind === "drop" ? "MAIL DROP" : "TARGET RING";
    ctx.strokeText(label, 0, -r - 14);
    ctx.fillText(label, 0, -r - 14);
  }
  ctx.restore();
}

export function drawClouds(ctx, cam, clouds, w, h, skyName) {
  const sorted = clouds
    .map((cloud) => ({ cloud, p: project(cam, cloud.x, cloud.y, cloud.z) }))
    .filter(({ p }) => p && p.depth > 120 && p.depth < 9000 && p.x > -420 && p.x < w + 420 && p.y > -160 && p.y < h)
    .sort((a, b) => b.p.depth - a.p.depth);
  for (const { cloud, p } of sorted) {
    const s = p.scale * cloud.size;
    const alpha = Math.max(0.14, 0.82 - p.depth / 9000);
    ctx.fillStyle = skyName === "dusk"
      ? `rgba(255,196,170,${alpha})` : `rgba(255,255,255,${alpha})`;
    for (const [ox, oy, orad] of [[0, 0, 0.5], [-0.42, 0.1, 0.36], [0.44, 0.08, 0.4], [-0.16, -0.2, 0.34], [0.2, -0.16, 0.3]]) {
      ctx.beginPath();
      ctx.ellipse(p.x + ox * s, p.y + oy * s * 0.5, orad * s, orad * s * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
