/* ================================
   CHRISTMAS WONDERLAND — INTERACTIONS
   Tuyết nền + chạm màn hình tạo mưa tuyết
================================ */

const scene = document.getElementById("scene");
const canvas = document.getElementById("snowCanvas");
const ctx = canvas.getContext("2d");
const touchMessage = document.getElementById("touchMessage");

let width = 0;
let height = 0;
let flakes = [];
let particles = [];
const ambientFlakeCount = window.innerWidth < 700 ? 75 : 125;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = scene.clientWidth;
  height = scene.clientHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  flakes = Array.from({ length: ambientFlakeCount }, () => makeFlake(true));
}

function makeFlake(randomY = false) {
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -12,
    radius: 1 + Math.random() * 3.2,
    speed: .55 + Math.random() * 1.65,
    drift: -.45 + Math.random() * .9,
    opacity: .35 + Math.random() * .6,
    wobble: Math.random() * Math.PI * 2
  };
}

function createTouchSnow(x, y) {
  // Mỗi lần chạm tạo một cụm 45–70 bông tuyết rơi từ vị trí ngón tay.
  const amount = 45 + Math.floor(Math.random() * 26);
  for (let i = 0; i < amount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const velocity = .7 + Math.random() * 3.1;
    particles.push({
      x, y,
      vx: Math.cos(angle) * velocity,
      vy: Math.abs(Math.sin(angle) * velocity) + .5,
      radius: 1.5 + Math.random() * 3.2,
      life: 100 + Math.random() * 65,
      maxLife: 165,
      spin: Math.random() * 6
    });
  }
  // Giới hạn số hạt để điện thoại cấu hình thấp vẫn chạy mượt.
  if (particles.length > 900) particles.splice(0, particles.length - 900);
}

function drawSnowflake(x, y, radius, alpha, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = `rgba(255, 250, 239, ${alpha})`;
  ctx.lineWidth = Math.max(.7, radius * .32);
  ctx.lineCap = "round";
  for (let arm = 0; arm < 6; arm++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, radius * 2.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, radius * 1.25);
    ctx.lineTo(-radius * .55, radius * 1.75);
    ctx.moveTo(0, radius * 1.25);
    ctx.lineTo(radius * .55, radius * 1.75);
    ctx.stroke();
  }
  ctx.restore();
}

function animate() {
  ctx.clearRect(0, 0, width, height);

  // Tuyết rơi tự nhiên liên tục.
  for (const flake of flakes) {
    flake.wobble += .012;
    flake.x += flake.drift + Math.sin(flake.wobble) * .25;
    flake.y += flake.speed;
    if (flake.y > height + 12) Object.assign(flake, makeFlake(false));
    if (flake.x < -12) flake.x = width + 12;
    if (flake.x > width + 12) flake.x = -12;

    ctx.beginPath();
    ctx.fillStyle = `rgba(255, 250, 239, ${flake.opacity})`;
    ctx.shadowColor = "rgba(255,255,255,.9)";
    ctx.shadowBlur = flake.radius * 3;
    ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tuyết đặc biệt xuất hiện tại điểm người dùng chạm.
  ctx.shadowColor = "#fff";
  ctx.shadowBlur = 8;
  particles = particles.filter(p => p.life > 0 && p.y < height + 30);
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += .012;
    p.vx *= .993;
    p.life--;
    const alpha = Math.max(0, p.life / p.maxLife);
    drawSnowflake(p.x, p.y, p.radius, alpha, p.spin);
  }

  requestAnimationFrame(animate);
}

let messageTimer;
function showTouchMessage() {
  touchMessage.classList.add("show");
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => touchMessage.classList.remove("show"), 850);
}

scene.addEventListener("pointerdown", event => {
  // Tọa độ chạm chính xác trong khung cảnh.
  const rect = scene.getBoundingClientRect();
  createTouchSnow(event.clientX - rect.left, event.clientY - rect.top);
  showTouchMessage();
}, { passive: true });

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
animate();


/* Nhạc Noel: giai điệu chuông tự tạo bằng Web Audio API.
   Bài sử dụng giai điệu truyền thống "We Wish You a Merry Christmas".
   Trình duyệt chỉ phát nhạc sau khi người dùng bấm nút (quy định autoplay). */
const musicButton = document.getElementById("musicButton");
const musicStatus = document.getElementById("musicStatus");
let audioContext = null;
let musicTimer = null;
let musicPlaying = false;
let noteIndex = 0;
let activeOscillators = [];

const NOTE = {
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46,
  G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5,
  D6: 1174.66, E6: 1318.51, G4: 392
};
const carol = [
  ["G5",.34],["C6",.34],["C6",.18],["D6",.18],["C6",.18],["B5",.18],["A5",.34],
  ["A5",.34],["A5",.18],["D6",.18],["D6",.18],["E6",.18],["D6",.18],["C6",.34],
  ["B5",.34],["B5",.18],["E6",.18],["E6",.18],["F5",.18],["E6",.18],["D6",.34],
  ["C6",.34],["A5",.34],["G5",.34],["C6",.34]
];

function playBell(frequency, duration) {
  if (!audioContext || audioContext.state === "closed") return;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const shimmer = audioContext.createOscillator();
  const shimmerGain = audioContext.createGain();

  osc.type = "sine";
  osc.frequency.value = frequency;
  shimmer.type = "sine";
  shimmer.frequency.value = frequency * 2.01;

  const now = audioContext.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.16, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 1.8);
  shimmerGain.gain.setValueAtTime(0.0001, now);
  shimmerGain.gain.exponentialRampToValueAtTime(0.035, now + 0.02);
  shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain).connect(audioContext.destination);
  shimmer.connect(shimmerGain).connect(audioContext.destination);
  osc.start(now); shimmer.start(now);
  osc.stop(now + duration * 1.9);
  shimmer.stop(now + duration);
  activeOscillators.push(osc, shimmer);
}

function scheduleCarol() {
  if (!musicPlaying) return;
  const [name, beat] = carol[noteIndex];
  playBell(NOTE[name], beat);
  noteIndex = (noteIndex + 1) % carol.length;
  musicTimer = setTimeout(scheduleCarol, beat * 480);
}

async function startMusic() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    musicStatus.textContent = "Trình duyệt này không hỗ trợ phát nhạc";
    return;
  }
  if (!audioContext || audioContext.state === "closed") audioContext = new AudioCtx();
  if (audioContext.state === "suspended") await audioContext.resume();
  musicPlaying = true;
  musicButton.textContent = "❚❚ Tạm dừng nhạc";
  musicButton.setAttribute("aria-pressed", "true");
  musicStatus.textContent = "♪ We Wish You a Merry Christmas";
  scheduleCarol();
}

function stopMusic() {
  musicPlaying = false;
  clearTimeout(musicTimer);
  musicButton.textContent = "▶ Phát nhạc Noel";
  musicButton.setAttribute("aria-pressed", "false");
  musicStatus.textContent = "Nhạc đang tạm dừng";
}

musicButton.addEventListener("click", () => {
  if (musicPlaying) stopMusic();
  else startMusic();
});
