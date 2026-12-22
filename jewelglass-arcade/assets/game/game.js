"use strict";(()=>{var We=Uint8Array.fromBase64||(()=>{for(var e=new Uint8Array(128),t=0;t<64;t++)e[t<26?t+65:t<52?t+71:t<62?t-4:t*4-205]=t;return n=>{for(var o=n.length,r=new Uint8Array((o-(n[o-1]=="=")-(n[o-2]=="="))*3/4|0),c=0,p=0;c<o;){var f=e[n.charCodeAt(c++)],b=e[n.charCodeAt(c++)],m=e[n.charCodeAt(c++)],I=e[n.charCodeAt(c++)];r[p++]=f<<2|b>>4,r[p++]=b<<4|m>>2,r[p++]=m<<6|I}return r}})();var j=["Prism Stacks","Copper Columns","Ember Crossing","Fourfold Garden","Bramble Mosaic","Aerie Trail","Dynamo Hall","Storm Loom","Moonwood Patrol","Sunstone Sands","Cloverlight Glen","Emberleaf Temple","Honeypot Row","Starlit Grimoire"];var Le=[{cols:3,rows:3,rule:"columns",names:["Spade","Red seven","Gold bars","Gold bell","Dice","Blue diamond"],pays:[2,3,4,6,9,14],instructions:"Match all three symbols in any column. Each matching column pays separately."},{cols:3,rows:3,rule:"diagonals",names:["Goblet","Ruby","Scepter","Crown","Lion Seal","Sunstone"],pays:[3,4,6,8,11,16],instructions:"Match all three symbols on either diagonal. The center belongs to both lines."},{cols:3,rows:3,rule:"corners",names:["Seed","Sprout","Leaf","Bloom","Dewdrop","Sunflower"],pays:[9,12,16,22,30,45],instructions:"Match the same symbol in all four corners. Other positions do not affect the result."},{cols:5,rows:3,rule:"clusters",names:["Berry","Pear","Peach","Fig","Starfruit","Crystal Bloom"],pays:[2,3,4,6,8,12],instructions:"Four or more identical symbols touching by edges score as a cluster. Each symbol beyond four adds another share of the bet."},{cols:5,rows:3,rule:"ways",names:["Feather","Egg","Peak","Falcon","Owl","Sky Crest"],pays:[1,2,3,4,6,9],instructions:"Match a symbol on at least three consecutive reels starting at the left. Each additional reel increases the payout. Each symbol pays once per round."},{cols:5,rows:3,rule:"scatter",names:["Copper","Silver","Gold","Coil","Rotor","Dynamo"],pays:[2,3,4,5,7,10],instructions:"Find five or more of the same symbol anywhere on the board. Each symbol beyond five adds another share of the bet."},{cols:3,rows:5,rule:"links",names:["Cloud","Rain","Leaf","Bolt","Hail","Storm Bloom"],pays:[2,3,4,6,8,12],instructions:"Match three identical symbols across any row. Each matching row pays separately."},{cols:5,rows:3,rule:"wild",names:["Paw","Pine","Moon","Raven","Wolf","Wild Star"],pays:[2,3,4,6,9,13],instructions:"Match five across a row. Wild Stars substitute for a symbol on that row. A row of five Wild Stars pays on its own."}],$n=[29,25,20,14,9,3];function It(e,t=Math.random){return Array.from({length:e.cols*e.rows},()=>{let n=t()*100;return $n.findIndex(o=>(n-=o)<0)})}function Dt(e,t,n){let{cols:o,rows:r,rule:c,pays:p,names:f}=e,b=[],m=(h,y,M,$=1,x=!0)=>{b.push({name:h,cells:y,multiplier:$,payout:Math.round(n*p[M]*$/2),trace:x})},I=(h,y)=>{let M=c==="wild"?y.map($=>t[$]).find($=>$!==5)??5:t[y[0]];M>=0&&y.every($=>t[$]===M||c==="wild"&&t[$]===5)&&m(h,y,M,1,c!=="corners")};if(c==="columns")for(let h=0;h<o;h++)I("Column "+(h+1),Array.from({length:r},(y,M)=>M*o+h));else if(c==="diagonals")I("Falling diagonal",[0,4,8]),I("Rising diagonal",[6,4,2]);else if(c==="corners")I("Four corners",[0,2,6,8]);else if(c==="links"||c==="wild")for(let h=0;h<r;h++)I("Row "+(h+1),Array.from({length:o},(y,M)=>h*o+M));else if(c==="clusters"){let h=new Set;for(let y=0;y<t.length;y++){if(h.has(y))continue;let M=t[y],$=[y];h.add(y);for(let x of $){let k=[x%o>0?x-1:-1,x%o<o-1?x+1:-1,x-o,x+o];for(let z of k)t[z]!==M||h.has(z)||(h.add(z),$.push(z))}$.length>=4&&m(f[M]+" cluster",$,M,$.length-3,!1)}}else f.forEach((h,y)=>{let M=t.flatMap((x,k)=>x===y?[k]:[]);if(c==="scatter"){M.length>=5&&m(h+" scatter",M,y,M.length-4,!1);return}let $=0;for(;$<o&&M.some(x=>x%o===$);)$++;$>=3&&m(h+" trail",M.filter(x=>x%o<$),y,$-2,!1)});return{wins:b,payout:b.reduce((h,y)=>h+y.payout,0)}}
const prismTiers = [
  {weight:29, pays:10, symbols:[0,11,7]},
  {weight:27, pays:16, symbols:[1,10,15]},
  {weight:19, pays:25, symbols:[2,9,14]},
  {weight:13, pays:45, symbols:[3,8,6]},
  {weight:8, pays:90, symbols:[4,12]},
  {weight:4, pays:180, symbols:[5,13]}
];
const prismNames = [
  "Cherries","Lemon","Plum","Watermelon","Seven","Diamond","Crown","Bell",
  "Ace (A)","King (K)","Queen (Q)","Jack (J)","Sun","Prism","Chest","Hourglass"
];
const se = prismNames.map((name,id) => ({
  name, pays: prismTiers.find(tier => tier.symbols.includes(id)).pays
}));
const V2 = globalThis.JG_V2;
if (V2) {
  Le = V2.GAMES.slice(1);
}
function gameSymbols(index) {
  if (V2) return V2.GAMES[index].names.map(name => ({name}));
  if (!index) return se;
  const symbols = Le[index-1].names.map(name => ({name}));
  for (let id = 12; id <= 15; id++) symbols[id] = se[id];
  return symbols;
}
var qe=[{name:"Top",cells:[0,1,2]},{name:"Middle",cells:[3,4,5]},{name:"Bottom",cells:[6,7,8]},{name:"Falling diagonal",cells:[0,4,8]},{name:"Rising diagonal",cells:[6,4,2]},{name:"Left column",cells:[0,3,6]},{name:"Center column",cells:[1,4,7]},{name:"Right column",cells:[2,5,8]}],ue=1e3,_=[5,10,25,50,100],de=11e3,xn=[{value:1,below:.94},{value:2,below:.98},{value:3,below:.995},{value:4,below:.999},{value:5,below:1}];function Gt(e){return xn.find(t=>e<t.below)?.value??5}
var je = [8,6,9,12,13,14,10,15,11];
function Wt(random = Math.random) {
  return V2 ? V2.drawGrid(0, random) : Array.from({length:15}, () => Math.floor(random()*12));
}

function welcomeTodayKey(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function readPrismBonus(bonus) {
  if (!bonus || !_.includes(bonus.bet) || !Number.isInteger(bonus.left) ||
      bonus.left < 1 || bonus.left > 150) return;
  return {left:bonus.left, bet:bonus.bet, extended:bonus.extended === true};
}

function activePrismBonus() {
  const gameBonus = E === 0 ? s.prismBonus : s.gameBonuses?.[E];
  return gameBonus || s.sharedFreeSpins;
}

function drawCatalogGrid(game, random = Math.random) {
  return V2 ? V2.drawGrid(game.id, random) : It(game, random);
}

function scoreCatalog(game, grid, bet, bonus) {
  return V2 ? V2.scoreSpin(game.id, grid, bet, bonus) : {wins:[], effects:new Map(), messages:[], payout:0};
}

function qt(grid, bet, multiplier, bonus) {
  return V2 ? V2.scoreSpin(0, grid, bet, bonus) : {wins:[], effects:new Map(), messages:[], payout:0};
}

function settleFeatures(grid,bet,bonus,wins,effects) {
  return {wins, effects, messages:[], payout:wins.reduce((sum,win)=>sum+win.payout,0)};
}

function prismStatus() {
  if (H || C) return "";
  const messages = ge ? [...(le.messages ?? [])] : [];
  const bonus = activePrismBonus();
  if (bonus) messages.push(bonus.left + " free spins left");
  return messages.length ? `<div class="prism-status" role="status">${messages.join(" · ")}</div>` : "";
}

function prismRules(index = E) {
  const g = V2 ? V2.GAMES[index] : null;
  const names = g ? g.names : se.map(x => x.name);
  const icons = [12,13,14,15].map(id =>
    `<figure><img width="46" height="46" src="${re(id,index)}" alt=""><figcaption>${names[id]}</figcaption></figure>`
  ).join("");
  return `<h2>${j[index]} features</h2><div class="prism-icons">${icons}</div>
    <p>${names[12]} substitutes for regular symbols to complete winning combinations. The other three feature symbols trigger anywhere on the board.</p>
    <p>Three or more ${names[13]} symbols on a paid spin award 5 Free Spins at the triggering bet with boosted payouts. Auto Spin pauses so you can play each free spin.</p>
    <p>Two or more ${names[15]} symbols during an eligible free spin add +1 Free Spin, once per bonus round.</p>
    <p>Three or more ${names[14]} symbols award an instant bonus of 2×, 3× or 5× the total bet with equal probability, once per spin.</p>`;
}

function drawPrismEffect(ctx, target, time, left, top, width, height, images) {
  if (V2) {
    V2.drawCellEffect(ctx, E, target, time, left, top, width, height, images, s.reduced || Re.matches);
    return;
  }
}
var Fe="jewelglass.guest.v1",ot="jewelglass.age.v2",jt="jewelglass.age.v1",Ue=[100,200,300,0,500,1e3,400,500,0,1e3],Sn=[100,150,200,250],welcomeGift=500,Oe=()=>({credits:ue,best:0,points:0,highestPayout:0,spins:0,bet:_[1],sound:!0,music:!0,reduced:!1,leftHand:!1,turbo:!1,reminder:0});function Ft(){try{let e=localStorage.getItem(ot);return e==="adult"||e==="underage"?e:localStorage.getItem(jt)==="underage"?"underage":null}catch{return null}}function Ot(e){try{return localStorage.setItem(ot,e),!0}catch{return!1}}function _t(){try{return localStorage.getItem(Fe)!==null}catch{return!1}}
const weeklyGiftTarget = 250;
const weeklyGiftPrizes = [100, 200, 300, 400, 500];
const weekLength = 7 * 24 * 60 * 60 * 1000;
const firstMonday = Date.UTC(1970, 0, 5);

function readWeeklyGift(value) {
  if (!value || !Number.isSafeInteger(value.week) || value.week < 0) return;
  if (!Number.isSafeInteger(value.points) || value.points < 0) return;
  if (!Number.isSafeInteger(value.reward) || value.reward < 0 || value.reward > weeklyGiftPrizes.at(-1)) return;
  return { week: value.week, points: Math.min(weeklyGiftTarget, value.points), reward: value.reward };
}

function currentWeeklyGift(saved) {
  const week = Math.floor((Date.now() - firstMonday) / weekLength);
  return saved && saved.week >= week ? saved : { week, points: 0, reward: 0 };
}

function addWeeklyGiftPoints(points) {
  if (points <= 0) return;
  globalThis.JG_REWARDS?.addPoints(s, points);
  const gift = currentWeeklyGift(s.weeklyGift);
  if (gift.reward) return;
  s.weeklyGift = { ...gift, points: Math.min(weeklyGiftTarget, gift.points + points) };
}

function randomRewardIndex(count) {
  const draw = new Uint32Array(1);
  const limit = 2 ** 32 - (2 ** 32 % count);
  do {
    crypto.getRandomValues(draw);
  } while (draw[0] >= limit);
  return draw[0] % count;
}

function renderWeeklyGift(error = "") {
  const gift = currentWeeklyGift(s.weeklyGift);
  const ready = !gift.reward && gift.points >= weeklyGiftTarget;
  const button = oe("weekly-gift-button");
  button.toggleAttribute("data-ready", ready);
  button.setAttribute("aria-label", ready ? "Weekly gift ready" : "Weekly gift");
  const progress = oe("weekly-gift-progress");
  progress.max = weeklyGiftTarget;
  progress.value = gift.points;
  progress.hidden = Boolean(gift.reward);
  let status = B(gift.points) + " / " + B(weeklyGiftTarget) + " gameplay points earned this week.";
  if (gift.reward) status = "You received " + B(gift.reward) + " virtual credits this week.";
  else if (ready && s.credits >= de) status = "Spend some virtual credits to make room for your gift.";
  else if (ready) status = "Your gift is ready. Open it for 500?1,500 virtual credits, up to your balance limit.";
  oe("weekly-gift-status").textContent = error || status;
  const nextWeek = new Date(firstMonday + (gift.week + 1) * weekLength);
  const date = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
  oe("weekly-gift-reset").textContent = "Resets " + date.format(nextWeek) + " at 00:00 UTC.";
  oe("weekly-gift-claim").disabled = !ready || s.credits >= de;
}

function claimWeeklyGift() {
  if (!pe || ae !== "adult") return;
  const saved = Nt();
  const gift = currentWeeklyGift(saved.weeklyGift);
  if (gift.reward || gift.points < weeklyGiftTarget || saved.credits >= de) {
    s = saved;
    P();
    return;
  }
  const prize = weeklyGiftPrizes[randomRewardIndex(weeklyGiftPrizes.length)];
  const reward = Math.min(prize, de - saved.credits);
  const credits = saved.credits + reward;
  const next = { ...saved, credits, best: Math.max(saved.best, credits), weeklyGift: { ...gift, reward } };
  if (!Yt(next)) {
    renderWeeklyGift("Your gift could not be saved. Try again when device storage is available.");
    return;
  }
  s = next;
  P();
}
function Nt(){let e=Oe();try{let t=JSON.parse(localStorage.getItem(Fe)??"{}");if(!t||typeof t!="object")return e;let n=r=>typeof r=="number"&&Number.isSafeInteger(r)&&r>=0;for(let r of["credits","best","highestPayout","spins","points"]){let c=t[r];n(c)&&(e[r]=c)}e.credits=Math.min(de,e.credits);e.prismBonus=readPrismBonus(t.prismBonus);e.sharedFreeSpins=readPrismBonus(t.sharedFreeSpins);
e.gameBonuses = {};
Le.forEach((game,index) => {
  const bonus = readPrismBonus(t.gameBonuses?.[index+1]);
  if (bonus) e.gameBonuses[index+1] = bonus;
});
const weekly=readWeeklyGift(t.weeklyGift);if(weekly)e.weeklyGift=weekly;if(globalThis.JG_REWARDS)e.rewards=globalThis.JG_REWARDS.readState(t.rewards);let o=t.welcomeReward,wd=typeof t.welcomeDate=="string"&&/^\d{4}-\d{2}-\d{2}$/.test(t.welcomeDate)?t.welcomeDate:"";if(wd===welcomeTodayKey()){e.welcomeDate=wd;e.welcomeComplete=t.welcomeComplete===!0;typeof o=="number"&&(Ue.includes(o)||Sn.includes(o)||o===welcomeGift)&&(e.welcomeReward=o)};for(let r of["sound","music","reduced","leftHand","turbo"]){let c=t[r];typeof c=="boolean"&&(e[r]=c)}_.some(r=>r===t.bet)&&(e.bet=t.bet),[0,15,30,60].some(r=>r===t.reminder)&&(e.reminder=t.reminder)}catch{}return e}function Yt(e){try{return localStorage.setItem(Fe,JSON.stringify(e)),!0}catch{return!1}}function Qt(){try{return localStorage.removeItem(Fe),localStorage.removeItem(ot),localStorage.removeItem(jt),!0}catch{return!1}}var zt=We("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BQqLCweNf+LCzaRgsLC7DIwWFRX/9YrjxUVFWYqK//1C3FhYWUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//tSxEqDx9g4kkEMZMAAADSAAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+1LEiQPAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7UsShg8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV");var Vt=We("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");var W,_e,st,Kt=!1,Be,An=0,Jt,Zt={};async function Xt(e,t,n){try{Zt[t]=await e.decodeAudioData(n.slice().buffer)}catch{}}async function me(){try{W||(W=new AudioContext,W.addEventListener("statechange",en));let e=W.resume();Jt??=Promise.all([Xt(W,"spin",zt),Xt(W,"win",Vt)]).then(()=>{}),await Promise.all([e,Jt])}catch{}}function Tn(e,t,n,o,r){if(W?.state!=="running")return;let c=W.currentTime+t,p=W.createOscillator(),f=W.createGain();p.type="sine",p.frequency.value=e,f.gain.setValueAtTime(.001,c),f.gain.exponentialRampToValueAtTime(o,c+.04),f.gain.exponentialRampToValueAtTime(.001,c+n),p.connect(f).connect(r??W.destination),p.start(c),p.stop(c+n)}function it(e,param=0){if(V2){V2.audio.setSfx(s.sound);V2.audio.playSfx(E,e==="spin"?"spinStart":e,param);return}let t=Zt[e];if(W?.state!=="running"||!t)return;Ne();let n=W.createBufferSource(),o=W.createGain();n.buffer=t,o.gain.value=e==="win"?.48:.75,n.connect(o).connect(W.destination),Be=n,n.onended=()=>{n.disconnect(),o.disconnect(),Be===n&&(Be=void 0)},n.start()}function Ne(){if(V2){V2.audio.setSfx(s.sound);return}Be?.stop(),Be=void 0}function lt(e){Kt=e;if(V2){V2.audio.setGame(E,!!activePrismBonus());V2.audio.setMusic(e);return}en()}function en(){if(V2)return;if(!Kt||W?.state!=="running"){clearInterval(_e),_e=void 0,st?.disconnect(),st=void 0;return}if(_e!==void 0)return;let e=W.createGain();e.connect(W.destination),st=e;let t=[261.63,329.63,392,523.25,392,329.63,293.66,349.23],n=()=>Tn(t[An++%t.length],0,.65,.065,e);n(),_e=window.setInterval(n,720)}function rt(){lt(!1),Ne(),V2?V2.audio.stopAll():W?.suspend().catch(()=>{})}var Se=(e,t)=>{let b=s.turbo?165+40*e:380+95*e;if(!s.turbo&&t&&t.cols?.has(e))return 380+95*(t.n-1)+360;return b},SeMax=(n,t)=>!s.turbo&&t&&t.cols?.size?380+95*(n-1)+360:Se(n-1);var tn=new Map,Cn={diamond:{glow:"#9629df",middle:"#3b116d",reels:["#dbc3ab","#fff6e8","#fffaf0","#e6b4d2"],divider:"#98604388"},royal:{glow:"#812fc3",middle:"#3b085e",reels:["#32104b","#1e0836","#170728","#390b51"],divider:"#c59b5988"},electric:{glow:"#254dcc",middle:"#0e246c",reels:["#112e78","#09194a","#080e30","#142b67"],divider:"#5b94ef99"},sky:{glow:"#3985bc",middle:"#17365c",reels:["#294d72","#182d4d","#111e38","#2b4260"],divider:"#96bbdb80"}};function ct(e){let t=tn.get(e);return t||(t=new Image,t.src=e,tn.set(e,t)),t}async function nn(e){await Promise.allSettled(e.map(t=>ct(t).decode()))}function reelMotion(time,total,cells){let k=Math.min(1,total/380),up=60*k,brake=130*k,back=90*k,over=.14,run=total-up-brake-back,speed=(cells+over)/(run+(up+brake)/2);if(time>=total)return{at:cells,pace:0};if(time<up)return{at:speed*time*time/(2*up),pace:time/up};time-=up;let at=speed*up/2;if(time<run)return{at:at+speed*time,pace:1};time-=run,at+=speed*run;if(time<brake)return{at:at+speed*(time-time*time/(2*brake)),pace:1-time/brake};let q=(time-brake)/back;return{at:cells+over*(1-q*q*(3-2*q)),pace:0}}function an(e,t,n){let o=e.getContext("2d",{alpha:!1})||e.getContext("2d");if(!o)return;let r=e.parentElement,c=Cn[n.finish],p=n.finish==="diamond",f=document.createElement("canvas"),b=f.getContext("2d",{alpha:!1})||f.getContext("2d"),baseLayer=document.createElement("canvas"),baseCtx=baseLayer.getContext("2d",{alpha:!1})||baseLayer.getContext("2d"),baseKey="",m=o,I=!0,h=r.querySelector(".game-layout"),y=ct(n.jewel),M=n.symbols.map(ct),$=h.querySelector("#game-balance"),x=new Set(t.winners.flat()),k=new AbortController,z=0,At=!1,Ke=!0,De=null,D=0,V=0,Ze=1,et=1,ve,R,X,N,Ee,Tt,tt,wp=null,multBox=null,smears=new Map,smearSize="",nt=[],Ct=[],Et=[];function ce(a=!1){At||(Ke||=a,I||=a,z||(z=requestAnimationFrame(yn)))}function Un(){let a=r.getBoundingClientRect();if(D=a.width,V=a.height,!D||!V)return;let i=Math.min(2.5,devicePixelRatio||1,Math.sqrt(16e5/(D*V))),l=Math.max(1,Math.round(D*i)),d=Math.max(1,Math.round(V*i));e.width!==l&&(e.width=l),e.height!==d&&(e.height=d),f&&(f.width!==l&&(f.width=l),f.height!==d&&(f.height=d)),Ze=e.width/D,et=e.height/V;let u=U=>({x:U.x-a.x,y:U.y-a.y,w:U.width,h:U.height});function T(U){return u(h.querySelector(U).getBoundingClientRect())}ve=T(".machine"),R=T(".reels"),X=T(".game-title h1"),N=T(".cabinet-jewel img"),Ee=T(".cabinet-balance"),Tt=T(".bet-control"),tt=u($.getBoundingClientRect()),wp=h.querySelector(".win-coins")?u(h.querySelector(".win-coins").getBoundingClientRect()):null,multBox=h.querySelector(".win-mult-badge")?u(h.querySelector(".win-mult-badge").getBoundingClientRect()):null,Et=[...h.querySelectorAll("button, a")].flatMap(U=>{let A=u(U.getBoundingClientRect());if(U.classList.contains("cabinet-icon")){let G=U.getAttribute("aria-pressed")==="true";return[{node:U,box:A,colors:G?["#e5a632","#7a4106"]:["#46225c","#0e0720"],border:G?"#fff3b0":"#e7ba5d"}]}if(U.classList.contains("spin")){let sp=r.dataset.spinning==="true";return[{node:U,box:A,spinGold:sp,colors:sp?["#fff7c2","#f5be42","#ab660d"]:["#db31c0","#790061","#400949"],border:sp?"#fffbe0":"#fce0a2",trim:sp?"#ffe680":"#ef7fd5"}]}if(!U.matches(".auto-spin, .max-bet"))return[];let G=U.getAttribute("aria-pressed")==="true";return[{node:U,box:A,colors:G?["#aa283b","#4a1023"]:["#1256be","#072758","#06142f"],border:"#e6ba57",trim:G?"#ff8994":"#69aee7"}]}),Ct=[...h.querySelectorAll("svg.control-icon")].map(U=>{let A=new Path2D,G=new Path2D;for(let J of U.children){let O=J.getAttribute("d");if(O&&A.addPath(new Path2D(O)),J.tagName==="circle"){let fe=Number(J.getAttribute("r"));A.moveTo(12+fe,12),A.arc(12,12,fe,0,Math.PI*2)}J.tagName==="rect"&&G.addPath(new Path2D("M8.5 7h7Q17 7 17 8.5v7Q17 17 15.5 17h-7Q7 17 7 15.5v-7Q7 7 8.5 7Z"))}let Y=U.closest("button, a"),baseCol=getComputedStyle(U).color,spIcon=Y?.classList.contains("spin")&&r.dataset.spinning==="true";return{node:Y,baseColor:baseCol,box:u(U.getBoundingClientRect()),color:spIcon?"#2b1204":baseCol,opacity:spIcon?1:(Y?.matches(":disabled")?.45:1),stroke:A,fill:G}}),nt=[];let w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT),S=document.createRange();for(;w.nextNode();){let U=w.currentNode,A=U.textContent,G=U.parentElement;if(!A.trim()||G.closest(".visually-hidden, .game-title h1, #game-balance, .reels, .win-total"))continue;let Y=getComputedStyle(G),J=`${Y.fontWeight} ${Y.fontSize} ${Y.fontFamily}`,O=G.closest("button, a"),fe=O?.matches(":disabled")?.45:1,he=O?.classList.contains("text-link")??!1;for(let Pe of A.matchAll(/\S+/g)){S.setStart(U,Pe.index),S.setEnd(U,Pe.index+Pe[0].length);let at=u(S.getBoundingClientRect());if(!at.w||!at.h)continue;let wn=Y.textTransform==="uppercase"?Pe[0].toUpperCase():Pe[0];nt.push({text:wn,box:at,font:J,color:Y.color,opacity:fe,underline:he})}}De=h.contains(document.activeElement)?document.activeElement:null}function $e(a,i){let{x:l,y:d,w:u,h:T}=a,w=Math.min(i,u/2,T/2),S=m;S.beginPath(),S.moveTo(l+w,d),S.arcTo(l+u,d,l+u,d+T,w),S.arcTo(l+u,d+T,l,d+T,w),S.arcTo(l,d+T,l,d,w),S.arcTo(l,d,l+u,d,w),S.closePath()}function ke(a,i){let l=m.createLinearGradient(a.x,a.y,a.x,a.y+a.h);return i.forEach((d,u)=>l.addColorStop(u/(i.length-1),d)),l}function xe(a,i,l,d,u=1){$e(a,i),m.fillStyle=ke(a,l),m.fill(),m.strokeStyle=d,m.lineWidth=u,m.stroke()}function kt(a,i){if(!a.complete||!a.naturalWidth||!i.w||!i.h)return;let l=Math.min(i.w/a.naturalWidth,i.h/a.naturalHeight),d=a.naturalWidth*l,u=a.naturalHeight*l;m.drawImage(a,i.x+(i.w-d)/2,i.y+(i.h-u)/2,d,u)}function Ge(a,i,l,d){let u=m;u.save(),u.globalAlpha=d,u.fillStyle="#fff6b2",u.beginPath(),u.moveTo(a,i-l),u.quadraticCurveTo(a,i,a+l,i),u.quadraticCurveTo(a,i,a,i+l),u.quadraticCurveTo(a,i,a-l,i),u.quadraticCurveTo(a,i,a,i-l),u.fill(),u.restore()}function bn(){let a=m;if(a.save(),$e(ve,p?15:13),a.strokeStyle=p?"rgba(219,55,238,0.26)":"rgba(219,55,238,0.20)",a.lineWidth=p?7:5,a.stroke(),p){xe(ve,15,["#fff1a3","#b47023","#fff4af","#a15a1d","#ffde75"],"#ffdb6f",2);let l={x:R.x-3,y:R.y-3,w:R.w+6,h:R.h+6};xe(l,10,["#49211c","#d49d4b","#6b321e"],"#ffdf8d")}else xe(ve,13,["#ffdc65","#763920","#ffe587","#9b511d"],"#ffdb6f",3);a.restore(),a.save(),$e(R,8),a.clip();let i=R.w/n.cols;for(let l=0;l<n.cols;l++){let d=R.x+l*i;if(a.fillStyle=ke(R,c.reels),a.fillRect(d,R.y,i,R.h),p){let u=a.createLinearGradient(d,0,d+i,0);u.addColorStop(0,"#6e35112a"),u.addColorStop(.24,"#ffffff38"),u.addColorStop(.65,"#ffffff00"),u.addColorStop(1,"#6e35112c"),a.fillStyle=u,a.fillRect(d,R.y,i,R.h)}}a.strokeStyle=c.divider;for(let l=0;l<t.grid.length;l++){let d=R.h/n.rows;a.strokeRect(R.x+l%n.cols*i,R.y+Math.floor(l/n.cols)*d,i,d)}a.restore()}function gn(a,i){let l=m;l.save(),$e(R,8),l.clip();let d=R.w/n.cols,u=R.h/n.rows;function T(w,S,U,A=!1){let G=A?1.12+.1*Math.sin(i*Math.PI):1,Y=d*(p?.85:.78)*G,J=u*.88*G;kt(M[w],{x:S+(d-Y)/2,y:U+(u-J)/2,w:Y,h:J})}!t.roll&&V2&&V2.drawIdleSheen(l,E,a,R,n.cols,n.rows,t.grid,t.reduced);for(let w=0;w<t.grid.length;w++){let S=R.x+w%n.cols*d,U=R.y+Math.floor(w/n.cols)*u;if(x.has(w)&&(l.fillStyle="#ffdc7f48",l.fillRect(S,U,d,u),l.strokeStyle="#eab34b",l.lineWidth=2,l.strokeRect(S+1,U+1,d-2,u-2)),!t.roll){let A=x.has(w);if(l.save(),l.globalAlpha=!A&&x.size?.72:1,T(t.grid[w],S,U,A),l.restore(),t.effects?.has(w)&&drawPrismEffect(l,t.effects.get(w),i,S,U,d,u,M),p&&A&&i<1){let G=Math.sin(i*Math.PI);Ge(S+d*(.72+i*.16),U+u*.22,u*.16,G),Ge(S+d*.24,U+u*(.76+i*.12),u*.1,G*.8)}}}t.roll&&t.roll.columns.forEach((w,S)=>{let U=Math.max(0,a-t.roll.started),durS=Se(S,t.roll.anticipate),A=Math.min(1,U/durS),travel=w.length-n.rows-1,mv=reelMotion(U,durS,travel),Y=mv.at-travel-1,fast=mv.pace>.55,J=R.x+S*d,isAnt=!t.reduced&&t.roll.anticipate?.cols?.has(S)&&A<1&&U>380+95*Math.max(0,n.cols-2)*.75;l.save(),l.beginPath(),l.rect(J,R.y,d,R.h),l.clip();if(isAnt){let glow=.14+.12*Math.sin(U*.028);l.fillStyle=`rgba(255,216,89,${glow})`,l.fillRect(J,R.y,d,R.h)}for(let O=Math.max(0,Math.floor(-Y)-1);O<w.length&&Y+O<n.rows+1;O++){let smear=fast&&smeared(w[O]);smear?l.drawImage(smear,J,R.y+(Y+O-.2)*u,d,u*1.4):T(w[O],J,R.y+(Y+O)*u)}if(isAnt){let ap=.55+.4*Math.sin(U*.03);l.strokeStyle="#ffe16b",l.globalAlpha=ap,l.lineWidth=3.5,l.strokeRect(J+1.5,R.y+1.5,d-3,R.h-3)}l.restore()});let activeTrace=t.traces.length>1&&!t.reduced&&i>=.45&&i<1?Math.floor((i-.45)/.55*t.traces.length)%t.traces.length:-1;t.traces.forEach((w,ti)=>{let isHi=activeTrace===-1||ti===activeTrace;l.globalAlpha=Math.min(1,i*2+.2)*(isHi?1:.24),l.beginPath(),w.forEach((S,U)=>{let A=R.x+(S%n.cols+.5)*d,G=R.y+(Math.floor(S/n.cols)+.5)*u;U===0?l.moveTo(A,G):l.lineTo(A,G)}),l.strokeStyle="rgba(255,218,104,0.35)",l.lineWidth=isHi?6:3,l.stroke(),l.strokeStyle="#ffce63",l.lineWidth=isHi?2.5:1.5,l.stroke()});l.globalAlpha=1;V2&&x.size&&V2.drawWinBurst(l,E,i,R,n.cols,n.rows,x,pt||0,s.bet||10,t.reduced,t.traces,le.winMultiplier||1);V2&&t.banner&&V2.drawFeatureBanner(l,E,t.banner,i,R,t.reduced);l.restore()}function Pt(){let a=m;a.fillStyle="#08091b",a.fillRect(0,0,D,V);let i=a.createRadialGradient(D/2,V*.28,0,D/2,V*.28,V*.73);if((p?["#7b3ed4","#3b1475","#1a0a3a","#0c0822"]:[c.glow,c.middle,"#120c24","#080714"]).forEach((w,S)=>i.addColorStop([0,.3,.58,.85][S],w)),$e({x:0,y:0,w:D,h:V},16),a.fillStyle=i,a.fill(),p){a.save();let cx=N.x+N.w/2,cy=N.y+N.h/2,rg=a.createRadialGradient(cx,cy,2,cx,cy,Math.max(N.w,N.h)*1.5);rg.addColorStop(0,"rgba(120,220,255,0.28)"),rg.addColorStop(.55,"rgba(152,81,239,0.14)"),rg.addColorStop(1,"rgba(152,81,239,0)"),a.fillStyle=rg,a.beginPath(),a.arc(cx,cy,Math.max(N.w,N.h)*1.5,0,Math.PI*2),a.fill(),a.restore()}let d=Math.min(28,X.h*.66),u=X.x+X.w/2,T=X.y+X.h/2;a.save(),a.font=`800 ${d}px "Cinzel", Georgia, serif`,a.textAlign="center",a.textBaseline="middle",a.lineWidth=3.5,a.strokeStyle="#260c3d",a.lineJoin="round",a.strokeText(n.title.toUpperCase(),u,T,X.w-8),a.fillStyle=ke(X,["#fff8d6","#ffd96b","#d9952a"]),a.fillText(n.title.toUpperCase(),u,T,X.w-8),a.restore(),kt(y,N),bn()}function Lt(){let a=m;wp&&wp.w>0&&xe(wp,Math.min(18,wp.h/2),["#3f1b68","#1b0a33","#110621"],"#f5c85c",1.8);multBox&&multBox.w>0&&xe(multBox,multBox.h/2,["#ffe580","#d98c1e"],"#ffe580");xe(Ee,12,["#311751","#10071d"],"#edb855"),xe(Tt,12,["#311751","#10071d"],"#edb855");for(let i of Et){let{x:l,y:d,w:u,h:T}=i.box;a.save(),a.globalAlpha=i.spinGold?1:(i.node.matches(":disabled")?.45:1);let w=Math.abs(u-T)<8?Math.min(u,T)/2:Math.min(T/2,i.trim?15:24);i.spinGold&&($e({x:l-2,y:d-2,w:u+4,h:T+4},w+2),a.strokeStyle="rgba(255,216,102,0.42)",a.lineWidth=5,a.stroke()),xe(i.box,w,i.colors,i.border,i.trim?2:1),i.trim&&($e({x:l+3,y:d+3,w:u-6,h:T-6},Math.max(0,w-3)),a.strokeStyle=i.trim,a.lineWidth=1.5,a.stroke()),a.restore()}for(let i of Ct)a.save(),a.globalAlpha=i.opacity,a.translate(i.box.x,i.box.y),a.scale(i.box.w/24,i.box.h/24),a.strokeStyle=a.fillStyle=i.color,a.lineWidth=1.8,a.lineCap=a.lineJoin="round",a.stroke(i.stroke),a.fill(i.fill),a.restore();a.textBaseline="middle",a.textAlign="left";for(let{text:i,box:l,font:d,color:u,opacity:T,underline:w}of nt)a.font=d,a.fillStyle=u,a.globalAlpha=T,a.fillText(i,l.x,l.y+l.h/2,l.w+1),w&&a.fillRect(l.x,l.y+l.h-1,l.w,1);a.globalAlpha=1}function smearKey(){return Math.round(R.w/n.cols*Ze)+"x"+Math.round(R.h/n.rows*et)}function smeared(w){let img=M[w];if(!img?.complete||!img.naturalWidth)return;let key=smearKey();key!==smearSize&&(smears.clear(),smearSize=key);let c=smears.get(w);if(c)return c;let cw=R.w/n.cols*Ze,ch=R.h/n.rows*et,scale=Math.min(cw*(p?.85:.78)/img.naturalWidth,ch*.88/img.naturalHeight),iw=img.naturalWidth*scale,ih=img.naturalHeight*scale,blur=ch*.34;c=document.createElement("canvas"),c.width=Math.ceil(cw),c.height=Math.ceil(ch*1.4);let g=c.getContext("2d");if(!g)return;g.globalCompositeOperation="lighter",g.globalAlpha=1/12;for(let q=0;q<12;q++)g.drawImage(img,(c.width-iw)/2,(c.height-ih)/2+blur*(q/11-.5),iw,ih);smears.set(w,c);return c}function drawBase(){let key=JSON.stringify([e.width,e.height,D,V,ve,R,X,N,y.complete&&y.naturalWidth]);if(key===baseKey)return;baseLayer.width=e.width,baseLayer.height=e.height,m=baseCtx,m.setTransform(Ze,0,0,et,0,0),Pt(),baseKey=key}function redrawBase(){baseKey="",ce(!0)}function yn(a){if(z=0,Ke&&(Ke=!1,Un()),!D||!V)return;let i=o;i.setTransform(Ze,0,0,et,0,0),i.clearRect(0,0,D,V),f&&b&&baseCtx?(I&&(drawBase(),m=b,m.setTransform(1,0,0,1,0,0),m.drawImage(baseLayer,0,0),m.setTransform(Ze,0,0,et,0,0),Lt(),I=!1,m=i),i.drawImage(f,0,0,D,V)):(Pt(),Lt());let winDur=t.traces.length>1&&!s.turbo?950:620,l=t.reduced||t.wonAt===void 0?1:Math.min(1,Math.max(0,a-t.wonAt)/winDur);let shake=!t.reduced&&t.wonAt!==void 0&&l<.26&&(t.banner||x.size>=4)?Math.sin(l*55)*(1-l/.26)*2.4:0;if(shake&&(i.save(),i.translate(shake,shake*.5)),gn(a,l),shake&&i.restore(),t.roll&&a-t.roll.started>=Se(0)&&r.dataset.phase==="spinning"&&(r.dataset.phase="stopping"),i.textBaseline="middle",i.textAlign="center",i.font="700 16px Inter, sans-serif",i.fillStyle="#fff9ed",i.fillText($.textContent??"",Ee.x+Ee.w/2,tt.y+tt.h/2,Ee.w-6),t.points){i.save();let rollP=t.reduced?1:Math.min(1,l/.62),dispPts=t.points;if(rollP<1&&pt>1){dispPts=`+${B(Math.max(1,Math.round(pt*rollP)))} POINTS`}let u=.88+.12*Math.sin(Math.min(1,l*2.6)*Math.PI*.5),fs=Math.min(20,Math.max(14,D*.046))*u;i.font=`800 ${fs}px Cinzel, Georgia, serif`;let tw=i.measureText(dispPts).width,pw=Math.min(D-28,Math.max(136,tw+36)),ph=Math.round(fs+14),px=(D-pw)/2,py=ve.y-ph/2+4;xe({x:px,y:py,w:pw,h:ph},ph/2,["#4a1f7a","#1d0b38","#110622"],"#ffd866",2),i.textAlign="center",i.textBaseline="middle",i.fillStyle="#fff2a8",i.fillText(dispPts,D/2,py+ph/2+.5,pw-16),i.restore()}if(De?.matches(":focus-visible")){let u=De.getBoundingClientRect(),T=r.getBoundingClientRect();$e({x:u.x-T.x,y:u.y-T.y,w:u.width,h:u.height},7),i.strokeStyle="#f3d2ff",i.lineWidth=2,i.stroke()}r.classList.add("canvas-active"),!t.roll&&!t.reduced&&smearKey()!==smearSize&&M.forEach((x,w)=>smeared(w));let d=SeMax(n.cols,t.roll?.anticipate);(t.roll&&a-t.roll.started<d||l<1)&&ce()}let Bt=new ResizeObserver(()=>ce(!0));Bt.observe(r);function Ht(){De=h.contains(document.activeElement)?document.activeElement:null,ce()}h.addEventListener("focusin",Ht,{signal:k.signal}),h.addEventListener("focusout",()=>queueMicrotask(Ht),{signal:k.signal});for(let a of[y,...M])if(a&&!a.complete)a.addEventListener("load",()=>ce(!0),{once:!0,signal:k.signal});return document.fonts.load('800 28px "Cinzel"',n.title.toUpperCase()).then(redrawBase,()=>{}),document.fonts.ready.then(redrawBase),baseLayer.addEventListener("contextrestored",redrawBase,{signal:k.signal}),ce(),{gameIndex:n.gameIndex,leftHand:n.leftHand,request:ce,update(ns,relayout=!1){t=ns,x=new Set(t.winners.flat());if(!relayout){let sp=r.dataset.spinning==="true";for(let btn of Et){if(btn.node.classList.contains("spin")){btn.spinGold=sp,btn.colors=sp?["#fff7c2","#f5be42","#ab660d"]:["#db31c0","#790061","#400949"],btn.border=sp?"#fffbe0":"#fce0a2",btn.trim=sp?"#ffe680":"#ef7fd5"}}for(let ic of Ct){let host=ic.node;if(host){let spIcon=host.classList.contains("spin")&&sp;ic.color=spIcon?"#2b1204":ic.baseColor,ic.opacity=spIcon?1:(host.matches(":disabled")?.45:1)}}I=!0}ce(!!relayout)},dispose(){At=!0,cancelAnimationFrame(z),Bt.disconnect(),f&&(f.width=f.height=0),baseLayer.width=baseLayer.height=0,smears.clear(),k.abort()}}}function oe(e){return document.getElementById(e)}var kn={forward:'<path d="m9 6 6 6-6 6"/>',arrowRight:'<path d="M4 12h16m-6-6 6 6-6 6"/>',back:'<path d="m15 6-6 6 6 6"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',spin:'<path d="M20 4v6h-6M20 10a8 8 0 1 0 .1 4"/>',repeat:'<path d="M3 8h17m-4-4 4 4-4 4M21 16H4m4 4-4-4 4-4"/>',stop:'<rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor" stroke="none"/>',maxBet:'<path d="M4 20h16M12 16V4m-5 5 5-5 5 5"/>',turbo:'<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>',sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/>',mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',settings:'<path d="m10 3-.5 2.1-2 .9-2-.8L3 8.5l1.6 1.5v3L3 14.6l2.5 3.8 2-.8 2 .9.5 2.5h4l.5-2.5 2-.9 2 .8 2.5-3.8-1.6-1.6v-3L21 8.5l-2.5-3.3-2 .8-2-.9L14 3z"/><circle cx="12" cy="12" r="3"/>'};function te(e){return`<svg class="control-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${kn[e]}</svg>`}var L=oe("screen"),on=oe("tabs"),be=oe("confirm"),F=oe("game-dialog"),cn=oe("balance"),Pn=new Intl.NumberFormat("en-US"),B=e=>Pn.format(e),dt=["privacy","terms","responsible-play","support","account-deletion","how-to-play"],Ln=["home","game","rewards","leaderboard","profile","settings","game-settings","paytable","game-rules"],Re=matchMedia("(prefers-reduced-motion: reduce)");var s=Nt(),_rw=!1;try{if((location.hostname==="127.0.0.1"||location.hostname==="localhost")&&location.search.includes("reset-welcome=1")){_rw=!0;delete s.welcomeReward;delete s.welcomeDate;s.welcomeComplete=!1;localStorage.setItem(jt,"adult");Yt(s);sessionStorage.clear();history.replaceState(null,"",location.pathname+"#welcome")}}catch{}var pe=!_rw&&_t()&&s.welcomeDate===welcomeTodayKey()&&s.welcomeComplete===!0,ae=Ft(),v="",E=0,Z=!0,H=!1,C=!1,un=[5,10,25],g,mt,Ae="",ie=[...je],le={payout:0,wins:[]},pt=0,ge=!1,wt=0,Me,ze=0,ft=0,Te="",ye,Ve,vt,Bn=[["how-to-play","How to Play"],["responsible-play","Responsible Play"],["privacy","Privacy Policy"],["terms","Terms and Conditions"],["support","Support"],["account-deletion","Guest Data Deletion"]],Hn=[["Velvet Moon",125e3],["Golden Finch",98500],["Orchid Vale",87200],["Azure Crown",72750],["Ruby Lane",64100],["Pearl Dusk",53700],["Sapphire Bay",46200],["Opal Dawn",35900],["Amber Night",28450],["Jade Harbor",19250]],we=()=>Le[E-1],Q=(e=E,t="game")=>e?`${t}-${e}`:t,$t=e=>/^(game-settings|game-rules|paytable|game)(?:-([1-9]|1[0-3]))?$/.exec(e),ht=e=>St("jewelglass-cover-"+e);function re(e,t=E){return St(`jewelglass-symbol-${t}-${e}`)}var In=()=>V2?V2.GAMES[E].instructions:(we()?.instructions??"");function Ut(){let g=V2?V2.GAMES[E]:we(),cols=g?.cols??5,rows=g?.rows??3;ie=Array.from({length:cols*rows},(t,n)=>(n*5+Math.floor(n/cols))%12),ge=!1,le={wins:[],payout:0},vt=void 0}var Dn=j.slice(0,4),Gn=["diamond","royal","royal","electric","electric","sky","electric","electric","sky","royal","royal","royal","royal","electric"],Wn=[[1,2,3],[2,3,4],[3,4,5],[4,5,6],[5,6,7],[6,7,8],[8,0,1],[0,1,2],[1,2,3],[1,2,8],[11,12,13],[9,12,13],[10,11,13],[9,10,11]],dn=["home","classic"],Qe=j.map((e,t)=>`preview-${t}`);function Je(){let e=location.hash.slice(1);if($t(e)||[...Ln,...dt,...dn,...Qe].includes(e))return e;let t=location.pathname.split("/").filter(Boolean).at(-1);return t&&dt.includes(t)?t:"home"}var q=(e,t,n="secondary")=>`<a class="${n}" href="#${t}">${e}</a>`,Ie=(e,t,n="secondary")=>`<button class="${n}" data-action="${t}">${e}</button>`,qn=()=>`<ul class="link-list">${Bn.map(([e,t])=>`<li><a href="#${e}">${t}${te("forward")}</a></li>`).join("")}</ul>`,xt=(e="home",t="Lobby")=>`<a class="back" href="#${e}">${te("back")} ${t}</a>`;function K(e,t,n="home",o="Lobby"){return`${xt(n,o)}<section class="panel"><h1>${e}</h1>${t}</section>`}var bt=360/Ue.length,Ye=!1,wheelAttempts=0,wheelMaxChances=5,wheelRetryPopup=!1,wheelFreeSpinsLabel="";
function welcomeRewardOptions() {
  return `<details class="welcome-reward-options">
    <summary>Other reward options</summary>
    <section class="welcome-reward-choices" aria-labelledby="welcome-chest-title">
      <h2 id="welcome-chest-title">Pick a gem chest</h2>
      <p>Choose one chest for 1,000&ndash;10,000 virtual credits. Each prize has a 10% chance.</p>
      <div class="welcome-chests">
        <button type="button" data-action="welcome-chest">Chest 1</button>
        <button type="button" data-action="welcome-chest">Chest 2</button>
        <button type="button" data-action="welcome-chest">Chest 3</button>
      </div>
      <button type="button" class="welcome-fixed-gift" data-action="welcome-gift">Claim ${B(welcomeGift)} virtual credits</button>
    </section>
  </details>`;
}

function grantWelcomeFreeSpins(spinCount = 100) {
  const bet = [5, 10, 25, 50, 100].includes(s.bet) ? s.bet : 10;
  // Shared pool usable across all games; every free spin deducts from this shared balance
  s.sharedFreeSpins = { left: spinCount, bet, extended: false };
  return `+${B(spinCount)} Free Spins (all games)`;
}

function claimWelcomeReward(action) {
  if (pe || Ye || s.welcomeReward !== undefined) return;

  if (action === "welcome-bonus-spin") {
    wheelRetryPopup = false;
    P(true);
    action = "welcome-spin";
  }

  let prize = welcomeGift;
  let segment;
  let isMiss = false;
  let freeSpinsCount = 0;

  const redMissSegments = [3, 8];
  const creditSegments = [0, 1, 2, 5, 6, 7];
  const pickCreditSegment = () => creditSegments[randomRewardIndex(creditSegments.length)];
  const pickMissSegment = () => redMissSegments[randomRewardIndex(redMissSegments.length)];

  if (action === "welcome-spin") {
    wheelAttempts++;
    const roll = Math.random();
    const isFinalChance = wheelAttempts >= wheelMaxChances;
    if (wheelAttempts === 1) {
      // 1st attempt: automatic miss -> lands on red "Try Again" wedge
      isMiss = true;
      segment = pickMissSegment();
    } else if (roll < 0.002) {
      // 0.2% chance: +150 Free Spins (0.8% total Free Spins chance per spin)
      segment = 9;
      prize = Ue[segment];
      freeSpinsCount = 150;
    } else if (roll < 0.008) {
      // 0.6% chance: +100 Free Spins (0.8% total Free Spins chance per spin)
      segment = 4;
      prize = Ue[segment];
      freeSpinsCount = 100;
    } else if (roll < 0.35 || isFinalChance) {
      // 34.2% credit win on Attempts 2-4, or 99.2% credit win on final Attempt 5
      segment = pickCreditSegment();
      prize = Ue[segment];
      freeSpinsCount = 0;
    } else {
      isMiss = true;
      segment = pickMissSegment();
    }
  } else if (action !== "welcome-gift") {
    segment = pickCreditSegment();
    prize = Ue[segment];
  }

  Ye = true;
  if (!isMiss) {
    s.credits = Math.min(de, s.credits + prize);
    s.best = Math.max(s.best, s.credits);
    s.welcomeReward = prize;
    s.welcomeDate = welcomeTodayKey();
    wheelFreeSpinsLabel = action === "welcome-spin" && freeSpinsCount > 0 ? grantWelcomeFreeSpins(freeSpinsCount) : "";
    ee();
  }

  const finish = () => {
    Ye = false;
    if (isMiss) {
      wheelRetryPopup = true;
      if (s.sound && Z && !H && !document.hidden) it("button");
      P(true);
      return;
    }
    wheelRetryPopup = false;
    wheelAttempts = 0;
    if (s.sound && Z && !H && !document.hidden) it(freeSpinsCount >= 100 ? "bigWin" : "chest");
    if (window.parent && window.parent !== window) {
      try {
        window.parent.postMessage({ source: "jewelglass-arcade", event: "welcome_wheel_completed", method: action }, "*");
      } catch {}
    }
    P(true);
  };

  if (action !== "welcome-spin") {
    finish();
    return;
  }

  L.querySelectorAll("button").forEach(button => { button.disabled = true; });
  const options = L.querySelector(".welcome-reward-options");
  if (options) options.inert = true;
  // 4-second smooth spin per turn (2+ spins + pop-up naturally span ~9+ seconds)
  const durationMs = s.reduced || Re.matches ? 0 : 4000;
  const turns = 1800;
  const angle = turns - (segment + 0.5) * bt;
  const animation = L.querySelector(".wheel-disc")?.animate(
    [{ transform: "rotate(0deg)" }, { transform: "rotate(" + angle + "deg)" }],
    { duration: durationMs, easing: "cubic-bezier(.08,.82,.14,1)", fill: "forwards" }
  );
  if (animation) animation.finished.then(finish, finish);
  else finish();
}
function jn(){let e=s.welcomeReward;return`<section class="wheel-welcome">
    <div class="wheel-top">
      <img class="wheel-crest-mini" src="assets/jewelglass-crest.webp" alt="" width="28" height="28">
      <span class="wheel-brand">Jewelglass Arcade</span>
    </div>
    <h1 class="wheel-ribbon">Welcome Reward</h1>
    ${e===void 0?`<p class="wheel-instructions">Spin for 100\u20131,000 virtual credits or 100 / 150 Free Spins across all games.</p>
    <div class="welcome-wheel">
      <div class="wheel-rim-lights" aria-hidden="true">${"<i></i>".repeat(20)}</div>
      <div class="wheel-disc" aria-hidden="true">${Ue.map((t,idx)=>idx===3||idx===8?`<span class="wheel-try-again">Try<br>Again</span>`:idx===4?`<span class="wheel-fs">100<small>Free<br>Spins</small></span>`:idx===9?`<span class="wheel-fs">150<small>Free<br>Spins</small></span>`:`<span>${B(t)}</span>`).join("")}</div>
      <button class="wheel-spin" data-action="welcome-spin" aria-label="Spin welcome wheel">Spin</button>
    </div>
    <p class="wheel-cta-hint">Tap <strong>SPIN</strong> to unlock your daily reward</p>`:`<div class="wheel-result">
      <img class="wheel-result-crest" src="assets/jewelglass-crest.webp" alt="" width="76" height="76">
      <p role="status">You received <strong>${B(e)} virtual coins</strong></p>
      ${wheelFreeSpinsLabel?`<p class="wheel-freespins-badge">${wheelFreeSpinsLabel}</p>`:""}
      ${Ie("Continue to lobby","guest","gold")}
    </div>`}
    ${wheelRetryPopup?`<div class="reward-popup-backdrop" role="dialog" aria-modal="true" aria-labelledby="wheel-retry-title">
      <div class="reward-popup-card">
        <div class="reward-popup-sparkles" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></div>
        <div class="reward-popup-stage" aria-hidden="true">
          <span class="gold-chest-rays"></span>
          <span class="gold-chest-glow"></span>
          <img src="assets/jewelglass-crest.webp" alt="" width="76" height="76">
        </div>
        <h2 id="wheel-retry-title">Try Again!</h2>
        <p class="reward-popup-amount">+1 <span>Additional Spin</span></p>
        <button type="button" class="gold reward-popup-close" data-action="welcome-bonus-spin">Spin Again</button>
      </div>
    </div>`:""}
    <p class="wheel-disclosure">Virtual credits only. No cash value. ${q("Privacy Policy","privacy","text-link")}</p>
  </section>`}function Fn(){let e=`<img class="welcome-gem" src="${Xn}" alt="" aria-hidden="true">`;return ae==="underage"?`<section class="welcome panel">${e}<h1>Access restricted</h1><p>Jewelglass Arcade is intended for adults aged 18 or older.</p>${q("Responsible Play","responsible-play")}</section>`:ae!=="adult"?`<section class="welcome panel">${e}<p class="age-mark">18+</p><h1>Age verification</h1>
      <p>Jewelglass Arcade is a simulated casino for adults. All credits are virtual. Gameplay offers no money or prizes.</p>
      <form id="age-form" class="age-form">
        <label for="birth-date">Date of birth</label>
        <input id="birth-date" name="birth-date" type="date" required>
        <p id="age-error" role="status" hidden></p>
        <button type="submit" class="gold">Verify age</button>
      </form>
      <small>Your date is checked on this device. Only the result is saved.</small>
      ${q("Privacy Policy","privacy","text-link")}</section>`:jn()}function St(e){return new URL(`assets/${e}.webp`,Jn).href}
let catalogState=null;
function escHtml(val){return String(val??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function catalogHref(rawUrl,fallbackHash){
  if(typeof rawUrl!="string"||!rawUrl.trim())return fallbackHash;
  const u=rawUrl.trim();
  const hashIdx=u.indexOf("#");
  if(hashIdx>=0&&/^(index\.html)?#/i.test(u))return u.slice(hashIdx);
  if(/^https?:\/\//i.test(u))return u;
  if(/^games\//i.test(u))return/\/lobby\//i.test(location.pathname)?`../${u}`:u;
  return fallbackHash;
}
function catalogImg(src,fallback){
  if(typeof src!="string"||!src.trim())return fallback;
  const s0=src.trim();
  if(/^https?:\/\//i.test(s0))return s0;
  try{
    if(/^lobby\//i.test(s0)&&/\/lobby\//i.test(location.pathname))return new URL(`../${s0}`,Jn).href;
    return new URL(s0,Jn).href;
  }catch{return fallback}
}
function catalogEntry(idx){
  const list=catalogState?.all_games;
  if(Array.isArray(list)&&list.length){
    const found=list.find(g=>Number(g?.game_id)===idx+1)||list[idx];
    if(found)return found;
  }
  return {
    game_id:idx+1,
    name:j[idx],
    url:`index.html#${Q(idx)}`,
    icon:`assets/jewelglass-cover-${idx}.webp`,
    other_images:`assets/jewelglass-cover-${idx}.webp`,
    description:V2?V2.GAMES[idx]?.instructions:(Le[idx-1]?.instructions??"")
  };
}
function applyCatalog(raw){
  try{
    const data=typeof raw=="string"?JSON.parse(raw):raw;
    if(!data||typeof data!="object")return;
    catalogState=data;
    if(Array.isArray(data.all_games)){
      data.all_games.forEach((g,i)=>{
        const idx=Number.isInteger(g?.game_id)&&g.game_id>=1&&g.game_id<=j.length?g.game_id-1:i;
        if(idx>=0&&idx<j.length&&typeof g?.name=="string"&&g.name.trim())j[idx]=g.name.trim();
      });
    }
    if(data.rewards_config&&globalThis.JG_REWARDS?.setConfig){
      globalThis.JG_REWARDS.setConfig(data.rewards_config);
    }
    if(typeof P=="function"&&L)P();
  }catch{}
}
globalThis.JG_APPLY_CATALOG=applyCatalog;
function pn(e){let t=V2?V2.GAMES[e]:(Le[e-1]??{cols:5,rows:3}),entry=catalogEntry(e);return`<span class="catalog-caption"><span class="catalog-name">${escHtml(entry.name||j[e])}</span>
    <small>${t.cols} \xD7 ${t.rows} reels</small></span>`}
function sn(){
  let e=v==="classic";
  let allList=Array.isArray(catalogState?.all_games)&&catalogState.all_games.length?catalogState.all_games:j.map((name,i)=>catalogEntry(i));
  let featIds=Array.isArray(catalogState?.featured_games)&&catalogState.featured_games.length?catalogState.featured_games:[1,2,3,4];
  let items=e?featIds.map(id=>allList.find(g=>Number(g?.game_id)===Number(id))).filter(Boolean):allList;
  if(!items.length)items=allList;
  let bn=catalogState?.banner||{};
  let bnName=bn.game_name||j[0];
  let bnImg=catalogImg(bn.banner_image,St("jewelglass-feature"));
  let bnHref=catalogHref(bn.banner_url,"#game");
  return`<section class="catalog-home">
    <section class="feature" aria-labelledby="featured-title">
      <img class="feature-poster" src="${escHtml(bnImg)}" alt="" width="840" height="322" fetchpriority="high" decoding="async">
      <div class="feature-content">
        <h1 id="featured-title">${escHtml(bnName)}</h1>
        <p>${V2?V2.GAMES[0].tagline:"20 cascading paylines on a 5x3 gem reel"}</p>
        <a class="feature-play" href="${escHtml(bnHref)}" aria-label="Play ${escHtml(bnName)}">Play now ${te("arrowRight")}</a>
      </div>
    </section>
    ${globalThis.JG_REWARDS?globalThis.JG_REWARDS.renderLobbyBanner(s,B,re):""}
    <nav class="game-filters" aria-label="Game categories">
      <a href="#home" aria-current="${e?"false":"page"}"><img src="${re(12,0)}" alt="">All Games</a>
      <a href="#classic" aria-current="${e?"page":"false"}"><img src="${re(5,0)}" alt="">Classic Games</a>
    </nav>
    <h2 class="catalog-heading">${e?"Featured games":"Game collection"}</h2>
    <ul class="catalog-grid">${items.map((item,pos)=>{
      let idx=Number.isInteger(item?.game_id)&&item.game_id>=1&&item.game_id<=j.length?item.game_id-1:pos;
      let label=item?.name||j[idx];
      let img=catalogImg(item?.icon,ht(idx));
      let href=catalogHref(item?.url,`#preview-${idx}`);
      let cardHref=href.startsWith("#game")?`#preview-${idx}`:href;
      return`<li><a href="${escHtml(cardHref)}" aria-label="${escHtml(label)} Available to play">
      <img src="${escHtml(img)}" alt="" width="320" height="320" loading="lazy" decoding="async">
      ${pn(idx)}
    </a></li>`}).join("")}</ul>
    <div class="lobby-links">${q("How to Play","how-to-play")}${q("Responsible Play","responsible-play")}${q("Support","support")}</div>
  </section>`}
function On(e){
  let entry=catalogEntry(e),t=entry.name||j[e],cover=catalogImg(entry.icon,ht(e)),playHref=catalogHref(entry.url,`#${Q(e)}`);
  let recIds=Array.isArray(catalogState?.recommended_games)&&catalogState.recommended_games.length
    ?catalogState.recommended_games.map(id=>Number(id)-1).filter(i=>i>=0&&i<j.length&&i!==e).slice(0,3)
    :Wn[e];
  if(!recIds.length)recIds=Wn[e];
  let desc=entry.description||(V2?V2.GAMES[e].instructions:(Le[e-1]?.instructions??""));
  return`${xt("home","Back")}<article class="game-detail">
    <h1 class="flyer-title">${escHtml(t)}</h1>
    <div class="detail-panels">
      <div class="detail-cover"><img src="${escHtml(cover)}" alt="" width="320" height="320" decoding="async">${pn(e)}</div>
      <div class="detail-reel-preview"><strong>Reel symbols (16 unique)</strong><span>${gameSymbols(e).map((n,o)=>`<img src="${re(o,e)}" alt="${n.name}" width="160" height="160" loading="lazy" decoding="async">`).join("")}</span></div>
    </div>
    <a class="detail-play" href="${escHtml(playHref)}">Play Now</a>
    <p>${escHtml(desc)}</p>
    <section class="recommendations">
    <h2>Other Games You Might Like</h2>
    <div class="related-games">${recIds.map(n=>{let reItem=catalogEntry(n);return`<a href="#preview-${n}"><img src="${escHtml(catalogImg(reItem.icon,ht(n)))}" alt="" width="320" height="320" loading="lazy" decoding="async"><span>${escHtml(reItem.name||j[n])}</span></a>`}).join("")}</div>
    </section>
  </article>`}function fn(){return g?te("stop"):te("repeat")}function _n(){const bonus=activePrismBonus();let e=V2?V2.GAMES[E]:we(),t=e?.cols??5,n=e?.rows??3,o=ge&&!H?(le.displayWins??le.wins):[],r=new Set(o.flatMap(k=>[...k.cells])),c=bonus?.bet??s.bet,p=_.findIndex(k=>k===c),f=s.credits,b=E===0&&!Mt,m=b||C||H||!Z,I=b?"loading":C?"spinning":ge?"result":"ready",h=f<_[0],y=o.length>0&&!H&&!C,M=[..._].reverse().find(k=>k<=f),$=`<button class="auto-spin" data-action="auto" title="${g?"Stop Auto":"Auto Spin"}" aria-label="${g?"Stop Auto ("+g.remaining+" left)":"Auto Spin"}" aria-pressed="${!!g}" ${g?`aria-description="${C?"The current round will finish. ":""}${g.remaining} more rounds queued."`:'aria-haspopup="dialog"'} ${!g&&(m||(!bonus&&f<c))?"disabled":""}>
    ${fn()}</button>`,x=`<button class="max-bet" data-action="max-bet" title="Max Bet" aria-label="Max Bet" ${m||bonus||g||M===void 0||c===M?"disabled":""}>${te("maxBet")}</button>`;return`<div class="game-top-bar">${xt()}${prismStatus()}</div><section class="game" data-spinning="${C}" data-phase="${I}">
    <canvas class="game-canvas" aria-hidden="true"></canvas>
    <div class="game-layout">
    <div class="game-title">
      <button class="cabinet-icon" type="button" data-action="sound" aria-label="${s.sound?"Mute sound":"Unmute sound"}">${te(s.sound?"sound":"mute")}</button>
      <h1>${j[E]}</h1>
      <div class="cabinet-icon-group">
        <button class="cabinet-icon turbo-toggle" type="button" data-action="turbo" aria-pressed="${!!s.turbo}" title="${s.turbo?"Turbo Spin On":"Turbo Spin Off"}" aria-label="${s.turbo?"Disable Turbo Spin":"Enable Turbo Spin"}">${te("turbo")}</button>
        <a class="cabinet-icon" href="#${Q(E,"paytable")}" aria-label="Paytable">${te("info")}</a>
      </div>
    </div>
    <div class="cabinet-top-balance">
      <span class="cabinet-balance"><small>Balance</small><strong id="game-balance">${B(f)}</strong></span>
    </div>
    <div class="cabinet-jewel" aria-hidden="true"><img src="${re(E===0?5:11)}" alt=""></div>
    <div class="machine">
      <div class="reels${y?" has-win":""}" data-columns="${t}" data-rows="${n}" role="group" aria-label="${t} by ${n} reel results" aria-busy="${C}">
        ${ie.map((k,z)=>`<div class="reel ${r.has(z)?"winning":""}" data-column="${z%t}">
          <img class="reel-symbol" src="${re(k)}" alt="${(e?.names[k]??se[k]?.name??"Symbol")}${r.has(z)?", winning symbol":""}"></div>`).join("")}
      </div>
      ${y?`<strong class="win-total" aria-hidden="true">+${B(le.payout)} points</strong>`:""}
    </div>
    <div class="result-slot"><div id="result" class="result ${y?"paid":""}" role="status">
      ${b?"Loading reel artwork\u2026":H?"Game paused":C?"Reels spinning\u2026":y?`<span class="visually-hidden">+${B(le.payout)} points</span>
        <span class="win-coins">${le.winMultiplier>=2?`<span class="win-mult-badge">${le.winMultiplier}x</span> `:""}<span class="win-label">Win</span> <strong class="win-amount">${B(pt)}</strong> <span class="win-label">coins${pt<le.payout?" \xB7 Wallet cap":""}</span></span>`:ge?e?"No winning combination":le.messages?.length?"No line win this spin":"No matching payline":""}
    </div></div>
    <div class="controls">
      ${s.leftHand?x:$}
      <button class="gold spin" data-action="spin" title="${bonus?"Free spin":"Spin"}" aria-label="${C?"Spinning":bonus?"Free spin, 0 coins":"Spin, "+B(c)+" coins"}" ${m||g||(!bonus&&f<c)?"disabled":""}>
        ${te("spin")}
      </button>
      ${s.leftHand?$:x}
    </div>
    <div class="bet-console">
      <div class="bet-control">
        <button aria-label="Decrease bet" data-action="bet-down" ${m||bonus||g||p===0?"disabled":""}>${te("minus")}</button>
        <button class="bet-picker" data-action="pick-bet" aria-label="Choose bet, ${B(c)} coins" aria-haspopup="dialog" ${m||bonus||g?"disabled":""}><small>Bet</small><strong>${B(c)}</strong></button>
        <button aria-label="Increase bet" data-action="bet-up" ${m||bonus||g||p===_.length-1||_[p+1]>f?"disabled":""}>${te("plus")}</button>
      </div>
    </div>
    <p class="auto-status" role="status">${Ae}</p>
    ${f<c&&!C&&!bonus?'<p class="bet-warning" role="status">Your balance is below this bet.</p>':""}
    <div class="game-options">
      ${Ie(H?"Resume":"Pause","pause","text-link")}
      ${h&&!C?Ie("Refill free credits","refill","text-link"):`<button class="text-link" data-action="reset-balance" ${C||g?"disabled":""}>Reset Balance</button>`}
      ${q("Responsible Play","responsible-play","text-link")}
    </div>
    </div>
  </section>`}function Nn(){let e=Hn.map(([t,n])=>({name:t,points:n,guest:!1}));return e.push({name:"You",points:s.points,guest:!0}),e.sort((t,n)=>n.points-t.points),K("Demo Leaderboard",`<p>Your points are saved on this device. The other ten players and scores are fictional.</p>
    <div class="own-score"><span>Your leaderboard points</span><strong>${B(s.points)}</strong></div>
    <ol class="rankings">${e.map(({name:t,points:n,guest:o},r)=>`<li${o?' class="rankings-you"':""}><span class="rank">${r+1}</span><span class="avatar" aria-hidden="true">${t.split(" ").map(c=>c[0]).join("")}</span><span>${t}</span><strong>${B(n)}</strong></li>`).join("")}</ol>`)}function Yn(){let e=[["Leaderboard points",s.points],["Highest coin balance",s.best],["Highest spin payout",s.highestPayout],["Completed spins",s.spins],["Virtual credit balance",s.credits]];return K("Guest Profile",`<p>Earn one leaderboard point for each coin of a winning payout. Points stay on this device.</p>
    <dl class="stats">${e.map(([t,n])=>`<div><dt>${t}</dt><dd>${B(n)}</dd></div>`).join("")}</dl>
    <div class="stack">${q("Settings","settings","gold")}${Ie("Reset gameplay progress","reset")}</div>`)}function ln(){let e=v==="game-settings";return K("Settings",`<div class="toggles">
    <label>Sound effects <input type="checkbox" name="sound" ${s.sound?"checked":""}></label>
    <label>Music <input type="checkbox" name="music" ${s.music?"checked":""}></label>
    <label>Reduce animations <input type="checkbox" name="reduced" ${s.reduced||Re.matches?"checked":""} ${Re.matches?"disabled":""}></label>
    <label>Left-hand mode <input type="checkbox" name="leftHand" ${s.leftHand?"checked":""}></label>
    <label>Playtime reminder <select name="reminder">${[0,15,30,60].map(t=>`<option value="${t}" ${t===s.reminder?"selected":""}>${t?t+" min":"Off"}</option>`).join("")}</select></label>
    </div>${e?`<div class="stack">${q("Paytable",Q(E,"paytable"))}${q("Game Rules",Q(E,"game-rules"))}</div>`:""}${qn()}`,e?Q():"profile",e?j[E]:"Profile")}function hn(){return V2?`${V2.paytableRows(0,s.bet,re)}<p>${V2.GAMES[0].instructions}</p><p>Each coin of the calculated payout earns one leaderboard point, including amounts above the ${B(de)}-coin wallet cap.</p>`:""}function Qn(){const g=V2?V2.GAMES[E]:we();return K("Paytable",`<p>${g.instructions}</p>${prismRules(E)}${V2?V2.paytableRows(E,s.bet,re):""}<p>Payouts scale linearly with the active bet (${B(s.bet)} virtual coins). Each coin of the calculated payout earns one leaderboard point.</p>${q("Game Rules",Q(E,"game-rules"))}`,Q(),j[E])}function zn(){return K("Game Rules",`<p>${In()}</p>${prismRules()}
    <p>Auto Spin runs the selected number of rounds. Tap Stop Auto to finish the current round and cancel the rest. Optional limits stop Auto Spin when a completed round reaches a single-win limit or a balance change limit. Balance changes are measured from the start of the run.</p>
    <p>If your balance falls below the smallest bet, you can refill to ${B(ue)} free virtual coins.</p>
    ${q("Paytable",Q(E,"paytable"))}`,Q(),j[E])}function Vn(e){switch(e){case"how-to-play":return K("How to Play",`<p>Choose a virtual bet and tap Spin. Every game in Jewelglass Arcade uses a fixed 5\xD73, 5\xD74 or 5\xD75 layout with its own winning mechanic and 16 original symbols. Open Paytable inside any game for its exact payout schedule and feature rules.</p>
      ${hn()}${prismRules(0)}
      <p>If your balance falls below the smallest bet, refill to ${B(ue)} free credits. A refill preserves your stats.</p>
      ${ae==="adult"&&pe?q("Open "+j[0],"game","gold"):""}`);case"responsible-play":return K("Responsible Play",`<p>Jewelglass Arcade offers entertainment for adults aged 18 and older. Credits have no monetary value. There is no real-money gambling, and you cannot win money or prizes. Success here does not predict success in real-money gambling.</p>
      <p>Time playing in this session: <strong id="playtime">${yt(Xe())}</strong>.</p>
      <p>Leave the game to take a break. You can pause while playing and choose a playtime reminder, sound and motion preferences in Settings.</p>
      ${ae==="adult"&&pe?q("Settings","settings","gold"):""}`);case"privacy":return K("Privacy Policy",`<p>This guest edition checks your self-entered date of birth locally. It saves only the age-check result, virtual balance, gameplay statistics and preferences on this device.</p>
      <p>The game does not request your name, email, contacts or location. It has no registration, third-party ads or cloud sync. If you access a hosted copy, its hosting provider can receive network request data such as an IP address.</p>
      <p>The Android and iOS apps include the AppsFlyer SDK, which measures the ad or link that led to an install. It runs only in releases where this measurement is turned on. When it is on, AppsFlyer can receive device or install identifiers, your IP address, device and app details, and app events such as completing the welcome reward or opening a game. Games loaded from our approved web address can also receive the install source, campaign and AppsFlyer ID. Your date of birth and virtual balance are not sent.</p>
      <p>When embedded in a hosted web frame, the game may send non-personal milestone events (such as welcome reward completion) to its parent page via postMessage without sharing your date of birth or reward amount.</p>
      <p>You can clear the game data from this device using Guest Data Deletion. The browser or operating system can also remove its own app storage.</p>${q("Guest Data Deletion","account-deletion")}`);case"terms":return K("Terms and Conditions",`<p>You must be at least 18 years old and meet any higher legal age that applies to you. Use this game for personal entertainment.</p><p>Credits and scores have no monetary value. They cannot be purchased, transferred or exchanged for money or prizes. Guest progress is stored on your device and can be lost when app or browser data is cleared.</p>${q("Responsible Play","responsible-play")}`);case"support":return K("Support",`<h2>Game help</h2><ul><li>To check matches and payouts, open How to Play.</li><li>To recover from a loading error, retry from the app or refresh the browser.</li><li>Progress stays with the browser profile or app on this device.</li></ul>
      <p>A support contact will be available before public release.</p>${q("How to Play","how-to-play")}`);case"account-deletion":return K("Guest Data Deletion",`<p>Guest play creates no online account. Delete the local guest profile to remove its balance, statistics, preferences and adult confirmation from this device.</p>
      ${ae==="adult"&&pe?Ie("Delete local guest data","delete"):"<p>No guest profile is available to delete here.</p>"}`);default:return""}}var Jn=new URL(".",document.querySelector("script[src]").src),Xn=re(5,0),Mt=!1;nn(se.map((e,t)=>re(t,0))).then(()=>{Mt=!0,v==="game"&&E===0&&P()});function gameCanvasState(){let b=ge&&!H?(le.displayWins??le.wins):[],banner=ge&&!H?(le.triggeredFreeSpins?"5 FREE SPINS!":le.triggeredHourglass?"+1 FREE SPIN!":le.triggeredChest?"BONUS CHEST!":le.isBigWin?"BIG WIN!":""):"";return{grid:ie,effects:ge&&!H?le.effects:undefined,winners:b.map(m=>m.cells),traces:b.filter(m=>m.trace!==!1).map(m=>m.cells),points:b.length?`+${B(le.payout)} points`:"",roll:C&&Z&&!H?Ve:void 0,wonAt:vt,reduced:s.reduced||Re.matches,banner}}function syncGameDom(){const sec=L.querySelector("section.game");if(!sec||!ye||ye.gameIndex!==E||ye.leftHand!==!!s.leftHand||Te)return!1;const bonus=activePrismBonus(),gV=V2?V2.GAMES[E]:we(),o=ge&&!H?(le.displayWins??le.wins):[],c=bonus?.bet??s.bet,p=_.findIndex(k=>k===c),f=s.credits,b=E===0&&!Mt,m=b||C||H||!Z,I=b?"loading":C?"spinning":ge?"result":"ready",h=f<_[0],y=o.length>0&&!H&&!C,M=[..._].reverse().find(k=>k<=f);const hasWarn=!!L.querySelector(".bet-warning"),wantWarn=f<c&&!C&&!bonus;const hasRefill=!!L.querySelector('[data-action="refill"]'),wantRefill=h&&!C;if(hasWarn!==wantWarn||hasRefill!==wantRefill)return!1;sec.dataset.spinning=String(C);sec.dataset.phase=I;const topBar=L.querySelector(".game-top-bar");if(topBar){const nextTop=`${xt()}${prismStatus()}`;if(topBar.innerHTML!==nextTop)topBar.innerHTML=nextTop}const bal=document.getElementById("game-balance");if(bal)bal.textContent=B(f);const resEl=document.getElementById("result");let relayout=!1;if(resEl){const nextCls=`result ${y?"paid":""}`,nextHtml=b?"Loading reel artwork\u2026":H?"Game paused":C?"Reels spinning\u2026":y?`<span class="visually-hidden">+${B(le.payout)} points</span><span class="win-coins">${le.winMultiplier>=2?`<span class="win-mult-badge">${le.winMultiplier}x</span> `:""}<span class="win-label">Win</span> <strong class="win-amount">${B(pt)}</strong> <span class="win-label">coins${pt<le.payout?" \xB7 Wallet cap":""}</span></span>`:ge?gV?"No winning combination":le.messages?.length?"No line win this spin":"No matching payline":"";if(resEl.className!==nextCls||resEl.innerHTML!==nextHtml){resEl.className=nextCls;resEl.innerHTML=nextHtml;relayout=!0}}const spinBtn=L.querySelector('[data-action="spin"]');if(spinBtn){spinBtn.disabled=m||g||(!bonus&&f<c);spinBtn.title=bonus?"Free spin":"Spin";spinBtn.setAttribute("aria-label",C?"Spinning":bonus?"Free spin, 0 coins":"Spin, "+B(c)+" coins")}const autoBtn=L.querySelector('[data-action="auto"]');if(autoBtn){const autoDis=!g&&(m||(!bonus&&f<c));autoBtn.disabled=autoDis;autoBtn.setAttribute("aria-pressed",String(!!g));autoBtn.title=g?"Stop Auto":"Auto Spin";autoBtn.setAttribute("aria-label",g?"Stop Auto ("+g.remaining+" left)":"Auto Spin");const nextIcon=fn();if(autoBtn.innerHTML.trim()!==nextIcon){autoBtn.innerHTML=nextIcon;relayout=!0}}const maxBtn=L.querySelector('[data-action="max-bet"]');if(maxBtn)maxBtn.disabled=m||!!bonus||!!g||M===void 0||c===M;const dnBtn=L.querySelector('[data-action="bet-down"]');if(dnBtn)dnBtn.disabled=m||!!bonus||!!g||p===0;const upBtn=L.querySelector('[data-action="bet-up"]');if(upBtn)upBtn.disabled=m||!!bonus||!!g||p===_.length-1||_[p+1]>f;const pickBtn=L.querySelector('[data-action="pick-bet"]');if(pickBtn){pickBtn.disabled=m||!!bonus||!!g;const st=pickBtn.querySelector("strong");if(st&&st.textContent!==B(c)){st.textContent=B(c);relayout=!0}}const pauseBtn=L.querySelector('[data-action="pause"]');if(pauseBtn){const pTxt=H?"Resume":"Pause";if(pauseBtn.textContent!==pTxt){pauseBtn.textContent=pTxt;relayout=!0}}const resetBtn=L.querySelector('[data-action="reset-balance"]');if(resetBtn)resetBtn.disabled=C||!!g;const autoSt=L.querySelector(".auto-status");if(autoSt&&autoSt.textContent!==Ae){autoSt.textContent=Ae;relayout=!0}ye.update(gameCanvasState(),relayout);return!0}function P(e=!1){let t=Je(),n=ae==="adult"&&pe,o=$t(t);if(n&&o){let b=Number(o[2]??0);b!==E&&(E=b,Ut(),Ve=void 0)}v=dt.includes(t)?t:n?o?.[1]??t:"welcome",document.documentElement.classList.toggle("reduced",s.reduced),oe("account").hidden=!n;renderWeeklyGift();let r=document.querySelector(".masthead .settings");r&&(r.innerHTML=te("settings"),r.hash=["game","game-settings","paytable","game-rules"].includes(v)?Q(E,"game-settings"):"settings"),document.body.dataset.view=dn.includes(v)?"lobby":Qe.includes(v)?"detail":v,on.hidden=!n,on.querySelectorAll("a").forEach(b=>{b.getAttribute("href")==="#"+v?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current")}),cancelAnimationFrame(ft),cn.textContent=B(s.credits);if(v==="game"&&!e&&syncGameDom()){Ce();return}let c={welcome:Fn,home:sn,classic:sn,game:_n,rewards:()=>globalThis.JG_REWARDS?globalThis.JG_REWARDS.renderScreen(s,de,B,re):"",leaderboard:Nn,profile:Yn,settings:ln,"game-settings":ln,paytable:Qn,"game-rules":zn};ye?.dispose(),ye=void 0,L.innerHTML=c[v]?.()??(Qe.includes(v)?On(Qe.indexOf(v)):Vn(v));if((v==="rewards"||v==="home"||v==="classic")&&globalThis.JG_REWARDS?.bindScratchSurface){globalThis.JG_REWARDS.bindScratchSurface(L,s,de,ee,cue=>{if(s.sound&&Z&&!H&&!document.hidden)it(cue)},P)}let f=L.querySelector(".wheel-disc");if(f&&(f.style.setProperty("--segment",`${bt}deg`),f.querySelectorAll("span").forEach((b,m)=>b.style.setProperty("--angle",`${(m+.5)*bt}deg`))),L.querySelectorAll(".wheel-rim-lights i").forEach((b,m)=>b.style.setProperty("--bulb",`${m*18}deg`)),Te){let b=document.createElement("p");b.setAttribute("role","status"),b.className="notice",b.textContent=Te,L.append(b)}if(v==="game"){let gV=V2?V2.GAMES[E]:we(),symUrls=gameSymbols(E).map((m,I)=>re(I));ye=an(L.querySelector(".game-canvas"),gameCanvasState(),{gameIndex:E,leftHand:!!s.leftHand,title:j[E],jewel:re(E===0?5:11),symbols:symUrls,cols:gV?.cols??5,rows:gV?.rows??3,finish:Gn[E]});nn(symUrls).then(()=>{ye?.gameIndex===E&&ye.request()})}Ce(),e&&L.focus({preventScroll:!0})}function ee(){Te=Yt(s)?"":"Device storage is unavailable. Progress may be lost when you close this session."}function gt(e){cn.textContent=B(e);let t=document.getElementById("game-balance");t&&(t.textContent=B(e)),ye?.request()}function ne(e=""){e&&(Ae=e),g=void 0,window.clearTimeout(mt),mt=void 0;let t=L.querySelector('[data-action="auto"]');t?.setAttribute("aria-pressed","false"),t&&(t.setAttribute("aria-label","Auto Spin"),t.removeAttribute("aria-description"),t.setAttribute("aria-haspopup","dialog"),t.disabled=C||H||!Z||(!activePrismBonus()&&s.credits<s.bet),t.innerHTML=fn());let n=L.querySelector(".auto-status");n&&(n.textContent=Ae),ye?.request(!0)}function Kn(e){if(!g)return;let t=s.credits-g.startBalance;g.singleWin&&e>=g.singleWin?ne("Auto Spin stopped at your single-win limit."):g.gain&&t>=g.gain?ne("Auto Spin stopped at your balance gain limit."):g.loss&&-t>=g.loss?ne("Auto Spin stopped at your balance loss limit."):g.remaining===0?ne("Auto Spin complete."):(!activePrismBonus()&&s.credits<s.bet)&&ne("Auto Spin stopped. Your balance is below this bet.")}function He(){return v==="game"&&Je()===Q()&&(E!==0||Mt)&&!C&&!H&&Z&&!document.hidden}function Zn(e,t){if(s.reduced||Re.matches||e===t)return;gt(e);let n=performance.now(),o=r=>{let c=Math.min(1,(r-n)/280);gt(Math.round(e+(t-e)*c)),c<1&&(ft=requestAnimationFrame(o))};ft=requestAnimationFrame(o)}function Rt(){const bonus=activePrismBonus();if(!He()||F.open||(!bonus&&s.credits<s.bet))return;g?g.remaining--:Ae="",C=!0,ge=!1;let e=E,t=V2?V2.GAMES[E]:we(),n=t?.cols??5,o=t?.rows??3,r=V2?V2.drawGrid(e):Wt(),c=!s.reduced&&!Re.matches;let p=V2?V2.scoreSpin(e,r,bonus?.bet??s.bet,bonus):qt(r,bonus?.bet??s.bet,1,bonus),f=s.credits-(bonus?0:s.bet);let antCols=new Set;if(!s.turbo){let targetCol=-1;if(p.isBigWin||p.winMultiplier>=2||p.triggeredFreeSpins||p.triggeredChest){targetCol=n-1}else{let scTotal=0,chTotal=0;for(let col=0;col<n-1;col++){for(let row=0;row<o;row++){let sym=r[row*n+col];if(sym===13)scTotal++;if(sym===14)chTotal++}}if(scTotal>=2||chTotal>=2)targetCol=n-1}if(targetCol>=0&&targetCol<n)antCols.add(targetCol)}let antObj=antCols.size?{cols:antCols,n}:null;Ve=c?{started:performance.now(),anticipate:antObj,columns:Array.from({length:n},(h,y)=>{let M=Array.from({length:o},(x,k)=>y+k*n),pool=[...ie,...r],pass=Array.from({length:Math.max(1,Math.round(Se(y,antObj)/70)-o+1)},(x,k)=>pool[(y*3+k*7+1)%pool.length]);return [pass[0],...M.map(x=>r[x]),...pass,...M.map(x=>ie[x])]})}:void 0;
const usedShared = !(e === 0 ? s.prismBonus : s.gameBonuses?.[e]) && !!s.sharedFreeSpins;
if (usedShared) {
  s.sharedFreeSpins = p.bonus;
} else if (e) {
  s.gameBonuses ??= {};
  s.gameBonuses[E] = p.bonus;
} else s.prismBonus = p.bonus;
if (p.triggeredFreeSpins && g) ne("Free spins awarded.");
s.credits=Math.min(de,f+p.payout);let b=s.credits-f;s.points+=p.payout,addWeeklyGiftPoints(p.payout),s.best=Math.max(s.best,s.credits),s.highestPayout=Math.max(s.highestPayout,p.payout);let m=++s.spins;ee();let I=document.activeElement?.dataset.action;if(s.sound&&v==="game"&&Z&&!H&&!document.hidden){it(bonus?"freeSpin":"spin");if(c){for(let col=0;col<n;col++){window.setTimeout(()=>{if(C&&s.spins===m&&E===e&&s.sound&&v==="game"&&Z&&!H&&!document.hidden)it("reelStop",col)},Se(col,Ve?.anticipate)-20)}}if(Ve?.anticipate?.cols?.size){let antStart=Math.max(60,380+95*Math.max(0,n-2));window.setTimeout(()=>{if(E===e&&C&&s.sound&&Z&&!H&&!document.hidden)it("anticipate")},antStart)}}P(),gt(f),I==="auto"&&L.querySelector('[data-action="auto"]')?.focus({preventScroll:!0});const settle=(finalGrid)=>{if(C=!1,Ve=void 0,E!==e){P();return}ie=finalGrid,le=p,pt=b,ge=!0,vt=p.payout||p.effects?.size?performance.now():void 0;let h=document.activeElement===L.querySelector('[data-action="auto"]');Kn(p.payout);if(v==="game"&&Z&&!H&&s.sound&&!document.hidden){if(p.winMultiplier>=2)it("multiplier",p.winMultiplier);if(p.triggeredFreeSpins)it("scatter");else if(p.triggeredHourglass)it("hourglass");else if(p.triggeredChest)it("chest");else if(p.isBigWin)it("bigWin");else if(p.wildActivated&&p.payout)it("wild");else if(p.payout)it("win")}P(),h&&L.querySelector('[data-action="auto"]:enabled')?.focus({preventScroll:!0}),v==="game"&&Z&&!H&&(Zn(f,s.credits),(I==="spin"||I==="auto")&&document.activeElement===document.body&&L.querySelector('[data-action="'+I+'"]:enabled')?.focus({preventScroll:!0})),g&&(mt=window.setTimeout(()=>{g&&Rt()},p.payout?(s.turbo?400:850):(s.turbo?140:280)))};window.setTimeout(()=>{if(E!==e){C=!1;Ve=void 0;P();return}if(c&&p.drops&&p.drops.length>1){let step=0;const playDrop=()=>{if(E!==e){C=!1;Ve=void 0;P();return}const d=p.drops[step];ie=d.grid;le={...p,wins:d.wins,displayWins:d.wins,payout:d.payout};ge=!0;vt=performance.now();if(v==="game"&&Z&&!H&&s.sound&&!document.hidden)it("win");P();step++;if(step<p.drops.length)window.setTimeout(playDrop,340);else window.setTimeout(()=>settle(p.finalGrid),340)};playDrop()}else settle(p.finalGrid??r)},c?SeMax(n,Ve?.anticipate)+25:60)}function yt(e){let t=Math.floor(e/1e3);return Math.floor(t/60)+" min "+String(t%60).padStart(2,"0")+" sec"}function Xe(){return wt+(Me===void 0?0:performance.now()-Me)}function Ce(){let e=v==="game"&&Z&&!H&&!document.hidden;e?Me??=performance.now():Me!==void 0&&(wt=Xe(),Me=void 0),lt(e&&s.music),(!e||!s.sound)&&Ne()}function ut(e,t,n){oe("confirm-title").textContent=e,oe("confirm-text").textContent=t,be.returnValue="",be.addEventListener("close",()=>{be.returnValue==="confirm"&&n()},{once:!0}),be.showModal()}function rn(e){let t=e==="auto",n=t?un:_,o=t?10:s.bet;F.innerHTML=`<h2 id="game-dialog-title">${t?"Auto Spin":"Choose bet"}</h2>
    <form class="game-dialog-form" data-kind="${e}">
      <fieldset class="choice-group"><legend>${t?"Number of rounds":"Virtual coins per spin"}</legend>
        <div class="choice-options">${n.map(r=>`<label><input type="radio" name="amount" value="${r}"
          ${r===o?"checked autofocus":""} ${!t&&r>s.credits&&r!==o?"disabled":""}>
          <span>${B(r)}</span></label>`).join("")}</div>
      </fieldset>
      ${t?`<fieldset class="spin-limits"><legend>Optional stop limits in coins</legend>
        <label for="single-win">Single win</label><input id="single-win" name="singleWin" type="number" inputmode="numeric" min="1" max="${Number.MAX_SAFE_INTEGER}" placeholder="Off">
        <label for="balance-gain">Balance gain</label><input id="balance-gain" name="gain" type="number" inputmode="numeric" min="1" max="${de}" placeholder="Off">
        <label for="balance-loss">Balance loss</label><input id="balance-loss" name="loss" type="number" inputmode="numeric" min="1" max="${de}" placeholder="Off">
      </fieldset>`:""}
      <div class="dialog-actions"><button class="secondary" type="button" data-dismiss>Cancel</button>
        <button class="gold" type="submit">${t?"Start Auto Spin":"Set bet"}</button></div>
    </form>`,F.showModal()}F.addEventListener("click",e=>{e.target.closest("[data-dismiss]")&&F.close()});F.addEventListener("submit",e=>{if(e.preventDefault(),!(e.target instanceof HTMLFormElement)||!F.open||!He()||g)return;let t=new FormData(e.target),n=Number(t.get("amount"));if(e.target.dataset.kind==="auto"){if(!un.some(o=>o===n)||(!activePrismBonus()&&s.credits<s.bet))return;Ae="",g={remaining:n,startBalance:s.credits,singleWin:Number(t.get("singleWin")),gain:Number(t.get("gain")),loss:Number(t.get("loss"))},F.close(),L.querySelector('[data-action="auto"]')?.focus({preventScroll:!0}),Rt()}else _.some(o=>o===n)&&(n<=s.credits||n===s.bet)&&(F.close(),s.bet=n,ee(),P(),L.querySelector('[data-action="pick-bet"]')?.focus({preventScroll:!0}))});L.addEventListener("submit",e=>{let t=e.target;if(!(t instanceof HTMLFormElement)||t.id!=="age-form"||(e.preventDefault(),ae!==null))return;let n=oe("birth-date").value,o=new Date,r=Date.UTC(o.getFullYear(),o.getMonth(),o.getDate()),c=new Date(n+"T00:00:00Z");if(!/^\d{4}-\d{2}-\d{2}$/.test(n)||!Number.isFinite(c.getTime())||c.toISOString().slice(0,10)!==n||c.getTime()>r){let b=oe("age-error");b.textContent="Enter a valid date of birth.",b.hidden=!1;return}let p=o.getFullYear()-c.getUTCFullYear(),f=o.getMonth()<c.getUTCMonth()||o.getMonth()===c.getUTCMonth()&&o.getDate()<c.getUTCDate();ae=p-Number(f)>=18?"adult":"underage",Ot(ae)||(Te="This device cannot save the age check between sessions."),P(!0)});L.addEventListener("click",e=>{let rw=e.target.closest("[data-reward-action]");if(rw&&globalThis.JG_REWARDS){if(globalThis.JG_REWARDS.handleAction(rw.dataset.rewardAction,rw.dataset.rewardParam,s,de,ee,cue=>{if(s.sound&&Z&&!H&&!document.hidden)it(cue)})){if(rw.tagName==="BUTTON")P()}if(rw.tagName==="BUTTON")return}let t=e.target.closest("button[data-action]");if(!t){s.music&&e.target.closest('a[href="#game"], a[href^="#game-"]:not([href^="#game-settings"]):not([href^="#game-rules"])')&&me();return}if(s.sound&&v==="game"&&Z&&!H&&!document.hidden)it("button");let n=t.dataset.action;if(ae==="adult"){if(v==="welcome"&&["welcome-spin","welcome-bonus-spin","welcome-chest","welcome-gift"].includes(n)){claimWelcomeReward(n);return}if(n==="guest"&&v==="welcome"&&!Ye&&s.welcomeReward!==void 0){pe=!0,s.welcomeComplete=!0,s.welcomeDate=welcomeTodayKey(),ee(),location.hash="home",globalThis.JG_REWARDS?.openWelcomeChain(s),P(!0);return}if(pe){if(n==="spin"&&!g&&Rt(),v==="game"&&n==="auto"&&(g?(ne("Auto Spin stopped."),C||(P(),L.querySelector('[data-action="auto"]:enabled')?.focus())):He()&&(activePrismBonus()||s.credits>=s.bet)&&rn("auto")),n==="pick-bet"&&He()&&!g&&rn("bet"),v==="game"&&n==="sound"&&(s.sound=!s.sound,ee(),t.innerHTML=te(s.sound?"sound":"mute"),t.setAttribute("aria-label",s.sound?"Mute sound":"Unmute sound"),ye?.request(!0)),v==="game"&&n==="turbo"&&(s.turbo=!s.turbo,ee(),t.setAttribute("aria-pressed",String(s.turbo)),t.setAttribute("title",s.turbo?"Turbo Spin On":"Turbo Spin Off"),t.setAttribute("aria-label",s.turbo?"Disable Turbo Spin":"Enable Turbo Spin"),s.sound&&Z&&!H&&!document.hidden&&it("button"),ye?.request(!0)),v==="game"&&n==="max-bet"&&!g&&!C&&!H&&Z){let o=[..._].reverse().find(r=>r<=s.credits);o!==void 0&&(s.bet=o,ee(),P())}if((n==="bet-up"||n==="bet-down")&&He()&&!g){let o=_.findIndex(c=>c===s.bet)+(n==="bet-up"?1:-1),r=_[o];if(r===void 0||n==="bet-up"&&r>s.credits)return;s.bet=r,ee(),P(),L.querySelector(`[data-action="${n}"]:enabled`)?.focus()}n==="pause"&&(ne(),H=!H,H||me(),P(),L.querySelector('[data-action="pause"]')?.focus()),n==="refill"&&!C&&s.credits<_[0]&&(s.credits=ue,ee(),P()),v==="game"&&n==="reset-balance"&&!C&&!g&&ut("Reset balance?",`Your balance will reset to ${B(ue)} virtual coins. Your stats and settings stay saved.`,()=>{s.credits=ue,ee(),P(),L.querySelector('[data-action="reset-balance"]')?.focus()}),n==="reset"&&!C&&ut("Reset gameplay progress?","Your balance, gameplay statistics and any free spins will reset. Your settings will stay saved.",()=>{let o=Oe();Object.assign(s,{prismBonus:undefined,gameBonuses:{},credits:o.credits,best:o.best,points:o.points,highestPayout:o.highestPayout,spins:o.spins,bet:o.bet}),Ut(),ee(),P(!0)}),n==="delete"&&!C&&ut("Delete local guest data?","This clears your saved game, preferences and adult confirmation from this device.",()=>{if(!Qt()){Te="Local data could not be cleared. Use your browser or device settings to clear it.",P(!0);return}s=Oe(),pe=!1,ae=null,Ut(),H=!1,wt=0,ze=0,Te="",location.hash="home",P(!0)})}}});L.addEventListener("change",e=>{if(v!=="settings"&&v!=="game-settings")return;let t=e.target;if(t.name==="reminder"){let n=Number(t.value);if(![0,15,30,60].includes(n))return;s.reminder=n,ze=Xe()}(t.name==="sound"||t.name==="music"||t.name==="reduced"||t.name==="leftHand")&&(s[t.name]=t.checked),t.name==="music"&&(t.checked&&me(),Ce()),ee(),document.documentElement.classList.toggle("reduced",s.reduced)});window.addEventListener("hashchange",()=>{be.open&&be.close(),F.open&&F.close(),Je()!==Q()&&(Ae="",ne(),H=!1),$t(Je())?.[1]==="game"&&s.music&&me(),P(!0),window.scrollTo(0,0)});window.addEventListener("luxury-pause",()=>{F.open&&F.close(),Z=!1,ne(),Ce(),rt(),v==="game"&&P()});window.addEventListener("luxury-resume",()=>{Z=!0,v==="game"&&s.music&&!H&&me(),v==="game"?P():Ce()});document.addEventListener("visibilitychange",()=>{Ce(),document.hidden?(F.open&&F.close(),ne(),rt(),v==="game"&&!C&&P()):v==="game"&&s.music&&Z&&!H&&(me(),Ce())});window.setInterval(()=>{let e=Xe(),t=document.getElementById("playtime");t&&(t.textContent=yt(e));if(v==="game"&&!document.hidden&&!H&&globalThis.JG_REWARDS){let gc=globalThis.JG_REWARDS.tickPlaytime(s,1);if(gc.justUnlocked){ee()}else if(gc.changed&&gc.elapsedSec%10===0){ee()}}!(Me===void 0||C||be.open||F.open||!s.reminder||e-ze<s.reminder*6e4)&&(ze=e,ne(),H=!0,P(),oe("result").textContent="Playtime reminder \xB7 "+yt(e)+" played. Resume when you are ready.",ye?.request(!0))},1e3);
const weeklyGiftDialog = oe("weekly-gift");
oe("weekly-gift-button").addEventListener("click", () => {
  renderWeeklyGift();
  if (!weeklyGiftDialog.open) weeklyGiftDialog.showModal();
});
oe("weekly-gift-claim").addEventListener("click", () => {
  if (navigator.locks) navigator.locks.request("jewelglass-weekly-gift", claimWeeklyGift);
  else claimWeeklyGift();
});
window.addEventListener("pagehide",()=>{rt()});
P();
if(/^https?:$/i.test(location.protocol)){
  const catUrls=/\/lobby\//i.test(location.pathname)
    ?[new URL("../app-data/catalog.json",Jn).href,new URL("../catalog.json",Jn).href,new URL("catalog.json",Jn).href]
    :[new URL("app-data/catalog.json",Jn).href,new URL("catalog.json",Jn).href,new URL("../app-data/catalog.json",Jn).href];
  (async()=>{for(const u of catUrls){try{const r=await fetch(u,{cache:"no-store"});if(r.ok){applyCatalog(await r.json());return}}catch{}}})();
}
})();
