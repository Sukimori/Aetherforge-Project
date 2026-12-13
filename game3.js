let inSwamp = false;
let gameHour = 8.0; // Starts at 08:00 AM
let crocs = [];

// World-anchored weather particles (1600x1200 so they don't follow the camera!)
const worldWeather = Array.from({ length: 120 }, () => ({
  x: Math.random() * WORLD_W,
  y: Math.random() * WORLD_H,
  spd: 15 + Math.random() * 25,
  size: 2.5 + Math.random() * 2.5,
  phase: Math.random() * Math.PI * 2
}));

function spawnCrocs() {
  crocs = [];
  for (let i = 0; i < 6; i++) {
    crocs.push({
      x: 350 + Math.random() * 1050,
      y: 250 + Math.random() * 750,
      hp: 95, maxHp: 95, spd: 85, tail: Math.random() * 6, biteCd: 0
    });
  }
}

// Draw Black Swamp Crocodile with animated tail & snapping jaws
function drawCrocodile(cr) {
  ctx.save();
  ctx.translate(cr.x, cr.y);
  const ang = Math.atan2(p.y - cr.y, p.x - cr.x);
  ctx.rotate(ang);

  // Ripples in swamp water
  ctx.strokeStyle = "rgba(163, 230, 53, 0.25)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 16, 0, 0, Math.PI * 2); ctx.stroke();

  // Swinging Black Tail
  const wag = Math.sin(cr.tail) * 7;
  ctx.fillStyle = "#090d16";
  ctx.beginPath();
  ctx.moveTo(-16, -6); ctx.lineTo(-44, wag); ctx.lineTo(-16, 6);
  ctx.fill();

  // Armored Black Body & Ridges
  ctx.fillStyle = "#111827";
  ctx.fillRect(-18, -10, 36, 20);
  ctx.fillStyle = "#374151";
  for (let rx = -12; rx <= 10; rx += 7) ctx.fillRect(rx, -7, 4, 14);

  // Snout & Glowing Yellow Eyes
  ctx.fillStyle = "#030712";
  ctx.fillRect(18, -7, 18, 14);
  ctx.fillStyle = "#facc15";
  ctx.fillRect(14, -6, 4, 3); ctx.fillRect(14, 3, 4, 3);
  ctx.restore();

  // HP Bar
  ctx.fillStyle = "#1e293b"; ctx.fillRect(cr.x - 22, cr.y - 22, 44, 5);
  ctx.fillStyle = "#ef4444"; ctx.fillRect(cr.x - 22, cr.y - 22, 44 * (cr.hp / cr.maxHp), 5);
}

// Swamp & Crocodile Audio
setInterval(() => {
  if (typeof bgmMuted !== "undefined" && bgmMuted) return;
  if (typeof screen === "undefined" || screen !== "PLAY" || !inSwamp) return;
  const swampNotes = [98.0, 110.0, 92.5, 82.4, 98.0, 73.4]; // Deep eerie swamp bass
  const freq = swampNotes[Math.floor(performance.now() / 500) % swampNotes.length];
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = "sawtooth"; o.frequency.value = freq;
  g.gain.setValueAtTime(0.03, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0005, audio.currentTime + 0.45);
  o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + 0.45);
}, 500);

// Enter / Exit Murkwater Swamp Gate (South Town Gate at x:800, y:1120)
window.addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (k === "f" && screen === "PLAY" && !dialog && !currentRoom) {
    if (area === "TOWN" && !inForest && !inSwamp && Math.hypot(p.x - 800, p.y - 1120) < 75) {
      inSwamp = true; p.x = 800; p.y = 110; spawnCrocs(); beep(180, "sawtooth", 0.25);
    } else if (inSwamp && Math.hypot(p.x - 800, p.y - 95) < 75) {
      inSwamp = false; p.x = 800; p.y = 1080; beep(420, "sine", 0.2);
    }
  }
  // Attack Crocodiles in Swamp with Space or E
  if (inSwamp && screen === "PLAY" && !dialog && (k === " " || k === "e")) {
    p.slash = 0.22; beep(290, "sawtooth", 0.12);
    crocs = crocs.filter(cr => {
      if (Math.hypot(cr.x - p.x, cr.y - p.y) < 85) {
        const dmg = k === "e" ? p.mdmg : p.dmg;
        cr.hp -= dmg;
        addFloat(cr.x, cr.y - 22, `-${dmg}`, "#a3e635");
        triggerShake(5);
        if (cr.hp <= 0) {
          p.gold += 15; addFloat(cr.x, cr.y - 10, "+15G CROC HIDE!", "#facc15");
          beep(900, "sine", 0.12); return false;
        }
      }
      return true;
    });
  }
});

// Override Map Drawing: Dense Forest + Murkwater Swamp + South Gate
const _prevDrawTown3 = drawTown;
drawTown = function(p, time) {
  // 1. MURKWATER SWAMP MAP
  if (inSwamp) {
    ctx.fillStyle = "#1a2e1a"; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    // Murky Toxic Pools & Mud Islands
    ctx.fillStyle = "#292524"; ctx.fillRect(740, 60, 120, 300); // North mud entrance
    const pools = [
      { x: 220, y: 260, w: 420, h: 280 }, { x: 960, y: 240, w: 460, h: 300 },
      { x: 200, y: 680, w: 500, h: 340 }, { x: 920, y: 660, w: 520, h: 360 }
    ];
    pools.forEach(pl => {
      ctx.fillStyle = "#365314"; ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
      ctx.strokeStyle = "#4d7c0f"; ctx.lineWidth = 6; ctx.strokeRect(pl.x, pl.y, pl.w, pl.h);
    });

    // Dead Twisted Swamp Trees
    for (let sx = 140; sx < 1500; sx += 220) {
      for (let sy = 180; sy < 1100; sy += 240) {
        if (Math.abs(sx - 800) < 100) continue;
        ctx.fillStyle = "#292524"; ctx.fillRect(sx - 5, sy - 20, 10, 35);
        ctx.fillRect(sx - 18, sy - 14, 36, 5);
      }
    }

    // Update & Draw Black Crocodiles
    crocs.forEach(cr => {
      cr.tail += 0.16; cr.biteCd = Math.max(0, cr.biteCd - 0.016);
      const dist = Math.hypot(p.x - cr.x, p.y - cr.y);
      if (dist < 420 && dist > 34) {
        const a = Math.atan2(p.y - cr.y, p.x - cr.x);
        cr.x += Math.cos(a) * cr.spd * 0.016; cr.y += Math.sin(a) * cr.spd * 0.016;
      } else if (dist <= 36 && cr.biteCd <= 0) {
        cr.biteCd = 1.1; p.hp = Math.max(0, p.hp - 12);
        addFloat(p.x, p.y - 24, "-12 CHOMP!", "#ef4444");
        beep(95, "sawtooth", 0.22); triggerShake(8);
        if (p.hp <= 0) screen = "OVER";
      }
      drawCrocodile(cr);
    });

    // North Exit Back to Oakhaven
    ctx.fillStyle = "#a3e635"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("▲ BACK TO OAKHAVEN TOWN [F]", 800, 95);
    ctx.textAlign = "left";
    drawWorldWeather("SWAMP", time);
    return;
  }

  // 2. DENSE WHISPERING FOREST (More Trees!)
  if (typeof inForest !== "undefined" && inForest) {
    _prevDrawTown3(p, time);
    for (let tx = 70; tx < 1540; tx += 85) {
      for (let ty = 70; ty < 1140; ty += 95) {
        if (Math.abs(tx - 800) < 95 || Math.abs(ty - 360) < 80 || Math.abs(tx - 1095) < 85) continue;
        ctx.fillStyle = "#451a03"; ctx.fillRect(tx - 5, ty + 12, 10, 15);
        ctx.fillStyle = "#065f46"; ctx.beginPath(); ctx.moveTo(tx, ty - 26); ctx.lineTo(tx - 22, ty + 14); ctx.lineTo(tx + 22, ty + 14); ctx.fill();
        ctx.fillStyle = "#10b981"; ctx.beginPath(); ctx.moveTo(tx, ty - 38); ctx.lineTo(tx - 16, ty - 4); ctx.lineTo(tx + 16, ty - 4); ctx.fill();
      }
    }
    drawWorldWeather("FOREST", time);
    return;
  }

  // 3. OAKHAVEN TOWN + SOUTH SWAMP GATE
  _prevDrawTown3(p, time);
  ctx.fillStyle = "#365314"; ctx.fillRect(725, 1135, 150, 32);
  ctx.strokeStyle = "#a3e635"; ctx.lineWidth = 2; ctx.strokeRect(725, 1135, 150, 32);
  ctx.fillStyle = "#ecfccb"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("▼ MURKWATER SWAMP", 800, 1155);
  if (Math.hypot(p.x - 800, p.y - 1120) < 75) {
    ctx.fillStyle = "#facc15"; ctx.fillText("[Press F to Enter Swamp]", 800, 1118);
  }
  ctx.textAlign = "left";
  drawWorldWeather("TOWN", time);
};

// World-space weather (stays fixed in world coordinates when walking!)
function drawWorldWeather(mode, time) {
  worldWeather.forEach(pt => {
    if (mode === "TOWN") {
      pt.x += 0.5; pt.y += 0.4;
      if (pt.x > WORLD_W) pt.x = 0; if (pt.y > WORLD_H) pt.y = 0;
      ctx.fillStyle = "rgba(251, 207, 232, 0.55)";
      ctx.fillRect(pt.x, pt.y, 4, 3);
    } else if (mode === "FOREST") {
      pt.x += Math.sin(time * 2 + pt.phase) * 0.5; pt.y -= 0.3;
      if (pt.y < 0) pt.y = WORLD_H;
      ctx.fillStyle = "rgba(250, 204, 21, 0.65)";
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
    } else if (mode === "SWAMP") {
      pt.x += 0.3; pt.y += Math.cos(time + pt.phase) * 0.3;
      if (pt.x > WORLD_W) pt.x = 0;
      ctx.fillStyle = "rgba(163, 230, 53, 0.35)";
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size * 1.4, 0, Math.PI * 2); ctx.fill();
    }
  });
}

// Disable old screen-locked particle movement from skins_atmos.js and add 24-Hour Day/Night Clock
drawMapAtmosphere = function() {
  if (typeof screen === "undefined" || screen !== "PLAY") return;
  gameHour = (gameHour + 0.004) % 24; // Advance in-game clock

  // Day / Sunset / Night Lighting Overlay
  let tint = null;
  if (gameHour >= 17 && gameHour < 19.5) tint = "rgba(234, 88, 12, 0.18)"; // Sunset
  else if (gameHour >= 19.5 || gameHour < 5.5) tint = "rgba(9, 13, 28, 0.48)"; // Night
  if (tint) {
    ctx.fillStyle = tint; ctx.fillRect(0, 0, 840, 520);
  }
  if (inSwamp) {
    const gloom = ctx.createRadialGradient(420, 260, 120, 420, 260, 460);
    gloom.addColorStop(0, "rgba(20, 83, 45, 0.05)");
    gloom.addColorStop(1, "rgba(5, 15, 10, 0.65)");
    ctx.fillStyle = gloom; ctx.fillRect(0, 0, 840, 520);
  }
};

// Show 24-Hour Clock & Active Map Name on HUD
const _prevDrawHUD3 = drawHUD;
drawHUD = function(p, areaLabel, wave, chapter, enemies) {
  const label = inSwamp ? "MURKWATER SWAMP" : (typeof inForest !== "undefined" && inForest ? "WHISPERING FOREST" : areaLabel);
  _prevDrawHUD3(p, label, wave, chapter, enemies);

  const hh = String(Math.floor(gameHour)).padStart(2, "0");
  const mm = String(Math.floor((gameHour % 1) * 60)).padStart(2, "0");
  const period = (gameHour >= 6 && gameHour < 18) ? "DAY" : "NIGHT";

  ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
  ctx.fillRect(545, 478, 283, 28);
  ctx.strokeStyle = "#facc15"; ctx.lineWidth = 1.5; ctx.strokeRect(545, 478, 283, 28);
  ctx.fillStyle = "#fef08a"; ctx.font = "bold 12px sans-serif";
  ctx.fillText(`TIME: ${hh}:${mm} (${period})  |  CROCS: ${crocs.length}`, 558, 496);
};
