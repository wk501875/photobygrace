// GET /admin/draw — 경품 추첨 (관리자 비밀번호로 보호)
// 지금까지 찍힌 사진들이 벽처럼 화면 가득 → 금색 테두리가 사진 사이를 빠르게 옮겨 다니다 점점 느려지며 한 장에 멈춤
// → 그 사진이 가운데로 크게 확대. 당첨된 사진은 다시 뽑히지 않고(이 브라우저에 기록), 날짜별로 거를 수 있어요.
// 관리자 페이지에서 "다음 당첨"으로 지정해 둔 사진이 있으면 그 사진에 멈춤 (/admin/rig, 화면에는 표시 없음)
import { html, TITLE } from "../_lib.js";

export async function onRequestGet() {
  return html(`<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#061A5E">
<title>${TITLE} 경품 추첨</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&family=Noto+Sans+KR:wght@400;500;700;900&display=swap">
<style>
  /* 2026 성도교제의 밤 현수막의 요소를 떼어 다시 배치: 남색 밤하늘·별·눈 / 눈 덮인 빨간 제목 / 금색 별 구분선 / 말씀 띠 / 눈 언덕 위 십자가·눈사람·선물·트리 */
  :root { color-scheme: dark; --navy:#061A5E; --navy2:#0E3486; --red:#E8261F; --snow:#F4F8FF; --gold:#FFC928; --cream:#FFF4EE; --line:rgba(255,255,255,.22); --band:clamp(150px, 21vh, 240px);
          --ease-out:cubic-bezier(.23,1,.32,1); --ease-io:cubic-bezier(.77,0,.175,1); }
  * { box-sizing:border-box; }
  html, body { margin:0; height:100%; -webkit-font-smoothing:antialiased; }
  body { color:var(--snow); overflow:hidden; font-family:"Noto Sans KR",system-ui,sans-serif; display:grid; grid-template-rows:auto minmax(0,1fr) var(--band);
         background: radial-gradient(ellipse 75% 60% at 50% 30%, #2160B4 0%, var(--navy2) 42%, var(--navy) 78%, #030E3C 100%); }
  .stars, #snow, .paper { position:fixed; inset:0; pointer-events:none; z-index:0; }
  /* 종이 질감: 아주 옅은 결 + 가장자리 살짝 어둡게 (포스터의 수채화 종이 느낌) */
  .paper { z-index:1; opacity:.24; mix-blend-mode:soft-light;
           background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1.4 -.35'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
  .paper::after { content:""; position:absolute; inset:0; background:radial-gradient(ellipse 85% 80% at 50% 45%, transparent 60%, rgba(0,0,0,.55) 100%); }
  .stars { background-image:
      radial-gradient(1.8px 1.8px at 8% 14%, #fff 50%, transparent 51%), radial-gradient(1.2px 1.2px at 22% 48%, #fff 50%, transparent 51%),
      radial-gradient(2px 2px at 36% 9%, #fff 50%, transparent 51%), radial-gradient(1.2px 1.2px at 61% 44%, #fff 50%, transparent 51%),
      radial-gradient(1.8px 1.8px at 74% 12%, #fff 50%, transparent 51%), radial-gradient(1.3px 1.3px at 92% 38%, #fff 50%, transparent 51%),
      radial-gradient(1.1px 1.1px at 4% 62%, #fff 50%, transparent 51%), radial-gradient(1.4px 1.4px at 52% 66%, #fff 50%, transparent 51%),
      radial-gradient(1.6px 1.6px at 84% 70%, #fff 50%, transparent 51%), radial-gradient(1.2px 1.2px at 15% 30%, #fff 50%, transparent 51%);
      animation: twinkle 3.5s ease-in-out infinite alternate; }
  @keyframes twinkle { to { opacity:.4; } }
  .sparkle { position:fixed; z-index:0; width:22px; height:22px; pointer-events:none; animation: twinkle 2.6s ease-in-out infinite alternate;
             background: radial-gradient(circle, #fff 0 2px, transparent 3px), linear-gradient(#fff,#fff) center/2px 100% no-repeat, linear-gradient(90deg,#fff,#fff) center/100% 2px no-repeat;
             filter: drop-shadow(0 0 6px #9fc3ff); opacity:.9; }

  /* ---- 위: 다시 만든 제목 ---- */
  .top { position:relative; z-index:2; text-align:center; padding:1.6vh 24px .6vh; }
  .title { position:relative; display:inline-flex; align-items:flex-end; gap:.28em; font-family:"Jua",sans-serif; font-size:clamp(46px, 8.6vh, 112px); line-height:1; }
  .title .w { display:inline-flex; }
  .ch { position:relative; display:inline-block; }
  /* 포스터처럼 통통한 입체 글씨: 앞면은 그라데이션, 뒤(::before)에 두꺼운 테두리 + 아래로 밀린 옆면 + 부드러운 그림자 */
  .ch::before { content:attr(data-t); position:absolute; inset:0; z-index:-1; }
  .ch.red { background:linear-gradient(180deg, #FF8A6A 0%, #F4502F 42%, #D9301C 100%); -webkit-background-clip:text; background-clip:text; color:transparent; }
  .ch.red::before { -webkit-text-stroke:.03em #E0442A; color:#E0442A;
                    text-shadow:0 .025em 0 #B92A17, 0 .05em 0 #9E2012, 0 .075em .01em #8A1A0E, 0 .16em .32em rgba(2,10,45,.55); }
  .ch.white { background:linear-gradient(180deg, #FFFFFB 0%, #FFF6E4 48%, #F1DCBC 100%); -webkit-background-clip:text; background-clip:text; color:transparent; }
  .ch.white::before { -webkit-text-stroke:.03em #F6E7CD; color:#F6E7CD;
                      text-shadow:0 .025em 0 #DCC29B, 0 .05em 0 #C6A77C, 0 .075em .01em #A88560, 0 .16em .32em rgba(2,10,45,.55); }
  /* 눈 모자: 빨간 글자 위에 소복이 */
  .ch.red::after { content:""; position:absolute; left:14%; right:14%; top:-.03em; height:.17em; border-radius:50% 50% 45% 45% / 80% 80% 40% 40%;
                   background: radial-gradient(circle at 25% 100%, #fff 0 .07em, transparent .075em), radial-gradient(circle at 70% 100%, #fff 0 .06em, transparent .065em), #fff;
                   box-shadow: inset 0 -.03em .02em rgba(150,175,215,.7), 0 .02em .04em rgba(0,0,0,.2); }
  .burst { position:absolute; top:50%; width:.9em; height:1em; transform:translateY(-55%); }
  .burst i { position:absolute; left:0; width:.62em; height:.11em; border-radius:999px; background:var(--gold); box-shadow:0 0 .2em rgba(255,201,40,.6); }
  .burst.l { right:calc(100% + .25em); } .burst.r { left:calc(100% + .25em); transform:translateY(-55%) scaleX(-1); }
  .burst i:nth-child(1) { top:.08em; transform:rotate(28deg); } .burst i:nth-child(2) { top:.44em; } .burst i:nth-child(3) { top:.8em; transform:rotate(-28deg); }
  .divider { display:flex; align-items:center; justify-content:center; gap:14px; margin:.2vh auto .6vh; width:min(62vw, 980px); }
  .divider span { flex:1; height:4px; border-radius:4px; background:linear-gradient(90deg, transparent, #FFD86A 30%, #FFB300); }
  .divider span:last-child { transform:scaleX(-1); }
  .divider svg { width:clamp(28px,4vh,46px); height:clamp(28px,4vh,46px); filter:drop-shadow(0 0 8px rgba(255,210,74,.9)); }
  .verse { display:inline-flex; align-items:center; gap:14px; }
  .verse .pill { background:var(--cream); color:#1E2A4A; font-weight:900; font-size:clamp(16px, 2.3vh, 28px); padding:.42em 1.4em; border-radius:999px;
                 box-shadow: inset 0 0 0 3px #fff, inset 0 0 0 5px #F2B3AA, 0 8px 22px -10px rgba(0,0,0,.6); white-space:nowrap; }
  .verse .pill em { font-style:normal; color:var(--red); }
  .verse .pill small { font-size:.72em; font-weight:700; color:#33456F; }
  .holly { width:clamp(34px,5vh,58px); height:auto; }
  /* 설정 버튼들은 평소엔 숨김 — 마우스를 움직이거나 Tab을 누르면 잠깐 나타남 (추첨 중엔 계속 숨김) */
  .ctrl { position:fixed; z-index:5; top:10px; right:14px; display:flex; gap:8px; align-items:center; transition:opacity .3s ease; }
  body.calm .ctrl, body.calm .winners { opacity:0; pointer-events:none; }
  body.calm { cursor:none; }
  select, .ghost { font:inherit; font-size:13px; min-height:40px; color:var(--snow); background:rgba(3,14,60,.7); border:1px solid rgba(255,255,255,.35); border-radius:999px; padding:8px 14px; cursor:pointer; transition:background-color .15s ease, transform .12s var(--ease-out); }
  .ghost:active { transform:scale(.96); }
  @media (hover:hover) and (pointer:fine) { select:hover, .ghost:hover { background:rgba(14,52,134,.9); } }
  :focus-visible { outline:3px solid var(--gold); outline-offset:3px; }
  select option { color:#222; }
  .count { color:var(--snow); font-size:13px; font-variant-numeric:tabular-nums; }

  /* ---- 가운데: 폴라로이드 더미 — 추첨하면 화면 가득 커지고, 맨 위부터 한 장씩 휙휙 날아가다 마지막 한 장이 남음 ---- */
  .wall { position:relative; z-index:2; min-height:0; }
  .pile { position:fixed; inset:0; z-index:4; pointer-events:none; transition:opacity .35s ease; }
  .stack { position:absolute; left:0; top:0; width:0; height:0; transition:transform .75s var(--ease-io); }
  .card { position:absolute; left:calc(var(--cw) / -2); top:calc(var(--ch) / -2); width:var(--cw); height:var(--ch); padding:calc(var(--ch) * .014); background:#FFFDF8; border-radius:4px;
          box-shadow:0 1px 0 rgba(0,0,0,.08), 0 22px 44px -18px rgba(0,0,0,.75), 0 3px 8px rgba(0,0,0,.25); transition:box-shadow .35s ease, transform .45s var(--ease-out); }
  .card img { width:100%; height:100%; object-fit:cover; object-position:50% 0; display:block; border-radius:2px; background:#EFE7D6; }
  .card.hot { box-shadow:0 0 0 6px var(--gold), 0 0 0 11px #fff, 0 0 90px 24px rgba(255,210,74,.7); }
  .top, .ground { transition:opacity .5s ease; }
  body.drawing .top, body.drawing .ground { opacity:0; }
  .empty { position:absolute; inset:0; display:grid; place-content:center; text-align:center; gap:8px; font-family:"Jua",sans-serif; font-size:30px; color:var(--snow); }
  .empty small { font-family:"Noto Sans KR",sans-serif; font-size:17px; color:rgba(244,248,255,.85); }

  /* ---- 아래: 눈 언덕 위 장식 + 추첨 버튼 ---- */
  .ground { position:relative; z-index:3; }
  .hills { position:absolute; left:0; right:0; bottom:0; height:62%;
           background: radial-gradient(55% 100% at 18% 100%, #F4F8FF 62%, transparent 63%), radial-gradient(50% 95% at 82% 100%, #F7FAFF 62%, transparent 63%),
                       radial-gradient(70% 80% at 50% 118%, #E4EEFC 62%, transparent 63%); filter:drop-shadow(0 -6px 10px rgba(160,190,240,.35)); }
  .deco { position:absolute; bottom:0; width:auto; pointer-events:none; filter:drop-shadow(0 8px 10px rgba(0,30,90,.25)); }
  .deco.cross { left:0; height:100%; } .deco.snowman { left:clamp(200px, 19vw, 400px); height:82%; }
  .deco.gifts { right:clamp(180px, 16vw, 340px); height:62%; } .deco.tree { right:0; height:108%; }
  .center { position:absolute; left:50%; bottom:12%; transform:translateX(-50%); display:flex; flex-direction:column; align-items:center; gap:10px; }
  .total { font-variant-numeric:tabular-nums; font-family:"Jua",sans-serif; font-size:clamp(18px,2.6vh,30px); color:#fff; white-space:nowrap; -webkit-text-stroke:4px #1D3E92; paint-order:stroke fill; text-shadow:0 3px 0 #0B2470; }
  .total b { color:var(--red); font-size:1.35em; -webkit-text-stroke:4px #fff; margin:0 3px; }
  .go { font-family:"Jua",sans-serif; font-size:clamp(24px,3.4vh,36px); padding:.4em 1.8em; border-radius:999px; border:5px solid #fff; cursor:pointer; color:#fff;
        background:linear-gradient(180deg, #FF5446, #D21A15); box-shadow:0 9px 0 -1px #9E0F0B, 0 18px 30px -12px rgba(0,30,90,.6);
        transition:transform .14s var(--ease-out), box-shadow .14s var(--ease-out), filter .15s ease; }
  @media (hover:hover) and (pointer:fine) { .go:not(:disabled):hover { filter:brightness(1.08); } }
  .go:not(:disabled):active { transform:translateY(3px) scale(.96); box-shadow:0 5px 0 -1px #9E0F0B, 0 12px 24px -12px rgba(0,30,90,.6); }
  .go:focus-visible { outline:4px solid var(--gold); outline-offset:4px; }
  .go:disabled { opacity:.6; cursor:default; }
  .winners { position:fixed; z-index:5; top:44px; right:14px; display:flex; gap:6px; max-width:40vw; overflow-x:auto; }
  .winners .w { position:relative; flex:none; height:56px; aspect-ratio:2/3; padding:0; border-radius:5px; overflow:hidden; border:2px solid #fff; cursor:pointer; background:#fff; transition:transform .12s var(--ease-out); }
  .winners .w:active { transform:scale(.96); }
  .winners .w img { width:100%; height:100%; object-fit:cover; object-position:50% 0; display:block; }
  .winners .w i { position:absolute; left:2px; top:2px; font-style:normal; font-family:"Jua",sans-serif; font-size:11px; background:var(--red); color:#fff; border-radius:999px; padding:0 6px; }

  /* ---- 당첨 공개 ---- */
  /* 사진은 처음부터 최종 크기로 놓고 transform으로만 움직임 (벽의 그 자리 → 가운데). 닫을 때는 짧게 사라짐 */
  .reveal { position:fixed; inset:0; z-index:10; display:none; background:rgba(3,14,60,0); transition:background-color .5s ease; cursor:pointer; outline:none; }
  .reveal.on { display:block; }
  .reveal.show { background:rgba(3,14,60,.97); }
  .center { transition:opacity .25s ease; }
  body.revealing .center { opacity:0; }
  .reveal img { position:fixed; border-radius:10px; border:6px solid #fff; object-fit:contain; background:#fff; transform-origin:0 0; will-change:transform;
                transition:transform .8s var(--ease-out), opacity .3s ease;
                box-shadow:0 0 0 4px var(--gold), 0 0 160px -10px rgba(255,210,74,.65), 0 40px 90px -30px #000; }
  .reveal .msg { position:fixed; left:0; right:0; bottom:2.5vh; text-align:center; opacity:0; transform:translateY(12px); transition:opacity .5s var(--ease-out) .45s, transform .5s var(--ease-out) .45s; }
  .reveal.show .msg { opacity:1; transform:none; }
  .reveal.out { background:rgba(3,14,60,0); transition-duration:.22s; }
  .reveal.out img, .reveal.out .msg { opacity:0; transition:opacity .2s ease; }
  .sr { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; }
  @media (prefers-reduced-motion: reduce) {
    .stars, .sparkle { animation:none; }
    #snow { display:none; }
    .reveal img { transition:opacity .3s ease; }
    .reveal .msg { transform:none; transition:opacity .3s ease; }
  }
  .reveal .msg .cheer { display:inline-block; font-family:"Jua",sans-serif; font-size:clamp(44px,5.6vw,86px); line-height:1.1; color:#FFF6E4; letter-spacing:.02em;
                        text-shadow:0 .035em 0 #DCC29B, 0 .07em 0 #B79367, 0 .14em .35em rgba(0,0,0,.5), 0 0 .8em rgba(255,201,40,.35); }
  .reveal .msg #msgSub { display:inline-block; margin-top:14px; background:var(--cream); color:#1E2A4A; font-weight:900; font-size:clamp(16px,1.7vw,24px);
                      padding:.45em 1.4em; border-radius:999px; box-shadow: inset 0 0 0 3px #fff, inset 0 0 0 5px #F2B3AA, 0 8px 24px -10px rgba(0,0,0,.6); }
  .reveal .msg #msgSub em { font-style:normal; color:var(--red); }
  /* 넓은 화면: 사진은 왼쪽에 화면 높이 가득, 축하 문구는 오른쪽 빈 자리에 */
  .reveal.side .msg { right:auto; bottom:auto; width:clamp(300px,30vw,600px); text-align:left; transform:translateX(-14px); }
  .reveal.side.show .msg { transform:none; }
  .reveal.side .msg .cheer { font-size:clamp(52px,6.2vw,120px); }
  .reveal.side .msg #msgSub { margin-top:22px; font-size:clamp(17px,1.55vw,28px); line-height:1.45; padding:.75em 1.2em; border-radius:22px; }
  .reveal.side .msg #msgSub em { display:block; font-size:1.3em; }
  .reveal.side .msg #msgSub .dot { display:none; }
  @media (prefers-reduced-motion: reduce) { .reveal.side .msg { transform:none; } }
</style></head><body>
<div class="stars" aria-hidden="true"></div><div class="paper" aria-hidden="true"></div><canvas id="snow" aria-hidden="true"></canvas>
<i class="sparkle" aria-hidden="true" style="left:6%;top:6%"></i><i class="sparkle" aria-hidden="true" style="left:20%;top:3%;transform:scale(.7)"></i><i class="sparkle" aria-hidden="true" style="right:22%;top:5%;transform:scale(.8)"></i><i class="sparkle" aria-hidden="true" style="right:7%;top:10%"></i>
<div class="top">
  <h1 class="title" aria-label="2026 성도 교제의 밤"><span class="burst l"><i></i><i></i><i></i></span><span class="w"><span class="ch red" data-t="2">2</span><span class="ch red" data-t="0">0</span><span class="ch red" data-t="2">2</span><span class="ch red" data-t="6">6</span></span><span class="w"><span class="ch white" data-t="성">성</span><span class="ch white" data-t="도">도</span></span><span class="w"><span class="ch white" data-t="교">교</span><span class="ch white" data-t="제">제</span><span class="ch white" data-t="의">의</span></span><span class="w"><span class="ch red" data-t="밤">밤</span></span><span class="burst r"><i></i><i></i><i></i></span></h1>
  <div class="divider" aria-hidden="true"><span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="#FFD24A"/></svg><span></span></div>
  <div class="verse"><svg class="holly" viewBox="0 0 60 44" aria-hidden="true"><path d="M30 26C22 10 8 8 2 14c6 1 7 6 4 9 5-1 8 3 6 7 6-4 13-3 18-4z" fill="#1E7A33"/><path d="M30 26c8-16 22-18 28-12-6 1-7 6-4 9-5-1-8 3-6 7-6-4-13-3-18-4z" fill="#26943D"/><circle cx="24" cy="30" r="6" fill="#E3241D"/><circle cx="35" cy="31" r="6" fill="#D11B15"/><circle cx="30" cy="38" r="5.5" fill="#E3241D"/><circle cx="22" cy="28" r="1.6" fill="#fff" opacity=".7"/></svg><div class="pill">나의 나 된 것은 <em>하나님의 은혜</em>로 된 것이니 <small>(고린도전서 15:10)</small></div><svg class="holly" style="transform:scaleX(-1)" viewBox="0 0 60 44" aria-hidden="true"><path d="M30 26C22 10 8 8 2 14c6 1 7 6 4 9 5-1 8 3 6 7 6-4 13-3 18-4z" fill="#1E7A33"/><path d="M30 26c8-16 22-18 28-12-6 1-7 6-4 9-5-1-8 3-6 7-6-4-13-3-18-4z" fill="#26943D"/><circle cx="24" cy="30" r="6" fill="#E3241D"/><circle cx="35" cy="31" r="6" fill="#D11B15"/><circle cx="30" cy="38" r="5.5" fill="#E3241D"/><circle cx="22" cy="28" r="1.6" fill="#fff" opacity=".7"/></svg></div>
</div>
<div class="ctrl">
  <select id="day" aria-label="날짜"><option value="">모든 날짜</option></select>
  <span class="count" id="count" aria-live="polite">불러오는 중…</span>
  <button class="ghost" id="snd" type="button" aria-pressed="true">소리 켜짐</button>
  <button class="ghost" id="reset" type="button">당첨 기록 지우기</button>
  <button class="ghost" id="fs" type="button" title="F 키로도 켜고 끌 수 있어요">전체 화면 (F)</button>
</div>
<div class="winners" id="winners" aria-label="당첨 기록"></div>
<div class="wall" id="wall"></div>
<div class="ground">
  <div class="hills" aria-hidden="true"></div>
  <img class="deco cross" src="/assets/draw/cross.webp" width="480" height="344" alt=""><img class="deco snowman" src="/assets/draw/snowman.webp" width="420" height="264" alt="">
  <img class="deco gifts" src="/assets/draw/gifts.webp" width="800" height="230" alt=""><img class="deco tree" src="/assets/draw/tree.webp" width="580" height="424" alt="">
  <div class="center"><div class="total" id="total"></div><button class="go" id="go" type="button" disabled>추첨하기</button></div>
</div>
<div class="reveal" id="reveal" role="dialog" aria-modal="true" aria-labelledby="msgTitle" aria-describedby="msgSub" tabindex="-1"><img id="big" alt="당첨 사진"><div class="msg"><h2 class="cheer" id="msgTitle" style="margin:0">축하합니다!</h2><br><span id="msgSub"></span><span class="sr">화면을 누르거나 Esc를 누르면 닫혀요</span></div></div>
<script>
  const $ = (id) => document.getElementById(id);
  const KEY = "pbg-draw-winners";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
  const save = (w) => { try { localStorage.setItem(KEY, JSON.stringify(w)); } catch {} };
  let all = [], winners = load(), busy = false;
  const dayOf = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }); };
  const thumb = (id) => "/img/" + id + "?t=1", full = (id) => "/img/" + id;
  const rand = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const wonSet = () => new Set(winners.map(w => w.id));
  const inDay = () => { const d = $("day").value; return all.filter(p => !d || dayOf(p.created) === d); };
  const pool = () => { const w = wonSet(); return inDay().filter(p => !w.has(p.id)); };

  // ---- 폴라로이드 더미: 사진들이 테이블 위에 흩어져 쌓여 있음 (맨 위가 가운데) ----
  const T = (q) => "translate(" + q.x + "px," + q.y + "px) rotate(" + q.r + "deg)";
  let pile = null, cards = [], G = null, zTop = 0, zBot = 0, feedQ = [];
  function feed(avoid) {
    for (let t = 0; t < 4; t++) {
      if (!feedQ.length) { const fresh = pool(); feedQ = shuffle(fresh.length ? fresh : inDay()); }
      const p = feedQ.pop(); if (p && (!avoid || p.id !== avoid || inDay().length < 2)) return p;
    }
    return inDay()[0];
  }
  function geom() {
    const ch = Math.round(innerHeight * .8), cw = Math.round(ch / 1.5), wr = $("wall").getBoundingClientRect();
    return { ch, cw, idle: { x: wr.left + wr.width / 2, y: wr.top + wr.height / 2, k: Math.max(.15, (wr.height - 6) / (ch * 1.18)) }, big: { x: innerWidth / 2, y: innerHeight / 2, k: 1 } };
  }
  function spot(center) {
    if (center) return { x: (Math.random() - .5) * G.cw * .08, y: (Math.random() - .5) * G.ch * .03, r: (Math.random() - .5) * 5 };
    const spanX = Math.max(G.cw * .4, Math.min(innerWidth / 2 - G.cw * .3, G.cw * 2.4));
    return { x: (Math.random() * 2 - 1) * spanX, y: (Math.random() * 2 - 1) * G.ch * .06, r: (Math.random() * 2 - 1) * 14 };
  }
  function makeCard(p, q, z) {
    const el = document.createElement("div"); el.className = "card";
    el.innerHTML = '<img alt="">'; el.querySelector("img").src = thumb(p.id);
    el.style.transform = T(q); el.style.zIndex = z; el._q = q; el._p = p;
    pile.stack.appendChild(el); return el;
  }
  // 맨 위에 올라온 사진은 원본으로 바꿔 선명하게
  function sharpen(el) {
    if (!el || el._sharp) return; el._sharp = true;
    const im = new Image(); im.onload = () => { el.querySelector("img").src = im.src; }; im.src = full(el._p.id);
  }
  function setStack(m, anim) {
    pile.stack.style.transition = anim ? "" : "none";
    pile.stack.style.transform = "translate(" + m.x + "px," + m.y + "px) scale(" + m.k + ")";
  }
  function buildWall() {
    const wall = $("wall"); wall.innerHTML = "";
    if (pile) pile.el.remove(); pile = null; cards = [];
    if (!inDay().length) { wall.innerHTML = '<div class="empty">아직 찍힌 사진이 없어요<small>포토부스에서 찍은 사진이 여기에 바로 올라와요</small></div>'; return; }
    G = geom();
    const el = document.createElement("div"); el.className = "pile"; el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--cw", G.cw + "px"); el.style.setProperty("--ch", G.ch + "px");
    const stack = document.createElement("div"); stack.className = "stack"; el.appendChild(stack); document.body.appendChild(el);
    pile = { el, stack }; setStack(G.idle, false);
    feedQ = []; zTop = 0; zBot = 0;
    const n = Math.min(16, Math.max(8, inDay().length * 2));
    for (let i = 0; i < n; i++) cards.push(makeCard(feed(), spot(i === n - 1), ++zTop));
    sharpen(cards[cards.length - 1]);
  }
  function addBottom(p, q) { const el = makeCard(p, q || spot(false), --zBot); cards.unshift(el); return el; }
  // 맨 위 한 장을 휙 — 옆으로 날아가며 빙글
  function flick(dur) {
    const el = cards.pop(); if (!el) return Promise.resolve();
    if (cards.length) sharpen(cards[cards.length - 1]);
    const q = el._q, side = q.x > 0 ? 1 : q.x < 0 ? -1 : (Math.random() < .5 ? -1 : 1);
    const to = { x: q.x + side * (innerWidth + G.cw * 1.5), y: q.y - G.ch * (.15 + Math.random() * .45), r: q.r + side * (25 + Math.random() * 35) };
    const lift = { x: q.x + side * 8, y: q.y - 14, r: q.r + side * 2 };
    const frames = reduced.matches ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: T(q) }, { transform: T(lift) + " scale(1.03)", offset: .12 }, { transform: T(to) + " scale(1.05)" }];
    const a = el.animate(frames, { duration: reduced.matches ? 220 : dur, easing: "cubic-bezier(.3,.4,.5,1)", fill: "forwards" });
    return a.finished.then(() => el.remove(), () => el.remove());
  }
  // 평소: 5초마다 맨 위 한 장이 천천히 넘어가고 맨 아래에 새 사진
  setInterval(() => {
    if (busy || !pile || reduced.matches || $("reveal").classList.contains("on")) return;
    flick(1300); addBottom(feed());
  }, 5000);

  // 추첨: 더미가 화면 가득 커짐 → 휙휙 쫘라락 → 점점 느려지며 마지막 한 장(당첨 사진)이 남음
  async function riffle(winner) {
    if (!pile) buildWall();
    document.body.classList.add("drawing"); setStack(G.big, true);
    const plan = [];
    if (reduced.matches) { for (let i = 0; i < 10; i++) plan.push(260 + i * 30); }
    else {
      let iv = 300; while (iv > 80) { plan.push(iv); iv *= .7; }
      for (let i = 0; i < 18; i++) plan.push(75);
      iv = 75; while (iv < 620) { iv *= 1.3; plan.push(iv); }
    }
    while (cards.length > plan.length + 1) cards.shift().remove();
    await sleep(500);
    let planted = false, last = Promise.resolve();
    for (let i = 0; i < plan.length; i++) {
      const left = plan.length - i;
      if (cards.length < left + 1) addBottom(feed(winner.id));
      if (!planted && cards.length === left + 1) {   // 마지막까지 남을 맨 아래 장에 당첨 사진을 깔아 둠 (위의 사진들에 가려 안 보임)
        planted = true; const b = cards[0];
        b._p = winner; b._sharp = false; b.querySelector("img").src = thumb(winner.id);
        b._q = spot(true); b.style.transform = T(b._q);
        sharpen(b);
      }
      last = flick(Math.min(950, Math.max(420, plan[i] * 3.4))); flip(i, plan[i]);
      await sleep(plan[i]);
    }
    riffleEnd(); await last;
    const w = cards[cards.length - 1];
    w.classList.add("hot"); w.style.transform = T(w._q) + " scale(1.03)"; fanfare();
    await sleep(700);
    return w;
  }

  function syncCount() {
    const n = pool().length;
    $("total").innerHTML = "지금까지 <b>" + all.length + "</b>장의 은혜가 담겼어요";
    $("count").textContent = "추첨 대상 " + n + "장 · 당첨 " + winners.length + "명";
    $("go").disabled = busy || n === 0;
    $("go").textContent = busy ? "추첨 중…" : n === 0 && all.length ? "모두 당첨됐어요" : "추첨하기";
  }
  function renderWinners() {
    const box = $("winners"); box.innerHTML = "";
    winners.forEach((w, i) => {
      const d = document.createElement("button"); d.type = "button"; d.className = "w"; d.title = (i + 1) + "번째 당첨 사진 다시 보기";
      d.setAttribute("aria-label", d.title);
      d.innerHTML = '<img alt="" src="' + thumb(w.id) + '"><i aria-hidden="true">' + (i + 1) + '</i>';
      d.onclick = () => { if (!busy) reveal(w.id, i + 1, null); };
      box.appendChild(d);
    });
    box.scrollLeft = box.scrollWidth;
  }

  // ---- 당첨 사진 크게: 벽의 그 자리에서 가운데로 커짐 ----
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  // ---- 소리: 파일 없이 브라우저에서 바로 만듦 (틱틱틱 → 당첨 팡파레). 오른쪽 위 버튼으로 끄고 켬 ----
  const SND = "pbg-draw-sound";
  let soundOn = (() => { try { return localStorage.getItem(SND) !== "off"; } catch { return true; } })(), actx = null, master = null;
  function audio() {
    if (!soundOn) return null;
    if (!actx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; actx = new A(); master = actx.createGain(); master.gain.value = .55; master.connect(actx.destination); }
    if (actx.state === "suspended") actx.resume();
    return actx;
  }
  function tone(freq, start, dur, type, vol) {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + start;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
  }
  // ---- 쫘라락 소리 (사진 더미를 훑어 넘기는 소리) ----
  // 사진 한 장마다: 종이 끝이 튕기는 "착착" 몇 번 + 날아가는 "휙". 빨리 넘길 땐 밑에 "쫘라라락" 깔림
  // SOUND-START
  function riffleKit(a, out) {
    const nb = a.createBuffer(1, a.sampleRate * 1.5, a.sampleRate), d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const burst = (t, dur, type, f, q, vol, f2) => {
      const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
      s.buffer = nb; fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .002); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
      s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random() * 1.2); s.stop(t + dur + .02);
    };
    let bed = null;
    return {
      // iv: 다음 장까지 간격(ms). 짧을수록 착착이 촘촘하게
      card(t, iv) {
        const n = iv < 120 ? 4 : iv < 260 ? 3 : 2, gap = Math.min(.024, iv / 1000 / (n + 1));
        for (let k = 0; k < n; k++) burst(t + k * gap + Math.random() * .004, .03, "highpass", 2200 + Math.random() * 2200, .7, .75 + Math.random() * .35);
        burst(t, iv < 150 ? .09 : .2, "bandpass", 700, 1.1, iv < 150 ? .3 : .55, 2400);   // 휙
        if (iv > 400) burst(t + .005, .05, "lowpass", 900, .8, .7);                          // 느릴 땐 "탁" 무게감
      },
      bedStart(t) {
        if (bed) return;
        const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
        s.buffer = nb; s.loop = true; fl.type = "bandpass"; fl.frequency.value = 3000; fl.Q.value = .6;
        g.gain.setValueAtTime(0, t); s.connect(fl); fl.connect(g); g.connect(out); s.start(t);
        // 아주 빠른 떨림(초당 ~28번)을 걸어 "르르르" 결을 만듦
        const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 28; lg.gain.value = .5; lfo.connect(lg); lg.connect(g.gain); lfo.start(t);
        bed = { s, g, lfo, lg };
      },
      bedLevel(t, v) { if (bed) { bed.g.gain.setTargetAtTime(v, t, .08); bed.lg.gain.setTargetAtTime(v * .8, t, .08); } },
      bedStop(t) { if (!bed) return; const b = bed; bed = null; b.g.gain.setTargetAtTime(0, t, .12); b.lg.gain.setTargetAtTime(0, t, .12); b.s.stop(t + .8); b.lfo.stop(t + .8); },
    };
  }
  // SOUND-END
  let kit = null;
  const rk = () => { const a = audio(); if (!a) return null; if (!kit) kit = riffleKit(a, master); return { a, kit }; };
  function flip(i, iv) {
    const r = rk(); if (!r) return; const t = r.a.currentTime; iv = iv || 500;
    r.kit.card(t, iv);
    if (iv < 200) { r.kit.bedStart(t); r.kit.bedLevel(t, Math.min(.4, .4 * 90 / iv)); } else r.kit.bedLevel(t, 0);
  }
  function riffleEnd() { const r = rk(); if (r) r.kit.bedStop(r.a.currentTime); }
  // 멈추는 순간 "딩", 이어서 밝은 장조 팡파레
  function fanfare() {
    tone(1568, 0, .9, "sine", .35); tone(2349, 0, .7, "sine", .12);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => { tone(f, .45 + i * .11, .5, "triangle", .3); tone(f * 2, .45 + i * .11, .3, "sine", .06); });
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(f => { tone(f, .95, 1.6, "triangle", .16); tone(f * 2, .95, 1.1, "sine", .04); });
    for (let k = 0; k < 10; k++) tone(2000 + Math.random() * 3000, 1 + Math.random() * 1.2, .12, "sine", .05);   // 반짝이
  }
  function syncSound() { const b = $("snd"); b.textContent = soundOn ? "소리 켜짐" : "소리 꺼짐"; b.setAttribute("aria-pressed", String(soundOn)); }
  $("snd").onclick = () => { soundOn = !soundOn; try { localStorage.setItem(SND, soundOn ? "on" : "off"); } catch {} syncSound(); if (soundOn) flip(0, 500); };
  syncSound();
  let closeT = 0, lastFocus = null;
  function reveal(id, no, fromEl) {
    const rv = $("reveal"), big = $("big");
    clearTimeout(closeT); rv.classList.remove("out", "show");
    $("msgSub").innerHTML = "<em>" + no + "번째 당첨</em><span class='dot'> · </span>사진 속 주인공은 앞으로 나와 주세요";
    big.alt = no + "번째 당첨 사진";
    const from = fromEl ? fromEl.getBoundingClientRect() : null;
    big.onload = null; big.style.opacity = 0; big.src = full(id);
    lastFocus = document.activeElement;
    rv.classList.add("on"); document.body.classList.add("revealing"); rv.focus({ preventScroll: true });
    const go = () => {
      // 최종 자리(가운데)에 먼저 놓고, 벽의 타일 자리에서 시작하도록 transform을 거꾸로 걸었다가 풀어 줌 (FLIP)
      const msg = rv.querySelector(".msg"), ar = big.naturalWidth / big.naturalHeight || 2 / 3;
      msg.style.left = msg.style.top = "";
      // 넓은 화면이면 사진을 화면 높이 가득(92%) 왼쪽에, 문구는 오른쪽에
      rv.classList.add("side");
      const gap = innerWidth * .035, mw = msg.offsetWidth, sideW = innerWidth * .96 - gap - mw;
      let h = innerHeight * .92, w = h * ar, L, T;
      if (w > sideW) { w = sideW; h = w / ar; }
      if (sideW > 0 && h >= innerHeight * .7) {
        L = (innerWidth - (w + gap + mw)) / 2; T = (innerHeight - h) / 2;
        msg.style.left = (L + w + gap) + "px"; msg.style.top = Math.max(16, (innerHeight - msg.offsetHeight) / 2) + "px";
      } else {
        // 좁은 화면: 아래 축하 문구 높이만 빼고 화면을 최대한 채움
        rv.classList.remove("side");
        const room = innerHeight - msg.offsetHeight - innerHeight * .025 - 28, maxW = innerWidth * .95;
        h = Math.max(innerHeight * .6, room - 16); w = h * ar; if (w > maxW) { w = maxW; h = w / ar; }
        L = (innerWidth - w) / 2; T = Math.max(16, (room - h) / 2 + 8);
      }
      big.style.transition = "none";
      Object.assign(big.style, { left: L + "px", top: T + "px", width: w + "px", height: h + "px" });
      if (from && !reduced.matches) {
        const k = Math.min(from.width / w, from.height / h);
        const dx = from.left + (from.width - w * k) / 2 - L, dy = from.top + (from.height - h * k) / 2 - T;
        big.style.transform = "translate(" + dx + "px," + dy + "px) scale(" + k + ")";
      } else big.style.transform = "scale(.96)";
      big.style.opacity = from ? 1 : 0;
      void big.offsetWidth;
      big.style.transition = ""; big.style.transform = "none"; big.style.opacity = 1;
      rv.classList.add("show");
    };
    if (big.complete && big.naturalWidth) requestAnimationFrame(go); else big.onload = () => requestAnimationFrame(go);
  }
  function closeReveal() {
    const rv = $("reveal"); if (!rv.classList.contains("on") || rv.classList.contains("out")) return false;
    rv.classList.add("out");
    document.body.classList.remove("revealing");
    closeT = setTimeout(() => { rv.classList.remove("on", "show", "out"); }, 230);
    const back = lastFocus && lastFocus !== document.body && lastFocus.isConnected && !lastFocus.disabled ? lastFocus : $("go");
    back.focus({ preventScroll: true });
    return true;
  }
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

  // ---- 추첨 ----
  async function draw() {
    if (busy) return;
    if (closeReveal()) return;
    audio();   // 누른 그 순간에 소리를 준비해야 아이패드·사파리에서도 남
    busy = true; syncCount(); calm();
    await refresh(true);
    const p = pool(); if (!p.length) { busy = false; syncCount(); return; }
    const picked = await nextPicked(p);
    const winner = picked || p[rand(p.length)];
    const pre = new Image(); pre.src = full(winner.id);   // 크게 보여 줄 원본을 미리 불러 둠
    const el = await riffle(winner);
    winners.push({ id: winner.id, at: new Date().toISOString() }); save(winners);
    if (picked) usePicked(winner.id);
    reveal(winner.id, winners.length, el);
    await sleep(350);
    document.body.classList.remove("drawing"); buildWall();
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
      if (!keepWall && (all.length !== before || !pile)) rebuildSoft();
    } catch (e) { $("count").textContent = "사진 목록을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요 (" + e.message + ")"; return; }
    syncCount();
  }
  async function init() { await refresh(false); renderWinners(); setInterval(() => { if (!busy && !$("reveal").classList.contains("on")) refresh(false); }, 30000); }
  $("go").onclick = draw;
  $("day").onchange = () => { buildWall(); syncCount(); };
  $("reset").onclick = () => { if (busy) return; if (!winners.length) return; if (!confirm("당첨 기록 " + winners.length + "건을 지울까요?\\n지우면 이미 당첨된 사진도 다시 뽑힐 수 있어요.")) return; winners = []; save(winners); renderWinners(); buildWall(); syncCount(); };
  const toggleFs = () => { const el = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else (el.requestFullscreen || el.webkitRequestFullscreen || (() => {})).call(el); };
  $("fs").onclick = toggleFs;
  // 새 사진이 들어오면 살짝 사라졌다 다시 채움
  function rebuildSoft() { if (!pile) { buildWall(); return; } pile.el.style.opacity = 0; setTimeout(() => { if (!busy) buildWall(); }, 360); }
  // 설정 버튼 자동 숨김
  let uiT = 0;
  function calm() { clearTimeout(uiT); if (!document.querySelector(".ctrl:focus-within")) document.body.classList.add("calm"); }
  function wake() { if (busy) return; document.body.classList.remove("calm"); clearTimeout(uiT); uiT = setTimeout(calm, 2500); }
  addEventListener("mousemove", wake); addEventListener("touchstart", wake, { passive: true });
  document.body.classList.add("calm");
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (!busy) buildWall(); }, 250); });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeReveal(); return; }
    if (e.key === "Tab") wake();
    if ((e.key === "f" || e.key === "F") && e.target.tagName !== "SELECT") { toggleFs(); return; }
    if ((e.code === "Space" || e.key === "Enter") && !/^(SELECT|BUTTON)$/.test(e.target.tagName)) { e.preventDefault(); draw(); }
  });
  // 내리는 눈 (가볍게: 작은 점 90개)
  (() => {
    const c = $("snow"), x = c.getContext("2d"); let flakes = [];
    const size = () => { c.width = innerWidth; c.height = innerHeight; flakes = Array.from({ length: 90 }, () => ({ x: Math.random() * c.width, y: Math.random() * c.height, r: .8 + Math.random() * 2.4, v: .3 + Math.random() * .9, d: Math.random() * 6.28 })); };
    if (reduced.matches) return;
    size(); addEventListener("resize", size);
    (function tick() {
      x.clearRect(0, 0, c.width, c.height); x.fillStyle = "rgba(255,255,255,.85)";
      for (const f of flakes) { f.y += f.v; f.d += .01; f.x += Math.sin(f.d) * .35; if (f.y > c.height) { f.y = -4; f.x = Math.random() * c.width; } x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.28); x.fill(); }
      requestAnimationFrame(tick);
    })();
  })();
  init();
</script>
</body></html>`);
}
