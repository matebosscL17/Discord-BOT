// A vezérlőpult oldalai. Minden beírt adat textContent-tel kerül ki, így abból nem lehet kódot futtatni.
// Téma: "Penthouse neon" – lila-türkiz köd, rács és csillagok (mint az üdvözlő kép), neon ablakos város.
const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
  + '<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">';

const STYLE = `
:root{
  --night:#0b0b14;--floor:#17171f;--pane:rgba(23,23,31,.88);--pane-strong:rgba(17,17,25,.93);--glass:#0e0e16;--rail:#2e2a48;--rail-soft:#221f36;
  --window:#a855f7;--window-glow:rgba(168,85,247,.45);--neon:#22d3ee;
  --text:#ececf3;--dim:#a1a1b5;--ok:#52c98e;--bad:#f06a78;
  --display:"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;--body:"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;
  --mono:ui-monospace,"Cascadia Mono",Menlo,Consolas,monospace;
  color-scheme:dark;
}
*{box-sizing:border-box}
html{background:var(--night)}
body{margin:0;background:transparent;color:var(--text);font:16px/1.5 var(--body);-webkit-text-size-adjust:100%}
canvas.bg{position:fixed;inset:0;z-index:-1;display:block;pointer-events:none}
button,input,select,textarea{font:inherit;color:inherit}
a{color:var(--neon)}
:focus-visible{outline:2px solid var(--window);outline-offset:2px}
h1,h2,h3{font-family:var(--display);font-weight:600;letter-spacing:.01em;line-height:1.1;margin:0}
h2{font-size:30px}h3{font-size:21px}
p{margin:0}
.dim{color:var(--dim)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}

/* Váz */
.top{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:12px;padding:10px 16px;background:rgba(11,11,20,.72);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--rail-soft)}
.top .who{flex:1;min-width:0}
.top .who b{display:block;font-family:var(--display);font-size:20px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.top .who span{font-size:13px;color:var(--dim)}
.avatar{width:36px;height:36px;border-radius:12px;background:var(--floor);flex:none;object-fit:cover;display:grid;place-items:center;font-family:var(--display);font-weight:700}
.light{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;background:var(--bad);vertical-align:1px}
.light.on{background:var(--window);box-shadow:0 0 8px var(--window-glow)}
.menu-btn{background:none;border:1px solid var(--rail);border-radius:10px;width:42px;height:42px;display:grid;place-items:center;cursor:pointer}
.menu-btn i,.menu-btn i::before,.menu-btn i::after{display:block;width:18px;height:2px;background:var(--text);border-radius:2px;position:relative}
.menu-btn i::before,.menu-btn i::after{content:"";position:absolute}.menu-btn i::before{top:-6px}.menu-btn i::after{top:6px}

.side{position:fixed;inset:0 auto 0 0;z-index:30;width:min(86vw,300px);background:var(--pane-strong);border-right:1px solid var(--rail-soft);display:flex;flex-direction:column;transform:translateX(-102%);transition:transform .22s ease}
.side.open{transform:none}
.scrim{position:fixed;inset:0;z-index:25;background:rgba(4,4,10,.6);opacity:0;pointer-events:none;transition:opacity .2s}
.scrim.open{opacity:1;pointer-events:auto}
.side .search{padding:16px 16px 8px}
.side input[type=search]{width:100%;background:var(--floor);border:1px solid var(--rail);border-radius:10px;padding:10px 12px}
.side nav{flex:1;overflow:auto;padding:4px 10px 16px}
.side .group{font-size:13px;color:var(--dim);padding:14px 8px 6px}
.side nav button{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:none;border:0;border-radius:10px;padding:9px 10px;cursor:pointer;color:var(--text)}
.side nav button:hover{background:var(--rail-soft)}
.side nav button.on{background:var(--floor);box-shadow:inset 3px 0 0 var(--window)}
.side nav button .ico{width:22px;text-align:center;flex:none}
.side nav button small{display:block;color:var(--dim);font-size:12px;line-height:1.3}
.side .foot{border-top:1px solid var(--rail-soft);padding:12px 16px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.result{display:block;width:100%;text-align:left;background:none;border:0;border-radius:10px;padding:8px 10px;cursor:pointer;color:var(--text)}
.result:hover{background:var(--rail-soft)}.result small{display:block;color:var(--dim);font-size:12px}

main{max-width:780px;margin:0 auto;padding:20px 16px 140px}
@media(min-width:960px){
  .side{transform:none;transition:none}.scrim,.menu-btn{display:none}
  .top,main,.bar,.toasts{margin-left:300px}
  main{padding:28px 32px 140px}
}
.page-head{margin:4px 0 18px}.page-head p{color:var(--dim);margin-top:6px;max-width:60ch}

/* Panelek és mezők */
.panel{background:var(--pane);border:1px solid var(--rail-soft);border-radius:16px;padding:6px 16px;margin-bottom:14px}
.panel.pad{padding:16px}
.field{position:relative;padding:14px 0;border-bottom:1px solid var(--rail-soft)}
.field:last-child{border-bottom:0}
.field.changed::before{content:"";position:absolute;left:-16px;top:12px;bottom:12px;width:3px;border-radius:0 3px 3px 0;background:var(--window)}
.field.flash{animation:flash 1.4s ease}
@keyframes flash{0%,40%{background:rgba(168,85,247,.14)}100%{background:transparent}}
.field-head{display:flex;align-items:baseline;gap:10px;margin-bottom:8px}
.field-head label,.field-head .label{flex:1;font-weight:600}
.revert{background:none;border:0;color:var(--window);font-size:13px;cursor:pointer;padding:0}
.hint{color:var(--dim);font-size:14px;margin-top:6px}
input[type=text],input[type=number],input[type=time],input[type=password],select,textarea{width:100%;background:var(--glass);border:1px solid var(--rail);border-radius:10px;padding:10px 12px;min-height:44px}
textarea{min-height:88px;resize:vertical;line-height:1.45}
select{appearance:none;background-image:linear-gradient(45deg,transparent 50%,var(--dim) 50%),linear-gradient(135deg,var(--dim) 50%,transparent 50%);background-position:calc(100% - 18px) 50%,calc(100% - 13px) 50%;background-size:5px 5px;background-repeat:no-repeat;padding-right:34px}
input:focus,select:focus,textarea:focus{border-color:var(--neon);outline:none}

.welcome-preview{display:block;width:100%;border-radius:6px;margin-top:10px}
.preview .wembed{border-left-color:#a855f7;white-space:normal}.preview .wembed::after{content:"";display:table;clear:both}
.preview .wtext{white-space:pre-wrap}.preview .wthumb{float:right;margin:0 0 8px 10px;width:52px;height:52px;border-radius:6px;background:linear-gradient(135deg,#7c3aed,#06b6d4)}
.preview .wfoot{font-size:12px;color:#949ba4;margin-top:8px}
.lan{margin-bottom:14px}.lan-block+.lan-block{margin-top:18px;padding-top:16px;border-top:1px solid rgba(255,255,255,.08)}.lan-block h4{font-size:15px;margin:0 0 6px}.lan-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px}.lan-url{font-size:17px;color:#d8b4fe;background:rgba(168,85,247,.12);padding:8px 12px;border-radius:10px;overflow-wrap:anywhere}.lan-qr{display:block;margin-top:8px;border-radius:14px;background:#fff;padding:8px;box-shadow:0 0 24px rgba(168,85,247,.35)}
.toggle{display:flex;align-items:center;gap:14px;cursor:pointer;font-weight:600}
.toggle input{appearance:none;flex:none;width:46px;height:28px;border-radius:999px;background:var(--rail);position:relative;cursor:pointer;transition:background .15s;margin:0}
.toggle input::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:var(--text);transition:transform .15s}
.toggle input:checked{background:var(--window)}.toggle input:checked::after{transform:translateX(18px);background:var(--night)}
.toggle span{flex:1}

.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--rail);border-radius:999px;padding:6px 12px;cursor:pointer;font-size:15px;user-select:none}
.chip input{position:absolute;opacity:0;pointer-events:none}
.chip.on{border-color:var(--window);background:rgba(168,85,247,.1)}
.chip:focus-within{outline:2px solid var(--window);outline-offset:2px}
.dot{width:10px;height:10px;border-radius:50%;flex:none}

.rows{display:grid;gap:10px}
.row{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;padding:12px;background:var(--glass);border-radius:12px}
.row>*:first-child{grid-column:1/-1}

/* Gombok */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;background:var(--window);color:#ffffff;border:0;border-radius:10px;padding:10px 16px;cursor:pointer;font-weight:700}
.btn.ghost{background:transparent;color:var(--text);border:1px solid var(--rail)}
.btn.danger{background:transparent;color:var(--bad);border:1px solid rgba(240,106,120,.5)}
.btn.small{min-height:36px;padding:6px 12px;font-size:14px}
.btn:disabled{opacity:.45;cursor:default}
.actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px}

.bar{position:fixed;left:0;right:0;bottom:0;z-index:15;background:var(--pane-strong);border-top:1px solid var(--rail);padding:12px 16px calc(12px + env(safe-area-inset-bottom));display:flex;gap:8px;flex-wrap:wrap;align-items:center;transform:translateY(110%);visibility:hidden;transition:transform .2s ease,visibility .2s}
.bar.show{transform:none;visibility:visible}
.bar .msg{flex:1 1 100%;font-size:14px;color:var(--dim)}.bar .btn{flex:1 1 0}
@media(min-width:640px){.bar .msg{flex:1 1 auto}.bar .btn{flex:none}.toasts{bottom:96px}}

.toasts{position:fixed;left:0;right:0;bottom:calc(150px + env(safe-area-inset-bottom));z-index:40;display:grid;justify-items:center;gap:8px;pointer-events:none;padding:0 16px}
.toast{background:var(--text);color:var(--night);font-weight:600;border-radius:12px;padding:10px 16px;box-shadow:0 8px 24px rgba(0,0,0,.35);animation:pop .2s ease}
.toast.bad{background:var(--bad);color:#fff}

.note{border-radius:12px;padding:12px 14px;margin-bottom:14px;background:rgba(168,85,247,.1);border:1px solid rgba(168,85,247,.35);font-size:15px}
.note.bad{background:rgba(240,106,120,.1);border-color:rgba(240,106,120,.45)}
.note.calm{background:rgba(34,211,238,.08);border-color:rgba(34,211,238,.3)}

/* Áttekintés */
.skyline{position:relative;margin:0 0 18px;overflow:hidden}
.skyline h1{font-size:clamp(40px,11vw,64px);font-weight:700;line-height:.95}
.skyline .status{margin-top:8px;color:var(--dim)}
.skyline svg{display:block;width:100%;height:auto;margin-top:8px}
.skyline .legend{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;text-align:center;padding:8px 0 14px;font-size:13px;color:var(--dim)}
.skyline .legend b{display:block;font-family:var(--display);font-size:24px;color:var(--text);font-weight:600}.skyline .legend span{display:block;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.win{fill:#26223d}.win.lit{fill:var(--window);filter:drop-shadow(0 0 3px var(--window-glow))}
.lit-in{animation:light .5s ease both}
@keyframes light{from{fill:#26223d;filter:none}}
.numbers{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:14px}
@media(min-width:640px){.numbers{grid-template-columns:repeat(4,1fr)}}
.number{background:var(--pane);border:1px solid var(--rail-soft);border-radius:14px;padding:12px 14px}
.number b{display:block;font-family:var(--display);font-size:34px;font-weight:600;line-height:1.1}
.number span{color:var(--dim);font-size:14px}
.duo{display:grid;gap:14px}
@media(min-width:700px){.duo{grid-template-columns:1fr 1fr}}
.duo .panel{margin:0}
.list{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:8px}
.list li{display:flex;gap:10px;align-items:baseline;font-size:15px}
.list li .dim{margin-left:auto;font-size:13px;white-space:nowrap}
.big{font-family:var(--display);font-size:30px;font-weight:600;line-height:1.1;margin-top:6px}

/* Szerkesztők */
.item{background:var(--pane);border:1px solid var(--rail-soft);border-radius:16px;padding:16px;margin-bottom:14px;display:grid;gap:10px}
.item .head{display:flex;gap:10px;align-items:center}.item .head>*:first-child{flex:1}
.days{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.days label{text-align:center;border:1px solid var(--rail);border-radius:10px;padding:8px 6px;cursor:pointer;font-size:14px;user-select:none}
.days label.on{background:var(--window);border-color:var(--window);color:#ffffff;font-weight:700}
.days label:focus-within{outline:2px solid var(--window)}
.days input{position:absolute;opacity:0;pointer-events:none}
.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.empty{text-align:center;padding:28px 16px;color:var(--dim)}

/* Discord-szerű előnézet */
.preview{background:#313338;border-radius:12px;padding:12px 14px;display:flex;gap:12px;font-size:15px;color:#dbdee1}
.preview .pfp{width:40px;height:40px;border-radius:50%;flex:none;background:#5865f2;object-fit:cover}
.preview .name{font-weight:600;color:#f2f3f5}.preview .tag{background:#5865f2;color:#fff;font-size:10px;font-weight:700;border-radius:4px;padding:1px 4px;margin-left:6px;vertical-align:2px}
.preview .embed{margin-top:6px;border-left:4px solid var(--window);background:#2b2d31;border-radius:4px;padding:10px 12px;white-space:pre-wrap;word-break:break-word;max-width:520px}
.preview .embed b.t{display:block;color:#f2f3f5;margin-bottom:4px}
.preview .mention{background:rgba(88,101,242,.3);color:#c9cdfb;border-radius:3px;padding:0 2px}
.preview code{background:#1e1f22;border-radius:4px;padding:0 4px;font-family:var(--mono);font-size:13px}
.preview .ping{margin-top:2px}
.preview-label{font-size:13px;color:var(--dim);margin:4px 0 6px}

/* Napló */
.logs{background:var(--glass);border:1px solid var(--rail-soft);border-radius:14px;padding:8px 0;font-family:var(--mono);font-size:12.5px;line-height:1.5;overflow:auto;max-height:65vh}
.logs div{padding:2px 14px;white-space:pre-wrap;word-break:break-word}
.logs .warn{color:var(--window)}.logs .error{color:var(--bad);background:rgba(240,106,120,.06)}
.logs time{color:var(--dim);margin-right:8px}
.seg{display:inline-flex;border:1px solid var(--rail);border-radius:10px;overflow:hidden}
.seg button{background:none;border:0;padding:8px 14px;cursor:pointer;color:var(--dim)}
.seg button.on{background:var(--floor);color:var(--text)}

/* Belépés */
.login{min-height:100vh;display:grid;align-content:center;justify-items:center;padding:24px 16px}
.login form{background:var(--pane);border:1px solid var(--rail-soft);border-radius:20px;padding:24px}
.login form{width:100%;max-width:340px;display:grid;gap:12px}
.login h1{font-size:46px;font-weight:700}
.login .err{color:var(--bad);font-size:15px}
.login svg{width:100%;max-width:340px;height:auto;margin-bottom:8px}

/* Grafikonok */
.chart{position:relative;margin-top:10px}
.chart svg{display:block;width:100%;height:140px;overflow:visible}
.chart .axis{display:flex;justify-content:space-between;font-size:12px;color:var(--dim);margin-top:6px}
.chart .tip{position:absolute;top:-6px;transform:translate(-50%,-100%);background:var(--text);color:var(--night);font-size:13px;font-weight:600;border-radius:8px;padding:4px 8px;white-space:nowrap;pointer-events:none}
.chart .knob{position:absolute;width:10px;height:10px;border-radius:50%;background:var(--window);box-shadow:0 0 0 2px var(--floor);transform:translate(-50%,-50%);pointer-events:none}
.bars{display:flex;align-items:flex-end;gap:2px;height:120px;border-bottom:1px solid var(--rail)}
.bars button{flex:1;min-width:0;height:100%;display:flex;align-items:flex-end;background:none;border:0;padding:0;cursor:pointer}
.bars button i{display:block;width:100%;background:var(--window);border-radius:4px 4px 0 0;min-height:2px}
.bars button.zero i{background:var(--rail)}
.bars button:hover i,.bars button:focus-visible i{background:#d8b4fe}
.trend{font-size:14px;color:var(--dim)}
/* Tagkereső */
.people{display:grid;gap:6px;margin-top:12px}
.person{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:var(--pane);border:1px solid var(--rail-soft);border-radius:12px;padding:10px 12px;cursor:pointer;color:var(--text)}
.person:hover{border-color:var(--rail)}
.person img,.person .pf{width:36px;height:36px;border-radius:50%;flex:none;background:var(--rail-soft);object-fit:cover}
.person small{display:block;color:var(--dim)}
.profile{display:flex;gap:14px;align-items:center;margin-bottom:12px}
.profile img,.profile .pf{width:64px;height:64px;border-radius:50%;background:var(--rail-soft);object-fit:cover;flex:none}
.profile h3{font-size:26px}
.badges{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}
.badge{font-size:12px;font-weight:700;border-radius:6px;padding:2px 8px;background:var(--rail-soft)}
.badge.bad{background:rgba(240,106,120,.18);color:#ffb3bb}.badge.warn{background:rgba(168,85,247,.16);color:var(--window)}
.facts{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:12px 0}
.facts div{background:var(--glass);border-radius:12px;padding:10px 12px}.facts span{display:block;font-size:13px;color:var(--dim)}
/* Bejelentés */
.swatches{display:flex;gap:10px}
.swatches label{width:36px;height:36px;border-radius:50%;cursor:pointer;border:2px solid transparent;display:grid;place-items:center}
.swatches label.on{border-color:var(--text)}
.swatches input{position:absolute;opacity:0;pointer-events:none}
.swatches label:focus-within{outline:2px solid var(--window);outline-offset:2px}
.file-btn{position:relative;overflow:hidden}.file-btn input{position:absolute;inset:0;opacity:0;cursor:pointer}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
/* ===== Modern réteg: üveghatású panelek, színátmenetes gombok és számok ===== */
:root{--glass-bg:linear-gradient(180deg,rgba(32,29,56,.66),rgba(17,16,30,.7));--edge:rgba(255,255,255,.07);--grad:linear-gradient(135deg,#a855f7,#6d28d9);--grad-text:linear-gradient(90deg,#f5f3ff,#d8b4fe 45%,#67e8f9);--radius:20px}
body{letter-spacing:-.005em}
h1,h2,h3{font-weight:800;letter-spacing:-.02em}
.page-head h2{font-size:clamp(28px,5vw,36px)}
.page-head p{font-size:15px}
.top{background:rgba(11,11,20,.55);backdrop-filter:blur(18px) saturate(140%);-webkit-backdrop-filter:blur(18px) saturate(140%);border-bottom:1px solid var(--edge)}
.top .who b{font-weight:800;letter-spacing:-.01em}
.avatar{border-radius:14px;box-shadow:0 0 0 2px rgba(168,85,247,.5),0 0 18px rgba(168,85,247,.35)}
.panel,.number,.item,.person,.login form{background:var(--glass-bg);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid var(--edge);border-radius:var(--radius);box-shadow:0 12px 32px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.05)}
.panel.pad{padding:20px}
.panel h3{font-size:18px;display:flex;align-items:center;gap:8px}
.number{position:relative;overflow:hidden;padding:16px 18px}
.number::before{content:"";position:absolute;inset:-40% auto auto -30%;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(168,85,247,.35),transparent 70%);pointer-events:none}
.number:nth-child(2)::before{background:radial-gradient(circle,rgba(34,211,238,.3),transparent 70%)}
.number:nth-child(3)::before{background:radial-gradient(circle,rgba(236,72,153,.3),transparent 70%)}
.number i{font-style:normal;display:inline-grid;place-items:center;width:34px;height:34px;border-radius:11px;background:rgba(255,255,255,.06);border:1px solid var(--edge);margin-bottom:10px;font-size:17px}
.number b{font-size:32px;font-weight:800;background:var(--grad-text);-webkit-background-clip:text;background-clip:text;color:transparent}
.big{font-weight:800;font-size:28px;letter-spacing:-.02em}
.hello{color:var(--dim);font-weight:600;font-size:15px;margin-bottom:4px}
.skyline h1{font-weight:800;letter-spacing:-.03em;background:var(--grad-text);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 22px rgba(168,85,247,.35))}
.list li{padding:9px 12px;border-radius:12px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.04)}
.side{background:rgba(13,12,24,.78);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border-right:1px solid var(--edge)}
.side input[type=search]{border-radius:14px;background:rgba(255,255,255,.05);border-color:var(--edge)}
.side nav button{border-radius:14px;padding:10px 12px;transition:background .15s}
.side nav button .ico{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:10px;background:rgba(255,255,255,.05)}
.side nav button.on{background:linear-gradient(90deg,rgba(168,85,247,.3),rgba(34,211,238,.06));box-shadow:inset 0 0 0 1px rgba(168,85,247,.4)}
.side nav button.on .ico{background:var(--grad);box-shadow:0 4px 14px rgba(168,85,247,.45)}
.btn{background:var(--grad);border-radius:14px;box-shadow:0 8px 22px rgba(124,58,237,.35),inset 0 1px 0 rgba(255,255,255,.2);transition:transform .15s,box-shadow .15s}
.btn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 12px 28px rgba(124,58,237,.45),inset 0 1px 0 rgba(255,255,255,.2)}
.btn.ghost{background:rgba(255,255,255,.04);border:1px solid var(--edge);box-shadow:none}
.btn.danger{box-shadow:none}
input[type=text],input[type=number],input[type=time],input[type=password],select,textarea{background:rgba(6,6,14,.55);border:1px solid var(--edge);border-radius:14px;transition:border-color .15s,box-shadow .15s}
input:focus,select:focus,textarea:focus{border-color:rgba(34,211,238,.7);box-shadow:0 0 0 4px rgba(34,211,238,.15)}
.toggle input{background:rgba(255,255,255,.1)}
.toggle input:checked{background:linear-gradient(90deg,#a855f7,#22d3ee);box-shadow:0 0 14px rgba(168,85,247,.45)}
.toggle input:checked::after{background:#fff}
.chip{border-color:var(--edge);background:rgba(255,255,255,.03)}
.chip.on{background:linear-gradient(90deg,rgba(168,85,247,.25),rgba(34,211,238,.1));border-color:rgba(168,85,247,.55)}
.field{border-bottom-color:rgba(255,255,255,.05)}
.field.changed::before{background:linear-gradient(180deg,#a855f7,#22d3ee)}
.bar{background:rgba(13,12,24,.82);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border-top:1px solid var(--edge)}
.toast{border-radius:14px}
.note{border-radius:16px;backdrop-filter:blur(10px)}
.bars button i{background:linear-gradient(180deg,#c084fc,#7c3aed);border-radius:6px 6px 2px 2px}
.row,.facts div{background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.05);border-radius:14px}
.days label{border-color:var(--edge);border-radius:12px}.days label.on{background:var(--grad);border-color:transparent}
.seg{border-color:var(--edge);border-radius:12px}.seg button.on{background:var(--grad);color:#fff}
::-webkit-scrollbar{width:10px;height:10px}::-webkit-scrollbar-thumb{background:rgba(168,85,247,.35);border-radius:10px;border:2px solid transparent;background-clip:padding-box}
main>*{animation:rise .35s ease both}
@keyframes rise{from{opacity:0;transform:translateY(8px)}}
@media(min-width:1200px){main{max-width:1000px}}
.skyline svg{max-width:640px}.skyline .legend{max-width:640px}
@media(min-width:960px){.skyline{display:grid;grid-template-columns:minmax(0,1fr)}.numbers{margin-top:4px}}
@media (prefers-reduced-motion:reduce){main>*,.btn,.side nav button{animation:none!important;transition:none!important}}

/* ===== Buborék (iOS üveg) stílus + animációk mindenhol ===== */
:root{--bub:rgba(255,255,255,.075);--bub-strong:rgba(255,255,255,.11);--bub-edge:rgba(255,255,255,.16);--bub-r:28px;--spring:cubic-bezier(.34,1.56,.64,1)}
.panel,.number,.item,.person,.login form,.note,.lan,.preview{position:relative;background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.045));backdrop-filter:blur(26px) saturate(170%);-webkit-backdrop-filter:blur(26px) saturate(170%);border:1px solid var(--bub-edge);border-radius:var(--bub-r);box-shadow:0 18px 40px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.22),inset 0 -1px 0 rgba(255,255,255,.04)}
.panel::after,.number::after,.item::after,.note::after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(160deg,rgba(255,255,255,.14),rgba(255,255,255,0) 38%);pointer-events:none}
.preview{background:rgba(49,51,56,.85)}
.panel,.number,.item,.person,.list li,.btn,.chip,.side nav button,.lan-url,.lan-qr{transition:transform .35s var(--spring),box-shadow .3s ease,background .3s ease,border-color .3s ease}
@media(hover:hover){.panel:hover,.number:hover,.item:hover,.person:hover{transform:translateY(-3px) scale(1.008);box-shadow:0 24px 50px rgba(0,0,0,.4),0 0 0 1px rgba(168,85,247,.25),inset 0 1px 0 rgba(255,255,255,.25)}
.list li:hover{transform:translateX(4px);background:rgba(255,255,255,.08)}.side nav button:hover{transform:translateX(3px)}.chip:hover{transform:scale(1.05)}.lan-qr:hover{transform:scale(1.04) rotate(-1deg)}}
.btn:active,.chip:active,.side nav button:active,.panel:active,.number:active,.list li:active{transform:scale(.97)}
.btn,.btn.ghost,.btn.small{border-radius:999px}
.btn.ghost{background:var(--bub);border:1px solid var(--bub-edge);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
input[type=text],input[type=number],input[type=time],input[type=password],input[type=search],select,textarea{border-radius:20px;background:rgba(255,255,255,.06);border:1px solid var(--bub-edge)}
textarea{border-radius:22px}
.list li{border-radius:18px;background:rgba(255,255,255,.05)}
.side nav button{border-radius:22px}
.side nav button.on{background:linear-gradient(90deg,rgba(168,85,247,.35),rgba(34,211,238,.1));box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 8px 22px rgba(124,58,237,.3)}
.top{border-radius:0 0 26px 26px}
.menu-btn{border-radius:16px;background:var(--bub);border-color:var(--bub-edge)}
.lan-url{border-radius:18px}
.toast{border-radius:999px;background:rgba(255,255,255,.88);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);animation:toastIn .5s var(--spring)}
@keyframes toastIn{from{opacity:0;transform:translateY(20px) scale(.9)}}
.bar{border-radius:26px 26px 0 0}
.chip,.badge,.seg,.days label{border-radius:999px}
.toggle input::after{transition:transform .35s var(--spring)}
.light.on{animation:pulse 2s ease-in-out infinite}
@keyframes pulse{50%{box-shadow:0 0 0 6px rgba(168,85,247,0)}0%,100%{box-shadow:0 0 0 0 rgba(168,85,247,.55)}}
.skyline h1{background-size:200% 100%;animation:shine 6s ease-in-out infinite}
@keyframes shine{50%{background-position:100% 0}}
.number i{animation:bob 3.5s ease-in-out infinite}.number:nth-child(2) i{animation-delay:.4s}.number:nth-child(3) i{animation-delay:.8s}.number:nth-child(4) i{animation-delay:1.2s}
@keyframes bob{50%{transform:translateY(-3px)}}
.side.open nav button{animation:slideIn .45s var(--spring) both}
.side.open nav button:nth-child(n){animation-delay:calc(var(--i,0) * 35ms)}
@keyframes slideIn{from{opacity:0;transform:translateX(-16px)}}
main.enter>*,main.enter .panel,main.enter .number,main.enter .field,main.enter .list li,main.enter .item,main.enter .lan,main.enter .person{animation:pop .6s var(--spring) both;animation-delay:calc(var(--i,0) * 45ms)}
@keyframes pop{from{opacity:0;transform:translateY(14px) scale(.96)}}
main.enter .bars button i{transform-origin:bottom;animation:grow .7s var(--spring) both;animation-delay:calc(var(--i,0) * 30ms)}
@keyframes grow{from{transform:scaleY(0)}}
main.enter .chart path{stroke-dasharray:3000;stroke-dashoffset:3000;animation:draw 1.6s ease forwards .2s}
@keyframes draw{to{stroke-dashoffset:0}}
main.enter .skyline svg rect{animation:rise2 .7s var(--spring) both}
@keyframes rise2{from{transform:translateY(30px);opacity:0}}
.field.changed{animation:wiggle .45s var(--spring)}
@keyframes wiggle{30%{transform:translateX(3px)}60%{transform:translateX(-2px)}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}

/* ===== ULTRA réteg: aurora, reflektor, forgó neon keret, dokk, dinamikus sziget, konfetti ===== */
@property --ang{syntax:"<angle>";initial-value:0deg;inherits:false}
.aurora{position:fixed;inset:-20%;z-index:-1;pointer-events:none;overflow:hidden}
.aurora i{position:absolute;width:60vmax;height:60vmax;border-radius:50%;opacity:.55;will-change:transform}
.aurora i:nth-child(1){left:-10%;top:-10%;background:radial-gradient(circle,rgba(168,85,247,.55),transparent 62%);animation:drift1 22s ease-in-out infinite alternate}
.aurora i:nth-child(2){right:-15%;top:20%;background:radial-gradient(circle,rgba(34,211,238,.42),transparent 62%);animation:drift2 26s ease-in-out infinite alternate}
.aurora i:nth-child(3){left:20%;bottom:-25%;background:radial-gradient(circle,rgba(236,72,153,.38),transparent 62%);animation:drift3 30s ease-in-out infinite alternate}
@keyframes drift1{to{transform:translate(18vw,14vh) scale(1.15)}}@keyframes drift2{to{transform:translate(-20vw,10vh) scale(.9)}}@keyframes drift3{to{transform:translate(10vw,-18vh) scale(1.2)}}
.grain{position:fixed;inset:0;z-index:100;pointer-events:none;opacity:.06;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
.progress{position:fixed;top:0;left:0;height:3px;width:100%;z-index:60;transform-origin:0 50%;transform:scaleX(var(--p,0));background:linear-gradient(90deg,#a855f7,#22d3ee,#ec4899);box-shadow:0 0 12px rgba(168,85,247,.8)}
/* reflektor: a kártyán a mutató alatt felgyúl a fény */
.panel,.number,.item{background:radial-gradient(420px circle at var(--mx,50%) var(--my,-30%),rgba(168,85,247,.16),transparent 45%),linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.045))}
/* forgó neon keret */
.panel::before,.number::before,.item::before,.btn.main-glow::before{content:"";position:absolute;inset:-1px;border-radius:inherit;padding:1.5px;background:conic-gradient(from var(--ang),#a855f7,#22d3ee,#ec4899,#a855f7);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:0;transition:opacity .4s;animation:spin 4s linear infinite;pointer-events:none}
.number::before{inset:-1px;width:auto;height:auto;background:conic-gradient(from var(--ang),#a855f7,#22d3ee,#ec4899,#a855f7)}
@keyframes spin{to{--ang:360deg}}
@media(hover:hover){.panel:hover::before,.number:hover::before,.item:hover::before{opacity:1}}
.panel:active::before,.number:active::before,.lan::before{opacity:.9}
.tilt{transform-style:preserve-3d}
/* avatar forgó gyűrű */
.avatar{position:relative;box-shadow:none;outline:2px solid transparent}
.top .avatar-wrap{position:relative;padding:2px;border-radius:16px;background:conic-gradient(from var(--ang),#a855f7,#22d3ee,#ec4899,#a855f7);animation:spin 5s linear infinite}
.top .avatar-wrap .avatar{display:grid;border-radius:14px;background:#0b0b14}
/* címek */
.page-head h2 .tx{background:linear-gradient(90deg,#fff,#e9d5ff,#67e8f9,#fff);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:shine 8s linear infinite}.page-head h2 .em{display:inline-block;animation:bob 3s ease-in-out infinite}
.page-head h2::after{content:"";display:block;height:3px;width:64px;margin-top:10px;border-radius:3px;background:linear-gradient(90deg,#a855f7,#22d3ee);box-shadow:0 0 14px rgba(168,85,247,.8);animation:grow2 .9s var(--spring) both}
@keyframes grow2{from{width:0}}
/* gomb csillanás */
.btn:not(.ghost):not(.danger){position:relative;overflow:hidden}
.btn:not(.ghost):not(.danger)::after{content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-20deg);animation:sheen 3.2s ease-in-out infinite}
@keyframes sheen{0%,60%{left:-60%}100%{left:130%}}
/* lebegő dokk telefonon */
.dock{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));z-index:18;display:flex;gap:4px;padding:6px;border-radius:999px;transform:translateX(-50%);background:rgba(20,18,36,.62);backdrop-filter:blur(24px) saturate(180%);-webkit-backdrop-filter:blur(24px) saturate(180%);border:1px solid rgba(255,255,255,.16);box-shadow:0 18px 40px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.22);transition:transform .45s var(--spring),opacity .3s}
.dock button{position:relative;display:grid;justify-items:center;gap:1px;min-width:52px;padding:7px 6px 6px;border:0;border-radius:999px;background:none;color:var(--dim);font-size:10px;font-weight:700;cursor:pointer;transition:transform .35s var(--spring),color .2s}
.dock button b{font-size:20px;line-height:1;transition:transform .45s var(--spring)}
.dock button.on{color:#fff;background:linear-gradient(135deg,rgba(168,85,247,.55),rgba(34,211,238,.3));box-shadow:0 6px 18px rgba(124,58,237,.45),inset 0 1px 0 rgba(255,255,255,.3)}
.dock button.on b{transform:translateY(-2px) scale(1.15)}
.dock button:active{transform:scale(.9)}
body:has(.bar.show) .dock{transform:translate(-50%,160%);opacity:0}
main{padding-bottom:170px}
@media(min-width:960px){.dock{display:none}}
/* dinamikus sziget értesítés */
.toasts{top:calc(10px + env(safe-area-inset-top));bottom:auto}
.toast{display:flex;align-items:center;gap:10px;background:rgba(8,8,14,.92);color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:10px 18px 10px 12px;box-shadow:0 14px 36px rgba(0,0,0,.5),0 0 0 1px rgba(168,85,247,.25);animation:island .6s var(--spring)}
.toast.bad{background:rgba(60,10,18,.94)}
.toast::before{content:"✓";display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#22c55e,#22d3ee);font-weight:900}
.toast.bad::before{content:"!";background:linear-gradient(135deg,#f43f5e,#f97316)}
@keyframes island{from{opacity:0;transform:translateY(-20px) scaleX(.4)}60%{transform:translateY(0) scaleX(1.05)}}
.confetti{position:fixed;z-index:90;pointer-events:none;width:10px;height:15px;border-radius:3px;top:0;left:0;box-shadow:0 0 8px currentColor}
@keyframes boom{to{transform:translate(var(--dx),var(--dy)) rotate(var(--r));opacity:0}}
/* mezők neon fókusz */
input:focus,select:focus,textarea:focus{border-color:transparent;box-shadow:0 0 0 2px rgba(168,85,247,.9),0 0 22px rgba(34,211,238,.35)}
.toggle input:checked{box-shadow:0 0 18px rgba(34,211,238,.6)}
.number b{font-size:36px}
@media (prefers-reduced-motion:reduce){.aurora,.grain{display:none}*,*::before,*::after{animation:none!important;transition:none!important}}

/* ===== Partnerek oldal ===== */
.pstats{grid-template-columns:repeat(3,minmax(0,1fr))!important}.pstats .number b{font-size:clamp(22px,6.5vw,34px)}.pstats .number span{font-size:12.5px}
.pview input[type=search]{width:100%;min-height:46px;padding:10px 16px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid var(--bub-edge)}
a.btn{text-decoration:none}
.ptabs{display:flex;width:100%;margin:6px 0 16px;padding:4px;background:rgba(255,255,255,.05);border:1px solid var(--bub-edge)}
.ptabs button{flex:1;white-space:nowrap;font-size:14px;padding:9px 6px;display:inline-flex;align-items:center;justify-content:center;gap:6px;border-radius:999px;font-weight:700;transition:background .3s,color .3s,transform .35s var(--spring)}
.pcount{font-style:normal;font-size:11px;min-width:20px;height:20px;display:inline-grid;place-items:center;border-radius:999px;background:rgba(255,255,255,.14)}.ptabs button.on .pcount{background:rgba(0,0,0,.25)}
.ptabs button.on{background:var(--grad);color:#fff;box-shadow:0 6px 18px rgba(124,58,237,.45)}
.pgrid{display:grid;gap:14px}
.pgrid.tiles{grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));margin-top:12px}
.pcard{position:relative;overflow:hidden;padding:18px;border-radius:26px;background:radial-gradient(420px circle at var(--mx,50%) var(--my,-30%),rgba(168,85,247,.18),transparent 45%),linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.04));backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border:1px solid var(--bub-edge);box-shadow:0 18px 40px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.22);animation:flipIn .8s var(--spring) both;animation-delay:calc(var(--i,0) * 80ms);transition:transform .4s var(--spring),box-shadow .3s,height .4s ease,margin .4s ease,padding .4s ease,opacity .3s}
@keyframes flipIn{from{opacity:0;transform:perspective(900px) rotateX(-28deg) translateY(40px) scale(.94)}}
@media(hover:hover){.pcard:hover{transform:translateY(-4px);box-shadow:0 26px 54px rgba(0,0,0,.45),0 0 0 1px rgba(168,85,247,.35),inset 0 1px 0 rgba(255,255,255,.25)}}
.pcard header{display:flex;align-items:center;gap:12px}
.pcard h3{font-size:19px;overflow-wrap:anywhere}
.pmeta{flex:1;min-width:0}
.picon{display:grid;place-items:center;width:52px;height:52px;flex:none;border-radius:18px;overflow:hidden;background:var(--grad);font-weight:800;box-shadow:0 8px 20px rgba(124,58,237,.4);transition:transform .5s var(--spring)}
.picon img{width:100%;height:100%;object-fit:cover}
.pcard:hover .picon{transform:rotate(-8deg) scale(1.08)}
.pchips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.pchips span{font-size:12.5px;font-weight:700;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.08)}
.pchips span.on{color:#86efac}
.pcard details{margin-top:10px;background:rgba(0,0,0,.18);border-radius:18px;padding:10px 14px}
.pcard summary{cursor:pointer;font-weight:700;font-size:14px;color:#d8b4fe}
.pcard details p{margin-top:6px;white-space:pre-wrap;font-size:15px}
.preject{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s var(--spring)}
.preject>*{overflow:hidden;min-height:0}
.preject.open{grid-template-rows:1fr;margin-top:10px}
.preason{min-height:70px}
.ptile{text-align:center;display:grid;justify-items:center;gap:6px}
.ptile .ring{padding:3px;border-radius:24px;background:conic-gradient(from var(--ang),#a855f7,#22d3ee,#ec4899,#a855f7);animation:spin 5s linear infinite}
.ptile .picon{width:72px;height:72px;border-radius:21px;font-size:24px}
.ptile .pchips{justify-content:center}
.pdesc{color:var(--dim);font-size:14px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.ptile .actions{justify-content:center}
.pcard.fly{animation:flyOut .55s cubic-bezier(.5,-0.3,.7,.3) forwards}
@keyframes flyOut{to{transform:translateX(120%) rotate(10deg) scale(.9);opacity:0}}
.pcard.shake{animation:shake .42s ease}
@keyframes shake{20%{transform:translateX(-10px) rotate(-1deg)}40%{transform:translateX(9px) rotate(1deg)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}}
.pcard.gone{opacity:0;padding-block:0;margin:0;border-width:0}
.pempty{display:grid;justify-items:center;gap:10px;text-align:center;padding:40px 16px;color:var(--dim)}
.pempty b{font-size:54px;animation:bob 2.6s ease-in-out infinite;filter:drop-shadow(0 10px 20px rgba(168,85,247,.5))}
.pbody{animation:pop .5s var(--spring) both}
/* ===== Extra animációk: oldalváltás, hullám érintésre ===== */
::view-transition-old(root){animation:vtOut .32s ease both}
::view-transition-new(root){animation:vtIn .55s var(--spring) both}
@keyframes vtOut{to{opacity:0;transform:scale(.97);filter:blur(6px)}}
@keyframes vtIn{from{opacity:0;transform:translateY(18px) scale(1.02)}}
.ripple{position:absolute;border-radius:50%;pointer-events:none;background:rgba(255,255,255,.45);transform:scale(0);animation:ripple .65s ease-out forwards}
@keyframes ripple{to{transform:scale(1);opacity:0}}
.btn,.dock button,.side nav button,.chip,.ptabs button{position:relative;overflow:hidden}
@media (prefers-reduced-motion:reduce){::view-transition-old(root),::view-transition-new(root){animation:none!important}.pcard{animation:none!important}}

/* ===== 2.36.0: embed, rangmenü, naptár, idővonal, témák ===== */
.preview .embed.has-thumb{padding-right:88px;position:relative;min-height:84px}
.preview .ethumb{position:absolute;right:12px;top:12px;width:64px;height:64px;border-radius:6px;object-fit:cover}
.preview .eimage{display:block;max-width:100%;max-height:300px;border-radius:6px;margin-top:10px;object-fit:cover}
.preview .eauthor{font-size:13px;font-weight:600;color:#f2f3f5;margin-bottom:4px}.preview .t.link{color:#00a8fc}
.preview .efields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:8px;white-space:normal}
.preview .efields>div{grid-column:1/-1}.preview .efields>div.inline{grid-column:auto}.preview .efields b{display:block;color:#f2f3f5;font-size:14px}
.preview .efoot{font-size:12px;color:#949ba4;margin-top:8px}
.preview .ebtns{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.preview .ebtn{background:#4e5058;color:#fff;border-radius:6px;padding:5px 14px;font-size:14px;font-weight:500}
.preview .ebtn.primary{background:#5865f2}.preview .ebtn.success{background:#248046}.preview .ebtn.danger{background:#da373c}
.emore{border-radius:22px;background:rgba(0,0,0,.18);padding:10px 14px;display:grid;gap:10px}.emore>summary{cursor:pointer;font-weight:700;color:#d8b4fe}
.emore[open]{padding-bottom:14px}.emore h4{margin:6px 0 0}
.row.erow{flex-wrap:wrap}.row.erow input{flex:1 1 140px;margin:0}
.swatches .custom{display:grid;place-items:center;position:relative;background:conic-gradient(red,yellow,lime,cyan,blue,magenta,red)!important;font-size:14px}
.swatches .custom input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}
.rmenu>summary{cursor:pointer;display:flex;align-items:center;gap:8px;list-style:none}.rmenu>summary::-webkit-details-marker{display:none}
.rmenu>summary b{flex:1;font-size:17px}.rmcount{font-size:13px;padding:4px 10px;border-radius:999px;background:rgba(168,85,247,.18)}
.rmenu[open]>summary{margin-bottom:6px}
.row.rmrow{flex-wrap:wrap}.row.rmrow .emo{width:64px;flex:none;text-align:center;font-size:18px}.row.rmrow select{flex:1 1 150px;margin:0}.row.rmrow input[type=text]:not(.emo){flex:1 1 150px;margin:0}
.cal .calhead{display:flex;align-items:center;gap:10px;margin-bottom:12px}.cal .calhead h3{flex:1;text-align:center;font-size:17px;text-transform:capitalize}
.calgrid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}
.calgrid .cw{text-align:center;font-size:12px;font-weight:700;color:var(--dim)}
.cd{aspect-ratio:1/1;display:grid;place-items:center;align-content:center;gap:2px;border-radius:14px;border:1px solid transparent;background:rgba(255,255,255,.04);cursor:pointer;padding:0;transition:transform .3s var(--spring),background .2s}
.cd.empty{background:none;cursor:default}.cd b{font-size:14px;font-weight:700}
.cd.has{background:rgba(168,85,247,.12)}.cd.today{border-color:rgba(34,211,238,.7)}
.cd.on{background:var(--grad);color:#fff;transform:scale(1.06);box-shadow:0 8px 20px rgba(124,58,237,.45)}
.cd .dots{display:flex;gap:2px;height:6px}.cd .dots i{width:6px;height:6px;border-radius:50%;background:#a855f7}.cd .dots i.once{background:#f5b947}
.cd.on .dots i{background:#fff!important}
.calday{margin-top:14px}.calday h4{text-transform:capitalize;margin-bottom:8px}
.item.past{opacity:.6}
input[type=date]{background:rgba(255,255,255,.06);border:1px solid var(--bub-edge);border-radius:20px;padding:10px 14px;width:100%;color-scheme:dark}
.tlnums{grid-template-columns:repeat(2,minmax(0,1fr))!important}@media(min-width:640px){.tlnums{grid-template-columns:repeat(4,minmax(0,1fr))!important}}
.tlnums .number b{font-size:26px}.tlnums .number span{font-size:12.5px}
.timeline li{flex-wrap:wrap}.timeline li b{white-space:nowrap}
.sticky-pv{position:relative}
.themes{display:grid;gap:6px;width:100%;margin-bottom:6px}
.th{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:999px;border:1px solid var(--bub-edge);background:rgba(255,255,255,.04);cursor:pointer;font-size:14px;font-weight:600;transition:transform .3s var(--spring),background .2s}
.th i{width:18px;height:18px;border-radius:50%;flex:none;box-shadow:0 0 10px currentColor}
.th-neon i{background:linear-gradient(135deg,#a855f7,#22d3ee);color:#a855f7}.th-red i{background:linear-gradient(135deg,#ef4444,#111);color:#ef4444}.th-light i{background:linear-gradient(135deg,#fff,#e9d5ff);color:#fff}
.th.on{background:linear-gradient(90deg,rgba(168,85,247,.3),rgba(34,211,238,.08));border-color:rgba(168,85,247,.6)}
/* Penthouse piros-fekete téma */
html[data-theme=red]{--window:#ef4444;--window-glow:rgba(239,68,68,.45);--neon:#fb923c;--grad:linear-gradient(135deg,#ef4444,#7f1d1d);--grad-text:linear-gradient(90deg,#fff1f2,#fca5a5 45%,#fb923c)}
html[data-theme=red] canvas.bg,html[data-theme=red] .aurora{filter:hue-rotate(105deg) saturate(1.15)}
html[data-theme=red] .progress{filter:hue-rotate(105deg)}
html[data-theme=red] .side nav button.on,html[data-theme=red] .th.on,html[data-theme=red] .chip.on{background:linear-gradient(90deg,rgba(239,68,68,.32),rgba(251,146,60,.08));border-color:rgba(239,68,68,.55);box-shadow:inset 0 0 0 1px rgba(239,68,68,.45)}
html[data-theme=red] .toggle input:checked{background:linear-gradient(90deg,#ef4444,#fb923c);box-shadow:0 0 14px rgba(239,68,68,.45)}
html[data-theme=red] .btn:not(.ghost):not(.danger){box-shadow:0 8px 22px rgba(185,28,28,.4),inset 0 1px 0 rgba(255,255,255,.2)}
html[data-theme=red] .avatar{box-shadow:0 0 0 2px rgba(239,68,68,.6),0 0 18px rgba(239,68,68,.4)}
html[data-theme=red] .skyline h1{filter:drop-shadow(0 0 22px rgba(239,68,68,.4))}
html[data-theme=red] .number::before{filter:hue-rotate(105deg)}
html[data-theme=red] .osteps span.now,html[data-theme=red] .cd.has{filter:hue-rotate(105deg)}
html[data-theme=red] .live-badge,html[data-theme=red] .rmcount{filter:hue-rotate(105deg)}
html[data-theme=red] .field.changed::before{background:linear-gradient(180deg,#ef4444,#fb923c)}
html[data-theme=red] .emore>summary,html[data-theme=red] .pcard summary{color:#fca5a5}
/* Fehér téma */
html[data-theme=light]{--night:#f3f1fa;--text:#1d1a2e;--dim:#615c7a;--edge:rgba(30,20,60,.12);--bub-edge:rgba(30,20,60,.14);--bub:rgba(255,255,255,.7);--grad-text:linear-gradient(90deg,#4c1d95,#7c3aed 50%,#0891b2);--neon:#0891b2;color-scheme:light}
html[data-theme=light] canvas.bg,html[data-theme=light] .grain{display:none}
html[data-theme=light] .aurora i{opacity:.28}
html[data-theme=light] .panel,html[data-theme=light] .number,html[data-theme=light] .item,html[data-theme=light] .person,html[data-theme=light] .note,html[data-theme=light] .lan,html[data-theme=light] .pcard{background:rgba(255,255,255,.72);border-color:rgba(30,20,60,.1);box-shadow:0 14px 34px rgba(60,40,120,.12),inset 0 1px 0 #fff}
html[data-theme=light] .panel::after,html[data-theme=light] .number::after,html[data-theme=light] .item::after,html[data-theme=light] .note::after{display:none}
html[data-theme=light] .top,html[data-theme=light] .side,html[data-theme=light] .bar,html[data-theme=light] .dock{background:rgba(255,255,255,.8);border-color:rgba(30,20,60,.1)}
html[data-theme=light] input[type=text],html[data-theme=light] input[type=number],html[data-theme=light] input[type=time],html[data-theme=light] input[type=date],html[data-theme=light] input[type=search],html[data-theme=light] select,html[data-theme=light] textarea{background:#fff;border-color:rgba(30,20,60,.16);color:var(--text);color-scheme:light}
html[data-theme=light] .list li,html[data-theme=light] .row,html[data-theme=light] .facts div,html[data-theme=light] .chip,html[data-theme=light] .th,html[data-theme=light] .cd,html[data-theme=light] .osteps span,html[data-theme=light] .emore,html[data-theme=light] .pcard details,html[data-theme=light] .wbar{background:rgba(60,40,120,.06);border-color:rgba(30,20,60,.08)}
html[data-theme=light] .btn.ghost,html[data-theme=light] .menu-btn{background:rgba(255,255,255,.8);border-color:rgba(30,20,60,.14);color:var(--text)}
html[data-theme=light] .number i{background:rgba(60,40,120,.06)}
html[data-theme=light] .toggle input{background:rgba(30,20,60,.18)}
html[data-theme=light] .emore>summary,html[data-theme=light] .pcard summary{color:#6d28d9}
html[data-theme=light] .skyline h1{filter:none}
html[data-theme=light] .toast{background:#1d1a2e;color:#fff}
html[data-theme=light] .preview{background:#313338}
html[data-theme=light] .cd.on{color:#fff}
html[data-theme=light] .page-head h2 .tx{background:linear-gradient(90deg,#4c1d95,#7c3aed,#0891b2,#4c1d95);background-size:300% 100%;-webkit-background-clip:text;background-clip:text}
html[data-theme=light] .lan-url{color:#5b21b6;background:rgba(124,58,237,.08)}
html[data-theme=light] .lan-block+.lan-block{border-top-color:rgba(30,20,60,.1)}
html[data-theme=red] .page-head h2 .tx{background:linear-gradient(90deg,#fff,#fecaca,#fb923c,#fff);background-size:300% 100%;-webkit-background-clip:text;background-clip:text}
html[data-theme=red] .panel,html[data-theme=red] .number,html[data-theme=red] .item,html[data-theme=red] .pcard,html[data-theme=red] .lan,html[data-theme=red] .note{background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.03)),rgba(40,8,10,.45)}

/* Szivárvány téma: folyamatosan körbefutó színek mindenhol */
html[data-theme=rainbow]{--rb:linear-gradient(90deg,#ff3b3b,#ff9f1a,#ffe14d,#3ddc84,#22d3ee,#4f7dff,#a855f7,#ff4fd8,#ff3b3b);--grad:var(--rb);--grad-text:var(--rb);--window:#ff4fd8;--neon:#22d3ee}
@property --rbh{syntax:'<angle>';inherits:true;initial-value:0deg}
html[data-theme=rainbow]{animation:rbHue 12s linear infinite}
@keyframes rbHue{to{--rbh:360deg}}
@keyframes rbFlow{to{background-position:200% 50%}}
html[data-theme=rainbow] canvas.bg,html[data-theme=rainbow] .aurora,html[data-theme=rainbow] .progress{filter:hue-rotate(var(--rbh)) saturate(1.4)}
html[data-theme=rainbow] .aurora i{opacity:.7}
html[data-theme=rainbow] .btn:not(.ghost):not(.danger),html[data-theme=rainbow] .seg button.on,html[data-theme=rainbow] .ptabs button.on,html[data-theme=rainbow] .days label.on,html[data-theme=rainbow] .cd.on,html[data-theme=rainbow] .onum,html[data-theme=rainbow] .side nav button.on .ico,html[data-theme=rainbow] .toggle input:checked,html[data-theme=rainbow] .wbar i,html[data-theme=rainbow] .battery .cell i,html[data-theme=rainbow] .live-badge{background:var(--rb)!important;background-size:200% 100%!important;animation:rbFlow 3s linear infinite!important;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.45)}
html[data-theme=rainbow] .number b,html[data-theme=rainbow] .skyline h1,html[data-theme=rainbow] .page-head h2 .tx,html[data-theme=rainbow] .vbig>b{background:var(--rb)!important;background-size:200% 100%!important;-webkit-background-clip:text!important;background-clip:text!important;color:transparent!important;animation:rbFlow 4s linear infinite!important;filter:drop-shadow(0 0 14px rgba(255,255,255,.25))}
html[data-theme=rainbow] .panel,html[data-theme=rainbow] .number,html[data-theme=rainbow] .item,html[data-theme=rainbow] .pcard,html[data-theme=rainbow] .lan,html[data-theme=rainbow] .note{border:1.5px solid transparent;background:linear-gradient(180deg,rgba(24,18,40,.82),rgba(14,12,26,.86)) padding-box,conic-gradient(from var(--rbh),#ff3b3b,#ff9f1a,#ffe14d,#3ddc84,#22d3ee,#4f7dff,#a855f7,#ff4fd8,#ff3b3b) border-box}
html[data-theme=rainbow] .panel:hover,html[data-theme=rainbow] .pcard:hover,html[data-theme=rainbow] .item:hover{box-shadow:0 0 28px hsl(calc(var(--rbh) + 0deg) 90% 60% / .45),0 20px 44px rgba(0,0,0,.45)}
html[data-theme=rainbow] .avatar,html[data-theme=rainbow] .dock,html[data-theme=rainbow] .top{box-shadow:0 0 0 2px hsl(var(--rbh) 95% 62%),0 0 26px hsl(var(--rbh) 95% 60% / .55)}
html[data-theme=rainbow] .dock button.on{background:var(--rb)!important;background-size:200% 100%!important;animation:rbFlow 3s linear infinite!important}
html[data-theme=rainbow] .side nav button.on,html[data-theme=rainbow] .chip.on,html[data-theme=rainbow] .th.on{background:linear-gradient(90deg,hsl(var(--rbh) 90% 55% / .35),hsl(calc(var(--rbh) + 120deg) 90% 55% / .15));border-color:hsl(var(--rbh) 90% 62%)}
html[data-theme=rainbow] .light.on,html[data-theme=rainbow] .status .light{background:hsl(var(--rbh) 95% 60%)!important;box-shadow:0 0 12px hsl(var(--rbh) 95% 60%)}
html[data-theme=rainbow] .field.changed::before{background:var(--rb)}
html[data-theme=rainbow] .emore>summary,html[data-theme=rainbow] .pcard summary{color:hsl(var(--rbh) 95% 75%)}
html[data-theme=rainbow] .osteps span.now{background:linear-gradient(180deg,hsl(var(--rbh) 90% 55% / .45),hsl(calc(var(--rbh) + 90deg) 90% 55% / .2));box-shadow:0 0 0 1px hsl(var(--rbh) 90% 62%),0 8px 22px hsl(var(--rbh) 90% 50% / .45)}
.th-rainbow i{background:conic-gradient(#ff3b3b,#ff9f1a,#ffe14d,#3ddc84,#22d3ee,#4f7dff,#a855f7,#ff4fd8,#ff3b3b);color:#ff4fd8;animation:rbSpin 3s linear infinite}
@keyframes rbSpin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){html[data-theme=rainbow],html[data-theme=rainbow] *,.th-rainbow i{animation:none!important}}

/* ===== 2.43.0: csapat panel, hőtérkép ===== */
.strow{display:flex;align-items:center;gap:10px}.strow>span:nth-of-type(2){flex:1;min-width:0}.strow .btn{margin-left:auto}
.stav{width:28px;height:28px;border-radius:50%;object-fit:cover}
.stdot{width:10px;height:10px;border-radius:50%;flex:none;background:#4b5563}.st-on{background:#22c55e;box-shadow:0 0 10px #22c55e}.st-idle{background:#eab308}
.chips{display:flex;gap:6px;flex-wrap:wrap}.chip{border:1px solid var(--line,#ffffff22);background:transparent;color:inherit;border-radius:999px;padding:5px 11px;font:inherit;font-size:13px;cursor:pointer}
.chip.on{background:linear-gradient(135deg,#a855f7,#6366f1);border-color:transparent;color:#fff}
.hmgrid{display:grid;grid-template-columns:30px repeat(24,1fr);gap:2px;align-items:center}
.hmctl{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 12px}.hmbest{margin-top:12px;font-weight:700;font-size:16px}
.hmh{font-size:9px;opacity:.6;text-align:left}.hmd{font-size:11px;opacity:.75}
.hmc{aspect-ratio:1;border-radius:3px;background:color-mix(in srgb,#a855f7 calc(var(--k)*100%),#ffffff0d);box-shadow:0 0 calc(var(--k)*8px) color-mix(in srgb,#e879f9 calc(var(--k)*70%),transparent)}
.hmscale{display:flex;align-items:center;gap:8px;font-size:11px;opacity:.75;margin-top:8px}.hmscale i{flex:1;max-width:140px;height:8px;border-radius:4px;background:linear-gradient(90deg,#ffffff0d,#a855f7)}

/* ===== 2.42.0: automatikus frissítés ===== */
.upline{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:8px 0 6px}.upver{font-size:26px;font-weight:800;background:var(--grad-text);-webkit-background-clip:text;background-clip:text;color:transparent}

/* ===== 2.39.0: időre szóló jelentkezés ===== */
input[type=datetime-local]{background:rgba(255,255,255,.06);border:1px solid var(--bub-edge);border-radius:20px;padding:10px 14px;width:100%;color:inherit;font:inherit;color-scheme:dark;margin:0}
html[data-theme=light] input[type=datetime-local]{background:#fff;color-scheme:light}
.row.dtrow,.item.pmitem .row,.row.erow,.row.rmrow{display:flex;align-items:center}.row.dtrow>*:first-child,.item.pmitem .row>*:first-child,.row.erow>*:first-child,.row.rmrow>*:first-child{grid-column:auto}
.row.dtrow{padding:0;background:none;border:0;flex-wrap:nowrap}.row.dtrow input{flex:1;min-width:0}.row.dtrow .btn{flex:none;width:auto}
.aw-list li{flex-wrap:wrap}
.aw{font-weight:800;font-size:13px;padding:3px 10px;border-radius:999px;white-space:nowrap}
.aw-open{background:rgba(34,197,94,.18);color:#86efac}.aw-notYet{background:rgba(245,185,71,.18);color:#fcd34d}.aw-ended,.aw-off{background:rgba(240,106,120,.18);color:#fda4af}

/* ===== 2.38.0: igazi termékek ===== */
.oship{margin-top:10px;background:rgba(0,0,0,.18);border-radius:18px;padding:10px 14px}.oship summary{cursor:pointer;font-weight:700;font-size:14px;color:#d8b4fe}
.oship p{margin-top:6px;white-space:pre-wrap;font-size:15px}
.prodimg{display:flex;gap:10px;align-items:center}.prodimg img{width:58px;height:58px;border-radius:14px;object-fit:cover;flex:none;box-shadow:0 6px 16px rgba(0,0,0,.35)}.prodimg input{margin:0}
html[data-theme=light] .oship{background:rgba(60,40,120,.06)}html[data-theme=light] .oship summary{color:#6d28d9}

/* ===== 2.37.0: közvetlen rendelés ===== */
.paidflag{margin-top:12px;padding:10px 14px;border-radius:18px;font-weight:800;background:linear-gradient(90deg,rgba(34,197,94,.25),rgba(34,211,238,.12));border:1px solid rgba(34,197,94,.55);display:grid;gap:2px;animation:paidPulse 1.8s ease-in-out infinite}
.paidflag small{font-weight:500;opacity:.85}
@keyframes paidPulse{50%{box-shadow:0 0 22px rgba(34,197,94,.45)}}
.item.pmitem{margin:0 0 10px;gap:8px}.item.pmitem .row{flex-wrap:nowrap;padding:0;background:none;border:0}.item.pmitem .row input{min-width:0}
@media (prefers-reduced-motion:reduce){.paidflag{animation:none}}

/* ===== 2.35.0: shop ===== */
.stabs button{padding:9px 4px}.stabs .tl{font-size:13px}
@media (max-width:560px){.stabs .tl{display:none}.stabs button span[aria-hidden]{font-size:18px}}
.shopstats .number b{font-size:clamp(22px,6.5vw,34px)}
.ocard header{display:flex;align-items:center;gap:12px}
.onum{flex:none;min-width:54px;height:54px;padding:0 8px;display:grid;place-items:center;border-radius:18px;font-weight:800;font-size:17px;background:var(--grad);color:#fff;box-shadow:0 8px 22px rgba(124,58,237,.45)}
.ocard.st-done .onum{background:linear-gradient(135deg,#22c55e,#14b8a6)}.ocard.st-cancelled{opacity:.6}.ocard.st-cancelled .onum{background:#555}
.ocard.st-waiting .onum{background:linear-gradient(135deg,#f59e0b,#ef4444)}
.ostars{margin-left:auto;font-size:13px;white-space:nowrap}
.osteps{display:flex;gap:6px;margin:14px 0 4px;position:relative}
.osteps span{flex:1;display:grid;justify-items:center;gap:4px;padding:8px 4px;border-radius:16px;background:rgba(255,255,255,.05);font-size:20px;opacity:.45;transition:opacity .4s,transform .4s var(--spring),background .4s}
.osteps span small{font-size:11.5px;font-weight:700;text-align:center}
.osteps span.past{opacity:.85;background:rgba(82,201,142,.14)}
.osteps span.now{opacity:1;background:linear-gradient(180deg,rgba(168,85,247,.35),rgba(34,211,238,.18));box-shadow:0 0 0 1px rgba(168,85,247,.5),0 8px 22px rgba(124,58,237,.35);animation:nowPulse 2.4s ease-in-out infinite}
.ocard.st-done .osteps span.now{background:linear-gradient(180deg,rgba(34,197,94,.35),rgba(20,184,166,.18));box-shadow:0 0 0 1px rgba(34,197,94,.5);animation:none}
.osteps.cancelled span{opacity:.3;text-decoration:line-through}
@keyframes nowPulse{50%{transform:translateY(-2px);box-shadow:0 0 0 1px rgba(168,85,247,.7),0 12px 28px rgba(124,58,237,.5)}}
.newwrap{margin-bottom:14px}.newwrap>summary{list-style:none;display:inline-flex;cursor:pointer}.newwrap>summary::-webkit-details-marker{display:none}
.newwrap[open]>summary{margin-bottom:12px}.newo{display:grid;gap:10px}
.item.prod .head{flex-wrap:wrap}.prodname{display:flex;gap:8px;flex:1;min-width:200px}.prodname .emo{width:58px;text-align:center;font-size:20px;flex:none}
.sbadge{font-size:12.5px;font-weight:800;padding:5px 10px;border-radius:999px;background:rgba(34,211,238,.14);border:1px solid rgba(34,211,238,.4);white-space:nowrap}
.sbadge.hot{background:rgba(245,158,11,.16);border-color:rgba(245,158,11,.55);animation:hot 1.8s ease-in-out infinite}
.sbadge.out{background:rgba(240,106,120,.18);border-color:rgba(240,106,120,.6);color:#ffb3bc}.sbadge.ok{background:rgba(82,201,142,.14);border-color:rgba(82,201,142,.45)}
@keyframes hot{50%{box-shadow:0 0 14px rgba(245,158,11,.55)}}
.stepper{display:flex;gap:6px;align-items:center}.stepper input{text-align:center;margin:0}
.vbig{display:flex;align-items:center;gap:16px;margin:8px 0 14px}.vbig>b{font-size:52px;line-height:1;background:linear-gradient(135deg,#fde047,#f59e0b);-webkit-background-clip:text;background-clip:text;color:transparent}
.vstars{font-size:20px;display:block}
.wishes{display:grid;gap:12px}.wish{display:grid;gap:6px;animation:flipIn .7s var(--spring) both;animation-delay:calc(var(--i,0)*60ms)}
.wtop{display:flex;align-items:center;gap:10px}.wtop b{flex:1}
.wbar{height:10px;border-radius:999px;background:rgba(255,255,255,.07);overflow:hidden}.wbar i{display:block;height:100%;border-radius:inherit;background:var(--grad);box-shadow:0 0 12px rgba(168,85,247,.6);animation:grow 1s var(--spring) both}
@keyframes grow{from{width:0!important}}
@media (prefers-reduced-motion:reduce){.osteps span.now,.sbadge.hot,.wish,.wbar i{animation:none}}

/* ===== 2.34.0: modulok, változásnapló, telefon ===== */
.modgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.item.mod{display:flex;align-items:center;gap:14px;margin:0;cursor:pointer;transition:opacity .3s,filter .3s,transform .35s var(--spring)}
.item.mod.off{opacity:.55;filter:saturate(.3)}
.mod-ico{font-size:28px;width:46px;height:46px;display:grid;place-items:center;border-radius:14px;background:rgba(168,85,247,.16);box-shadow:inset 0 0 0 1px rgba(168,85,247,.35);flex:none}
.item.mod.off .mod-ico{background:rgba(255,255,255,.06);box-shadow:none}
.mod-tx{flex:1;display:grid;gap:2px;min-width:0}.mod-tx small{color:var(--dim,#a9a3c9);font-size:13px}
.mod-tx .state{font-weight:700;color:#52c98e}.item.mod.off .state{color:#f06a78}
.item.mod .toggle{flex:none}
.live-badge{display:inline-block;margin:0 0 10px;padding:4px 12px;border-radius:999px;font-size:13px;font-weight:700;background:linear-gradient(90deg,rgba(34,211,238,.18),rgba(168,85,247,.18));border:1px solid rgba(34,211,238,.4)}
.hist-item .list li{flex-wrap:wrap}.hist-item .hl{font-weight:600}.hist-item .diff{margin-left:auto;font-size:14px}
.hist-item .diff s{opacity:.55}.hist-item.undone{opacity:.6}
.battery{display:flex;align-items:center;gap:12px;margin-top:10px;font-size:18px}
.battery .cell{position:relative;width:86px;height:34px;border-radius:9px;border:2px solid rgba(255,255,255,.55);padding:3px}
.battery .cell::after{content:"";position:absolute;right:-7px;top:10px;width:4px;height:10px;border-radius:0 3px 3px 0;background:rgba(255,255,255,.55)}
.battery .cell i{display:block;height:100%;border-radius:5px;transition:width .8s var(--spring);box-shadow:0 0 14px currentColor}
.battery.charging .cell i{animation:charge 1.6s ease-in-out infinite}
.battery.low .cell{animation:lowpulse 1.2s ease-in-out infinite}
@keyframes charge{50%{filter:brightness(1.5)}}
@keyframes lowpulse{50%{border-color:#f06a78;box-shadow:0 0 16px rgba(240,106,120,.6)}}
@media (prefers-reduced-motion:reduce){.battery .cell i,.battery.low .cell{animation:none}}

`;

// Animált háttér: csillagos ég, hold, hullócsillag és egy város, ahol lassan fel-le kapcsolnak az ablakok.
// Telefonkímélő: legfeljebb 20 képkocka/mp, háttérbe tett lapon megáll, "kevesebb mozgás" beállításnál álló kép.
const BG_SCRIPT = String.raw`
(function () {
  'use strict';
  var canvas = document.createElement('canvas');
  canvas.className = 'bg';
  canvas.setAttribute('aria-hidden', 'true');
  window.BG_CANVAS = canvas;
  document.body.prepend(canvas);
  var ctx = canvas.getContext('2d');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, DPR = 1, sky = null, far = null, near = null, stars = [], windows = [], shooting = null, nextShot = 0, last = 0, scrollShift = 0;
  var rand = function (a, b) { return a + Math.random() * (b - a); };

  function layer(color, minH, maxH, minW, maxW, withWindows) {
    var c = document.createElement('canvas');
    c.width = W * DPR; c.height = H * DPR;
    var g = c.getContext('2d');
    g.scale(DPR, DPR);
    g.fillStyle = color;
    var x = -10;
    while (x < W + 10) {
      var w = rand(minW, maxW), h = rand(minH, maxH) * H, top = H - h;
      g.fillRect(x, top, w, h + 2);
      if (Math.random() < 0.25) { g.fillRect(x + w / 2 - 1, top - 14, 2, 14); }
      if (withWindows) {
        var cols = Math.max(2, Math.floor((w - 8) / 10));
        for (var row = top + 10; row < H - 8; row += 13) {
          for (var col = 0; col < cols; col += 1) {
            var wx = x + 6 + col * ((w - 12) / cols);
            if (Math.random() < 0.55) {
              g.fillStyle = 'rgba(90,60,140,0.45)'; g.fillRect(wx, row, 5, 6); g.fillStyle = color;
              if (Math.random() < 0.09) windows.push({ x: wx, y: row, on: Math.random() < 0.5, next: performance.now() + rand(2000, 20000), warm: Math.random() < 0.8 });
            }
          }
        }
      }
      x += w + rand(2, 10);
    }
    return c;
  }

  function resize() {
    W = window.innerWidth; H = window.innerHeight; DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = W * DPR; canvas.height = H * DPR;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    sky = document.createElement('canvas'); sky.width = W * DPR; sky.height = H * DPR;
    var g = sky.getContext('2d'); g.scale(DPR, DPR);
    g.fillStyle = '#0b0b14'; g.fillRect(0, 0, W, H);
    // Rács, ami lefelé erősödik (mint az üdvözlő képen)
    for (var gx = 0; gx <= W; gx += 40) {
      var gl = g.createLinearGradient(0, 0, 0, H);
      gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(255,255,255,0.05)');
      g.fillStyle = gl; g.fillRect(gx, 0, 1, H);
    }
    for (var gy = 0; gy <= H; gy += 40) { g.fillStyle = 'rgba(255,255,255,' + (0.05 * gy / H) + ')'; g.fillRect(0, gy, W, 1); }
    var count = Math.min(240, Math.round(W * H / 4500));
    stars = [];
    for (var i = 0; i < count; i += 1) stars.push({ x: rand(0, W), y: rand(0, H * 0.78), r: Math.random() < 0.12 ? rand(1.1, 1.7) : rand(0.4, 1), phase: rand(0, Math.PI * 2), speed: rand(0.0006, 0.0022), base: rand(0.35, 0.85) });
    windows = [];
    far = layer('#15121f', 0.10, 0.22, 26, 70, false);
    near = layer('#09080f', 0.06, 0.16, 34, 90, true);
    draw(performance.now());
  }

  function draw(now) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.drawImage(sky, 0, 0, W, H);
    // Lassan úszó fényfátyol (sarki fény jelleggel) és a város fénye a látóhatáron.
    var t = now * 0.00004, R = Math.max(W, H);
    var nebulae = [
      [0.2 + 0.08 * Math.sin(t), 0.3 + 0.05 * Math.cos(t * 1.3), 0.6, '124,58,237', 0.55],
      [0.85 + 0.06 * Math.cos(t * 0.9), 0.65 + 0.06 * Math.sin(t * 1.1), 0.55, '6,182,212', 0.42],
      [0.6 + 0.1 * Math.sin(t * 0.7), 0.1 + 0.04 * Math.cos(t), 0.4, '219,39,119', 0.32],
    ];
    for (var n = 0; n < nebulae.length; n += 1) {
      var nb = nebulae[n], nx = W * nb[0], ny = H * nb[1];
      var neb = ctx.createRadialGradient(nx, ny, 0, nx, ny, R * nb[2]);
      neb.addColorStop(0, 'rgba(' + nb[3] + ',' + nb[4] + ')'); neb.addColorStop(1, 'rgba(' + nb[3] + ',0)');
      ctx.fillStyle = neb; ctx.fillRect(0, 0, W, H);
    }
    var haze = ctx.createLinearGradient(0, H * 0.6, 0, H);
    haze.addColorStop(0, 'rgba(34,211,238,0)'); haze.addColorStop(1, 'rgba(168,85,247,' + (0.12 + 0.03 * Math.sin(now * 0.0005)) + ')');
    ctx.fillStyle = haze; ctx.fillRect(0, H * 0.6, W, H * 0.4);
    // Csillagok
    for (var i = 0; i < stars.length; i += 1) {
      var st = stars[i];
      ctx.globalAlpha = still ? st.base : Math.max(0.1, st.base + Math.sin(st.phase + now * st.speed) * 0.35);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(st.x, st.y, st.r, st.r);
    }
    ctx.globalAlpha = 1;
    // Hullócsillag
    if (!still) {
      if (!shooting && now > nextShot) {
        shooting = { x: rand(W * 0.1, W * 0.8), y: rand(10, H * 0.3), vx: rand(0.5, 0.8), vy: rand(0.18, 0.3), start: now, life: 0 };
        nextShot = now + rand(6000, 14000);
      }
      if (shooting) {
        shooting.life = now - shooting.start;
        var sx = shooting.x + shooting.vx * shooting.life, sy = shooting.y + shooting.vy * shooting.life;
        var tail = ctx.createLinearGradient(sx, sy, sx - shooting.vx * 140, sy - shooting.vy * 140);
        var fade = Math.max(0, 1 - shooting.life / 900);
        tail.addColorStop(0, 'rgba(200,245,255,' + fade + ')'); tail.addColorStop(1, 'rgba(200,245,255,0)');
        ctx.strokeStyle = tail; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - shooting.vx * 140, sy - shooting.vy * 140); ctx.stroke();
        if (shooting.life > 900) shooting = null;
      }
    }
    // Város: a távoli sor lassabban, a közeli gyorsabban süllyed görgetéskor.
    ctx.drawImage(far, 0, scrollShift * 0.5, W, H);
    ctx.drawImage(near, 0, scrollShift, W, H);
    for (var j = 0; j < windows.length; j += 1) {
      var win = windows[j];
      if (!still && now > win.next) { win.on = !win.on; win.next = now + rand(4000, 30000); }
      if (!win.on) continue;
      ctx.fillStyle = win.warm ? '#c084fc' : '#67e8f9';
      ctx.fillRect(win.x, win.y + scrollShift, 5, 6);
    }
  }

  function loop(now) {
    if (!document.hidden && now - last > 50) { last = now; draw(now); }
    window.requestAnimationFrame(loop);
  }

  window.addEventListener('resize', function () { clearTimeout(resize.timer); resize.timer = setTimeout(resize, 150); });
  window.addEventListener('scroll', function () { scrollShift = Math.min(70, window.scrollY * 0.06); if (still) draw(performance.now()); }, { passive: true });
  resize();
  if (!still) window.requestAnimationFrame(loop);
})();
`;

function loginPage(error) {
  const message = error === 'wrong' ? 'Hibás jelszó. Próbáld újra. / Wrong password.'
    : error === 'wait' ? 'Túl sok próbálkozás. Várj 5 percet. / Too many attempts, wait 5 minutes.' : '';
  return `<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0b0b14"><title>Vezérlőpult</title><link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-192.png">${FONTS}<style>${STYLE}</style></head><body>
<div class="login"><form method="post" action="/login">
<h1>Vezérlőpult</h1><p class="dim">Lépj be a .env fájlban megadott DASHBOARD_PASSWORD jelszóval.</p>
<label class="sr" for="pw">Jelszó</label><input id="pw" type="password" name="password" placeholder="Jelszó / Password" autocomplete="current-password" required autofocus>
<button class="btn" type="submit">Belépés / Log in</button>${message ? `<p class="err" role="alert">${message}</p>` : ''}</form></div><script>${BG_SCRIPT}</script></body></html>`;
}

const SCRIPT = String.raw`
'use strict';
let LANG = (navigator.language || '').toLowerCase().startsWith('hu') ? 0 : 1;
let THEME = 'neon';
try { const th = localStorage.getItem('theme'); if (['neon', 'red', 'light', 'rainbow'].includes(th)) THEME = th; } catch (e) { /* nincs tárhely */ }
document.documentElement.dataset.theme = THEME;
try { const saved = localStorage.getItem('lang'); if (saved === 'hu') LANG = 0; if (saved === 'en') LANG = 1; } catch (e) { /* nincs tárhely */ }

const T = {
  welcomeWhere: ['Ide küldi:', 'Sends to:'], welcomeNoChannel: ['⚠️ Nincs kiválasztva üdvözlő csatorna, így a bot nem küld üdvözlést (kivéve, ha a .env-ben meg van adva).', '⚠️ No welcome channel selected, so the bot sends no welcome (unless set in .env).'],
  welcomeWhole: ['Így fog kinézni az üdvözlés (minta: Bence)', 'This is how the welcome will look (sample: Bence)'],
  welcomePreviewMissing: ['A kép előnézetéhez futtasd az „npm install” parancsot.', 'Run "npm install" to see the image preview.'],
  overview: ['Áttekintés', 'Overview'], overviewSub: ['Élőben a szerverről', 'Live from the server'],
  settings: ['Beállítások', 'Settings'], tools: ['Eszközök', 'Tools'],
  commands: ['Egyedi parancsok', 'Custom commands'], commandsSub: ['/info válaszok', '/info replies'],
  schedules: ['Időzített üzenetek', 'Scheduled messages'], schedulesSub: ['Bejelentések menetrend szerint', 'Announcements on a schedule'],
  logs: ['Napló', 'Log'], logsSub: ['Mit csinált a bot', 'What the bot did'],
  announce: ['Bejelentés', 'Announcement'], announceSub: ['Üzenet a bot nevében', 'A message from the bot'],
  annIntro: ['A bot a kiválasztott csatornába küldi az üzenetet. A **félkövér** és a *dőlt* jelölés is működik.', 'The bot posts the message to the selected channel. **Bold** and *italic* both work.'],
  annChannel: ['Csatorna', 'Channel'], annTitle: ['Cím (nem kötelező)', 'Title (optional)'], annText: ['Üzenet', 'Message'], annColor: ['Szín', 'Color'],
  annSend: ['Bejelentés küldése', 'Send announcement'], annSent: ['Bejelentés elküldve', 'Announcement sent'], annMissing: ['Válassz csatornát, és írj üzenetet.', 'Pick a channel and write a message.'],
  members2: ['Tagok', 'Members'], membersSub: ['Keresés és adatlap', 'Search and profile'],
  memIntro: ['Írd be egy tag nevét vagy azonosítóját.', 'Type a member name or ID.'], memSearch: ['Név vagy azonosító', 'Name or ID'],
  memNone: ['Nincs találat. Próbáld a név elejével.', 'No match. Try the start of the name.'], memBack: ['Vissza a kereséshez', 'Back to search'],
  joined: ['Csatlakozott', 'Joined'], account: ['Fiók kora', 'Account age'], invitedBy: ['Meghívta', 'Invited by'], invitedCount: ['Meghívott', 'Invited'],
  warnings: ['Aktív figyelmeztetés', 'Active warnings'], notInServer: ['Nincs a szerveren', 'Not in the server'], timeout: ['Némítva', 'Timed out'], ago: ['{t} óta', '{t} ago'],
  roles: ['Rangok', 'Roles'], noRoles: ['Nincs rangja.', 'No roles.'], history2: ['Moderációs előzmények', 'Moderation history'], clean: ['Tiszta lap, még nem volt moderálva.', 'Clean record, never moderated.'], unknown: ['ismeretlen', 'unknown'],
  backup: ['Biztonsági mentés', 'Backup'], backupSub: ['Letöltés és visszaállítás', 'Download and restore'],
  backupIntro: ['A mentés a vezérlőpulton módosított beállításokat, az egyedi parancsokat és az időzített üzeneteket tartalmazza. Tokent és jelszót nem.', 'The backup holds the settings changed on the dashboard, the custom commands and the scheduled messages. No token or password.'],
  download: ['Mentés letöltése', 'Download backup'], restoreFile: ['Visszaállítás fájlból', 'Restore from file'],
  restored: ['Visszaállítva: {s} beállítás, {c} parancs, {m} időzített üzenet. A beállítások újraindítás után élnek.', 'Restored: {s} settings, {c} commands, {m} scheduled messages. Settings apply after a restart.'],
  badFile: ['Ez nem a vezérlőpult mentésfájlja.', 'This is not a dashboard backup file.'],
  install: ['Tedd a kezdőképernyőre: a böngésző menüjében válaszd a „Hozzáadás a kezdőképernyőhöz” pontot, és alkalmazásként nyílik meg.', 'Add it to your home screen: in the browser menu pick "Add to Home screen" and it opens like an app.'],
  memberChart: ['Taglétszám', 'Members'], memberChartEmpty: ['A bot naponta feljegyzi a taglétszámot. Pár nap múlva itt látod, hogyan nő a szerver.', 'The bot notes the member count every day. In a few days you will see the server grow here.'],
  change30: ['{d} az elmúlt {n} napban', '{d} in the last {n} days'], ticketChart: ['Új ticketek naponta', 'New tickets per day'], ticketsOn: ['{d}: {n} ticket', '{d}: {n} tickets'],
  search: ['Keresés a beállítások között', 'Search settings'], noResults: ['Nincs ilyen beállítás.', 'No setting matches.'],
  logout: ['Kijelentkezés', 'Log out'], restart: ['Bot újraindítása', 'Restart bot'], lang: ['English', 'Magyar'],
  botOn: ['A bot fut', 'The bot is running'], botOff: ['A bot most nem fut', 'The bot is not running'],
  statusLine: ['{ping} ms válaszidő, {uptime} óta fut, {mem} MB memória', '{ping} ms latency, up for {uptime}, {mem} MB memory'],
  members: ['tag', 'members'], online: ['online', 'online'], boosts: ['boost', 'boosts'], version: ['verzió', 'version'],
  nobodyPlays: ['Most senki sem játszik a szerver játékaival.', 'Nobody is playing the server games right now.'],
  playingNow: ['{n} tag játszik most.', '{n} members are playing right now.'],
  presenceOff: ['Az ablakok akkor gyulladnak fel, ha valaki játszik. Ehhez kapcsold be a Most játszik panelt (és a PRESENCE INTENT-et a fejlesztői oldalon).', 'The windows light up when someone plays. Turn on the now playing panel (and PRESENCE INTENT in the developer portal) for this.'],
  openNowPlaying: ['Most játszik beállítása', 'Set up now playing'],
  tickets: ['Ticketek az elmúlt 7 napban', 'Tickets in the last 7 days'], opened: ['nyitva', 'opened'], closed: ['lezárva', 'closed'],
  avgClose: ['Átlagosan {t} alatt zárult le egy ticket.', 'A ticket was closed in {t} on average.'], noTickets: ['Ezen a héten nem nyílt ticket.', 'No tickets were opened this week.'],
  mod: ['Moderáció', 'Moderation'], modWeek: ['{n} eset az elmúlt 7 napban', '{n} cases in the last 7 days'], noCases: ['Még nincs moderációs eset.', 'No moderation cases yet.'],
  bump: ['Bump', 'Bump'], bumpNow: ['Most lehet bumpolni', 'You can bump now'], bumpIn: ['Következő bump {t} múlva', 'Next bump in {t}'],
  bumpTotal: ['Összesen {n} bump', '{n} bumps in total'], bumpLast: ['legutóbb: {name}', 'last: {name}'],
  partnersNav: ['Partnerek', 'Partners'], partnersSub: ['Kérelmek, partnerek, panel', 'Requests, partners, panel'],
  pTabReq: ['Kérelmek', 'Requests'], pTabList: ['Partnerek', 'Partners'], pTabSet: ['Beállítások', 'Settings'],
  pStatPartners: ['partner', 'partners'], pStatPending: ['vár elbírálásra', 'waiting'], pStatReach: ['tag összesen a partnereknél', 'members across partners'],
  pNoReq: ['Nincs elbírálásra váró kérelem. Ha valaki kitölti a partner panelt, itt jelenik meg.', 'No requests waiting. When someone fills in the partner panel, it shows up here.'],
  pNoPartners: ['Még nincs partneretek. Fogadj el egy kérelmet, és itt lesz.', 'No partners yet. Accept a request and it shows up here.'],
  pMembers: ['tag', 'members'], pOnline: ['online', 'online'], pBy: ['Kérte:', 'Requested by:'], pRep: ['Képviselő:', 'Representative:'], pSince: ['Partner óta:', 'Partner since:'],
  pAbout: ['Bemutatkozás', 'About'], pWhy: ['Miért szeretne partner lenni', 'Why they want to partner'],
  pAccept: ['Elfogadás', 'Accept'], pReject: ['Elutasítás', 'Reject'], pRejectSure: ['Elutasítás küldése', 'Send rejection'], pReason: ['Indok (a kérelmező megkapja, nem kötelező)', 'Reason (sent to the requester, optional)'],
  pRemove: ['Eltávolítás', 'Remove'], pRemoveSure: ['Biztos? Nyomd meg újra', 'Sure? Press again'], pJoin: ['Csatlakozás', 'Join'],
  pAccepted: ['Elfogadva! A partnerkártya kikerült.', 'Accepted! The partner card was posted.'], pRejected: ['Elutasítva, a kérelmező értesítve.', 'Rejected, the requester was notified.'], pRemoved: ['Partner eltávolítva.', 'Partner removed.'],
  pNotSet: ['Előbb állítsd be a Partnerek csatornát (Beállítások fül).', 'Set the Partners channel first (Settings tab).'],
  pPanelTitle: ['Partner panel kirakása', 'Post the partner panel'], pPanelHint: ['Válaszd ki a csatornát, és a bot kirakja a kétnyelvű partnerkérelem panelt.', 'Pick a channel and the bot posts the bilingual partner request panel.'], pPanelBtn: ['Panel kirakása', 'Post panel'], pPanelDone: ['A panel kikerült!', 'Panel posted!'],
  pSearch: ['Keresés a partnerek között', 'Search partners'],
  lanTitle: ['📱 Megnyitás másik eszközön', '📱 Open on another device'],
  tsTitle: ['🔒 Tailscale – állandó link', '🔒 Tailscale – fixed link'],
  tsHint: ['Ez a link soha nem változik. Bárhonnan megnyílik azokon az eszközökön, amiken be van kapcsolva a Tailscale app ugyanazzal a fiókkal.', 'This link never changes. It opens from anywhere on devices that have the Tailscale app on with the same account.'],
  tsNoIp: ['Ha a név nem nyílik meg, kapcsold be a MagicDNS-t a Tailscale admin oldalon, vagy használd a Tailscale appban látható 100.x.x.x címet.', 'If the name does not open, turn on MagicDNS in the Tailscale admin page, or use the 100.x.x.x address shown in the Tailscale app.'],
  tsSetup: ['Még nincs beállítva. 1) Telepítsd a Tailscale appot a bot telefonjára és a másik eszközre, ugyanazzal a fiókkal. 2) A Tailscale admin oldalon nevezd át a bot telefonját (pl. penthouse). 3) Írd be ezt a nevet lent a „Tailscale név” mezőbe, ments, és indítsd újra a botot.', 'Not set up yet. 1) Install the Tailscale app on the bot phone and the other device, same account. 2) Rename the bot phone in the Tailscale admin page (e.g. penthouse). 3) Type that name in the "Tailscale name" field below, save and restart the bot.'],
  remoteTitle: ['🌍 Bárhonnan, interneten', '🌍 From anywhere, over the internet'], lanSub: ['📶 Ugyanazon a Wi-Fi-n', '📶 On the same Wi-Fi'],
  remoteHint: ['Ez a cím bármilyen netről működik (mobilnet, másik Wi-Fi). A cím a bot újraindításakor megváltozik, az újat a bot privátban elküldi a szerver tulajdonosának.', 'This address works from any network (mobile data, another Wi-Fi). It changes when the bot restarts; the bot DMs the new one to the server owner.'],
  remoteMissing: ['Ehhez egy ingyenes program kell. Írd be a Termuxba, majd indítsd újra a botot:', 'This needs a free program. Type this in Termux, then restart the bot:'],
  remoteWeak: ['Az internetes eléréshez legalább {n} karakteres jelszó kell. Írd át a .env fájlban a DASHBOARD_PASSWORD sort, majd indítsd újra a botot.', 'Internet access needs a password of at least {n} characters. Change DASHBOARD_PASSWORD in .env, then restart the bot.'],
  remoteOff: ['Kikapcsolva. Bekapcsolás: Általános → „Vezérlőpult bárhonnan”, ments, és indítsd újra a botot.', 'Off. Turn on: General → "Dashboard from anywhere", save and restart the bot.'],
  remoteStarting: ['Az alagút épp indul, pár másodperc múlva frissítsd az oldalt.', 'The tunnel is starting, refresh the page in a few seconds.'],
  lanHint: ['Nyisd meg ezt a címet egy gépen vagy telefonon, ami ugyanarra a Wi-Fi-re csatlakozik, mint a bot telefonja. Ugyanez a jelszó kell.', 'Open this address on a computer or phone on the same Wi-Fi as the bot phone. Use the same password.'],
  lanQr: ['Vagy olvasd be a QR kódot a másik telefon kamerájával.', 'Or scan the QR code with the other phone camera.'],
  lanQrMissing: ['A QR kódhoz futtasd a Termuxban: npm install, majd indítsd újra a botot.', 'For the QR code run npm install in Termux, then restart the bot.'],
  lanNoIp: ['Nem találom a telefon címét. A telefon Wi-Fi beállításaiban, a hálózat adatainál nézd meg az IP-címet, és írd be így: http://IP-cím:{port}', 'I cannot find the phone address. Check the IP in the phone Wi-Fi settings (network details), and open: http://IP:{port}'],
  lanOff: ['Most csak ezen a telefonon nyitható meg. Kapcsold be lent: „Más eszközről is elérhető”, ments, és indítsd újra a botot.', 'Right now it only opens on this phone. Turn on "Reachable from other devices", save and restart the bot.'],
  lanOffOverview: ['Más eszközről most nem nyitható meg. Bekapcsolás: Általános oldal.', 'Not reachable from other devices right now. Turn it on: General page.'],
  lanEnv: ['A .env fájl DASHBOARD_HOST sora felülírja ezt a kapcsolót.', 'The DASHBOARD_HOST line in .env overrides this switch.'],
  copy: ['Másolás', 'Copy'], copied: ['Másolva ✓', 'Copied ✓'],
  floorsTitle: ['🏙️ Emeletek', '🏙️ Floors'], floorsEmpty: ['Még senki nem lépett szintet.', 'Nobody has levelled up yet.'], floorsLine: ['{n} tag lakik az emeleteken · 🎙️ {v} ember van most VC-ben', '{n} members live on the floors · 🎙️ {v} people in voice now'],
  floorsOff: ['A szintrendszer ki van kapcsolva.', 'The level system is off.'],
  appsTitle: ['📋 Jelentkezések', '📋 Applications'], appsPending: ['{n} lap vár elbírálásra', '{n} forms waiting for review'], appsNone: ['Nincs elbírálásra váró lap.', 'No forms waiting.'], appsTgf: ['🎤 TGF folyamatban:', '🎤 TGF in progress:'],
  posNames: [{ moderator: 'Moderátor', admin: 'Admin' }, { moderator: 'Moderator', admin: 'Admin' }],
  bdTitle: ['🎂 Születésnapok', '🎂 Birthdays'], bdEmpty: ['Még senki nem adta meg (/szulinap beallit).', 'Nobody has set one yet (/birthday set).'], bdToday: ['ma! 🎉', 'today! 🎉'], bdIn: ['{n} nap múlva', 'in {n} days'],
  staffTitle: ['🛡️ Csapat · 7 nap', '🛡️ Team · 7 days'], staffNone: ['Még nincs csapat-aktivitás.', 'No team activity yet.'], staffInactive: ['💤 {n} inaktív csapattag a {t}-ból', '💤 {n} of {t} team members inactive'],
  afkNow: ['💤 AFK most: {names}', '💤 AFK now: {names}'],
  invites: ['Legtöbb meghívás', 'Top inviters'], noInvites: ['Még senki nem hívott meg senkit.', 'Nobody has invited anyone yet.'],
  lockdown: ['A szerver zárolva van: a csatornákban csak a megbízhatók írhatnak. Feloldás Discordon: /security.', 'The server is locked down: only trusted members can write. Unlock in Discord with /security.'],
  rescue: ['A bot most nem tudott belépni a Discordba, mert egy intent nincs bekapcsolva a fejlesztői oldal Bot fülén (például PRESENCE INTENT a Most játszik panelhez). Kapcsold be ott, vagy kapcsold ki itt a funkciót, aztán mentsd újraindítással.', 'The bot could not log in to Discord because an intent is off in the developer portal Bot tab (for example PRESENCE INTENT for the now playing panel). Turn it on there, or turn the feature off here, then save and restart.'],
  none: ['Nincs beállítva', 'Not set'], add: ['Hozzáadás', 'Add'], remove: ['Törlés', 'Remove'], revert: ['Visszaállítás', 'Undo'],
  changes: ['{n} mentetlen módosítás', '{n} unsaved changes'], pending: ['Elmentve. A következő újraindításkor lép életbe.', 'Saved. Takes effect after the next restart.'],
  save: ['Mentés', 'Save'], saveRestart: ['Mentés és újraindítás', 'Save and restart'], saved: ['Elmentve', 'Saved'],
  restarting: ['A bot újraindul. Pár másodperc, és az oldal magától frissül.', 'The bot is restarting. The page reloads by itself in a few seconds.'],
  noPm2: ['A bot nem PM2-vel fut, ezért leállás után nem indul el magától. Indítsd el a Termuxban: npm run pm2', 'The bot is not running under PM2, so it will not start again by itself. Start it in Termux: npm run pm2'],
  invalid: ['Ezeket nem sikerült menteni: ', 'These could not be saved: '], error: ['Nem sikerült. Nézd meg, fut-e a bot, és próbáld újra.', 'That did not work. Check that the bot is running and try again.'],
  listHint: ['Soronként egy.', 'One per line.'],
  levelHint: ['Válaszd ki a rangot, és add meg, hányadik szinten jár (pl. 10 = 10. emelet).', 'Pick the role and the level that gives it (e.g. 10 = floor 10).'], levelCount: ['Szint', 'Level'],
  rewardHint: ['Válaszd ki a rangot, és add meg, hány meghívás kell hozzá.', 'Pick the role and how many invites it needs.'], rewardCount: ['Meghívás', 'Invites'],
  counterHint: ['Hozd létre a csatornát Discordon (hangcsatorna ajánlott), a bot csak átnevezi. Helyettesítők: {members} {humans} {bots} {online} {boosts} {playing}', 'Create the channel in Discord (a voice channel works best), the bot only renames it. Placeholders: {members} {humans} {bots} {online} {boosts} {playing}'],
  counterTpl: ['Név, pl. 👥 Tagok: {members}', 'Name, e.g. 👥 Members: {members}'],
  cmdIntro: ['A tagok így használják: /info és a név. Mentés után azonnal működik, újraindítás nélkül.', 'Members use it as /info plus the name. Works right after saving, no restart needed.'],
  cmdName: ['Név', 'Name'], cmdNameHint: ['kisbetű, szóköz nélkül, pl. ip', 'lowercase, no spaces, e.g. ip'], cmdTitle: ['Cím (nem kötelező)', 'Title (optional)'],
  cmdText: ['Válasz', 'Reply'], cmdPrivate: ['Csak a kérdező lássa', 'Only the asker sees it'], cmdEmpty: ['Még nincs egyedi parancs. Az első legyen mondjuk az ip!', 'No custom commands yet. Start with ip, for example!'],
  newCommand: ['Új parancs', 'New command'], saveCommands: ['Parancsok mentése', 'Save commands'],
  schIntro: ['Budapesti idő szerint, a kiválasztott napokon. Mentés után azonnal működik.', 'In Budapest time, on the selected days. Works right after saving.'],
  schChannel: ['Csatorna', 'Channel'], schTime: ['Időpont', 'Time'], schTitle: ['Cím (nem kötelező)', 'Title (optional)'], schText: ['Üzenet', 'Message'],
  schPing: ['Ping rang', 'Ping role'], schOn: ['Bekapcsolva', 'On'], schEmpty: ['Még nincs időzített üzenet. Például: péntek 20:00, közös játék.', 'No scheduled messages yet. For example: Friday 20:00, game night.'],
  newSchedule: ['Új üzenet', 'New message'], saveSchedules: ['Üzenetek mentése', 'Save messages'],
  sendNow: ['Küldés most', 'Send now'], sendSure: ['Biztos? Küldés', 'Sure? Send'], sent: ['Elküldve', 'Sent'], sendFail: ['Nem sikerült elküldeni. Jó a csatorna, és látja a bot?', 'Could not send. Is the channel right and can the bot see it?'],
  days: [['V', 'H', 'K', 'Sze', 'Cs', 'P', 'Szo'], ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']],
  preview: ['Így fog kinézni', 'How it will look'], you: ['Te', 'You'],
  logsIntro: ['A bot utolsó 300 naplósora. Magától frissül, amíg nyitva van.', 'The last 300 log lines. Refreshes by itself while open.'],
  all: ['Mind', 'All'], errors: ['Hibák', 'Errors'], noLogs: ['Még nincs naplósor.', 'No log lines yet.'], noErrors: ['Nincs hiba. 👌', 'No errors. 👌'],
  min: ['perc', 'min'], hour: ['óra', 'h'], day: ['nap', 'd'],
  // --- 2.34.0: automod, értesítések, modulok, változásnapló, telefon ---
  modulesNav: ['Modulok', 'Modules'], modulesSub: ['Funkciók be és ki, újraindítás nélkül', 'Features on and off, no restart'],
  modIntro: ['Kapcsold ki, amire most nincs szükség. Azonnal életbe lép, újraindítás nélkül. A kikapcsolt funkció parancsaira a bot azt írja, hogy most ki van kapcsolva.', 'Turn off what you do not need right now. Takes effect instantly, no restart. Commands of a turned-off feature reply that it is off.'],
  modOn: ['Bekapcsolva', 'On'], modOff: ['Kikapcsolva', 'Off'], modDone: ['{name}: {state}', '{name}: {state}'],
  historyNav: ['Változásnapló', 'Change log'], historySub: ['Ki mit állított át, visszacsinálás', 'Who changed what, undo'],
  histIntro: ['Itt látod, melyik eszközről, mikor és mit állítottak át a vezérlőpulton. A Visszacsinálás gomb visszaállítja a régi értéket.', 'See which device changed what and when on the dashboard. Undo puts the old value back.'],
  histEmpty: ['Még nem volt módosítás.', 'No changes yet.'], histUndo: ['Visszacsinálás', 'Undo'], histUndoSure: ['Biztos? Nyomd meg újra', 'Sure? Press again'],
  histUndone: ['Visszacsinálva', 'Undone'], histUndoOk: ['Visszacsinálva! ', 'Undone! '], histNeedRestart: ['Egy része újraindítás után él.', 'Part of it applies after a restart.'],
  histKinds: [{ settings: 'Beállítás', module: 'Modul', undo: 'Visszacsinálás' }, { settings: 'Setting', module: 'Module', undo: 'Undo' }],
  histVia: [{ local: 'a bot telefonján', wifi: 'Wi-Fi-n', tailscale: 'Tailscale-en', internet: 'interneten' }, { local: 'on the bot phone', wifi: 'over Wi-Fi', tailscale: 'over Tailscale', internet: 'over the internet' }],
  yes: ['be', 'on'], no: ['ki', 'off'], empty: ['(üres)', '(empty)'], items: ['{n} elem', '{n} items'],
  liveSaved: ['Elmentve, már él ✓', 'Saved, already live ✓'], liveBadge: ['⚡ azonnal él', '⚡ instant'],
  amTitle: ['🧹 Automod az elmúlt 7 napban', '🧹 Automod in the last 7 days'], amLinks: ['meghívó törölve', 'invites deleted'], amWords: ['csúnya szó törölve', 'bad words deleted'], amNew: ['gyanús új fiók', 'suspicious accounts'], amScam: ['átverős link', 'scam links'], amSpam: ['spam törölve', 'spam removed'],
  amRecent: ['Legutóbbi esetek', 'Recent cases'], amNone: ['Még nem volt automod eset. 👌', 'No automod cases yet. 👌'],
  amTypes: [{ link: '🔗 Meghívó', word: '🧹 Csúnya szó', newAccount: '🕵️ Új fiók', scam: '🎣 Átverős link', mentions: '📣 Tömeges említés', caps: '🔠 Nagybetű', emoji: '😵 Emoji spam', duplicate: '🔁 Ismétlés' }, { link: '🔗 Invite', word: '🧹 Bad word', newAccount: '🕵️ New account', scam: '🎣 Scam link', mentions: '📣 Mass mention', caps: '🔠 All caps', emoji: '😵 Emoji spam', duplicate: '🔁 Repeat' }],
  amIntent: ['⚠️ A link- és szószűrőhöz be kell kapcsolni a MESSAGE CONTENT INTENT-et: discord.com/developers → az alkalmazásod → Bot fül → Message Content Intent. Utána nyomd meg ezt a gombot:', '⚠️ The link and word filters need MESSAGE CONTENT INTENT: discord.com/developers → your app → Bot tab → Message Content Intent. Then press this button:'],
  amRetry: ['Újrapróbálás (újraindítás)', 'Try again (restart)'],
  ntfySteps: ['Így kapsz értesítést a telefonodra: 1) Telepítsd az ingyenes ntfy appot (Play Áruház / App Store). 2) Az appban nyomd meg a + gombot, és írj be egy egyedi témanevet, pl. penthouse-x7k2q9 (ezt senki ne tudja kitalálni). 3) Írd be ugyanezt lent a „ntfy téma” mezőbe, kapcsold be, és ments. 4) Nyomd meg a Teszt gombot.', 'Get notifications on your phone: 1) Install the free ntfy app (Play Store / App Store). 2) In the app press + and type a unique topic name, e.g. penthouse-x7k2q9 (nobody should guess it). 3) Type the same in the "ntfy topic" field below, turn it on and save. 4) Press Test.'],
  ntfyTest: ['🔔 Teszt értesítés', '🔔 Test notification'], ntfyOk: ['Elküldve! Nézd meg a telefonod.', 'Sent! Check your phone.'], ntfyFail: ['Nem ment ki. Elmentetted a témát? Van net?', 'Not sent. Did you save the topic? Is there internet?'],
  ntfyRandom: ['🎲 Egyedi téma generálása', '🎲 Generate a unique topic'],
  phoneTitle: ['📱 A bot telefonja', '📱 The bot phone'], battery: ['Akkumulátor', 'Battery'], charging: ['tölt ⚡', 'charging ⚡'], notCharging: ['nem tölt', 'not charging'],
  batteryUnknown: ['Az akkumulátor kijelzéséhez Termuxban: pkg install termux-api, és telepítsd a Termux:API appot is.', 'To show the battery, run in Termux: pkg install termux-api, and install the Termux:API app too.'],
  batteryLow: ['🪫 Lemerülőben! Dugd be a telefont.', '🪫 Battery low! Plug in the phone.'],
  netTitle: ['Kapcsolat', 'Connection'], netTypes: [{ wifi: '📶 Wi-Fi', mobile: '📡 Mobilnet', unknown: '❔ Ismeretlen' }, { wifi: '📶 Wi-Fi', mobile: '📡 Mobile data', unknown: '❔ Unknown' }],
  netDrops: ['{n} kapcsolatszakadás az elmúlt 24 órában', '{n} disconnects in the last 24 hours'], netStable: ['Stabil kapcsolat az elmúlt 24 órában ✓', 'Stable connection in the last 24 hours ✓'],
  pingLine: ['{n} ms válaszidő', '{n} ms latency'],
  // --- 2.35.0: shop ---
  shopNav: ['Shop', 'Shop'], shopSub: ['Rendelések, készlet, vouch, pontok', 'Orders, stock, vouches, points'],
  sTabOrders: ['Rendelések', 'Orders'], sTabProducts: ['Termékek', 'Products'], sTabVouch: ['Vouch & pont', 'Vouch & points'], sTabWish: ['Kívánság', 'Wishes'], sTabSet: ['Beállítás', 'Settings'],
  sWaiting: ['fizetésre vár', 'awaiting payment'], sProgress: ['folyamatban', 'in progress'], sWeek: ['kész a héten', 'done this week'], sStars: ['átlag értékelés', 'average rating'],
  sStatus: [{ waiting: 'Fizetésre vár', progress: 'Folyamatban', done: 'Kész', cancelled: 'Törölve' }, { waiting: 'Awaiting payment', progress: 'In progress', done: 'Done', cancelled: 'Cancelled' }],
  sActive: ['Aktív', 'Active'], sDone: ['Kész', 'Done'], sAll: ['Mind', 'All'],
  sNoOrders: ['Nincs rendelés ebben a nézetben.', 'No orders in this view.'],
  sNew: ['+ Új rendelés', '+ New order'], sBuyer: ['Vevő (keresd a nevét)', 'Buyer (search the name)'], sProduct: ['Termék', 'Product'], sQty: ['Darab', 'Amount'], sNote: ['Megjegyzés (pl. méret, szín, szállítási cím)', 'Note (e.g. size, colour, shipping address)'],
  sCreate: ['Rendelés létrehozása', 'Create order'], sCreated: ['Rendelés #{id} létrehozva, a vevő privátban értesítve.', 'Order #{id} created, the buyer got a DM.'], sCreatedNoDm: ['Rendelés #{id} létrehozva (a vevő privátja zárva).', 'Order #{id} created (buyer DMs are closed).'],
  sPickBuyer: ['Válassz vevőt és terméket.', 'Pick a buyer and a product.'], sSoldOut: ['Ebből nincs elég (maradt: {n}).', 'Not enough left ({n}).'], sNoProducts: ['Előbb vegyél fel termékeket a Termékek fülön.', 'Add products on the Products tab first.'],
  sMoved: ['#{id} → {s}', '#{id} → {s}'], sCancelSure: ['Biztos törlöd?', 'Cancel for sure?'],
  sProdIntro: ['A készletnél hagyd üresen, ha korlátlan. Limited termékeknél a panel mutatja, hány darab maradt, és 0-nál magától ELFOGYOTT lesz. Mentés után a kirakott árlista panel azonnal frissül.', 'Leave stock empty for unlimited. Limited items show how many are left on the panel and turn SOLD OUT at 0. The posted price list updates right after saving.'],
  sName: ['Név', 'Name'], sPrice: ['Ár', 'Price'], sStock: ['Készlet (üres = korlátlan)', 'Stock (empty = unlimited)'], sLimited: ['🔥 Limited-Drop', '🔥 Limited drop'], sHidden: ['Rejtett (nem látszik a panelen)', 'Hidden (not on the panel)'], sDesc: ['Rövid leírás (nem kötelező)', 'Short description (optional)'],
  sAddProduct: ['Új termék', 'New product'], sSaveProducts: ['Termékek mentése', 'Save products'], sNoProd: ['Még nincs termék. Az első legyen mondjuk egy Penthouse póló!', 'No products yet. Start with a Penthouse T-shirt, for example!'],
  sSoldOutBadge: ['ELFOGYOTT', 'SOLD OUT'], sLeft: ['{n} db maradt', '{n} left'], sUnlimited: ['korlátlan', 'unlimited'],
  sVouchTitle: ['⭐ Értékelések', '⭐ Reviews'], sVouchNone: ['Még nincs értékelés. Kész rendelés után a vevő privátban kap csillagokat.', 'No reviews yet. After a finished order the buyer gets stars in DM.'], sVouchCount: ['{n} értékelés', '{n} reviews'],
  sPointsTitle: ['🎖️ Hűségpontok', '🎖️ Loyalty points'], sPointsNone: ['Még senkinek nincs pontja.', 'Nobody has points yet.'], sPointsSave: ['Mentés', 'Save'], sPointsSaved: ['Pontok frissítve', 'Points updated'],
  sRedeems: ['🎟️ Legutóbbi beváltások', '🎟️ Recent redeems'],
  sWishIntro: ['A tagok a /kivansag paranccsal vagy a kívánságlista panellel írhatnak fel termékeket, és szavazhatnak.', 'Members add items and vote with /wish or the wishlist panel.'], sWishNone: ['Még üres a kívánságlista.', 'The wishlist is empty.'], sVotes: ['{n} szavazat', '{n} votes'],
  sPanels: ['🚀 Panelek kirakása', '🚀 Post panels'], sPanelPrice: ['Árlista és készlet panel', 'Price list and stock panel'], sPanelWish: ['Kívánságlista panel', 'Wishlist panel'], sPanelPost: ['Kirakás', 'Post'], sPanelOk: ['A panel kikerült, és magától frissül!', 'Posted, and it updates by itself!'],
  sPanelHint: ['A panel magától frissül, ha változik a készlet vagy a kívánságlista. Ha újra kirakod, a régit a bot törli.', 'The panel updates itself when stock or the wishlist changes. Posting again deletes the old one.'],
  sPanelAt: ['Most itt van:', 'Currently in:'],
  hmDays: [['H', 'K', 'Sze', 'Cs', 'P', 'Szo', 'V'], ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']],
  hmDaysLong: [['Hétfő', 'Kedd', 'Szerda', 'Csütörtök', 'Péntek', 'Szombat', 'Vasárnap'], ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']],
  stTitle: ['🛎️ Csapat online panel', '🛎️ Team online panel'], stCount: ['{on} szolgálatban a {all} csapattagból', '{on} of {all} team members on duty'],
  stNone: ['Nincs csapattag. Állítsd be lent a csapat rangokat.', 'No team members. Set the team roles below.'],
  stSince: ['szolgálatban {t} óta', 'on duty since {t}'], stSeen: ['utoljára írt {t} ideje', 'last wrote {t} ago'], stNever: ['még nem írt', 'no messages yet'],
  stKick: ['Kiléptetés', 'Set off duty'], stKicked: ['{n} kiléptetve a szolgálatból', '{n} set off duty'],
  stHint: ['A tagok a panelen látják, ki segít most. A csapattagok a panel gombjával vagy a /szolgalat paranccsal lépnek be és ki. {h} óra után magától kilépteti őket.', 'Members see on the panel who helps right now. Team members use the panel button or /duty. After {h} hours they are set off duty automatically.'],
  stNoPresence: ['(Az online/offline jelzéshez a jelenlét kell, ez most ki van kapcsolva, ezért csak a szolgálat látszik.)', '(Online/offline needs presence, which is off now, so only duty is shown.)'],
  stPost: ['Panel kirakása', 'Post panel'], stPosted: ['Kint van a csapat panel!', 'Team panel posted!'],
  hmTitle: ['🔥 Mikor a legaktívabb a szerver', '🔥 When the server is most active'], hm7: ['7 nap', '7 days'], hm28: ['4 hét', '4 weeks'], hm90: ['3 hónap', '3 months'],
  hmAll: ['Minden', 'All'], hmLow: ['csendes', 'quiet'], hmHigh: ['pörgős', 'busy'],
  hmBest: ['Legjobb időpont bejelentéshez: {d} {h}:00', 'Best time for announcements: {d} {h}:00'], hmAlso: ['Még jó:', 'Also good:'],
  hmEmpty: ['Még nincs elég adat. A bot mostantól óránként gyűjti, pár nap múlva megtelik.', 'Not enough data yet. The bot collects it hourly from now; it fills up in a few days.'],
  hmHint: ['Üzenetek és hangcsatornás percek óránként, magyar idő szerint. Nem látszik, ki írt, csak az, hogy mikor.', 'Messages and voice minutes per hour, Hungarian time. It does not show who wrote, only when.'],
  upTitle: ['🔄 Frissítés', '🔄 Updates'], upLatest: ['✓ A legújabb verzió fut', '✓ Running the latest version'], upAvailable: ['Új verzió: {v}', 'New version: {v}'], upUpdating: ['Frissítés…', 'Updating…'],
  upBlocked: ['Kézzel módosított fájlok miatt nem frissít (git status)', 'Not updating because of hand-edited files (git status)'], upError: ['Nem sikerült elérni a GitHubot', 'Could not reach GitHub'],
  upNoGit: ['Nem git-tel lett telepítve, ezért nem tud frissíteni', 'Not installed with git, cannot update'], upNotYet: ['Még nem nézte meg', 'Not checked yet'],
  upRestart: ['✓ Frissítve, újraindul', '✓ Updated, restarting'], upCheck: ['Ellenőrzés most', 'Check now'], upNow: ['Frissítés most', 'Update now'], upDone: ['Frissítve: {v}! A bot újraindul…', 'Updated to {v}! Restarting…'],
  upLast: ['Utoljára nézte: {d}', 'Last checked: {d}'], upModeAuto: ['{h} óránként magától frissít', 'updates itself every {h} hours'], upModeNotify: ['{h} óránként szól, ha van új', 'tells you every {h} hours if there is a new one'], upOff: ['Az automatikus frissítés ki van kapcsolva', 'Automatic updates are off'],
  awTitle: ['⏳ Jelentkezések most', '⏳ Applications right now'], awPost: ['🚀 Panel kirakása ide', '🚀 Post the panel here'], awPosted: ['A panel kikerült! Magától frissül, ha egy jelentkezés nyílik vagy zárul.', 'Posted! It updates itself when applications open or close.'],
  awHint: ['Az időpontok magyar idő szerint értendők. Határidő után a gomb a panelen magától lezárul 🔒, kezdéskor magától kinyílik (percenként ellenőrzi). Discordban: /jelentkezes-ido. A régi panel is frissül, ha valaki egyszer rányomott.', 'Times are Hungarian time. After the deadline the button locks itself 🔒, and opens at the start time (checked every minute). In Discord: /application-time. The old panel updates too once someone has pressed it.'],
  awStates: [{ open: '🟢 Nyitva', notYet: '⏳ Még nem nyílt meg', ended: '🔴 Lezárult', off: '🔴 Zárva' }, { open: '🟢 Open', notYet: '⏳ Not open yet', ended: '🔴 Ended', off: '🔴 Closed' }],
  awUntil: ['lezárul: {d}', 'closes: {d}'], awFrom: ['nyílik: {d}', 'opens: {d}'],
  pmEmoji: ['Emoji', 'Emoji'], pmLabel: ['Név, pl. PayPal', 'Name, e.g. PayPal'], pmDetails: ['Mit csináljon a vevő, pl. Küldd barátnak: valami@gmail.com', 'What the buyer does, e.g. Send as friend: someone@gmail.com'], pmUrl: ['Link (nem kötelező) – gomb lesz belőle', 'Link (optional) – becomes a button'],
  pmHint: ['A vevő rendelés után pontosan ezt látja, a rendelés számával együtt. Ne írj ide jelszót vagy titkos adatot. Fizetés után a vevő a Kifizettem gombbal jelez, te pedig a Folyamatban gombbal indítod.', 'The buyer sees exactly this after ordering, with the order number. Never put passwords or secrets here. After paying, the buyer presses I paid, and you start it with In progress.'],
  sPaid: ['💸 Fizetett – ellenőrizd!', '💸 Paid – check it!'], sSelf: ['🛒 közvetlen', '🛒 direct'],
  sVariants: ['Méretek / változatok vesszővel (pl. S, M, L, XL)', 'Sizes / options, comma separated (e.g. S, M, L, XL)'], sImage: ['Kép linkje (https://…) – a rendelésnél látszik', 'Image link (https://…) – shown when ordering'],
  sShip: ['📮 Szállítás', '📮 Shipping'],
  dmLabel: ['Név, pl. Házhozszállítás', 'Name, e.g. Home delivery'], dmPrice: ['Ár', 'Price'], dmDetails: ['Rövid info, pl. 2-3 munkanap', 'Short info, e.g. 2-3 days'], dmAddr: ['Címet kér', 'Asks for address'],
  dmAddrLabel: ['Mit kérdezzen cím helyett (nem kötelező)', 'Address question (optional)'],
  dmHint: ['A vevő rendeléskor ezek közül választ. Az ár hozzáadódik a végösszeghez (0 = ingyenes). Személyes átvételnél kapcsold ki a „Címet kér” kapcsolót.', 'The buyer picks one when ordering. The price is added to the total (0 = free). Turn off "Asks for address" for pickup.'],
  rwCost: ['Pont', 'Points'], rwLabel: ['Jutalom, pl. 10% kedvezmény', 'Reward, e.g. 10% off'], rwHint: ['A tagok a /pontok paranccsal váltják be, és kapnak egy kódot, amit rendeléskor megmutatnak.', 'Members redeem with /points and get a code to show when ordering.'],
  // --- 2.36.0: rangmenü, embed, napló-kereső, naptár, téma ---
  rmNav: ['Rangmenük', 'Role menus'], rmSub: ['Gombos rangválasztó készítő', 'Button role picker builder'],
  rmIntro: ['Kattintsd össze a rangválasztó panelt: cím, szöveg, szín, gombok emojival. A bot kirakja, és ha később módosítod, a kint lévő üzenetet frissíti.', 'Build a role picker: title, text, colour, buttons with emoji. The bot posts it, and updates the posted message when you edit it later.'],
  rmNew: ['Új rangmenü', 'New role menu'], rmEmpty: ['Még nincs rangmenü. Csinálj egyet, pl. színek, értesítések, korosztály!', 'No role menus yet. Make one, e.g. colours, pings, age groups!'],
  rmChannel: ['Csatorna', 'Channel'], rmSingle: ['Csak egy választható (a többit leveszi)', 'Only one can be picked (removes the others)'],
  rmButtons: ['Gombok', 'Buttons'], rmAddBtn: ['+ Gomb', '+ Button'], rmLabel: ['Felirat (üres = a rang neve)', 'Label (empty = role name)'],
  rmStyles: [{ primary: 'Kék', secondary: 'Szürke', success: 'Zöld', danger: 'Piros' }, { primary: 'Blue', secondary: 'Grey', success: 'Green', danger: 'Red' }],
  rmPublish: ['🚀 Kirakás', '🚀 Post'], rmUpdate: ['🔄 Frissítés', '🔄 Update'], rmPosted: ['Kint van! 🎉', 'Posted! 🎉'], rmDelete: ['Törlés', 'Delete'], rmDeleted: ['Törölve (az üzenet is).', 'Deleted (the message too).'],
  rmTooHigh: ['Figyelem: ezeket a rangokat a bot nem tudja kiosztani, mert a bot rangja alacsonyabb: {names}. Húzd a bot rangját feljebb a Discord beállításokban.', 'Warning: the bot cannot give these roles because its own role is lower: {names}. Move the bot role higher in Discord settings.'],
  rmNeed: ['Válassz csatornát, és adj hozzá legalább egy gombot ranggal.', 'Pick a channel and add at least one button with a role.'], rmOn: ['kint van: #{c}', 'posted in #{c}'],
  embImage: ['Nagy kép linkje (https://…)', 'Large image link (https://…)'], embThumb: ['Kis kép linkje (jobb felül)', 'Small image link (top right)'],
  embFooter: ['Lábléc', 'Footer'], embAuthor: ['Szerző sor (cím fölött)', 'Author line (above the title)'], embUrl: ['A cím linkje (nem kötelező)', 'Title link (optional)'],
  embTime: ['Időbélyeg a láblécben', 'Timestamp in the footer'], embFields: ['Mezők', 'Fields'], embAddField: ['+ Mező', '+ Field'], embFieldName: ['Mező címe', 'Field title'], embFieldValue: ['Mező szövege', 'Field text'], embInline: ['egymás mellett', 'side by side'],
  embButtons: ['Link gombok', 'Link buttons'], embAddButton: ['+ Link gomb', '+ Link button'], embBtnLabel: ['Felirat', 'Label'], embBtnUrl: ['Link (https://…)', 'Link (https://…)'],
  embMore: ['✨ Kép, mezők, gombok, lábléc', '✨ Image, fields, buttons, footer'], embCustom: ['Saját szín', 'Custom colour'],
  embTemplates: ['Gyors sablonok', 'Quick templates'], embTpl: [{ event: '🎉 Esemény', update: '📢 Frissítés', drop: '🔥 Limited drop', rules: '📜 Szabály' }, { event: '🎉 Event', update: '📢 Update', drop: '🔥 Limited drop', rules: '📜 Rule' }],
  calTitle: ['📅 Naptár', '📅 Calendar'], calOnce: ['Egyszeri', 'One-time'], calWeekly: ['Heti', 'Weekly'], calNewOn: ['+ Egyszeri üzenet: {d}', '+ One-time message: {d}'], calNone: ['Erre a napra nincs üzenet.', 'No messages on this day.'],
  calToday: ['Ma', 'Today'], schMode: ['Mikor', 'When'], schDate: ['Dátum', 'Date'], schSent: ['✓ elküldve', '✓ sent'],
  months: [['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'], ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']],
  tlTitle: ['🔎 Minden róla', '🔎 Everything about them'], tlLevel: ['Emelet', 'Floor'], tlRank: ['{n}. helyezett', 'rank #{n}'], tlMsgs: ['{n} üzenet', '{n} messages'], tlVoice: ['{n} perc VC', '{n} min voice'],
  tlTickets: ['Ticketek', 'Tickets'], tlOrders: ['Rendelések', 'Orders'], tlSpent: ['Költött', 'Spent'], tlPoints: ['Hűségpont', 'Points'], tlAutomod: ['Automod eset', 'Automod hits'],
  tlApp: [{ pending: '📋 Jelentkezése elbírálásra vár', tgf: '🎤 TGF folyamatban', rejected: '❌ Legutóbbi jelentkezése elutasítva' }, { pending: '📋 Application waiting for review', tgf: '🎤 TGF in progress', rejected: '❌ Last application rejected' }],
  tlBirthday: ['🎂 Születésnap', '🎂 Birthday'], tlAfk: ['💤 Most AFK', '💤 AFK now'], tlEmpty: ['Még nincs róla esemény.', 'No events yet.'], tlEvents: ['Idővonal', 'Timeline'],
  tlKinds: [{ ticket: '🎫 Ticket', order: '🛍️ Rendelés', 'automod-link': '🔗 Meghívó törölve', 'automod-word': '🧹 Csúnya szó', 'automod-newAccount': '🕵️ Gyanús új fiók', 'automod-scam': '🎣 Átverős link', 'automod-mentions': '📣 Tömeges említés', 'automod-caps': '🔠 Nagybetű', 'automod-emoji': '😵 Emoji spam', 'automod-duplicate': '🔁 Ismétlés' }, { ticket: '🎫 Ticket', order: '🛍️ Order', 'automod-link': '🔗 Invite deleted', 'automod-word': '🧹 Bad word', 'automod-newAccount': '🕵️ Suspicious account', 'automod-scam': '🎣 Scam link', 'automod-mentions': '📣 Mass mention', 'automod-caps': '🔠 All caps', 'automod-emoji': '😵 Emoji spam', 'automod-duplicate': '🔁 Repeat' }],
  theme: ['Téma', 'Theme'], themes: [{ neon: '💜 Lila neon', red: '❤️ Penthouse piros', light: '🤍 Fehér', rainbow: '🌈 Szivárvány' }, { neon: '💜 Purple neon', red: '❤️ Penthouse red', light: '🤍 White', rainbow: '🌈 Rainbow' }],
  statusPage: ['🌐 Nyilvános állapotoldal', '🌐 Public status page'], statusHint: ['Ezt bárki megnyithatja jelszó nélkül: látszik, hogy fut-e a bot, és hány tag van. A claude.ai-n lévő weboldal biztonsági okból nem tud élő adatot betölteni, ezért ez a bot saját oldala.', 'Anyone can open this without a password: it shows if the bot runs and the member count. The website on claude.ai cannot load live data for security reasons, so this is the bot\'s own page.'],
  caseNames: [{ kick: 'Kirúgás', ban: 'Kitiltás', unban: 'Feloldás', mute: 'Némítás', autoMute: 'Auto némítás', unmute: 'Némítás vége', warn: 'Figyelmeztetés' },
    { kick: 'Kick', ban: 'Ban', unban: 'Unban', mute: 'Timeout', autoMute: 'Auto timeout', unmute: 'Timeout removed', warn: 'Warning' }],
};
const NO_GAME_SUB = { tickets: ['Ticket, figyelmeztetés', 'Tickets, warnings'], extras: ['Számláló csatornák', 'Counter channels'] };
const SECTION_SUB = {
  levels: ['Szintek, csapat, AFK, szülinap', 'Levels, team, AFK, birthdays'],
  applications: ['Admin / moderátor lapok', 'Admin / moderator forms'],
  general: ['Nyelv, napló, üdvözlés', 'Language, log, welcome'], channels: ['Hová posztol a bot', 'Where the bot posts'],
  tickets: ['Ticket, csapatkereső, figyelmeztetés', 'Tickets, group finder, warnings'], invites: ['Követés és jutalmak', 'Tracking and rewards'],
  security: ['Raid, spam, anti-nuke', 'Raid, spam, anti-nuke'], extras: ['Játszók és számlálók', 'Players and counters'],
  automod: ['Átverős link, spam, szavak, új fiókok', 'Scams, spam, words, new accounts'], notify: ['ntfy push, akkumulátor', 'ntfy push, battery'],
};
const t = (key, vars) => { const v = T[key][LANG]; return typeof v === 'string' ? v.replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m)) : v; };

function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (['checked', 'value', 'disabled', 'selected'].includes(key)) el[key] = value;
    else el.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat(Infinity)) if (child !== null && child !== undefined && child !== false) el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  return el;
}
const SVG = 'http://www.w3.org/2000/svg';
function s(tag, attrs) { const el = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v); return el; }

let META = null; let STATS = null; let VALUES = {}; let ORIGINAL = {}; let VIEW = 'overview';
const fieldEls = new Map();
const timers = new Set();

function api(path, body) {
  const options = body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Dashboard': '1' }, body: JSON.stringify(body) };
  return fetch(path, options).then(async (r) => {
    if (r.status === 401) { location.reload(); throw new Error('login'); }
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error('api'), { data });
    return data;
  });
}

// Belépő animáció oldalváltáskor: egymás után úsznak be az elemek, a számok felpörögnek.
function animateIn(main) {
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  main.classList.remove('enter');
  void main.offsetWidth;
  main.classList.add('enter');
  const groups = ['.panel', '.number', '.field', '.list li', '.item', '.person', '.bars button i', '.skyline svg rect'];
  groups.forEach((sel) => main.querySelectorAll(sel).forEach((el, i) => el.style.setProperty('--i', Math.min(i, 24))));
  [...main.children].forEach((el, i) => el.style.setProperty('--i', i));
  document.querySelectorAll('.side nav button').forEach((el, i) => el.style.setProperty('--i', i));
  setTimeout(() => main.classList.remove('enter'), 2200);
  if (reduce) return;
  main.querySelectorAll('.number b').forEach((el) => {
    const text = el.textContent.trim();
    if (!/^\d+$/.test(text)) return;
    const end = Number(text); const start = performance.now(); const dur = 900;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      el.textContent = String(Math.round(end * (1 - (1 - p) ** 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

// Lebegő dokk telefonon: a leggyakoribb oldalak egy érintésre.
const DOCK = [['overview', '🌃', 'Áttekintő', 'Overview'], ['shop', '🛍️', 'Shop', 'Shop'], ['automod', '🧹', 'Automod', 'Automod'], ['applications', '📋', 'Lapok', 'Forms'], ['partners', '🤝', 'Partner', 'Partners'], ['menu', '☰', 'Menü', 'Menu']];

// Konfetti sikeres mentéskor.
function confetti() {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#a855f7', '#22d3ee', '#ec4899', '#facc15', '#ffffff'];
  const x0 = innerWidth / 2; const y0 = 40;
  for (let i = 0; i < 46; i += 1) {
    const el = document.createElement('i');
    el.className = 'confetti';
    const angle = Math.random() * Math.PI; const dist = 120 + Math.random() * 260;
    el.style.cssText = 'left:' + x0 + 'px;top:' + y0 + 'px;background:' + colors[i % colors.length] + ';--dx:' + (Math.cos(angle) * dist * (Math.random() < 0.5 ? -1 : 1)) + 'px;--dy:' + (Math.sin(angle) * dist + 120) + 'px;--r:' + (Math.random() * 720 - 360) + 'deg;animation:boom ' + (0.9 + Math.random() * 0.8) + 's cubic-bezier(.2,.8,.3,1) forwards';
    document.body.append(el);
    setTimeout(() => el.remove(), 1900);
  }
}

// Reflektor és 3D döntés a kártyákon (csak egérrel), plusz görgetési csík.
function wireFx() {
  const fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest && e.target.closest('.panel,.number,.item,.pcard');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    if (fine && !reduce && card.classList.contains('number')) {
      const rx = ((e.clientY - r.top) / r.height - 0.5) * -10; const ry = ((e.clientX - r.left) / r.width - 0.5) * 10;
      card.style.transform = 'perspective(700px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-3px)';
    }
  }, { passive: true });
  document.addEventListener('pointerout', (e) => {
    const card = e.target.closest && e.target.closest('.number');
    if (card && !card.contains(e.relatedTarget)) card.style.transform = '';
  });
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (shell.progress) shell.progress.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(3) : 0);
  };
  addEventListener('scroll', onScroll, { passive: true });
}
wireFx();
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest && e.target.closest('.btn,.dock button,.side nav button,.chip,.ptabs button');
  if (!el || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const r = el.getBoundingClientRect(); const size = Math.max(r.width, r.height) * 2.2;
  const dot = document.createElement('span');
  dot.className = 'ripple';
  dot.style.cssText = 'width:' + size + 'px;height:' + size + 'px;left:' + (e.clientX - r.left - size / 2) + 'px;top:' + (e.clientY - r.top - size / 2) + 'px';
  el.append(dot);
  setTimeout(() => dot.remove(), 700);
}, { passive: true });

function toast(text, bad) {
  const el = h('div', { class: 'toast' + (bad ? ' bad' : ''), role: 'status' }, text);
  document.querySelector('.toasts').append(el);
  if (!bad) confetti();
  setTimeout(() => el.remove(), 3200);
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const changed = () => Object.keys(VALUES).filter((key) => !same(VALUES[key], ORIGINAL[key]));
function setValue(path, value) {
  VALUES[path] = value;
  const el = fieldEls.get(path);
  if (el) {
    const isChanged = !same(value, ORIGINAL[path]);
    el.classList.toggle('changed', isChanged);
    const btn = el.querySelector('.revert');
    if (btn) btn.hidden = !isChanged;
  }
  updateBar();
}

function duration(ms) {
  const minutes = Math.max(1, Math.round(ms / 60000));
  if (minutes < 60) return minutes + ' ' + t('min');
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return hours + ' ' + t('hour') + (minutes % 60 ? ' ' + (minutes % 60) + ' ' + t('min') : '');
  return Math.floor(hours / 24) + ' ' + t('day');
}

// ---- Discord-szerű előnézet: félkövér, dőlt, kód és említések, HTML nélkül ----
function richText(text, userName) {
  const out = [];
  const pattern = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|~~[^~]+~~|` + '`' + String.raw`[^` + '`' + String.raw`]+` + '`' + String.raw`|<@&\d+>|<#\d+>|<@!?\d+>|\{user\})/g;
  let last = 0; let m;
  while ((m = pattern.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const x = m[0];
    if (x.startsWith('**')) out.push(h('b', {}, richText(x.slice(2, -2), userName)));
    else if (x.startsWith('__')) out.push(h('u', {}, richText(x.slice(2, -2), userName)));
    else if (x.startsWith('~~')) out.push(h('s', {}, richText(x.slice(2, -2), userName)));
    else if (x.startsWith('*')) out.push(h('i', {}, richText(x.slice(1, -1), userName)));
    else if (x.charCodeAt(0) === 96) out.push(h('code', {}, x.slice(1, -1)));
    else if (x === '{user}') out.push(h('span', { class: 'mention' }, '@' + (userName || t('you'))));
    else if (x.startsWith('<@&')) { const role = META.guild.roles.find((r) => r.id === x.slice(3, -1)); out.push(h('span', { class: 'mention' }, '@' + (role ? role.name : '?'))); }
    else if (x.startsWith('<#')) { const ch = META.guild.channels.find((c) => c.id === x.slice(2, -1)); out.push(h('span', { class: 'mention' }, '#' + (ch ? ch.name : '?'))); }
    else out.push(h('span', { class: 'mention' }, '@' + t('you')));
    last = m.index + x.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
function preview(initial) {
  const box = h('div', { class: 'preview' });
  const draw = (data) => {
    const role = data.pingRoleId && META.guild.roles.find((r) => r.id === data.pingRoleId);
    const fields = (data.fields || []).filter((f) => f.name && f.value);
    const buttons = (data.buttons || []).filter((b) => b.label);
    const img = (src, cls) => (/^https?:\/\//.test(src || '') ? h('img', { class: cls, src, alt: '', loading: 'lazy', onerror: (e) => { e.target.remove(); } }) : null);
    box.replaceChildren(
      META.bot.avatar ? h('img', { class: 'pfp', src: META.bot.avatar, alt: '' }) : h('div', { class: 'pfp' }),
      h('div', { style: 'min-width:0;flex:1' },
        h('div', {}, h('span', { class: 'name' }, (META.bot.tag || 'Bot').split('#')[0]), h('span', { class: 'tag' }, 'BOT')),
        role ? h('div', { class: 'ping' }, h('span', { class: 'mention' }, '@' + role.name)) : null,
        h('div', { class: 'embed' + (data.thumbnail ? ' has-thumb' : ''), style: data.color ? 'border-left-color:' + data.color : null },
          img(data.thumbnail, 'ethumb'),
          data.author ? h('div', { class: 'eauthor' }, data.author) : null,
          data.title ? h('b', { class: 't' + (data.url ? ' link' : '') }, data.title) : null,
          data.text ? h('div', {}, richText(data.text)) : (data.title || data.image ? null : h('div', {}, '…')),
          fields.length ? h('div', { class: 'efields' }, fields.map((f) => h('div', { class: f.inline ? 'inline' : '' }, h('b', {}, f.name), h('div', {}, richText(f.value))))) : null,
          img(data.image, 'eimage'),
          data.footer || data.timestamp ? h('div', { class: 'efoot' }, [data.footer, data.timestamp ? (LANG ? 'Today' : 'Ma') + ' ' + new Date().toTimeString().slice(0, 5) : ''].filter(Boolean).join(' • ')) : null),
        buttons.length ? h('div', { class: 'ebtns' }, buttons.map((b) => h('span', { class: 'ebtn' + (b.style ? ' ' + b.style : '') }, b.emoji ? b.emoji + ' ' : '', b.label, b.url ? ' ↗' : ''))) : null));
  };
  draw(initial || {});
  return { el: h('div', {}, h('div', { class: 'preview-label' }, t('preview')), box), update: draw };
}

// Embed-szerkesztő extra mezői (kép, kis kép, lábléc, szerző, mezők, link gombok, saját szín).
function embedExtras(data, refresh) {
  const lab = (text, el) => h('label', { style: 'display:block' }, h('span', { class: 'hint', style: 'display:block;margin:0 0 4px' }, text), el);
  const input = (key, label, max) => lab(label, h('input', { type: 'text', value: data[key] || '', maxlength: max || 500, placeholder: label, oninput: (e) => { data[key] = e.target.value; refresh(); } }));
  const fieldsBox = h('div', { class: 'rows' });
  const drawFields = () => fieldsBox.replaceChildren(...(data.fields || []).map((f, i) => h('div', { class: 'row erow' },
    h('input', { type: 'text', value: f.name, maxlength: 256, placeholder: t('embFieldName'), 'aria-label': t('embFieldName'), oninput: (e) => { f.name = e.target.value; refresh(); } }),
    h('input', { type: 'text', value: f.value, maxlength: 1024, placeholder: t('embFieldValue'), 'aria-label': t('embFieldValue'), oninput: (e) => { f.value = e.target.value; refresh(); } }),
    h('label', { class: 'chip' + (f.inline ? ' on' : '') }, h('input', { type: 'checkbox', checked: f.inline, onchange: (e) => { f.inline = e.target.checked; e.target.parentNode.classList.toggle('on', f.inline); refresh(); } }), t('embInline')),
    h('button', { class: 'btn ghost small', type: 'button', onclick: () => { data.fields.splice(i, 1); drawFields(); refresh(); } }, '✕'))));
  const btnBox = h('div', { class: 'rows' });
  const drawBtns = () => btnBox.replaceChildren(...(data.buttons || []).map((b, i) => h('div', { class: 'row erow' },
    h('input', { type: 'text', value: b.emoji || '', maxlength: 16, placeholder: '🔗', 'aria-label': 'Emoji', style: 'max-width:64px;text-align:center' , oninput: (e) => { b.emoji = e.target.value; refresh(); } }),
    h('input', { type: 'text', value: b.label, maxlength: 80, placeholder: t('embBtnLabel'), 'aria-label': t('embBtnLabel'), oninput: (e) => { b.label = e.target.value; refresh(); } }),
    h('input', { type: 'text', value: b.url, maxlength: 500, placeholder: t('embBtnUrl'), 'aria-label': t('embBtnUrl'), inputmode: 'url', oninput: (e) => { b.url = e.target.value; refresh(); } }),
    h('button', { class: 'btn ghost small', type: 'button', onclick: () => { data.buttons.splice(i, 1); drawBtns(); refresh(); } }, '✕'))));
  drawFields(); drawBtns();
  return h('details', { class: 'emore' }, h('summary', {}, t('embMore')),
    h('div', { class: 'two' }, input('image', t('embImage')), input('thumbnail', t('embThumb'))),
    h('div', { class: 'two' }, input('author', t('embAuthor'), 200), input('url', t('embUrl'))),
    h('div', { class: 'two' }, input('footer', t('embFooter'), 200), h('label', { class: 'toggle', style: 'align-self:end;padding-bottom:10px' }, h('input', { type: 'checkbox', role: 'switch', checked: data.timestamp, onchange: (e) => { data.timestamp = e.target.checked; refresh(); } }), h('span', {}, t('embTime')))),
    h('h4', {}, t('embFields')), fieldsBox, h('div', { class: 'actions', style: 'margin:0' }, h('button', { class: 'btn ghost small', type: 'button', onclick: () => { if ((data.fields = data.fields || []).length >= 10) return; data.fields.push({ name: '', value: '', inline: true }); drawFields(); } }, t('embAddField'))),
    h('h4', {}, t('embButtons')), btnBox, h('div', { class: 'actions', style: 'margin:0' }, h('button', { class: 'btn ghost small', type: 'button', onclick: () => { if ((data.buttons = data.buttons || []).length >= 5) return; data.buttons.push({ label: '', url: 'https://', emoji: '' }); drawBtns(); } }, t('embAddButton'))));
}

// Színválasztó: gyors színek + saját szín.
const SWATCH_HEX = [['#a855f7', 'neon'], ['#22d3ee', 'cyan'], ['#ec4899', 'pink'], ['#f5b947', 'amber'], ['#52c98e', 'green'], ['#f06a78', 'red'], ['#5865f2', 'blue']];
function colorPicker(data, refresh) {
  const wrap = h('div', { class: 'swatches', role: 'radiogroup', 'aria-label': t('annColor') });
  const draw = () => wrap.replaceChildren(...SWATCH_HEX.map(([hex, name]) => h('label', { class: data.color === hex ? 'on' : '', style: 'background:' + hex, title: name },
    h('input', { type: 'radio', name: 'c' + Math.random(), checked: data.color === hex, 'aria-label': name, onchange: () => { data.color = hex; draw(); refresh(); } }))),
    h('label', { class: 'custom' + (SWATCH_HEX.some(([x]) => x === data.color) ? '' : ' on'), title: t('embCustom') }, h('input', { type: 'color', value: data.color || '#a855f7', 'aria-label': t('embCustom'), oninput: (e) => { data.color = e.target.value; refresh(); }, onchange: () => draw() }), '🎨'));
  draw();
  return wrap;
}

// ---- Üdvözlés előnézet: pontosan úgy, ahogy a bot elküldi ----
const WELCOME_PATHS = ['welcomeChannelId', 'welcomeTitle', 'welcomeMessage', 'welcomeMessageEn', 'rulesChannelId', 'rolesChannelId', 'welcomeImage'];
const WELCOME_SAMPLE = 'Bence';
const huNum = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const enOrd = (n) => n.toLocaleString('en-US') + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'));
let welcomeBox = null;
function welcomePreview() {
  welcomeBox = h('div', {});
  redrawWelcome();
  return h('div', { style: 'margin-top:12px' }, h('div', { class: 'preview-label' }, t('welcomeWhole')), welcomeBox);
}
function redrawWelcome() {
  if (!welcomeBox) return;
  const count = META.guild.memberCount || 1247;
  const server = META.guild.name || 'Server';
  const fill = (text) => String(text || '').split('{server}').join(server);
  const part = (lang, flag) => {
    const lines = [flag + ' ' + fill(lang === 'hu' ? VALUES.welcomeMessage : VALUES.welcomeMessageEn),
      lang === 'hu' ? 'Te vagy a **#' + huNum(count) + '.** tagunk.' : 'You are our **' + enOrd(count) + '** member.'];
    if (VALUES.rulesChannelId) lines.push((lang === 'hu' ? '📜 Olvasd el a szabályokat: ' : '📜 Read the rules: ') + '<#' + VALUES.rulesChannelId + '>');
    if (VALUES.rolesChannelId) lines.push((lang === 'hu' ? '🪄 Válassz rangot: ' : '🪄 Pick your roles: ') + '<#' + VALUES.rolesChannelId + '>');
    return lines.join('\n');
  };
  const text = part('hu', '🇭🇺') + '\n\n' + part('en', '🌐');
  const pfp = META.bot.avatar ? h('img', { class: 'pfp', src: META.bot.avatar, alt: '' }) : h('div', { class: 'pfp' });
  const target = META.guild.channels.find((c) => c.id === VALUES.welcomeChannelId);
  const where = target ? h('div', { class: 'preview-label' }, t('welcomeWhere'), ' ', h('b', {}, '#' + target.name))
    : h('div', { class: 'preview-label', style: 'color:var(--bad)' }, t('welcomeNoChannel'));
  welcomeBox.replaceChildren(where, h('div', { class: 'preview' }, pfp,
    h('div', { style: 'min-width:0;flex:1' },
      h('div', {}, h('span', { class: 'name' }, (META.bot.tag || 'Bot').split('#')[0]), h('span', { class: 'tag' }, 'BOT')),
      h('div', { class: 'ping' }, h('span', { class: 'mention' }, '@' + WELCOME_SAMPLE)),
      h('div', { class: 'embed wembed' },
        h('div', { class: 'wthumb' }),
        h('b', { class: 't' }, fill(VALUES.welcomeTitle || '✧ ˚ Üdv a {server}-ban! ˚ ✧')),
        h('div', { class: 'wtext' }, richText(text, WELCOME_SAMPLE)),
        VALUES.welcomeImage === false ? null : h('img', { class: 'welcome-preview', alt: '', src: '/api/welcome-preview?name=' + WELCOME_SAMPLE }),
        h('div', { class: 'wfoot' }, server + ' · ' + huNum(count) + ' tag / members')))));
  const img = welcomeBox.querySelector('img.welcome-preview');
  if (img) img.addEventListener('error', () => img.replaceWith(h('p', { class: 'dim' }, t('welcomePreviewMissing'))));
}


// ---- Partnerek oldal ----
function partnersView() {
  const root = h('div', { class: 'pview' });
  let data = null; let tab = 'req'; let query = '';
  const initials = (name) => String(name || '?').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const icon = (p) => h('span', { class: 'picon' }, p.icon ? h('img', { src: p.icon, alt: '', loading: 'lazy' }) : h('b', {}, initials(p.name)));
  const fmt = (n) => (n === null || n === undefined ? '–' : Number(n).toLocaleString('hu-HU'));
  const ago = (at) => (at ? duration(Date.now() - at) : '');
  const flyAway = (card, cls) => new Promise((done) => {
    card.classList.add(cls);
    setTimeout(() => {
      card.style.height = card.offsetHeight + 'px';
      requestAnimationFrame(() => { card.classList.add('gone'); card.style.height = '0px'; });
      setTimeout(done, 420);
    }, cls === 'shake' ? 420 : 520);
  });
  async function load() {
    try { data = await api('/api/partners'); } catch (e) { data = { requests: [], partners: [], channelSet: false }; }
    draw();
  }
  function stats() {
    const reach = data.partners.reduce((sum, p) => sum + (Number(p.members) || 0), 0);
    const tile = (v, label, ico) => h('div', { class: 'number' }, h('i', { 'aria-hidden': 'true' }, ico), h('b', {}, String(v)), h('span', {}, label));
    return h('div', { class: 'numbers pstats' }, tile(data.partners.length, t('pStatPartners'), '🤝'), tile(data.requests.length, t('pStatPending'), '📨'), tile(reach, t('pStatReach'), '🌍'));
  }
  function requestCard(r, i) {
    const reasonBox = h('textarea', { maxlength: 500, placeholder: t('pReason'), 'aria-label': t('pReason'), class: 'preason' });
    const rejectWrap = h('div', { class: 'preject' }, h('div', {}, reasonBox));
    let rejectOpen = false;
    const card = h('article', { class: 'pcard req', style: '--i:' + i });
    const acceptBtn = h('button', { class: 'btn', type: 'button', onclick: async () => {
      if (!data.channelSet) { toast(t('pNotSet'), true); return; }
      acceptBtn.disabled = true;
      try { await api('/api/partners/accept', { id: r.id }); toast(t('pAccepted')); await flyAway(card, 'fly'); load(); } catch (e) { acceptBtn.disabled = false; card.classList.add('shake'); setTimeout(() => card.classList.remove('shake'), 500); toast(t('error'), true); }
    } }, '✅ ' + t('pAccept'));
    const rejectBtn = h('button', { class: 'btn danger', type: 'button', onclick: async () => {
      if (!rejectOpen) { rejectOpen = true; rejectWrap.classList.add('open'); rejectBtn.textContent = '❌ ' + t('pRejectSure'); reasonBox.focus(); return; }
      rejectBtn.disabled = true;
      try { await api('/api/partners/reject', { id: r.id, reason: reasonBox.value }); toast(t('pRejected')); await flyAway(card, 'shake'); load(); } catch (e) { rejectBtn.disabled = false; toast(t('error'), true); }
    } }, '❌ ' + t('pReject'));
    card.append(...[
      h('header', {}, icon(r), h('div', { class: 'pmeta' }, h('h3', {}, r.name), h('div', { class: 'pchips' }, h('span', {}, '👥 ' + fmt(r.members) + ' ' + t('pMembers')), h('span', { class: 'on' }, '🟢 ' + fmt(r.online) + ' ' + t('pOnline')), h('span', {}, '⏱️ ' + ago(r.at)))), h('a', { class: 'btn ghost small', href: r.invite, target: '_blank', rel: 'noopener' }, '🔗')),
      h('p', { class: 'hint' }, t('pBy') + ' ' + r.requester),
      r.description ? h('details', { open: true }, h('summary', {}, t('pAbout')), h('p', {}, r.description)) : null,
      r.reason ? h('details', {}, h('summary', {}, t('pWhy')), h('p', {}, r.reason)) : null,
      rejectWrap,
      h('div', { class: 'actions' }, acceptBtn, rejectBtn)].filter(Boolean));
    return card;
  }
  function partnerCard(p, i) {
    let armed = null;
    const card = h('article', { class: 'pcard ptile', style: '--i:' + i });
    const rm = h('button', { class: 'btn danger small', type: 'button', onclick: async () => {
      if (!armed) { rm.textContent = t('pRemoveSure'); armed = setTimeout(() => { armed = null; rm.textContent = t('pRemove'); }, 3000); return; }
      clearTimeout(armed); rm.disabled = true;
      try { await api('/api/partners/remove', { guildId: p.guildId }); toast(t('pRemoved')); await flyAway(card, 'shake'); load(); } catch (e) { rm.disabled = false; toast(t('error'), true); }
    } }, t('pRemove'));
    card.append(...[h('div', { class: 'ring' }, icon(p)), h('h3', {}, p.name),
      h('div', { class: 'pchips' }, h('span', {}, '👥 ' + fmt(p.members)), p.at ? h('span', {}, '📅 ' + new Date(p.at).toLocaleDateString(LANG ? 'en-GB' : 'hu-HU')) : null),
      p.description ? h('p', { class: 'pdesc' }, p.description) : null,
      h('p', { class: 'hint' }, t('pRep') + ' ' + p.rep),
      h('div', { class: 'actions' }, h('a', { class: 'btn small', href: p.invite, target: '_blank', rel: 'noopener' }, '🔗 ' + t('pJoin')), rm)].filter(Boolean));
    return card;
  }
  function settingsTab() {
    let target = '';
    const btn = h('button', { class: 'btn', type: 'button', onclick: async () => {
      if (!target) { toast(t('annMissing'), true); return; }
      btn.disabled = true;
      try { await api('/api/partners/panel', { channelId: target }); toast(t('pPanelDone')); } catch (e) { toast(t('sendFail'), true); }
      btn.disabled = false;
    } }, '🚀 ' + t('pPanelBtn'));
    const fields = META.sections.flatMap((x) => x.fields).filter((f) => f.path.startsWith('partners.'));
    return h('div', {}, h('div', { class: 'panel' }, fields.map(renderField)),
      h('div', { class: 'panel pad' }, h('h3', {}, '🚀 ' + t('pPanelTitle')), h('p', { class: 'hint' }, t('pPanelHint')),
        h('div', { class: 'actions' }, channelSelect('text', '', (v) => { target = v; }), btn)));
  }
  function draw() {
    const tabs = h('div', { class: 'seg ptabs', role: 'tablist' }, [['req', t('pTabReq'), data.requests.length], ['list', t('pTabList'), data.partners.length], ['set', t('pTabSet'), null]].map(([id, label, count]) =>
      h('button', { type: 'button', role: 'tab', class: tab === id ? 'on' : '', 'aria-selected': String(tab === id), onclick: () => { tab = id; draw(); } }, label, count === null ? null : h('i', { class: 'pcount' }, String(count)))));
    let body;
    if (tab === 'req') body = data.requests.length ? h('div', { class: 'pgrid' }, data.requests.map(requestCard)) : h('div', { class: 'pempty' }, h('b', {}, '📭'), h('p', {}, t('pNoReq')));
    else if (tab === 'list') {
      const search = h('input', { type: 'search', placeholder: t('pSearch'), 'aria-label': t('pSearch'), value: query, oninput: (e) => { query = e.target.value.toLowerCase(); grid.replaceChildren(...list().map(partnerCard)); } });
      const list = () => data.partners.filter((p) => !query || p.name.toLowerCase().includes(query));
      const grid = h('div', { class: 'pgrid tiles' }, list().map(partnerCard));
      body = data.partners.length ? h('div', {}, search, grid) : h('div', { class: 'pempty' }, h('b', {}, '🤝'), h('p', {}, t('pNoPartners')));
    } else body = settingsTab();
    root.replaceChildren(stats(), tabs, h('div', { class: 'pbody' }, body));
    animateIn(root);
  }
  root.append(h('div', { class: 'pempty' }, h('b', {}, '⏳')));
  load();
  return root;
}

// ---- Választók ----
const KIND_PREFIX = { text: '# ', voice: '🔊 ', category: '📁 ', forum: '💬 ' };
function channelSelect(kind, current, onchange) {
  const list = META.guild.channels.filter((c) => !kind || kind === 'any' || c.kind === kind);
  const known = !current || list.some((c) => c.id === current);
  return h('select', { onchange: (e) => onchange(e.target.value) },
    h('option', { value: '' }, t('none')),
    known ? null : h('option', { value: current, selected: true }, current),
    list.map((c) => h('option', { value: c.id, selected: c.id === current }, (KIND_PREFIX[c.kind] || '') + c.name)));
}
function roleSelect(current, onchange) {
  const known = !current || META.guild.roles.some((r) => r.id === current);
  return h('select', { onchange: (e) => onchange(e.target.value) },
    h('option', { value: '' }, t('none')),
    known ? null : h('option', { value: current, selected: true }, current),
    META.guild.roles.map((r) => h('option', { value: r.id, selected: r.id === current }, '@' + r.name)));
}
const roleColor = (r) => (r.color && r.color !== '#000000' ? r.color : '#99aab5');

// ---- Beállítás mezők ----
function renderField(field) {
  const path = field.path;
  const value = VALUES[path];
  const label = field.label[LANG];
  const id = 'f-' + path.replace(/\W/g, '-');
  const set = (v) => { setValue(path, v); if (WELCOME_PATHS.includes(path)) redrawWelcome(); };
  const wrap = h('div', { class: 'field', id: 'field-' + id });
  fieldEls.set(path, wrap);
  const revert = h('button', { class: 'revert', type: 'button', hidden: true, onclick: () => { VALUES[path] = JSON.parse(JSON.stringify(ORIGINAL[path])); const fresh = renderField(field); wrap.replaceWith(fresh); setValue(path, VALUES[path]); } }, t('revert'));
  const head = (forId) => h('div', { class: 'field-head' }, forId ? h('label', { for: forId }, label) : h('span', { class: 'label' }, label), revert);
  let body;
  switch (field.type) {
    case 'bool':
      body = h('div', { class: 'field-head', style: 'margin:0' }, h('label', { class: 'toggle' }, h('input', { type: 'checkbox', role: 'switch', checked: Boolean(value), onchange: (e) => set(e.target.checked) }), h('span', {}, label)), revert);
      wrap.append(body);
      if (path === 'welcomeImage') wrap.append(welcomePreview());
      if (path === 'dashboardRemote') wrap.append(lanCard(false));
      break;
    case 'text':
      wrap.append(head(id), h('input', { id, type: 'text', value: value ?? '', maxlength: field.max || 200, oninput: (e) => set(e.target.value) }));
      break;
    case 'textarea': {
      const pv = null;
      wrap.append(head(id), h('textarea', { id, maxlength: field.max || 1000, oninput: (e) => set(e.target.value) }, value ?? ''));
      if (pv) wrap.append(h('div', { style: 'margin-top:10px' }, pv.el));
      break;
    }
    case 'number':
      wrap.append(head(id), h('input', { id, type: 'number', inputmode: 'numeric', value: value ?? 0, min: field.min, max: field.max, oninput: (e) => set(Number(e.target.value)) }));
      break;
    case 'select':
      wrap.append(head(id), h('select', { id, onchange: (e) => set(e.target.value) }, field.options.map(([v, name]) => h('option', { value: v, selected: v === value }, name))));
      break;
    case 'channel': {
      const sel = channelSelect(field.kind, value, set); sel.id = id;
      wrap.append(head(id), sel);
      break;
    }
    case 'role': {
      const sel = roleSelect(value, set); sel.id = id;
      wrap.append(head(id), sel);
      break;
    }
    case 'roles': {
      const selected = new Set((value || []).map(String));
      wrap.append(head(), h('div', { class: 'chips' }, META.guild.roles.map((r) => {
        const chip = h('label', { class: 'chip' + (selected.has(r.id) ? ' on' : '') },
          h('input', { type: 'checkbox', checked: selected.has(r.id), onchange: (e) => { if (e.target.checked) selected.add(r.id); else selected.delete(r.id); chip.classList.toggle('on', e.target.checked); set([...selected]); } }),
          h('span', { class: 'dot', style: 'background:' + roleColor(r) }), r.name);
        return chip;
      })));
      break;
    }
    case 'channels': {
      const selected = new Set((value || []).map(String));
      const list = META.guild.channels.filter((c) => !field.kind || c.kind === field.kind);
      wrap.append(head(), h('div', { class: 'chips' }, list.map((c) => {
        const chip = h('label', { class: 'chip' + (selected.has(c.id) ? ' on' : '') },
          h('input', { type: 'checkbox', checked: selected.has(c.id), onchange: (e) => { if (e.target.checked) selected.add(c.id); else selected.delete(c.id); chip.classList.toggle('on', e.target.checked); set([...selected]); } }),
          (KIND_PREFIX[c.kind] || '') + c.name);
        return chip;
      })));
      break;
    }
    case 'datetime': {
      const input = h('input', { type: 'datetime-local', id, value: value || '', oninput: (e) => set(e.target.value) });
      wrap.append(head(id), h('div', { class: 'row dtrow' }, input, h('button', { class: 'btn ghost small', type: 'button', onclick: () => { input.value = ''; set(''); } }, '✕')));
      break;
    }
    case 'deliverymethods': {
      const rows = h('div', { class: 'rows' });
      const draw = () => rows.replaceChildren(...(VALUES[path] || []).map((item, index) => {
        const update = (patch) => { const list = VALUES[path].map((x) => ({ ...x })); list[index] = { ...list[index], ...patch }; set(list); };
        return h('div', { class: 'item pmitem' },
          h('div', { class: 'row', style: 'margin:0' },
            h('input', { type: 'text', value: item.emoji || '', maxlength: 40, placeholder: '🚚', 'aria-label': 'Emoji', style: 'max-width:64px;text-align:center;margin:0', oninput: (e) => update({ emoji: e.target.value }) }),
            h('input', { type: 'text', value: item.label || '', maxlength: 60, placeholder: t('dmLabel'), 'aria-label': t('dmLabel'), style: 'margin:0', oninput: (e) => update({ label: e.target.value }) }),
            h('button', { class: 'btn ghost small', type: 'button', onclick: () => { const list = [...VALUES[path]]; list.splice(index, 1); set(list); draw(); } }, t('remove'))),
          h('div', { class: 'row', style: 'margin:0' },
            h('input', { type: 'number', min: 0, inputmode: 'numeric', value: item.price || 0, 'aria-label': t('dmPrice'), placeholder: t('dmPrice'), style: 'max-width:120px;margin:0', oninput: (e) => update({ price: Number(e.target.value) || 0 }) }),
            h('input', { type: 'text', value: item.details || '', maxlength: 60, placeholder: t('dmDetails'), 'aria-label': t('dmDetails'), style: 'margin:0', oninput: (e) => update({ details: e.target.value }) })),
          h('label', { class: 'toggle' }, h('input', { type: 'checkbox', role: 'switch', checked: item.needsAddress !== false, onchange: (e) => update({ needsAddress: e.target.checked }) }), h('span', {}, t('dmAddr'))),
          h('input', { type: 'text', value: item.addressLabel || '', maxlength: 45, placeholder: t('dmAddrLabel'), 'aria-label': t('dmAddrLabel'), oninput: (e) => update({ addressLabel: e.target.value }) }));
      }));
      draw();
      wrap.append(head(), rows, h('div', { class: 'actions' }, h('button', { class: 'btn ghost small', type: 'button', onclick: () => { if ((VALUES[path] || []).length >= 10) return; set([...(VALUES[path] || []), { emoji: '🚚', label: '', price: 0, details: '', needsAddress: true }]); draw(); } }, '+ ' + t('add'))), h('p', { class: 'hint' }, t('dmHint')));
      break;
    }
    case 'paymethods': {
      const rows = h('div', { class: 'rows' });
      const draw = () => rows.replaceChildren(...(VALUES[path] || []).map((item, index) => {
        const update = (patch) => { const list = VALUES[path].map((x) => ({ ...x })); list[index] = { ...list[index], ...patch }; set(list); };
        return h('div', { class: 'item pmitem' },
          h('div', { class: 'row', style: 'margin:0' },
            h('input', { type: 'text', value: item.emoji || '', maxlength: 40, placeholder: '💳', 'aria-label': t('pmEmoji'), style: 'max-width:64px;text-align:center;margin:0', oninput: (e) => update({ emoji: e.target.value }) }),
            h('input', { type: 'text', value: item.label || '', maxlength: 60, placeholder: t('pmLabel'), 'aria-label': t('pmLabel'), style: 'margin:0', oninput: (e) => update({ label: e.target.value }) }),
            h('button', { class: 'btn ghost small', type: 'button', onclick: () => { const list = [...VALUES[path]]; list.splice(index, 1); set(list); draw(); } }, t('remove'))),
          h('textarea', { maxlength: 500, placeholder: t('pmDetails'), 'aria-label': t('pmDetails'), style: 'min-height:70px', oninput: (e) => update({ details: e.target.value }) }, item.details || ''),
          h('input', { type: 'text', value: item.url || '', maxlength: 300, inputmode: 'url', placeholder: t('pmUrl'), 'aria-label': t('pmUrl'), oninput: (e) => update({ url: e.target.value }) }));
      }));
      draw();
      wrap.append(head(), rows, h('div', { class: 'actions' }, h('button', { class: 'btn ghost small', type: 'button', onclick: () => { if ((VALUES[path] || []).length >= 8) return; set([...(VALUES[path] || []), { emoji: '💳', label: '', details: '', url: '' }]); draw(); } }, '+ ' + t('add'))), h('p', { class: 'hint' }, t('pmHint')));
      break;
    }
    case 'pointrewards': {
      const rows = h('div', { class: 'rows' });
      const draw = () => rows.replaceChildren(...(VALUES[path] || []).map((item, index) => {
        const update = (patch) => { const list = VALUES[path].map((x) => ({ ...x })); list[index] = { ...list[index], ...patch }; set(list); };
        return h('div', { class: 'row' },
          h('input', { type: 'number', min: 1, inputmode: 'numeric', value: item.cost, 'aria-label': t('rwCost'), placeholder: t('rwCost'), style: 'max-width:110px', oninput: (e) => update({ cost: Number(e.target.value) }) }),
          h('input', { type: 'text', maxlength: 60, value: item.label, 'aria-label': t('rwLabel'), placeholder: t('rwLabel'), oninput: (e) => update({ label: e.target.value }) }),
          h('button', { class: 'btn ghost small', type: 'button', onclick: () => { const list = [...VALUES[path]]; list.splice(index, 1); set(list); draw(); } }, t('remove')));
      }));
      draw();
      wrap.append(head(), rows, h('div', { class: 'actions' }, h('button', { class: 'btn ghost small', type: 'button', onclick: () => { if ((VALUES[path] || []).length >= 5) return; set([...(VALUES[path] || []), { cost: 100, label: '' }]); draw(); } }, '+ ' + t('add'))), h('p', { class: 'hint' }, t('rwHint')));
      break;
    }
    case 'list':
      wrap.append(head(id), h('textarea', { id, oninput: (e) => set(e.target.value.split('\n').map((x) => x.trim()).filter(Boolean)) }, (value || []).join('\n')), h('p', { class: 'hint' }, t('listHint')));
      break;
    case 'rewards':
    case 'counters': {
      const isReward = field.type === 'rewards';
      const perLevel = field.unit === 'level';
      const rows = h('div', { class: 'rows' });
      const draw = () => rows.replaceChildren(...(VALUES[path] || []).map((item, index) => {
        const update = (patch) => { const list = VALUES[path].map((x) => ({ ...x })); list[index] = { ...list[index], ...patch }; set(list); };
        const remove = h('button', { class: 'btn ghost small', type: 'button', onclick: () => { const list = [...VALUES[path]]; list.splice(index, 1); set(list); draw(); } }, t('remove'));
        return isReward
          ? h('div', { class: 'row' }, roleSelect(item.roleId, (v) => update({ roleId: v })), h('input', { type: 'number', min: 1, inputmode: 'numeric', value: item.count, 'aria-label': t(perLevel ? 'levelCount' : 'rewardCount'), placeholder: t(perLevel ? 'levelCount' : 'rewardCount'), oninput: (e) => update({ count: Number(e.target.value) }) }), remove)
          : h('div', { class: 'row' }, channelSelect('any', item.channelId, (v) => update({ channelId: v })), h('input', { type: 'text', maxlength: 100, value: item.template, placeholder: t('counterTpl'), 'aria-label': t('counterTpl'), oninput: (e) => update({ template: e.target.value }) }), remove);
      }));
      draw();
      wrap.append(head(), rows, h('div', { class: 'actions' }, h('button', { class: 'btn ghost small', type: 'button', onclick: () => { set([...(VALUES[path] || []), isReward ? { count: perLevel ? 10 : 5, roleId: '' } : { channelId: '', template: '👥 {members}' }]); draw(); } }, '+ ' + t('add'))),
        h('p', { class: 'hint' }, t(perLevel ? 'levelHint' : (isReward ? 'rewardHint' : 'counterHint'))));
      break;
    }
    default:
      break;
  }
  const isChanged = !same(VALUES[path], ORIGINAL[path]);
  wrap.classList.toggle('changed', isChanged);
  revert.hidden = !isChanged;
  return wrap;
}

// ---- Áttekintés ----
const TOWER_HEIGHTS = [118, 150, 104, 136, 92];
function skyline(stats) {
  const games = stats.games.slice(0, 5);
  const width = 360; const ground = 170;
  const svg = s('svg', { viewBox: '0 0 ' + width + ' ' + ground, role: 'img', 'aria-label': t('overview') });
  const slot = width / Math.max(games.length, 1);
  let order = 0;
  games.forEach((game, g) => {
    const height = game.height || TOWER_HEIGHTS[g % TOWER_HEIGHTS.length];
    const w = Math.min(54, slot - 14); const x = g * slot + (slot - w) / 2; const y = ground - height;
    svg.append(s('rect', { x, y, width: w, height, rx: 3, fill: '#17171f' }));
    const cols = 3; const rows = Math.floor((height - 16) / 14);
    const windows = [];
    for (let r = 0; r < rows; r += 1) for (let c = 0; c < cols; c += 1) windows.push(s('rect', { x: x + 7 + c * ((w - 14 - 8) / 2), y: y + 10 + r * 14, width: 8, height: 7, rx: 1, class: 'win' }));
    // Egy játékos = egy felgyulladt ablak, szétszórva, mintha emberek lennének otthon.
    const lit = Math.min(game.players, windows.length);
    const picks = windows.map((_, i) => i).sort((a, b) => ((a * 7 + g * 13) % 11) - ((b * 7 + g * 13) % 11)).slice(0, lit);
    picks.forEach((i) => { windows[i].classList.add('lit', 'lit-in'); windows[i].style.animationDelay = (order++ * 90) + 'ms'; });
    windows.forEach((win) => svg.append(win));
    if (g === 1) {
      svg.append(s('rect', { x: x + w / 2 - 14, y: y - 12, width: 28, height: 12, rx: 2, fill: '#17171f' }));
      svg.append(s('rect', { x: x + w / 2 - 9, y: y - 9, width: 18, height: 6, rx: 1, class: 'win' + (stats.bot.online ? ' lit' : '') }));
    }
  });
  svg.append(s('rect', { x: 0, y: ground - 2, width, height: 2, fill: '#2e2a48' }));
  return svg;
}

function greeting() {
  const hour = new Date().getHours();
  const hu = hour < 10 ? 'Jó reggelt' : hour < 18 ? 'Szép napot' : 'Jó estét';
  const en = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return (LANG ? en : hu) + ' 👋';
}

// Másik eszközről: a telefon helyi címe (Wi-Fi) és az internetes cím (Cloudflare alagút), másolással és QR kóddal.
function urlRow(url) {
  const btn = h('button', { class: 'btn ghost small', type: 'button' }, t('copy'));
  btn.addEventListener('click', () => {
    try { navigator.clipboard.writeText(url).then(() => { btn.textContent = t('copied'); }); } catch (e) { /* nincs vágólap */ }
  });
  return h('div', { class: 'lan-row' }, h('code', { class: 'lan-url' }, url), btn);
}
function qrImg(index, url) {
  const hint = h('p', { class: 'hint', style: 'margin-top:12px' }, t('lanQr'));
  const img = h('img', { class: 'lan-qr', alt: 'QR: ' + url, src: '/api/lan-qr?i=' + index, width: 180, height: 180 });
  img.addEventListener('error', () => { img.remove(); hint.textContent = t('lanQrMissing'); });
  return [hint, img];
}
function lanCard(overviewMode) {
  const lan = META.lan || { on: false, urls: [] };
  const remote = META.remote || { on: false, status: 'off' };
  const ts = META.tailscale || { urls: [], ips: [] };
  const box = h('div', { class: 'panel pad lan' }, h('h3', {}, t('lanTitle')));
  // Tailscale: állandó link
  const tb = h('div', { class: 'lan-block' }, h('h4', {}, t('tsTitle')));
  if (ts.urls.length) {
    tb.append(h('p', { class: 'hint' }, t('tsHint')));
    ts.urls.forEach((url) => tb.append(urlRow(url)));
    tb.append(...qrImg('t', ts.urls[0]));
    if (!ts.ips.length) tb.append(h('p', { class: 'hint' }, t('tsNoIp')));
  } else tb.append(h('p', { class: 'hint' }, t('tsSetup')));
  box.append(tb);
  // Interneten, bárhonnan
  const r = h('div', { class: 'lan-block' }, h('h4', {}, t('remoteTitle')));
  if (remote.url) r.append(h('p', { class: 'hint' }, t('remoteHint')), urlRow(remote.url), ...qrImg('r', remote.url));
  else if (remote.status === 'missing') r.append(h('p', { class: 'hint' }, t('remoteMissing')), h('code', { class: 'lan-url' }, 'pkg install cloudflared'));
  else if (remote.status === 'weak') r.append(h('p', { class: 'hint' }, t('remoteWeak', { n: remote.min })));
  else if (!remote.on) r.append(h('p', { class: 'hint' }, t('remoteOff')));
  else r.append(h('p', { class: 'hint' }, t('remoteStarting')));
  box.append(r);
  // Ugyanazon a Wi-Fi-n
  const l = h('div', { class: 'lan-block' }, h('h4', {}, t('lanSub')));
  if (!lan.on) l.append(h('p', { class: 'hint' }, t(overviewMode ? 'lanOffOverview' : 'lanOff')));
  else if (!lan.urls.length) l.append(h('p', { class: 'hint' }, t('lanNoIp', { port: lan.port })));
  else {
    l.append(h('p', { class: 'hint' }, t('lanHint')));
    lan.urls.forEach((url) => l.append(urlRow(url)));
    if (!overviewMode || !remote.url) l.append(...qrImg(0, lan.urls[0]));
  }
  if (lan.fromEnv) l.append(h('p', { class: 'hint' }, t('lanEnv')));
  box.append(l);
  return box;
}

// Kikapcsolt játékoknál a város tornyai az emeletek top 5 lakója: minél magasabb a szint, annál több ablak ég.
const MEDALS = ['🥇', '🥈', '🥉', '4.', '5.'];
function floorsSkyline(st) {
  const top = (st.floors && st.floors.top) || [];
  // A torony magassága a szinttel nő: a legmagasabb szintű lakó tornya a legmagasabb.
  const maxLevel = Math.max(1, ...top.map((f) => f.level));
  const games = top.length ? top.map((f, i) => ({ label: f.name, emoji: MEDALS[i], players: Math.max(1, f.level * 2), height: Math.round(62 + 88 * (f.level / maxLevel)) }))
    : [0, 1, 2, 3, 4].map(() => ({ label: '', emoji: '', players: 0 }));
  return skyline({ games, bot: st.bot });
}
function floorsLegend(st) {
  const top = (st.floors && st.floors.top) || [];
  if (!top.length) return h('div', { class: 'legend' }, h('div', {}, h('span', { class: 'dim' }, t('floorsEmpty'))));
  return h('div', { class: 'legend' }, top.map((f, i) => h('div', {}, h('b', {}, 'LVL ' + f.level), h('span', { 'aria-hidden': 'true' }, MEDALS[i]), h('span', {}, f.name))));
}
function penthousePanels(st) {
  const fl = st.floors;
  const floorsPanel = h('div', { class: 'panel pad' }, h('h3', {}, t('floorsTitle')),
    !fl.enabled ? h('p', { class: 'hint' }, t('floorsOff'))
      : fl.top.length ? h('ul', { class: 'list' }, fl.top.map((f, i) => h('li', {}, MEDALS[i], f.name + ' · ' + f.floor[LANG], h('span', { class: 'dim' }, f.xp.toLocaleString('hu-HU') + ' XP'))))
        : h('p', { class: 'hint' }, t('floorsEmpty')));
  const ap = st.applications;
  const pos = T.posNames[LANG];
  const appsPanel = h('div', { class: 'panel pad' }, h('h3', {}, t('appsTitle')),
    h('p', { class: 'big' }, ap.pending ? t('appsPending', { n: ap.pending }) : t('appsNone')),
    ap.tgf.length ? [h('p', { class: 'hint' }, t('appsTgf')), h('ul', { class: 'list' }, ap.tgf.map((x) => h('li', {}, '🎤', x.name + ' · ' + (pos[x.position] || x.position), h('span', { class: 'dim' }, duration(Date.now() - x.at)))))] : null);
  const bd = st.birthdays;
  const months = LANG ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['jan.', 'febr.', 'márc.', 'ápr.', 'máj.', 'jún.', 'júl.', 'aug.', 'szept.', 'okt.', 'nov.', 'dec.'];
  const bdPanel = h('div', { class: 'panel pad' }, h('h3', {}, t('bdTitle')),
    bd.upcoming.length ? h('ul', { class: 'list' }, bd.upcoming.map((b) => h('li', {}, '🎂', b.name + ' · ' + months[b.m - 1] + ' ' + b.d + (LANG ? '' : '.'), h('span', { class: 'dim' }, b.left === 0 ? t('bdToday') : t('bdIn', { n: b.left })))))
      : h('p', { class: 'hint' }, t('bdEmpty')));
  const sf = st.staff;
  const staffPanel = h('div', { class: 'panel pad' }, h('h3', {}, t('staffTitle')),
    sf.top.length ? h('ul', { class: 'list' }, sf.top.map((x, i) => h('li', {}, MEDALS[i], x.name, h('span', { class: 'dim' }, '🎫 ' + x.closed + ' · 🙋 ' + x.claimed + ' · ⚠️ ' + x.warns))))
      : h('p', { class: 'hint' }, t('staffNone')),
    sf.total ? h('p', { class: 'hint' }, t('staffInactive', { n: sf.inactive, t: sf.total })) : null,
    st.afk.length ? h('p', { class: 'hint' }, t('afkNow', { names: st.afk.map((a) => a.name).join(', ') })) : null);
  return [floorsPanel, appsPanel, bdPanel, staffPanel];
}

function overview() {
  const st = STATS;
  if (!st) return h('p', { class: 'dim' }, '…');
  const playing = st.games.reduce((sum, g) => sum + g.players, 0);
  const sky = h('section', { class: 'skyline' },
    h('p', { class: 'hello' }, greeting()),
    h('h1', {}, st.guild ? st.guild.name : META.guild.name),
    h('p', { class: 'status' }, h('span', { class: 'light' + (st.bot.online ? ' on' : '') }), (st.bot.online ? t('botOn') : t('botOff')) + '. ',
      st.bot.online ? t('statusLine', { ping: st.bot.ping, uptime: duration(st.bot.uptime), mem: st.bot.memoryMb }) : ''),
    META.gameFeatures ? skyline(st) : floorsSkyline(st),
    META.gameFeatures ? h('div', { class: 'legend' }, st.games.slice(0, 5).map((g) => h('div', {}, h('b', {}, String(g.players)), h('span', { 'aria-hidden': 'true' }, g.emoji), h('span', {}, g.label)))) : floorsLegend(st));
  const parts = [sky];
  if (META.startupError) parts.push(h('div', { class: 'note bad' }, t('rescue')));
  if (!META.pm2) parts.push(h('div', { class: 'note' }, t('noPm2')));
  if (st.lockdown) parts.push(h('div', { class: 'note bad' }, t('lockdown')));
  if (!META.gameFeatures) { if (st.floors) parts.push(h('p', { class: 'dim', style: 'margin-bottom:14px' }, st.floors.enabled ? t('floorsLine', { n: st.floors.ranked, v: st.floors.inVoice }) : t('floorsOff'))); } else if (!st.presenceOn) parts.push(h('div', { class: 'note calm' }, h('p', {}, t('presenceOff')), h('div', { class: 'actions' }, h('button', { class: 'btn ghost small', onclick: () => go('extras') }, t('openNowPlaying')))));
  else parts.push(h('p', { class: 'dim', style: 'margin-bottom:14px' }, playing ? t('playingNow', { n: playing }) : t('nobodyPlays')));

  const num = (value, label, icon) => h('div', { class: 'number' }, h('i', { 'aria-hidden': 'true' }, icon), h('b', {}, value === null || value === undefined ? '–' : String(value)), h('span', {}, label));
  parts.push(lanCard(true));
  if (st.phone) parts.push(phoneCard(st.phone));
  parts.push(h('div', { class: 'numbers' }, num(st.guild && st.guild.members, t('members'), '👥'), num(st.guild && st.guild.online, t('online'), '🟢'), num(st.guild && st.guild.boosts, t('boosts'), '💎'), num(st.version, t('version'), '🏷️')));

  const tk = st.tickets;
  const ticketPanel = h('div', { class: 'panel pad' }, h('h3', {}, t('tickets')),
    tk.opened ? [h('p', { class: 'big' }, tk.opened + ' ' + t('opened') + ', ' + tk.closed + ' ' + t('closed')), tk.averageCloseMs ? h('p', { class: 'hint' }, t('avgClose', { t: duration(tk.averageCloseMs) })) : null]
      : h('p', { class: 'hint' }, t('noTickets')));
  const nextIn = st.bump.nextAt - Date.now();
  const bumpPanel = h('div', { class: 'panel pad' }, h('h3', {}, t('bump')),
    h('p', { class: 'big' }, nextIn > 0 ? t('bumpIn', { t: duration(nextIn) }) : t('bumpNow')),
    h('p', { class: 'hint' }, t('bumpTotal', { n: st.bump.total }) + (st.bump.last ? ', ' + t('bumpLast', { name: st.bump.last }) : '')));
  const caseNames = T.caseNames[LANG];
  const modPanel = h('div', { class: 'panel pad' }, h('h3', {}, t('mod')), h('p', { class: 'hint' }, t('modWeek', { n: st.cases.week })),
    st.cases.recent.length ? h('ul', { class: 'list' }, st.cases.recent.map((c) => h('li', {}, h('b', {}, '#' + c.id), (caseNames[c.type] || c.type) + ': ' + c.user, h('span', { class: 'dim' }, duration(Date.now() - c.time)))))
      : h('p', { class: 'hint' }, t('noCases')));
  const medals = ['🥇', '🥈', '🥉'];
  const invitePanel = h('div', { class: 'panel pad' }, h('h3', {}, t('invites')),
    st.invites.length ? h('ul', { class: 'list' }, st.invites.map((x, i) => h('li', {}, medals[i], x.name, h('span', { class: 'dim' }, String(x.count)))))
      : h('p', { class: 'hint' }, t('noInvites')));
  parts.push(h('div', { class: 'duo', style: 'margin-bottom:14px' }, memberTrend(st.history), ticketTrend(st.ticketDays)));
  parts.push(h('div', { style: 'margin-bottom:14px' }, heatmapCard()));
  if (st.floors) parts.push(h('div', { class: 'duo', style: 'margin-bottom:14px' }, ...penthousePanels(st)));
  parts.push(h('div', { class: 'duo' }, ticketPanel, bumpPanel, modPanel, invitePanel));
  return h('div', {}, parts);
}

// ---- Grafikonok ----
const dateFmt = () => new Intl.DateTimeFormat(LANG ? 'en-GB' : 'hu-HU', { month: 'short', day: 'numeric' });
const shortDate = (key) => dateFmt().format(new Date(key + 'T12:00:00'));

function memberTrend(history) {
  const points = (history || []).filter((p) => typeof p.members === 'number');
  const panel = h('div', { class: 'panel pad' }, h('h3', {}, t('memberChart')));
  if (points.length < 2) { panel.append(h('p', { class: 'hint' }, t('memberChartEmpty'))); return panel; }
  const diff = points[points.length - 1].members - points[0].members;
  panel.append(h('p', { class: 'trend' }, t('change30', { d: (diff > 0 ? '+' : '') + diff, n: points.length - 1 })));
  const W = 300; const H = 140; const pad = 8;
  const values = points.map((p) => p.members);
  let min = Math.min(...values); let max = Math.max(...values);
  if (min === max) { min -= 1; max += 1; }
  const x = (i) => (i / (points.length - 1)) * W;
  const y = (v) => pad + (1 - (v - min) / (max - min)) * (H - pad * 2);
  const line = points.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.members).toFixed(1)).join(' ');
  const svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'none', role: 'img', 'aria-label': t('memberChart') });
  svg.append(s('line', { x1: 0, x2: W, y1: H, y2: H, stroke: '#2e2a48', 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' }));
  svg.append(s('path', { d: line, fill: 'none', stroke: '#a855f7', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }));
  const cross = s('line', { y1: 0, y2: H, stroke: '#a1a1b5', 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke', opacity: 0 });
  svg.append(cross);
  const knob = h('div', { class: 'knob', hidden: true });
  const tip = h('div', { class: 'tip', hidden: true });
  const wrap = h('div', { class: 'chart' }, svg, knob, tip, h('div', { class: 'axis' }, h('span', {}, shortDate(points[0].date) + ': ' + values[0]), h('span', {}, shortDate(points[points.length - 1].date) + ': ' + values[values.length - 1])));
  const show = (clientX) => {
    const box = svg.getBoundingClientRect();
    const i = Math.max(0, Math.min(points.length - 1, Math.round(((clientX - box.left) / box.width) * (points.length - 1))));
    const px = (x(i) / W) * box.width; const py = (y(points[i].members) / H) * box.height;
    cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('opacity', 0.6);
    knob.hidden = false; knob.style.left = px + 'px'; knob.style.top = py + 'px';
    tip.hidden = false; tip.style.left = Math.max(40, Math.min(box.width - 40, px)) + 'px'; tip.style.top = py - 8 + 'px';
    tip.textContent = shortDate(points[i].date) + ': ' + points[i].members + ' ' + t('members');
  };
  const hide = () => { knob.hidden = true; tip.hidden = true; cross.setAttribute('opacity', 0); };
  svg.addEventListener('pointermove', (e) => show(e.clientX));
  svg.addEventListener('pointerdown', (e) => show(e.clientX));
  svg.addEventListener('pointerleave', hide);
  panel.append(wrap);
  return panel;
}

function ticketTrend(days) {
  const list = days || [];
  const max = Math.max(1, ...list.map((d) => d.count));
  const tip = h('div', { class: 'tip', hidden: true });
  const bars = h('div', { class: 'bars', role: 'img', 'aria-label': t('ticketChart') });
  list.forEach((d) => {
    const label = t('ticketsOn', { d: shortDate(d.date), n: d.count });
    const btn = h('button', { type: 'button', class: d.count ? '' : 'zero', 'aria-label': label }, h('i', { style: 'height:' + Math.max(2, (d.count / max) * 100) + '%' }));
    const show = () => { const box = bars.getBoundingClientRect(); const b = btn.getBoundingClientRect(); tip.hidden = false; tip.textContent = label; tip.style.left = Math.max(60, Math.min(box.width - 60, b.left - box.left + b.width / 2)) + 'px'; tip.style.top = (b.bottom - box.top) - (d.count / max) * 120 - 8 + 'px'; };
    btn.addEventListener('pointerenter', show); btn.addEventListener('focus', show); btn.addEventListener('click', show);
    btn.addEventListener('pointerleave', () => { tip.hidden = true; }); btn.addEventListener('blur', () => { tip.hidden = true; });
    bars.append(btn);
  });
  const total = list.reduce((sum, d) => sum + d.count, 0);
  return h('div', { class: 'panel pad' }, h('h3', {}, t('ticketChart')), h('p', { class: 'trend' }, t('change30', { d: total, n: list.length })),
    h('div', { class: 'chart' }, bars, tip, list.length ? h('div', { class: 'axis' }, h('span', {}, shortDate(list[0].date)), h('span', {}, shortDate(list[list.length - 1].date))) : null));
}

// ---- Bejelentés: embed-szerkesztő élő előnézettel ----
const EMB_TEMPLATES = {
  event: { title: '🎉 Esemény ma este 20:00-kor!', text: '**Mi lesz?** Közös VC, nyereményjáték és zene.\n**Hol?** 🛁︱Jacuzzi\n\nGyere el, és hozd a barátaidat is! 💜', color: '#ec4899', fields: [{ name: '🏆 Nyeremény', value: 'Penthouse pulcsi', inline: true }, { name: '⏰ Kezdés', value: '20:00', inline: true }], footer: 'Penthouse Events', timestamp: true },
  update: { title: '📢 Frissítés', text: '+ Új funkció\n+ Javítások\n\nKöszönjük, hogy itt vagy! ✨', color: '#a855f7', footer: 'Penthouse', timestamp: true },
  drop: { title: '🔥 LIMITED DROP', text: '**Csak 10 darab!** Ha elfogy, nincs több.\nRendeléshez nyiss ticketet. 🛍️', color: '#f5b947', fields: [{ name: '💰 Ár', value: '2 990 Ft', inline: true }, { name: '📦 Készlet', value: '10 db', inline: true }] },
  rules: { title: '📜 Szabályok', text: '**1.** Tiszteld a többieket.\n**2.** Nincs spam és reklám.\n**3.** Nincs NSFW.\n\nA szabályszegés figyelmeztetéssel jár.', color: '#22d3ee', footer: 'Penthouse csapat' },
};
function announceView() {
  const data = { channelId: '', title: '', text: '', pingRoleId: '', color: '#a855f7', fields: [], buttons: [] };
  const pv = preview(data);
  const refresh = () => pv.update(data);
  const textEl = h('textarea', { maxlength: 4000, style: 'min-height:140px', 'aria-label': t('annText'), placeholder: t('annText'), oninput: (e) => { data.text = e.target.value; refresh(); } });
  const titleEl = h('input', { type: 'text', maxlength: 256, placeholder: t('annTitle'), 'aria-label': t('annTitle'), oninput: (e) => { data.title = e.target.value; refresh(); } });
  const extrasSlot = h('div');
  const colorSlot = h('div');
  const redraw = () => { titleEl.value = data.title || ''; textEl.value = data.text || ''; colorSlot.replaceChildren(colorPicker(data, refresh)); extrasSlot.replaceChildren(embedExtras(data, refresh)); refresh(); };
  const templates = h('div', { class: 'chips' }, Object.entries(T.embTpl[LANG]).map(([id, label]) => h('button', { class: 'chip', type: 'button', onclick: () => {
    Object.assign(data, { image: '', thumbnail: '', footer: '', author: '', url: '', timestamp: false, fields: [], buttons: [] }, JSON.parse(JSON.stringify(EMB_TEMPLATES[id])));
    redraw(); if (extrasSlot.firstChild && (data.fields.length || data.footer)) extrasSlot.firstChild.open = true;
  } }, label)));
  let armed = null;
  const sendBtn = h('button', { class: 'btn', type: 'button', onclick: async () => {
    if (!data.channelId || !(data.text.trim() || data.title.trim() || data.image)) { toast(t('annMissing'), true); return; }
    if (!armed) { sendBtn.textContent = t('sendSure'); armed = setTimeout(() => { armed = null; sendBtn.textContent = t('annSend'); }, 3000); return; }
    clearTimeout(armed); armed = null; sendBtn.textContent = t('annSend'); sendBtn.disabled = true;
    try { await api('/api/announce', data); toast(t('annSent')); confetti(); } catch (e) { toast(t('sendFail'), true); }
    sendBtn.disabled = false;
  } }, t('annSend'));
  const lab = (text, el) => h('label', { style: 'display:block' }, h('span', { class: 'hint', style: 'display:block;margin:0 0 4px' }, text), el);
  redraw();
  return h('div', {}, h('div', { class: 'note calm' }, richText(t('annIntro'))),
    h('div', { class: 'item' },
      h('div', {}, h('span', { class: 'hint', style: 'display:block;margin:0 0 6px' }, t('embTemplates')), templates),
      h('div', { class: 'two' }, lab(t('annChannel'), channelSelect('text', '', (v) => { data.channelId = v; })), lab(t('schPing'), roleSelect('', (v) => { data.pingRoleId = v; refresh(); }))),
      titleEl, textEl,
      h('div', {}, h('span', { class: 'hint', style: 'display:block;margin:0 0 6px' }, t('annColor')), colorSlot),
      extrasSlot,
      h('div', { class: 'sticky-pv' }, pv.el),
      h('div', { class: 'actions', style: 'margin:0' }, sendBtn)));
}

// ---- Tagkereső ----
function membersView() {
  const results = h('div', { class: 'people', 'aria-live': 'polite' });
  const area = h('div');
  let timer = null; let lastQuery = '';
  const input = h('input', { type: 'text', placeholder: t('memSearch'), 'aria-label': t('memSearch'), autocomplete: 'off', oninput: (e) => {
    clearTimeout(timer);
    const q = e.target.value.trim();
    timer = setTimeout(async () => {
      lastQuery = q;
      if (!q) { results.replaceChildren(); return; }
      try {
        const { list } = await api('/api/members?q=' + encodeURIComponent(q));
        if (q !== lastQuery) return;
        results.replaceChildren(...(list.length ? list.map((m) => h('button', { class: 'person', type: 'button', onclick: () => openMember(m.id) },
          m.avatar ? h('img', { src: m.avatar, alt: '' }) : h('div', { class: 'pf' }), h('span', {}, m.name, h('small', {}, '@' + m.username))))
          : [h('p', { class: 'hint' }, t('memNone'))]));
      } catch (e) { results.replaceChildren(h('p', { class: 'hint' }, t('error'))); }
    }, 350);
  } });
  const searchBox = h('div', {}, h('div', { class: 'note calm' }, t('memIntro')), input, results);
  const openMember = async (id) => {
    let m;
    try { m = await api('/api/member?id=' + encodeURIComponent(id)); } catch (e) { toast(t('error'), true); return; }
    const caseNames = T.caseNames[LANG];
    const fact = (label, value) => h('div', {}, h('span', {}, label), value);
    area.replaceChildren(h('div', {},
      h('div', { class: 'actions', style: 'margin:0 0 12px' }, h('button', { class: 'btn ghost small', type: 'button', onclick: () => { area.replaceChildren(searchBox); input.focus(); } }, '← ' + t('memBack'))),
      h('div', { class: 'panel pad' },
        h('div', { class: 'profile' }, m.avatar ? h('img', { src: m.avatar, alt: '' }) : h('div', { class: 'pf' }),
          h('div', {}, h('h3', {}, m.name), h('p', { class: 'dim' }, '@' + m.username),
            h('div', { class: 'badges' }, m.bot ? h('span', { class: 'badge' }, 'BOT') : null, m.inServer ? null : h('span', { class: 'badge bad' }, t('notInServer')),
              m.timeoutUntil ? h('span', { class: 'badge bad' }, t('timeout') + ': ' + duration(m.timeoutUntil - Date.now())) : null,
              m.warnings ? h('span', { class: 'badge warn' }, '⚠️ ' + m.warnings) : null))),
        h('div', { class: 'facts' },
          fact(t('joined'), m.joinedAt ? t('ago', { t: duration(Date.now() - m.joinedAt) }) : '–'),
          fact(t('account'), m.createdAt ? duration(Date.now() - m.createdAt) : '–'),
          fact(t('invitedBy'), m.invitedBy || t('unknown')),
          fact(t('invitedCount'), String(m.invited)),
          fact(t('warnings'), String(m.warnings))),
        h('h3', { style: 'margin-top:6px' }, t('roles')),
        m.roles.length ? h('div', { class: 'chips', style: 'margin-top:8px' }, m.roles.map((r) => h('span', { class: 'chip', style: 'cursor:default' }, h('span', { class: 'dot', style: 'background:' + roleColor(r) }), r.name))) : h('p', { class: 'hint' }, t('noRoles')),
        timelineBlock(m),
        h('h3', { style: 'margin-top:16px' }, t('history2')),
        m.cases.length ? h('ul', { class: 'list' }, m.cases.map((c) => h('li', {}, h('b', {}, '#' + c.id), (caseNames[c.type] || c.type) + (c.reason ? ': ' + c.reason : ''), h('span', { class: 'dim' }, duration(Date.now() - c.time)))))
          : h('p', { class: 'hint' }, t('clean')))));
    window.scrollTo(0, 0);
  };
  area.append(searchBox);
  setTimeout(() => input.focus(), 50);
  return area;
}

// Napló-kereső: szint, ticketek, rendelések, pontok, automod, jelentkezés, szülinap, AFK és idővonal egy helyen.
function timelineBlock(m) {
  const months = T.months[LANG];
  const kinds = T.tlKinds[LANG];
  const chip = (text) => h('span', { class: 'chip', style: 'cursor:default' }, text);
  const lv = m.level;
  const fmt = new Intl.DateTimeFormat(LANG ? 'en-GB' : 'hu-HU', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  return h('div', { class: 'tl' }, h('h3', { style: 'margin-top:16px' }, t('tlTitle')),
    h('div', { class: 'numbers tlnums' },
      h('div', { class: 'number' }, h('i', {}, '🏙️'), h('b', {}, lv ? String(lv.level) : '0'), h('span', {}, lv ? lv.floor[LANG] + ' · ' + t('tlRank', { n: lv.rank }) : t('tlLevel'))),
      h('div', { class: 'number' }, h('i', {}, '🎫'), h('b', {}, String(m.tickets || 0)), h('span', {}, t('tlTickets'))),
      h('div', { class: 'number' }, h('i', {}, '🛍️'), h('b', {}, String(m.orders ? m.orders.count : 0)), h('span', {}, t('tlOrders') + (m.orders && m.orders.spent ? ' · ' + Number(m.orders.spent).toLocaleString('hu-HU') + ' ' + m.orders.currency : ''))),
      h('div', { class: 'number' }, h('i', {}, '🎖️'), h('b', {}, String(m.points || 0)), h('span', {}, t('tlPoints')))),
    h('div', { class: 'chips', style: 'margin:10px 0' },
      lv ? chip('💬 ' + t('tlMsgs', { n: lv.messages })) : null, lv ? chip('🎙️ ' + t('tlVoice', { n: lv.voiceMinutes })) : null,
      m.automod ? chip('🧹 ' + t('tlAutomod') + ': ' + m.automod) : null,
      m.application ? chip(T.tlApp[LANG][m.application]) : null,
      m.birthday ? chip(t('tlBirthday') + ': ' + months[m.birthday.m - 1] + ' ' + m.birthday.d + (LANG ? '' : '.')) : null,
      m.afk ? chip(t('tlAfk') + (m.afk.reason ? ': ' + m.afk.reason : '')) : null),
    h('h4', {}, t('tlEvents')),
    m.timeline && m.timeline.length ? h('ul', { class: 'list timeline' }, m.timeline.map((e) => h('li', {}, h('b', {}, kinds[e.kind] || e.kind), h('span', {}, e.text), h('span', { class: 'dim' }, fmt.format(e.time))))) : h('p', { class: 'hint' }, t('tlEmpty')));
}

// ---- Rangmenü-készítő ----
function roleMenusView() {
  const root = h('div', {});
  let menus = [];
  const load = async () => {
    try { menus = (await api('/api/rolemenus')).list; } catch (e) { menus = []; }
    draw();
  };
  const editor = (menu, isNew) => {
    const data = JSON.parse(JSON.stringify(menu));
    const pv = preview({});
    const refresh = () => pv.update({ ...data, buttons: data.buttons.map((b) => { const r = META.guild.roles.find((x) => x.id === b.roleId); return { ...b, label: b.label || (r ? r.name : '?') }; }) });
    const btnRows = h('div', { class: 'rows' });
    const drawBtns = () => btnRows.replaceChildren(...data.buttons.map((b, i) => h('div', { class: 'row rmrow' },
      h('input', { type: 'text', value: b.emoji, maxlength: 40, placeholder: '🎨', 'aria-label': 'Emoji', class: 'emo', oninput: (e) => { b.emoji = e.target.value; refresh(); } }),
      roleSelect(b.roleId, (v) => { b.roleId = v; refresh(); }),
      h('input', { type: 'text', value: b.label, maxlength: 80, placeholder: t('rmLabel'), 'aria-label': t('rmLabel'), oninput: (e) => { b.label = e.target.value; refresh(); } }),
      h('select', { 'aria-label': 'Style', onchange: (e) => { b.style = e.target.value; refresh(); } }, Object.entries(T.rmStyles[LANG]).map(([k, v]) => h('option', { value: k, selected: b.style === k }, v))),
      h('button', { class: 'btn ghost small', type: 'button', onclick: () => { data.buttons.splice(i, 1); drawBtns(); refresh(); } }, '✕'))));
    drawBtns(); refresh();
    const pub = h('button', { class: 'btn', type: 'button', onclick: async () => {
      if (!data.channelId || !data.buttons.some((b) => b.roleId)) { toast(t('rmNeed'), true); return; }
      pub.disabled = true;
      try {
        const r = await api('/api/rolemenus/publish', { menu: data });
        toast(t('rmPosted')); confetti();
        if (r.tooHigh && r.tooHigh.length) setTimeout(() => toast(t('rmTooHigh', { names: r.tooHigh.join(', ') }), true), 900);
        load();
      } catch (e) { pub.disabled = false; toast(t('sendFail'), true); }
    } }, data.messageId ? t('rmUpdate') : t('rmPublish'));
    let armed = null;
    const del = isNew ? null : h('button', { class: 'btn danger small', type: 'button', onclick: async () => {
      if (!armed) { del.textContent = t('pRemoveSure'); armed = setTimeout(() => { armed = null; del.textContent = t('rmDelete'); }, 3000); return; }
      try { await api('/api/rolemenus/remove', { id: data.id }); toast(t('rmDeleted')); load(); } catch (e) { toast(t('error'), true); }
    } }, t('rmDelete'));
    const ch = META.guild.channels.find((c) => c.id === data.channelId);
    return h('details', { class: 'item rmenu', open: isNew },
      h('summary', {}, h('b', {}, (data.title || t('rmNew'))), h('span', { class: 'dim' }, data.messageId && ch ? ' · ' + t('rmOn', { c: ch.name }) : ''), h('span', { class: 'rmcount' }, '🎛️ ' + data.buttons.length)),
      h('div', { class: 'two' }, h('label', {}, h('span', { class: 'hint', style: 'display:block;margin:0 0 4px' }, t('rmChannel')), channelSelect('text', data.channelId, (v) => { data.channelId = v; })),
        h('label', { class: 'toggle', style: 'align-self:end;padding-bottom:10px' }, h('input', { type: 'checkbox', role: 'switch', checked: data.single, onchange: (e) => { data.single = e.target.checked; } }), h('span', {}, t('rmSingle')))),
      h('input', { type: 'text', value: data.title, maxlength: 256, placeholder: t('annTitle'), 'aria-label': t('annTitle'), oninput: (e) => { data.title = e.target.value; refresh(); } }),
      h('textarea', { maxlength: 4000, placeholder: t('annText'), 'aria-label': t('annText'), oninput: (e) => { data.text = e.target.value; refresh(); } }, data.text),
      colorPicker(data, refresh),
      h('h4', {}, t('rmButtons')), btnRows,
      h('div', { class: 'actions', style: 'margin:0' }, h('button', { class: 'btn ghost small', type: 'button', onclick: () => { if (data.buttons.length >= 25) return; data.buttons.push({ roleId: '', label: '', emoji: '', style: 'secondary' }); drawBtns(); } }, t('rmAddBtn'))),
      pv.el,
      h('div', { class: 'actions', style: 'margin:0' }, pub, del));
  };
  const draw = () => {
    root.replaceChildren(h('div', { class: 'note calm' }, t('rmIntro')),
      ...(menus.length ? menus.map((m) => editor(m, false)) : [h('div', { class: 'pempty' }, h('b', {}, '🎛️'), h('p', {}, t('rmEmpty')))]),
      h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: (e) => {
        const fresh = editor({ id: '', channelId: '', messageId: '', title: '🎨 Válassz színt!', text: 'Nyomd meg a gombot, és megkapod a rangot. Újra megnyomva leveszi.\nPress a button to get the role, press again to remove it.', color: '#a855f7', single: false, buttons: [{ roleId: '', label: '', emoji: '💜', style: 'secondary' }] }, true);
        e.target.closest('.actions').before(fresh); fresh.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } }, '+ ' + t('rmNew'))));
    animateIn(root);
  };
  root.append(h('div', { class: 'pempty' }, h('b', {}, '⏳')));
  load();
  return root;
}

// ---- Biztonsági mentés ----
function backupView() {
  const file = h('input', { type: 'file', accept: 'application/json,.json', 'aria-label': t('restoreFile'), onchange: async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    let data;
    try { data = JSON.parse(await f.text()); } catch (err) { toast(t('badFile'), true); return; }
    try {
      const r = await api('/api/restore', { data });
      toast(t('restored', { s: r.settings, c: r.commands, m: r.schedules }));
      setTimeout(() => location.reload(), 2500);
    } catch (err) { toast(t('badFile'), true); }
  } });
  return h('div', {}, h('div', { class: 'note calm' }, t('backupIntro')),
    h('div', { class: 'actions' }, h('a', { class: 'btn', href: '/api/backup', download: '' }, t('download')), h('span', { class: 'btn ghost file-btn' }, t('restoreFile'), file)),
    h('div', { class: 'note', style: 'margin-top:18px' }, '📱 ' + t('install')));
}

// ---- Listaszerkesztők (parancsok, időzített üzenetek) ----
function listEditor({ items, intro, empty, newLabel, saveLabel, makeItem, render, save, top }) {
  let list = items.map((x) => ({ ...x }));
  let dirty = false;
  const listeners = [];
  const box = h('div');
  const saveBtn = h('button', { class: 'btn', type: 'button', disabled: true, onclick: async () => {
    saveBtn.disabled = true;
    try { const r = await save(list); list = r.list.map((x) => ({ ...x })); dirty = false; draw(); toast(t('saved')); } catch (e) { saveBtn.disabled = false; toast(t('error'), true); }
  } }, saveLabel);
  const changed2 = () => listeners.forEach((fn) => fn(list));
  const touch = () => { dirty = true; saveBtn.disabled = false; changed2(); };
  const draw = () => {
    box.replaceChildren(...(list.length ? list.map((item, index) => render(item, (patch) => { list[index] = { ...list[index], ...patch }; touch(); }, () => { list.splice(index, 1); touch(); draw(); }))
      : [h('div', { class: 'panel empty' }, empty)]));
    saveBtn.disabled = !dirty;
    changed2();
  };
  const add = (item) => { list.push(item); touch(); draw(); const last = box.lastElementChild; if (last) { last.scrollIntoView({ behavior: 'smooth', block: 'center' }); last.classList.add('flash'); const inp = last.querySelector('textarea,input[type=text]'); if (inp) inp.focus({ preventScroll: true }); } };
  const head = top ? top({ list: () => list, add, onChange: (fn) => listeners.push(fn) }) : null;
  draw();
  window.onbeforeunload = () => (dirty || changed().length ? true : undefined);
  return h('div', {}, h('div', { class: 'note calm' }, intro), head, box,
    h('div', { class: 'actions' }, h('button', { class: 'btn ghost', type: 'button', onclick: () => add(makeItem()) }, '+ ' + newLabel), saveBtn));
}

function commandsView() {
  return listEditor({
    items: META.commands, intro: t('cmdIntro'), empty: t('cmdEmpty'), newLabel: t('newCommand'), saveLabel: t('saveCommands'),
    makeItem: () => ({ name: '', title: '', response: '', private: false }),
    save: (list) => api('/api/commands', { list }).then((r) => { META.commands = r.list; return r; }),
    render: (item, update, remove) => {
      const pv = preview({ title: item.title, text: item.response });
      const refresh = () => pv.update({ title: item.title, text: item.response });
      return h('div', { class: 'item' },
        h('div', { class: 'head' }, h('label', {}, h('span', { class: 'sr' }, t('cmdName')), h('input', { type: 'text', value: item.name, maxlength: 32, placeholder: t('cmdName') + ' (' + t('cmdNameHint') + ')', autocapitalize: 'none', oninput: (e) => { e.target.value = e.target.value.toLowerCase().replace(/\s+/g, '-'); item.name = e.target.value; update({ name: item.name }); } })),
          h('button', { class: 'btn danger small', type: 'button', onclick: remove }, t('remove'))),
        h('input', { type: 'text', value: item.title, maxlength: 100, placeholder: t('cmdTitle'), 'aria-label': t('cmdTitle'), oninput: (e) => { item.title = e.target.value; update({ title: item.title }); refresh(); } }),
        h('textarea', { maxlength: 2000, placeholder: t('cmdText'), 'aria-label': t('cmdText'), oninput: (e) => { item.response = e.target.value; update({ response: item.response }); refresh(); } }, item.response),
        h('label', { class: 'toggle' }, h('input', { type: 'checkbox', role: 'switch', checked: item.private, onchange: (e) => update({ private: e.target.checked }) }), h('span', {}, t('cmdPrivate'))),
        pv.el);
    },
  });
}

// Naptár: a hónap napjain látszik, mikor milyen heti vagy egyszeri üzenet megy ki.
const pad2 = (n) => String(n).padStart(2, '0');
const isoDay = (d) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
function scheduleCalendar(ctl) {
  const today = new Date();
  let cursor = new Date(today.getFullYear(), today.getMonth(), 1);
  let picked = isoDay(today);
  const box = h('div', { class: 'panel pad cal' });
  const itemsOn = (date) => {
    const wd = new Date(date + 'T12:00:00').getDay();
    return ctl.list().filter((it) => it.enabled !== false && (it.date ? it.date === date : (it.days || []).includes(wd)))
      .sort((a, b) => String(a.time).localeCompare(String(b.time)));
  };
  const draw = () => {
    const y = cursor.getFullYear(); const mo = cursor.getMonth();
    const first = (new Date(y, mo, 1).getDay() + 6) % 7; // hétfővel kezd
    const daysIn = new Date(y, mo + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < first; i += 1) cells.push(h('span', { class: 'cd empty' }));
    for (let d = 1; d <= daysIn; d += 1) {
      const date = y + '-' + pad2(mo + 1) + '-' + pad2(d);
      const its = itemsOn(date);
      cells.push(h('button', { type: 'button', class: 'cd' + (date === isoDay(today) ? ' today' : '') + (date === picked ? ' on' : '') + (its.length ? ' has' : ''), onclick: () => { picked = date; draw(); } },
        h('b', {}, String(d)), h('span', { class: 'dots' }, its.slice(0, 4).map((it) => h('i', { class: it.date ? 'once' : 'weekly', style: it.color && /^#/.test(it.color) ? 'background:' + it.color : null })))));
    }
    const its = itemsOn(picked);
    const pd = new Date(picked + 'T12:00:00');
    const label = LANG ? pd.toLocaleDateString('en-GB', { weekday: 'long', month: 'long', day: 'numeric' }) : pd.toLocaleDateString('hu-HU', { month: 'long', day: 'numeric', weekday: 'long' });
    box.replaceChildren(
      h('div', { class: 'calhead' }, h('button', { class: 'btn ghost small', type: 'button', 'aria-label': '‹', onclick: () => { cursor = new Date(y, mo - 1, 1); draw(); } }, '‹'),
        h('h3', {}, t('calTitle') + ' · ' + y + '. ' + T.months[LANG][mo]),
        h('button', { class: 'btn ghost small', type: 'button', 'aria-label': '›', onclick: () => { cursor = new Date(y, mo + 1, 1); draw(); } }, '›')),
      h('div', { class: 'calgrid' }, [1, 2, 3, 4, 5, 6, 0].map((d) => h('span', { class: 'cw' }, T.days[LANG][d])), cells),
      h('div', { class: 'calday' }, h('h4', {}, label),
        its.length ? h('ul', { class: 'list' }, its.map((it) => h('li', {}, h('b', {}, it.time), h('span', {}, (it.title || it.text || '').slice(0, 60)), h('span', { class: 'dim' }, it.date ? t('calOnce') : t('calWeekly'))))) : h('p', { class: 'hint' }, t('calNone')),
        picked >= isoDay(today) ? h('div', { class: 'actions', style: 'margin:10px 0 0' }, h('button', { class: 'btn small', type: 'button', onclick: () => ctl.add({ enabled: true, channelId: '', date: picked, days: [], time: '20:00', title: '', text: '', pingRoleId: '', color: '#a855f7' }) }, t('calNewOn', { d: label }))) : null));
  };
  ctl.onChange(() => draw());
  draw();
  return box;
}

function schedulesView() {
  return listEditor({
    items: META.schedules, intro: t('schIntro'), empty: t('schEmpty'), newLabel: t('newSchedule'), saveLabel: t('saveSchedules'),
    top: scheduleCalendar,
    makeItem: () => ({ enabled: true, channelId: '', days: [5], date: '', time: '20:00', title: '', text: '', pingRoleId: '', color: '#a855f7' }),
    save: (list) => api('/api/schedules', { list }).then((r) => { META.schedules = r.list; return r; }),
    render: (item, update, remove) => {
      const days = new Set(item.days || []);
      const pv = preview(item);
      const patch = (p) => { Object.assign(item, p); update(p); pv.update(item); };
      const once = () => Boolean(item.date);
      const dayRow = h('div', { class: 'days', role: 'group' }, [1, 2, 3, 4, 5, 6, 0].map((d) => {
        const lab = h('label', { class: days.has(d) ? 'on' : '' }, h('input', { type: 'checkbox', checked: days.has(d), onchange: (e) => { if (e.target.checked) days.add(d); else days.delete(d); lab.classList.toggle('on', e.target.checked); patch({ days: [...days] }); } }), T.days[LANG][d]);
        return lab;
      }));
      const dateIn = h('input', { type: 'date', value: item.date || isoDay(new Date()), 'aria-label': t('schDate'), oninput: (e) => patch({ date: e.target.value }) });
      const whenSlot = h('div');
      const seg = h('div', { class: 'seg' });
      const drawWhen = () => {
        seg.replaceChildren(...[['weekly', t('calWeekly')], ['once', t('calOnce')]].map(([id, label]) => h('button', { type: 'button', class: (id === 'once') === once() ? 'on' : '', onclick: () => {
          if (id === 'once') patch({ date: dateIn.value || isoDay(new Date()), days: [] });
          else { if (!days.size) days.add(5); patch({ date: '', days: [...days] }); dayRow.querySelectorAll('label').forEach((l, i) => { const d = [1, 2, 3, 4, 5, 6, 0][i]; l.classList.toggle('on', days.has(d)); l.querySelector('input').checked = days.has(d); }); }
          drawWhen();
        } }, label)));
        whenSlot.replaceChildren(once() ? dateIn : dayRow);
      };
      drawWhen();
      const sentAlready = once() && item.date < isoDay(new Date());
      let armed = null;
      const sendBtn = h('button', { class: 'btn ghost small', type: 'button', onclick: async () => {
        if (!armed) { sendBtn.textContent = t('sendSure'); armed = setTimeout(() => { armed = null; sendBtn.textContent = t('sendNow'); }, 3000); return; }
        clearTimeout(armed); armed = null; sendBtn.textContent = t('sendNow'); sendBtn.disabled = true;
        try { await api('/api/schedules/send', { item }); toast(t('sent')); } catch (e) { toast(t('sendFail'), true); }
        sendBtn.disabled = false;
      } }, t('sendNow'));
      const refreshPv = () => { update({ fields: item.fields || [], buttons: item.buttons || [] }); pv.update(item); };
      const extrasProxy = new Proxy(item, { set: (o, k, v) => { o[k] = v; update({ [k]: v }); return true; } });
      return h('div', { class: 'item' + (sentAlready ? ' past' : '') },
        h('div', { class: 'head' }, h('label', { class: 'toggle' }, h('input', { type: 'checkbox', role: 'switch', checked: item.enabled !== false, onchange: (e) => patch({ enabled: e.target.checked }) }), h('span', {}, t('schOn') + (sentAlready ? ' · ' + t('schSent') : ''))),
          h('button', { class: 'btn danger small', type: 'button', onclick: remove }, t('remove'))),
        h('div', { class: 'two' },
          h('label', {}, h('span', { class: 'hint', style: 'display:block;margin:0 0 4px' }, t('schChannel')), channelSelect('text', item.channelId, (v) => patch({ channelId: v }))),
          h('label', {}, h('span', { class: 'hint', style: 'display:block;margin:0 0 4px' }, t('schTime')), h('input', { type: 'time', value: item.time, oninput: (e) => patch({ time: e.target.value }) }))),
        h('div', {}, h('span', { class: 'hint', style: 'display:block;margin:0 0 6px' }, t('schMode')), seg), whenSlot,
        h('input', { type: 'text', value: item.title, maxlength: 100, placeholder: t('schTitle'), 'aria-label': t('schTitle'), oninput: (e) => patch({ title: e.target.value }) }),
        h('textarea', { maxlength: 2000, placeholder: t('schText'), 'aria-label': t('schText'), oninput: (e) => patch({ text: e.target.value }) }, item.text),
        h('div', {}, h('span', { class: 'hint', style: 'display:block;margin:0 0 6px' }, t('annColor')), colorPicker(extrasProxy, refreshPv)),
        embedExtras(extrasProxy, refreshPv),
        h('label', {}, h('span', { class: 'hint', style: 'display:block;margin:0 0 4px' }, t('schPing')), roleSelect(item.pingRoleId, (v) => patch({ pingRoleId: v }))),
        pv.el,
        h('div', { class: 'actions', style: 'margin:0' }, sendBtn));
    },
  });
}

function logsView() {
  let mode = 'all';
  const box = h('div', { class: 'logs', role: 'log' });
  const seg = h('div', { class: 'seg' });
  const fmt = new Intl.DateTimeFormat(LANG ? 'en-GB' : 'hu-HU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const load = async () => {
    try {
      const { lines } = await api('/api/logs');
      const shown = lines.filter((l) => mode === 'all' || l.level === 'error').reverse();
      box.replaceChildren(...(shown.length ? shown.map((l) => h('div', { class: l.level }, h('time', {}, fmt.format(l.time)), l.text)) : [h('div', { class: 'dim' }, mode === 'all' ? t('noLogs') : t('noErrors'))]));
    } catch (e) { /* a következő körben újra */ }
  };
  const drawSeg = () => seg.replaceChildren(...[['all', t('all')], ['error', t('errors')]].map(([id, label]) => h('button', { type: 'button', class: mode === id ? 'on' : '', 'aria-pressed': String(mode === id), onclick: () => { mode = id; drawSeg(); load(); } }, label)));
  drawSeg(); load();
  timers.add(setInterval(load, 5000));
  return h('div', {}, h('div', { class: 'actions', style: 'margin:0 0 12px' }, seg), box);
}

// ---- Shop ----
const STATUS_ICON = { waiting: '💳', progress: '⚙️', done: '✅', cancelled: '✖️' };
let SHOP_TAB = 'orders';
function shopView(focusPath) {
  const root = h('div', { class: 'pview shop' });
  let data = null; let filter = 'active';
  if (focusPath) SHOP_TAB = 'set';
  const money = (n, cur) => Number(n || 0).toLocaleString('hu-HU') + ' ' + (cur || (data && data.currency) || '');
  const tile = (v, label, ico) => h('div', { class: 'number' }, h('i', { 'aria-hidden': 'true' }, ico), h('b', {}, String(v)), h('span', {}, label));
  async function load() {
    try { data = await api('/api/shop'); } catch (e) { root.replaceChildren(h('div', { class: 'note bad' }, t('error'))); return; }
    draw();
  }
  function stats() {
    return h('div', { class: 'numbers pstats shopstats' }, tile(data.counts.waiting, t('sWaiting'), '💳'), tile(data.counts.progress, t('sProgress'), '⚙️'),
      tile(data.vouches.count ? data.vouches.avg.toFixed(1) : '–', t('sStars'), '⭐'));
  }
  function steps(status) {
    const order = ['waiting', 'progress', 'done'];
    const at = order.indexOf(status);
    return h('div', { class: 'osteps' + (status === 'cancelled' ? ' cancelled' : '') }, order.map((st, i) => h('span', { class: i < at ? 'past' : i === at ? 'now' : '' }, STATUS_ICON[st], h('small', {}, T.sStatus[LANG][st]))));
  }
  function orderCard(o, i) {
    const card = h('article', { class: 'pcard ocard st-' + o.status, style: '--i:' + i });
    const move = async (status, btn) => {
      btn.disabled = true;
      try { await api('/api/shop/status', { id: o.id, status }); toast(t('sMoved', { id: o.id, s: T.sStatus[LANG][status] })); if (status === 'done') confetti(); load(); } catch (e) { btn.disabled = false; toast(t('error'), true); }
    };
    const btns = [];
    if (o.status === 'waiting') btns.push(['progress', '⚙️ ' + T.sStatus[LANG].progress, 'btn']);
    if (o.status === 'waiting' || o.status === 'progress') btns.push(['done', '✅ ' + T.sStatus[LANG].done, 'btn']);
    if (o.status !== 'done' && o.status !== 'cancelled') btns.push(['cancelled', '✖️', 'btn danger small']);
    let armed = null;
    card.append(...[
      h('header', {}, h('span', { class: 'onum' }, '#' + o.id), h('div', { class: 'pmeta' }, h('h3', {}, (o.emoji ? o.emoji + ' ' : '') + o.name + (o.variant ? ' (' + o.variant + ')' : '') + ' ×' + o.qty), h('div', { class: 'pchips' }, h('span', {}, '👤 ' + o.buyer), o.total ? h('span', {}, '💰 ' + money(o.total, o.currency)) : null, h('span', {}, '⏱️ ' + duration(Date.now() - o.createdAt)))),
        o.vouch ? h('span', { class: 'ostars', title: o.vouch.text || '' }, '⭐'.repeat(o.vouch.stars)) : null),
      o.paidAt && o.status === 'waiting' ? h('div', { class: 'paidflag' }, t('sPaid'), o.paidNote ? h('small', {}, o.paidNote) : null) : null,
      o.self || o.coupon ? h('div', { class: 'pchips', style: 'margin-top:8px' }, o.self ? h('span', {}, t('sSelf')) : null, o.coupon ? h('span', {}, '🎟️ ' + o.coupon.label + ' · ' + o.coupon.code) : null) : null,
      steps(o.status),
      o.delivery || o.shipping ? h('details', { class: 'oship' }, h('summary', {}, t('sShip') + (o.delivery ? ' · ' + o.delivery.label + (o.delivery.price ? ' · ' + money(o.delivery.price, o.currency) : '') : '')),
        o.shipping ? h('p', {}, [o.shipping.name, o.shipping.contact, o.shipping.address].filter(Boolean).join('\n')) : null) : null,
      o.note ? h('p', { class: 'hint' }, '📝 ' + o.note) : null,
      btns.length ? h('div', { class: 'actions' }, btns.map(([st, label, cls]) => {
        const b = h('button', { class: cls, type: 'button', onclick: () => {
          if (st === 'cancelled' && !armed) { b.textContent = t('sCancelSure'); armed = setTimeout(() => { armed = null; b.textContent = '✖️'; }, 3000); return; }
          move(st, b);
        } }, label);
        return b;
      })) : null].filter(Boolean));
    return card;
  }
  function newOrderForm() {
    const state = { userId: '', productId: '', qty: 1, note: '' };
    const box = h('div', { class: 'pcard newo' });
    if (!data.products.length) { box.append(h('p', { class: 'hint' }, t('sNoProducts'))); return box; }
    const picked = h('div', { class: 'people' });
    let timer = null;
    const search = h('input', { type: 'search', placeholder: t('sBuyer'), 'aria-label': t('sBuyer'), autocomplete: 'off', oninput: (e) => {
      clearTimeout(timer); const q = e.target.value.trim(); state.userId = '';
      timer = setTimeout(async () => {
        if (!q) { picked.replaceChildren(); return; }
        try {
          const { list } = await api('/api/members?q=' + encodeURIComponent(q));
          picked.replaceChildren(...list.slice(0, 6).map((m) => h('button', { class: 'person', type: 'button', onclick: () => { state.userId = m.id; search.value = m.name; picked.replaceChildren(h('span', { class: 'chip on' }, '✓ ' + m.name)); } },
            m.avatar ? h('img', { src: m.avatar, alt: '' }) : h('div', { class: 'pf' }), h('span', {}, m.name, h('small', {}, '@' + m.username)))));
        } catch (err) { /* semmi */ }
      }, 300);
    } });
    const prod = h('select', { 'aria-label': t('sProduct'), onchange: (e) => { state.productId = e.target.value; } }, h('option', { value: '' }, t('sProduct') + '…'),
      data.products.filter((p) => p.left !== 0).map((p) => h('option', { value: p.id }, (p.emoji ? p.emoji + ' ' : '') + p.name + (p.price ? ' · ' + money(p.price, p.currency) : '') + (p.left !== null ? ' · ' + t('sLeft', { n: p.left }) : ''))));
    const btn = h('button', { class: 'btn', type: 'button', onclick: async () => {
      if (!state.userId || !state.productId) { toast(t('sPickBuyer'), true); return; }
      btn.disabled = true;
      try {
        const r = await api('/api/shop/order', state);
        toast(t(r.order.dmOk === false ? 'sCreatedNoDm' : 'sCreated', { id: r.order.id })); confetti(); filter = 'active'; load();
      } catch (e) { btn.disabled = false; toast(e.data && e.data.error === 'soldOut' ? t('sSoldOut', { n: e.data.left }) : t('error'), true); }
    } }, '🧾 ' + t('sCreate'));
    box.append(h('h3', {}, t('sNew')), search, picked,
      h('div', { class: 'two' }, prod, h('input', { type: 'number', min: 1, max: 999, value: 1, inputmode: 'numeric', 'aria-label': t('sQty'), placeholder: t('sQty'), oninput: (e) => { state.qty = Number(e.target.value) || 1; } })),
      h('input', { type: 'text', maxlength: 500, placeholder: t('sNote'), 'aria-label': t('sNote'), oninput: (e) => { state.note = e.target.value; } }),
      h('div', { class: 'actions', style: 'margin:0' }, btn));
    return box;
  }
  function ordersTab() {
    const list = data.orders.filter((o) => (filter === 'all' ? true : filter === 'done' ? (o.status === 'done' || o.status === 'cancelled') : (o.status === 'waiting' || o.status === 'progress')));
    const seg = h('div', { class: 'seg' }, [['active', t('sActive')], ['done', t('sDone')], ['all', t('sAll')]].map(([id, label]) => h('button', { type: 'button', class: filter === id ? 'on' : '', onclick: () => { filter = id; draw(); } }, label)));
    const formWrap = h('details', { class: 'newwrap' }, h('summary', { class: 'btn' }, t('sNew')), newOrderForm());
    return h('div', {}, h('div', { class: 'actions', style: 'margin:0 0 12px;justify-content:space-between' }, seg), formWrap,
      list.length ? h('div', { class: 'pgrid' }, list.map(orderCard)) : h('div', { class: 'pempty' }, h('b', {}, '🧾'), h('p', {}, t('sNoOrders'))));
  }
  function productsTab() {
    let list = data.products.map((p) => ({ ...p, stock: p.stock === null ? '' : p.stock }));
    const box = h('div');
    const saveBtn = h('button', { class: 'btn', type: 'button', onclick: async () => {
      saveBtn.disabled = true;
      try { await api('/api/shop/products', { list: list.map((p) => ({ ...p, stock: p.stock === '' ? null : Number(p.stock) })) }); toast(t('saved')); confetti(); load(); } catch (e) { saveBtn.disabled = false; toast(t('error'), true); }
    } }, '💾 ' + t('sSaveProducts'));
    const badge = (p) => {
      const left = p.stock === '' || p.stock === null ? null : Number(p.stock);
      if (left === 0) return h('span', { class: 'sbadge out' }, '❌ ' + t('sSoldOutBadge'));
      if (left !== null) return h('span', { class: 'sbadge' + (p.limited ? ' hot' : '') }, (p.limited ? '🔥 ' : '📦 ') + t('sLeft', { n: left }));
      return h('span', { class: 'sbadge ok' }, '∞ ' + t('sUnlimited'));
    };
    const draw2 = () => box.replaceChildren(...(list.length ? list.map((p, i) => {
      const badgeSlot = h('span', {}, badge(p));
      const upd = (patch) => { Object.assign(list[i], patch); badgeSlot.replaceChildren(badge(list[i])); };
      const stockIn = h('input', { type: 'number', min: 0, inputmode: 'numeric', value: p.stock, placeholder: '∞', 'aria-label': t('sStock'), oninput: (e) => upd({ stock: e.target.value === '' ? '' : Number(e.target.value) }) });
      const step = (d) => { const cur = p.stock === '' ? 0 : Number(p.stock); const next = Math.max(0, cur + d); stockIn.value = next; upd({ stock: next }); };
      return h('div', { class: 'item prod', style: '--i:' + i },
        h('div', { class: 'head' }, h('div', { class: 'prodname' }, h('input', { type: 'text', value: p.emoji, maxlength: 16, placeholder: '🛍️', 'aria-label': 'Emoji', class: 'emo', oninput: (e) => upd({ emoji: e.target.value }) }),
          h('input', { type: 'text', value: p.name, maxlength: 80, placeholder: t('sName'), 'aria-label': t('sName'), oninput: (e) => upd({ name: e.target.value }) })), badgeSlot,
          h('button', { class: 'btn danger small', type: 'button', onclick: () => { list.splice(i, 1); draw2(); } }, t('remove'))),
        h('div', { class: 'two' },
          h('label', {}, h('span', { class: 'hint', style: 'display:block;margin:0 0 4px' }, t('sPrice') + ' (' + data.currency + ')'), h('input', { type: 'number', min: 0, inputmode: 'numeric', value: p.price || '', 'aria-label': t('sPrice'), oninput: (e) => upd({ price: Number(e.target.value) || 0 }) })),
          h('label', {}, h('span', { class: 'hint', style: 'display:block;margin:0 0 4px' }, t('sStock')), h('div', { class: 'stepper' }, h('button', { class: 'btn ghost small', type: 'button', onclick: () => step(-1) }, '−'), stockIn, h('button', { class: 'btn ghost small', type: 'button', onclick: () => step(1) }, '+')))),
        h('input', { type: 'text', value: p.description || '', maxlength: 200, placeholder: t('sDesc'), 'aria-label': t('sDesc'), oninput: (e) => upd({ description: e.target.value }) }),
        h('input', { type: 'text', value: (p.variants || []).join(', '), maxlength: 600, placeholder: t('sVariants'), 'aria-label': t('sVariants'), oninput: (e) => upd({ variants: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) }) }),
        h('div', { class: 'prodimg' }, p.image ? h('img', { src: p.image, alt: '', onerror: (e) => { e.target.remove(); } }) : null,
          h('input', { type: 'text', value: p.image || '', maxlength: 500, inputmode: 'url', placeholder: t('sImage'), 'aria-label': t('sImage'), oninput: (e) => upd({ image: e.target.value.trim() }) })),
        h('div', { class: 'chips' },
          h('label', { class: 'toggle' }, h('input', { type: 'checkbox', role: 'switch', checked: p.limited, onchange: (e) => upd({ limited: e.target.checked }) }), h('span', {}, t('sLimited'))),
          h('label', { class: 'toggle' }, h('input', { type: 'checkbox', role: 'switch', checked: p.hidden, onchange: (e) => upd({ hidden: e.target.checked }) }), h('span', {}, t('sHidden')))));
    }) : [h('div', { class: 'pempty' }, h('b', {}, '📦'), h('p', {}, t('sNoProd')))]));
    draw2();
    return h('div', {}, h('div', { class: 'note calm' }, t('sProdIntro')), box,
      h('div', { class: 'actions' }, h('button', { class: 'btn ghost', type: 'button', onclick: () => { list.push({ id: '', emoji: '', name: '', price: 0, stock: '', limited: false, hidden: false, description: '', variants: [], image: '' }); draw2(); const inp = box.lastElementChild && box.lastElementChild.querySelectorAll('input')[1]; if (inp) inp.focus(); } }, '+ ' + t('sAddProduct')), saveBtn));
  }
  function vouchTab() {
    const v = data.vouches;
    const dist = h('div', { class: 'vbig' }, h('b', {}, v.count ? v.avg.toFixed(1) : '–'), h('div', {}, h('span', { class: 'vstars' }, '⭐'.repeat(Math.round(v.avg || 0)) + '☆'.repeat(5 - Math.round(v.avg || 0))), h('small', { class: 'dim' }, t('sVouchCount', { n: v.count }))));
    const vouchPanel = h('div', { class: 'panel pad' }, h('h3', {}, t('sVouchTitle')), dist,
      v.recent.length ? h('ul', { class: 'list' }, v.recent.map((x) => h('li', {}, '⭐'.repeat(x.stars), h('span', {}, x.buyer + (x.text ? ' – „' + x.text.slice(0, 80) + '”' : '')), h('span', { class: 'dim' }, duration(Date.now() - x.time))))) : h('p', { class: 'hint' }, t('sVouchNone')));
    const pointsPanel = h('div', { class: 'panel pad' }, h('h3', {}, t('sPointsTitle')),
      data.points.length ? h('ul', { class: 'list' }, data.points.map((p) => {
        const input = h('input', { type: 'number', min: 0, value: p.points, inputmode: 'numeric', 'aria-label': p.name, style: 'width:90px;margin:0' });
        const b = h('button', { class: 'btn ghost small', type: 'button', onclick: async () => { b.disabled = true; try { await api('/api/shop/points', { userId: p.id, points: Number(input.value) }); toast(t('sPointsSaved')); } catch (e) { toast(t('error'), true); } b.disabled = false; } }, t('sPointsSave'));
        return h('li', {}, '🎖️', h('span', {}, p.name), h('span', { class: 'dim', style: 'display:flex;gap:6px;align-items:center' }, input, b));
      })) : h('p', { class: 'hint' }, t('sPointsNone')),
      data.redeems.length ? [h('h4', { style: 'margin-top:14px' }, t('sRedeems')), h('ul', { class: 'list' }, data.redeems.map((r) => h('li', {}, '🎟️', r.name + ': ' + r.label, h('span', { class: 'dim' }, r.code))))] : null);
    return h('div', { class: 'duo' }, vouchPanel, pointsPanel);
  }
  function wishTab() {
    const max = Math.max(1, ...data.wishes.map((w) => w.votes));
    return h('div', {}, h('div', { class: 'note calm' }, t('sWishIntro')),
      data.wishes.length ? h('div', { class: 'panel pad wishes' }, data.wishes.map((w, i) => {
        let armed = null;
        const rm = h('button', { class: 'btn ghost small', type: 'button', onclick: async () => {
          if (!armed) { rm.textContent = t('pRemoveSure'); armed = setTimeout(() => { armed = null; rm.textContent = '🗑️'; }, 3000); return; }
          try { await api('/api/shop/wish/remove', { id: w.id }); load(); } catch (e) { toast(t('error'), true); }
        } }, '🗑️');
        return h('div', { class: 'wish', style: '--i:' + i }, h('div', { class: 'wtop' }, h('b', {}, (i < 3 ? ['🥇', '🥈', '🥉'][i] + ' ' : (i + 1) + '. ') + w.text), h('span', { class: 'dim' }, t('sVotes', { n: w.votes })), rm),
          h('div', { class: 'wbar' }, h('i', { style: 'width:' + Math.round((w.votes / max) * 100) + '%' })));
      })) : h('div', { class: 'pempty' }, h('b', {}, '💭'), h('p', {}, t('sWishNone'))));
  }
  function settingsTab() {
    const sec = META.sections.find((x) => x.id === 'shop');
    const panelRow = (kind, label) => {
      let target = (data.panels[kind] && data.panels[kind].channelId) || '';
      const at = data.panels[kind] && META.guild.channels.find((c) => c.id === data.panels[kind].channelId);
      const btn = h('button', { class: 'btn small', type: 'button', onclick: async () => {
        if (!target) { toast(t('annMissing'), true); return; }
        btn.disabled = true;
        try { await api('/api/shop/panel', { kind, channelId: target }); toast(t('sPanelOk')); confetti(); load(); } catch (e) { toast(t('sendFail'), true); btn.disabled = false; }
      } }, '🚀 ' + t('sPanelPost'));
      return h('div', { class: 'field' }, h('span', { class: 'label' }, label), at ? h('p', { class: 'hint' }, t('sPanelAt') + ' #' + at.name) : null, h('div', { class: 'row' }, channelSelect('text', target, (v) => { target = v; }), btn));
    };
    return h('div', {}, sec ? h('div', {}, h('p', { class: 'live-badge' }, t('liveBadge')), h('div', { class: 'panel' }, sec.fields.map(renderField))) : null,
      h('div', { class: 'panel pad' }, h('h3', {}, t('sPanels')), h('p', { class: 'hint' }, t('sPanelHint')), panelRow('price', t('sPanelPrice')), panelRow('wish', t('sPanelWish'))));
  }
  function draw() {
    const tabs = h('div', { class: 'seg ptabs stabs', role: 'tablist' }, [['orders', '🧾', t('sTabOrders'), data.counts.waiting + data.counts.progress], ['products', '📦', t('sTabProducts'), data.products.length], ['vouch', '⭐', t('sTabVouch'), null], ['wish', '💭', t('sTabWish'), data.wishes.length], ['set', '⚙️', t('sTabSet'), null]].map(([id, ico, label, count]) =>
      h('button', { type: 'button', role: 'tab', class: SHOP_TAB === id ? 'on' : '', 'aria-selected': String(SHOP_TAB === id), title: label, onclick: () => { SHOP_TAB = id; draw(); } }, h('span', { 'aria-hidden': 'true' }, ico), h('span', { class: 'tl' }, label), count ? h('i', { class: 'pcount' }, String(count)) : null)));
    const body = { orders: ordersTab, products: productsTab, vouch: vouchTab, wish: wishTab, set: settingsTab }[SHOP_TAB]();
    root.replaceChildren(stats(), tabs, h('div', { class: 'pbody' }, body));
    animateIn(root);
    if (focusPath && fieldEls.get(focusPath)) { const el = fieldEls.get(focusPath); el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); focusPath = null; }
  }
  root.append(h('div', { class: 'pempty' }, h('b', {}, '⏳')));
  load();
  return root;
}

// ---- Automod összefoglaló (az Automod oldal tetején) ----
function automodCard() {
  const box = h('div', {});
  if (META.contentBlocked) {
    box.append(h('div', { class: 'note bad' }, h('p', {}, t('amIntent')),
      h('div', { class: 'actions' }, h('button', { class: 'btn small', type: 'button', onclick: () => restart('/api/automod/retry', {}) }, t('amRetry')))));
  }
  const panel = h('div', { class: 'panel pad' }, h('h3', {}, t('amTitle')), h('p', { class: 'dim' }, '…'));
  box.append(panel);
  api('/api/automod').then((d) => {
    const num = (v, label, icon) => h('div', { class: 'number' }, h('i', { 'aria-hidden': 'true' }, icon), h('b', {}, String(v)), h('span', {}, label));
    const types = T.amTypes[LANG];
    panel.replaceChildren(h('h3', {}, t('amTitle')),
      h('div', { class: 'numbers', style: 'margin:10px 0 14px' }, num(d.week.scam || 0, t('amScam'), '🎣'), num(d.week.spam || 0, t('amSpam'), '🔁'), num(d.week.link, t('amLinks'), '🔗'), num(d.week.word, t('amWords'), '🧹'), num(d.week.newAccount, t('amNew'), '🕵️')),
      ...(d.recent.length ? [h('h4', {}, t('amRecent')), h('ul', { class: 'list' }, d.recent.slice(0, 8).map((x) => h('li', {}, h('b', {}, types[x.type] || x.type), h('span', {}, x.name), h('span', { class: 'dim' }, duration(Date.now() - x.time)))))]
        : [h('p', { class: 'hint' }, t('amNone'))]));
    animateIn(panel);
  }).catch(() => { panel.replaceChildren(h('h3', {}, t('amTitle')), h('p', { class: 'hint' }, t('error'))); });
  return box;
}

// ---- Értesítések: ntfy útmutató és teszt ----
function notifyCard() {
  const testBtn = h('button', { class: 'btn small', type: 'button', onclick: async () => {
    testBtn.disabled = true;
    try { await api('/api/notify/test', {}); toast(t('ntfyOk')); confetti(); } catch (e) { toast(t('ntfyFail'), true); }
    testBtn.disabled = false;
  } }, t('ntfyTest'));
  const randomBtn = h('button', { class: 'btn ghost small', type: 'button', onclick: () => {
    const abc = 'abcdefghjkmnpqrstuvwxyz23456789'; let code = '';
    const bytes = new Uint8Array(10); crypto.getRandomValues(bytes); bytes.forEach((b) => { code += abc[b % abc.length]; });
    const topic = 'penthouse-' + code;
    setValue('notify.topic', topic);
    const el = fieldEls.get('notify.topic'); if (el) { const inp = el.querySelector('input'); if (inp) inp.value = topic; el.classList.add('flash'); }
  } }, t('ntfyRandom'));
  return h('div', { class: 'note calm' }, h('p', {}, t('ntfySteps')), h('div', { class: 'actions' }, randomBtn, testBtn));
}

// ---- A bot telefonja: akkumulátor és net ----
function phoneCard(ph) {
  const panel = h('div', { class: 'panel pad phone' }, h('h3', {}, t('phoneTitle')));
  if (!ph) { panel.append(h('p', { class: 'dim' }, '…')); return panel; }
  const b = ph.battery || {};
  if (b.known) {
    const low = !b.charging && b.percent <= b.warnAt;
    const color = low ? 'var(--bad, #f06a78)' : b.percent < 40 ? '#f5b947' : '#52c98e';
    panel.append(h('div', { class: 'battery' + (b.charging ? ' charging' : '') + (low ? ' low' : '') },
      h('div', { class: 'cell' }, h('i', { style: 'width:' + Math.max(3, b.percent) + '%;background:' + color })),
      h('b', {}, b.percent + '%'), h('span', { class: 'dim' }, b.charging ? t('charging') : t('notCharging'), b.temperature ? ' · ' + b.temperature + '°C' : '')));
    if (low) panel.append(h('p', { class: 'hint', style: 'color:#f06a78' }, t('batteryLow')));
  } else panel.append(h('p', { class: 'hint' }, t('batteryUnknown')));
  const n = ph.network || {};
  panel.append(h('ul', { class: 'list', style: 'margin-top:10px' },
    h('li', {}, h('span', { class: 'light' + (n.online ? ' on' : '') }), T.netTypes[LANG][n.type] || n.type, h('span', { class: 'dim' }, n.ping >= 0 ? t('pingLine', { n: n.ping }) : '')),
    h('li', {}, n.disconnects24h ? '⚠️' : '✅', n.disconnects24h ? t('netDrops', { n: n.disconnects24h }) : t('netStable'), n.tailscale ? h('span', { class: 'dim' }, '🔒 Tailscale') : null)));
  return panel;
}

// ---- Jelentkezések: nyitva / zárva / határidő ----
function appWindowCard() {
  const fmt = new Intl.DateTimeFormat(LANG ? 'en-GB' : 'hu-HU', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Budapest' });
  const w = META.appWindows || {};
  const line = (id, icon, name) => {
    const x = w[id] || { state: 'open' };
    const extra = x.state === 'open' && x.until ? t('awUntil', { d: fmt.format(x.until) }) : x.state === 'notYet' && x.from ? t('awFrom', { d: fmt.format(x.from) }) : '';
    return h('li', {}, icon, h('b', {}, name), h('span', { class: 'aw aw-' + x.state }, T.awStates[LANG][x.state]), extra ? h('span', { class: 'dim' }, extra) : null);
  };
  let target = '';
  const btn = h('button', { class: 'btn small', type: 'button', onclick: async () => {
    if (!target) { toast(t('annMissing'), true); return; }
    btn.disabled = true;
    try { await api('/api/applications/panel', { channelId: target }); toast(t('awPosted')); confetti(); } catch (e) { toast(t('sendFail'), true); }
    btn.disabled = false;
  } }, t('awPost'));
  return h('div', { class: 'panel pad' }, h('h3', {}, t('awTitle')),
    h('ul', { class: 'list aw-list', style: 'margin:10px 0' }, line('moderator', '🛡️', LANG ? 'Moderator' : 'Moderátor'), line('admin', '👑', 'Admin')),
    h('p', { class: 'hint' }, t('awHint')),
    h('div', { class: 'row' }, channelSelect('text', '', (v) => { target = v; }), btn));
}

// ---- Csapat online panel ----
function staffCard() {
  const box = h('div', { class: 'panel pad' }, h('h3', {}, t('stTitle')), h('p', { class: 'dim' }, '…'));
  const clock = new Intl.DateTimeFormat('hu-HU', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Budapest' });
  let target = '';
  const draw = (d) => {
    const row = (p) => {
      const dot = p.onDuty ? 'on' : p.online ? 'idle' : 'off';
      const extra = p.onDuty ? t('stSince', { t: clock.format(p.since) }) : p.lastSeen ? t('stSeen', { t: duration(Date.now() - p.lastSeen) }) : t('stNever');
      const kick = p.onDuty ? h('button', { class: 'btn ghost small', type: 'button', onclick: async () => {
        try { draw(await api('/api/staff/duty', { userId: p.id, on: false })); toast(t('stKicked', { n: p.name })); } catch (e) { toast(t('error'), true); }
      } }, t('stKick')) : null;
      return h('li', { class: 'strow' }, h('span', { class: 'stdot st-' + dot }), p.avatar ? h('img', { src: p.avatar, alt: '', class: 'stav' }) : null,
        h('span', {}, h('b', {}, p.name), h('span', { class: 'dim' }, ' · ' + extra)), kick);
    };
    const on = d.people.filter((p) => p.onDuty).length;
    const btn = h('button', { class: 'btn small', type: 'button', onclick: async () => {
      if (!target) { toast(t('annMissing'), true); return; }
      btn.disabled = true;
      try { await api('/api/staff/panel', { channelId: target }); toast(t('stPosted')); confetti(); } catch (e) { toast(t('sendFail'), true); }
      btn.disabled = false;
    } }, t('stPost'));
    box.replaceChildren(...[h('h3', {}, t('stTitle')),
      h('p', { class: 'big' }, d.people.length ? t('stCount', { on, all: d.people.length }) : t('stNone')),
      d.people.length ? h('ul', { class: 'list', style: 'margin:10px 0' }, d.people.slice(0, 20).map(row)) : null,
      h('p', { class: 'hint' }, t('stHint', { h: d.autoOffHours }) + (d.presence ? '' : ' ' + t('stNoPresence'))),
      h('div', { class: 'row' }, channelSelect('text', '', (v) => { target = v; }), btn)].filter(Boolean));
    animateIn(box);
  };
  api('/api/staff').then(draw).catch(() => box.replaceChildren(h('h3', {}, t('stTitle')), h('p', { class: 'hint' }, t('error'))));
  return box;
}

// ---- Aktivitás hőtérkép: mikor a legaktívabb a szerver ----
function heatmapCard() {
  const box = h('div', { class: 'panel pad heat' }, h('h3', {}, t('hmTitle')), h('p', { class: 'dim' }, '…'));
  let range = 28; let mode = 'all'; let data = null;
  const days = T.hmDays[LANG];
  const draw = () => {
    const cell = (wd, hr) => mode === 'm' ? data.m[wd][hr] : mode === 'v' ? data.v[wd][hr] / 10 : data.m[wd][hr] + data.v[wd][hr] / 10;
    let max = 0; let best = null; let total = 0;
    for (let wd = 0; wd < 7; wd += 1) for (let hr = 0; hr < 24; hr += 1) {
      const v = cell(wd, hr); total += v;
      if (v > max) { max = v; best = [wd, hr]; }
    }
    const chips = (list, cur, set) => h('div', { class: 'chips' }, list.map(([v, label]) => h('button', { type: 'button', class: 'chip' + (cur === v ? ' on' : ''), onclick: () => set(v) }, label)));
    const grid = h('div', { class: 'hmgrid', role: 'img', 'aria-label': t('hmTitle') });
    grid.append(h('span', {}));
    for (let hr = 0; hr < 24; hr += 1) grid.append(h('span', { class: 'hmh' }, hr % 3 === 0 ? String(hr) : ''));
    for (let wd = 0; wd < 7; wd += 1) {
      grid.append(h('span', { class: 'hmd' }, days[wd]));
      for (let hr = 0; hr < 24; hr += 1) {
        const v = cell(wd, hr); const k = max ? v / max : 0;
        grid.append(h('span', { class: 'hmc', title: days[wd] + ' ' + hr + ':00 · ' + Math.round(v), style: '--k:' + k.toFixed(3) }));
      }
    }
    // A 3 legjobb idősáv bejelentéshez
    const slots = [];
    for (let wd = 0; wd < 7; wd += 1) for (let hr = 0; hr < 24; hr += 1) slots.push([cell(wd, hr), wd, hr]);
    const top = slots.sort((a, b) => b[0] - a[0]).filter((x) => x[0] > 0).slice(0, 3);
    box.replaceChildren(...[h('h3', {}, t('hmTitle')),
      h('div', { class: 'hmctl' },
        chips([[7, t('hm7')], [28, t('hm28')], [90, t('hm90')]], range, (v) => { range = v; load(); }),
        chips([['all', t('hmAll')], ['m', '💬'], ['v', '🎙️']], mode, (v) => { mode = v; draw(); })),
      total ? grid : h('p', { class: 'hint' }, t('hmEmpty')),
      total ? h('div', { class: 'hmscale' }, h('span', {}, t('hmLow')), h('i', {}), h('span', {}, t('hmHigh'))) : null,
      top.length ? h('p', { class: 'hmbest' }, t('hmBest', { d: T.hmDaysLong[LANG][top[0][1]], h: top[0][2] })) : null,
      top.length > 1 ? h('p', { class: 'hint' }, t('hmAlso') + ' ' + top.slice(1).map((x) => T.hmDaysLong[LANG][x[1]] + ' ' + x[2] + ':00').join(', ')) : null,
      h('p', { class: 'hint' }, t('hmHint'))].filter(Boolean));
  };
  const load = () => api('/api/heatmap?days=' + range).then((d) => { data = d; draw(); }).catch(() => box.replaceChildren(h('h3', {}, t('hmTitle')), h('p', { class: 'hint' }, t('error'))));
  load();
  return box;
}

// ---- Automatikus frissítés ----
function updateCard() {
  const box = h('div', { class: 'panel pad upd' }, h('h3', {}, t('upTitle')), h('p', { class: 'dim' }, '…'));
  const fmt = new Intl.DateTimeFormat(LANG ? 'en-GB' : 'hu-HU', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  const draw = (u) => {
    const st = { uptodate: ['ok', t('upLatest')], available: ['new', t('upAvailable', { v: u.remoteVersion || '?' })], updating: ['new', t('upUpdating')], updated: ['ok', t('upRestart')], blocked: ['bad', t('upBlocked')], error: ['bad', t('upError')], nogit: ['bad', t('upNoGit')], idle: ['', t('upNotYet')] }[u.status] || ['', u.status];
    const checkBtn = h('button', { class: 'btn ghost small', type: 'button', onclick: async () => {
      checkBtn.disabled = true;
      try { draw(await api('/api/update/check', {})); } catch (e) { toast(t('upError'), true); if (e.data) draw(e.data); }
      checkBtn.disabled = false;
    } }, '🔍 ' + t('upCheck'));
    let armed = null;
    const applyBtn = h('button', { class: 'btn small', type: 'button', onclick: async () => {
      if (!armed) { applyBtn.textContent = t('sendSure'); armed = setTimeout(() => { armed = null; applyBtn.textContent = '⬇️ ' + t('upNow'); }, 3000); return; }
      clearTimeout(armed); applyBtn.disabled = true; applyBtn.textContent = '⏳ ' + t('upUpdating');
      try {
        const r = await api('/api/update/apply', {});
        if (r.updated) { toast(t('upDone', { v: r.to })); confetti(); if (r.restarting) setTimeout(() => location.reload(), 15000); }
        else toast(t('upLatest'));
        draw(r);
      } catch (e) { toast(t('upError'), true); if (e.data) draw(e.data); }
    } }, '⬇️ ' + t('upNow'));
    box.replaceChildren(...[h('h3', {}, t('upTitle')),
      h('div', { class: 'upline' }, h('span', { class: 'upver' }, 'v' + u.version), h('span', { class: 'aw aw-' + (st[0] === 'ok' ? 'open' : st[0] === 'new' ? 'notYet' : 'off') }, st[1])),
      h('p', { class: 'hint' }, (u.lastCheck ? t('upLast', { d: fmt.format(u.lastCheck) }) + ' · ' : '') + (u.enabled ? (u.mode === 'notify' ? t('upModeNotify', { h: u.hours }) : t('upModeAuto', { h: u.hours })) : t('upOff'))),
      u.commits && u.commits.length ? h('ul', { class: 'list' }, u.commits.slice(0, 5).map((c) => h('li', {}, '🆕', h('span', {}, c)))) : null,
      u.error && u.status !== 'uptodate' ? h('p', { class: 'hint', style: 'color:#fda4af' }, u.error === 'local-changes' ? t('upBlocked') : u.error) : null,
      h('div', { class: 'actions', style: 'margin:8px 0 0' }, checkBtn, u.status === 'available' ? applyBtn : null)].filter(Boolean));
    animateIn(box);
  };
  api('/api/update').then(draw).catch(() => box.replaceChildren(h('h3', {}, t('upTitle')), h('p', { class: 'hint' }, t('error'))));
  return box;
}

// ---- Nyilvános állapotoldal linkjei ----
function statusCard() {
  const box = h('div', { class: 'panel pad' }, h('h3', {}, t('statusPage')), h('p', { class: 'hint' }, t('statusHint')));
  const ts = META.tailscale || { urls: [] }; const remote = META.remote || {}; const lan = META.lan || { urls: [] };
  const base = remote.url || ts.urls[0] || lan.urls[0] || location.origin;
  box.append(urlRow(base.replace(/\/$/, '') + '/allapot'));
  return box;
}

// ---- Modulok: be/ki kapcsolók ----
function modulesView() {
  const grid = h('div', { class: 'modgrid' });
  const draw = () => grid.replaceChildren(...META.modules.map((m) => {
    const input = h('input', { type: 'checkbox', role: 'switch', checked: m.on, 'aria-label': m.name[LANG], onchange: async (e) => {
      const on = e.target.checked; input.disabled = true;
      try {
        const r = await api('/api/modules', { file: m.file, on });
        META.modules = r.modules; card.classList.toggle('off', !on);
        state.textContent = on ? t('modOn') : t('modOff');
        toast(t('modDone', { name: m.name[LANG], state: on ? t('modOn') : t('modOff') }));
      } catch (err) { e.target.checked = !on; toast(t('error'), true); }
      input.disabled = false;
    } });
    const state = h('small', { class: 'state' }, m.on ? t('modOn') : t('modOff'));
    const card = h('label', { class: 'item mod' + (m.on ? '' : ' off') },
      h('span', { class: 'mod-ico', 'aria-hidden': 'true' }, m.icon),
      h('span', { class: 'mod-tx' }, h('b', {}, m.name[LANG]), h('small', {}, m.desc[LANG]), state),
      h('span', { class: 'toggle' }, input));
    return card;
  }));
  draw();
  return h('div', {}, h('div', { class: 'note calm' }, t('modIntro')), grid);
}

// ---- Változásnapló ----
function showValue(v) {
  if (v === true) return t('yes');
  if (v === false) return t('no');
  if (v === null || v === undefined || v === '') return t('empty');
  if (Array.isArray(v)) return v.length > 3 ? t('items', { n: v.length }) : v.map(showValue).join(', ') || t('empty');
  if (typeof v === 'object') return '{…}';
  const text = String(v);
  if (/^\d{15,22}$/.test(text)) {
    const c = META.guild.channels.find((x) => x.id === text); if (c) return (KIND_PREFIX[c.kind] || '') + c.name;
    const r = META.guild.roles.find((x) => x.id === text); if (r) return '@' + r.name;
  }
  return text.length > 60 ? text.slice(0, 60) + '…' : text;
}
function historyView() {
  const box = h('div', { class: 'hist' }, h('p', { class: 'dim' }, '…'));
  const fmt = new Intl.DateTimeFormat(LANG ? 'en-GB' : 'hu-HU', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  const load = async () => {
    let d;
    try { d = await api('/api/history'); } catch (e) { box.replaceChildren(h('p', { class: 'hint' }, t('error'))); return; }
    if (!d.list.length) { box.replaceChildren(h('div', { class: 'panel empty' }, t('histEmpty'))); return; }
    box.replaceChildren(...d.list.map((e) => {
      let armed = null;
      const undoBtn = e.kind === 'undo' ? null : h('button', { class: 'btn ghost small', type: 'button', disabled: Boolean(e.undoneBy), onclick: async () => {
        if (!armed) { undoBtn.textContent = t('histUndoSure'); armed = setTimeout(() => { armed = null; undoBtn.textContent = t('histUndo'); }, 3000); return; }
        clearTimeout(armed); undoBtn.disabled = true;
        try {
          const r = await api('/api/history/undo', { id: e.id });
          toast(t('histUndoOk') + (r.needsRestart ? t('histNeedRestart') : ''));
          if (r.needsRestart) META.savedSinceStart = true;
          const meta = await api('/api/meta'); META = meta; VALUES = JSON.parse(JSON.stringify(meta.values)); ORIGINAL = JSON.parse(JSON.stringify(meta.values)); updateBar();
          load();
        } catch (err) { toast(t('error'), true); undoBtn.disabled = false; }
      } }, e.undoneBy ? t('histUndone') : t('histUndo'));
      return h('div', { class: 'item hist-item' + (e.undoneBy ? ' undone' : '') },
        h('div', { class: 'head' }, h('span', {}, h('b', {}, (T.histKinds[LANG][e.kind] || e.kind)), h('span', { class: 'dim' }, ' · ' + fmt.format(e.time) + ' · ' + (e.by ? e.by.device + ', ' + (T.histVia[LANG][e.by.via] || e.by.via) : ''))), undoBtn),
        h('ul', { class: 'list' }, e.changes.map((c) => h('li', {}, h('span', { class: 'hl' }, c.label[LANG]), h('span', { class: 'diff' }, h('s', {}, showValue(c.from)), ' → ', h('b', {}, showValue(c.to)))))));
    }));
    animateIn(box);
  };
  load();
  return h('div', {}, h('div', { class: 'note calm' }, t('histIntro')), box);
}

function sectionView(sec) {
  const top = [];
  if (sec.id === 'automod') top.push(automodCard());
  if (sec.id === 'levels') top.push(staffCard());
  if (sec.id === 'general') top.push(updateCard(), statusCard());
  if (sec.id === 'applications') top.push(appWindowCard());
  if (sec.id === 'notify') top.push(notifyCard(), phoneCard(STATS && STATS.phone));
  if (sec.live) top.push(h('p', { class: 'live-badge' }, t('liveBadge')));
  return h('div', {}, top, h('div', { class: 'panel' }, sec.fields.map(renderField)));
}

// ---- Navigáció ----
function views() {
  return [
    { id: 'overview', group: 0, icon: '🌃', label: t('overview'), sub: t('overviewSub'), render: overview },
    ...META.sections.filter((sec) => !sec.hidden).map((sec) => ({ id: sec.id, group: 1, icon: sec.label[LANG].split(' ')[0], label: sec.label[LANG].split(' ').slice(1).join(' '), sub: ((!META.gameFeatures && NO_GAME_SUB[sec.id]) || SECTION_SUB[sec.id] || ['', ''])[LANG], render: () => sectionView(sec) })),
    { id: 'commands', group: 2, icon: '⌨️', label: t('commands'), sub: t('commandsSub'), render: commandsView },
    { id: 'schedules', group: 2, icon: '⏰', label: t('schedules'), sub: t('schedulesSub'), render: schedulesView },
    { id: 'shop', group: 2, icon: '🛍️', label: t('shopNav'), sub: t('shopSub'), render: shopView },
    { id: 'partners', group: 2, icon: '🤝', label: t('partnersNav'), sub: t('partnersSub'), render: partnersView },
    { id: 'announce', group: 2, icon: '📣', label: t('announce'), sub: t('announceSub'), render: announceView },
    { id: 'rolemenus', group: 2, icon: '🎛️', label: t('rmNav'), sub: t('rmSub'), render: roleMenusView },
    { id: 'members', group: 2, icon: '👥', label: t('members2'), sub: t('membersSub'), render: membersView },
    { id: 'modules', group: 2, icon: '🧩', label: t('modulesNav'), sub: t('modulesSub'), render: modulesView },
    { id: 'history', group: 2, icon: '🕓', label: t('historyNav'), sub: t('historySub'), render: historyView },
    { id: 'logs', group: 2, icon: '📜', label: t('logs'), sub: t('logsSub'), render: logsView },
    { id: 'backup', group: 2, icon: '💾', label: t('backup'), sub: t('backupSub'), render: backupView },
  ];
}

const shell = {};
function go(id, focusPath) {
  // Oldalváltás áttűnéssel, ahol a böngésző tudja (View Transitions).
  if (document.startViewTransition && !go.busy && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) && VIEW && VIEW !== id) {
    go.busy = true;
    const vt = document.startViewTransition(() => goNow(id, focusPath));
    vt.finished.finally(() => { go.busy = false; });
    return;
  }
  goNow(id, focusPath);
}

function goNow(id, focusPath) {
  const view = views().find((v) => v.id === id) || views()[0];
  VIEW = view.id;
  timers.forEach((x) => clearInterval(x)); timers.clear();
  fieldEls.clear();
  window.onbeforeunload = () => (changed().length ? true : undefined);
  shell.main.replaceChildren(...[view.id === 'overview' ? null : h('header', { class: 'page-head' }, h('h2', {}, h('span', { class: 'em', 'aria-hidden': 'true' }, view.icon), ' ', h('span', { class: 'tx' }, view.label)), h('p', {}, view.sub)), view.render(focusPath)].filter(Boolean));
  animateIn(shell.main);
  shell.nav.querySelectorAll('button[data-id]').forEach((b) => { b.classList.toggle('on', b.dataset.id === view.id); if (b.dataset.id === view.id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  if (shell.dock) shell.dock.querySelectorAll('button[data-dock]').forEach((b) => b.classList.toggle('on', b.dataset.dock === view.id));
  closeMenu();
  if (view.id === 'overview') timers.add(setInterval(refreshStats, 20000));
  if (focusPath && fieldEls.get(focusPath)) {
    const el = fieldEls.get(focusPath);
    el.scrollIntoView({ block: 'center' }); el.classList.add('flash');
    const input = el.querySelector('input,select,textarea'); if (input) input.focus({ preventScroll: true });
  } else window.scrollTo(0, 0);
  try { history.replaceState(null, '', '#' + view.id); } catch (e) { /* mindegy */ }
}

async function refreshStats() {
  try { STATS = await api('/api/stats'); if (VIEW === 'overview') shell.main.replaceChildren(overview()); paintHeader(); } catch (e) { /* újrapróbál */ }
}

function openMenu() { shell.side.classList.add('open'); shell.scrim.classList.add('open'); shell.search.focus(); }
function closeMenu() { shell.side.classList.remove('open'); shell.scrim.classList.remove('open'); }

function drawNav(query) {
  const q = (query || '').trim().toLowerCase();
  if (q) {
    const hits = [];
    for (const sec of META.sections) for (const f of sec.fields) if (f.label[0].toLowerCase().includes(q) || f.label[1].toLowerCase().includes(q) || f.path.toLowerCase().includes(q)) hits.push({ sec, f });
    shell.nav.replaceChildren(...(hits.length ? hits.slice(0, 30).map(({ sec, f }) => h('button', { class: 'result', type: 'button', onclick: () => { shell.search.value = ''; drawNav(); go(sec.page || sec.id, f.path); } }, f.label[LANG], h('small', {}, sec.label[LANG]))) : [h('p', { class: 'hint', style: 'padding:8px' }, t('noResults'))]));
    return;
  }
  const groups = [t('overview'), t('settings'), t('tools')];
  const items = []; let lastGroup = -1;
  for (const v of views()) {
    if (v.group !== lastGroup && v.group > 0) items.push(h('div', { class: 'group' }, groups[v.group]));
    lastGroup = v.group;
    items.push(h('button', { type: 'button', 'data-id': v.id, class: v.id === VIEW ? 'on' : '', onclick: () => go(v.id) }, h('span', { class: 'ico', 'aria-hidden': 'true' }, v.icon), h('span', {}, v.label, h('small', {}, v.sub))));
  }
  shell.nav.replaceChildren(...items);
}

function paintHeader() {
  const online = STATS ? STATS.bot.online : !META.startupError;
  const g = (STATS && STATS.guild) || META.guild;
  shell.who.replaceChildren(h('b', {}, g.name), h('span', {}, h('span', { class: 'light' + (online ? ' on' : '') }), online ? t('botOn') : t('botOff')));
  shell.avatar.replaceChildren();
  if (g.icon) shell.avatar.replaceWith(shell.avatar = h('img', { class: 'avatar', src: g.icon, alt: '' }));
  else shell.avatar.textContent = (g.name || '?').slice(0, 1);
}

// ---- Mentés ----
const bar = {};
function updateBar() {
  const n = changed().length;
  const show = n > 0 || META.savedSinceStart;
  bar.el.classList.toggle('show', show);
  bar.msg.textContent = n ? t('changes', { n }) : t('pending');
  bar.save.disabled = !n;
  bar.restart.disabled = !n && !META.savedSinceStart;
  bar.restart.textContent = n ? t('saveRestart') : t('restart');
}

async function waitForBot() {
  for (let i = 0; i < 60; i += 1) {
    await new Promise((r) => setTimeout(r, 2000));
    try { const r = await fetch('/api/meta'); if (r.ok || r.status === 401) { location.reload(); return; } } catch (e) { /* még nem él */ }
  }
  location.reload();
}
async function restart(path, body) {
  window.onbeforeunload = null;
  document.body.append(h('div', { class: 'note', role: 'alert', style: 'position:fixed;inset:auto 16px 24px;z-index:50' }, t('restarting') + (META.pm2 ? '' : ' ' + t('noPm2'))));
  try { await api(path, body); } catch (e) { /* közben leállhat */ }
  waitForBot();
}
async function saveSettings(withRestart) {
  const values = Object.fromEntries(changed().map((k) => [k, VALUES[k]]));
  if (withRestart && !Object.keys(values).length) { restart('/api/restart', {}); return; }
  try {
    if (withRestart) { await restart('/api/settings', { values, restart: true }); return; }
    await api('/api/settings', { values, restart: false });
    const allLive = Object.keys(values).every((k) => (META.livePaths || []).includes(k));
    ORIGINAL = JSON.parse(JSON.stringify(VALUES)); if (!allLive) META.savedSinceStart = true;
    fieldEls.forEach((el) => { el.classList.remove('changed'); const b = el.querySelector('.revert'); if (b) b.hidden = true; });
    updateBar(); toast(allLive ? t('liveSaved') : t('saved'));
  } catch (e) {
    const fields = e.data && e.data.fields;
    toast(fields ? t('invalid') + fields.map((p) => { const f = META.sections.flatMap((x) => x.fields).find((x) => x.path === p); return f ? f.label[LANG] : p; }).join(', ') : t('error'), true);
  }
}

function build() {
  shell.avatar = h('div', { class: 'avatar' });
  shell.who = h('div', { class: 'who' });
  shell.search = h('input', { type: 'search', placeholder: t('search'), 'aria-label': t('search'), oninput: (e) => drawNav(e.target.value) });
  shell.nav = h('nav', { 'aria-label': t('settings') });
  shell.side = h('aside', { class: 'side' },
    h('div', { class: 'search' }, shell.search), shell.nav,
    h('div', { class: 'foot' },
      h('div', { class: 'themes', role: 'radiogroup', 'aria-label': t('theme') }, Object.entries(T.themes[LANG]).map(([id, label]) => h('button', { type: 'button', class: 'th th-' + id + (THEME === id ? ' on' : ''), 'aria-pressed': String(THEME === id), title: label, onclick: (e) => {
        THEME = id; document.documentElement.dataset.theme = id;
        try { localStorage.setItem('theme', id); } catch (err) { /* mindegy */ }
        e.target.closest('.themes').querySelectorAll('.th').forEach((b) => { b.classList.toggle('on', b.classList.contains('th-' + id)); b.setAttribute('aria-pressed', String(b.classList.contains('th-' + id))); });
        toast(label);
      } }, h('i', { 'aria-hidden': 'true' }), h('span', {}, label)))),
      h('button', { class: 'btn ghost small', type: 'button', onclick: () => { LANG = 1 - LANG; try { localStorage.setItem('lang', LANG ? 'en' : 'hu'); } catch (e) { /* mindegy */ } build(); } }, t('lang')),
      h('form', { method: 'post', action: '/logout' }, h('button', { class: 'btn ghost small', type: 'submit' }, t('logout')))));
  shell.scrim = h('div', { class: 'scrim', onclick: closeMenu });
  shell.main = h('main', { id: 'main' });
  bar.msg = h('span', { class: 'msg', 'aria-live': 'polite' });
  bar.save = h('button', { class: 'btn ghost', type: 'button', onclick: () => saveSettings(false) }, t('save'));
  bar.restart = h('button', { class: 'btn', type: 'button', onclick: () => saveSettings(true) }, t('saveRestart'));
  bar.el = h('div', { class: 'bar' }, bar.msg, bar.save, bar.restart);
  document.documentElement.lang = LANG ? 'en' : 'hu';
  shell.dock = h('nav', { class: 'dock', 'aria-label': 'Gyors menü' }, DOCK.map(([id, icon, hu, en]) => h('button', {
    type: 'button', 'data-dock': id, onclick: () => (id === 'menu' ? openMenu() : go(id)),
  }, h('b', { 'aria-hidden': 'true' }, icon), LANG ? en : hu)));
  shell.progress = h('div', { class: 'progress', 'aria-hidden': 'true' });
  document.body.replaceChildren(...[window.BG_CANVAS || null,
    h('div', { class: 'aurora', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')), h('div', { class: 'grain', 'aria-hidden': 'true' }), shell.progress,
    h('header', { class: 'top' }, h('button', { class: 'menu-btn', type: 'button', 'aria-label': 'Menu', onclick: openMenu }, h('i')), h('span', { class: 'avatar-wrap' }, shell.avatar), shell.who),
    shell.side, shell.scrim, shell.main, shell.dock, h('div', { class: 'toasts' }), bar.el].filter(Boolean));
  drawNav(); paintHeader(); updateBar();
  go(VIEW);
}

document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

Promise.all([api('/api/meta'), api('/api/stats').catch(() => null)]).then(([meta, stats]) => {
  META = meta; STATS = stats;
  VALUES = JSON.parse(JSON.stringify(meta.values)); ORIGINAL = JSON.parse(JSON.stringify(meta.values));
  const hash = location.hash.slice(1);
  if (hash) VIEW = hash;
  build();
}).catch(() => { document.body.replaceChildren(h('main', {}, h('div', { class: 'note bad' }, t('error')))); });
`;

function appPage() {
  return `<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0b0b14"><title>Vezérlőpult</title><link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-192.png">${FONTS}<style>${STYLE}</style></head><body><main><p class="dim">…</p></main><script>${BG_SCRIPT}</script><script>${SCRIPT}</script></body></html>`;
}

module.exports = { loginPage, appPage };
