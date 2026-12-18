// GET /admin/draw — 경품 추첨 (관리자 비밀번호로 보호)
// 지금까지 찍힌 사진들이 벽처럼 화면 가득 → 금색 테두리가 사진 사이를 빠르게 옮겨 다니다 점점 느려지며 한 장에 멈춤
// → 그 사진이 가운데로 크게 확대. 당첨된 사진은 다시 뽑히지 않고(이 브라우저에 기록), 날짜별로 거를 수 있어요.
// 관리자 페이지에서 "다음 당첨"으로 지정해 둔 사진이 있으면 그 사진에 멈춤 (/admin/rig, 화면에는 표시 없음)
import { html, TITLE } from "../_lib.js";

export async function onRequestGet() {
  return html(`<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${TITLE} 경품 추첨</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Italiana&family=Gowun+Batang:wght@400;700&family=Noto+Sans+KR:wght@400;500;700&display=swap">
<style>
  :root { color-scheme: dark; --bg:#1E1915; --ink:#F6EEDF; --mute:#B9AC99; --gold:#E9C98B; --line:rgba(246,238,223,.14); }
  * { box-sizing:border-box; }
  html, body { margin:0; height:100%; }
  body { background: radial-gradient(ellipse 90% 80% at 50% 45%, #2E2620 0%, var(--bg) 75%); color:var(--ink); overflow:hidden;
         font-family:"Noto Sans KR",system-ui,sans-serif; display:grid; grid-template-rows:auto minmax(0,1fr) auto; }
  header { display:flex; align-items:center; gap:14px; flex-wrap:wrap; padding:14px 24px 6px; }
  .eyebrow { font-family:"Italiana",serif; letter-spacing:.25em; font-size:13px; color:var(--mute); }
  h1 { margin:2px 0 0; font-family:"Gowun Batang",serif; font-weight:700; font-size:26px; }
  .grow { flex:1; }
  .total { font-family:"Gowun Batang",serif; font-size:17px; color:var(--ink); }
  .total b { color:var(--gold); font-size:22px; }
  select, .ghost { font:inherit; font-size:13px; color:var(--ink); background:transparent; border:1px solid var(--line); border-radius:999px; padding:8px 14px; cursor:pointer; }
  select option { color:#222; }
  .count { color:var(--mute); font-size:13px; font-variant-numeric:tabular-nums; }

  /* 사진 벽 */
  .wall { position:relative; min-height:0; }
  .tile { position:absolute; border-radius:6px; overflow:hidden; background:#2A231E; box-shadow:0 10px 24px -14px rgba(0,0,0,.8);
          transition:opacity .35s ease, filter .2s ease, box-shadow .12s ease, transform .12s ease; }
  .tile img { width:100%; height:100%; object-fit:cover; object-position:50% 0; display:block; opacity:0; transition:opacity .6s ease; }
  .tile img.ok { opacity:1; }
  .tile .badge { position:absolute; left:6px; top:6px; font-size:12px; font-weight:700; background:var(--gold); color:#2A231E; border-radius:999px; padding:2px 8px; }
  .tile.won img { filter:grayscale(.6) brightness(.55); }
  .wall.spin .tile { filter:brightness(.45) saturate(.7); }
  .wall.spin .tile.hot { filter:none; transform:scale(1.06); z-index:2; box-shadow:0 0 0 4px var(--gold), 0 0 40px 6px rgba(233,201,139,.55); }
  .empty { position:absolute; inset:0; display:grid; place-items:center; font-family:"Gowun Batang",serif; font-size:24px; color:var(--mute); }

  /* 당첨 공개 */
  .reveal { position:fixed; inset:0; z-index:10; display:none; background:rgba(16,12,9,0); transition:background .6s ease; cursor:pointer; }
  .reveal.on { display:block; }
  .reveal.show { background:rgba(16,12,9,.88); }
  .reveal img { position:fixed; border-radius:8px; transition:all .9s cubic-bezier(.2,.8,.2,1);
                box-shadow:0 0 0 4px var(--gold), 0 0 140px -10px rgba(233,201,139,.6), 0 40px 90px -30px #000; }
  .reveal .msg { position:fixed; left:0; right:0; bottom:3.5vh; text-align:center; opacity:0; transform:translateY(10px); transition:all .7s ease .5s; }
  .reveal.show .msg { opacity:1; transform:none; }
  .reveal .msg b { display:block; font-family:"Gowun Batang",serif; font-size:clamp(30px,4vw,56px); color:var(--gold); }
  .reveal .msg span { display:block; color:var(--ink); opacity:.8; font-size:17px; margin-top:6px; }

  .bar { display:flex; align-items:center; gap:16px; padding:8px 24px 16px; }
  .go { font:inherit; font-size:22px; font-weight:700; padding:16px 54px; border-radius:999px; border:0; cursor:pointer; background:var(--ink); color:#2A231E; box-shadow:0 14px 34px -16px rgba(0,0,0,.7); }
  .go:disabled { opacity:.4; cursor:default; }
  .winners { flex:1; display:flex; gap:8px; overflow-x:auto; min-height:60px; align-items:center; }
  .winners .w { position:relative; flex:none; height:56px; aspect-ratio:2/3; border-radius:5px; overflow:hidden; box-shadow:0 0 0 1px var(--line); cursor:pointer; }
  .winners .w img { width:100%; height:100%; object-fit:cover; object-position:50% 0; display:block; }
  .winners .w i { position:absolute; left:3px; top:3px; font-style:normal; font-size:10px; font-weight:700; background:var(--gold); color:#2A231E; border-radius:999px; padding:0 6px; }
  .hint { color:var(--mute); font-size:12px; }
</style></head><body>
<header>
  <div><div class="eyebrow">HERE BY GRACE · PHOTO BOOTH</div><h1>은혜의 선물 추첨</h1></div>
  <div class="grow total" id="total"></div>
  <select id="day" aria-label="날짜"><option value="">모든 날짜</option></select>
  <span class="count" id="count">불러오는 중…</span>
  <button class="ghost" id="reset" type="button">당첨 기록 지우기</button>
  <button class="ghost" id="fs" type="button">전체 화면</button>
</header>
<div class="wall" id="wall"></div>
<div class="bar">
  <button class="go" id="go" type="button" disabled>추첨하기</button>
  <div class="winners" id="winners" aria-label="당첨 기록"></div>
  <span class="hint">스페이스바: 추첨 · 당첨 화면은 눌러서 닫기</span>
</div>
<div class="reveal" id="reveal" aria-live="polite"><img id="big" alt="당첨 사진"><div class="msg"><b>축하합니다!</b><span id="msgSub"></span></div></div>
<script>
  const $ = (id) => document.getElementById(id);
  const KEY = "pbg-draw-winners";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
  const save = (w) => { try { localStorage.setItem(KEY, JSON.stringify(w)); } catch {} };
  let all = [], winners = load(), busy = false, shown = [], tiles = [];
  const dayOf = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }); };
  const thumb = (id) => "/img/" + id + "?t=1", full = (id) => "/img/" + id;
  const rand = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const wonSet = () => new Set(winners.map(w => w.id));
  const inDay = () => { const d = $("day").value; return all.filter(p => !d || dayOf(p.created) === d); };
  const pool = () => { const w = wonSet(); return inDay().filter(p => !w.has(p.id)); };

  // ---- 사진 벽: 사진 수에 맞춰 화면을 최대한 크게 채움 (2:3 타일) ----
  let layout = { cols: 1, rows: 1, w: 100, h: 150, x0: 0, y0: 0, gap: 10, cap: 1 };
  function computeLayout(n) {
    const W = $("wall").clientWidth - 24, H = $("wall").clientHeight - 8, gap = W > 900 ? 10 : 6;
    let best = null;
    for (let cols = 1; cols <= 40; cols++) {
      const w = (W - gap * (cols - 1)) / cols, h = w * 1.5, rows = Math.floor((H + gap) / (h + gap));
      if (rows < 1) continue;
      if (cols * rows >= n && (!best || w > best.w)) best = { cols, rows: Math.ceil(n / cols), w, h, cap: cols * rows };
    }
    if (!best) {   // 사진이 아주 많으면: 타일 높이 170px 이상 유지, 보이는 만큼만 (몇 초마다 바뀜)
      const rows = Math.max(1, Math.floor((H + gap) / (170 + gap))), h = (H - gap * (rows - 1)) / rows, w = h / 1.5;
      const cols = Math.max(1, Math.floor((W + gap) / (w + gap)));
      best = { cols, rows, w, h, cap: cols * rows };
    }
    const usedW = best.cols * best.w + (best.cols - 1) * gap, usedH = best.rows * best.h + (best.rows - 1) * gap;
    layout = { ...best, gap, x0: 12 + (W - usedW) / 2, y0: 4 + (H - usedH) / 2 };
  }
  function placeTile(el, i) {
    const c = i % layout.cols, r = Math.floor(i / layout.cols);
    Object.assign(el.style, { left: layout.x0 + c * (layout.w + layout.gap) + "px", top: layout.y0 + r * (layout.h + layout.gap) + "px", width: layout.w + "px", height: layout.h + "px" });
  }
  function setTilePhoto(el, p) {
    el.dataset.id = p.id;
    const img = el.querySelector("img"); img.classList.remove("ok"); img.onload = () => img.classList.add("ok"); img.src = thumb(p.id);
    const wi = winners.findIndex(w => w.id === p.id);
    el.classList.toggle("won", wi >= 0);
    const b = el.querySelector(".badge"); b.hidden = wi < 0; b.textContent = wi >= 0 ? (wi + 1) + "번 당첨" : "";
  }
  function buildWall() {
    const list = inDay(), wall = $("wall");
    wall.innerHTML = ""; tiles = []; shown = [];
    if (!list.length) { wall.innerHTML = '<div class="empty">아직 찍힌 사진이 없어요</div>'; return; }
    computeLayout(list.length);
    const w = wonSet(), order = [...shuffle(list.filter(p => !w.has(p.id))), ...list.filter(p => w.has(p.id))];   // 아직 당첨 안 된 사진 먼저
    shown = order.slice(0, layout.cap);
    shown.forEach((p, i) => {
      const el = document.createElement("div"); el.className = "tile";
      el.innerHTML = '<img alt=""><span class="badge" hidden></span>';
      placeTile(el, i); setTilePhoto(el, p); wall.appendChild(el); tiles.push(el);
    });
  }
  // 사진이 화면보다 많으면 몇 장씩 천천히 바꿔 보여 줌
  setInterval(() => {
    if (busy || !tiles.length) return;
    const list = inDay(); if (list.length <= tiles.length) return;
    const on = new Set(shown.map(p => p.id)), rest = shuffle(list.filter(p => !on.has(p.id)));
    for (let k = 0; k < Math.min(3, rest.length); k++) {
      const i = rand(tiles.length), el = tiles[i], p = rest[k];
      el.style.opacity = 0;
      setTimeout(() => { if (busy) { el.style.opacity = 1; return; } shown[i] = p; setTilePhoto(el, p); el.style.opacity = 1; }, 380);
    }
  }, 5000);

  function syncCount() {
    const n = pool().length;
    $("total").innerHTML = "지금까지 <b>" + all.length + "</b>장의 은혜가 담겼어요";
    $("count").textContent = "추첨 대상 " + n + "장 · 당첨 " + winners.length + "명";
    $("go").disabled = busy || n === 0;
  }
  function renderWinners() {
    const box = $("winners"); box.innerHTML = "";
    winners.forEach((w, i) => {
      const d = document.createElement("div"); d.className = "w"; d.title = (i + 1) + "번째 당첨";
      d.innerHTML = '<img alt="" src="' + thumb(w.id) + '"><i>' + (i + 1) + '</i>';
      d.onclick = () => { if (!busy) reveal(w.id, i + 1, null); };
      box.appendChild(d);
    });
    box.scrollLeft = box.scrollWidth;
  }

  // ---- 당첨 사진 크게: 벽의 그 자리에서 가운데로 커짐 ----
  function reveal(id, no, fromEl) {
    const rv = $("reveal"), big = $("big");
    $("msgSub").textContent = no + "번째 당첨 · 이 사진 속 주인공은 앞으로 나와 주세요";
    const r = fromEl ? fromEl.getBoundingClientRect() : { left: innerWidth / 2 - 60, top: innerHeight / 2 - 90, width: 120, height: 180 };
    big.style.transition = "none"; Object.assign(big.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", objectFit: "cover" });
    big.onload = null; big.src = full(id);
    rv.classList.add("on"); void big.offsetWidth;
    const go = () => {
      const ar = big.naturalWidth / big.naturalHeight || 2 / 3, maxH = innerHeight * .8, maxW = innerWidth * .86;
      let h = maxH, w = h * ar; if (w > maxW) { w = maxW; h = w / ar; }
      big.style.transition = ""; rv.classList.add("show");
      Object.assign(big.style, { left: (innerWidth - w) / 2 + "px", top: Math.max(16, (innerHeight * .9 - h) / 2) + "px", width: w + "px", height: h + "px", objectFit: "contain" });
    };
    if (big.complete && big.naturalWidth) requestAnimationFrame(go); else big.onload = () => requestAnimationFrame(go);
  }
  function closeReveal() { const rv = $("reveal"); if (!rv.classList.contains("on")) return false; rv.classList.remove("show", "on"); return true; }
  $("reveal").onclick = closeReveal;

  // 관리자 페이지에서 지정해 둔 "다음 당첨" (없으면 무작위)
  async function nextPicked(eligible) {
    try {
      const r = await fetch("/admin/rig", { cache: "no-store" }); const j = await r.json();
      const ok = new Set(eligible.map(p => p.id));
      const id = (j.queue || []).find(x => ok.has(x));
      return id ? eligible.find(p => p.id === id) : null;
    } catch { return null; }
  }
  const usePicked = (id) => fetch("/admin/rig", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ remove: id }) }).catch(() => {});

  // ---- 추첨: 금색 테두리가 사진 사이를 옮겨 다니다 점점 느려지며 당첨 사진에 멈춤 ----
  async function draw() {
    if (busy) return;
    if (closeReveal()) return;
    busy = true; $("go").disabled = true;
    await refresh(true);
    const p = pool(); if (!p.length) { busy = false; syncCount(); return; }
    const picked = await nextPicked(p);
    const winner = picked || p[rand(p.length)];
    if (!tiles.length) buildWall();
    // 당첨 사진이 벽에 없으면 아직 당첨 안 된 자리 하나와 바꿔 넣음
    let wi = shown.findIndex(x => x.id === winner.id);
    if (wi < 0) {
      const w = wonSet(), slots = shown.map((x, i) => i).filter(i => !w.has(shown[i].id));
      wi = slots.length ? slots[rand(slots.length)] : rand(tiles.length);
      shown[wi] = winner; setTilePhoto(tiles[wi], winner);
    }
    const pre = new Image(); pre.src = full(winner.id);   // 크게 보여 줄 원본을 미리 불러 둠
    const won = wonSet(), cand = tiles.map((el, i) => i).filter(i => !won.has(shown[i].id));
    const wall = $("wall"); wall.classList.add("spin");
    let delay = 45, last = -1; const t0 = performance.now();
    while (performance.now() - t0 < 4800 || delay < 360) {
      let i; do { i = cand[rand(cand.length)]; } while (cand.length > 1 && i === last);
      if (last >= 0) tiles[last].classList.remove("hot");
      tiles[i].classList.add("hot"); last = i;
      await sleep(delay); if (performance.now() - t0 > 2400) delay = Math.min(460, delay * 1.17);
    }
    if (last >= 0) tiles[last].classList.remove("hot");
    tiles[wi].classList.add("hot"); await sleep(900);
    winners.push({ id: winner.id, at: new Date().toISOString() }); save(winners);
    if (picked) usePicked(winner.id);
    reveal(winner.id, winners.length, tiles[wi]);
    await sleep(300);
    tiles[wi].classList.remove("hot"); wall.classList.remove("spin"); setTilePhoto(tiles[wi], winner);
    busy = false; syncCount(); renderWinners();
  }

  // ---- 사진 목록: 열 때, 추첨할 때마다, 30초마다 최신으로 (방금 찍은 사진도 포함) ----
  async function refresh(keepWall) {
    try {
      const r = await fetch("/admin/list", { cache: "no-store" }); const j = await r.json();
      if (!j.ok) throw new Error(j.error || "목록을 불러오지 못했어요");
      const before = all.length; all = j.items;
      const sel = $("day"), cur = sel.value;
      const days = [...new Set(all.map(p => dayOf(p.created)).filter(Boolean))].sort().reverse();
      sel.innerHTML = '<option value="">모든 날짜</option>';
      for (const d of days) { const o = document.createElement("option"); o.value = d; o.textContent = d.replace(/-/g, ". ") + " (" + all.filter(p => dayOf(p.created) === d).length + "장)"; sel.appendChild(o); }
      sel.value = days.includes(cur) ? cur : "";
      if (!keepWall && (all.length !== before || !tiles.length)) buildWall();
    } catch (e) { $("count").textContent = "불러오지 못했어요: " + e.message; return; }
    syncCount();
  }
  async function init() { await refresh(false); renderWinners(); setInterval(() => { if (!busy && !$("reveal").classList.contains("on")) refresh(false); }, 30000); }
  $("go").onclick = draw;
  $("day").onchange = () => { buildWall(); syncCount(); };
  $("reset").onclick = () => { if (busy) return; if (!confirm("당첨 기록을 모두 지울까요? 지우면 이미 당첨된 사진도 다시 뽑힐 수 있어요.")) return; winners = []; save(winners); renderWinners(); buildWall(); syncCount(); };
  $("fs").onclick = () => { const el = document.documentElement; (el.requestFullscreen || el.webkitRequestFullscreen || (() => {})).call(el); };
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (!busy) buildWall(); }, 250); });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeReveal(); return; }
    if ((e.code === "Space" || e.key === "Enter") && e.target.tagName !== "SELECT") { e.preventDefault(); draw(); }
  });
  init();
</script>
</body></html>`);
}
