// The mail plane "Aurora" drawn as a built machine: riveted fuselage, lit
// cockpit, mail sacks, spinning prop and blinking nav lights, plus the
// cockpit dashboard with working gauges for the pilot's-eye view.

export function drawChasePlane(ctx, cx, cy, scale, plane, time) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(plane.bank * 0.82);
  ctx.scale(scale, scale * (1 - Math.abs(plane.pitch) * 0.25));
  const bob = Math.sin(time * 2.1) * 1.6;
  ctx.translate(0, bob);

  // Tailplane and fin, behind the fuselage.
  ctx.fillStyle = "#b3402e";
  ctx.beginPath();
  ctx.moveTo(-58, 34); ctx.lineTo(58, 34); ctx.lineTo(44, 48); ctx.lineTo(-44, 48);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c94a33";
  ctx.beginPath();
  ctx.moveTo(-7, 40); ctx.lineTo(0, -6); ctx.lineTo(9, 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd166";
  ctx.font = "bold 11px Trebuchet MS";
  ctx.textAlign = "center";
  ctx.fillText("AC", 1, 30);

  // Main wing with aileron shading and roundels.
  const wingGrad = ctx.createLinearGradient(-190, 0, 190, 0);
  wingGrad.addColorStop(0, "#8e2f22");
  wingGrad.addColorStop(0.5, "#d9553a");
  wingGrad.addColorStop(1, "#8e2f22");
  ctx.fillStyle = wingGrad;
  ctx.beginPath();
  ctx.moveTo(-196, 6); ctx.lineTo(-40, -12); ctx.lineTo(40, -12); ctx.lineTo(196, 6);
  ctx.lineTo(188, 24); ctx.lineTo(40, 12); ctx.lineTo(-40, 12); ctx.lineTo(-188, 24);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(70,20,12,0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * 150, 6, 15, 0, Math.PI * 2);
    ctx.fillStyle = "#f4ead2"; ctx.fill();
    ctx.beginPath();
    ctx.arc(side * 150, 6, 9, 0, Math.PI * 2);
    ctx.fillStyle = "#1d6f8e"; ctx.fill();
    ctx.beginPath();
    ctx.arc(side * 150, 6, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd166"; ctx.fill();
  }
  // Flaps visibly droop when deployed.
  if (plane.flaps > 0) {
    ctx.fillStyle = "#7e2a1e";
    for (const side of [-1, 1]) {
      ctx.fillRect(side > 0 ? 48 : -150, 12, 102, 5 + plane.flaps * 5);
    }
  }

  // Fuselage: cream belly, red spine, rivet lines.
  const bodyGrad = ctx.createLinearGradient(0, -46, 0, 58);
  bodyGrad.addColorStop(0, "#e2603f");
  bodyGrad.addColorStop(0.45, "#f2e3c2");
  bodyGrad.addColorStop(1, "#cbb489");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 6, 34, 56, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(90,45,20,0.6)";
  ctx.stroke();
  ctx.strokeStyle = "rgba(90,45,20,0.35)";
  ctx.lineWidth = 1;
  for (const y of [-28, -6, 18, 38]) {
    ctx.beginPath(); ctx.ellipse(0, y, 30 - Math.abs(y) * 0.18, 7, 0, 0.15, Math.PI - 0.15); ctx.stroke();
  }

  // Lit cockpit canopy with the pilot's silhouette and a glowing panel.
  const glass = ctx.createLinearGradient(0, -52, 0, -8);
  glass.addColorStop(0, "#bfeaff");
  glass.addColorStop(0.6, "#3d7ea6");
  glass.addColorStop(1, "#173d57");
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.ellipse(0, -30, 21, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#5a2d18";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = "#20303c";
  ctx.beginPath(); ctx.arc(0, -34, 7.5, 0, Math.PI * 2); ctx.fill(); // pilot helmet
  ctx.fillStyle = "#f2c14e";
  ctx.fillRect(-7.5, -40, 15, 4); // goggle strap
  ctx.fillStyle = "rgba(140,255,190,0.95)";
  ctx.fillRect(-13, -16, 26, 5); // instrument glow
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.beginPath(); ctx.ellipse(-8, -42, 6, 10, -0.5, 0, Math.PI * 2); ctx.fill();

  // Mail sacks strapped behind the cockpit, stencilled POST.
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#a9804f";
    ctx.beginPath(); ctx.ellipse(side * 30, 26, 13, 17, side * 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#6e5228"; ctx.stroke();
    ctx.fillStyle = "#fff3d6";
    ctx.font = "bold 8px Trebuchet MS";
    ctx.fillText("POST", side * 30, 29);
  }

  // Engine cowling, exhausts and the blurred propeller disc ahead.
  ctx.fillStyle = "#8e2f22";
  ctx.beginPath(); ctx.ellipse(0, -52, 17, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(40,40,46,0.85)";
  ctx.fillRect(-24, -40, 6, 14);
  ctx.fillRect(18, -40, 6, 14);
  const propAlpha = 0.1 + plane.throttle * 0.22;
  ctx.fillStyle = `rgba(230,238,244,${propAlpha})`;
  ctx.beginPath(); ctx.ellipse(0, -58, 74, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `rgba(255,255,255,${propAlpha + 0.12})`;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, -58, 74, 13, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(0, -58, 6, 0, Math.PI * 2); ctx.fill();

  // Landing gear legs and wheels when the gear is down.
  if (plane.gearDown) {
    ctx.strokeStyle = "#33383e";
    ctx.lineWidth = 5;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(side * 22, 34); ctx.lineTo(side * 34, 66); ctx.stroke();
      ctx.fillStyle = "#1c1f23";
      ctx.beginPath(); ctx.ellipse(side * 36, 72, 9, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#cfd6dc";
      ctx.beginPath(); ctx.arc(side * 36, 72, 4, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Navigation lights: red port, green starboard, white tail strobe.
  const blink = Math.sin(time * 6) > 0.55;
  const light = (x, y, colour, r) => {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 3.4);
    glow.addColorStop(0, colour);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, r * 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  };
  light(-196, 12, "#ff4b4b", 4);
  light(196, 12, "#3dff7a", 4);
  if (blink) light(0, 52, "#ffffff", 4.5);
  ctx.restore();
}

function gauge(ctx, x, y, r, label, fraction, valueText, dangerFrom = 2) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#10161d";
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c8a24a";
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    ctx.strokeStyle = i / 10 >= dangerFrom ? "#ff5a4e" : "#e8f2fa";
    ctx.lineWidth = i % 5 === 0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (r - 9), Math.sin(a) * (r - 9));
    ctx.lineTo(Math.cos(a) * (r - 3), Math.sin(a) * (r - 3));
    ctx.stroke();
  }
  const needle = Math.PI * 0.75 + Math.max(0, Math.min(1, fraction)) * Math.PI * 1.5;
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(needle) * (r - 12), Math.sin(needle) * (r - 12));
  ctx.stroke();
  ctx.fillStyle = "#e8f2fa";
  ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
  ctx.font = `bold ${Math.round(r * 0.3)}px Trebuchet MS`;
  ctx.textAlign = "center";
  ctx.fillText(valueText, 0, r * 0.52);
  ctx.font = `${Math.round(r * 0.24)}px Trebuchet MS`;
  ctx.fillStyle = "#9fc3dd";
  ctx.fillText(label, 0, r * 0.78);
  ctx.restore();
}

export function drawCockpit(ctx, w, h, plane, readouts, time) {
  // Windshield frame and the nose with its prop disc.
  ctx.fillStyle = "rgba(24,16,12,0.92)";
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(w * 0.16, 0); ctx.lineTo(w * 0.3, h * 0.62); ctx.lineTo(0, h * 0.78);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w, 0); ctx.lineTo(w * 0.84, 0); ctx.lineTo(w * 0.7, h * 0.62); ctx.lineTo(w, h * 0.78);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(0, 0, w, h * 0.055);
  const nose = ctx.createLinearGradient(0, h * 0.52, 0, h * 0.72);
  nose.addColorStop(0, "#d9553a");
  nose.addColorStop(1, "#8e2f22");
  ctx.fillStyle = nose;
  ctx.beginPath();
  ctx.moveTo(w * 0.42, h * 0.72); ctx.quadraticCurveTo(w * 0.5, h * 0.5, w * 0.58, h * 0.72);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(230,238,244,${0.1 + plane.throttle * 0.2})`;
  ctx.beginPath(); ctx.ellipse(w / 2, h * 0.56, w * 0.13, h * 0.035, 0, 0, Math.PI * 2); ctx.fill();

  // Dashboard slab with lit gauges.
  const dashY = h * 0.7;
  const dash = ctx.createLinearGradient(0, dashY, 0, h);
  dash.addColorStop(0, "#3a2a1e");
  dash.addColorStop(0.12, "#241a12");
  dash.addColorStop(1, "#140e09");
  ctx.fillStyle = dash;
  ctx.beginPath();
  ctx.moveTo(0, h); ctx.lineTo(0, dashY + 40);
  ctx.quadraticCurveTo(w / 2, dashY - 46, w, dashY + 40);
  ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#c8a24a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, dashY + 40);
  ctx.quadraticCurveTo(w / 2, dashY - 46, w, dashY + 40);
  ctx.stroke();

  const gy = h * 0.875;
  gauge(ctx, w * 0.255, gy, 56, "KNOTS", readouts.knots / 230, String(readouts.knots));
  gauge(ctx, w * 0.375, gy, 56, "ALT FT", (readouts.feet % 10000) / 10000, String(readouts.feet));
  gauge(ctx, w * 0.625, gy, 56, "HEADING", readouts.heading / 360, `${String(Math.round(readouts.heading)).padStart(3, "0")}°`);
  gauge(ctx, w * 0.745, gy, 56, "FUEL", plane.fuel / 100, `${Math.round(plane.fuel)}%`, 0.85);

  // Artificial horizon in the middle, rolling with the aircraft.
  ctx.save();
  ctx.translate(w / 2, gy);
  ctx.beginPath(); ctx.arc(0, 0, 54, 0, Math.PI * 2); ctx.clip();
  ctx.rotate(-plane.bank);
  ctx.translate(0, plane.pitch * 90);
  ctx.fillStyle = "#3d7ea6"; ctx.fillRect(-90, -120, 180, 120);
  ctx.fillStyle = "#7a5230"; ctx.fillRect(-90, 0, 180, 120);
  ctx.fillStyle = "#ffffff"; ctx.fillRect(-90, -1.5, 180, 3);
  ctx.restore();
  ctx.strokeStyle = "#c8a24a"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(w / 2, gy, 54, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 34, gy); ctx.lineTo(w / 2 - 10, gy); ctx.lineTo(w / 2, gy + 8);
  ctx.lineTo(w / 2 + 10, gy); ctx.lineTo(w / 2 + 34, gy);
  ctx.stroke();

  // Throttle quadrant and warning lamps.
  ctx.fillStyle = "#10161d";
  ctx.fillRect(w * 0.795, h * 0.79, 26, 130);
  ctx.fillStyle = "#ffd166";
  const leverY = h * 0.79 + 130 - plane.throttle * 118;
  ctx.fillRect(w * 0.795 - 9, leverY - 7, 44, 14);
  ctx.fillStyle = "#e8f2fa";
  ctx.font = "bold 15px Trebuchet MS";
  ctx.textAlign = "center";
  ctx.fillText("THR", w * 0.795 + 13, h * 0.775);
  const lamps = [
    ["GEAR", plane.gearDown, "#3dff7a"],
    ["FLAP", plane.flaps > 0, "#ffd166"],
    ["STALL", plane.stallWarning && Math.sin(time * 10) > 0, "#ff5a4e"],
    ["FUEL", plane.fuel < 18, "#ff5a4e"],
  ];
  lamps.forEach(([label, lit, colour], i) => {
    const x = w * 0.062 + i * 54;
    ctx.fillStyle = lit ? colour : "#2a3138";
    ctx.beginPath(); ctx.arc(x, h * 0.815, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#cfe6ff";
    ctx.font = "bold 13px Trebuchet MS";
    ctx.fillText(label, x, h * 0.815 + 30);
  });
}
