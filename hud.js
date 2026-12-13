function drawHUD(p, area, wave, chapter, enemies) {
  // Top Bar
  ctx.fillStyle = "rgba(15,23,42,0.88)"; ctx.fillRect(12, 12, 650, 36);
  ctx.strokeStyle = "#334155"; ctx.lineWidth = 1; ctx.strokeRect(12, 12, 650, 36);

  ctx.fillStyle = "#ef4444"; ctx.fillRect(22, 22, 120 * (Math.max(0, p.hp) / p.maxHp), 16);
  ctx.fillStyle = "#3b82f6"; ctx.fillRect(152, 22, 100 * (p.mana / 100), 16);
  ctx.fillStyle = "#fff"; ctx.font = "bold 12px sans-serif";
  ctx.fillText(`HP: ${Math.max(0, p.hp)}`, 28, 34);
  ctx.fillText(`MP: ${Math.floor(p.mana)}`, 158, 34);
  ctx.fillText(`Gold: ${p.gold}G  |  ${area}  |  Wave: ${wave}  |  Ch.${chapter}  |  [ESC] Pause`, 268, 34);

  // Minimap (Top-Right Corner)
  const mw = 150, mh = 112, mx = 678, my = 12;
  ctx.fillStyle = "rgba(9, 13, 22, 0.85)"; ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 1.5; ctx.strokeRect(mx, my, mw, mh);

  const sx = mw / WORLD_W, sy = mh / WORLD_H;
  if (area === "TOWN") {
    ctx.fillStyle = "#64748b";
    townHouses.forEach(h => ctx.fillRect(mx + h.x * sx, my + h.y * sy, h.w * sx, h.h * sy));
    // NPC dots (Yellow)
    ctx.fillStyle = "#facc15";
    townNPCs.forEach(n => { ctx.beginPath(); ctx.arc(mx + n.x * sx, my + n.y * sy, 2.2, 0, Math.PI * 2); ctx.fill(); });
    // Portal dot (Purple)
    ctx.fillStyle = "#e879f9";
    ctx.beginPath(); ctx.arc(mx + portalPos.x * sx, my + portalPos.y * sy, 3.5, 0, Math.PI * 2); ctx.fill();
  } else {
    // Enemy dots (Red)
    ctx.fillStyle = "#ef4444";
    enemies.forEach(e => { ctx.beginPath(); ctx.arc(mx + e.x * sx, my + e.y * sy, 2.5, 0, Math.PI * 2); ctx.fill(); });
  }

  // Player dot (Cyan)
  ctx.fillStyle = "#38bdf8";
  ctx.beginPath(); ctx.arc(mx + p.x * sx, my + p.y * sy, 3.5, 0, Math.PI * 2); ctx.fill();
}
