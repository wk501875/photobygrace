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

  /* ---- 가운데: 사진들이 줄지어 흘러감 (눈처럼 흰 테두리) ---- */
  .wall { position:relative; z-index:2; min-height:0; overflow:hidden; transition:opacity .35s ease; }
  .row { position:absolute; left:0; right:0; transition:opacity .45s ease, filter .45s ease; }
  .track { position:absolute; left:0; top:0; height:100%; will-change:transform; }
  .tile { position:absolute; top:0; border-radius:8px; overflow:hidden; background:#fff; border:4px solid #fff; box-shadow:0 12px 26px -12px rgba(0,0,0,.7); }
  .tile img { width:100%; height:100%; object-fit:cover; object-position:50% 0; display:block; opacity:0; transition:opacity .5s ease; border-radius:4px; }
  .tile img.ok { opacity:1; }
  .tile .badge { position:absolute; z-index:1; left:6px; top:6px; font-family:"Jua",sans-serif; font-size:13px; background:var(--red); color:#fff; border-radius:999px; padding:2px 9px; box-shadow:0 0 0 2px #fff; }
  .tile.won img { filter:grayscale(.6) brightness(.55); }
  /* 뒤에서 흐르는 사진 줄은 배경으로만 (은은하게) */
  .wall .row { opacity:.3; }
  .wall.spin .row { opacity:.16; }

  /* ---- 가운데: 추억 앨범 — 한 장씩 넘어가다 추첨 때 쫘라락 넘어가고 당첨 사진에서 멈춤 ---- */
  .book { position:absolute; z-index:4; left:50%; top:50%; transform:translate(-50%,-50%); perspective:2800px; }
  .book::before { content:""; position:absolute; left:3%; right:3%; bottom:-14px; height:30px; border-radius:50%; background:rgba(0,8,40,.55); filter:blur(14px); }
  .pg, .face { position:absolute; top:0; width:var(--pw); height:var(--ph); background:#F7EFDF; overflow:hidden; }
  .pg.l { left:0; border-radius:12px 3px 3px 12px; box-shadow:-2px 3px 0 #E9DDC4, -4px 6px 0 #DACCAF, -6px 9px 0 #C9B996; }
  .pg.r { left:var(--pw); border-radius:3px 12px 12px 3px; box-shadow:2px 3px 0 #E9DDC4, 4px 6px 0 #DACCAF, 6px 9px 0 #C9B996; transition:box-shadow .3s ease; }
  .pg img, .face img { position:absolute; left:7%; right:7%; top:5.5%; bottom:5.5%; width:86%; height:89%; object-fit:cover; object-position:50% 0; border-radius:3px;
                       box-shadow:0 2px 6px rgba(60,40,20,.28); background:#EDE3CF; }
  /* 가운데 접히는 곳의 그늘 */
  .pg.l::after, .face.back::after { content:""; position:absolute; inset:0; pointer-events:none; background:linear-gradient(90deg, rgba(120,90,50,.05) 0%, transparent 70%, rgba(80,55,25,.28) 100%); }
  .pg.r::after, .face.front::after { content:""; position:absolute; inset:0; pointer-events:none; background:linear-gradient(90deg, rgba(80,55,25,.3) 0%, transparent 30%, rgba(120,90,50,.05) 100%); }
  .leaf { position:absolute; top:0; left:var(--pw); width:var(--pw); height:var(--ph); transform-origin:0 50%; transform-style:preserve-3d; }
  .face { left:0; backface-visibility:hidden; -webkit-backface-visibility:hidden; }
  .face.front { border-radius:3px 12px 12px 3px; }
  .face.back { transform:rotateY(180deg); border-radius:12px 3px 3px 12px; }
  .book.hot .pg.r { box-shadow:0 0 0 5px var(--gold), 0 0 0 9px #fff, 0 0 60px 14px rgba(255,210,74,.75); }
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
  .reveal.show { background:rgba(3,14,60,.95); }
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

  // ---- 사진 줄: 지금까지 찍힌 사진들이 줄지어 천천히 흘러감 (줄마다 방향이 반대) ----
  const mod = (a, n) => ((a % n) + n) % n;
  let reel = { rows: [], W: 0, tw: 0, th: 0, s: 0 };
  function markTile(el) {
    const wi = winners.findIndex(w => w.id === el.dataset.id);
    el.classList.toggle("won", wi >= 0);
    const b = el.querySelector(".badge"); b.hidden = wi < 0; b.textContent = wi >= 0 ? (wi + 1) + "번 당첨" : "";
  }
  function setTilePhoto(el, p) {
    if (el.dataset.id === p.id) { markTile(el); return; }
    el.dataset.id = p.id;
    const img = el.querySelector("img"); img.classList.remove("ok"); img.onload = () => img.classList.add("ok"); img.src = thumb(p.id);
    if (img.complete && img.naturalWidth) img.classList.add("ok");
    markTile(el);
  }
  function paintIndex(R, j) { for (const t of R.tiles) if (t.j === j) setTilePhoto(t.el, R.seq[j]); }
  function renderRow(R) {
    const n = R.seq.length; R.L = n * reel.s;
    const copies = Math.ceil((reel.W + reel.s) / R.L) + 1;
    R.track.innerHTML = ""; R.tiles = [];
    for (let c = 0; c < copies; c++) for (let j = 0; j < n; j++) {
      const el = document.createElement("div"); el.className = "tile";
      el.innerHTML = '<img alt=""><span class="badge" hidden></span>';
      Object.assign(el.style, { left: (c * n + j) * reel.s + "px", width: reel.tw + "px", height: reel.th + "px" });
      setTilePhoto(el, R.seq[j]); R.track.appendChild(el); R.tiles.push({ el, j });
    }
  }
  function buildWall() {
    const list = inDay(), wall = $("wall");
    wall.innerHTML = ""; reel.rows = [];
    if (!list.length) { wall.innerHTML = '<div class="empty">아직 찍힌 사진이 없어요<small>포토부스에서 찍은 사진이 여기에 바로 올라와요</small></div>'; return; }
    const W = wall.clientWidth, H = wall.clientHeight, gap = W > 900 ? 18 : 10;
    const rows = Math.max(1, Math.min(4, Math.floor((H - 20 + gap) / (150 + gap))));
    const th = Math.min(260, (H - 20 - gap * (rows - 1)) / rows), tw = th / 1.5;
    reel = { rows: [], W, tw, th, s: tw + gap };
    const y0 = (H - (rows * th + (rows - 1) * gap)) / 2;
    const perRow = Math.ceil(W / reel.s) + 1, split = list.length >= rows * perRow * 1.3;   // 사진이 많으면 줄마다 나눠서, 적으면 줄마다 전부 (순서는 다르게)
    const mixed = shuffle(list);
    for (let r = 0; r < rows; r++) {
      const seq = split ? mixed.filter((_, i) => i % rows === r) : shuffle(list);
      const el = document.createElement("div"); el.className = "row";
      Object.assign(el.style, { top: y0 + r * (th + gap) + "px", height: th + "px" });
      const track = document.createElement("div"); track.className = "track"; el.appendChild(track); wall.appendChild(el);
      const R = { el, track, seq, tiles: [], dir: r % 2 ? -1 : 1, off: rand(seq.length) * reel.s, cur: 0, top: y0 + r * (th + gap) };
      R.cur = R.dir * idleSpeed(); renderRow(R); reel.rows.push(R);
    }
    paint(); buildBook();
  }
  const idleSpeed = () => reduced.matches ? 0 : Math.max(36, reel.W / 40);   // 평소: 화면 폭을 40초에 지나가는 속도
  function paint() { for (const R of reel.rows) R.track.style.transform = "translate3d(" + (-mod(R.off, R.L)) + "px,0,0)"; }
  let lastT = 0;
  (function frame(t) {
    const dt = Math.min(.05, lastT ? (t - lastT) / 1000 : 0); lastT = t;
    for (const R of reel.rows) { R.cur += (R.dir * idleSpeed() - R.cur) * Math.min(1, dt * 1.2); R.off += R.cur * dt; }
    if (reel.rows.length) paint();
    requestAnimationFrame(frame);
  })(0);

  // ---- 추억 앨범: 사진 한 장 = 한 쪽. 평소엔 천천히 한 장씩, 추첨 땐 쫘라락 넘어가다 마지막 오른쪽에 당첨 사진 ----
  let book = null, feedQ = [];
  function feed() {
    if (!feedQ.length) feedQ = shuffle(inDay());
    return feedQ.pop();
  }
  function setPage(el, p) {
    const img = el.querySelector("img");
    if (img.dataset.id === p.id) return;
    img.dataset.id = p.id; img.src = thumb(p.id);
  }
  function buildBook() {
    const wall = $("wall"); if (!inDay().length) { book = null; return; }
    const H = wall.clientHeight, W = wall.clientWidth;
    let ph = H - 30, pw = ph * .68;
    if (pw * 2 > W * .9) { pw = W * .45; ph = pw / .68; }
    const el = document.createElement("div"); el.className = "book";
    Object.assign(el.style, { width: pw * 2 + "px", height: ph + "px" });
    el.style.setProperty("--pw", pw + "px"); el.style.setProperty("--ph", ph + "px");
    el.innerHTML = '<div class="pg l"><img alt=""></div><div class="pg r"><img alt=""></div>';
    wall.appendChild(el);
    feedQ = [];
    book = { el, L: el.querySelector(".pg.l"), R: el.querySelector(".pg.r"), right: feed(), k: 0 };
    setPage(book.L, feed()); setPage(book.R, book.right);
  }
  // 한 장 넘기기: 지금 오른쪽 사진(앞면)이 왼쪽으로 넘어가며 뒷면(back)이 새 왼쪽, 그 밑에서 next가 새 오른쪽으로 드러남
  function turn(back, next, dur) {
    const b = book; if (!b) return Promise.resolve();
    const k = ++b.k, leaf = document.createElement("div"); leaf.className = "leaf";
    leaf.innerHTML = '<div class="face front"><img alt=""></div><div class="face back"><img alt=""></div>';
    setPage(leaf.querySelector(".front"), b.right); setPage(leaf.querySelector(".back"), back);
    b.el.appendChild(leaf);
    b.right = next; setPage(b.R, next);
    // 넘어가는 중간(90°)에 쌓이는 순서를 바꿈: 오른쪽에선 먼저 넘긴 장이 위, 왼쪽에 내려앉을 땐 나중 장이 위
    const lo = 1000 - (k % 900), hi = 2000 + (k % 900);
    const a = leaf.animate([
      { offset: 0, transform: "rotateY(0deg)", zIndex: lo },
      { offset: .5, transform: "rotateY(-90deg)", zIndex: lo },
      { offset: .5, transform: "rotateY(-90deg)", zIndex: hi },
      { offset: 1, transform: "rotateY(-180deg)", zIndex: hi },
    ], { duration: dur, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" });
    return a.finished.then(() => { setPage(b.L, back); leaf.remove(); }, () => leaf.remove());
  }
  // 평소: 4.5초마다 한 장 (추첨·공개 중이 아닐 때)
  setInterval(() => {
    if (busy || !book || reduced.matches || $("reveal").classList.contains("on")) return;
    turn(feed(), feed(), 1400);
  }, 4500);

  // 추첨: 처음엔 몇 장 넘기다 → 쫘라락 빨라졌다가 → 점점 느려지며 마지막 장 오른쪽에 당첨 사진
  async function riffle(winner) {
    if (!book) buildBook();
    const b = book; $("wall").classList.add("spin");
    const plan = [];
    if (reduced.matches) { for (let i = 0; i < 12; i++) plan.push(220 + i * 30); }
    else {
      let iv = 520; while (iv > 75) { plan.push(iv); iv *= .7; }
      for (let i = 0; i < 30; i++) plan.push(70);
      iv = 70; while (iv < 680) { iv *= 1.22; plan.push(iv); }
    }
    let last = Promise.resolve();
    for (let i = 0; i < plan.length; i++) {
      const isLast = i === plan.length - 1, dur = Math.min(1150, Math.max(420, plan[i] * 3));
      let next = isLast ? winner : feed();
      if (!isLast && next.id === winner.id) next = feed();
      last = turn(feed(), next, dur); flip(i);
      await sleep(plan[i]);
    }
    await last;
    b.el.classList.add("hot"); fanfare();
    await sleep(1100);
    return b.R;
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
  // 사진이 바뀔 때마다 짧은 "틱" (느려질수록 조금씩 높아짐)
  const tick = (step) => { tone(1500 + Math.min(step, 40) * 12, 0, .05, "triangle", .22); tone(3000, 0, .02, "sine", .05); };
  // 종이 넘기는 소리: 짧은 잡음을 걸러서 "샥"
  let noiseBuf = null;
  function flip(step) {
    const a = audio(); if (!a) return;
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * .2, a.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const src = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
    src.buffer = noiseBuf; bp.type = "bandpass"; bp.frequency.value = 1800 + Math.random() * 1600; bp.Q.value = .9;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + .16);
    src.connect(bp); bp.connect(g); g.connect(master); src.start(t); src.stop(t + .2);
  }
  // 멈추는 순간 "딩", 이어서 밝은 장조 팡파레
  function fanfare() {
    tone(1568, 0, .9, "sine", .35); tone(2349, 0, .7, "sine", .12);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => { tone(f, .45 + i * .11, .5, "triangle", .3); tone(f * 2, .45 + i * .11, .3, "sine", .06); });
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(f => { tone(f, .95, 1.6, "triangle", .16); tone(f * 2, .95, 1.1, "sine", .04); });
    for (let k = 0; k < 10; k++) tone(2000 + Math.random() * 3000, 1 + Math.random() * 1.2, .12, "sine", .05);   // 반짝이
  }
  function syncSound() { const b = $("snd"); b.textContent = soundOn ? "소리 켜짐" : "소리 꺼짐"; b.setAttribute("aria-pressed", String(soundOn)); }
  $("snd").onclick = () => { soundOn = !soundOn; try { localStorage.setItem(SND, soundOn ? "on" : "off"); } catch {} syncSound(); if (soundOn) flip(0); };
  syncSound();
  let closeT = 0, lastFocus = null;
  function reveal(id, no, fromEl) {
    const rv = $("reveal"), big = $("big");
    clearTimeout(closeT); rv.classList.remove("out", "show");
    $("msgSub").innerHTML = "<em>" + no + "번째 당첨</em> · 사진 속 주인공은 앞으로 나와 주세요";
    big.alt = no + "번째 당첨 사진";
    const from = fromEl ? fromEl.getBoundingClientRect() : null;
    big.onload = null; big.style.opacity = 0; big.src = full(id);
    lastFocus = document.activeElement;
    rv.classList.add("on"); document.body.classList.add("revealing"); rv.focus({ preventScroll: true });
    const go = () => {
      // 최종 자리(가운데)에 먼저 놓고, 벽의 타일 자리에서 시작하도록 transform을 거꾸로 걸었다가 풀어 줌 (FLIP)
      const ar = big.naturalWidth / big.naturalHeight || 2 / 3, maxH = innerHeight * .7, maxW = innerWidth * .86;
      let h = maxH, w = h * ar; if (w > maxW) { w = maxW; h = w / ar; }
      const L = (innerWidth - w) / 2, T = Math.max(14, (innerHeight * .76 - h) / 2);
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
    if (!reel.rows.length) buildWall();
    const pre = new Image(); pre.src = full(winner.id);   // 크게 보여 줄 원본을 미리 불러 둠
    const el = await riffle(winner);
    winners.push({ id: winner.id, at: new Date().toISOString() }); save(winners);
    if (picked) usePicked(winner.id);
    reveal(winner.id, winners.length, el);
    await sleep(350);
    $("wall").classList.remove("spin"); if (book) book.el.classList.remove("hot");
    document.querySelectorAll(".tile").forEach(markTile);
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
      if (!keepWall && (all.length !== before || !reel.rows.length)) rebuildSoft();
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
  function rebuildSoft() { const w = $("wall"); if (!reel.rows.length) { buildWall(); return; } w.style.opacity = 0; setTimeout(() => { if (!busy) buildWall(); w.style.opacity = 1; }, 360); }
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
