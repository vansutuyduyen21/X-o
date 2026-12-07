/* CHRISTMAS WONDERLAND — JAVASCRIPT
   Chạm màn hình: tạo tuyết. Nút riêng: mở lời chúc / mở quà / mở nhạc. */
const scene = document.getElementById("scene");
const canvas = document.getElementById("snow");
const ctx = canvas.getContext("2d");
const flakes = [];
let burstFlakes = [];
let w = 0, h = 0;
const isPhone = () => window.innerWidth < 650;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  w = scene.clientWidth; h = scene.clientHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  flakes.length = 0;
  const count = isPhone() ? 65 : 115;
  for (let i = 0; i < count; i++) flakes.push(newFlake(true));
}
function newFlake(random = false) {
  return {
    x: Math.random() * w, y: random ? Math.random() * h : -12,
    r: .8 + Math.random() * 2.6, vy: .45 + Math.random() * 1.5,
    vx: -.35 + Math.random() * .7, a: .3 + Math.random() * .65,
    phase: Math.random() * 6.28
  };
}
function burst(x, y) {
  const n = 36 + Math.floor(Math.random() * 20);
  for (let i = 0; i < n; i++) {
    burstFlakes.push({
      x, y, vx: (Math.random() - .5) * 3.6,
      vy: .5 + Math.random() * 3.2, r: 1.3 + Math.random() * 2.8,
      life: 100 + Math.random() * 55, max: 155, rot: Math.random() * 6
    });
  }
  if (burstFlakes.length > 700) burstFlakes.splice(0, burstFlakes.length - 700);
}
function drawCrystal(x, y, r, alpha, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.strokeStyle = `rgba(255,250,235,${alpha})`;
  ctx.lineWidth = Math.max(.7, r * .28); ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, r * 2.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, r * 1.15); ctx.lineTo(-r * .5, r * 1.65);
    ctx.moveTo(0, r * 1.15); ctx.lineTo(r * .5, r * 1.65); ctx.stroke();
  }
  ctx.restore();
}
function animate() {
  ctx.clearRect(0, 0, w, h);
  for (const f of flakes) {
    f.phase += .012; f.x += f.vx + Math.sin(f.phase) * .22; f.y += f.vy;
    if (f.y > h + 10) Object.assign(f, newFlake());
    if (f.x < -10) f.x = w + 10;
    if (f.x > w + 10) f.x = -10;
    ctx.beginPath(); ctx.fillStyle = `rgba(255,250,240,${f.a})`;
    ctx.shadowColor = "#fff"; ctx.shadowBlur = f.r * 3;
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
  }
  burstFlakes = burstFlakes.filter(p => p.life-- > 0 && p.y < h + 20);
  for (const p of burstFlakes) {
    p.x += p.vx; p.y += p.vy; p.vy += .012; p.vx *= .994;
    drawCrystal(p.x, p.y, p.r, Math.max(0, p.life / p.max), p.rot);
  }
  requestAnimationFrame(animate);
}
scene.addEventListener("pointerdown", e => {
  // Bỏ qua thao tác trên các nút và hộp thoại để không kích hoạt tuyết ngoài ý muốn.
  if (e.target.closest("button, .modal-panel")) return;
  const rect = scene.getBoundingClientRect();
  burst(e.clientX - rect.left, e.clientY - rect.top);
}, { passive: true });

function openModal(id) {
  const modal = document.getElementById(id);
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}
function closeModal(id) {
  const modal = document.getElementById(id);
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}
document.getElementById("wishButton").addEventListener("click", () => openModal("wishModal"));
document.getElementById("giftButton").addEventListener("click", () => {
  document.getElementById("present").classList.remove("opened");
  document.getElementById("giftReveal").textContent = "Chạm vào hộp quà để mở bất ngờ nhé!";
  openModal("giftModal");
});
document.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", () => {
  closeModal(el.dataset.close === "wish" ? "wishModal" : "giftModal");
}));
document.getElementById("openPresent").addEventListener("click", () => {
  document.getElementById("present").classList.add("opened");
  document.getElementById("giftReveal").textContent =
    "🎄 Món quà dành tặng bạn: Một năm mới bình an, nhiều sức khỏe, may mắn và thật nhiều niềm vui! ✨";
  const rect = document.getElementById("present").getBoundingClientRect();
  burst(rect.left + rect.width / 2, rect.top + rect.height / 2);
});

// Nhac.vn không công bố URL audio trực tiếp trong trang bài hát.
// Thử autoplay trang bài hát trong iframe; nếu bị trình duyệt chặn,
// nút nhạc mở bài hát chính thức để người dùng bấm phát.
const musicFrame = document.getElementById("musicFrame");
const songUrl = "https://nhac.vn/bai-hat/we-wish-you-a-merry-christmas-the-bell-kids-soQA70O";
const musicButton = document.getElementById("musicButton");
let musicOpened = false;
musicFrame.addEventListener("load", () => { musicOpened = true; });
musicButton.addEventListener("click", () => {
  window.open(songUrl, "_blank", "noopener,noreferrer");
  musicButton.textContent = "♫";
  musicButton.setAttribute("aria-label", "Đã mở bài hát trên Nhac.vn");
});
window.addEventListener("resize", resize);
resize();
animate();
