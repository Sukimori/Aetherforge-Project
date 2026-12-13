let currentRoom = null; // null = outside, or house object

function enterRoom(house) {
  currentRoom = house;
  beep(520, "triangle", 0.15);
}

function exitRoom(p) {
  if (!currentRoom) return;
  p.x = currentRoom.x + currentRoom.w / 2;
  p.y = currentRoom.y + currentRoom.h + 24;
  currentRoom = null;
  beep(420, "triangle", 0.15);
}

function drawInterior(p, time, mouse) {
  // Dark void outside room
  ctx.fillStyle = "#090d16"; ctx.fillRect(0, 0, 840, 520);

  // Retro Wooden Floor Room (x: 170..670, y: 80..440)
  const rx = 170, ry = 80, rw = 500, rh = 360;
  ctx.fillStyle = "#78350f"; ctx.fillRect(rx, ry, rw, rh);
  ctx.strokeStyle = "#451a03"; ctx.lineWidth = 4;
  for (let y = ry; y < ry + rh; y += 24) {
    ctx.beginPath(); ctx.moveTo(rx, y); ctx.lineTo(rx + rw, y); ctx.stroke();
  }
  // Thick Stone/Timber Walls
  ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 12; ctx.strokeRect(rx, ry, rw, rh);

  // Retro Rug in Center
  ctx.fillStyle = currentRoom.roof; ctx.fillRect(rx + 150, ry + 110, 200, 130);
  ctx.strokeStyle = "#facc15"; ctx.lineWidth = 3; ctx.strokeRect(rx + 156, ry + 116, 188, 118);

  // Furniture: Shelves, Counter & Fireplace
  ctx.fillStyle = "#451a03";
  ctx.fillRect(rx + 25, ry + 20, 120, 36); // Bookshelf
  ctx.fillRect(rx + 355, ry + 20, 120, 36); // Supply Crates
  ctx.fillRect(rx + 160, ry + 95, 180, 26); // Shop/Room Counter

  // Animated Fireplace
  ctx.fillStyle = "#334155"; ctx.fillRect(rx + 215, ry + 6, 70, 28);
  ctx.fillStyle = Math.sin(time * 15) > 0 ? "#f97316" : "#facc15";
  ctx.beginPath(); ctx.arc(rx + 250, ry + 24, 11, 0, Math.PI * 2); ctx.fill();

  // Room Keeper NPC behind counter
  drawHuman(rx + 250, ry + 68, Math.PI / 2, false, 0, false, 0, currentRoom.roof, "#f59e0b", false);
  ctx.fillStyle = "#fef08a"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center";
  ctx.fillText(`${currentRoom.label} KEEPER`, rx + 250, ry + 45);
  if (Math.hypot(p.x - (rx + 250), p.y - (ry + 110)) < 75) {
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(currentRoom.isShop ? "[Press F to Open Shop]" : "[Press F to Rest & Heal]", rx + 250, ry + 145);
  }

  // Exit Mat at Bottom
  ctx.fillStyle = "#dc2626"; ctx.fillRect(rx + 215, ry + rh - 18, 70, 18);
  ctx.fillStyle = "#fff"; ctx.font = "bold 11px sans-serif";
  ctx.fillText("EXIT [F]", rx + 250, ry + rh - 5);
  ctx.textAlign = "left";
}

function updateInterior(p) {
  // Keep player inside room walls
  p.x = Math.max(195, Math.min(645, p.x));
  p.y = Math.max(135, Math.min(415, p.y));
}
