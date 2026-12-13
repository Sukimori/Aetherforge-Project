const heroSkins = [
  { name: "ROYAL KNIGHT", armor: "#3b82f6", cape: "#dc2626", spd: 230, dmg: 38, mdmg: 65 },
  { name: "SHADOW ASSASSIN", armor: "#6b21a8", cape: "#0f172a", spd: 310, dmg: 30, mdmg: 60 },
  { name: "SOLAR PALADIN", armor: "#eab308", cape: "#f8fafc", spd: 215, dmg: 45, mdmg: 70 },
  { name: "CRIMSON BERSERKER", armor: "#dc2626", cape: "#450a0a", spd: 255, dmg: 52, mdmg: 45 },
  { name: "FROST MAGE", armor: "#06b6d4", cape: "#1e3a8a", spd: 225, dmg: 26, mdmg: 95 },
  { name: "EMERALD RANGER", armor: "#10b981", cape: "#064e3b", spd: 285, dmg: 36, mdmg: 75 }
];

let skinIndex = 0;

// Ambient weather particles (petals, fireflies, dark embers)
const atmosParticles = Array.from({ length: 45 }, () => ({
  x: Math.random() * 840,
  y: Math.random() * 520,
  vx: (Math.random() - 0.5) * 30,
  vy: 15 + Math.random() * 25,
  size: 2 + Math.random() * 2.5,
  phase: Math.random() * Math.PI * 2
}));

// Override TAB to cycle through all 6 Skins
window.addEventListener("keydown", e => {
  if (e.key === "Tab") {
    e.preventDefault();
    if (typeof screen === "undefined" || screen !== "PLAY") return;
    skinIndex = (skinIndex + 1) % heroSkins.length;
    const sk = heroSkins[skinIndex];
    p.spd = sk.spd;
    p.dmg = sk.dmg;
    p.mdmg = sk.mdmg;
    if (typeof addFloat === "function") {
      addFloat(p.x, p.y - 32, `SKIN: ${sk.name}`, sk.armor);
    }
    beep(720, "triangle", 0.14);
  }
}, true);

// Apply selected skin colors to Player automatically
const _prevDrawHuman = drawHuman;
drawHuman = function(x, y, ang, moving, slashT, isDash, walkAnim, armorCol, capeCol, hasSword) {
  if (armorCol === undefined) {
    const sk = heroSkins[skinIndex];
    armorCol = sk.armor;
    capeCol = sk.cape;
  }
  _prevDrawHuman(x, y, ang, moving, slashT, isDash, walkAnim, armorCol, capeCol, hasSword);
};

// Draw unique atmosphere & mood overlay per map
function drawMapAtmosphere() {
  if (typeof screen === "undefined" || screen === "MENU" || screen === "HELP") return;
  const t = performance.now() * 0.003;

  // 1. INSIDE HOUSE / SHOP (Warm Cozy Hearth Glow)
  if (typeof currentRoom !== "undefined" && currentRoom) {
    const warm = ctx.createRadialGradient(420, 120, 30, 420, 260, 420);
    warm.addColorStop(0, "rgba(251, 146, 60, 0.14)");
    warm.addColorStop(1, "rgba(9, 13, 22, 0.45)");
    ctx.fillStyle = warm; ctx.fillRect(0, 0, 840, 520);
    return;
  }

  // 2. WHISPERING FOREST (Calm, Mystical & Fireflies)
  if (typeof inForest !== "undefined" && inForest) {
    ctx.fillStyle = "rgba(6, 78, 59, 0.18)";
    ctx.fillRect(0, 0, 840, 520);
    atmosParticles.forEach(pt => {
      pt.x += Math.sin(t + pt.phase) * 0.6;
      pt.y -= 0.4;
      if (pt.y < 0) pt.y = 520;
      const glow = 0.4 + Math.sin(t * 2 + pt.phase) * 0.4;
      ctx.fillStyle = `rgba(250, 204, 21, ${glow})`;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
    });
    return;
  }

  // 3. OAKHAVEN TOWN (Bright, Peaceful & Floating Blossoms)
  if (area === "TOWN") {
    const sun = ctx.createLinearGradient(0, 0, 840, 520);
    sun.addColorStop(0, "rgba(254, 240, 138, 0.14)");
    sun.addColorStop(1, "rgba(14, 165, 233, 0.05)");
    ctx.fillStyle = sun; ctx.fillRect(0, 0, 840, 520);

    atmosParticles.forEach(pt => {
      pt.x += 0.7 + Math.sin(t + pt.phase) * 0.4;
      pt.y += 0.6;
      if (pt.x > 840) pt.x = 0;
      if (pt.y > 520) pt.y = 0;
      ctx.fillStyle = "rgba(251, 207, 232, 0.55)"; // Soft pink blossoms
      ctx.fillRect(pt.x, pt.y, 3.5, 2.5);
    });
    return;
  }

  // 4. SHADOW RIFT DUNGEON (Gloomy, Dark Vignette & Rising Embers)
  if (area === "DUNGEON") {
    const gloom = ctx.createRadialGradient(420, 260, 140, 420, 260, 480);
    gloom.addColorStop(0, "rgba(88, 28, 135, 0.08)");
    gloom.addColorStop(1, "rgba(9, 5, 18, 0.68)");
    ctx.fillStyle = gloom; ctx.fillRect(0, 0, 840, 520);

    atmosParticles.forEach(pt => {
      pt.x += Math.sin(t * 1.5 + pt.phase) * 0.5;
      pt.y -= 1.2;
      if (pt.y < 0) pt.y = 520;
      ctx.fillStyle = "rgba(239, 68, 68, 0.55)"; // Dark red embers
      ctx.fillRect(pt.x, pt.y, 3, 3);
    });
  }
}

// Hook atmosphere rendering right before HUD
const _prevDrawHUD = drawHUD;
drawHUD = function(p, areaLabel, wave, chapter, enemies) {
  drawMapAtmosphere();
  _prevDrawHUD(p, areaLabel, wave, chapter, enemies);
  // Show active Skin badge in bottom-left corner
  const sk = heroSkins[skinIndex];
  ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
  ctx.fillRect(12, 478, 250, 28);
  ctx.strokeStyle = sk.armor; ctx.lineWidth = 1.5; ctx.strokeRect(12, 478, 250, 28);
  ctx.fillStyle = "#f8fafc"; ctx.font = "bold 11px sans-serif";
  ctx.fillText(`Skin: ${sk.name} [TAB]`, 22, 496);
};
