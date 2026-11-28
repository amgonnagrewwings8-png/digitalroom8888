// ================================================
// 🐞 أشياء صفحة ميتو
// ================================================

// 💌 الرسالة: تنفتح وتنقفل
// الرسائل صارت في letters.js

// 🕷 التاروت: بطاقة عشوائية كل مرة
const tarotCards = [
  ["the ladybug", "luck crawls your way today"],
  ["the moth", "follow the softest light you can find"],
  ["the spider", "be patient, your web is almost done"],
  ["the butterfly", "someone loves you more than you know 🦋"],
  ["the beetle", "you are tougher than your shell"],
  ["the firefly", "you glow brightest in the dark"],
  ["the moon", "rest tonight, tomorrow is yours"],
  ["the black rose", "pretty things can have thorns too"]
];
const tarot = document.getElementById("tarot");
tarot.addEventListener("click", () => {
  if (tarot.classList.contains("flipped")) {
    tarot.classList.remove("flipped");
    return;
  }
  const [title, text] = tarotCards[Math.floor(Math.random() * tarotCards.length)];
  document.getElementById("tarot-title").textContent = title;
  document.getElementById("tarot-text").textContent = text;
  tarot.classList.add("flipped");
});

// 🕯 كم ليلة باقي على 3 يونيو
(() => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  let bday = new Date(now.getFullYear(), 5, 3); // يونيو = 5
  if (bday < now) bday = new Date(now.getFullYear() + 1, 5, 3);
  const days = Math.round((bday - now) / 86400000);
  document.getElementById("mito-days").textContent = days === 0 ? "🎉 tonight!" : days;
})();

// 🐞 دعاسيق صغيرة تمشي على الشاشة، واضغط عليها تطير
// صورة الدعسوقة نفسها اللي في صندوق الحشرات
const bugSvg = '<img src="bug-ladybug2.png" alt="">';
let crawlers = [];
let crawlTimer = null;

function spawnCrawlers() {
  for (let i = 0; i < 4; i++) {
    const el = document.createElement("div");
    el.className = "crawler";
    el.innerHTML = bugSvg;
    const bug = {
      el,
      x: Math.random() * (window.innerWidth - 40) + 20,
      y: Math.random() * (window.innerHeight - 40) + 20,
      a: Math.random() * Math.PI * 2
    };
    el.addEventListener("click", () => {
      el.classList.add("fly");
      el.style.top = "-60px";
      crawlers = crawlers.filter((b) => b !== bug);
      setTimeout(() => el.remove(), 900);
    });
    document.body.appendChild(el);
    crawlers.push(bug);
  }
  crawlTimer = setInterval(() => {
    crawlers.forEach((b) => {
      b.a += (Math.random() - 0.5) * 0.6;
      b.x += Math.cos(b.a) * 2;
      b.y += Math.sin(b.a) * 2;
      if (b.x < 10 || b.x > window.innerWidth - 30) b.a = Math.PI - b.a;
      if (b.y < 10 || b.y > window.innerHeight - 30) b.a = -b.a;
      b.el.style.left = b.x + "px";
      b.el.style.top = b.y + "px";
      // راس الدعسوقة في الصورة يطالع لليسار، فنلفها عشان تمشي لقدام
      b.el.style.transform = "rotate(" + (b.a * 180 / Math.PI + 180) + "deg)";
    });
  }, 60);
}

function clearCrawlers() {
  clearInterval(crawlTimer);
  crawlers.forEach((b) => b.el.remove());
  crawlers = [];
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.addEventListener("sidechange", (e) => {
  clearCrawlers();
  if (e.detail.mito && !reduceMotion) spawnCrawlers();
});
if (document.body.classList.contains("mito") && !reduceMotion) spawnCrawlers();


// ================================================
// 🌙 القمر الليلة: يحسب طور القمر الحقيقي
// ================================================
(() => {
  const synodic = 29.530588853;
  const knownNew = Date.UTC(2000, 0, 6, 18, 14);
  let p = ((Date.now() - knownNew) / 86400000 / synodic) % 1;
  if (p < 0) p += 1;
  // نرسم الجهة المظلمة فوق صورة القمر الحقيقية
  const r = 46, cx = 60, cy = 60; // أكبر شوي من القمر عشان الظل يغطي الأطراف
  const rx = Math.abs(Math.cos(p * 2 * Math.PI)) * r;
  let d;
  if (p < 0.5) {
    // يكبر: الضوء على اليمين، الظل على اليسار
    const sweep = p < 0.25 ? 0 : 1;
    d = `M${cx} ${cy - r} A${r} ${r} 0 0 0 ${cx} ${cy + r} A${rx} ${r} 0 0 ${sweep} ${cx} ${cy - r}Z`;
  } else {
    // يصغر: الضوء على اليسار، الظل على اليمين
    const sweep = p < 0.75 ? 0 : 1;
    d = `M${cx} ${cy - r} A${r} ${r} 0 0 1 ${cx} ${cy + r} A${rx} ${r} 0 0 ${sweep} ${cx} ${cy - r}Z`;
  }
  if (p < 0.02 || p > 0.98) d = `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; // محاق: كله ظل
  if (p > 0.48 && p < 0.52) d = ""; // بدر: ما فيه ظل
  document.getElementById("moon-shadow").setAttribute("d", d);
  const names = [
    [0.03, "new moon", "a dark night, perfect for secrets"],
    [0.22, "waxing crescent", "make a wish, it's growing"],
    [0.28, "first quarter", "half lit, half hidden, like meto"],
    [0.47, "waxing gibbous", "almost full, almost there"],
    [0.53, "full moon", "the spiders come out tonight 🕷"],
    [0.72, "waning gibbous", "time to let things go"],
    [0.78, "last quarter", "rest, the night is long"],
    [0.97, "waning crescent", "the moon is sleepy, like fofa"],
    [1.01, "new moon", "a dark night, perfect for secrets"]
  ];
  const [, name, note] = names.find(([max]) => p < max);
  document.getElementById("moon-name").textContent = name;
  document.getElementById("moon-note").textContent = note;
})();

// ================================================
// 🕯 الويجا: سؤال وجواب من الأرواح
// ================================================
const planchette = document.getElementById("planchette");
const ouijaSpots = {
  // أماكن الكلمات على صورة اللوح (نسبة من العرض والطول)
  yes: ["37.5%", "29%", "the spirits say yes ✧"],
  no: ["61%", "29%", "the spirits say no..."],
  maybe: ["50%", "73%", "the spirits aren't sure, ask again at midnight"],
  goodbye: ["50%", "83%", "the spirits have left 🕯"]
};
let ouijaBusy = false;
document.getElementById("ouija-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = document.getElementById("ouija-q").value.trim();
  const msg = document.getElementById("ouija-msg");
  if (!q || ouijaBusy) {
    if (!q) msg.textContent = "ask the spirits something first...";
    return;
  }
  ouijaBusy = true;
  msg.textContent = "the planchette is moving...";
  // أي سؤال عن الحب بين ميتو (meto) وفوفا: جوابه دايم لصالح الحب 💚
  // لو السؤال فيه نفي (don't / not / hate / ما / لا) يصير الجواب no
  const lower = q.toLowerCase().replace(/[’']/g, "'");
  let answer;
  const aboutUs = /(mito|meto|fofa|ميتو|فوفا)/.test(lower);
  const love = /(love|soulmate|forever|together|miss|marry|يحب|تحب|حب|تموت|توحش)/.test(lower);
  const negative = /(don't|dont|doesn't|doesnt|do not|does not|not|never|hate|stop|leave|cheat|ما |مو |لا |يكره|تكره)/.test(lower);
  // شخص ثاني غير فوفا أو ميتو؟ دايم no
  const someoneElse = /(someone else|somebody else|anyone else|another|other (girl|guy|person|one)|ex\b|crush on|غيري|غيرها|غيرك|احد ثاني|أحد ثاني|شخص ثاني|وحده ثانيه|وحدة ثانية|ثانيه|ثانية)/.test(lower);
  const bothNames = /(mito|meto|ميتو)/.test(lower) && /(fofa|فوفا)/.test(lower);
  if (aboutUs && (love || someoneElse) && (someoneElse || !bothNames && /(mito|meto|ميتو|fofa|فوفا)/.test(lower) && !negative && false)) answer = "no";
  else if (aboutUs && (love || /hate|يكره|تكره/.test(lower))) answer = negative ? "no" : "yes";
  else {
    const r = Math.random();
    answer = r < 0.4 ? "yes" : r < 0.75 ? "no" : r < 0.93 ? "maybe" : "goodbye";
  }
  const wander = [["30%", "54%"], ["66%", "62%"], ["44%", "52%"]];
  wander.forEach(([x, y], i) => setTimeout(() => { planchette.style.left = x; planchette.style.top = y; }, i * 700));
  setTimeout(() => {
    const [x, y, text] = ouijaSpots[answer];
    planchette.style.left = x;
    planchette.style.top = y;
    setTimeout(() => { msg.textContent = text; ouijaBusy = false; }, 900);
  }, wander.length * 700);
});

// ================================================
// 🐞 حشرة اليوم: تتغير كل يوم
// ================================================
(() => {
  const bugs = [
    ["bug-ladybug.png", "the ladybug", "one ladybug can eat thousands of aphids in its lifetime, a tiny garden guardian"],
    ["bug-butterfly.png", "the comma butterfly", "named after the little white comma mark hidden under its wings"],
    ["bug-moth.png", "the cinnabar moth", "its caterpillars eat ragwort and become poisonous, the red and black is a warning"],
    ["bug-greenbeetle.png", "the green tiger beetle", "one of the fastest running insects for its size"],
    ["bug-blackbeetle.png", "the dung beetle", "some dung beetles find their way at night using the milky way"],
    ["bug-dragonfly.png", "the dragonfly", "dragonflies were flying around long before the dinosaurs"],
    ["bug-bee.png", "the bumblebee", "bumblebees shiver their flight muscles to warm up on cold mornings"],
    ["bug-snail.png", "the garden snail", "a snail's tongue is covered in thousands of tiny teeth"]
  ];
  const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  const [img, name, fact] = bugs[day % bugs.length];
  document.getElementById("daily-img").src = img;
  document.getElementById("daily-name").textContent = name;
  document.getElementById("daily-fact").textContent = fact;
})();

// ================================================
// 🕛 الساعة: كم باقي على منتصف الليل
// ================================================
(() => {
  const timeEl = document.getElementById("witch-time");
  const leftEl = document.getElementById("witch-left");
  function tick() {
    const now = new Date();
    timeEl.textContent = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    if (now.getHours() === 0) {
      leftEl.textContent = "it's the witching hour ✧ make a wish";
      return;
    }
    const mid = new Date(now);
    mid.setHours(24, 0, 0, 0);
    const mins = Math.round((mid - now) / 60000);
    const h = Math.floor(mins / 60), m = mins % 60;
    leftEl.textContent = (h ? h + "h " : "") + m + "m until midnight 🕛";
  }
  tick();
  setInterval(tick, 20000);
})();


// ================================================
// 🖼 غالري ميتو: اضغط على برواز يكبر
// ================================================
(() => {
  const lb = document.getElementById("lightbox");
  const img = document.getElementById("lb-img");
  const cap = document.getElementById("lb-cap");
  document.querySelectorAll(".frame").forEach((f) => {
    f.addEventListener("click", () => {
      img.src = f.dataset.full;
      cap.textContent = f.querySelector("span").textContent;
      lb.hidden = false;
    });
  });
  const close = () => { lb.hidden = true; };
  document.getElementById("lb-close").addEventListener("click", close);
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
})();


// ================================================
// 🐈‍⬛ قطط الوكر: اضغط عليها وتموء
// ================================================
(() => {
  const strip = document.getElementById("cat-strip");
  const sounds = ["mrrp ✧", "meow", "purr...", "mew ♡", "hiss! 🕷"];
  strip.querySelectorAll(".cat-spot").forEach((b) => {
    b.addEventListener("click", (e) => {
      const box = strip.getBoundingClientRect();
      const m = document.createElement("span");
      m.className = "meow";
      m.textContent = sounds[Math.floor(Math.random() * sounds.length)];
      m.style.left = (e.clientX - box.left - 20) + "px";
      m.style.top = (e.clientY - box.top - 30) + "px";
      strip.appendChild(m);
      setTimeout(() => m.remove(), 1200);
    });
  });
})();

// ================================================
// 🔮 الكرة البلورية: تلمسها وتطلع رؤيا
// ================================================
(() => {
  const ball = document.getElementById("crystal");
  const vision = document.getElementById("vision");
  const hint = document.getElementById("crystal-hint");
  const visions = [
    "i see a butterfly and a ladybug, together forever",
    "someone is thinking of you right now 🦋",
    "the number 8 will bring you luck",
    "a letter is waiting for you...",
    "the moon is watching over you tonight",
    "your soulmate is closer than you think",
    "a black cat will cross your path, and it's a good sign",
    "something sweet is coming, be patient",
    "the spiders whisper: rest well tonight",
    "i see fofa smiling because of you"
  ];
  let last = -1, busy = false;
  ball.addEventListener("click", () => {
    if (busy) return;
    busy = true;
    vision.classList.remove("show");
    ball.classList.add("seeing");
    hint.textContent = "the mist is swirling...";
    setTimeout(() => {
      let i;
      do { i = Math.floor(Math.random() * visions.length); } while (i === last);
      last = i;
      vision.textContent = visions[i];
      vision.classList.add("show");
      ball.classList.remove("seeing");
      hint.textContent = "touch the glass again for another vision";
      busy = false;
    }, 1600);
  });
})();

// ================================================
// 🎶 جرامافون ميتو
// ================================================
// أغاني ميتو: حط ملف الأغنية في المجلد وعدّل الاسم هنا
const metoSongs = [
  { title: "black friday - tom odell", file: "meto-song.mp3" }
];
const metoAudio = document.getElementById("meto-audio");
const gramo = document.getElementById("gramophone");
const metoPlayBtn = document.getElementById("meto-play");
let metoIndex = 0;

function metoLoad(i) {
  metoIndex = (i + metoSongs.length) % metoSongs.length;
  metoAudio.src = metoSongs[metoIndex].file;
  document.getElementById("meto-song-name").textContent = metoSongs[metoIndex].title;
}
function metoShow() {
  const on = !metoAudio.paused;
  gramo.classList.toggle("playing", on);
  // الأسطوانة تلف بس وهي شغالة
  const tt = document.getElementById("turntable");
  const want = on ? "turntable.gif" : "turntable.png";
  if (!tt.src.endsWith(want)) tt.src = want;
  metoPlayBtn.textContent = on ? "❚❚ pause" : "▶ play";
}
function metoPlay() {
  const p = metoAudio.play();
  if (p && p.catch) p.catch(() => {});
}
metoPlayBtn.addEventListener("click", () => { metoAudio.paused ? metoPlay() : metoAudio.pause(); });
document.getElementById("meto-next").addEventListener("click", () => { metoLoad(metoIndex + 1); metoPlay(); });
document.getElementById("meto-prev").addEventListener("click", () => { metoLoad(metoIndex - 1); metoPlay(); });
metoAudio.addEventListener("play", metoShow);
metoAudio.addEventListener("pause", metoShow);
metoAudio.addEventListener("ended", () => { metoLoad(metoIndex + 1); metoPlay(); });
metoAudio.addEventListener("timeupdate", () => {
  document.getElementById("meto-bar").style.width = ((metoAudio.currentTime / metoAudio.duration) * 100 || 0) + "%";
});
metoAudio.addEventListener("error", () => {
  document.getElementById("meto-song-name").textContent = "⚠ can't find " + metoSongs[metoIndex].file;
});
document.getElementById("meto-progress").addEventListener("click", (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  if (metoAudio.duration) metoAudio.currentTime = ((e.clientX - r.left) / r.width) * metoAudio.duration;
});
metoLoad(0);

// ================================================
// 🔁 كل صفحة أغنيتها: لما تنقلب الصفحة تشتغل أغنيتها
// ================================================
const fofaAudio = document.getElementById("audio");
function playFofa() {
  if (fofaAudio && fofaAudio.paused) document.getElementById("play").click();
}
function pauseFofa() {
  if (fofaAudio && !fofaAudio.paused) document.getElementById("play").click();
}
document.addEventListener("sidechange", (e) => {
  if (e.detail.mito) { pauseFofa(); metoPlay(); }
  else { metoAudio.pause(); playFofa(); }
});
// زر الدخول: يشغّل أغنية الصفحة اللي أنت فيها
document.getElementById("enter-btn").addEventListener("click", () => {
  setTimeout(() => {
    if (document.body.classList.contains("mito")) { pauseFofa(); metoPlay(); }
  }, 50);
});


// ================================================
// 📖 كتاب التعاويذ: تقلب الصفحات
// ================================================
(() => {
  const pages = document.querySelectorAll("#spellbook .page");
  let i = 0;
  const go = (d) => {
    pages[i].classList.remove("on");
    i = (i + d + pages.length) % pages.length;
    pages[i].classList.add("on");
  };
  document.getElementById("spell-next").addEventListener("click", () => go(1));
  document.getElementById("spell-prev").addEventListener("click", () => go(-1));
  document.querySelector("#spellbook .book-pages").addEventListener("click", () => go(1));
})();

// ================================================
// 🌧 ليلة ممطرة: مطر على الشباك، واضغط يجي برق
// ================================================
(() => {
  const canvas = document.getElementById("rain-canvas");
  const ctx = canvas.getContext("2d");
  const storm = document.getElementById("storm");
  const flash = document.getElementById("flash");
  const hint = document.getElementById("storm-hint");
  let W = 0, H = 0, drops = [], streaks = [];
  function fit() {
    const r = window.devicePixelRatio || 1;
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * r; canvas.height = H * r;
    ctx.setTransform(r, 0, 0, r, 0, 0);
  }
  new ResizeObserver(fit).observe(canvas);
  fit();
  for (let k = 0; k < 120; k++) streaks.push({ x: Math.random() * 600, y: Math.random() * 300, v: 6 + Math.random() * 6 });
  function frame() {
    if (!document.body.classList.contains("mito")) { requestAnimationFrame(frame); return; }
    ctx.clearRect(0, 0, W, H);
    // خطوط المطر بالخارج
    ctx.strokeStyle = "rgba(180,200,220,0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    streaks.forEach((s) => {
      s.y += s.v; s.x -= 1;
      if (s.y > H) { s.y = -20; s.x = Math.random() * (W + 60); }
      ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - 2, s.y + 12);
    });
    ctx.stroke();
    // قطرات على الزجاج تنزل ببطء
    if (Math.random() < 0.25) drops.push({ x: Math.random() * W, y: Math.random() * H * 0.6, r: 1.5 + Math.random() * 2.5, v: 0 });
    drops = drops.filter((d) => d.y < H + 10);
    drops.forEach((d) => {
      if (d.r > 2.8) { d.v = Math.min(d.v + 0.04, 2); d.y += d.v; }
      ctx.fillStyle = "rgba(210,225,240,0.35)";
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.28); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.beginPath(); ctx.arc(d.x - d.r / 3, d.y - d.r / 3, d.r / 3, 0, 6.28); ctx.fill();
    });
    if (drops.length > 160) drops.splice(0, drops.length - 160);
    requestAnimationFrame(frame);
  }
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) requestAnimationFrame(frame);
  const lines = ["crack! ⚡", "the spiders are hiding 🕷", "boom... did you hear that?", "a perfect night for a goth", "stay inside with fofa 🦋"];
  storm.addEventListener("click", () => {
    flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go");
    hint.textContent = lines[Math.floor(Math.random() * lines.length)];
  });
  // برق لحاله كل شوي
  setInterval(() => { if (document.body.classList.contains("mito") && Math.random() < 0.4) { flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go"); } }, 9000);
})();

// ================================================
// 🕰 قصتنا: تنقرا من ملف our-story.txt
// كل سطر: العنوان | التاريخ | الكلام
// ================================================
(() => {
  const list = document.getElementById("timeline");
  if (!list) return;
  fetch("our-story.txt", { cache: "no-store" })
    .then((r) => (r.ok ? r.text() : ""))
    .catch(() => "")
    .then((text) => {
      const rows = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (!rows.length) {
        const li = document.createElement("li");
        li.textContent = "our story is still being written ✧";
        list.appendChild(li);
        return;
      }
      rows.forEach((row) => {
        const [title, date, note] = row.split("|").map((x) => (x || "").trim());
        const li = document.createElement("li");
        const b = document.createElement("b"); b.textContent = title;
        const t = document.createElement("time"); t.textContent = date;
        const p = document.createElement("p"); p.textContent = note;
        li.append(b, t, p);
        list.appendChild(li);
      });
    });
})();


// ================================================
// 📱 جوال ميتو
// ================================================
(() => {
  const phone = document.getElementById("phone");
  const views = phone.querySelectorAll(".ph-view");
  const show = (v) => views.forEach((el) => el.classList.toggle("on", el.dataset.v === v));

  // الساعة والتاريخ
  function tick() {
    const now = new Date();
    // نفس جوال ميتو: أرقام عربية و ١٢ ساعة
    const t = now.toLocaleTimeString("ar-SA-u-nu-arab", { hour: "numeric", minute: "2-digit", hour12: true }).replace(/[^\u0660-\u0669:]/g, "");
    document.getElementById("ph-time").textContent = t;
    document.getElementById("lock-time").textContent = t;
    const day = now.toLocaleDateString("ar-SA-u-ca-gregory-nu-arab", { weekday: "long" }).replace("ال", "");
    const date = now.toLocaleDateString("ar-SA-u-ca-gregory-nu-arab", { day: "numeric", month: "long" });
    document.getElementById("lock-date").textContent = day + " " + date;
  }
  tick(); setInterval(tick, 20000);

  document.getElementById("ph-lock").addEventListener("click", () => show("home"));
  document.getElementById("ph-homebar").addEventListener("click", () => {
    const onLock = phone.querySelector(".ph-lock.on");
    show(onLock ? "home" : (phone.querySelector(".ph-home.on") ? "lock" : "home"));
  });
  phone.querySelectorAll(".ph-app").forEach((b) => b.addEventListener("click", () => {
    show(b.dataset.open);
    if (b.dataset.open === "dms") scrollDm();
  }));
  phone.querySelectorAll(".ph-back").forEach((b) => b.addEventListener("click", () => {
    closeFull();
    show("home");
  }));

  // الصور
  const full = document.getElementById("ph-full");
  const fullImg = document.getElementById("ph-full-img"), fullVid = full.querySelector("video");
  function closeFull() { fullVid.pause(); full.hidden = true; }
  phone.querySelectorAll(".ph-thumb").forEach((t) => t.addEventListener("click", () => {
    const v = t.dataset.video;
    fullImg.hidden = !!v; fullVid.hidden = !v;
    if (v) { fullVid.src = v; fullVid.play().catch(() => {}); } else fullImg.src = t.dataset.src;
    full.hidden = false;
  }));
  full.addEventListener("click", (e) => { if (e.target !== fullVid) closeFull(); });

  // الموسيقى: نفس أغنية الجرامافون
  const playBtn = document.getElementById("ph-play");
  const sync = () => { playBtn.textContent = metoAudio.paused ? "▶" : "❚❚"; };
  playBtn.addEventListener("click", () => { metoAudio.paused ? metoPlay() : metoAudio.pause(); });
  metoAudio.addEventListener("play", sync);
  metoAudio.addEventListener("pause", sync);

  // الشات: من ملف meto-chat.txt، وكل سطر "fofa: ..." أو "meto: ..."
  const list = document.getElementById("dm-list");
  function bubble(who, text) {
    const d = document.createElement("div");
    d.className = "dm " + (who === "fofa" ? "fofa" : "meto");
    d.dir = "auto";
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
  function scrollDm() { list.scrollTop = list.scrollHeight; }
  fetch("meto-chat.txt", { cache: "no-store" })
    .then((r) => (r.ok ? r.text() : ""))
    .catch(() => "")
    .then((txt) => dmStore.ready.then(() => txt))
    .then((txt) => {
      txt.split(/\r?\n/).forEach((line) => {
        const m = line.match(/^\s*(fofa|meto)\s*:\s*(.+)$/i);
        if (m) bubble(m[1].toLowerCase(), m[2]);
      });
      dmStore.load().forEach((m) => bubble(m.who, m.text));
      scrollDm();
    });
  document.getElementById("dm-send").addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = document.getElementById("dm-input");
    const text = inp.value.trim();
    if (!text) return;
    dmStore.add("meto", text);
    inp.value = "";
  });
  document.addEventListener("dm-added", (e) => {
    bubble(e.detail.who, e.detail.text);
    scrollDm();
  });
})();
