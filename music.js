let bgmMuted = false, bgmStep = 0;
const townNotes = [261.6, 329.6, 392.0, 523.3, 392.0, 329.6, 293.7, 392.0]; // Peaceful C-Major
const battleNotes = [146.8, 146.8, 174.6, 164.8, 130.8, 146.8, 196.0, 174.6]; // Tense D-Minor

setInterval(() => {
  if (bgmMuted || typeof screen === "undefined" || screen !== "PLAY") return;
  if (audio.state === "suspended") return;
  const notes = area === "TOWN" ? townNotes : battleNotes;
  const freq = notes[bgmStep % notes.length];
  bgmStep++;

  const o = audio.createOscillator(), g = audio.createGain();
  o.type = area === "TOWN" ? "sine" : "triangle";
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.035, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0008, audio.currentTime + 0.38);
  o.connect(g); g.connect(audio.destination);
  o.start(); o.stop(audio.currentTime + 0.38);
}, 420);

window.addEventListener("keydown", e => {
  if (e.key.toLowerCase() === "m") {
    bgmMuted = !bgmMuted;
    if (typeof addFloat === "function" && typeof p !== "undefined") {
      addFloat(p.x, p.y - 35, bgmMuted ? "MUSIC OFF [M]" : "MUSIC ON [M]", "#38bdf8");
    }
  }
});
