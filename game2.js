let inForest = false;
let playerClass = "KNIGHT"; // KNIGHT or ASSASSIN
let forestChestOpened = false;

const rangerLyra = {
  name: "Ranger Lyra", x: 920, y: 540, vx: 45, vy: 0, walkT: 0, ang: 0,
  armor: "#10b981", cape: "#064e3b",
  lines: ["RANGER LYRA", "Welcome to Whispering Forest! Watch out for the Shadow Rift to the east.\nCheck the ancient treasure chest by the river if you haven't yet!"]
};

// Switch Character Class with TAB
window.addEventListener("keydown", e => {
  if (e.key === "Tab") {
    e.preventDefault();
    if (screen !== "PLAY") return;
    if (playerClass === "KNIGHT") {
      playerClass = "ASSASSIN";
      p.spd = 310; p.dmg = 28;
      addFloat(p.x, p.y - 30, "CLASS: SHADOW ASSASSIN!", "#c084fc");
    } else {
      playerClass = "KNIGHT";
      p.spd = 230; p.dmg = 38;
      addFloat(p.x, p.y - 30, "CLASS: ROYAL KNIGHT!", "#38bdf8");
    }
    beep(680, "triangle", 0.15);
  }

  // Enter / Exit Whispering Forest Gate (North Town Gate at x:800, y:85)
  if (e.key.toLowerCase() === "f" && screen === "PLAY" && !dialog && !currentRoom) {
    if (area === "TOWN" && !inForest && Math.hypot(p.x - 800, p.y - 85) < 75) {
      inForest = true; p.x = 800; p.y = 1100; beep(520, "sine", 0.2);
    } else if (inForest) {
      if (Math.hypot(p.x - 800, p.y - 1120) < 75) {
        inForest = false; p.x = 800; p.y = 120; beep(440, "sine", 0.2);
      } else if (Math.hypot(p.x - rangerLyra.x, p.y - rangerLyra.y) < 70) {
        dialog = rangerLyra.lines; beep(600, "sine", 0.1);
      } else if (!forestChestOpened && Math.hypot(p.x - 1220, p.y - 360) < 65) {
        forestChestOpened = true; p.gold += 50;
        dialog = ["ANCIENT CHEST", "You opened the hidden forest chest and found 50 Gold!"];
        beep(950, "triangle", 0.25);
      }
    }
  }
});

// Hook into drawTown to add North Gate & Whispering Forest Map
const _baseDrawTown = drawTown;
drawTown = function(p, time) {
  if (!inForest) {
    _baseDrawTown(p, time);
    // North Forest Gate Sign
    ctx.fillStyle = "#065f46"; ctx.fillRect(730, 32, 140, 32);
    ctx.strokeStyle = "#34d399"; ctx.lineWidth = 2; ctx.strokeRect(730, 32, 140, 32);
    ctx.fillStyle = "#a7f3d0"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("▲ WHISPERING FOREST", 800, 52);
    if (Math.hypot(p.x - 800, p.y - 85) < 75) {
      ctx.fillStyle = "#facc15"; ctx.fillText("[Press F to Enter Forest]", 800, 82);
    }
    ctx.textAlign = "left";
    return;
  }

  // Draw Whispering Forest Map
  ctx.fillStyle = "#064e3b"; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  // Winding Blue River
  ctx.fillStyle = "#0284c7"; ctx.fillRect(1050, 0, 90, WORLD_H);
  ctx.fillStyle = "#78350f"; ctx.fillRect(1040, 540, 110, 80); // Wooden Bridge

  // Dirt Forest Trail
  ctx.fillStyle = "#713f12"; ctx.fillRect(760, 340, 80, 820); ctx.fillRect(420, 340, 820, 70);

  // Pine Trees
  for (let tx = 100; tx < 1500; tx += 150) {
    for (let ty = 100; ty < 1100; ty += 170) {
      if (Math.abs(tx - 800) < 110 || Math.abs(ty - 360) < 90 || Math.abs(tx - 1095) < 90) continue;
      ctx.fillStyle = "#451a03"; ctx.fillRect(tx - 6, ty + 14, 12, 18);
      ctx.fillStyle = "#047857"; ctx.beginPath(); ctx.moveTo(tx, ty - 28); ctx.lineTo(tx - 24, ty + 16); ctx.lineTo(tx + 24, ty + 16); ctx.fill();
      ctx.fillStyle = "#10b981"; ctx.beginPath(); ctx.moveTo(tx, ty - 42); ctx.lineTo(tx - 18, ty - 4); ctx.lineTo(tx + 18, ty - 4); ctx.fill();
    }
  }

  // Treasure Chest
  ctx.fillStyle = forestChestOpened ? "#475569" : "#d97706";
  ctx.fillRect(1200, 345, 36, 26);
  ctx.strokeStyle = "#facc15"; ctx.lineWidth = 2; ctx.strokeRect(1200, 345, 36, 26);

  // Update & Draw Ranger Lyra
  rangerLyra.x += rangerLyra.vx * 0.016; rangerLyra.walkT += 0.016;
  if (rangerLyra.x < 780 || rangerLyra.x > 1010) rangerLyra.vx *= -1;
  drawHuman(rangerLyra.x, rangerLyra.y, rangerLyra.vx > 0 ? 0 : Math.PI, true, 0, false, rangerLyra.walkT, rangerLyra.armor, rangerLyra.cape, false);
  ctx.fillStyle = "#fef08a"; ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center";
  ctx.fillText(rangerLyra.name, rangerLyra.x, rangerLyra.y - 32);
  if (Math.hypot(p.x - rangerLyra.x, p.y - rangerLyra.y) < 70) {
    ctx.fillStyle = "#38bdf8"; ctx.fillText("[Press F to Talk]", rangerLyra.x, rangerLyra.y - 48);
  }

  // South Exit Back to Oakhaven
  ctx.fillStyle = "#38bdf8"; ctx.fillText("▼ BACK TO OAKHAVEN TOWN [F]", 800, 1140);
  ctx.textAlign = "left";
};

// Hook into drawHuman so Player Armor changes when switching Class
const _baseDrawHuman = drawHuman;
drawHuman = function(x, y, ang, moving, slashT, isDash, walkAnim, armorCol, capeCol, hasSword) {
  if (armorCol === undefined && playerClass === "ASSASSIN") {
    armorCol = "#7e22ce"; capeCol = "#1e1b4b";
  }
  _baseDrawHuman(x, y, ang, moving, slashT, isDash, walkAnim, armorCol, capeCol, hasSword);
};
