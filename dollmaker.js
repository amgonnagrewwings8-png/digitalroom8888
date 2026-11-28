// ================================================
// 👗 Dress Up: نلبّس الشخصية قطعة قطعة (يشتغل في صفحة فوفا وصفحة ميتو)
// كل صندوق .dollmaker له data-sets (أرقام الملابس) و data-key (مكان الحفظ)
// كل القطع داخل صورة وحدة: doll-sheet.png (كل خانة 65×86، الصفوف حسب النوع)
// ================================================
(() => {
  const TONES = ["#fdf2ee", "#f3dccb", "#dfb995", "#bd8b67", "#8a5c43"];
  const ROWS = ["skin", "eyes", "hair", "top", "bottom", "shoes"];
  // الجزء اللي يبان في الصورة الصغيرة لكل نوع (x0, y0, x1, y1) داخل الخانة
  // مربع كل قطعة داخل خانتها (محسوب تلقائياً) عشان الصور الصغيرة تطلع كبيرة وواضحة
  const CROP = {"eyes":{"0":[21,22,43,44],"1":[21,22,43,44],"2":[21,22,43,44],"3":[21,22,43,44],"4":[21,22,43,44],"5":[22,24,42,44],"6":[22,24,42,44],"7":[23,24,42,43],"8":[21,22,43,44],"9":[21,22,43,44],"10":[21,22,43,44],"11":[21,22,43,44],"12":[21,22,43,44],"13":[22,24,42,44],"14":[21,22,43,44],"15":[21,22,43,44]},"hair":{"1":[11,0,54,43],"2":[6,4,57,55],"3":[8,6,55,53],"4":[10,5,56,51],"5":[12,4,51,43],"6":[13,3,52,42],"7":[9,0,56,47],"8":[0,5,66,71],"9":[2,4,62,64],"10":[5,6,60,61],"11":[0,0,68,68],"12":[10,3,56,49],"13":[12,2,53,43],"14":[0,0,64,64],"15":[6,0,59,53]},"top":{"1":[20,36,45,61],"2":[17,35,45,63],"3":[19,34,49,64],"4":[21,36,47,62],"5":[14,31,51,68],"6":[15,32,51,68],"7":[19,35,48,64],"8":[19,36,43,60],"9":[19,35,46,62],"10":[20,37,45,62],"11":[19,35,46,62],"12":[20,36,46,62],"13":[20,36,45,61],"14":[19,35,46,62],"15":[19,37,46,64]},"bottom":{"1":[20,50,50,80],"2":[18,53,43,78],"3":[19,53,44,78],"4":[21,50,48,77],"5":[19,52,45,78],"6":[16,48,49,81],"7":[19,51,48,80],"8":[23,54,43,74],"9":[19,52,46,79],"10":[22,52,46,76],"11":[18,50,47,79],"12":[20,52,46,78],"13":[19,52,46,79],"14":[20,52,46,78],"15":[21,54,43,76]},"shoes":{"1":[22,62,45,85],"2":[22,64,40,82],"3":[23,66,40,83],"4":[23,63,46,86],"5":[23,66,41,84],"6":[24,65,42,83],"7":[24,66,43,85],"8":[21,66,41,86],"9":[23,66,41,84],"10":[24,66,41,83],"11":[22,65,43,86],"12":[24,66,41,83],"13":[23,67,42,86],"14":[23,66,41,84],"15":[23,64,41,82]}};
  const W = 65, H = 86, COLS = 16;
  function place(el, kind, n) {
    el.style.backgroundPosition = (n / (COLS - 1)) * 100 + "% " + (ROWS.indexOf(kind) / (ROWS.length - 1)) * 100 + "%";
  }
  function thumb(kind, n) {
    const [x0, y0, x1, y1] = CROP[kind][n], w = x1 - x0, h = y1 - y0;
    const el = document.createElement("span");
    el.className = "thumb";
    el.style.aspectRatio = w + " / " + h;
    el.style.backgroundSize = (COLS * W / w) * 100 + "% " + (ROWS.length * H / h) * 100 + "%";
    const sx = n * W + x0, sy = ROWS.indexOf(kind) * H + y0;
    el.style.backgroundPosition = (sx / (COLS * W - w)) * 100 + "% " + (sy / (ROWS.length * H - h)) * 100 + "%";
    return el;
  }
  const EYES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]; // 0 = عيون الشخصية الأصلية

  document.querySelectorAll(".dollmaker").forEach((root) => {
    const [a, b] = root.dataset.sets.split("-").map(Number);
    const sets = [];
    for (let i = a; i <= b; i++) sets.push(i);
    const choices = { skin: [1, 2, 3, 4, 5], eyes: EYES, hair: sets, top: sets, bottom: sets, shoes: sets };
    const KEY = root.dataset.key;
    let look = { skin: 1, eyes: 0, hair: null, top: null, bottom: null, shoes: null };
    try { look = Object.assign(look, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
    let tab = "skin";
    const opts = root.querySelector(".doll-options");

    function draw() {
      root.querySelectorAll(".dl").forEach((el) => {
        const k = el.dataset.layer, v = look[k];
        el.classList.toggle("off", v === null || v === undefined);
        if (v !== null && v !== undefined) place(el, k, v);
      });
      try { localStorage.setItem(KEY, JSON.stringify(look)); } catch (e) {}
      showOptions();
    }

    function showOptions() {
      root.querySelectorAll(".doll-tabs button").forEach((btn) => btn.classList.toggle("on", btn.dataset.tab === tab));
      opts.textContent = "";
      const list = (tab === "skin" || tab === "eyes") ? choices[tab] : [null, ...choices[tab]];
      list.forEach((v) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "doll-opt" + (look[tab] === v ? " on" : "") + (v === null ? " none" : "");
        if (v === null) btn.textContent = "none";
        else if (tab === "skin") {
          const dot = document.createElement("span");
          dot.className = "tone";
          dot.style.background = TONES[v - 1];
          btn.appendChild(dot);
          btn.setAttribute("aria-label", "skin " + v);
        } else {
          btn.appendChild(thumb(tab, v));
          btn.setAttribute("aria-label", tab + " " + v);
        }
        btn.addEventListener("click", () => { look[tab] = v; draw(); });
        opts.appendChild(btn);
      });
    }

    root.querySelectorAll(".doll-tabs button").forEach((btn) => btn.addEventListener("click", () => { tab = btn.dataset.tab; showOptions(); }));
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    root.querySelector('[data-act="random"]').addEventListener("click", () => {
      look = { skin: pick(choices.skin), eyes: pick(EYES), hair: pick(sets), top: pick(sets), bottom: pick(sets), shoes: pick(sets) };
      draw();
    });
    root.querySelector('[data-act="reset"]').addEventListener("click", () => {
      look = { skin: look.skin, eyes: look.eyes, hair: null, top: null, bottom: null, shoes: null };
      draw();
    });
    draw();
  });
})();
