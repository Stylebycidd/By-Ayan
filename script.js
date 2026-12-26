const page1 = document.getElementById('page1');
const page2 = document.getElementById('page2');
const page3 = document.getElementById('page3');

const openBtn = document.getElementById('openBtn');
const toPage3Btn = document.getElementById('toPage3Btn');
const replayBtn = document.getElementById('replayBtn');

const audio = document.getElementById('birthdayAudio');
const canvas = document.getElementById('confettiCanvas');
const ctx = canvas.getContext('2d');

let confettiPieces = [];
let confettiAnimationId = null;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function showPage(targetPage) {
  [page1, page2, page3].forEach((page) => page.classList.remove('active'));
  targetPage.classList.add('active');
}

/* Confetti Engine */
function createConfetti(count = 110) {
  const colors = ['#f9a8d4', '#c084fc', '#ff7eb9', '#e6d6ff', '#ffd6e8', '#ffffff'];
  confettiPieces = [];

  for (let i = 0; i < count; i++) {
    confettiPieces.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      speedY: Math.random() * 2.5 + 1.5,
      speedX: Math.random() * 1.4 - 0.7,
      angle: Math.random() * 360,
      spin: Math.random() * 6 - 3
    });
  }
}

function drawConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  confettiPieces.forEach((p) => {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.angle * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    ctx.restore();

    p.y += p.speedY;
    p.x += p.speedX;
    p.angle += p.spin;

    if (p.y > canvas.height + 20) {
      p.y = -20;
      p.x = Math.random() * canvas.width;
    }
  });

  confettiAnimationId = requestAnimationFrame(drawConfetti);
}

function startConfetti() {
  if (!confettiAnimationId) {
    createConfetti();
    drawConfetti();
  }
}

function stopConfetti() {
  if (confettiAnimationId) {
    cancelAnimationFrame(confettiAnimationId);
    confettiAnimationId = null;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

/* Navigation & Audio Control */

// Page 1 -> Page 2 (Start Audio + Confetti)
openBtn.addEventListener('click', () => {
  showPage(page2);
  startConfetti();
  audio.currentTime = 0;
  audio.play().catch((err) => {
    console.log('Audio playback issue:', err);
  });
});

// Page 2 -> Page 3 (Stop Audio + Confetti)
toPage3Btn.addEventListener('click', () => {
  showPage(page3);
  stopConfetti();
  audio.pause();
  audio.currentTime = 0;
});

// Replay back to Page 1
replayBtn.addEventListener('click', () => {
  showPage(page1);
  stopConfetti();
  audio.pause();
  audio.currentTime = 0;
});
