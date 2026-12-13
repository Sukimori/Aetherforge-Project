const c = document.getElementById("c"), ctx = c.getContext("2d");
const audio = new (window.AudioContext || window.webkitAudioContext)();

function beep(f, t, d) {
  if (audio.state === "suspended") audio.resume();
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = t; o.frequency.value = f; g.gain.value = 0.08;
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + d);
  o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + d);
}

function drawHuman(x, y, ang, moving, slashT, isDash, walkAnim, armorCol = "#3b82f6", capeCol = "#dc2626", hasSword = true) {
  ctx.save(); ctx.translate(x, y);
  const t = performance.now() * 0.005;
  const breath = Math.sin(t) * 1.5;
  const stride = moving ? Math.sin(walkAnim * 14) * 5 : 0;
  const bounce = moving ? Math.abs(Math.cos(walkAnim * 14)) * -3.5 : breath * 0.5;

  // Shadow & Dash Trail
  ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.beginPath(); ctx.ellipse(0, 18, 14 - bounce * 0.4, 6, 0, 0, Math.PI * 2); ctx.fill();
  if (isDash) {
    ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
    ctx.beginPath(); ctx.arc(-Math.cos(ang) * 14, -Math.sin(ang) * 14, 14, 0, Math.PI * 2); ctx.fill();
  }

  // Animated Legs
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(-7, 8 + stride, 5, 10);
  ctx.fillRect(2, 8 - stride, 5, 10);

  // Flowing Animated Cape
  const capeSway = moving ? Math.sin(walkAnim * 16) * 4 : Math.sin(t * 1.2) * 2;
  ctx.fillStyle = isDash ? "#7dd3fc" : capeCol;
  ctx.beginPath();
  ctx.moveTo(-10, -4 + bounce); ctx.lineTo(10, -4 + bounce);
  ctx.lineTo(15 + capeSway, 14); ctx.lineTo(-15 + capeSway, 14);
  ctx.fill();

  // Body Armor
  ctx.fillStyle = armorCol;
  ctx.fillRect(-10, -8 + bounce, 20, 18);
  ctx.strokeStyle = "#93c5fd"; ctx.lineWidth = 1;
  ctx.strokeRect(-10, -8 + bounce, 20, 18);

  // Head, Helmet & Plume
  ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(0, -14 + bounce, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#94a3b8"; ctx.beginPath(); ctx.arc(0, -16 + bounce, 9.5, Math.PI, 0); ctx.fill();
  // Helmet Feather Plume
  ctx.fillStyle = capeCol;
  ctx.beginPath(); ctx.ellipse(-4 + capeSway * 0.5, -25 + bounce, 6, 3, -0.3, 0, Math.PI * 2); ctx.fill();

  // Eyes following aim
  const lookX = Math.cos(ang) * 3;
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(lookX - 3, -15 + bounce, 2, 3);
  ctx.fillRect(lookX + 2, -15 + bounce, 2, 3);

  // Animated Sword & Slash Wave
  if (hasSword) {
    ctx.translate(0, bounce);
    ctx.rotate(ang);
    const swing = slashT > 0 ? -1.4 + (1 - slashT / 0.22) * 2.8 : 0.35 + Math.sin(t) * 0.08;
    ctx.rotate(swing);
    ctx.fillStyle = "#f8fafc"; ctx.fillRect(12, -2.5, 36, 5);
    ctx.fillStyle = "#f59e0b"; ctx.fillRect(10, -6, 4, 12);
    if (slashT > 0) {
      const alpha = slashT / 0.22;
      ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(0, 0, 48, -1.1, 1.1); ctx.stroke();
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 52, -0.9, 0.9); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawMonster(e) {
  ctx.save(); ctx.translate(e.x, e.y);
  const s = e.boss ? 1.85 : 1;
  const squash = 1 + Math.sin(e.step) * 0.08;
  ctx.scale(s * squash, s / squash);
  const bob = Math.sin(e.step) * 3;

  // Shadow & Feet
  ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.beginPath(); ctx.ellipse(0, 16, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = e.boss ? "#581c87" : "#15803d";
  ctx.fillRect(-6, 7 + bob, 4, 8); ctx.fillRect(2, 7 - bob, 4, 8);

  // Body & Horns
  ctx.fillStyle = e.boss ? "#9333ea" : "#22c55e";
  ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f8fafc";
  ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(-15, -19); ctx.lineTo(-4, -11); ctx.fill();
  ctx.beginPath(); ctx.moveTo(10, -8); ctx.lineTo(15, -19); ctx.lineTo(4, -11); ctx.fill();

  // Glowing Eyes
  ctx.fillStyle = "#ef4444"; ctx.fillRect(-6, -4, 4, 3); ctx.fillRect(2, -4, 4, 3);
  ctx.restore();

  // HP Bar
  ctx.fillStyle = "#1e293b"; ctx.fillRect(e.x - e.r, e.y - e.r - 14, e.r * 2, 5);
  ctx.fillStyle = "#ef4444"; ctx.fillRect(e.x - e.r, e.y - e.r - 14, e.r * 2 * (e.hp / e.maxHp), 5);
}

function drawDialog(speaker, text) {
  ctx.fillStyle = "rgba(9, 13, 22, 0.92)"; ctx.fillRect(60, 360, 720, 130);
  ctx.strokeStyle = "#facc15"; ctx.lineWidth = 2; ctx.strokeRect(60, 360, 720, 130);
  ctx.fillStyle = "#facc15"; ctx.font = "bold 16px sans-serif"; ctx.fillText(speaker, 85, 390);
  ctx.fillStyle = "#f8fafc"; ctx.font = "15px sans-serif";
  text.split("\n").forEach((line, i) => ctx.fillText(line, 85, 418 + i * 22));
  ctx.fillStyle = "#38bdf8"; ctx.font = "bold 12px sans-serif"; ctx.fillText("[Press F or Click to continue]", 580, 475);
}
