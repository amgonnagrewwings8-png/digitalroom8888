// ================================================
// 💬 الحفظ الأونلاين (Supabase)
// رسايل جوال فوفا وجوال ميتو + رسايل ميتو لفوفا تنحفظ أونلاين،
// فتطلع لكم الاثنين من أي جهاز.
// ================================================
window.nabiDB = (() => {
  const URL = "https://qpnjpweotjtkxyhznsyr.supabase.co/rest/v1/";
  const KEY = "sb_publishable_N_u0RNDg14qOFw4fZC_exQ_xCDaYJDk";
  const headers = { apikey: KEY, "Content-Type": "application/json" };
  async function get(path) {
    const r = await fetch(URL + path, { headers, cache: "no-store" });
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }
  async function add(table, row) {
    const r = await fetch(URL + table, { method: "POST", headers: { ...headers, Prefer: "return=representation" }, body: JSON.stringify(row) });
    if (!r.ok) throw new Error(r.status + " " + (await r.text()).slice(0, 120));
    return (await r.json())[0];
  }
  return { get, add };
})();

window.dmStore = (() => {
  // الرسايل اللي who = fofa أو meto بس (رسايل الرسائل لها اسم ثاني)
  const Q = "messages?select=id,who,text,created_at&who=in.(fofa,meto)&order=id.asc";
  const seen = new Set();
  let cache = [];
  let lastId = 0;

  function take(rows) {
    const fresh = [];
    rows.forEach((m) => {
      if (seen.has(m.id)) return;
      seen.add(m.id);
      lastId = Math.max(lastId, m.id);
      cache.push(m);
      fresh.push(m);
    });
    return fresh;
  }

  // أول تحميل: الجوالات تنتظره قبل ما ترسم الرسايل
  const ready = nabiDB.get(Q).then(take).catch(() => {});

  function load() { return cache.slice(); }

  async function add(who, text) {
    try {
      const m = await nabiDB.add("messages", { who, text });
      take([m]).forEach((x) => document.dispatchEvent(new CustomEvent("dm-added", { detail: x })));
    } catch (e) {
      alert("ما وصلت الرسالة 😞\n(" + e.message + ")");
    }
  }

  // كل ٥ ثواني نشيك لو فيه رسايل جديدة من الطرف الثاني
  setInterval(() => {
    if (document.hidden) return;
    nabiDB.get(Q + "&id=gt." + lastId)
      .then((rows) => take(rows).forEach((m) => document.dispatchEvent(new CustomEvent("dm-added", { detail: m }))))
      .catch(() => {});
  }, 5000);

  return { load, add, ready };
})();
