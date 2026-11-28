// قائمة الأغاني: أضف أغاني زيادة بنفس الشكل
const songs = [
  { title: "perfect pair - bebadobee", file: "song.mp3" }
];

let current = 0;
const audio = document.getElementById("audio");
const playBtn = document.getElementById("play");

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m + ":" + String(s).padStart(2, "0");
}

function loadSong(i) {
  audio.src = songs[i].file;
  document.getElementById("song-name").textContent = songs[i].title;
}

playBtn.addEventListener("click", () => {
  if (audio.paused) {
    audio.play();
    playBtn.textContent = "⏸";
  } else {
    audio.pause();
    playBtn.textContent = "▶";
  }
});

document.getElementById("next").addEventListener("click", () => {
  current = (current + 1) % songs.length;
  loadSong(current);
  audio.play();
  playBtn.textContent = "⏸";
});

document.getElementById("prev").addEventListener("click", () => {
  current = (current - 1 + songs.length) % songs.length;
  loadSong(current);
  audio.play();
  playBtn.textContent = "⏸";
});

// تحديث شريط التقدم والوقت
audio.addEventListener("timeupdate", () => {
  const percent = (audio.currentTime / audio.duration) * 100 || 0;
  document.getElementById("bar").style.width = percent + "%";
  document.getElementById("current").textContent = formatTime(audio.currentTime);
});
audio.addEventListener("loadedmetadata", () => {
  document.getElementById("duration").textContent = formatTime(audio.duration);
});

// الضغط على الشريط يقدّم الأغنية
document.getElementById("progress").addEventListener("click", (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  audio.currentTime = ((e.clientX - rect.left) / rect.width) * audio.duration;
});

// لما تخلص الأغنية تشغّل اللي بعدها
audio.addEventListener("ended", () => {
  document.getElementById("next").click();
});

loadSong(current);

// يطلع رسالة إذا فيه مشكلة في ملف الأغنية
audio.addEventListener("error", () => {
  document.getElementById("song-name").textContent = "⚠ can't load " + songs[current].file;
});

// ===== عيد الميلاد =====
// فوفا: 4 أكتوبر، وميتو: 3 يونيو (الأشهر تبدأ من 0، يعني أكتوبر = 9 ويونيو = 5)
let BDAY_MONTH = 9;
let BDAY_DAY = 4;
let BDAY_ICON = "🎂";

const today = new Date();
today.setHours(0, 0, 0, 0);

function updateBirthday(month, day, icon, who) {
  BDAY_MONTH = month;
  BDAY_DAY = day;
  BDAY_ICON = icon;
  let nextBday = new Date(today.getFullYear(), month, day);
  if (nextBday < today) nextBday = new Date(today.getFullYear() + 1, month, day);
  const daysLeft = Math.round((nextBday - today) / 86400000);
  document.getElementById("bday-count").textContent =
    daysLeft === 0 ? "it's " + who + " birthday today!! 🎉" : daysLeft + " days to go ♡";
  if (typeof drawCalendar === "function" && typeof calMonth !== "undefined") drawCalendar();
}

// ===== التقويم =====
const monthNames = ["january","february","march","april","may","june","july","august","september","october","november","december"];
let calMonth = today.getMonth();
let calYear = today.getFullYear();

function drawCalendar() {
  document.getElementById("cal-title").textContent = monthNames[calMonth] + " " + calYear;
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

  let html = "<tr><th>s</th><th>m</th><th>t</th><th>w</th><th>t</th><th>f</th><th>s</th></tr><tr>";
  for (let i = 0; i < firstDay; i++) html += "<td></td>";

  for (let d = 1; d <= daysInMonth; d++) {
    let cls = "";
    let text = d;
    if (calMonth === BDAY_MONTH && d === BDAY_DAY) { cls = "birthday"; text = BDAY_ICON; }
    if (calYear === today.getFullYear() && calMonth === today.getMonth() && d === today.getDate()) cls += " today";
    html += '<td class="' + cls + '">' + text + "</td>";
    if ((firstDay + d) % 7 === 0) html += "</tr><tr>";
  }
  html += "</tr>";
  document.getElementById("cal-table").innerHTML = html;
}

document.getElementById("cal-prev").addEventListener("click", () => {
  calMonth--;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  drawCalendar();
});
document.getElementById("cal-next").addEventListener("click", () => {
  calMonth++;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  drawCalendar();
});

updateBirthday(9, 4, "🎂", "my");
