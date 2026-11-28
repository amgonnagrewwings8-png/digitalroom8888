// ================================================
// ♡ Together Since: كم صار لفوفا وميتو مع بعض
// التاريخ تغيرينه من index.html في data-start
// ================================================
(() => {
  const box = document.getElementById("together");
  if (!box) return;
  const [y, m, d] = box.dataset.start.split("-").map(Number);
  const start = new Date(y, m - 1, d);
  const pad = (n) => String(n).padStart(2, "0");
  document.getElementById("tg-since").textContent =
    "since " + start.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }).toLowerCase();

  function tick() {
    const now = new Date();
    const ms = Math.max(0, now - start);
    const days = Math.floor(ms / 864e5);
    document.getElementById("tg-days").textContent = days.toLocaleString("en");
    document.getElementById("tg-h").textContent = pad(Math.floor(ms / 36e5) % 24);
    document.getElementById("tg-m").textContent = pad(Math.floor(ms / 6e4) % 60);
    document.getElementById("tg-s").textContent = pad(Math.floor(ms / 1e3) % 60);
    // الذكرى الجاية
    let next = new Date(now.getFullYear(), start.getMonth(), start.getDate());
    if (next <= now) next = new Date(now.getFullYear() + 1, start.getMonth(), start.getDate());
    const left = Math.ceil((next - now) / 864e5);
    const years = next.getFullYear() - start.getFullYear();
    document.getElementById("tg-next").textContent =
      left === 365 || left === 366 ? "happy anniversary 🎉" : left + " days until our " + years + (years === 1 ? "st" : years === 2 ? "nd" : years === 3 ? "rd" : "th") + " anniversary ♡";
  }
  tick();
  setInterval(tick, 1000);
})();

// ================================================
// 🎀 Sticker Sheets: لفوفا ولميتو (كل وحدة لها ستكراتها وحفظها)
// كل صندوق .stickers-box فيه:
//   data-img = صورة الستكرات (١٠ أعمدة)   data-rows = عدد الصفوف
//   data-key = مكان الحفظ   data-side = fofa أو mito   data-groups = التبويبات
// ================================================
document.querySelectorAll(".stickers-box").forEach((box) => {
  const sheet = box.querySelector(".sticker-sheet");
  const tabs = box.querySelector(".sticker-tabs");
  const IMG = box.dataset.img, ROWS = Number(box.dataset.rows), KEY = box.dataset.key, SIDE = box.dataset.side;
  const GROUPS = JSON.parse(box.dataset.groups); // {"اسم": [من, إلى]}
  let stuck = [];
  try { stuck = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(stuck)); } catch (e) {} };

  function paint(el, n) {
    el.style.backgroundImage = 'url("' + IMG + '")';
    el.style.backgroundSize = "1000% " + ROWS * 100 + "%";
    el.style.backgroundPosition = ((n % 10) / 9) * 100 + "% " + (Math.floor(n / 10) / (ROWS - 1)) * 100 + "%";
  }
  const wrap = document.getElementById(SIDE === "mito" ? "mito-page" : "container") || document.body;
  function base() {
    const r = wrap.getBoundingClientRect();
    return { left: r.left + window.scrollX, top: r.top + window.scrollY, w: r.width };
  }
  function place(el, s) {
    const b = base();
    el.style.left = b.left + s.x * b.w + "px";
    el.style.top = b.top + s.y + "px";
  }
  function remember(el, s) {
    const b = base();
    s.x = (parseFloat(el.style.left) - b.left) / b.w;
    s.y = parseFloat(el.style.top) - b.top;
  }
  function makeStuck(s) {
    const el = document.createElement("span");
    el.className = "stuck stuck-" + SIDE;
    paint(el, s.n);
    el.style.setProperty("--r", s.r + "deg");
    el._s = s;
    document.body.appendChild(el);
    place(el, s);
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      el.classList.add("dragging");
      const sx = e.pageX - parseFloat(el.style.left), sy = e.pageY - parseFloat(el.style.top);
      const move = (ev) => { el.style.left = ev.pageX - sx + "px"; el.style.top = ev.pageY - sy + "px"; };
      const up = () => {
        el.classList.remove("dragging");
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
        remember(el, s);
        save();
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
    });
    el.addEventListener("dblclick", () => { stuck = stuck.filter((x) => x !== s); el.remove(); save(); });
    return el;
  }
  function showGroup(g) {
    tabs.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.g === g));
    sheet.textContent = "";
    const [from, to] = GROUPS[g];
    for (let n = from; n <= to; n++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sticker";
      b.setAttribute("aria-label", "sticker");
      paint(b, n);
      b.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const s = { n, x: 0, y: 0, r: Math.round(Math.random() * 24 - 12) };
        const el = makeStuck(s);
        const half = el.offsetWidth / 2;
        el.style.left = e.pageX - half + "px";
        el.style.top = e.pageY - half + "px";
        el.classList.add("dragging");
        const move = (ev) => { el.style.left = ev.pageX - half + "px"; el.style.top = ev.pageY - half + "px"; };
        const up = () => {
          el.classList.remove("dragging");
          document.removeEventListener("pointermove", move);
          document.removeEventListener("pointerup", up);
          remember(el, s);
          stuck.push(s);
          save();
        };
        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", up);
      });
      sheet.appendChild(b);
    }
  }
  tabs.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => showGroup(b.dataset.g)));
  showGroup(Object.keys(GROUPS)[0]);

  stuck.forEach((s) => makeStuck(s));
  const replace = () => document.querySelectorAll(".stuck-" + SIDE).forEach((el) => place(el, el._s));
  window.addEventListener("resize", replace);
  window.addEventListener("load", replace);
  document.addEventListener("sidechange", () => setTimeout(replace, 50));
  box.querySelector(".sticker-clear").addEventListener("click", () => {
    document.querySelectorAll(".stuck-" + SIDE).forEach((el) => el.remove());
    stuck = [];
    save();
  });
});

// ================================================
// 🖼 الصور الجانبية: لو الشاشة ضيقة ما فيه مكان على الجوانب،
// فتنتقل داخل الصفحة (Photo Dump عند فوفا، photo booth عند ميتو)
// ================================================
(() => {
  const groups = [
    { els: [...document.querySelectorAll(".f-side")], home: document.getElementById("fofa-side-home") },
    { els: [...document.querySelectorAll(".m-side")], home: document.getElementById("meto-side-home") },
  ];
  groups.forEach((g) => g.els.forEach((el) => { el._origin = el.parentNode; el._next = el.nextSibling; }));
  function place() {
    const narrow = window.innerWidth < 1420;
    groups.forEach((g) => {
      if (!g.home) return;
      const row = g.home.querySelector(".side-row");
      g.els.forEach((el) => {
        if (narrow && el.parentNode !== row) row.appendChild(el);
        if (!narrow && el.parentNode === row) el._origin.insertBefore(el, el._next);
      });
      g.home.classList.toggle("has", narrow);
    });
  }
  place();
  window.addEventListener("resize", place);
})();

// ================================================
// 🧭 القائمة: تنزل للمربع وتلمّعه، و "meto's side" تقلب الصفحة
// ================================================
document.querySelectorAll('.nav a[href^="#sec-"]').forEach((a) => a.addEventListener("click", () => {
  const box = document.querySelector(a.getAttribute("href"));
  if (!box) return;
  box.classList.remove("flash-box"); void box.offsetWidth; box.classList.add("flash-box");
}));
const navMeto = document.getElementById("nav-meto");
if (navMeto) navMeto.addEventListener("click", (e) => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: "smooth" });
  const flip = document.getElementById("flip-btn");
  if (flip) flip.click();
});
