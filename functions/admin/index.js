// GET /admin — 사진 관리 페이지 (목록, 저장, 삭제)
import { html, TITLE, FONTS } from "../_lib.js";

export async function onRequestGet() {
  return html(`<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${TITLE} 사진 관리</title>
${FONTS}
<style>
  :root { color-scheme: light; --bg:#ececec; --card:#fff; --soft:#f3f3f3; --line:#e1e1e1; --ink:#111; --mute:#8a8a8a; --danger:#c62828; }
  * { box-sizing:border-box; }
  body { margin:0; background:var(--bg); color:var(--ink); min-height:100dvh; font-family:"Noto Sans KR",system-ui,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif; }
  header { max-width:1200px; margin:0 auto; padding:28px max(16px, env(safe-area-inset-right)) 8px max(16px, env(safe-area-inset-left));
           display:flex; align-items:flex-end; gap:16px; flex-wrap:wrap; }
  .label { font-family:"Inter",system-ui,sans-serif; font-weight:600; font-size:11px; letter-spacing:.14em; text-transform:uppercase; color:var(--mute); }
  h1 { margin:6px 0 0; font-family:"Anton","Arial Narrow",sans-serif; font-weight:400; font-size:40px; line-height:.95; text-transform:uppercase; }
  .muted { color:var(--mute); font-size:14px; font-variant-numeric:tabular-nums; margin-top:8px; }
  .grow { flex:1; min-width:0; }
  .refresh { font:inherit; font-size:14px; font-weight:500; padding:10px 18px; border-radius:999px; border:0; background:var(--ink); color:#fff; cursor:pointer; }
  .grid { max-width:1200px; margin:0 auto; padding:16px max(16px, env(safe-area-inset-right)) 40px max(16px, env(safe-area-inset-left));
          display:grid; grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); gap:14px; }
  .card { background:var(--card); border-radius:18px; padding:10px; display:flex; flex-direction:column; gap:8px; }
  .card img { width:100%; aspect-ratio:1/3; object-fit:cover; background:var(--soft); }
  .meta { font-family:"Inter",sans-serif; font-size:12px; color:var(--mute); font-variant-numeric:tabular-nums; }
  .row { display:flex; gap:6px; }
  .row a, .row button { flex:1; font:inherit; font-size:13px; padding:8px 6px; border-radius:999px; border:1px solid var(--line); background:transparent; color:var(--ink); text-align:center; text-decoration:none; cursor:pointer; }
  .row button.armed { background:var(--danger); border-color:var(--danger); color:#fff; }
  .pick { width:100%; font:inherit; font-size:13px; padding:8px 6px; border-radius:999px; border:1px dashed var(--line); background:transparent; color:var(--mute); cursor:pointer; }
  .pick.on { border-style:solid; border-color:#B8862F; background:#F6E7C6; color:#5A3D0C; font-weight:700; }
  .card.picked { box-shadow:0 0 0 3px #D9A441; }
  .empty { grid-column:1/-1; text-align:center; color:var(--mute); padding:60px 0; }
  a:focus-visible, button:focus-visible { outline:3px solid var(--ink); outline-offset:2px; }
</style></head><body>
<header>
  <div class="grow"><span class="label">Photo Booth ✦ Admin</span><h1>${TITLE}</h1><div class="muted" id="sum">불러오는 중…</div></div>
  <a class="refresh" href="/admin/draw" style="text-decoration:none">경품 추첨</a>
  <button class="refresh" id="refresh" type="button">새로고침</button>
</header>
<div class="grid" id="grid"></div>
<script>
  const grid = document.getElementById("grid"), sum = document.getElementById("sum");
  const fmt = (b) => b > 1e9 ? (b / 1e9).toFixed(2) + " GB" : (b / 1e6).toFixed(1) + " MB";
  let count = 0, bytes = 0;
  const showSum = () => { sum.textContent = "사진 " + count + "장 · " + fmt(bytes) + " / 무료 10 GB"; };
  document.getElementById("refresh").onclick = load;
  // 경품 추첨 "다음 당첨" 지정 (추첨 화면에는 표시 안 됨). 누른 순서대로 당첨
  let rig = [];
  const rigLabel = (id) => { const i = rig.indexOf(id); return i >= 0 ? "★ " + (i + 1) + "번째 당첨 예정 (취소)" : "☆ 다음 당첨으로"; };
  function syncRig() {
    document.querySelectorAll(".card[data-id]").forEach(c => {
      const id = c.dataset.id, b = c.querySelector(".pick"), on = rig.includes(id);
      c.classList.toggle("picked", on); b.classList.toggle("on", on); b.textContent = rigLabel(id);
    });
  }
  async function toggleRig(id) {
    const r = await fetch("/admin/rig", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(rig.includes(id) ? { remove: id } : { add: id }) });
    const j = await r.json(); if (j.ok) { rig = j.queue; syncRig(); }
  }
  async function load() {
    try { const rr = await fetch("/admin/rig", { cache: "no-store" }); rig = (await rr.json()).queue || []; } catch { rig = []; }
    const r = await fetch("/admin/list"); const j = await r.json();
    if (!j.ok) { sum.textContent = j.error || "목록을 불러오지 못했어요."; return; }
    count = j.count; bytes = j.bytes; showSum();
    grid.innerHTML = "";
    if (!j.items.length) { grid.innerHTML = '<p class="empty">아직 찍은 사진이 없어요. 촬영하면 여기에 최신순으로 보여요.</p>'; return; }
    for (const it of j.items) {
      const c = document.createElement("div"); c.className = "card"; c.dataset.id = it.id;
      const img = document.createElement("img"); img.loading = "lazy"; img.src = "/img/" + it.id + "?t=1"; img.alt = "";
      const meta = document.createElement("div"); meta.className = "meta";
      meta.textContent = new Date(it.created).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
      const row = document.createElement("div"); row.className = "row";
      const a = document.createElement("a"); a.href = "/img/" + it.id + "?dl=1"; a.textContent = "저장";
      const del = document.createElement("button"); del.type = "button"; del.textContent = "삭제";
      let t;
      del.onclick = async () => {
        if (!del.classList.contains("armed")) {
          del.classList.add("armed"); del.textContent = "한 번 더";
          t = setTimeout(() => { del.classList.remove("armed"); del.textContent = "삭제"; }, 3000); return;
        }
        clearTimeout(t); del.disabled = true;
        const d = await fetch("/admin/delete?id=" + it.id, { method: "POST" });
        if ((await d.json()).ok) { c.remove(); count--; bytes -= it.size; showSum(); } else { del.disabled = false; del.textContent = "실패"; }
      };
      const pk = document.createElement("button"); pk.type = "button"; pk.className = "pick"; pk.onclick = () => toggleRig(it.id);
      row.append(a, del); c.append(img, meta, row, pk); grid.append(c);
    }
    syncRig();
  }
  load();
</script>
</body></html>`);
}
