// ================================================
// 💌 الرسائل
//   letter-from-fofa.txt  ← رسالة فوفا لميتو (في صفحة فوفا)
//   رسائل ميتو لفوفا: ميتو تكتبها من صفحتها وتنحفظ
// ================================================

// ---------- الحفظ (أونلاين) ----------
// رسائل ميتو تنحفظ في Supabase باسم letter-meto، فتطلع لفوفا من أي جهاز
let metoLetters = [];
function loadMetoLetters() { return metoLetters; }
function fetchMetoLetters() {
  return nabiDB.get("messages?select=text,created_at&who=eq.letter-meto&order=id.asc")
    .then((rows) => {
      metoLetters = rows.map((r) => ({
        text: r.text,
        date: new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }).toLowerCase(),
      }));
    })
    .catch(() => {});
}

// ---------- عرض الرسالة على الورقة ----------
function fillLetter(paper, text) {
  // نحط الكلام كنص عادي سطر سطر، أول سطر وآخر سطر بخط مميز
  paper.textContent = "";
  const lines = text.split(/\r?\n/);
  lines.forEach((line, i) => {
    const el = document.createElement(i === 0 || (i === lines.length - 1 && lines.length > 2) ? "em" : "p");
    el.textContent = line;
    paper.appendChild(el);
  });
}

function makeEnvelope(envId) {
  const env = document.getElementById(envId);
  const state = { hasLetter: false };
  env.addEventListener("click", () => {
    if (!state.hasLetter) {
      // ما فيه رسالة: الختم يهتز بس
      env.classList.remove("shake");
      void env.offsetWidth;
      env.classList.add("shake");
      return;
    }
    env.classList.toggle("open");
  });
  return { env, state };
}

// ---------- 🦋 رسالة فوفا ----------
(() => {
  const { env, state } = makeEnvelope("envelope-fofa");
  const paper = document.getElementById("letter-fofa");
  const hint = document.getElementById("letter-fofa-hint");
  fetch("letter-from-fofa.txt", { cache: "no-store" })
    .then((r) => (r.ok ? r.text() : ""))
    .catch(() => "")
    .then((text) => {
      text = text.trim();
      state.hasLetter = !!text;
      env.classList.toggle("sealed", !text);
      env.classList.toggle("empty", !text);
      if (text) fillLetter(paper, text);
      hint.textContent = text ? "click the seal to open ♡" : "this letter is still being written ♡";
    });
})();

// ---------- 🐞 رسائل ميتو ----------
(() => {
  const { env, state } = makeEnvelope("envelope");
  const paper = document.getElementById("letter-meto");
  const hint = document.getElementById("letter-meto-hint");
  const form = document.getElementById("write-form");
  const toggle = document.getElementById("write-toggle");
  const textBox = document.getElementById("write-text");
  const past = document.getElementById("past-letters");
  const pastList = document.getElementById("past-list");
  let fileLetter = "";

  function draw() {
    const list = loadMetoLetters();
    // الملف القديم letter-from-meto.txt لو فيه كلام يحسب كرسالة بعد
    const all = fileLetter ? [{ text: fileLetter, date: "" }, ...list] : list;
    const latest = all[all.length - 1];
    state.hasLetter = !!latest;
    env.classList.toggle("sealed", !latest);
    env.classList.toggle("empty", !latest);
    env.classList.remove("open");
    if (latest) fillLetter(paper, latest.text);
    else paper.textContent = "";
    hint.textContent = latest
      ? "a letter from meto is waiting ✧ click the wax seal"
      : "meto hasn't written her letter yet... check back soon 🕯";

    // الرسائل القديمة تحت
    const older = all.slice(0, -1).reverse();
    past.hidden = older.length === 0;
    document.getElementById("past-count").textContent = older.length;
    pastList.textContent = "";
    older.forEach((l) => {
      const li = document.createElement("li");
      if (l.date) {
        const d = document.createElement("small");
        d.textContent = l.date;
        li.appendChild(d);
      }
      li.appendChild(document.createTextNode(l.text));
      pastList.appendChild(li);
    });
  }

  toggle.addEventListener("click", () => {
    form.hidden = !form.hidden;
    if (!form.hidden) textBox.focus();
  });
  document.getElementById("write-cancel").addEventListener("click", () => { form.hidden = true; });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = textBox.value.trim();
    if (!text) { textBox.focus(); return; }
    nabiDB.add("messages", { who: "letter-meto", text })
      .then(fetchMetoLetters)
      .then(() => {
        textBox.value = "";
        form.hidden = true;
        draw();
        hint.textContent = "sealed with a ladybug 🐞 fofa will find it here";
      })
      .catch(() => { alert("ما انحفظت الرسالة 😞 تأكدي من النت وجربي مرة ثانية"); });
  });

  fetch("letter-from-meto.txt", { cache: "no-store" })
    .then((r) => (r.ok ? r.text() : ""))
    .catch(() => "")
    .then((text) => { fileLetter = text.trim(); return fetchMetoLetters(); })
    .then(draw);
  draw();
})();
