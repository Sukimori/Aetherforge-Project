const WORLD_W = 1600, WORLD_H = 1200;

const townHouses = [
  // North District (4 Shops & Houses)
  { x: 140, y: 120, w: 190, h: 130, roof: "#991b1b", label: "OAKHAVEN INN", isShop: false },
  { x: 370, y: 120, w: 180, h: 130, roof: "#1d4ed8", label: "POTION SHOP", isShop: true },
  { x: 960, y: 120, w: 210, h: 140, roof: "#b45309", label: "BLACKSMITH FORGE", isShop: true },
  { x: 1210, y: 120, w: 190, h: 130, roof: "#4338ca", label: "MAGE GUILD", isShop: true },
  // South-East District (Elder & Library)
  { x: 960, y: 760, w: 190, h: 140, roof: "#0f766e", label: "GRAND LIBRARY", isShop: false },
  { x: 1190, y: 760, w: 230, h: 150, roof: "#065f46", label: "ELDER'S MANOR", isShop: false }
];

// Retro Open-Air Market Stalls (South-West District)
const marketStalls = [
  { x: 160, y: 740, col1: "#dc2626", col2: "#fef08a", name: "FRUIT STALL", item: "Fresh Apples" },
  { x: 330, y: 740, col1: "#2563eb", col2: "#f8fafc", name: "FISH & BREAD", item: "Grilled Trout" },
  { x: 500, y: 740, col1: "#16a34a", col2: "#fef08a", name: "HERB MARKET", item: "Healing Herbs" },
  { x: 160, y: 920, col1: "#9333ea", col2: "#f8fafc", name: "SILK & CLOTH", item: "Royal Silk" },
  { x: 330, y: 920, col1: "#d97706", col2: "#fef08a", name: "SPICE BAZAAR", item: "Golden Spices" },
  { x: 500, y: 920, col1: "#0891b2", col2: "#f8fafc", name: "RELIC TRADER", item: "Ancient Runes" }
];

const portalPos = { x: 1510, y: 600 };

function resolveTownCollision(p) {
  townHouses.forEach(h => {
    const body = { x: h.x + 10, y: h.y + 40, w: h.w - 20, h: h.h - 40 };
    const cx = Math.max(body.x, Math.min(p.x, body.x + body.w));
    const cy = Math.max(body.y, Math.min(p.y, body.y + body.h));
    const dx = p.x - cx, dy = p.y - cy, dist = Math.hypot(dx, dy);
    if (dist < p.r) {
      const ang = dist === 0 ? 0 : Math.atan2(dy, dx);
      p.x = cx + Math.cos(ang) * p.r; p.y = cy + Math.sin(ang) * p.r;
    }
  });
  marketStalls.forEach(s => {
    const cx = Math.max(s.x, Math.min(p.x, s.x + 110));
    const cy = Math.max(s.y, Math.min(p.y, s.y + 65));
    const dx = p.x - cx, dy = p.y - cy, dist = Math.hypot(dx, dy);
    if (dist < p.r) {
      const ang = dist === 0 ? 0 : Math.atan2(dy, dx);
      p.x = cx + Math.cos(ang) * p.r; p.y = cy + Math.sin(ang) * p.r;
    }
  });
  const fdx = p.x - 800, fdy = p.y - 600, fdist = Math.hypot(fdx, fdy);
  if (fdist < 52 + p.r) {
    const a = Math.atan2(fdy, fdx);
    p.x = 800 + Math.cos(a) * (52 + p.r); p.y = 600 + Math.sin(a) * (52 + p.r);
  }
}

function drawTown(p, time) {
  // Retro 16-bit Grass & Pixel Tufts
  ctx.fillStyle = "#15803d"; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  ctx.fillStyle = "#166534";
  for (let gx = 40; gx < WORLD_W; gx += 64) {
    for (let gy = 40; gy < WORLD_H; gy += 64) {
      ctx.fillRect(gx, gy, 8, 4); ctx.fillRect(gx + 24, gy + 32, 6, 4);
    }
  }
  ctx.strokeStyle = "#052e16"; ctx.lineWidth = 24; ctx.strokeRect(12, 12, WORLD_W - 24, WORLD_H - 24);

  // Retro Cobblestone Roads with Curbs
  const drawRoad = (x, y, w, h) => {
    ctx.fillStyle = "#334155"; ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
    ctx.fillStyle = "#64748b"; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#475569";
    for (let rx = x + 8; rx < x + w - 12; rx += 28) {
      for (let ry = y + 8; ry < y + h - 12; ry += 24) ctx.fillRect(rx, ry, 18, 12);
    }
  };
  drawRoad(750, 80, 100, 1040);   // Main North-South Road
  drawRoad(100, 550, 1420, 100);  // Main East-West Road
  drawRoad(120, 270, 1320, 55);   // North Street
  drawRoad(120, 680, 540, 350);   // Grand Market Cobblestone Plaza
  drawRoad(940, 920, 480, 55);    // South-East Street

  // Market Sign Banner
  ctx.fillStyle = "#78350f"; ctx.fillRect(280, 662, 220, 26);
  ctx.strokeStyle = "#facc15"; ctx.lineWidth = 2; ctx.strokeRect(280, 662, 220, 26);
  ctx.fillStyle = "#fef08a"; ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("★ OAKHAVEN GRAND MARKET ★", 390, 679);

  // Draw Market Stalls (Striped Retro Awnings + Crates)
  marketStalls.forEach(s => {
    ctx.fillStyle = "#78350f"; ctx.fillRect(s.x, s.y + 35, 110, 30); // Wooden counter
    // Striped Canopy
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 === 0 ? s.col1 : s.col2;
      ctx.fillRect(s.x + i * 22, s.y, 22, 36);
    }
    ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 2; ctx.strokeRect(s.x, s.y, 110, 65);
    ctx.fillStyle = "#fff"; ctx.font = "bold 10px sans-serif";
    ctx.fillText(s.name, s.x + 55, s.y - 6);
    if (Math.hypot(p.x - (s.x + 55), p.y - (s.y + 75)) < 55) {
      ctx.fillStyle = "#38bdf8"; ctx.fillText("[F] Browse Goods", s.x + 55, s.y + 82);
    }
  });

  // Draw Enterable Houses & Shops
  townHouses.forEach(h => {
    ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(h.x + 14, h.y + 46, h.w - 14, h.h - 36);
    ctx.fillStyle = "#e2e8f0"; ctx.fillRect(h.x + 10, h.y + 40, h.w - 20, h.h - 40);
    ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 2; ctx.strokeRect(h.x + 10, h.y + 40, h.w - 20, h.h - 40);
    // Retro Windows
    ctx.fillStyle = "#fef08a"; ctx.fillRect(h.x + 24, h.y + 62, 18, 18); ctx.fillRect(h.x + h.w - 42, h.y + 62, 18, 18);
    // Enterable Door
    const doorX = h.x + h.w / 2, doorY = h.y + h.h;
    ctx.fillStyle = "#451a03"; ctx.fillRect(doorX - 15, doorY - 40, 30, 40);
    ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(doorX + 8, doorY - 20, 2.5, 0, Math.PI * 2); ctx.fill();
    // Roof
    ctx.fillStyle = h.roof;
    ctx.beginPath(); ctx.moveTo(h.x, h.y + 44); ctx.lineTo(h.x + h.w / 2, h.y); ctx.lineTo(h.x + h.w, h.y + 44); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "bold 11px sans-serif";
    ctx.fillText(h.label, doorX, h.y + 32);

    if (Math.hypot(p.x - doorX, p.y - doorY) < 48) {
      ctx.fillStyle = "#4ade80"; ctx.font = "bold 12px sans-serif";
      ctx.fillText("[Press F to Enter]", doorX, doorY + 18);
    }
  });

  // Central Fountain
  ctx.fillStyle = "#475569"; ctx.beginPath(); ctx.arc(800, 600, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#0ea5e9"; ctx.beginPath(); ctx.arc(800, 600, 40 + Math.sin(time * 4) * 3, 0, Math.PI * 2); ctx.fill();

  // East Rift Portal
  ctx.save(); ctx.translate(portalPos.x, portalPos.y); ctx.rotate(time * 2);
  ctx.strokeStyle = "#a855f7"; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 1.5); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#e879f9"; ctx.font = "bold 13px sans-serif";
  ctx.fillText("SHADOW RIFT PORTAL", portalPos.x, portalPos.y - 48);

  drawNPCs(p);

  if (Math.hypot(p.x - portalPos.x, p.y - portalPos.y) < 70) {
    ctx.fillStyle = "#e879f9"; ctx.font = "bold 14px sans-serif";
    ctx.fillText("[Press F to Enter Shadow Rift]", portalPos.x, portalPos.y + 58);
  }
  ctx.textAlign = "left";
}
