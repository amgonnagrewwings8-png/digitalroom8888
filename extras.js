// ================================================
// 🚪 شاشة الدخول
// ================================================
const enterScreen = document.getElementById("enter-screen");

// صوت الباب (يتسوّى بالكود، ما يحتاج ملف)
function doorCreak() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime;
    const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(90, t);
    for (let k = 0; k < 10; k++) o.frequency.setValueAtTime(80 + Math.random() * 70, t + k * 0.07);
    f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 6;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.18, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    o.connect(f).connect(g).connect(ac.destination);
    o.start(t); o.stop(t + 0.85);
  } catch (e) {}
}
document.getElementById("enter-btn").addEventListener("click", () => {
  enterScreen.classList.add("opening");
  doorCreak();
  setTimeout(() => enterScreen.classList.add("hide"), 1000);
  // تشغيل الأغنية مع الدخول
  const audio = document.getElementById("audio");
  if (audio && audio.paused) document.getElementById("play").click();
  try { sessionStorage.setItem("nabi-entered", "yes"); } catch (e) {}
});

// زر leave: يرفض 🥺
const leaveBtn = document.getElementById("leave-btn");
if (leaveBtn) leaveBtn.addEventListener("click", () => {
  const msgs = ["no don't go 🥺", "stay pls ♡", "nope ✋", "press enter instead 🦋🐞"];
  const say = document.getElementById("leave-say");
  say.textContent = msgs[Math.floor(Math.random() * msgs.length)];
  say.classList.add("show");
  const pic = leaveBtn.parentNode;
  pic.classList.remove("nope"); void pic.offsetWidth; pic.classList.add("nope");
  clearTimeout(leaveBtn._t); leaveBtn._t = setTimeout(() => say.classList.remove("show"), 1800);
});

// إذا الزائر دخل قبل في نفس الجلسة، لا تطلع الشاشة مرة ثانية
try {
  if (sessionStorage.getItem("nabi-entered")) enterScreen.classList.add("hide");
} catch (e) {}


// ================================================
// 📝 ستيكي نوت تنسحب
// ================================================
const sticky = document.getElementById("sticky");
const stickyBar = document.getElementById("sticky-bar");
let dragX = 0, dragY = 0, dragging = false;

stickyBar.addEventListener("pointerdown", (e) => {
  if (e.target.id === "sticky-close") return;
  dragging = true;
  const box = sticky.getBoundingClientRect();
  dragX = e.clientX - box.left;
  dragY = e.clientY - box.top;
  sticky.classList.add("dragging");
  stickyBar.setPointerCapture(e.pointerId);
});
stickyBar.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  sticky.style.left = (e.clientX - dragX) + "px";
  sticky.style.top = (e.clientY - dragY) + "px";
  sticky.style.right = "auto";
  sticky.style.bottom = "auto";
});
stickyBar.addEventListener("pointerup", () => {
  dragging = false;
  sticky.classList.remove("dragging");
});

document.getElementById("sticky-close").addEventListener("click", () => {
  sticky.style.display = "none";
});

document.getElementById("copy-code").addEventListener("click", (e) => {
  const code = document.getElementById("button-code");
  code.select();
  const done = () => { e.target.textContent = "copied! ♡"; };
  if (navigator.clipboard) {
    navigator.clipboard.writeText(code.value).then(done).catch(() => { document.execCommand("copy"); done(); });
  } else {
    document.execCommand("copy");
    done();
  }
});


// ================================================
// 🐾 Mochi the pet
// ================================================
let pet = { food: 70, joy: 70, time: Date.now() };
try {
  const saved = JSON.parse(localStorage.getItem("nabi-pet"));
  if (saved) pet = saved;
} catch (e) {}

// موتشي تجوع وتطفش شوي شوي: تنقص 1 كل 3 دقايق، وما تنزل تحت 15
const minutesAway = Math.floor((Date.now() - pet.time) / 60000);
pet.food = Math.max(15, pet.food - Math.floor(minutesAway / 3));
pet.joy = Math.max(15, pet.joy - Math.floor(minutesAway / 3));
pet.time = Date.now();

const petSvg = document.getElementById("pet");
const petMouth = document.getElementById("pet-mouth");
const petStage = document.getElementById("pet-stage");

function savePet() {
  pet.time = Date.now();
  try { localStorage.setItem("nabi-pet", JSON.stringify(pet)); } catch (e) {}
}

function drawPet() {
  document.getElementById("bar-food").style.width = pet.food + "%";
  document.getElementById("bar-joy").style.width = pet.joy + "%";

  let mood, mouth, happyEyes = false;
  if (pet.food < 30) {
    mood = "i'm sooo hungry... (｡•́︿•̀｡)";
    mouth = "M73 111q7-6 14 0";
  } else if (pet.joy < 30) {
    mood = "play with me pls ;-;";
    mouth = "M75 108h10";
  } else if (pet.food > 80 && pet.joy > 80) {
    mood = "best day ever!! ♡♡♡";
    mouth = "M72 105q8 11 16 0z";
    happyEyes = true;
  } else {
    mood = "hi! i'm yuy ♡";
    mouth = "M73 106q3.5 4 7 0q3.5 4 7 0";
  }
  document.getElementById("pet-mood").textContent = mood;
  // يوي صورة، فلما تكون مبسوطة مرة تنور
  petSvg.classList.toggle("happy", happyEyes);
}

function petAnim(name, emoji) {
  petSvg.classList.remove("bounce", "spin", "wiggle");
  void petSvg.offsetWidth; // يعيد تشغيل الأنيميشن
  petSvg.classList.add(name);
  for (let i = 0; i < 3; i++) {
    const pop = document.createElement("span");
    pop.className = "pet-pop";
    pop.textContent = emoji;
    pop.style.left = (35 + Math.random() * 30) + "%";
    pop.style.top = (30 + Math.random() * 30) + "%";
    pop.style.animationDelay = (i * 0.15) + "s";
    petStage.appendChild(pop);
    setTimeout(() => pop.remove(), 1600);
  }
}

document.getElementById("pet-feed").addEventListener("click", () => {
  pet.food = Math.min(100, pet.food + 20);
  petAnim("bounce", "🍓");
  savePet(); drawPet();
});
document.getElementById("pet-play").addEventListener("click", () => {
  pet.joy = Math.min(100, pet.joy + 20);
  pet.food = Math.max(0, pet.food - 5);
  petAnim("spin", "⭐");
  savePet(); drawPet();
});
document.getElementById("pet-pat").addEventListener("click", () => {
  pet.joy = Math.min(100, pet.joy + 10);
  petAnim("wiggle", "💗");
  savePet(); drawPet();
});

// كل 3 دقايق وهي مفتوحة تنقص شوي
setInterval(() => {
  pet.food = Math.max(15, pet.food - 1);
  pet.joy = Math.max(15, pet.joy - 1);
  savePet(); drawPet();
}, 180000);

savePet();
drawPet();


// ================================================
// 🎨 Paint الوردي: أدوات حقيقية (قلم، فرشاة، ممحاة، تعبئة، بخاخ، خطوط وأشكال)
// ================================================
const canvas = document.getElementById("paint-canvas");
const ctx = canvas.getContext("2d", { willReadFrequently: true });
let color = "#ed9cf8";
let tool = "pencil";
let drawing = false;
let startX = 0, startY = 0, before = null;
const undoStack = [];
const W = () => canvas.clientWidth, H = () => canvas.clientHeight;
const TIPS = {
  pencil: "Pencil: draws a thin line.", brush: "Brush: draws using a brush.", eraser: "Eraser: erases a portion of the picture.",
  fill: "Fill With Color: fills an area with the current color.", picker: "Pick Color: picks up a color from the picture.",
  spray: "Airbrush: draws using an airbrush.", line: "Line: draws a straight line.", rect: "Rectangle: draws a rectangle.",
  ellipse: "Ellipse: draws an ellipse.", round: "Rounded Rectangle: draws a rounded rectangle.",
};

function fitCanvas() {
  const ratio = window.devicePixelRatio || 1;
  const w = W(), h = H();
  if (!w || !h) return;
  const old = document.createElement("canvas");
  old.width = canvas.width; old.height = canvas.height;
  old.getContext("2d").drawImage(canvas, 0, 0);
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  if (old.width > 1) ctx.drawImage(old, 0, 0, w, h);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
}
fitCanvas();
window.addEventListener("resize", fitCanvas);

function saveDrawing() {
  try { localStorage.setItem("nabi-paint2", canvas.toDataURL("image/png")); } catch (e) {}
}
try {
  const saved = localStorage.getItem("nabi-paint2");
  if (saved) { const img = new Image(); img.onload = () => ctx.drawImage(img, 0, 0, W(), H()); img.src = saved; }
} catch (e) {}
function snapshot() {
  undoStack.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
  if (undoStack.length > 25) undoStack.shift();
}

// الأدوات والألوان
const tip = document.getElementById("pp-tip");
document.querySelectorAll(".pp-tool").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll(".pp-tool").forEach((x) => x.classList.remove("on"));
  b.classList.add("on");
  tool = b.dataset.t;
  tip.textContent = TIPS[tool] || "";
}));
document.querySelector('.pp-tool[data-t="pencil"]').classList.add("on");
const cur = document.getElementById("pp-cur");
function setColor(c) { color = c; cur.style.background = c; }
document.querySelectorAll(".pp-color").forEach((b) => b.addEventListener("click", () => setColor(b.dataset.c)));
setColor(color);

// Edit = تراجع، × = مسح، File = حفظ
document.getElementById("pp-undo").addEventListener("click", () => {
  const last = undoStack.pop();
  if (last) { ctx.putImageData(last, 0, 0); saveDrawing(); }
});
document.getElementById("paint-clear").addEventListener("click", () => {
  snapshot();
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, W(), H());
  saveDrawing();
});
document.getElementById("paint-save").addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "untitled.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
});

// تعبئة بالون (Fill)
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function floodFill(x, y) {
  const ratio = canvas.width / W();
  const px = Math.floor(x * ratio), py = Math.floor(y * ratio);
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data, w = canvas.width, h = canvas.height;
  const i0 = (py * w + px) * 4;
  const t = [d[i0], d[i0 + 1], d[i0 + 2]];
  const [r, g, b] = hexRgb(color);
  if (Math.abs(t[0] - r) + Math.abs(t[1] - g) + Math.abs(t[2] - b) < 6) return;
  const seen = new Uint8Array(w * h);
  const same = (i) => !seen[i >> 2] && Math.abs(d[i] - t[0]) + Math.abs(d[i + 1] - t[1]) + Math.abs(d[i + 2] - t[2]) < 90;
  const stack = [[px, py]];
  while (stack.length) {
    let [sx, sy] = stack.pop();
    let i = (sy * w + sx) * 4;
    while (sx >= 0 && same(i)) { sx--; i -= 4; }
    sx++; i += 4;
    let up = false, down = false;
    while (sx < w && same(i)) {
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; seen[i >> 2] = 1;
      if (sy > 0) { const u = i - w * 4; if (same(u)) { if (!up) { stack.push([sx, sy - 1]); up = true; } } else up = false; }
      if (sy < h - 1) { const dn = i + w * 4; if (same(dn)) { if (!down) { stack.push([sx, sy + 1]); down = true; } } else down = false; }
      sx++; i += 4;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function shape(x, y) {
  ctx.putImageData(before, 0, 0);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  const w = x - startX, h = y - startY;
  if (tool === "line") { ctx.moveTo(startX, startY); ctx.lineTo(x, y); }
  else if (tool === "rect") ctx.rect(startX, startY, w, h);
  else if (tool === "round") { if (ctx.roundRect) ctx.roundRect(startX, startY, w, h, 8); else ctx.rect(startX, startY, w, h); }
  else if (tool === "ellipse") ctx.ellipse(startX + w / 2, startY + h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2);
  ctx.stroke();
}
function spray(x, y) {
  ctx.fillStyle = color;
  for (let k = 0; k < 14; k++) {
    const a = Math.random() * Math.PI * 2, r = Math.random() * 10;
    ctx.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r, 1, 1);
  }
}

function pos(e) {
  const r = canvas.getBoundingClientRect();
  return [e.clientX - r.left, e.clientY - r.top];
}
const xy = document.getElementById("pp-xy");
canvas.addEventListener("pointerdown", (e) => {
  const [x, y] = pos(e);
  if (tool === "picker") {
    const ratio = canvas.width / W();
    const p = ctx.getImageData(Math.floor(x * ratio), Math.floor(y * ratio), 1, 1).data;
    setColor("#" + [p[0], p[1], p[2]].map((v) => v.toString(16).padStart(2, "0")).join(""));
    return;
  }
  snapshot();
  if (tool === "fill") { floodFill(x, y); saveDrawing(); return; }
  drawing = true;
  canvas.setPointerCapture(e.pointerId);
  startX = x; startY = y;
  before = ctx.getImageData(0, 0, canvas.width, canvas.height);
  if (tool === "spray") { spray(x, y); return; }
  if (["line", "rect", "ellipse", "round"].includes(tool)) return;
  ctx.strokeStyle = tool === "eraser" ? "#fff" : color;
  ctx.lineWidth = tool === "pencil" ? 2 : tool === "brush" ? 7 : 14;
  ctx.lineCap = tool === "eraser" ? "square" : "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 0.1, y + 0.1);
  ctx.stroke();
});
canvas.addEventListener("pointermove", (e) => {
  const [x, y] = pos(e);
  xy.textContent = Math.round(x) + "," + Math.round(y);
  if (!drawing) return;
  if (tool === "spray") spray(x, y);
  else if (["line", "rect", "ellipse", "round"].includes(tool)) shape(x, y);
  else { ctx.lineTo(x, y); ctx.stroke(); }
});
const stop = () => { if (drawing) saveDrawing(); drawing = false; };
canvas.addEventListener("pointerup", stop);
canvas.addEventListener("pointerleave", stop);
