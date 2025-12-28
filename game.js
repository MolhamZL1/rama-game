const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const timeEl = document.getElementById("time");
const levelEl = document.getElementById("level");
const overlay = document.getElementById("overlay");
const startBtn = document.getElementById("startBtn");

// ✅ اسم صورة راما (حطها بنفس الفولدر)
const PLAYER_IMAGE_SRC = "rama.jpg";

const playerImg = new Image();
playerImg.src = PLAYER_IMAGE_SRC;

let running = false;

let score = 0;
let timeLeft = 45;
let level = 1;

let timerInterval = null;
let lastSpawn = 0;
let lastBadSpawn = 0;

const player = {
  x: canvas.width / 2,
  y: canvas.height - 80,
  r: 34,
  speed: 8,
};

let hearts = [];
let bombs = [];
let particles = [];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function resetGame() {
  score = 0;
  timeLeft = 45;
  level = 1;
  hearts = [];
  bombs = [];
  particles = [];
  player.x = canvas.width / 2;

  scoreEl.textContent = score;
  timeEl.textContent = timeLeft;
  levelEl.textContent = level;
}

function startGame() {
  if (running) return;

  resetGame();
  running = true;
  overlay.style.display = "none";

  timerInterval = setInterval(() => {
    timeLeft--;
    timeEl.textContent = timeLeft;

    // ✅ تطور المستوى مع الوقت
    if (timeLeft === 35) setLevel(2);
    if (timeLeft === 25) setLevel(3);
    if (timeLeft === 15) setLevel(4);
    if (timeLeft === 5) setLevel(5);

    if (timeLeft <= 0) endGame();
  }, 1000);

  requestAnimationFrame(loop);
}

function setLevel(l) {
  level = l;
  levelEl.textContent = level;
  burst(canvas.width / 2, canvas.height / 2, 24);
}

function endGame() {
  running = false;
  clearInterval(timerInterval);

  // Overlay final
  overlay.style.display = "grid";
  overlay.querySelector("h1").textContent = "🎉 انتهت اللعبة 🎉";
  overlay.querySelector(
    "p"
  ).innerHTML = `نتيجتك يا راما: <b>${score}</b> 💖<br/>جربي مرة ثانية!`;

  startBtn.textContent = "ابدأ من جديد";
}

function spawnHeart() {
  const r = 16 + Math.random() * 10;
  hearts.push({
    x: Math.random() * (canvas.width - r * 2) + r,
    y: -r,
    r,
    vy: 2.2 + level * 0.45 + Math.random() * 1.2,
    w: 0.6 + Math.random() * 0.8,
  });
}

function spawnBomb() {
  const r = 16 + Math.random() * 10;
  bombs.push({
    x: Math.random() * (canvas.width - r * 2) + r,
    y: -r,
    r,
    vy: 2.3 + level * 0.55 + Math.random() * 1.4,
    spin: Math.random() * 0.12 + 0.04,
    a: 0,
  });
}

function burst(x, y, count) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() * 2 - 1) * (2 + Math.random() * 4),
      vy: (Math.random() * 2 - 1) * (2 + Math.random() * 4),
      life: 40 + Math.random() * 25,
      r: 2 + Math.random() * 3,
    });
  }
}

function drawBackground() {
  // خلفية متحركة (فقاعات + تدرج)
  const t = Date.now() / 700;

  // تدرج لطيف
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(1, "#ffe7f2");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // فقاعات
  for (let i = 0; i < 12; i++) {
    const x = ((i * 70 + t * 80) % (canvas.width + 90)) - 45;
    const y = ((i * 95 + t * 60) % (canvas.height + 110)) - 55;
    ctx.beginPath();
    ctx.arc(x, y, 14 + (i % 3) * 5, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 120, 180, 0.18)";
    ctx.fill();
  }
}

function drawPlayer() {
  // دائرة قص للصورة
  ctx.save();
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
  ctx.clip();

  if (playerImg.complete && playerImg.naturalWidth > 0) {
    ctx.drawImage(
      playerImg,
      player.x - player.r,
      player.y - player.r,
      player.r * 2,
      player.r * 2
    );
  } else {
    // fallback
    ctx.fillStyle = "#ff2b8a";
    ctx.fillRect(
      player.x - player.r,
      player.y - player.r,
      player.r * 2,
      player.r * 2
    );
  }
  ctx.restore();

  // إطار ولمعة
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.95)";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(player.x - 10, player.y - 10, 8, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.fill();
}

function drawHeart(h) {
  const x = h.x,
    y = h.y,
    s = h.r;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(Date.now() / 250 + x) * 0.15);

  ctx.beginPath();
  ctx.moveTo(0, s / 2);
  ctx.bezierCurveTo(s, -s / 3, s, s, 0, s * 1.4);
  ctx.bezierCurveTo(-s, s, -s, -s / 3, 0, s / 2);
  ctx.fillStyle = "#ff2b8a";
  ctx.shadowColor = "rgba(0,0,0,0.18)";
  ctx.shadowBlur = 10;
  ctx.fill();

  ctx.restore();
}

function drawBomb(b) {
  b.a += b.spin;

  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(b.a);

  // نجمة سوداء
  const spikes = 5;
  const outer = b.r;
  const inner = b.r * 0.45;

  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const ang = (Math.PI / spikes) * i;
    const rad = i % 2 === 0 ? outer : inner;
    ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = "#1a1a1a";
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 12;
  ctx.fill();

  // نقطة حمراء صغيرة
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fillStyle = "#ff3b3b";
  ctx.fill();

  ctx.restore();
}

function drawParticles() {
  particles.forEach((p) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 43, 138, 0.7)";
    ctx.fill();
  });
}

function update() {
  // spawn hearts
  const heartRate = clamp(520 - level * 70, 160, 520);
  if (Date.now() - lastSpawn > heartRate) {
    spawnHeart();
    lastSpawn = Date.now();
  }

  // spawn bombs (بعد المستوى 2)
  if (level >= 2) {
    const bombRate = clamp(1100 - level * 120, 420, 1100);
    if (Date.now() - lastBadSpawn > bombRate) {
      spawnBomb();
      lastBadSpawn = Date.now();
    }
  }

  // move hearts
  hearts.forEach((h) => {
    h.y += h.vy;
    h.x += Math.sin(Date.now() / 250 + h.y / 50) * h.w;
  });

  // move bombs
  bombs.forEach((b) => {
    b.y += b.vy;
    b.x += Math.cos(Date.now() / 300 + b.y / 60) * 0.8;
  });

  // particles
  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.98;
    p.vy *= 0.98;
    p.life -= 1;
  });
  particles = particles.filter((p) => p.life > 0);

  // collision helper
  function hitCircle(ax, ay, ar, bx, by, br) {
    const dx = ax - bx,
      dy = ay - by;
    return Math.sqrt(dx * dx + dy * dy) < ar + br;
  }

  // collect hearts
  hearts = hearts.filter((h) => {
    const hit = hitCircle(h.x, h.y, h.r, player.x, player.y, player.r);
    if (hit) {
      score += 1;
      scoreEl.textContent = score;
      burst(h.x, h.y, 12);
      return false;
    }
    return h.y < canvas.height + 60;
  });

  // bombs hit
  bombs = bombs.filter((b) => {
    const hit = hitCircle(b.x, b.y, b.r, player.x, player.y, player.r);
    if (hit) {
      score = Math.max(0, score - 3);
      scoreEl.textContent = score;
      burst(b.x, b.y, 26);
      return false;
    }
    return b.y < canvas.height + 60;
  });
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBackground();

  hearts.forEach(drawHeart);
  bombs.forEach(drawBomb);

  drawParticles();
  drawPlayer();
}

function loop() {
  if (!running) return;
  update();
  render();
  requestAnimationFrame(loop);
}

/* ✅ التحكم: كيبورد */
window.addEventListener("keydown", (e) => {
  if (!running) return;
  if (e.key === "ArrowLeft") player.x -= player.speed;
  if (e.key === "ArrowRight") player.x += player.speed;
  player.x = clamp(player.x, player.r, canvas.width - player.r);
});

/* ✅ التحكم: لمس وسحب للموبايل */
let dragging = false;

canvas.addEventListener("pointerdown", () => {
  if (!running) return;
  dragging = true;
});
canvas.addEventListener("pointerup", () => (dragging = false));
canvas.addEventListener("pointerleave", () => (dragging = false));

canvas.addEventListener("pointermove", (e) => {
  if (!running || !dragging) return;

  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
  player.x = clamp(x, player.r, canvas.width - player.r);
});

/* ✅ زر البداية */
startBtn.addEventListener("click", startGame);
