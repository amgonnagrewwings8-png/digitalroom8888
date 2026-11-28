// ================================================
// 🦋🐞 زر القلب: صفحة فوفا (NABI) ↔ صفحة ميتو (MUDANGBEOLLE)
// ================================================
const flipBtn = document.getElementById("flip-btn");
const flipBox = document.getElementById("container");

function setSide(mito) {
  document.body.classList.toggle("mito", mito);
  flipBtn.textContent = mito ? "soulmate to 🦋 fofa" : "soulmate to 🐞 meto";
  document.title = mito ? "Mudangbeolle 🕷" : "NABI ♡";
  try { localStorage.setItem("nabi-side", mito ? "mito" : "fofa"); } catch (e) {}
  document.dispatchEvent(new CustomEvent("sidechange", { detail: { mito } }));
}

flipBtn.addEventListener("click", () => {
  const goingMito = !document.body.classList.contains("mito");
  flipBox.classList.add("flipping");
  // نبدّل الصفحة في نص اللفة لما تكون مقلوبة
  setTimeout(() => setSide(goingMito), 350);
  setTimeout(() => flipBox.classList.remove("flipping"), 700);
});

// يتذكر آخر صفحة كان عليها الزائر
try {
  if (localStorage.getItem("nabi-side") === "mito") setSide(true);
} catch (e) {}
