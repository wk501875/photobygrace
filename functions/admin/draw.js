// GET /admin/draw — 경품 추첨: 저장된 사진 중 하나를 무작위로 뽑아 크게 보여 줌 (관리자 비밀번호로 보호)
// 당첨된 사진은 이 브라우저에 기록돼 다시 뽑히지 않아요. 날짜별로 거를 수 있어요.
import { html, TITLE } from "../_lib.js";

export async function onRequestGet() {
  return html(`<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${TITLE} 경품 추첨</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Italiana&family=Gowun+Batang:wght@400;700&family=Noto+Sans+KR:wght@400;500;700&display=swap">
<style>
  :root { color-scheme: dark; --bg:#241E1A; --ink:#F6EEDF; --mute:#B9AC99; --gold:#E9C98B; --line:rgba(246,238,223,.14); }
  * { box-sizing:border-box; }
  html, body { margin:0; height:100%; }
  body { background: radial-gradient(ellipse 80% 70% at 50% 40%, #342B24 0%, var(--bg) 70%); color:var(--ink);
         font-family:"Noto Sans KR",system-ui,sans-serif; display:grid; grid-template-rows:auto minmax(0,1fr) auto auto; overflow:hidden; }
  header { display:flex; align-items:center; gap:14px; flex-wrap:wrap; padding:18px 28px 8px; }
  .eyebrow { font-family:"Italiana",serif; letter-spacing:.25em; font-size:14px; color:var(--mute); }
  h1 { margin:2px 0 0; font-family:"Gowun Batang",serif; font-weight:700; font-size:28px; }
  .grow { flex:1; }
  select, .ghost { font:inherit; font-size:14px; color:var(--ink); background:transparent; border:1px solid var(--line); border-radius:999px; padding:9px 16px; cursor:pointer; }
  select option { color:#222; }
  .count { color:var(--mute); font-size:14px; font-variant-numeric:tabular-nums; }
  .stage { position:relative; min-height:0; overflow:hidden; }
  .frame { position:absolute; inset:10px 28px; display:flex; align-items:center; justify-content:center; }
  .frame img { max-height:100%; max-width:100%; height:auto; width:auto; display:block; border-radius:6px;
               box-shadow:0 30px 80px -30px rgba(0,0,0,.8), 0 0 0 1px rgba(255,255,255,.06); transition:transform .25s ease, box-shadow .6s ease; }
  .frame.spin img { filter:saturate(.85) brightness(.92); }
  .frame.win img { transform:scale(1.02); box-shadow:0 30px 90px -20px rgba(0,0,0,.8), 0 0 0 4px var(--gold), 0 0 120px -10px rgba(233,201,139,.55); }
  .placeholder { font-family:"Gowun Batang",serif; font-size:clamp(22px,3vw,40px); color:var(--mute); text-align:center; line-height:1.7; }
  .result { text-align:center; min-height:84px; padding:6px 20px 0; }
  .result b { display:block; font-family:"Gowun Batang",serif; font-size:clamp(26px,3.4vw,46px); color:var(--gold); opacity:0; transform:translateY(8px); transition:all .6s ease; }
  .result span { display:block; color:var(--mute); font-size:16px; margin-top:6px; opacity:0; transition:opacity .6s ease .2s; }
  .result.on b, .result.on span { opacity:1; transform:none; }
  .bar { display:flex; align-items:center; gap:16px; padding:10px 28px 22px; }
  .go { font:inherit; font-size:22px; font-weight:700; padding:18px 56px; border-radius:999px; border:0; cursor:pointer; background:var(--ink); color:#2A231E;
        box-shadow:0 14px 34px -16px rgba(0,0,0,.7); }
  .go:disabled { opacity:.4; cursor:default; }
  .winners { flex:1; display:flex; gap:10px; overflow-x:auto; padding:4px; min-height:74px; align-items:center; }
  .winners .w { position:relative; flex:none; height:66px; border-radius:6px; overflow:hidden; box-shadow:0 0 0 1px var(--line); cursor:pointer; }
  .winners .w img { height:100%; display:block; }
  .winners .w i { position:absolute; left:4px; top:4px; font-style:normal; font-size:11px; font-weight:700; background:var(--gold); color:#2A231E; border-radius:999px; padding:1px 7px; }
  .hint { color:var(--mute); font-size:13px; }
</style></head><body>
<header>
  <div class="grow"><div class="eyebrow">HERE BY GRACE · PHOTO BOOTH</div><h1>은혜의 선물 추첨</h1></div>
  <select id="day" aria-label="날짜"><option value="">모든 날짜</option></select>
  <span class="count" id="count">불러오는 중…</span>
  <button class="ghost" id="reset" type="button">당첨 기록 지우기</button>
  <button class="ghost" id="fs" type="button">전체 화면</button>
</header>
<div class="stage"><div class="frame" id="frame"><div class="placeholder">사진 속 주인공에게 선물을 드려요<br>아래 <b>추첨하기</b>를 눌러 주세요</div></div></div>
<div class="result" id="result"><b>축하합니다!</b><span id="resultSub">이 사진의 주인공은 앞으로 나와 주세요</span></div>
<div class="bar">
  <button class="go" id="go" type="button" disabled>추첨하기</button>
  <div class="winners" id="winners" aria-label="당첨 기록"></div>
  <span class="hint">스페이스바로도 뽑을 수 있어요</span>
</div>
<script>
  const $ = (id) => document.getElementById(id);
  const KEY = "pbg-draw-winners";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
  const save = (w) => { try { localStorage.setItem(KEY, JSON.stringify(w)); } catch {} };
  let all = [], winners = load(), busy = false;
  const dayOf = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }); };   // YYYY-MM-DD (한국 시간)
  const imgUrl = (id) => "/img/" + id;
  const rand = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };   // 공정한 무작위
  function pool() {
    const day = $("day").value, won = new Set(winners.map(w => w.id));
    return all.filter(p => !won.has(p.id) && (!day || dayOf(p.created) === day));
  }
  function syncCount() {
    const n = pool().length;
    $("count").textContent = "추첨 대상 " + n + "장 · 당첨 " + winners.length + "명";
    $("go").disabled = busy || n === 0;
  }
  function renderWinners() {
    const box = $("winners"); box.innerHTML = "";
    winners.forEach((w, i) => {
      const d = document.createElement("div"); d.className = "w"; d.title = (i + 1) + "번째 당첨";
      d.innerHTML = '<img alt="" src="' + imgUrl(w.id) + '"><i>' + (i + 1) + '</i>';
      d.onclick = () => { if (!busy) show(w.id, true, i + 1); };
      box.appendChild(d);
    });
    box.scrollLeft = box.scrollWidth;
  }
  function show(id, win, no) {
    const f = $("frame"); f.innerHTML = '<img alt="" src="' + imgUrl(id) + '">'; f.classList.toggle("win", !!win);
    $("result").classList.toggle("on", !!win);
    if (win) $("resultSub").textContent = no + "번째 당첨 · 이 사진의 주인공은 앞으로 나와 주세요";
  }
  const preload = (id) => new Promise(r => { const im = new Image(); im.onload = im.onerror = () => r(im); im.src = imgUrl(id); });
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  async function draw() {
    if (busy) return;
    busy = true; $("go").disabled = true;
    await refresh();   // 방금 찍은 사진까지 포함
    const p = pool(); if (!p.length) { busy = false; syncCount(); return; }
    $("result").classList.remove("on");
    const winner = p[rand(p.length)];
    // 돌아가는 사진: 대상 중 최대 18장 + 당첨 사진 (미리 불러 두어 끊기지 않게)
    const others = p.filter(x => x.id !== winner.id).sort(() => rand(3) - 1).slice(0, 18);
    const f = $("frame"); f.classList.add("spin"); f.classList.remove("win");
    f.innerHTML = '<div class="placeholder">사진을 섞는 중…</div>';
    await Promise.all([...others, winner].map(x => preload(x.id)));
    const seq = others.length ? others : [winner];
    let delay = 55, k = 0;
    const t0 = performance.now();
    while (performance.now() - t0 < 4200 || delay < 380) {   // 빠르게 돌다가 점점 느려짐
      const x = seq[k++ % seq.length]; f.innerHTML = '<img alt="" src="' + imgUrl(x.id) + '">';
      await sleep(delay); if (performance.now() - t0 > 2200) delay = Math.min(420, delay * 1.16);
    }
    f.classList.remove("spin");
    winners.push({ id: winner.id, at: new Date().toISOString() }); save(winners);
    show(winner.id, true, winners.length);
    busy = false; syncCount(); renderWinners();
  }
  // 사진 목록: 페이지를 열 때, 추첨할 때마다, 그리고 30초마다 최신으로 (방금 찍은 사진도 추첨 대상에)
  async function refresh() {
    try {
      const r = await fetch("/admin/list", { cache: "no-store" }); const j = await r.json();
      if (!j.ok) throw new Error(j.error || "목록을 불러오지 못했어요");
      all = j.items;
      const sel = $("day"), cur = sel.value;
      const days = [...new Set(all.map(p => dayOf(p.created)).filter(Boolean))].sort().reverse();
      sel.innerHTML = '<option value="">모든 날짜</option>';
      for (const d of days) { const o = document.createElement("option"); o.value = d; o.textContent = d.replace(/-/g, ". ") + " (" + all.filter(p => dayOf(p.created) === d).length + "장)"; sel.appendChild(o); }
      sel.value = days.includes(cur) ? cur : "";
      return true;
    } catch (e) { $("count").textContent = "불러오지 못했어요: " + e.message; return false; }
    finally { syncCount(); }
  }
  async function init() { await refresh(); renderWinners(); setInterval(() => { if (!busy) refresh(); }, 30000); }
  $("go").onclick = draw;
  $("day").onchange = syncCount;
  $("reset").onclick = () => { if (busy) return; if (!confirm("당첨 기록을 모두 지울까요? 지우면 이미 당첨된 사진도 다시 뽑힐 수 있어요.")) return; winners = []; save(winners); renderWinners(); syncCount(); };
  $("fs").onclick = () => { const el = document.documentElement; (el.requestFullscreen || el.webkitRequestFullscreen || (() => {})).call(el); };
  addEventListener("keydown", (e) => { if ((e.code === "Space" || e.key === "Enter") && e.target.tagName !== "SELECT") { e.preventDefault(); draw(); } });
  init();
</script>
</body></html>`);
}
