// Feel: floating damage numbers, ink-splash particles, screen shake.

let canvas = null;
let ctx = null;
let particles = [];
let raf = 0;

export function initFx() {
  canvas = document.getElementById('fx');
  ctx = canvas.getContext('2d');
  const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  addEventListener('resize', resize);
  resize();
}

function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter((p) => p.life > 0);
  for (const p of particles) {
    p.life -= 1;
    p.x += p.vx; p.y += p.vy; p.vy += 0.24;
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (particles.length) raf = requestAnimationFrame(loop);
  else raf = 0;
}

export function burst(x, y, color, n = 16, speed = 4.2) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = (0.35 + Math.random() * 0.85) * speed;
    particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.6,
      r: 2 + Math.random() * 3.6, color,
      life: 34 + Math.random() * 26, maxLife: 60,
    });
  }
  if (!raf) raf = requestAnimationFrame(loop);
}

export function floatText(x, y, text, color = '#ffd9d4', size = 34) {
  const el = document.createElement('div');
  el.className = 'dmg-num';
  el.textContent = text;
  el.style.left = `${x + (Math.random() * 36 - 18)}px`;
  el.style.top = `${y}px`;
  el.style.color = color;
  el.style.fontSize = `${size}px`;
  document.getElementById('stage').appendChild(el);
  setTimeout(() => el.remove(), 1080);
}

export function shakeStage(power = 6) {
  const stage = document.getElementById('screen');
  stage.animate(
    [
      { transform: 'translate(0,0)' },
      { transform: `translate(${-power}px, ${power * 0.4}px)` },
      { transform: `translate(${power}px, ${-power * 0.3}px)` },
      { transform: `translate(${-power * 0.5}px, 0)` },
      { transform: 'translate(0,0)' },
    ],
    { duration: 300, easing: 'ease-out' },
  );
}

export function centerOf(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
