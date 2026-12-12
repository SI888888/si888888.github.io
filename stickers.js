const stickerMessages = [
  "You are the best!",
  "You are unique!",
  "You are unbelievable!",
  "Your ideas matter.",
  "Look how far you've come.",
  "Small steps count.",
  "It's okay to take a break.",
  "The world needs your curiosity."
];
const tilts = [-13, 16, 11, -14, -9, 12, 18, -8];
const feedback = document.querySelector(".sticker-feedback");
let audioContext;

async function playPeelSound() {
  if (!window.AudioContext) return;
  audioContext ??= new AudioContext();
  if (audioContext.state === "suspended") await audioContext.resume();

  const duration = 0.19;
  const buffer = audioContext.createBuffer(
    1, Math.ceil(audioContext.sampleRate * duration), audioContext.sampleRate
  );
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    const progress = i / samples.length;
    const friction = 0.48 + 0.52 * Math.abs(Math.sin(progress * Math.PI * 12));
    samples[i] = (Math.random() * 2 - 1) * friction * (1 - progress) ** 2;
  }

  const noise = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const volume = audioContext.createGain();
  const now = audioContext.currentTime;
  noise.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(2000, now);
  filter.frequency.exponentialRampToValueAtTime(800, now + duration);
  volume.gain.value = 0.15;
  noise.connect(filter).connect(volume).connect(audioContext.destination);
  noise.start(now);
}

let stickerIndex = 0;
for (const strip of document.querySelectorAll(".sticker-strip")) {
  for (let i = 0; i < Number(strip.dataset.count); i++) {
    const index = stickerIndex++;
    const message = stickerMessages[index];
    const sticker = document.createElement("button");
    sticker.type = "button";
    sticker.className = "photo-sticker";
    sticker.setAttribute("aria-label", `Peel photo ${index + 1}`);
    sticker.style.setProperty("--sticker-row", Math.floor(index / 2));
    sticker.style.setProperty("--sticker-tilt", `${tilts[index]}deg`);
    if (index % 2 === 1) sticker.classList.add("photo-sticker--right");
    if (Math.floor(index / 2) % 2 === 1) sticker.classList.add("photo-sticker--offset");

    const note = document.createElement("span");
    note.className = "sticker-note";
    note.textContent = message;
    note.setAttribute("aria-hidden", "true");

    const photo = document.createElement("span");
    photo.className = "sticker-photo";
    photo.setAttribute("aria-hidden", "true");
    sticker.append(note, photo);

    sticker.addEventListener("click", () => {
      sticker.classList.add("is-peeled");
      sticker.setAttribute("aria-label", message);
      sticker.setAttribute("aria-disabled", "true");
      feedback.textContent = message;
      playPeelSound().catch(() => {});
    }, { once: true });

    strip.append(sticker);
  }
}
document.querySelector(".sticker-hint").hidden = false;
