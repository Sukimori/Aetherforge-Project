const keys = {}, mouse = { x: 420, y: 260 };
const cam = { x: 0, y: 0 };
let screen = "MENU", area = "TOWN";
let chapter = 1, wave = 1, score = 0, walkAnim = 0, time = 0;
let dialog = null, enemies = [], projs = [], parts = [], coins = [];
const p = { x: 800, y: 720, r: 16, spd: 230, hp: 100, maxHp: 100, mana: 100, gold: 20, dmg: 35, mdmg: 65, ang: 0, slash: 0, inv: 0, dash: 0 };

const storyText = {
  1: ["ELDER ROWAN", "Welcome, Knight! A dark Rift has opened east of Oakhaven.\nFollow the East Road to the Rift Portal and slay the beasts!"],
  2: ["ELDER ROWAN", "You survived the first breach! Visit Blacksmith Garrick in the northeast.\nThe Rift General awaits you in Wave 3. Defeat him to save our town!"],
  3: ["ELDER ROWAN", "VICTORY! The Rift General has fallen and Oakhaven is safe!\nYou are forever a legend. Feel free to keep exploring or fighting!"]
};

function startGame() {
  Object.assign(p, { x: 800, y: 720, hp: 100, maxHp: 100, mana: 100, gold: 20, dmg: 35, mdmg: 65, slash: 0, inv: 0, dash: 0 });
  chapter = 1; wave = 1; score = 0; area = "TOWN"; screen = "PLAY";
  dialog = storyText[1]; beep(500, "triangle", 0.2);
}

function enterDungeon() {
  area = "DUNGEON"; p.x = 220; p.y = 600; enemies = []; projs = []; coins = []; floatTexts = [];
  spawnWave(wave); beep(240, "sawtooth", 0.25);
}

function spawnWave(w) {
  for (let i = 0; i < 4 + w * 2; i++) {
    enemies.push({ x: 750 + Math.random() * 700, y: 150 + Math.random() * 900, r: 16, spd: 75 + w * 5, hp: 45 + w * 15, maxHp: 45 + w * 15, step: Math.random() * 5 });
  }
  if (w % 3 === 0) enemies.push({ x: 1350, y: 600, r: 30, spd: 65, hp: 320 + w * 50, maxHp: 320 + w * 50, boss: true, step: 0 });
}

function boom(x, y, col, n = 8) {
  for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 220, vy: (Math.random() - 0.5) * 220, col, life: 0.4 });
}

function slash() {
  if (p.slash > 0 || screen !== "PLAY" || dialog || area !== "DUNGEON") return;
  p.slash = 0.22; beep(320, "sawtooth", 0.12);
  enemies.forEach(e => {
    if (Math.hypot(e.x - p.x, e.y - p.y) < 75 + e.r) {
      e.hp -= p.dmg; boom(e.x, e.y, "#38bdf8"); beep(140, "square", 0.08);
      addFloat(e.x, e.y - 20, `-${p.dmg}`, "#38bdf8"); triggerShake(4);
    }
  });
}

function novaSpin() {
  if (p.mana < 40 || screen !== "PLAY" || dialog || area !== "DUNGEON") return;
  p.mana -= 40; p.slash = 0.3; beep(420, "sawtooth", 0.25);
  boom(p.x, p.y, "#a855f7", 24); triggerShake(7);
  enemies.forEach(e => {
    if (Math.hypot(e.x - p.x, e.y - p.y) < 130 + e.r) {
      const dmg = Math.floor(p.dmg * 1.4);
      e.hp -= dmg; addFloat(e.x, e.y - 22, `-${dmg} NOVA!`, "#e879f9");
    }
  });
}

function fire() {
  if (p.mana < 25 || screen !== "PLAY" || dialog || area !== "DUNGEON") return;
  p.mana -= 25; beep(540, "triangle", 0.2);
  projs.push({ x: p.x + Math.cos(p.ang) * 20, y: p.y + Math.sin(p.ang) * 20, vx: Math.cos(p.ang) * 460, vy: Math.sin(p.ang) * 460, life: 1.6 });
}

function interact() {
  if (dialog) { dialog = null; return; }

  // Inside a House or Shop
  if (currentRoom) {
    if (p.y > 385) return exitRoom(p); // Exit door at bottom
    if (Math.hypot(p.x - 420, p.y - 190) < 85) {
      if (currentRoom.isShop) { screen = "SHOP"; beep(700, "sine", 0.1); }
      else {
        p.hp = p.maxHp; p.mana = 100;
        dialog = [currentRoom.label, "You rested by the warm hearth.\nHP and Mana are fully restored!"];
        beep(650, "triangle", 0.2);
      }
    }
    return;
  }

  // Outside in Town
  if (area === "TOWN") {
    // Check House Doors
    for (let h of townHouses) {
      if (Math.hypot(p.x - (h.x + h.w / 2), p.y - (h.y + h.h)) < 50) {
        enterRoom(h); p.x = 420; p.y = 370; return;
      }
    }
    // Check Market Stalls
    for (let s of marketStalls) {
      if (Math.hypot(p.x - (s.x + 55), p.y - (s.y + 75)) < 55) {
        if (p.gold >= 5) {
          p.gold -= 5; p.hp = Math.min(p.maxHp, p.hp + 25);
          dialog = [s.name, `Bought ${s.item} for 5G! (+25 HP restored)`];
          beep(850, "sine", 0.1);
        } else {
          dialog = [s.name, `Fresh ${s.item} for only 5G! Come back when you have more gold.`];
        }
        return;
      }
    }
    
    // Check NPCs
    for (let n of townNPCs) {
      if (Math.hypot(p.x - n.x, p.y - n.y) < 70) {
        if (n.role === "ELDER") { dialog = storyText[chapter]; beep(600, "sine", 0.1); }
        else if (n.role === "SMITH") { screen = "SHOP"; beep(700, "sine", 0.1); }
        else { dialog = n.lines; beep(600, "sine", 0.1); }
        return;
      }
    }
    if (Math.hypot(p.x - portalPos.x, p.y - portalPos.y) < 75) enterDungeon();
  } else if (area === "DUNGEON" && Math.hypot(p.x - 110, p.y - 600) < 75) {
    area = "TOWN"; p.x = 1380; p.y = 600; beep(500, "sine", 0.2);
  }
}


window.onkeydown = e => {
  const k = e.key.toLowerCase(); keys[k] = true;
  if (k === "escape" && (screen === "PLAY" || screen === "PAUSE")) { screen = screen === "PLAY" ? "PAUSE" : "PLAY"; return; }
  if (screen === "MENU") { if (k === "enter" || k === " ") startGame(); if (k === "h") screen = "HELP"; return; }
  if (screen === "HELP" && (k === "escape" || k === "enter" || k === "h")) { screen = "MENU"; return; }
  if (screen === "OVER" && k === "r") return startGame();
  if (screen === "SHOP") {
    if (k === "1" && p.gold >= 15) { p.gold -= 15; p.dmg += 12; beep(800, "sine", 0.1); }
    if (k === "2" && p.gold >= 15) { p.gold -= 15; p.mdmg += 20; beep(800, "sine", 0.1); }
    if (k === "3" && p.gold >= 10) { p.gold -= 10; p.hp = Math.min(p.maxHp, p.hp + 50); beep(800, "sine", 0.1); }
    if (k === "escape" || k === "enter" || k === "f") screen = "PLAY";
    return;
  }
  if (k === "f") interact();
  if (k === " ") dialog ? (dialog = null) : slash();
  if (k === "e") fire();
  if (k === "q") novaSpin();
  if (k === "shift" && p.dash <= 0 && !dialog) { p.dash = 0.2; p.inv = 0.3; beep(280, "sine", 0.12); }
};
window.onkeyup = e => keys[e.key.toLowerCase()] = false;
c.onmousemove = e => { const r = c.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
c.onmousedown = e => {
  if (screen === "MENU") { if (mouse.y >= 315 && mouse.y <= 363) startGame(); if (mouse.y >= 378 && mouse.y <= 422) screen = "HELP"; return; }
  if (screen === "HELP") { if (mouse.y >= 355 && mouse.y <= 399) screen = "MENU"; return; }
  if (screen === "PAUSE") { if (mouse.y >= 225 && mouse.y <= 271) screen = "PLAY"; if (mouse.y >= 288 && mouse.y <= 334) screen = "MENU"; return; }
  if (screen === "OVER") { if (mouse.y >= 285 && mouse.y <= 333) startGame(); if (mouse.y >= 348 && mouse.y <= 392) screen = "MENU"; return; }
  if (dialog) { dialog = null; return; }
  if (screen === "SHOP") {
    if (mouse.y >= 195 && mouse.y <= 239 && p.gold >= 15) { p.gold -= 15; p.dmg += 12; beep(800, "sine", 0.1); }
    if (mouse.y >= 252 && mouse.y <= 296 && p.gold >= 15) { p.gold -= 15; p.mdmg += 20; beep(800, "sine", 0.1); }
    if (mouse.y >= 309 && mouse.y <= 353 && p.gold >= 10) { p.gold -= 10; p.hp = Math.min(p.maxHp, p.hp + 50); beep(800, "sine", 0.1); }
    if (mouse.y >= 380 && mouse.y <= 426) screen = "PLAY";
    return;
  }
  e.button === 0 ? slash() : fire();
};
c.oncontextmenu = e => e.preventDefault();

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
  ctx.clearRect(0, 0, 840, 520);

  if (screen === "MENU" || screen === "HELP") {
    drawMainMenu(time, walkAnim += dt, mouse);
    if (screen === "HELP") drawHowToPlay(mouse);
    return requestAnimationFrame(loop);
  }

  let moving = false;
  if (screen === "PLAY" && !dialog) {
    p.slash = Math.max(0, p.slash - dt); p.inv = Math.max(0, p.inv - dt); p.dash = Math.max(0, p.dash - dt); p.mana = Math.min(100, p.mana + 11 * dt);
    let dx = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0);
    let dy = (keys["s"] || keys["arrowdown"] ? 1 : 0) - (keys["w"] || keys["arrowup"] ? 1 : 0);
    if (dx || dy) { moving = true; walkAnim += dt; const l = Math.hypot(dx, dy), spd = p.dash > 0 ? p.spd * 2.6 : p.spd; p.x += (dx / l) * spd * dt; p.y += (dy / l) * spd * dt; }

    p.x = Math.max(40, Math.min(WORLD_W - 40, p.x));
    p.y = Math.max(40, Math.min(WORLD_H - 40, p.y));

    if (currentRoom) {
      updateInterior(p);
      cam.x = 0; cam.y = 0;
    } else {
      if (area === "TOWN") { resolveTownCollision(p); updateNPCs(dt, p, false); }
      cam.x = Math.max(0, Math.min(WORLD_W - 840, p.x - 420));
      cam.y = Math.max(0, Math.min(WORLD_H - 520, p.y - 260));
    }
    p.ang = Math.atan2(mouse.y + cam.y - p.y, mouse.x + cam.x - p.x);

    if (area === "DUNGEON" && !currentRoom) {
      projs = projs.filter(b => {
        b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
        for (let e of enemies) if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + 8) {
          e.hp -= p.mdmg; boom(b.x, b.y, "#f97316", 12);
          addFloat(e.x, e.y - 20, `-${p.mdmg}!`, "#fb923c"); triggerShake(5); return false;
        }
        return b.life > 0;
      });
      enemies = enemies.filter(e => {
        e.step += dt * 10; const a = Math.atan2(p.y - e.y, p.x - e.x); e.x += Math.cos(a) * e.spd * dt; e.y += Math.sin(a) * e.spd * dt;
        if (Math.hypot(p.x - e.x, p.y - e.y) < e.r + p.r && p.inv <= 0) {
          const dmg = e.boss ? 20 : 10; p.hp -= dmg; p.inv = 0.6; boom(p.x, p.y, "#ef4444");
          addFloat(p.x, p.y - 24, `-${dmg}`, "#ef4444"); triggerShake(8);
          if (p.hp <= 0) screen = "OVER";
        }
        if (e.hp <= 0) { score += e.boss ? 500 : 100; coins.push({ x: e.x, y: e.y, v: e.boss ? 40 : 10 }); boom(e.x, e.y, "#4ade80", 14); return false; }
        return true;
      });
      coins = coins.filter(g => {
        if (Math.hypot(p.x - g.x, p.y - g.y) < p.r + 14) {
          p.gold += g.v; beep(900, "sine", 0.08); addFloat(g.x, g.y - 12, `+${g.v}G`, "#facc15"); return false;
        }
        return true;
      });
      if (enemies.length === 0 && coins.length === 0) {
        area = "TOWN"; p.x = 1380; p.y = 600; wave++;
        if (wave === 3) chapter = 2;
        if (wave >= 4) chapter = 3;
        dialog = storyText[chapter]; beep(650, "triangle", 0.3);
      }
    }
    parts = parts.filter(pt => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; return pt.life > 0; });
    updateFX(dt);
  }

  ctx.save();
  const shakeX = (Math.random() - 0.5) * screenShake;
  const shakeY = (Math.random() - 0.5) * screenShake;
  ctx.translate(-cam.x + shakeX, -cam.y + shakeY);

  if (currentRoom) drawInterior(p, time, mouse);
  else if (area === "TOWN") drawTown(p, time);
  else {
    ctx.fillStyle = "#181028"; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    ctx.strokeStyle = "#581c87"; ctx.lineWidth = 20; ctx.strokeRect(10, 10, WORLD_W - 20, WORLD_H - 20);
    ctx.strokeStyle = "rgba(168,85,247,0.12)"; ctx.lineWidth = 1;
    for (let x = 0; x < WORLD_W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, WORLD_H); ctx.stroke(); }
    for (let y = 0; y < WORLD_H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WORLD_W, y); ctx.stroke(); }
    drawDungeonExit(p, time);
    coins.forEach(g => { ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(g.x, g.y, 6, 0, Math.PI * 2); ctx.fill(); });
    enemies.forEach(drawMonster);
    projs.forEach(b => { ctx.fillStyle = "#f97316"; ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, Math.PI * 2); ctx.fill(); });
    parts.forEach(pt => { ctx.fillStyle = pt.col; ctx.fillRect(pt.x, pt.y, 4, 4); });
  }

  if (p.inv <= 0 || Math.floor(p.inv * 20) % 2 === 0) drawHuman(p.x, p.y, p.ang, moving, p.slash, p.dash > 0, walkAnim);
  drawFXWorld();
  ctx.restore();

  drawHUD(p, currentRoom ? currentRoom.label : area, wave, chapter, enemies);
  drawCrosshair(mouse, area, screen);
  if (dialog) drawDialog(dialog[0], dialog[1]);
  if (screen === "PAUSE") drawPauseMenu(mouse);
  if (screen === "SHOP") drawShopMenu(p, mouse);
  if (screen === "OVER") drawGameOverMenu(score, wave, mouse);

  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
