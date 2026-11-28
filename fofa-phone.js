// ================================================
// 📱 جوال فوفا: نفس فكرة جوال ميتو بس وردي
// الشات نفسه من chat.txt بس من جهة فوفا
// ================================================
(() => {
  const phone = document.getElementById("fphone");
  if (!phone) return;
  const views = phone.querySelectorAll(".ph-view");
  const show = (v) => views.forEach((el) => el.classList.toggle("on", el.dataset.v === v));

  function tick() {
    const now = new Date();
    const t = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    phone.querySelectorAll(".fp-time").forEach((el) => { el.textContent = t; });
    document.getElementById("fp-date").textContent = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }).toLowerCase();
  }
  tick(); setInterval(tick, 20000);

  phone.querySelector(".ph-lock").addEventListener("click", () => show("home"));
  phone.querySelector(".ph-homebar").addEventListener("click", () => {
    show(phone.querySelector(".ph-home.on") ? "lock" : "home");
  });
  phone.querySelectorAll(".ph-app").forEach((b) => b.addEventListener("click", () => {
    show(b.dataset.open);
    if (b.dataset.open === "dms") list.scrollTop = list.scrollHeight;
  }));
  phone.querySelectorAll(".ph-back").forEach((b) => b.addEventListener("click", () => {
    closeFull();
    show("home");
  }));

  // الصور
  const full = phone.querySelector(".ph-full");
  const fullImg = full.querySelector("img"), fullVid = full.querySelector("video");
  function closeFull() { fullVid.pause(); full.hidden = true; }
  phone.querySelectorAll(".ph-thumb").forEach((t) => t.addEventListener("click", () => {
    const v = t.dataset.video;
    fullImg.hidden = !!v; fullVid.hidden = !v;
    if (v) { fullVid.src = v; fullVid.play().catch(() => {}); } else fullImg.src = t.dataset.src;
    full.hidden = false;
  }));
  full.addEventListener("click", (e) => { if (e.target !== fullVid) closeFull(); });

  // الموسيقى: أغنية الجوك بوكس حق فوفا
  const audio = document.getElementById("audio");
  const playBtn = phone.querySelector(".ph-play");
  const sync = () => { playBtn.textContent = audio.paused ? "▶" : "❚❚"; };
  playBtn.addEventListener("click", () => document.getElementById("play").click());
  audio.addEventListener("play", sync);
  audio.addEventListener("pause", sync);

  // الشات: فوفا يمين وميتو يسار
  const list = phone.querySelector(".dm-list");
  function bubble(who, text) {
    const d = document.createElement("div");
    d.className = "dm " + (who === "fofa" ? "me" : "them");
    d.dir = "auto";
    // [❤️] في آخر الرسالة = ريأكشن
    const r = text.match(/\s*\[(.+?)\]\s*$/);
    d.textContent = r ? text.slice(0, r.index) : text;
    if (r) {
      const s = document.createElement("span");
      s.className = "react";
      s.textContent = r[1];
      d.appendChild(s);
      d.classList.add("has-react");
    }
    list.appendChild(d);
  }
  fetch("chat.txt", { cache: "no-store" })
    .then((r) => (r.ok ? r.text() : ""))
    .catch(() => "")
    .then((txt) => dmStore.ready.then(() => txt))
    .then((txt) => {
      txt.split(/\r?\n/).forEach((line) => {
        const m = line.match(/^\s*(fofa|meto)\s*:\s*(.+)$/i);
        if (m) bubble(m[1].toLowerCase(), m[2]);
      });
      dmStore.load().forEach((m) => bubble(m.who, m.text));
      list.scrollTop = list.scrollHeight;
    });
  phone.querySelector(".dm-send").addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = e.currentTarget.querySelector("input");
    const text = inp.value.trim();
    if (!text) return;
    dmStore.add("fofa", text);
    inp.value = "";
  });
  // أي رسالة جديدة (من فوفا أو من ميتو) تطلع هنا
  document.addEventListener("dm-added", (e) => {
    bubble(e.detail.who, e.detail.text);
    list.scrollTop = list.scrollHeight;
  });

  // 📝 النوتات: من ملف fofa-notes.txt (كل نوت يبدأ بـ === العنوان | التاريخ)
  const ntGroup = phone.querySelector(".nt-group");
  const ntOpen = phone.querySelector(".nt-open");
  if (ntGroup) {
    fetch("fofa-notes.txt", { cache: "no-store" })
      .then((r) => (r.ok ? r.text() : ""))
      .catch(() => "")
      .then((txt) => {
        const notes = [];
        txt.split(/\r?\n/).forEach((line) => {
          const m = line.match(/^===\s*(.+?)\s*(?:\|\s*(.+?))?\s*$/);
          if (m) notes.push({ title: m[1], date: m[2] || "", body: [] });
          else if (notes.length && !line.startsWith("#")) notes[notes.length - 1].body.push(line);
        });
        notes.forEach((n) => {
          const body = n.body.join("\n").trim();
          const b = document.createElement("button");
          b.type = "button";
          b.className = "nt-item";
          const t = document.createElement("b");
          t.textContent = n.title;
          const p = document.createElement("span");
          p.textContent = n.date + "  " + body.split("\n")[0];
          b.append(t, p);
          b.addEventListener("click", () => {
            ntOpen.querySelector(".nt-date").textContent = n.date;
            ntOpen.querySelector("h6").textContent = n.title;
            ntOpen.querySelector(".nt-body").textContent = body;
            ntOpen.hidden = false;
            ntOpen.scrollTop = 0;
          });
          ntGroup.appendChild(b);
        });
      });
    ntOpen.querySelector(".nt-close").addEventListener("click", () => { ntOpen.hidden = true; });
    phone.querySelectorAll(".ph-back").forEach((b) => b.addEventListener("click", () => { ntOpen.hidden = true; }));
  }
})();
