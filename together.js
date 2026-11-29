// ================================================
// 🫙 جرة الأمنيات + ⏳ الكبسولة الزمنية (لفوفا وميتو، أونلاين)
// الأمنيات: في جدول kv باسم "wishes"
// الكبسولة: في جدول messages باسم "capsule"
// ================================================
(() => {
  const API = "https://qpnjpweotjtkxyhznsyr.supabase.co/rest/v1/";
  const KEY = "sb_publishable_N_u0RNDg14qOFw4fZC_exQ_xCDaYJDk";
  const H = { apikey: KEY, "Content-Type": "application/json" };
  const oops = () => alert("ما انحفظ 😞 تأكدي من النت وجربي مرة ثانية");
  const who = (el) => (el.dataset.side === "mito" ? "meto" : "fofa");

  // ---------- 🫙 الأمنيات ----------
  const jars = [...document.querySelectorAll(".wishjar")];
  let wishes = [];
  async function loadWishes() {
    const r = await fetch(API + "kv?select=value&key=eq.wishes", { headers: H, cache: "no-store" });
    if (!r.ok) throw new Error(r.status);
    const rows = await r.json();
    wishes = rows.length ? JSON.parse(rows[0].value) : [];
  }
  async function saveWishes() {
    const r = await fetch(API + "kv?on_conflict=key", {
      method: "POST",
      headers: { ...H, Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify({ key: "wishes", value: JSON.stringify(wishes), updated_at: new Date().toISOString() }),
    });
    if (!r.ok) throw new Error(r.status);
  }
  // نجيب آخر نسخة، نعدل، ونحفظ (عشان ما تضيع أمنية كتبتها الثانية)
  async function changeWishes(fn) {
    try { await loadWishes(); fn(); await saveWishes(); drawJars(); } catch (e) { oops(); }
  }
  function drawJars() {
    jars.forEach((jar) => {
      const list = jar.querySelector(".jar-list");
      const papers = jar.querySelector(".jar-papers");
      list.textContent = "";
      papers.textContent = "";
      const open = wishes.filter((w) => !w.done).length;
      jar.querySelector(".jar-count").textContent = open;
      wishes.slice().reverse().forEach((w) => {
        const li = document.createElement("li");
        li.className = "wish" + (w.done ? " done" : "");
        const mark = document.createElement("i");
        mark.textContent = w.done ? "✓" : w.by === "meto" ? "🐞" : "🦋";
        const t = document.createElement("span");
        t.textContent = w.text;
        t.dir = "auto";
        li.append(mark, t);
        li.title = w.done ? "tap to undo" : "tap when you've done it";
        li.addEventListener("click", () => changeWishes(() => {
          const x = wishes.find((y) => y.id === w.id);
          if (x) x.done = !x.done;
        }));
        list.appendChild(li);
      });
      // ورق ملون صغير داخل الجرة (واحد لكل أمنية ما تحققت)
      wishes.filter((w) => !w.done).slice(-18).forEach((w, i) => {
        const p = document.createElement("b");
        p.style.setProperty("--r", ((i * 47) % 70) - 35 + "deg");
        p.style.setProperty("--x", ((i * 37) % 70) + 10 + "%");
        p.style.setProperty("--y", 85 - Math.floor(i / 4) * 14 + "%");
        p.className = w.by === "meto" ? "pm" : "pf";
        papers.appendChild(p);
      });
    });
  }
  jars.forEach((jar) => {
    jar.querySelector(".jar-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = e.currentTarget.querySelector("input");
      const text = inp.value.trim();
      if (!text) return;
      inp.value = "";
      changeWishes(() => wishes.push({ id: Date.now() + Math.random().toString(36).slice(2, 6), by: who(jar), text, done: false }));
      jar.classList.remove("plop"); void jar.offsetWidth; jar.classList.add("plop");
    });
  });
  if (jars.length) {
    loadWishes().then(drawJars).catch(() => {});
    setInterval(() => { if (!document.hidden) loadWishes().then(drawJars).catch(() => {}); }, 20000);
  }

  // ---------- ⏳ الكبسولة الزمنية ----------
  const caps = [...document.querySelectorAll(".capsule")];
  let letters = [];
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const pretty = (s) => parseDay(s).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }).toLowerCase();

  async function loadCaps() {
    const r = await fetch(API + "messages?select=id,text,created_at&who=eq.capsule&order=id.asc", { headers: H, cache: "no-store" });
    if (!r.ok) throw new Error(r.status);
    letters = (await r.json()).map((row) => { try { return { id: row.id, ...JSON.parse(row.text) }; } catch (e) { return null; } }).filter(Boolean);
  }
  function drawCaps() {
    caps.forEach((cap) => {
      const box = cap.querySelector(".cap-list");
      box.textContent = "";
      if (!letters.length) {
        const p = document.createElement("p");
        p.className = "cap-empty";
        p.textContent = "no letters buried yet...";
        box.appendChild(p);
      }
      letters.slice().sort((a, b) => a.open.localeCompare(b.open)).forEach((l) => {
        const ready = parseDay(l.open) <= today();
        const days = Math.ceil((parseDay(l.open) - today()) / 864e5);
        const item = document.createElement("div");
        item.className = "cap-item" + (ready ? " ready" : "");
        const icon = document.createElement("span");
        icon.className = "cap-icon";
        icon.textContent = ready ? "💌" : "🔒";
        const info = document.createElement("div");
        const top = document.createElement("b");
        top.textContent = "from " + l.from + " to " + l.to + (l.from === "fofa" ? " 🦋" : " 🐞");
        const sub = document.createElement("small");
        sub.textContent = ready ? "opened on " + pretty(l.open) + " · tap to read" : "opens on " + pretty(l.open) + " · " + days + (days === 1 ? " day" : " days") + " left";
        info.append(top, sub);
        item.append(icon, info);
        if (ready) {
          const body = document.createElement("p");
          body.className = "cap-body";
          body.dir = "auto";
          body.textContent = l.text;
          body.hidden = true;
          info.appendChild(body);
          item.addEventListener("click", () => { body.hidden = !body.hidden; });
        } else {
          item.addEventListener("click", () => {
            item.classList.remove("nope"); void item.offsetWidth; item.classList.add("nope");
          });
        }
        box.appendChild(item);
      });
    });
  }
  caps.forEach((cap) => {
    const form = cap.querySelector(".cap-form");
    const date = form.querySelector("input[type=date]");
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    date.min = tomorrow.toISOString().slice(0, 10);
    cap.querySelector(".cap-new").addEventListener("click", () => { form.hidden = !form.hidden; if (!form.hidden) form.querySelector("textarea").focus(); });
    cap.querySelector(".cap-cancel").addEventListener("click", () => { form.hidden = true; });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = form.querySelector("textarea").value.trim();
      if (!text || !date.value) return;
      const from = who(cap), to = from === "fofa" ? "meto" : "fofa";
      try {
        const r = await fetch(API + "messages", { method: "POST", headers: H, body: JSON.stringify({ who: "capsule", text: JSON.stringify({ from, to, open: date.value, text }) }) });
        if (!r.ok) throw new Error(r.status);
        form.querySelector("textarea").value = "";
        form.hidden = true;
        await loadCaps();
        drawCaps();
      } catch (err) { oops(); }
    });
  });
  if (caps.length) {
    loadCaps().then(drawCaps).catch(() => {});
    setInterval(() => { if (!document.hidden) loadCaps().then(drawCaps).catch(() => {}); }, 60000);
  }
})();
