// ================================================
// 🖥 MacPaint ميتو: أبيض وأسود، أدوات وأنماط مثل الماك القديم
// ================================================
(() => {
  const box = document.getElementById("macpaint");
  if (!box) return;
  const canvas = document.getElementById("mp-canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  // ٣١ نمط (كل نمط ٨ صفوف × ٨ بكسل)
  const PATS = [
    "8888888888888888", "77DD77DD77DD77DD", "AA55AA55AA55AA55", "8822882288228822", "FF000000FF000000", "FF808080FF080808",
    "0102040810204080", "8040201008040201", "F0F0F0F00F0F0F0F", "8142241818244281", "1824428181422418", "00663C18183C6600",
    "FFFFFFFFFFFFFFFF", "0000000000000000", "DD77DD77DD77DD77", "8800220088002200", "1100440011004400", "8000080080000800",
    "FF80808080808080", "C0C00C0CC0C00C0C", "03060C183060C081", "E070381C0E0783C1", "FF00FF00FF00FF00", "CCCC3333CCCC3333",
    "1028448201000000", "70F8F8F870000000", "AA00AA00AA00AA00", "8142241818244281", "0F1E3C78F0E1C387", "44AA110044AA1100", "BF00BFBFB0B0B0B0",
  ];
  function patCanvas(hex, scale) {
    const c = document.createElement("canvas");
    c.width = c.height = 8 * scale;
    const x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = "#000";
    for (let r = 0; r < 8; r++) {
      const byte = parseInt(hex.substr(r * 2, 2), 16) || 0;
      for (let b = 0; b < 8; b++) if (byte & (128 >> b)) x.fillRect(b * scale, r * scale, scale, scale);
    }
    return c;
  }
  let pattern = 12; // أسود
  let tool = "brush", width = 1, drawing = false;
  let sx = 0, sy = 0, before = null, path = [];
  const undo = [];
  const W = () => canvas.clientWidth, H = () => canvas.clientHeight;

  // نعرض الأنماط على الأزرار
  box.querySelectorAll(".mp-pat").forEach((b) => {
    const n = Number(b.dataset.p);
    b.style.backgroundImage = "url(" + patCanvas(PATS[n], 2).toDataURL() + ")";
    b.addEventListener("click", () => setPattern(n));
  });
  const cur = document.getElementById("mp-cur");
  function setPattern(n) {
    pattern = n;
    cur.style.backgroundImage = "url(" + patCanvas(PATS[n], 2).toDataURL() + ")";
    box.querySelectorAll(".mp-pat").forEach((b) => b.classList.toggle("on", Number(b.dataset.p) === n));
  }
  const fillStyle = () => ctx.createPattern(patCanvas(PATS[pattern], 2), "repeat");

  // الأدوات
  box.querySelectorAll(".mp-tool").forEach((b) => b.addEventListener("click", () => {
    if (["lasso", "select", "hand"].includes(b.dataset.t)) return; // للزينة
    box.querySelectorAll(".mp-tool").forEach((x) => x.classList.remove("on"));
    b.classList.add("on");
    tool = b.dataset.t;
  }));
  box.querySelector('.mp-tool[data-t="brush"]').classList.add("on");
  const check = document.getElementById("mp-check");
  function setWidth(btn) {
    width = Number(btn.dataset.w);
    check.style.left = (parseFloat(btn.style.left) - 3.2) + "%";
    check.style.top = (parseFloat(btn.style.top) + 0.4) + "%";
  }
  box.querySelectorAll(".mp-w").forEach((b) => b.addEventListener("click", () => setWidth(b)));
  setWidth(box.querySelectorAll(".mp-w")[1]);
  setPattern(12);

  function fit() {
    const ratio = window.devicePixelRatio || 1;
    const w = W(), h = H();
    if (!w || !h) return;
    const old = document.createElement("canvas");
    old.width = canvas.width; old.height = canvas.height;
    old.getContext("2d").drawImage(canvas, 0, 0);
    canvas.width = w * ratio; canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);
    if (old.width > 1) ctx.drawImage(old, 0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
  }
  fit();
  window.addEventListener("resize", fit);
  document.addEventListener("sidechange", () => setTimeout(fit, 60));

  const KEY = "meto-macpaint";
  const save = () => { try { localStorage.setItem(KEY, canvas.toDataURL("image/png")); } catch (e) {} };
  try {
    const s = localStorage.getItem(KEY);
    if (s) { const img = new Image(); img.onload = () => ctx.drawImage(img, 0, 0, W(), H()); img.src = s; }
  } catch (e) {}
  const snap = () => { undo.push(ctx.getImageData(0, 0, canvas.width, canvas.height)); if (undo.length > 25) undo.shift(); };

  document.getElementById("mp-undo").addEventListener("click", () => { const u = undo.pop(); if (u) { ctx.putImageData(u, 0, 0); save(); } });
  document.getElementById("mp-clear").addEventListener("click", () => { snap(); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W(), H()); save(); });
  document.getElementById("mp-save").addEventListener("click", () => {
    const a = document.createElement("a");
    a.download = "untitled.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  });

  // أشكال
  function heartPath(x, y, w, h) {
    ctx.moveTo(x + w / 2, y + h);
    ctx.bezierCurveTo(x - w * 0.1, y + h * 0.55, x, y - h * 0.05, x + w * 0.25, y);
    ctx.bezierCurveTo(x + w * 0.4, y, x + w / 2, y + h * 0.15, x + w / 2, y + h * 0.25);
    ctx.bezierCurveTo(x + w / 2, y + h * 0.15, x + w * 0.6, y, x + w * 0.75, y);
    ctx.bezierCurveTo(x + w, y - h * 0.05, x + w * 1.1, y + h * 0.55, x + w / 2, y + h);
  }
  function shape(x, y) {
    ctx.putImageData(before, 0, 0);
    const x0 = Math.min(sx, x), y0 = Math.min(sy, y), w = Math.abs(x - sx), h = Math.abs(y - sy);
    ctx.beginPath();
    const t = tool.replace(/^f/, "");
    if (tool === "line") { ctx.moveTo(sx, sy); ctx.lineTo(x, y); }
    else if (t === "rect") ctx.rect(x0, y0, w, h);
    else if (t === "rrect") { if (ctx.roundRect) ctx.roundRect(x0, y0, w, h, 10); else ctx.rect(x0, y0, w, h); }
    else if (t === "oval") ctx.ellipse(x0 + w / 2, y0 + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    else if (t === "heart") heartPath(x0, y0, w, h);
    if (tool.startsWith("f") && tool !== "free") { ctx.fillStyle = fillStyle(); ctx.fill(); }
    ctx.strokeStyle = "#000";
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function freeShape() {
    ctx.putImageData(before, 0, 0);
    ctx.beginPath();
    path.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (tool === "ffree") { ctx.closePath(); ctx.fillStyle = fillStyle(); ctx.fill(); }
    ctx.strokeStyle = "#000"; ctx.lineWidth = width; ctx.stroke();
  }
  function spray(x, y) {
    ctx.fillStyle = fillStyle();
    for (let k = 0; k < 16; k++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * 12;
      ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 2, 2);
    }
  }
  function flood(x, y) {
    const ratio = canvas.width / W();
    const px = Math.floor(x * ratio), py = Math.floor(y * ratio);
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = img.data, w = canvas.width, h = canvas.height;
    const target = d[(py * w + px) * 4] > 127;
    const mask = new Uint8Array(w * h);
    const stack = [[px, py]];
    while (stack.length) {
      const [cx, cy] = stack.pop();
      if (cx < 0 || cy < 0 || cx >= w || cy >= h) continue;
      const i = cy * w + cx;
      if (mask[i] || (d[i * 4] > 127) !== target) continue;
      mask[i] = 1;
      stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
    }
    const p = patCanvas(PATS[pattern], Math.round(2 * ratio)).getContext("2d").getImageData(0, 0, Math.round(16 * ratio), Math.round(16 * ratio));
    const pw = p.width;
    for (let i = 0; i < w * h; i++) if (mask[i]) {
      const x2 = (i % w) % pw, y2 = Math.floor(i / w) % pw;
      const v = p.data[(y2 * pw + x2) * 4];
      d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  // الكتابة
  const input = document.getElementById("mp-text");
  let tx = 0, ty = 0;
  function writeText() {
    if (input.hidden) return;
    const t = input.value.trim();
    input.hidden = true;
    if (!t) return;
    snap();
    ctx.fillStyle = "#000";
    ctx.font = '16px "Pixelify Sans", monospace';
    ctx.textBaseline = "top";
    ctx.fillText(t, tx, ty);
    save();
  }
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") writeText(); if (e.key === "Escape") { input.hidden = true; } });
  input.addEventListener("blur", writeText);

  const pos = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener("pointerdown", (e) => {
    const [x, y] = pos(e);
    if (tool === "text") {
      e.preventDefault();
      writeText();
      tx = x; ty = y;
      const r = canvas.getBoundingClientRect(), br = box.getBoundingClientRect();
      input.style.left = r.left - br.left + x + "px";
      input.style.top = r.top - br.top + y + "px";
      input.value = "";
      input.hidden = false;
      requestAnimationFrame(() => input.focus());
      return;
    }
    snap();
    if (tool === "fill") { flood(x, y); save(); return; }
    drawing = true;
    canvas.setPointerCapture(e.pointerId);
    sx = x; sy = y; path = [[x, y]];
    before = ctx.getImageData(0, 0, canvas.width, canvas.height);
    if (tool === "spray") return spray(x, y);
    if (["pencil", "brush", "eraser"].includes(tool)) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y + 0.1);
      ctx.lineCap = tool === "eraser" ? "square" : "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = tool === "pencil" ? 1.5 : tool === "brush" ? 4 + width * 1.5 : 16;
      ctx.strokeStyle = tool === "eraser" ? "#fff" : tool === "pencil" ? "#000" : fillStyle();
      ctx.stroke();
    }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drawing) return;
    const [x, y] = pos(e);
    if (tool === "spray") spray(x, y);
    else if (["pencil", "brush", "eraser"].includes(tool)) { ctx.lineTo(x, y); ctx.stroke(); }
    else if (tool === "free" || tool === "ffree") { path.push([x, y]); freeShape(); }
    else shape(x, y);
  });
  const stop = () => { if (drawing) save(); drawing = false; };
  canvas.addEventListener("pointerup", stop);
  canvas.addEventListener("pointercancel", stop);
})();
