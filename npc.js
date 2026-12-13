const townNPCs = [
  { name: "Elder Rowan", x: 1200, y: 960, vx: 0, vy: 0, walkT: 0, ang: 1.5, armor: "#8b5cf6", cape: "#4c1d95", role: "ELDER", roam: false },
  { name: "Blacksmith Garrick", x: 1190, y: 340, vx: 0, vy: 0, walkT: 0, ang: 1.5, armor: "#f59e0b", cape: "#78350f", role: "SMITH", roam: false },
  { name: "Guard Marcus", x: 1410, y: 520, vx: 0, vy: 55, walkT: 0, ang: 1.5, armor: "#64748b", cape: "#1e3a8a", role: "VILLAGER", roam: true, minX: 1380, maxX: 1440, minY: 460, maxY: 740, lines: ["GUARD MARCUS", "Stay sharp! Monsters from the Shadow Rift try to slip through this gate."] },
  { name: "Villager Clara", x: 520, y: 600, vx: 60, vy: 0, walkT: 0, ang: 0, armor: "#ec4899", cape: "#831843", role: "VILLAGER", roam: true, minX: 320, maxX: 720, minY: 560, maxY: 640, lines: ["VILLAGER CLARA", "Oakhaven is huge! Visit the Blacksmith in the northeast before fighting."] },
  { name: "Merchant Toby", x: 800, y: 420, vx: 0, vy: 50, walkT: 0, ang: 1.5, armor: "#10b981", cape: "#064e3b", role: "VILLAGER", roam: true, minX: 760, maxX: 840, minY: 220, maxY: 500, lines: ["MERCHANT TOBY", "Business is booming ever since a brave Knight arrived in town!"] },
  { name: "Scout Elena", x: 520, y: 980, vx: 65, vy: 0, walkT: 0, ang: 0, armor: "#06b6d4", cape: "#164e63", role: "VILLAGER", roam: true, minX: 300, maxX: 740, minY: 940, maxY: 1020, lines: ["SCOUT ELENA", "Rumors say a terrifying Rift General commands Wave 3!"] }
];

function updateNPCs(dt, p, isPaused) {
  if (isPaused) return;
  townNPCs.forEach(n => {
    if (!n.roam) return;
    // Stop walking if player is standing close to chat
    if (Math.hypot(p.x - n.x, p.y - n.y) < 70) {
      n.ang = Math.atan2(p.y - n.y, p.x - n.x);
      return;
    }
    n.x += n.vx * dt;
    n.y += n.vy * dt;
    n.walkT += dt;
    if (n.x < n.minX || n.x > n.maxX) n.vx *= -1;
    if (n.y < n.minY || n.y > n.maxY) n.vy *= -1;
    n.ang = Math.atan2(n.vy, n.vx);
  });
}

function drawNPCs(p) {
  ctx.textAlign = "center";
  townNPCs.forEach(n => {
    const isMoving = n.roam && Math.hypot(p.x - n.x, p.y - n.y) >= 70;
    drawHuman(n.x, n.y, n.ang, isMoving, 0, false, n.walkT, n.armor, n.cape, n.role === "VILLAGER" && n.name.includes("Guard"));
    ctx.fillStyle = "#fef08a"; ctx.font = "bold 12px sans-serif";
    ctx.fillText(n.name, n.x, n.y - 32);
    if (Math.hypot(p.x - n.x, p.y - n.y) < 65) {
      ctx.fillStyle = "#38bdf8"; ctx.fillText("[Press F to Talk]", n.x, n.y - 48);
    }
  });
  ctx.textAlign = "left";
}
