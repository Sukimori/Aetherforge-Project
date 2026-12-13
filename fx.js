let floatTexts = [];
let screenShake = 0;

function addFloat(x, y, text, color) {
  floatTexts.push({ x, y, text, color, life: 0.9 });
}

function triggerShake(amount = 6) {
  screenShake = amount;
}

function updateFX(dt) {
  screenShake = Math.max(0, screenShake - dt * 35);
  floatTexts = floatTexts.filter(ft => {
    ft.y -= 38 * dt;
    ft.life -= dt;
    return ft.life > 0;
  });
}

function drawFXWorld() {
  ctx.font = "bold 14px sans-serif";
  ctx.textAlign = "center";
  floatTexts.forEach(ft => {
    ctx.globalAlpha = Math.min(1, ft.life * 1.5);
    ctx.fillStyle = "#090d16";
    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  });
  ctx.globalAlpha = 1;
  ctx.textAlign = "left";
}

function drawCrosshair(mouse, area, screen) {
  if (screen !== "PLAY" || area !== "DUNGEON") return;
  ctx.save();
  ctx.translate(mouse.x, mouse.y);
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-17, 0); ctx.lineTo(-7, 0);
  ctx.moveTo(7, 0); ctx.lineTo(17, 0);
  ctx.moveTo(0, -17); ctx.lineTo(0, -7);
  ctx.moveTo(0, 7); ctx.lineTo(0, 17);
  ctx.stroke();
  ctx.restore();
}
