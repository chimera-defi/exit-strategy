import {courseFor,nextRide} from './results.js'
const SCORES='https://share.chimericlabs.xyz/games/scores/v1'
const BODY_LIMIT=24*1024
const COURSES={
 exit:[['F','Ferry'],['D','Demo Day'],['B','Series B'],['P','IPO']],
 bread:[['R','Run']]
}
const STYLE_ID='podium-style'
const STORE='exit-strategy.podium.v1.'
const CSS=`
dialog.podium{position:fixed;inset:0;margin:auto;padding:0;border:0;width:min(94vw,640px);max-width:min(94vw,640px);max-height:min(94dvh,780px);background:transparent;color:#fff3d3;overflow:visible;color-scheme:dark;font:600 16px/1.25 Arial,Helvetica,sans-serif;touch-action:manipulation}
dialog.podium::backdrop{background:radial-gradient(ellipse at 50% 40%,#291033d9,#04121bf2 70%);backdrop-filter:blur(4px)}
dialog.podium[open]{display:flex}
.podium .pd-panel{display:flex;flex-direction:column;width:100%;max-height:min(94dvh,780px);min-height:0;padding:18px 20px 14px;background:linear-gradient(145deg,#1b0d2b 0%,#0b1826 46%,#101426 100%);border:2px solid #ff9a2e;box-shadow:0 0 0 1px #ff2d7a,0 0 0 4px #ff2d7a45,0 18px 48px #000b,inset 0 0 40px #ff2d7a14;position:relative;overflow:hidden}
.podium .pd-panel:before{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,#fff1 0 1px,transparent 1px 4px);opacity:.28;mix-blend-mode:screen}
.podium .pd-panel>*{position:relative;z-index:1}
.podium .pd-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.podium .pd-kicker{display:block;color:#ff8a3d;font:800 10px/1.2 Arial,sans-serif;letter-spacing:.19em;text-transform:uppercase;margin-bottom:3px}
.podium .pd-title{margin:0;font:italic 900 clamp(30px,6vw,46px)/.86 Barlow,Impact,'Arial Narrow',sans-serif;letter-spacing:-.035em;text-transform:uppercase;color:#fff3d3;text-shadow:2px 2px 0 #ff2d7a,4px 4px 0 #7d1745}
.podium .pd-x{flex:none;width:38px;height:38px;border:1px solid #ff9a2e88;background:#151126cc;color:#ffca47;font:900 24px/1 Arial,sans-serif;display:grid;place-items:center;cursor:pointer;touch-action:manipulation;transition:background .15s,color .15s,translate .15s}
.podium .pd-x:hover{background:#ff591d;color:#fff}
.podium .pd-x:focus-visible,.podium .pd-tab:focus-visible,.podium .pd-row:focus-visible,.podium .pd-post:focus-visible,.podium .pd-initials:focus-visible{outline:3px solid #fff;outline-offset:2px}
.podium .pd-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:12px 0 10px}
.podium .pd-tabs.few{grid-template-columns:repeat(1,minmax(0,1fr))}
.podium .pd-tab{min-width:0;padding:7px 5px 6px;border:1px solid #ff9a2e55;background:#081826c9;color:#f4d7ae;font:italic 900 14px/1 Barlow,Impact,sans-serif;letter-spacing:.035em;text-transform:uppercase;cursor:pointer;touch-action:manipulation;display:flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap;transition:background .15s,color .15s,border-color .15s}
.podium .pd-tab b{color:#ffca47;font-size:1.18em}
.podium .pd-tab:hover{border-color:#ffca47;color:#fff}
.podium .pd-tab[aria-selected=true]{background:linear-gradient(90deg,#ff2d7a,#ff591d);border-color:#ffca47;color:#fff;box-shadow:0 2px 0 #7d1745}
.podium .pd-tab[aria-selected=true] b{color:#fff}
.podium .pd-entry{margin:0 0 10px;padding:10px 12px 11px;background:linear-gradient(100deg,#ff2d7a24,#ff591d14 55%,#ffca470d);border-left:4px solid #ff2d7a;border-top:1px solid #ff9a2e44;border-bottom:1px solid #ff9a2e33}
.podium .pd-entry[hidden]{display:none}
.podium .pd-entry-top{display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap}
.podium .pd-entry-label{color:#ffca47;font:italic 900 15px/1 Barlow,Impact,sans-serif;letter-spacing:.03em;text-transform:uppercase}
.podium .pd-entry-score{color:#fff;font:italic 900 22px/1 Barlow,Impact,sans-serif;letter-spacing:-.01em}
.podium .pd-gap{margin:4px 0 8px;color:#ffd694;font:800 11px/1.3 Arial,sans-serif;letter-spacing:.045em;text-transform:uppercase;min-height:1.3em}
.podium .pd-gap b{color:#ffca47}
.podium .pd-post-row{display:flex;align-items:stretch;gap:8px}
.podium .pd-initials{width:112px;flex:none;padding:9px 8px;border:1px solid #ffca47;background:#07141fe8;color:#fff;font:italic 900 23px/1 Barlow,Impact,sans-serif;letter-spacing:.2em;text-align:center;text-transform:uppercase;touch-action:auto;user-select:text;-webkit-user-select:text}
.podium .pd-initials::placeholder{color:#a65c7d;letter-spacing:.12em}
.podium .pd-post{flex:1;min-width:0;padding:9px 12px;border:0;background:#ff591d;color:#fff;font:italic 900 18px/1 Barlow,Impact,sans-serif;letter-spacing:.035em;text-transform:uppercase;cursor:pointer;touch-action:manipulation;box-shadow:0 3px 0 #8d291b;transition:background .15s,color .15s,translate .15s}
.podium .pd-post:hover{background:#ffca47;color:#091924}
.podium .pd-post:active{translate:0 2px;box-shadow:0 1px 0 #8d291b}
.podium .pd-post[disabled]{opacity:.55;cursor:default;translate:none;box-shadow:0 3px 0 #57221c}
.podium .pd-message{margin:7px 0 0;color:#ffca47;font:800 11px/1.25 Arial,sans-serif;letter-spacing:.035em;text-transform:uppercase;min-height:0}
.podium .pd-message:empty{display:none}
.podium .pd-message.bad{color:#ff8f7d}
.podium .pd-message.good{color:#68ffbf}
.podium .pd-board{min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding-right:2px}
.podium .pd-status{color:#ffb36a;font:800 10px/1.2 Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;margin:0 0 5px;min-height:1.2em}
.podium .pd-status:empty{display:none}
.podium .pd-rows{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}
.podium .pd-rows li{margin:0;padding:0;min-width:0}
.podium .pd-row{width:100%;display:grid;grid-template-columns:34px 1fr auto 22px;align-items:center;gap:8px;min-height:38px;padding:5px 8px 5px 4px;border:1px solid #ffffff14;background:#07141fba;color:#fff3d3;cursor:pointer;text-align:left;touch-action:manipulation;transition:background .12s,border-color .12s,translate .12s}
.podium .pd-row:hover{background:#ff591d33;border-color:#ff9a2e}
.podium .pd-row:active{translate:0 1px}
.podium .pd-rank{font:italic 900 19px/1 Barlow,Impact,sans-serif;color:#ff9a2e;text-align:center;font-variant-numeric:tabular-nums}
.podium .pd-name{font:italic 900 20px/1 Barlow,Impact,sans-serif;letter-spacing:.11em;text-transform:uppercase;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.podium .pd-score{font:italic 900 20px/1 Barlow,Impact,sans-serif;letter-spacing:.01em;color:#ffe7bd;font-variant-numeric:tabular-nums;white-space:nowrap}
.podium .pd-go{color:#ffca47;font:900 12px/1 Arial,sans-serif;text-align:center}
.podium .pd-row.leader{border-color:#ffca47aa;background:linear-gradient(90deg,#ffca4730,#ff591d14 58%,#ff2d7a0d);box-shadow:inset 3px 0 0 #ffca47}
.podium .pd-row.leader .pd-rank,.podium .pd-row.leader .pd-name,.podium .pd-row.leader .pd-score{color:#ffca47}
.podium .pd-row.leader .pd-score{color:#fff6c9}
.podium .pd-row.mine{border-color:#68ffbf99;background:linear-gradient(90deg,#68ffbf1f,#07141fba)}
.podium .pd-row.mine .pd-go{color:#68ffbf}
.podium .pd-empty{margin:12px 0 6px;color:#c7a6b9;font:800 12px/1.35 Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-align:center}
.podium .pd-empty[hidden]{display:none}
.podium .pd-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.podium .pd-foot{margin-top:9px;color:#b995a9;font:800 9px/1.3 Arial,sans-serif;letter-spacing:.11em;text-transform:uppercase;text-align:center}
@media (max-width:520px){
 .podium .pd-panel{padding:14px 12px 10px}
 .podium .pd-title{font-size:clamp(28px,9vw,38px)}
 .podium .pd-tabs{gap:3px;margin:9px 0 8px}
 .podium .pd-tab{font-size:11px;padding:7px 2px;gap:3px;letter-spacing:.02em}
 .podium .pd-entry{padding:8px 9px 9px}
 .podium .pd-initials{width:98px;font-size:21px}
 .podium .pd-post{font-size:16px;padding:9px 7px}
 .podium .pd-row{grid-template-columns:30px 1fr auto 16px;min-height:36px;gap:6px;padding-right:6px}
 .podium .pd-name,.podium .pd-score{font-size:18px}
 .podium .pd-rank{font-size:17px}
}
@media (max-height:540px) and (orientation:landscape){
 dialog.podium{width:min(96vw,760px);max-height:96dvh}
 .podium .pd-panel{padding:9px 14px 7px;max-height:96dvh}
 .podium .pd-head{align-items:center}
 .podium .pd-kicker{display:none}
 .podium .pd-title{font-size:25px;text-shadow:1px 1px 0 #ff2d7a,2px 2px 0 #7d1745}
 .podium .pd-x{width:29px;height:29px;font-size:19px}
 .podium .pd-tabs{display:flex;margin:6px 0 5px;gap:4px}
 .podium .pd-tab{flex:1;font-size:11px;padding:5px 4px}
 .podium .pd-entry{padding:5px 8px 6px;margin-bottom:5px;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:4px 9px}
 .podium .pd-entry-top{display:contents}
 .podium .pd-entry-label{font-size:12px}
 .podium .pd-entry-score{font-size:18px}
 .podium .pd-gap{grid-column:1 / -1;margin:0;font-size:9px}
 .podium .pd-post-row{grid-column:1 / -1;gap:6px}
 .podium .pd-initials{width:92px;padding:5px 6px;font-size:18px}
 .podium .pd-post{padding:5px 9px;font-size:15px}
 .podium .pd-message{margin-top:4px;font-size:9px}
 .podium .pd-row{min-height:29px;padding-top:3px;padding-bottom:3px;grid-template-columns:28px 1fr auto 16px}
 .podium .pd-name,.podium .pd-score{font-size:16px}
 .podium .pd-rank{font-size:15px}
 .podium .pd-foot{display:none}
 .podium .pd-status{margin-bottom:2px;font-size:9px}
}
@media (prefers-reduced-motion:reduce){
 .podium *{transition:none!important}
}
/* Result card: one clean shareable frame at the end of a run. */
#result.sr{align-items:center;justify-content:center;padding:12px 12px calc(12px + env(safe-area-inset-bottom));text-align:center;background:radial-gradient(ellipse at 50% 30%,#3a1350e8,#0a1424f4 60%,#050d16fb);overflow-y:auto;touch-action:pan-y}
#result.sr>div.sr-card{position:relative;display:flex;flex-direction:column;width:100%;max-width:366px;max-height:calc(100dvh - 24px);margin:auto;padding:10px 12px 12px;background:linear-gradient(155deg,#24103d 0%,#0b1a2c 48%,#111326 100%);border:2px solid #ff9a2e;border-radius:16px;box-shadow:0 0 0 1px #ff2d7a,0 0 0 4px #ff2d7a38,0 16px 46px #000c,inset 0 0 36px #ff2d7a18;overflow:hidden;animation:srCardIn .24s ease-out both}
#result.sr>div.sr-card:before{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,#fff1 0 1px,transparent 1px 4px);opacity:.22;mix-blend-mode:screen}
#result.sr>div.sr-card>*{position:relative;z-index:1}
#result.sr .flag{justify-content:center;margin:0 0 6px;font-size:10px;color:#ff8a3d}
#result.sr .flag i{height:.9em;width:2em}
#result.sr .sr-shot{position:relative;margin:0 0 8px;width:100%;aspect-ratio:16/10;border-radius:10px;overflow:hidden;border:1px solid #ffca4777;background:radial-gradient(circle at 50% 42%,#4a1f6e,#0b1a2e 72%);box-shadow:0 5px 20px #0009,inset 0 0 0 1px #fff2}
#result.sr .sr-shot img{display:block;width:100%;height:100%;object-fit:cover}
#result.sr .sr-shot:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,transparent 52%,#081422b3)}
#result.sr .sr-fallback{position:absolute;inset:0;display:grid;place-items:center;font:italic 900 30px/1 Barlow,Impact,sans-serif;letter-spacing:-.02em;color:#ffca4766;text-transform:uppercase}
#result.sr .sr-shot.has-shot .sr-fallback{display:none}
#result.sr .sr-stamp{position:absolute;right:8px;bottom:7px;z-index:2;display:flex;flex-direction:column;align-items:center;padding:4px 11px 4px;border:2px solid #ffca47;border-radius:7px;background:#140a24e0;color:#fff3d3;box-shadow:0 0 0 1px #ff2d7a,0 0 18px #ff2d7a99,inset 0 0 12px #ff2d7a33;transform:rotate(-7deg);text-transform:uppercase;line-height:1}
#result.sr .sr-stamp b{font:italic 900 28px/1 Barlow,Impact,sans-serif;letter-spacing:-.02em;color:#ffe169;text-shadow:1px 2px 0 #ff2d7a}
#result.sr .sr-stamp small{font:800 6.5px/1 Arial,sans-serif;letter-spacing:.16em;color:#ffb36a;margin-top:2px}
#result.sr .sr-stamp.slam{animation:srSlam .43s cubic-bezier(.2,1.4,.4,1) both}
#result.sr #headline{width:100%;max-width:none;text-align:center;transform:none;font-size:clamp(30px,9vw,42px);line-height:.88;margin:0 0 4px;color:#fff3d3;text-shadow:2px 2px 0 #ff2d7a,4px 4px 0 #7d1745}
#result.sr #punchline{font-size:11.5px;line-height:1.3;max-width:30em;margin:0 auto 7px;color:#ffe3b8;letter-spacing:.01em}
#result.sr .sr-val{margin:1px 0 0}
#result.sr .sr-val small{display:block;font:800 8.5px/1 Arial,sans-serif;letter-spacing:.22em;color:#ff8a3d;text-transform:uppercase;margin-bottom:2px}
#result.sr .sr-amount{display:block;font:italic 900 clamp(36px,11.5vw,54px)/.92 Barlow,Impact,sans-serif;color:#ffca47;letter-spacing:-.02em;text-shadow:2px 2px 0 #ff2d7a,0 0 22px #ffca4777;font-variant-numeric:tabular-nums}
#result.sr #invoice{font:800 10px/1.2 Arial,sans-serif;letter-spacing:.11em;text-transform:uppercase;color:#ffca47;margin:4px 0 9px}
#result.sr .actions{display:grid;grid-template-columns:1.15fr .85fr;gap:8px;margin:0 0 8px;width:100%}
#result.sr #retry{grid-column:auto!important;min-height:0;margin:0;font:italic 900 19px/1 Barlow,Impact,sans-serif;padding:14px 10px;border-radius:7px;transform:skewX(-6deg);justify-content:center;gap:6px;box-shadow:0 3px 0 #8d291b,0 0 18px #ff591d66;background:linear-gradient(135deg,#ff591d,#ff2d7a)}
#result.sr #retry:hover{background:linear-gradient(135deg,#ffca47,#ff591d);color:#091924}
#result.sr #share{grid-column:auto!important;min-height:0;margin:0;font:italic 900 18px/1 Barlow,Impact,sans-serif;padding:13px 8px;border:2px solid #ffca47;border-bottom:4px solid #ffca47;border-radius:7px;background:#07141fe8;color:#ffca47;display:flex;align-items:center;justify-content:center;transform:skewX(-6deg);box-shadow:0 0 14px #ffca4733}
#result.sr #share:hover{background:#ffca47;color:#091924}
#result.sr .sr-more{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 11px;margin:0 0 3px}
#result.sr .sr-more .link,#result.sr .sr-more button{grid-column:auto!important;min-height:0;background:none!important;transform:none!important;width:auto!important;font:800 9.5px/1.3 Arial,sans-serif;font-style:normal;letter-spacing:.06em;text-transform:uppercase;border:0;border-bottom:1px solid #ff9a2e55;border-radius:0;padding:2px 1px;color:#e7c7a5;display:inline}
#result.sr .sr-more .link:hover{color:#ffca47}
#result.sr .sr-more #rideBlue{color:var(--mint);border-bottom-color:var(--mint);font-size:12px!important}
#result.sr #notice{font-size:10px;margin:5px 0 0;min-height:0;color:#68ffbf}
#result.sr .extras{display:none}
/* Group navigation and sharing above the optional tools. */
#result.sr [hidden],#shareRide [hidden]{display:none!important}
#result.sr{padding:calc(65px + env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));align-items:flex-start;overscroll-behavior:contain}
#result.sr>div.sr-card{width:min(96vw,410px);max-height:none;height:auto;overflow:visible;padding:12px 14px;flex-shrink:0}
#result.sr .sr-shot{aspect-ratio:16/9;flex-shrink:0}
#result.sr .sr-shot canvas{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 30%}
#result.sr .sr-stamp b{font-size:22px}
#result.sr .sr-stamp small{font-size:9px}
#result.sr .flag{font-size:11px}
#result.sr #punchline{font-size:13px}
#result.sr .actions{grid-template-columns:1.55fr 1fr;gap:10px;margin:4px 0 10px}
#result.sr .actions button.advance{grid-column:auto!important;min-height:46px;justify-content:center;margin:0;padding:8px 5px;gap:5px;color:#051b28!important;font:italic 900 clamp(15px,4.65vw,20px)/1 Barlow,Impact,sans-serif;background:var(--mint);box-shadow:0 3px 0 #108372,0 0 18px #47ebb73b;border:0;transform:skewX(-6deg);border-radius:7px;letter-spacing:0}
#result.sr .actions button.advance:hover{background:var(--milk)}
#result.sr .actions .advance svg{width:18px;height:16px}
#result.sr .actions:has(#share[hidden]){grid-template-columns:1fr}
#result.sr .actions #share{font-size:clamp(15px,4.4vw,19px);white-space:nowrap}
#result.sr .sr-more{gap:2px 12px;align-items:center;margin-bottom:0}
#result.sr .sr-more :is(.link,button),#result.sr .sr-more #retry{box-shadow:none;min-height:29px;padding:5px 0;font:750 11px/1.2 Arial,sans-serif;white-space:nowrap;letter-spacing:.04em;border-bottom:1px solid #ff92314d;border-radius:0;color:#f5dfc5}
#result.sr .sr-more #retry{color:var(--sun)}
#result.sr .sr-more #retry svg{display:none}
#result.sr #notice{font-size:12px}
#result.sr button:focus-visible,#shareRide :focus-visible{outline:3px solid #fff;outline-offset:3px}
@media(max-height:695px){
 #result.sr .sr-shot{height:min(24vh,145px);aspect-ratio:auto}
 #result.sr .sr-shot canvas{object-position:50% 38%}
 #result.sr>div.sr-card{padding:8px 10px}
 #result.sr .sr-amount{font-size:36px}
 #result.sr #headline{font-size:32px}
 #result.sr .actions{margin-top:0}
 #result.sr .sr-more{gap:2px 9px}
}
@media(min-aspect-ratio:6/5) and (max-height:620px){
 #result.sr{padding:48px 12px 8px}
 #result.sr>div.sr-card{width:min(97vw,770px);max-width:none;padding:12px 14px;display:grid;grid-template-columns:.84fr 1fr;gap:1px 15px}
 #result.sr .sr-card>*{grid-column:2}
 #result.sr .sr-card .sr-shot{grid-column:1;grid-row:1/8;height:100%;margin:0;aspect-ratio:auto;min-height:180px}
 #result.sr .sr-shot canvas{position:absolute;inset:0}
 #result.sr .flag,#result.sr #notice,#result.sr .sr-val small{display:none}
 #result.sr .sr-amount{font-size:32px}
 #result.sr .sr-more :is(.link,button),#result.sr .sr-more #retry{min-height:25px}
 #result.sr .actions .advance{font-size:17px}
 #result.sr .actions #share{font-size:16px}
}
#shareRide{padding:0;width:min(94vw,470px);max-width:none;max-height:94dvh;border:1px solid #ffb237;border-radius:16px;background:#101d2e;color:#fff4d5;box-shadow:0 24px 80px #000b;overscroll-behavior:contain}
#shareRide>div{padding:16px;display:grid;gap:12px}
#shareRide header,#shareRide .shareTools{display:flex;justify-content:space-between;flex-wrap:wrap;align-items:center;gap:9px}
#shareRide h3{font:italic 900 28px/1 Barlow,Impact,sans-serif;text-transform:uppercase;color:#ffcd54;margin:0}
#shareRide canvas{width:100%;height:auto;display:block;border-radius:7px}
#shareRide .shareTools>*{margin:0;display:flex;align-items:center;justify-content:center;flex:1 0 38%;padding:9px 5px;min-height:43px;letter-spacing:.01em;text-transform:uppercase;font:italic 900 18px/1 Barlow,Impact,sans-serif;text-align:center;background:#213345;border:1px solid #547087;border-radius:6px;cursor:pointer;color:#fff6dc;touch-action:manipulation;text-decoration:none}
#shareRide #sendPicture{flex-basis:100%;background:var(--mint);color:#052633}
#shareRide #postX{background:#060b10;color:#fff;border-color:#97a2af}
#shareRide #copyPicture{background:var(--sun);color:#051523;border:0}
#shareRide .shareTools a:not([href]){pointer-events:none;opacity:.45}
#shareRide .shareTools>*:hover{filter:brightness(1.18)}
#shareRide #shareStatus{margin:0;color:#d1e2e9;font-size:14px;line-height:1.3;text-align:center}
#shareURL{box-sizing:border-box;width:100%}
@media(max-height:510px) and (orientation:landscape){
 #shareRide{width:min(95vw,820px)}
 #shareRide>div{grid-template-columns:1fr 1fr;gap:9px}
 #shareRide>div>*{grid-column:2}
 #shareRide #sharePicture{grid-column:1;grid-row:1/5;align-self:center}
 #shareRide .shareTools>*{min-height:36px;font-size:16px}
}
#result.sr>div.sr-card,#result.sr .sr-card>*:not(button),#shareRide>div,#shareRide canvas,#shareRide #shareStatus{touch-action:pan-y}
#shareRide input{user-select:text;-webkit-user-select:text}
@keyframes srSlam{0%{opacity:0;transform:rotate(-18deg) scale(3.2)}55%{opacity:1;transform:rotate(-7deg) scale(.9)}75%{transform:rotate(-7deg) scale(1.06)}100%{opacity:1;transform:rotate(-7deg) scale(1)}}
@keyframes srCardIn{0%{opacity:0;transform:translateY(14px) scale(.97)}100%{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){#result.sr>div.sr-card,#result.sr .sr-stamp.slam{animation:none}}
`

function doc(){return globalThis.document}
function make(tag,cls,text){
 const el=doc().createElement(tag)
 if(cls)el.className=cls
 if(text!=null)el.textContent=text
 return el
}
function injectStyles(){
 const d=doc()
 if(!d)return
 if(d.getElementById?.(STYLE_ID))return
 const style=make('style')
 style.id=STYLE_ID
 style.textContent=CSS
 const host=d.head||d.documentElement||d.body
 if(host)host.appendChild(style)
}
// Keep a single decoded, origin-clean frame. Encoding is deferred until the
// player asks for a share, so the landing never stalls for a JPEG.
let shotGame=null,shownGame=null,shotCanvas=null,countRaf=0
function bindShot(fig,g){
 const preview=fig.querySelector('canvas')
 const same=shotGame===g&&!!shotCanvas
 preview.hidden=!same
 if(same&&preview!==shotCanvas)preview.replaceWith(shotCanvas)
 if(same)shotCanvas.hidden=false
 fig.classList.toggle('has-shot',same)
}
export function finishCrop(g,sw,sh,camera,kit){
 const cw=960,ch=600
 // Frame the rendered riders, including the last hire. Side streets, missed
 // jumps and the ferry put the team at different heights in the portrait view.
 let focusX=.5,focusY=g.track?.395:.29
 if(camera&&kit&&!g.ipo){
  const points=[0,...g.line.map(h=>h.index)].map(i=>{
   const p=kit[i].root.position.clone()
   p.y+=1.02
   return p.project(camera)
  }).filter(p=>Math.abs(p.x)<1.16&&Math.abs(p.y)<1.16&&p.z<1)
  if(points.length){
   const xs=points.map(p=>p.x),ys=points.map(p=>p.y)
   focusX=.5+(Math.min(...xs)+Math.max(...xs))*.25
   focusY=.5-(Math.min(...ys)+Math.max(...ys))*.25
  }
 }
 const w=Math.min(sw,sh*cw/ch),h=w*ch/cw
 const x=Math.max(0,Math.min(sw-w,sw*focusX-w*.5))
 const y=Math.max(0,Math.min(sh-h,sh*focusY-h*.51))
 return {sw,sh,x,y,w,h}
}
export function snapshot(g,ending,canvas,camera,kit){
 if(!g)return
 if(g.phase==='run'){shotGame=null;shownGame=null;return}
 if(g.phase!=='end'||shotGame===g||ending<1.215||!canvas?.width||!canvas.height)return
 try{
  const cw=960,ch=600
  if(!shotCanvas){
   shotCanvas=make('canvas','sr-img')
   shotCanvas.width=cw;shotCanvas.height=ch
   shotCanvas.setAttribute('role','img')
   shotCanvas.setAttribute('aria-label','Your finish')
  }
  const ctx=shotCanvas.getContext('2d')
  const sw=canvas.width,sh=canvas.height
  const {x,y,w,h}=finishCrop(g,sw,sh,camera,kit)
  ctx.drawImage(canvas,x,y,w,h,0,0,cw,ch)
  shotGame=g
  // A low frame rate can jump directly from the landing to the card.
  if(shownGame===g)bindShot(doc().querySelector('#result .sr-shot'),g)
 }catch{shotGame=null}
}
function stampFor(g){
 if(g.outcome==='landed'||g.ipo?.result==='public')return ['CLEAR',courseFor(g).name.toUpperCase()]
 if(g.outcome==='solo')return ['DNF','NO CREW']
 if(g.outcome==='missed'||g.outcome==='late')return ['DNF','MISSED']
 if(g.outcome==='swim'||g.outcome==='private')return ['OUT','WIPED']
 return ['DNF','TRY AGAIN']
}
export function decorateResult(g){
 if(!g||typeof document==='undefined')return
 injectStyles()
 const section=doc().getElementById('result')
 const card=section?.firstElementChild
 if(!section||!card)return
 section.classList.add('sr')
 card.classList.add('sr-card')
 let fig=card.querySelector('.sr-shot')
 if(!fig){
  fig=make('figure','sr-shot')
  const fb=make('span','sr-fallback','Exit Strategy')
  const img=make('canvas','sr-img')
  img.hidden=true
  const stamp=make('div','sr-stamp')
  stamp.append(make('b',null,'#1'),make('small',null,'Top exit'))
  fig.append(fb,img,stamp)
  const actions=card.querySelector('.actions')
  card.insertBefore(fig,card.firstElementChild)
  const val=make('div','sr-val')
  val.append(make('small',null,'Valuation'),make('span','sr-amount','$0'))
  card.insertBefore(val,card.querySelector('#invoice'))
  const more=make('div','sr-more')
  card.insertBefore(more,card.querySelector('#notice'))
 }
 const actions=card.querySelector('.actions')
 const more=card.querySelector('.sr-more')
 const retry=card.querySelector('#retry'),share=card.querySelector('#share')
 // Keep the genuine course buttons and their handlers. Move exactly one into
 // the primary slot on a qualifying win. Reset every button for the next run.
 const next=nextRide(g),primary=next?card.querySelector('#'+next):retry
 for(const id of ['seriesB','demoDay','nextBell']){
  const el=card.querySelector('#'+id)
  el.hidden=id!==next
  if(el.hidden)more.append(el)
 }
 retry.classList.toggle('cta',!next)
 retry.classList.toggle('link',!!next)
 if(next)more.prepend(retry)
 actions.prepend(primary)
 actions.append(share)
 share.hidden=!!g.free
 for(const sel of ['#rideBlue','#cut','#replay','#home','#photo','#playFrame','#lesson']){
  const el=card.querySelector(sel)
  if(el&&more&&el.parentElement!==more)more.appendChild(el)
 }
 if(retry&&/Go again/.test(retry.textContent)&&!(g.track?.key==='demoDay'&&g.outcome==='quiet'))retry.firstChild.nodeValue='Play again '
 share.textContent='Share photo'
 section.dataset.finish=courseFor(g).id
 shownGame=g
 bindShot(fig,g)
 const stamp=fig.querySelector('.sr-stamp')
 const [big,small]=stampFor(g)
 stamp.querySelector('b').textContent=big
 stamp.querySelector('small').textContent=small
 stamp.classList.remove('slam')
 void stamp.offsetWidth
 stamp.classList.add('slam')
 const invoice=card.querySelector('#invoice')
 if(invoice){
  const bits=[g.ipo?g.ipo.stamps+' tokens':g.line.length+' hires',g.gongs!=null?g.gongs+' gongs':null,(g.ipo?.at??g.time).toFixed(2)+'s'].filter(Boolean)
  invoice.textContent=bits.join('  ·  ')
 }
 const amount=card.querySelector('.sr-amount')
 if(amount){
  if(countRaf)cancelAnimationFrame(countRaf)
  const target=cleanScore(g.score)
  const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if(reduce||typeof requestAnimationFrame!=='function'){
   amount.textContent='$'+target.toLocaleString('en-US')
  }else{
   const start=performance.now(),dur=780
   amount.textContent='$0'
   const tick=now=>{
    const f=Math.min(1,(now-start)/dur),e=1-Math.pow(1-f,3)
    amount.textContent='$'+Math.round(target*e).toLocaleString('en-US')
    countRaf=f<1?requestAnimationFrame(tick):0
   }
   countRaf=requestAnimationFrame(tick)
  }
 }
}
function normalizeCourse(course,game){
 const list=COURSES[game]||COURSES.exit
 const raw=String(course??'').trim().toUpperCase()
 if(list.some(([key])=>key===raw))return raw
 if(game==='exit'&&raw==='MAIN')return 'F'
 return list[0][0]
}
function normalizeGame(tag,course,run){
 if(tag==='bread')return 'bread'
 if(tag==='exit')return 'exit'
 if(String(course??'').trim().toUpperCase()==='R')return 'bread'
 if(typeof run?.replay==='string'&&run.replay.startsWith('BR1-'))return 'bread'
 return 'exit'
}
function keyOf(game,course){return game+':'+course}
function cleanScore(v){
 const n=typeof v==='number'?v:Number(v)
 return Number.isFinite(n)?n:0
}
function normalizeRows(input){
 if(!Array.isArray(input))return []
 const rows=[]
 for(const r of input){
  if(!r||typeof r!=='object')continue
  rows.push({
   rank:Number.isFinite(Number(r.rank))?Number(r.rank):0,
   name:String(r.name??'').slice(0,3),
   score:cleanScore(r.score),
   id:r.id==null?'':String(r.id),
   replay:typeof r.replay==='string'?r.replay:String(r.replay??'')
  })
 }
 rows.sort((a,b)=>b.score-a.score)
 return rows
}
function cleanRows(input){
 return normalizeRows(input).slice(0,10).map((r,i)=>({...r,rank:i+1}))
}
function isLocalId(id){return String(id??'').startsWith('local-')}
function dedupeLocal(input){
 const seen=new Set(),rows=[]
 for(const r of normalizeRows(input)){
  if(!isLocalId(r.id))continue
  if(r.replay&&seen.has(r.replay))continue
  if(r.replay)seen.add(r.replay)
  rows.push(r)
  if(rows.length>=10)break
 }
 return rows.map((r,i)=>({...r,rank:i+1}))
}
function sameRows(a,b){
 return a.length===b.length&&a.every((r,i)=>r.id===b[i].id&&r.name===b[i].name&&r.score===b[i].score&&r.replay===b[i].replay)
}
function mergeRows(rows,entry){
 const base=Array.isArray(rows)?rows.slice():[]
 base.push(entry)
 return cleanRows(base)
}
function validName(name){return /^[A-Z]{3}$/.test(name)}
function cleanName(value){return String(value??'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,3)}
export function validReplay(replay,game){
 const s=typeof replay==='string'?replay:''
 return game==='bread'?/^BR1-[A-Za-z0-9_-]+$/.test(s):/^ES[157]-[A-Za-z0-9_-]+$/.test(s)
}
function byteLength(text){
 if(typeof TextEncoder!=='undefined')return new TextEncoder().encode(text).length
 let n=0
 for(let i=0;i<text.length;i++){
  const c=text.charCodeAt(i)
  if(c<128)n++
  else if(c<2048)n+=2
  else if(c>=0xd800&&c<=0xdbff)n+=4
  else n+=3
 }
 return n
}
function formatScore(score,game){
 const n=cleanScore(score)
 return (game==='exit'?'$':'')+n.toLocaleString('en-US')
}
function readStore(key){
 try{
  const raw=globalThis.localStorage?.getItem(STORE+key)
  if(!raw)return null
  return cleanRows(JSON.parse(raw))
 }catch{return null}
}
function writeStore(key,rows){
 try{
  const store=globalThis.localStorage
  if(!store)return false
  store.setItem(STORE+key,JSON.stringify(rows.slice(0,10)))
  return true
 }catch{return false}
}
function saveStore(key,rows){
 if(!writeStore(key,rows))return false
 const saved=readStore(key)
 return !!saved&&sameRows(saved,rows.slice(0,10))
}
function readName(){
 try{return cleanName(globalThis.localStorage?.getItem(STORE+'name')||'')}catch{return ''}
}
function writeName(name){
 try{globalThis.localStorage?.setItem(STORE+'name',name)}catch{}
}
function sameEntry(a,b){
 if(!a||!b)return false
 if(a.id&&b.id&&String(a.id)===String(b.id))return true
 return a.name===b.name&&cleanScore(a.score)===cleanScore(b.score)
}
function gapText(rows,run,game){
 const score=cleanScore(run.score)
 let above=null
 for(const row of rows){
  if(row.score>=score)above=row
  else break
 }
 const spot=rows.findIndex(row=>row.score<score)
 const rank=spot<0?rows.length+1:spot+1
 if(!rows.length)return 'First score on the board'
 if(!above)return 'Top of the board — set the pace'
 const gap=Math.max(0,above.score-score)
 if(gap===0)return 'Tied with #'+above.rank+' '+above.name+' — first in stays ahead'
 return formatScore(gap,game)+' behind #'+above.rank+' '+above.name
}
function cleanError(data,status){
 if(data&&typeof data.error==='string'&&data.error.trim())return data.error.trim().slice(0,240)
 return status&&status>=400?'Score could not be posted.':'Score could not be posted.'
}

export function podium(options={}){
 const race=typeof options.race==='function'?options.race:null
 const closed=typeof options.closed==='function'?options.closed:null
 const tagGame=typeof options.game==='string'?options.game.toLowerCase():''
 const cache=new Map()
 const versions=new Map()
 const inflight=new Map()
 const localRows=new Map()
 const offline=new Set()
 const pendingLegacy=new Set()
 const local=key=>localRows.get(key)||readStore(key+'.device')||[]
 function disconnected(key){
  offline.add(key)
  const mine=local(key)
  cache.set(key,mine.length?mine:readStore(key)||[])
  if(key===keyOf(currentGame,currentCourse)){renderRows();renderEntry()}
 }
 let dialog=null,panel=null,tabsEl=null,rowsEl=null,emptyEl=null,statusEl=null
 let entryEl=null,entryLabel=null,entryScore=null,gapEl=null,inputEl=null,postEl=null,messageEl=null
 let currentGame=normalizeGame(tagGame,null,null)
 let currentCourse=normalizeCourse(options.course,currentGame)
 let run=null,runGame=null,runCourse=null,posted=false,posting=false,opened=false
 let activeId=''
 let tabButtons=[]
 let requestCounter=0

 for(const [g,list] of Object.entries(COURSES)){
  for(const [course] of list){
   const key=keyOf(g,course)
   const device=readStore(key+'.device')||[]
   const world=readStore(key)||[]
   const worldLocal=world.filter(r=>isLocalId(r.id))
   const rows=dedupeLocal([...device.filter(r=>isLocalId(r.id)),...worldLocal])
   const saved=sameRows(device,rows)||saveStore(key+'.device',rows)
   if(saved&&worldLocal.length)saveStore(key,cleanRows(world.filter(r=>!isLocalId(r.id))))
   if(!saved&&worldLocal.length)pendingLegacy.add(key)
   if(rows.length||!saved)localRows.set(key,rows)
  }
 }
 function ensureDialog(){
  injectStyles()
  if(dialog)return dialog
  const d=doc()
  dialog=make('dialog','podium');dialog.id='highScores'
  dialog.setAttribute('aria-label','Leaderboard')
  panel=make('div','pd-panel')
  const head=make('header','pd-head')
  const titles=make('div')
  titles.appendChild(make('span','pd-kicker','Exit Strategy  ·  World top 10'))
  const title=make('h2','pd-title','Leaderboard')
  titles.appendChild(title)
  const x=make('button','pd-x','×');x.id='closeScores'
  x.type='button'
  x.setAttribute('aria-label','Close leaderboard')
  x.addEventListener('click',()=>close())
  head.appendChild(titles)
  head.appendChild(x)
  tabsEl=make('nav','pd-tabs')
  tabsEl.setAttribute('role','tablist')
  tabsEl.setAttribute('aria-label','Courses')
  entryEl=make('section','pd-entry')
  entryEl.hidden=true
  const entryTop=make('div','pd-entry-top')
  entryLabel=make('span','pd-entry-label','Post your exit')
  entryScore=make('span','pd-entry-score','')
  entryTop.appendChild(entryLabel)
  entryTop.appendChild(entryScore)
  gapEl=make('p','pd-gap','')
  const postRow=make('div','pd-post-row')
  const input=make('input','pd-initials')
  input.type='text'
  input.maxLength=3
  input.autocomplete='off'
  input.spellcheck=false
  input.setAttribute('inputmode','text')
  input.setAttribute('aria-label','Your three initials')
  input.setAttribute('placeholder','AAA')
  inputEl=input
  input.value=readName()
  input.addEventListener('input',()=>{
   const clean=cleanName(input.value)
   if(input.value!==clean)input.value=clean
  })
  input.addEventListener('keydown',e=>{
   if(e.key==='Enter'){e.preventDefault();submit()}
  })
  postEl=make('button','pd-post','Post score')
  postEl.type='button'
  postEl.addEventListener('click',async()=>{
   if(!posted)return submit()
   const url=location.origin+location.pathname+'#scores/'+runCourse+'/'+activeId
   try{
    await navigator.clipboard.writeText(url)
    postEl.textContent='Link copied!'
   }catch{
    if(navigator.share)navigator.share({title:'Race my exit',url}).catch(()=>{})
    else setMessage(url)
   }
  })
  postRow.appendChild(input)
  postRow.appendChild(postEl)
  messageEl=make('p','pd-message','')
  messageEl.setAttribute('role','status')
  entryEl.appendChild(entryTop)
  entryEl.appendChild(gapEl)
  entryEl.appendChild(postRow)
  entryEl.appendChild(messageEl)
  statusEl=make('div','pd-status','')
  const board=make('section','pd-board')
  rowsEl=make('ol','pd-rows')
  rowsEl.setAttribute('aria-label','Top ten racers')
  emptyEl=make('p','pd-empty','Land the first score on this course.')
  emptyEl.hidden=true
  board.appendChild(statusEl)
  board.appendChild(rowsEl)
  board.appendChild(emptyEl)
  const foot=make('footer','pd-foot','Pick a racer to chase their ghost')
  panel.appendChild(head)
  panel.appendChild(tabsEl)
  panel.appendChild(entryEl)
  if(options.pacer){
   const heat=make('button','pd-heat')
   heat.type='button'
   heat.append(make('span',null,'Beat the house'),make('b'),make('span',null,'Race ▶'))
   panel.appendChild(heat)
  }
  panel.appendChild(board)
  panel.appendChild(foot)
  dialog.appendChild(panel)
  dialog.addEventListener('close',notifyClosed)
  dialog.addEventListener('click',e=>{if(e.target===dialog)close()})
  const host=d.body||d.documentElement
  host.appendChild(dialog)
  return dialog
 }
 function notifyClosed(){
  if(!opened)return
  opened=false
  try{closed?.()}catch{}
 }
 function renderTabs(){
  if(!tabsEl)return
  while(tabsEl.firstChild)tabsEl.removeChild(tabsEl.firstChild)
  tabButtons=[]
  const list=COURSES[currentGame]||COURSES.exit
  tabsEl.className='pd-tabs'+(list.length<4?' few':'')
  for(const [code,label] of list){
   const tab=make('button','pd-tab')
   tab.type='button'
   tab.setAttribute('role','tab')
   tab.setAttribute('aria-selected',String(code===currentCourse))
   tab.dataset.course=code
   tab.appendChild(make('span',null,label))
   tab.addEventListener('click',()=>{
    if(code===currentCourse)return
    currentCourse=code
    renderTabs()
    renderRows()
    renderEntry()
    load(currentGame,code)
   })
   tabsEl.appendChild(tab)
   tabButtons.push(tab)
  }
 }
 function renderRows(){
  if(!rowsEl)return
  while(rowsEl.firstChild)rowsEl.removeChild(rowsEl.firstChild)
  const key=keyOf(currentGame,currentCourse)
  const rows=cache.get(key)||[]
  const isOffline=offline.has(key)
  const onDevice=isOffline&&local(key).length>0
  const kicker=!isOffline?'Exit Strategy  ·  World top 10':onDevice||!rows.length?'Exit Strategy  ·  On this device':'Exit Strategy  ·  World scores'
  panel.querySelector('.pd-kicker').textContent=kicker
  setStatus(isOffline?'Offline':'')
  if(options.pacer){
   const linked=location.hash.match(/^#scores\/([FDBP])\/(\d+)$/)
   const invited=linked?.[1]===currentCourse&&rows.find(r=>r.id===linked[2])
   const above=posted&&currentCourse===runCourse&&rows.findLast(r=>r.score>=run.score&&r.id!==activeId)
   const cut=above||invited||options.pacer(currentCourse)
   const heat=panel.querySelector('.pd-heat')
   heat.firstChild.textContent=above?'Next rival':invited?'You’re invited':'Beat the house'
   heat.querySelector('b').textContent=cut.name+'  ·  '+formatScore(cut.score,currentGame)
   heat.onclick=()=>pick(cut)
  }
  for(const row of rows.slice(0,10)){
   const li=make('li')
   const button=make('button','pd-row')
   button.type='button'
   button.dataset.rank=String(row.rank)
   button.setAttribute('aria-label','Challenge '+row.name+' rank '+row.rank+' score '+formatScore(row.score,currentGame))
   if(row.rank===1)button.className='pd-row leader'
   if(activeId&&sameEntry(row,{id:activeId}))button.className+=' mine'
   const rank=make('span','pd-rank',String(row.rank).padStart(2,'0'))
   const name=make('span','pd-name',row.name)
   const score=make('span','pd-score',formatScore(row.score,currentGame))
   const go=make('span','pd-go','▶')
   button.appendChild(rank)
   button.appendChild(name)
   button.appendChild(score)
   button.appendChild(go)
   button.addEventListener('click',()=>pick(row))
   li.appendChild(button)
   rowsEl.appendChild(li)
  }
  if(emptyEl){
   emptyEl.hidden=rows.length>0
   if(!rows.length)emptyEl.textContent=isOffline?'No scores saved on this device yet.':'Land the first score on this course.'
  }
 }
 function renderEntry(){
  if(!entryEl)return
  const show=!!run&&currentGame===runGame&&currentCourse===runCourse
  entryEl.hidden=!show
  if(!show)return
  entryLabel.textContent=runGame==='bread'?'Post your run':'Post your exit'
  entryScore.textContent=formatScore(run.score,runGame)
  const key=keyOf(runGame,runCourse)
  gapEl.textContent=posted?'':gapText(cache.get(key)||[],run,runGame)
  if(inputEl){
   const remembered=readName()
   if(!inputEl.value&&remembered)inputEl.value=remembered
   inputEl.disabled=posting||posted
  }
  if(postEl){
   const shareable=posted&&/^https?:/.test(location.protocol)&&/^\d+$/.test(activeId)&&cache.get(key)?.some(r=>r.id===activeId)
   postEl.textContent=posting?'Posting…':shareable?'Copy challenge':posted?'Saved':'Post score'
   postEl.disabled=posting||posted&&!shareable
  }
 }
 function setStatus(text){
  if(!statusEl)return
  statusEl.textContent=text||''
 }
 function setMessage(text,kind=''){
  if(!messageEl)return
  messageEl.textContent=text||''
  messageEl.className='pd-message'+(kind?' '+kind:'')
 }
 function setRows(game,course,rows){
  const key=keyOf(game,course)
  const clean=cleanRows(rows)
  offline.delete(key)
  cache.set(key,clean)
  versions.set(key,(versions.get(key)||0)+1)
  if(!pendingLegacy.has(key))writeStore(key,clean)
  if(game===currentGame&&course===currentCourse){
   renderRows()
   renderEntry()
  }
 }
 async function load(game,course,opts={}){
  const key=keyOf(game,course)
  if(!opts.force&&inflight.has(key))return inflight.get(key)
  const stored=readStore(key)
  if(stored&&stored.length&&!cache.has(key)){
   cache.set(key,stored)
   if(game===currentGame&&course===currentCourse){renderRows();renderEntry()}
  }
  const fetcher=globalThis.fetch
  if(typeof fetcher!=='function'){disconnected(key);return null}
  const version=versions.get(key)||0
  const request=++requestCounter
  const url=SCORES+'?game='+encodeURIComponent(game)+'&course='+encodeURIComponent(course)
  const controller=typeof AbortController!=='undefined'?new AbortController():null
  const timer=controller?setTimeout(()=>controller.abort(),7000):null
  timer?.unref?.()
  const promise=(async()=>{
   try{
    const res=await fetcher(url,{method:'GET',headers:{Accept:'application/json'},signal:controller?.signal})
    let data=null
    try{data=await res.json()}catch{}
    if(!res.ok||data?.error||!Array.isArray(data?.rows)){
     disconnected(key)
     return null
    }
    if((versions.get(key)||0)!==version)return cache.get(key)||null
    setRows(game,course,data.rows)
    if(game===currentGame&&course===currentCourse)setStatus('')
    return cache.get(key)||[]
   }catch{
    if(versions.get(key)===version||!versions.has(key))disconnected(key)
    return null
   }finally{
    if(timer)clearTimeout(timer)
   }
  })()
  inflight.set(key,promise)
  try{await promise}catch{}finally{if(inflight.get(key)===promise)inflight.delete(key)}
  return promise
 }
 function pick(row){
  const course=currentCourse
  const copy={...row}
  close()
  race?.(course,copy)
 }
 function submit(){
  if(!run||!runCourse||currentGame!==runGame||currentCourse!==runCourse||posting||posted)return
  const name=cleanName(inputEl?.value||'')
  if(inputEl&&inputEl.value!==name)inputEl.value=name
  if(!validName(name)){
   setMessage('Enter three initials (A–Z).','bad')
   inputEl?.focus?.()
   return
  }
  if(!Number.isFinite(run.score)){
   setMessage('This run has no score to post.','bad')
   return
  }
  if(!validReplay(run.replay,runGame)){
   setMessage((runGame==='bread'?'Replay must be a BR1 string.':'Use an ES1, ES5 or ES7 replay.'),'bad')
   return
  }
  const submission=run
  const body={game:runGame,course:runCourse,name,replay:String(run.replay)}
  const payload=JSON.stringify(body)
  if(byteLength(payload)>BODY_LIMIT){
   setMessage('That replay is too large to post.','bad')
   return
  }
  writeName(name)
  posting=true
  setMessage('')
  renderEntry()
  const key=keyOf(runGame,runCourse)
  const fetcher=globalThis.fetch
  if(typeof fetcher!=='function'){
   finishLocal(body,run)
   return
  }
  fetcher(SCORES,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:payload})
   .then(async res=>{
    let data=null
    try{data=await res.json()}catch{}
    if(!res.ok||data?.error||!data?.entry){
     const err=new Error(cleanError(data,res.status))
     err.server=true
     throw err
    }
    return data
   })
   .then(data=>{
    if(run!==submission){setRows(body.game,body.course,data.rows);return}
    const rows=Array.isArray(data.rows)&&data.rows.length?data.rows:mergeRows(cache.get(key)||[],data.entry)
    const entry={
     rank:Number.isFinite(Number(data.entry.rank))?Number(data.entry.rank):1,
     name:String(data.entry.name??name).slice(0,3),
     score:cleanScore(data.entry.score??run.score),
     id:data.entry.id==null?'':String(data.entry.id),
     replay:typeof data.entry.replay==='string'?data.entry.replay:String(run.replay)
    }
    setRows(runGame,runCourse,rows)
    activeId=String(entry.id)
    posted=true
    posting=false
    setMessage(entry.score>run.score?'Your best holds at #'+entry.rank:entry.rank===1?'You lead the board!':'You’re #'+entry.rank+' worldwide','good')
    renderRows()
    renderEntry()
   })
   .catch(err=>{
    if(run!==submission)return
    posting=false
    if(err?.server){
     setMessage(err.message||'Score could not be posted.','bad')
     renderEntry()
    }else{
     finishLocal(body,run)
    }
   })
 }
 function finishLocal(body,finished){
  const key=keyOf(body.game,body.course)
  const stages=globalThis.performance?.now?.()||0
  const entry={
   rank:0,
   name:body.name,
   score:cleanScore(finished.score),
   id:'local-'+stages+'-'+Math.random().toString(36).slice(2,8),
   replay:body.replay
  }
  const previous=local(key)
  const rows=dedupeLocal([entry,...previous])
  const placed=rows.find(r=>r.id===entry.id)
  const higherReplay=!placed&&previous.some(r=>r.replay===entry.replay&&cleanScore(r.score)>entry.score)
  const saved=placed?saveStore(key+'.device',rows):false
  if(saved&&placed){
   entry.rank=placed.rank
   localRows.set(key,rows)
   versions.set(key,(versions.get(key)||0)+1)
   disconnected(key)
   activeId=entry.id
   posted=true
   posting=false
   setMessage('Offline — saved on this device.','good')
   renderRows()
   renderEntry()
   return
  }
  posting=false
  setMessage(placed?'Could not save on this device. Try again.':higherReplay?'Kept your higher score for this run.':'Missed this device’s top 10. Run not saved.','bad')
  renderEntry()
 }
 function open(course,finished=null){
  const requestedGame=normalizeGame(tagGame,course,finished)
  currentGame=requestedGame
  currentCourse=normalizeCourse(course,currentGame)
  run=finished&&typeof finished==='object'?finished:null
  runGame=run?currentGame:null
  runCourse=run?currentCourse:null
  posted=false
  posting=false
  activeId=''
  setMessage('')
  ensureDialog()
  renderTabs()
  renderRows()
  renderEntry()
  if(entryEl)entryEl.hidden=!run
  if(inputEl&&run){
   const remembered=readName()
   if(!inputEl.value&&remembered)inputEl.value=remembered
  }
  const key=keyOf(currentGame,currentCourse)
  if(!cache.has(key)){
   const stored=readStore(key)
   if(stored&&stored.length)cache.set(key,stored)
  }
  if(!dialog.open){
   try{dialog.showModal()}catch{dialog.setAttribute('open','')}
   opened=true
  }
  load(currentGame,currentCourse)
  if(run&&!matchMedia('(pointer:coarse)').matches)setTimeout(()=>{try{inputEl?.focus?.({preventScroll:true})}catch{inputEl?.focus?.()}},0)
  else setTimeout(()=>{try{dialog.querySelector?.('.pd-x')?.focus?.()}catch{}},0)
 }
 function close(){
  if(dialog&&dialog.open){
   try{dialog.close()}catch{}
  }
  notifyClosed()
 }
 function peek(course){
  const game=tagGame==='bread'?'bread':tagGame==='exit'?'exit':normalizeGame(tagGame,course,null)
  const code=normalizeCourse(course,game)
  const key=keyOf(game,code)
  const rows=cache.get(key)||localRows.get(key)||readStore(key)||[]
  if(!rows.length)return null
  return {...rows[0]}
 }
 injectStyles()
 const firstGame=normalizeGame(tagGame,currentCourse,null)
 const firstCourse=normalizeCourse(currentCourse,firstGame)
 load(firstGame,firstCourse).catch(()=>{})
 return {open,close,peek}
}
