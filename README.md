# ⚔️ Aetherforge: Chronicles of Oakhaven

**Aetherforge: Chronicles of Oakhaven** is a 100% procedural 2D Action RPG built with pure **HTML5 Canvas** and **Vanilla JavaScript**. Every single visual asset—characters, animations, buildings, weather particles, biomes—and all sound effects and background music are generated entirely through code with **zero external image or audio files**.

---

## ✨ Key Features

- **100% Procedural Graphics & Audio:** All sprites, tile patterns, lighting effects, chiptune music, footsteps, and combat SFX are synthesized at runtime via HTML5 Canvas API & Web Audio API.
- **4 Distinct Biomes & Enterable Interiors:**
  - **Oakhaven Town:** Retro 16-bit style town with cobblestone roads, central fountain, bustling **Grand Market**, roaming townsfolk, and enterable houses/shops.
  - **Whispering Forest (North):** Dense pine woods with fireflies, a wooden river bridge, Ranger Lyra, and a hidden treasure chest.
  - **Murkwater Swamp (South):** Toxic murky pools inhabited by aggressive **Black Swamp Crocodiles**.
  - **Shadow Rift Dungeon (East):** Multi-wave combat arena culminating in a **Rift General Boss** every 3 waves.
- **6 Playable Character Skins (`[Tab]`):** Switch on the fly between *Royal Knight*, *Shadow Assassin*, *Solar Paladin*, *Crimson Berserker*, *Frost Mage*, and *Emerald Ranger*, each with unique colors and combat stats.
- **Dynamic 24-Hour Day/Night Cycle:** Real-time clock transitioning from bright morning to sunset and dark night with ambient bird/cricket audio.
- **Quests, Potions & Upgrades:** Complete side quests for townsfolk, buy supplies at the market, brew/drink Health & Mana potions, and upgrade weapons at Blacksmith Garrick's Forge.

---

## 🎮 Controls

| Key / Input | Action |
| :--- | :--- |
| **`W` `A` `S` `D` / Arrows** | Move character |
| **`F`** | Enter/Exit doors, talk to NPCs, buy at market, enter portals |
| **`Left Click` / `Space`** | Sword Slash |
| **`Right Click` / `E`** | Cast Fireball (costs 25 Mana) |
| **`Q`** | Nova Spin 360° AoE Attack (costs 40 Mana) |
| **`Shift`** | Quick Dash (brief invulnerability) |
| **`Tab`** | Switch Character Skin & Class |
| **`C` / `V`** | Drink Health Potion (`+50 HP`) / Mana Elixir (`+100 MP`) |
| **`J`** | Open / Close Side Quest Log |
| **`M`** | Mute / Unmute Procedural Music |
| **`ESC`** | Pause / Resume Game |

---

## 📂 Project Structure

```text
Aetherforge-Project/
├── index.html          # Main entry point & canvas container
├── draw.js             # Procedural character, monster & animation renderer
├── npc.js              # Roaming town NPCs & dialogue triggers
├── world.js            # Oakhaven Town map, buildings, market & collisions
├── interior.js         # Enterable house & shop wooden interiors
├── fx.js               # Floating damage/gold numbers, screen shake & crosshair
├── skills.js           # Nova Spin AoE skill & dungeon escape portal
├── hud.js              # Status bars & real-time radar minimap
├── menu.js             # Animated Main Menu, How-to-Play, Shop & Pause UI
├── music.js            # Procedural chiptune background music engine
├── game.js             # Core game loop, combat & story progression
├── game2.js            # Whispering Forest expansion & class switcher
├── skins_atmos.js      # 6 hero skins & biome atmosphere overlays
├── game3.js            # Murkwater Swamp, Black Crocodiles & 24h Day/Night clock
├── quests_potions.js   # Inventory potion belt & town side-quest system
├── sfx_pro.js          # Surface-aware footsteps, dash whoosh & nature SFX
└── README.md           # Project documentation
```

---

## 🚀 How to Run Locally

No build tools, bundlers, or servers required:

1. Clone this repository:
   ```bash
   git clone https://github.com
   ```
2. Open `index.html` directly in any modern web browser (Chrome, Firefox, Edge, or Brave).

---

## 🌐 Live Demo (GitHub Pages)

Once pushed to GitHub, you can enable **GitHub Pages** (`Settings` → `Pages` → `Branch: main` → `/root`) to make the game playable directly in any browser via link!
