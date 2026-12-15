// WebAudio-synthesized workshop sounds: paper rustle, the thump of the
// restorer's seal on a find, a wet blot for a false mark. No audio files.

let ctx = null;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function noiseBurst(ac, seconds, filterFreq, gainPeak) {
  const buffer = ac.createBuffer(1, ac.sampleRate * seconds, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = filterFreq;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(gainPeak, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
}

function tone(ac, freq, seconds, type = 'sine', gainPeak = 0.12, slideTo = null) {
  const osc = ac.createOscillator(); osc.type = type; osc.frequency.value = freq;
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + seconds);
  const gain = ac.createGain();
  gain.gain.setValueAtTime(gainPeak, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + seconds);
}

export const sounds = {
  paper() { const ac = audio(); if (ac) noiseBurst(ac, 0.18, 2400, 0.05); },
  sealStamp(combo = 1) {
    const ac = audio(); if (!ac) return;
    tone(ac, 120, 0.22, 'sine', 0.28, 55);            // the thump
    noiseBurst(ac, 0.08, 900, 0.12);                  // paste and paper
    tone(ac, 660 + combo * 60, 0.3, 'triangle', 0.08); // rising chime with combo
  },
  blot() {
    const ac = audio(); if (!ac) return;
    tone(ac, 190, 0.3, 'sine', 0.16, 80);
    noiseBurst(ac, 0.25, 500, 0.1);
  },
  hint() { const ac = audio(); if (ac) { tone(ac, 880, 0.18, 'triangle', 0.07); tone(ac, 1174, 0.26, 'triangle', 0.05); } },
  win() {
    const ac = audio(); if (!ac) return;
    [523, 659, 784, 1046].forEach((f, i) =>
      setTimeout(() => tone(ac, f, 0.5, 'triangle', 0.1), i * 130));
  },
  lose() { const ac = audio(); if (ac) tone(ac, 320, 0.9, 'sine', 0.12, 140); },
};
