// ✨ نجوم قلتر تطلع ورا الماوس ✨
const glitterShapes = ["✦", "✧", "♡", "⋆"];
const glitterColors = ["#ff7eb6", "#ffc94d", "#8cc8ff", "#b9a2ff"];
// ستايل ميتو: طحلبي وعظمي وأحمر غامق
const mitoShapes = ["✦", "✧", "⋆", "†"];
const mitoColors = ["#6f8f55", "#d8d0c0", "#8b1e2d", "#8a8478"];
let lastGlitter = 0;

document.addEventListener("mousemove", (e) => {
  const now = Date.now();
  if (now - lastGlitter < 40) return; // عشان ما تطلع نجوم كثير مرة
  lastGlitter = now;

  const star = document.createElement("span");
  star.className = "glitter-star";
  const mito = document.body.classList.contains("mito");
  const shapes = mito ? mitoShapes : glitterShapes;
  const colors = mito ? mitoColors : glitterColors;
  star.textContent = shapes[Math.floor(Math.random() * shapes.length)];
  star.style.color = colors[Math.floor(Math.random() * colors.length)];
  star.style.left = (e.clientX + Math.random() * 16 - 8) + "px";
  star.style.top = (e.clientY + Math.random() * 16 - 8) + "px";
  document.body.appendChild(star);

  setTimeout(() => star.remove(), 900);
});
