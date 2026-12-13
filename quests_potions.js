const bag = { hpPot: 2, mpPot: 1 };
let showQuestLog = false;
let beastsSlain = 0;

const sideQuests = [
  { id: "clara", npc: "Villager Clara", title: "Market Relief", desc: "Gather 50 Gold to help Clara's stall.", goal: 50, rewardTxt: "+2 HP Potions & +25G", done: false, claimed: false },
  { id: "marcus", npc: "Guard Marcus", title: "Rift Patrol", desc: "Slay 5 Shadow Beasts in the Dungeon.", goal: 5, rewardTxt: "+10 Max HP & +2 Mana Elixirs", done: false, claimed: false },
  { id: "elena", npc: "Scout Elena", title: "Swamp Menace", desc: "Hunt 3 Black Crocodiles in the Swamp.", goal: 3, rewardTxt: "+8 Sword DMG & +60G", done: false, claimed: false }
];

// Use Potions [C] / [V] & Toggle Quest Log [J]
window.addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (typeof screen === "undefined" || screen !== "PLAY") return;

  if (k === "j") {
    showQuestLog = !showQuestLog;
    beep(620, "sine", 0.1);
  }
  if (k === "c" && !dialog) {
    if (bag.hpPot > 0 && p.hp < p.maxHp) {
      bag.hpPot--;
      p.hp = Math.min(p.maxHp, p.hp + 50);
      addFloat(p.x, p.y - 26, "+50 HP POTION!", "#4ade80");
      beep(780, "triangle", 0.18);
    } else {
      addFloat(p.x, p.y - 26, bag.hpPot <= 0 ? "NO HP POTION!" : "HP FULL!", "#ef4444");
    }
  }
  if (k === "v" && !dialog) {
    if (bag.mpPot > 0 && p.mana < 100) {
      bag.mpPot--;
      p.mana = 100;
      addFloat(p.x, p.y - 26, "+100 MANA ELIXIR!", "#38bdf8");
      beep(860, "triangle", 0.18);
    } else {
      addFloat(p.x, p.y - 26, bag.mpPot <= 0 ? "NO MANA ELIXIR!" : "MANA FULL!", "#ef4444");
    }
  }

  // Buy Potions at Market Stalls [F] or Claim NPC Quest Rewards [F]
  if (k === "f" && !dialog && !currentRoom && area === "TOWN" && !inForest && !inSwamp) {
    // Check Herb Market & Potion Stall to stock Potions
    for (let s of marketStalls) {
      if (Math.hypot(p.x - (s.x + 55), p.y - (s.y + 75)) < 55) {
        if (s.name === "HERB MARKET" || s.name === "POTION SHOP") {
          if (p.gold >= 8) {
            p.gold -= 8; bag.hpPot++; bag.mpPot++;
            dialog = [s.name, "Bought 1 Health Potion [C] + 1 Mana Elixir [V] for 8G!"];
            beep(880, "sine", 0.12);
          } else {
            dialog = [s.name, "Potion Bundle (1 HP + 1 Mana Potion) costs 8G!"];
          }
          e.stopImmediatePropagation();
          return;
        }
      }
    }

    // Check NPC Quest Progress & Rewards
    for (let n of townNPCs) {
      if (Math.hypot(p.x - n.x, p.y - n.y) < 70) {
        const q = sideQuests.find(item => item.npc === n.name);
        if (q) {
          checkQuestStatus();
          if (q.done && !q.claimed) {
            q.claimed = true;
            if (q.id === "clara") { bag.hpPot += 2; p.gold += 25; }
            if (q.id === "marcus") { p.maxHp += 10; p.hp = p.maxHp; bag.mpPot += 2; }
            if (q.id === "elena") { p.dmg += 8; p.gold += 60; }
            dialog = [`${n.name} (QUEST COMPLETE!)`, `Thank you for helping me, Knight!\nReward received: ${q.rewardTxt}`];
            beep(980, "triangle", 0.25);
            e.stopImmediatePropagation();
            return;
          } else if (!q.done) {
            const prog = q.id === "clara" ? p.gold : (q.id === "marcus" ? beastsSlain : (6 - crocs.length));
            dialog = [`${n.name} (QUEST: ${q.title})`, `${q.desc}\nProgress: ${Math.min(q.goal, prog)} / ${q.goal}  |  Reward: ${q.rewardTxt}`];
            beep(620, "sine", 0.1);
            e.stopImmediatePropagation();
            return;
          }
        }
      }
    }
  }
}, true);

function checkQuestStatus() {
  sideQuests.forEach(q => {
    if (q.id === "clara" && p.gold >= q.goal) q.done = true;
    if (q.id === "marcus" && beastsSlain >= q.goal) q.done = true;
    if (q.id === "elena" && inSwamp && (6 - crocs.length) >= q.goal) q.done = true;
  });
}

// Track Dungeon Beast kills for Guard Marcus's quest
const _prevSpawnWave = spawnWave;
spawnWave = function(w) {
  _prevSpawnWave(w);
  enemies.forEach(e => {
    const origHp = e.hp;
    Object.defineProperty(e, "hp", {
      get() { return this._hp; },
      set(val) {
        if (this._hp > 0 && val <= 0) beastsSlain++;
        this._hp = val;
      }
    });
    e._hp = origHp;
  });
};

// Draw Potion Bag & Quest Log UI on top of HUD
const _prevDrawHUD4 = drawHUD;
drawHUD = function(p, areaLabel, wave, chapter, enemies) {
  _prevDrawHUD4(p, areaLabel, wave, chapter, enemies);
  checkQuestStatus();

  // Potion Belt Box (Bottom-Center)
  ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
  ctx.fillRect(272, 478, 263, 28);
  ctx.strokeStyle = "#4ade80"; ctx.lineWidth = 1.5; ctx.strokeRect(272, 478, 263, 28);
  ctx.fillStyle = "#f8fafc"; ctx.font = "bold 11px sans-serif";
  ctx.fillText(`[C] HP Pot: ${bag.hpPot}   |   [V] MP Pot: ${bag.mpPot}   |   [J] Quests`, 282, 496);

  // Quest Log Modal when pressing [J]
  if (showQuestLog) {
    ctx.fillStyle = "rgba(9, 13, 22, 0.92)"; ctx.fillRect(150, 95, 540, 310);
    ctx.strokeStyle = "#facc15"; ctx.lineWidth = 2; ctx.strokeRect(150, 95, 540, 310);
    ctx.textAlign = "center"; ctx.fillStyle = "#facc15"; ctx.font = "bold 20px sans-serif";
    ctx.fillText("TOWN HELP QUESTS [Press J to Close]", 420, 130);

    ctx.textAlign = "left";
    sideQuests.forEach((q, i) => {
      const y = 165 + i * 75;
      const status = q.claimed ? "✔ CLAIMED" : (q.done ? "★ READY! Talk to NPC" : "● IN PROGRESS");
      ctx.fillStyle = q.claimed ? "#4ade80" : (q.done ? "#facc15" : "#38bdf8");
      ctx.font = "bold 14px sans-serif";
      ctx.fillText(`${q.title} (${q.npc}) — ${status}`, 180, y);
      ctx.fillStyle = "#cbd5e1"; ctx.font = "13px sans-serif";
      ctx.fillText(`${q.desc}  |  Reward: ${q.rewardTxt}`, 180, y + 20);
    });
  }
};
