// MOVING BACKGROUND: a small show of a cyber attack being blocked.
// Blue dots are normal traffic. Red dots are attack traffic, stopped at the shield.
{
const BLUE = "125,180,255", RED = "255,96,96";
const NORMAL_SECONDS = 4, ATTACK_SECONDS = 5, CALM_SECONDS = 2;   // change the timing here

const hero = document.getElementById("top"), canvas = document.getElementById("network");
const photo = hero.querySelector("img"), label = document.getElementById("status"), pause = document.getElementById("pause");
const pen = canvas.getContext("2d");
// each computer in the network: [direction in degrees, distance from the shield]
const places = [[-172,1.36],[-150,1.5],[-128,1.3],[-104,1.34],[-76,1.32],[-52,1.4],[-28,1.34],[-6,1.3],[18,1.32],[158,1.34],[140,1.5],[38,1.4]];
const attackers = [0,2,4,5,7,9];
let W = 0, H = 0, X = 0, Y = 0, R = 0, nodes = [], dots = [], sparks = [], hits = [], clock = 0, last = 0, wait = 0, frame = 0;
let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches, visible = true;

function measure() {
  const box = hero.getBoundingClientRect(), p = photo.getBoundingClientRect(), sharp = Math.min(devicePixelRatio || 1, 2);
  W = box.width; H = box.height;
  canvas.width = W * sharp; canvas.height = H * sharp;
  pen.setTransform(sharp, 0, 0, sharp, 0, 0);
  X = p.left - box.left + p.width * 0.56;
  Y = p.top - box.top + p.width * 0.52;
  R = p.width * (W < 700 ? 0.46 : 0.53);
  nodes = places.map(([deg, far]) => {
    const a = deg * Math.PI / 180;
    return { x: Math.max(W < 700 ? 14 : W * 0.5, Math.min(W - 14, X + Math.cos(a) * R * far)), y: Math.max(14, Math.min(H - 14, Y + Math.sin(a) * R * far)) };
  });
  dots = []; sparks = []; hits = [];
}

const stage = () => {
  const t = clock % (NORMAL_SECONDS + ATTACK_SECONDS + CALM_SECONDS);
  return t < NORMAL_SECONDS ? "normal" : t < NORMAL_SECONDS + ATTACK_SECONDS ? "attack" : "blocked";
};
const circle = (x, y, r, color) => { pen.fillStyle = color; pen.beginPath(); pen.arc(x, y, r, 0, 7); pen.fill(); };
const line = (a, b, color, width) => { pen.strokeStyle = color; pen.lineWidth = width; pen.beginPath(); pen.moveTo(a.x, a.y); pen.lineTo(b.x, b.y); pen.stroke(); };

function move(dt) {
  clock += dt; wait -= dt;
  const attack = stage() === "attack";
  if (wait <= 0) {
    wait = attack ? 0.035 : 0.16;
    const bad = attack && Math.random() < 0.85;
    const from = bad ? attackers[Math.random() * attackers.length | 0] : Math.random() * nodes.length | 0;
    dots.push({ from, bad, go: 0, speed: bad ? 0.9 + Math.random() * 0.7 : 0.35 + Math.random() * 0.25, side: bad ? (Math.random() - 0.5) * 20 : 0 });
  }
  dots = dots.filter(d => {
    const n = nodes[d.from], long = Math.hypot(X - n.x, Y - n.y), a = Math.atan2(n.y - Y, n.x - X);
    d.go += d.speed * dt;
    d.x = n.x + (X - n.x) * d.go - Math.sin(a) * d.side; d.y = n.y + (Y - n.y) * d.go + Math.cos(a) * d.side;
    if (d.bad && long * (1 - d.go) <= R) {                       // the shield stops it
      hits.push({ a: Math.atan2(d.y - Y, d.x - X), life: 1 });
      for (let i = 0; i < 3; i++) { const s = a + (Math.random() - 0.5) * 2; sparks.push({ x: d.x, y: d.y, vx: Math.cos(s) * 80, vy: Math.sin(s) * 80, life: 1 }); }
      return false;
    }
    return d.go < 1;
  });
  hits = hits.filter(h => (h.life -= dt * 2.2) > 0);
  sparks = sparks.filter(s => { s.x += s.vx * dt; s.y += s.vy * dt; return (s.life -= dt * 2) > 0; });
}

function draw() {
  const attack = stage() === "attack", color = attack ? RED : BLUE;
  pen.clearRect(0, 0, W, H);
  circle(X, Y, R, "#12305f"); circle(X, Y, R * 0.68, "#1b4a8f");
  nodes.forEach((n, i) => {
    const bad = attack && attackers.includes(i);
    line(n, nodes[(i + 1) % 9] && i < 8 ? nodes[i + 1] : n, `rgba(${BLUE},.35)`, 1.2);
    const a = Math.atan2(n.y - Y, n.x - X);
    line(n, { x: X + Math.cos(a) * R, y: Y + Math.sin(a) * R }, `rgba(${bad ? RED : BLUE},.6)`, 1.4);
  });
  // shield: two turning rings
  pen.lineWidth = 2.5; pen.strokeStyle = `rgba(${BLUE},.9)`; pen.setLineDash([R * 0.5, R * 0.12]); pen.lineDashOffset = -clock * 26;
  pen.beginPath(); pen.arc(X, Y, R, 0, 7); pen.stroke();
  pen.lineWidth = 1.2; pen.strokeStyle = `rgba(${BLUE},.5)`; pen.setLineDash([3, 9]); pen.lineDashOffset = clock * 18;
  pen.beginPath(); pen.arc(X, Y, R * 0.92, 0, 7); pen.stroke(); pen.setLineDash([]);
  hits.forEach(h => { pen.strokeStyle = `rgba(${RED},${h.life})`; pen.lineWidth = 6; pen.beginPath(); pen.arc(X, Y, R + 2, h.a - 0.12, h.a + 0.12); pen.stroke(); });
  dots.forEach(d => circle(d.x, d.y, d.bad ? 3.4 : 3, `rgb(${d.bad ? RED : BLUE})`));
  sparks.forEach(s => circle(s.x, s.y, 1.8, `rgba(${RED},${s.life})`));
  nodes.forEach((n, i) => {
    const bad = attack && attackers.includes(i), c = bad ? RED : BLUE;
    circle(n.x, n.y, bad ? 14 + Math.sin(clock * 9) * 3 : 11, `rgba(${c},.2)`); circle(n.x, n.y, i % 3 ? 5 : 7, `rgb(${c})`);
  });
  const words = { normal: "Normal traffic", attack: "DDoS attack detected", blocked: "Attack blocked" }[stage()];
  if (label.textContent !== words) { label.textContent = words; label.className = stage(); }
}

function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  move(dt); draw(); frame = requestAnimationFrame(loop);
}
function run() {
  cancelAnimationFrame(frame);
  pause.textContent = playing ? "Pause" : "Play";
  if (playing && visible) { last = performance.now(); frame = requestAnimationFrame(loop); } else draw();
}
pause.addEventListener("click", () => { playing = !playing; run(); });
new IntersectionObserver(e => { visible = e[0].isIntersecting; run(); }).observe(hero);   // stop when out of sight
new ResizeObserver(() => { measure(); draw(); }).observe(hero);
photo.addEventListener("load", () => { measure(); draw(); });
measure(); run();
}
