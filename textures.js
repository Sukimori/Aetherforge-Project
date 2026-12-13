function makeTex(w, h, drawFn) {
  const oc = document.createElement("canvas");
  oc.width = w; oc.height = h;
  drawFn(oc.getContext("2d"), w, h);
  return ctx.createPattern(oc, "repeat");
}

const grassTex = makeTex(64, 64, (g) => {
  g.fillStyle = "#14532d"; g.fillRect(0, 0, 64, 64);
  g.fillStyle = "#166534"; g.fillRect(8, 12, 4, 6); g.fillRect(42, 38, 4, 6);
  g.fillStyle = "#22c55e"; g.fillRect(24, 48, 2, 4); g.fillRect(52, 16, 2, 4);
  g.fillStyle = "#facc15"; g.fillRect(14, 44, 2, 2); // Tiny wildflower
});

const stoneTex = makeTex(48, 48, (g) => {
  g.fillStyle = "#475569"; g.fillRect(0, 0, 48, 48);
  g.fillStyle = "#334155"; g.fillRect(2, 2, 20, 20); g.fillRect(26, 26, 20, 20);
  g.fillStyle = "#64748b"; g.fillRect(26, 2, 20, 20); g.fillRect(2, 26, 20, 20);
});

const dungeonTex = makeTex(64, 64, (g) => {
  g.fillStyle = "#181028"; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = "rgba(168, 85, 247, 0.14)"; g.lineWidth = 1.5;
  g.strokeRect(2, 2, 60, 60);
  g.fillStyle = "rgba(88, 28, 135, 0.25)"; g.fillRect(12, 12, 16, 16); g.fillRect(38, 38, 14, 14);
});

// Auto-apply textures on top of flat backgrounds
const _origDrawTown = drawTown;
drawTown = function(p, time) {
  _origDrawTown(p, time);
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = grassTex; ctx.fillRect(24, 24, WORLD_W - 48, WORLD_H - 48);
  ctx.fillStyle = stoneTex;
  ctx.fillRect(750, 80, 100, 1040);
  ctx.fillRect(100, 550, 1420, 100);
  ctx.restore();
  // Re-draw crisp buildings, fountain, portal & NPCs on top of textured ground
  townHouses.forEach(h => {
    ctx.fillStyle = "#cbd5e1"; ctx.fillRect(h.x + 10, h.y + 40, h.w - 20, h.h - 40);
    ctx.strokeStyle = "#334155"; ctx.lineWidth = 2; ctx.strokeRect(h.x + 10, h.y + 40, h.w - 20, h.h - 40);
    ctx.fillStyle = "#fef08a"; ctx.fillRect(h.x + 24, h.y + 62, 18, 18); ctx.fillRect(h.x + h.w - 42, h.y + 62, 18, 18);
    ctx.fillStyle = "#451a03"; ctx.fillRect(h.x + h.w / 2 - 14, h.y + h.h - 38, 28, 38);
    ctx.fillStyle = h.roof;
    ctx.beginPath(); ctx.moveTo(h.x, h.y + 44); ctx.lineTo(h.x + h.w / 2, h.y); ctx.lineTo(h.x + h.w, h.y + 44); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(h.label, h.x + h.w / 2, h.y + 32); ctx.textAlign = "left";
  });
  ctx.fillStyle = "#64748b"; ctx.beginPath(); ctx.arc(800, 600, 55, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#0ea5e9"; ctx.beginPath(); ctx.arc(800, 600, 42 + Math.sin(time * 4) * 3, 0, Math.PI * 2); ctx.fill();
  drawNPCs(p);
};
