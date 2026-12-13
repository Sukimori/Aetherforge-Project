let stepTimer = 0;

function playNoise(duration, filterFreq, vol = 0.06) {
  if (typeof audio === "undefined" || audio.state === "suspended") return;
  const bufSize = audio.sampleRate * duration;
  const buf = audio.createBuffer(1, bufSize, audio.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

  const src = audio.createBufferSource();
  src.buffer = buf;

  const filter = audio.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;

  const gain = audio.createGain();
  gain.gain.setValueAtTime(vol, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);

  src.connect(filter); filter.connect(gain); gain.connect(audio.destination);
  src.start();
}

function playFanfare() {
  if (typeof audio === "undefined") return;
  [523.2, 659.2, 783.9, 1046.5].forEach((freq, i) => {
    setTimeout(() => beep(freq, "triangle", 0.22), i * 110);
  });
}

// Footsteps, Dash Wind, Potion Gulp & Quest Fanfare Triggers
window.addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (typeof screen === "undefined" || screen !== "PLAY") return;

  // Wind whoosh sound on Dash [Shift]
  if (k === "shift" && !dialog) {
    playNoise(0.22, 600, 0.12);
  }
  // Bubbling gulp sound on Potion [C] or [V]
  if ((k === "c" || k === "v") && !dialog) {
    beep(420, "sine", 0.08);
    setTimeout(() => beep(640, "sine", 0.1), 70);
  }
  // Victory fanfare when claiming Quest reward [F]
  if (k === "f" && typeof sideQuests !== "undefined") {
    const hadReady = sideQuests.some(q => q.done && !q.claimed);
    setTimeout(() => {
      if (hadReady && sideQuests.some(q => q.claimed)) playFanfare();
    }, 30);
  }
});

// Footstep sounds while walking (changes pitch on grass, wood, mud, or stone!)
setInterval(() => {
  if (typeof screen === "undefined" || screen !== "PLAY" || dialog) return;
  const isWalking = keys["w"] || keys["a"] || keys["s"] || keys["d"] ||
                    keys["arrowup"] || keys["arrowdown"] || keys["arrowleft"] || keys["arrowright"];
  if (!isWalking) return;

  if (typeof currentRoom !== "undefined" && currentRoom) {
    playNoise(0.06, 320, 0.05); // Wooden floor creak
  } else if (typeof inSwamp !== "undefined" && inSwamp) {
    playNoise(0.09, 180, 0.07); // Muddy swamp squelch
  } else if (typeof inForest !== "undefined" && inForest) {
    playNoise(0.07, 950, 0.04); // Leafy forest crunch
  } else {
    playNoise(0.05, 520, 0.04); // Town cobblestone tap
  }
}, 280);

// Ambient Nature Sounds (Morning Birds / Night Crickets)
setInterval(() => {
  if (typeof bgmMuted !== "undefined" && bgmMuted) return;
  if (typeof screen === "undefined" || screen !== "PLAY" || area !== "TOWN") return;
  if (typeof currentRoom !== "undefined" && currentRoom) return;

  const isNight = typeof gameHour !== "undefined" && (gameHour >= 19 || gameHour < 6);
  if (isNight) {
    // Cricket chirp at night
    beep(2800, "sine", 0.04);
    setTimeout(() => beep(2850, "sine", 0.04), 60);
  } else {
    // Gentle bird tweet during the day
    beep(1450 + Math.random() * 400, "sine", 0.07);
  }
}, 3200);
