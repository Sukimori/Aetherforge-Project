const menuStars = Array.from({ length: 35 }, () => ({
  x: Math.random() * 840, y: Math.random() * 520,
  r: 1 + Math.random() * 2.5, spd: 12 + Math.random() * 25
}));

function drawBtn(x, y, w, h, text, bg, hoverBg, mouse) {
  const isHover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  ctx.fillStyle = isHover ? hoverBg : bg;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = isHover ? 2.5 : 1;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = "#090d16"; ctx.font = "bold 17px sans-serif"; ctx.textAlign = "center";
  ctx.fillText(text, x + w / 2, y + h / 2 + 6);
  ctx.textAlign = "left";
  return isHover;
}

function drawMainMenu(time, walkAnim, mouse) {
  // Gradient background & floating magic embers
  const grad = ctx.createLinearGradient(0, 0, 0, 520);
  grad.addColorStop(0, "#090d16"); grad.addColorStop(1, "#1e1b4b");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 840, 520);

  menuStars.forEach(s => {
    s.y -= s.spd * 0.016; if (s.y < 0) s.y = 520;
    ctx.fillStyle = "rgba(56, 189, 248, 0.45)";
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  });

  // Animated Knight & Glowing Aura
  ctx.strokeStyle = "rgba(56, 189, 248, 0.25)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(420, 145, 42 + Math.sin(time * 3) * 4, 0, Math.PI * 2); ctx.stroke();
  drawHuman(420, 145, 0, true, 0, false, walkAnim);

  // Title & Subtitle
  ctx.textAlign = "center";
  ctx.fillStyle = "#38bdf8"; ctx.font = "bold 42px sans-serif";
  ctx.fillText("AETHERFORGE", 420, 232);
  ctx.fillStyle = "#facc15"; ctx.font = "bold 18px sans-serif";
  ctx.fillText("CHRONICLES OF OAKHAVEN", 420, 258);
  ctx.fillStyle = "#94a3b8"; ctx.font = "13px sans-serif";
  ctx.fillText("100% Procedural HTML5 Action RPG — Zero External Assets", 420, 284);

  drawBtn(300, 315, 240, 48, "START ADVENTURE", "#22c55e", "#4ade80", mouse);
  drawBtn(300, 378, 240, 44, "HOW TO PLAY [H]", "#38bdf8", "#7dd3fc", mouse);
  ctx.textAlign = "left";
}

function drawHowToPlay(mouse) {
  ctx.fillStyle = "rgba(9, 13, 22, 0.94)"; ctx.fillRect(140, 80, 560, 360);
  ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2; ctx.strokeRect(140, 80, 560, 360);
  ctx.textAlign = "center"; ctx.fillStyle = "#facc15"; ctx.font = "bold 24px sans-serif";
  ctx.fillText("ADVENTURER'S GUIDE", 420, 125);

  ctx.fillStyle = "#e2e8f0"; ctx.font = "15px sans-serif";
  const lines = [
    "• Talk to Elder Rowan [F] in Oakhaven Town to follow the story.",
    "• Visit Blacksmith Garrick [F] to upgrade Sword, Magic & HP.",
    "• Step into the East Rift Portal [F] to battle Shadow Beasts.",
    "• Controls: WASD (Move), Left Click (Sword), Right Click (Fireball), Shift (Dash)."
  ];
  lines.forEach((l, i) => ctx.fillText(l, 420, 175 + i * 36));
  drawBtn(320, 355, 200, 44, "BACK TO MENU", "#f59e0b", "#fbbf24", mouse);
  ctx.textAlign = "left";
}

function drawPauseMenu(mouse) {
  ctx.fillStyle = "rgba(9, 13, 22, 0.85)"; ctx.fillRect(0, 0, 840, 520);
  ctx.textAlign = "center"; ctx.fillStyle = "#38bdf8"; ctx.font = "bold 36px sans-serif";
  ctx.fillText("GAME PAUSED", 420, 180);
  drawBtn(310, 225, 220, 46, "RESUME [ESC]", "#22c55e", "#4ade80", mouse);
  drawBtn(310, 288, 220, 46, "MAIN MENU", "#ef4444", "#f87171", mouse);
  ctx.textAlign = "left";
}

function drawShopMenu(p, mouse) {
  ctx.fillStyle = "rgba(9, 13, 22, 0.9)"; ctx.fillRect(0, 0, 840, 520);
  ctx.textAlign = "center"; ctx.fillStyle = "#facc15"; ctx.font = "bold 28px sans-serif";
  ctx.fillText("BLACKSMITH GARRICK'S FORGE", 420, 135);
  ctx.fillStyle = "#e2e8f0"; ctx.font = "16px sans-serif";
  ctx.fillText(`Your Gold: ${p.gold}G`, 420, 170);

  drawBtn(210, 195, 420, 44, `[1] +12 Sword Damage (15G) — Now: ${p.dmg}`, "#38bdf8", "#7dd3fc", mouse);
  drawBtn(210, 252, 420, 44, `[2] +20 Fireball Damage (15G) — Now: ${p.mdmg}`, "#f97316", "#fb923c", mouse);
  drawBtn(210, 309, 420, 44, `[3] Heal +50 HP (10G) — Now: ${p.hp}/${p.maxHp}`, "#22c55e", "#4ade80", mouse);
  drawBtn(310, 380, 220, 46, "LEAVE FORGE [F]", "#94a3b8", "#cbd5e1", mouse);
  ctx.textAlign = "left";
}

function drawGameOverMenu(score, wave, mouse) {
  ctx.fillStyle = "rgba(9, 13, 22, 0.9)"; ctx.fillRect(0, 0, 840, 520);
  ctx.textAlign = "center"; ctx.fillStyle = "#ef4444"; ctx.font = "bold 42px sans-serif";
  ctx.fillText("YOU HAVE FALLEN!", 420, 200);
  ctx.fillStyle = "#fff"; ctx.font = "18px sans-serif";
  ctx.fillText(`Final Score: ${score}  |  Reached Wave: ${wave}`, 420, 242);
  drawBtn(310, 285, 220, 48, "TRY AGAIN [R]", "#38bdf8", "#7dd3fc", mouse);
  drawBtn(310, 348, 220, 44, "MAIN MENU", "#94a3b8", "#cbd5e1", mouse);
  ctx.textAlign = "left";
}
