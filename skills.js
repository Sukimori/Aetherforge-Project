function castNova(p, enemies, boom, addFloat, triggerShake) {
  if (p.mana < 40) return;
  p.mana -= 40;
  p.slash = 0.3;
  beep(420, "sawtooth", 0.25);
  boom(p.x, p.y, "#a855f7", 24);
  triggerShake(7);
  enemies.forEach(e => {
    if (Math.hypot(e.x - p.x, e.y - p.y) < 135 + e.r) {
      const dmg = Math.floor(p.dmg * 1.5);
      e.hp -= dmg;
      addFloat(e.x, e.y - 22, `-${dmg} NOVA!`, "#e879f9");
    }
  });
}

function drawDungeonExit(p, time) {
  // Exit portal on the left side of the dungeon (x: 110, y: 600)
  ctx.save();
  ctx.translate(110, 600);
  ctx.rotate(-time * 2);
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#7dd3fc";
  ctx.font = "bold 12px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("TOWN ESCAPE PORTAL", 110, 556);
  if (Math.hypot(p.x - 110, p.y - 600) < 70) {
    ctx.fillStyle = "#facc15";
    ctx.fillText("[Press F to Retreat to Town]", 110, 650);
  }
  ctx.textAlign = "left";
}
