const D20=(()=>{const P=(a,r)=>[100+r*Math.cos(a*Math.PI/180),100+r*Math.sin(a*Math.PI/180)],V=[-90,-30,30,90,150,210].map(a=>P(a,94)),C=[-90,30,150].map(a=>P(a,54));
  /* the visible faces of an icosahedron seen point-up: centre face, three edge faces, six rim faces, each with its own light */
  const F=[[C[0],C[1],V[1],.16],[C[1],C[2],V[3],-.3],[C[2],C[0],V[5],.05],[V[0],V[1],C[0],.3],[V[1],V[2],C[1],-.05],[V[2],V[3],C[1],-.22],[V[3],V[4],C[2],-.38],[V[4],V[5],C[2],-.18],[V[5],V[0],C[0],.22],[C[0],C[1],C[2],.1]];
  const pts=a=>a.slice(0,3).map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" "),cen=f=>[(f[0][0]+f[1][0]+f[2][0])/3,(f[0][1]+f[1][1]+f[2][1])/3];
  const side=[[F[0],60],[F[1],180],[F[2],-60]].map(([f,r])=>{const c=cen(f);return `<text class="sn" x="${c[0].toFixed(1)}" y="${c[1].toFixed(1)}" transform="rotate(${r} ${c[0].toFixed(1)} ${c[1].toFixed(1)})">8</text>`;}).join("");
  return `<svg class="rq-die" viewBox="0 0 200 200"><defs><linearGradient id="rqDg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--d1)"/><stop offset="1" style="stop-color:var(--d2)"/></linearGradient>
    <radialGradient id="rqDs" cx=".32" cy=".22" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <polygon points="${V.map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" ")}" fill="url(#rqDg)"/>
    ${F.map(f=>`<polygon class="fc" points="${pts(f)}" fill="${f[3]>0?"#fff":"#000"}" fill-opacity="${Math.abs(f[3])}"/>`).join("")}
    <polygon points="${V.map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" ")}" fill="url(#rqDs)" style="mix-blend-mode:screen"/>
    <polygon points="${V.map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2" stroke-linejoin="round"/>
    ${side}<text class="n" x="100" y="108">20</text><polyline class="ck" points="62,40 84,78 72,96 104,126 96,150 122,176"/></svg>`;})();
const DCOL={roll:["#8b74ff","#2a1b78"],ok:["#58e08b","#0f6a35"],no:["#ff7d62","#7d160b"],crit:["#ffe9a0","#b87a0a"],fum:["#5a1c16","#160404"]};
function dice(L,me,names){const rm=window.matchMedia("(prefers-reduced-motion: reduce)").matches,d=document.createElement("div");d.className="rq-dice";
  d.innerHTML=`<div class="who">${L.lucky?`🍀 Lucky! A ${L.lucky} is rolled again… `:""}${L.k===me?"You roll":X.esc(names[L.k])+" rolls"}</div><div class="rq-stage"><div class="rq-shadow"></div><div class="rq-ring"></div><div class="rq-dw"><div class="rq-dt">${D20}</div></div></div><div class="cap"></div><div class="sub"></div><div class="tap">tap to continue</div>`;
  (document.querySelector(".gx")||document.body).appendChild(d);
  const svg=d.querySelector(".rq-die"),n=svg.querySelector(".n"),sn=[...svg.querySelectorAll(".sn")],dw=d.querySelector(".rq-dw"),dt=d.querySelector(".rq-dt"),sh=d.querySelector(".rq-shadow");
  const col=c=>{svg.style.setProperty("--d1",DCOL[c][0]);svg.style.setProperty("--d2",DCOL[c][1]);};col("roll");
  const rnd=()=>1+Math.floor(Math.random()*20),face=v=>{n.textContent=v;sn.forEach(t=>t.textContent=rnd());};face(rnd());
  let done=false,timers=[];const T=(f,ms)=>timers.push(setTimeout(f,ms));
  const close=()=>{if(done)return;done=true;timers.forEach(clearTimeout);d.animate([{opacity:1},{opacity:0}],{duration:220,fill:"forwards"}).onfinish=()=>d.remove();};
  d.onclick=close;d.animate([{opacity:0},{opacity:1}],{duration:160});
  const LAND=rm?120:760;
  if(!rm){/* thrown in from below: an arc, a hard landing, two small bounces */
    dw.animate([{transform:"translate(130px,330px) rotate(-320deg) scale(.45)"},{transform:"translate(40px,-70px) rotate(-110deg) scale(1.12)",offset:.45},{transform:"translate(0,0) rotate(14deg) scale(1)",offset:.72},
      {transform:"translate(0,-22px) rotate(-5deg)",offset:.83},{transform:"translate(0,0) rotate(2deg)",offset:.93},{transform:"translate(0,-4px) rotate(0)",offset:.97},{transform:"none"}],{duration:1050,easing:"cubic-bezier(.25,.6,.4,1)"});
    dt.animate([{transform:"perspective(500px) rotate3d(1,.6,0,0deg)"},{transform:"perspective(500px) rotate3d(1,.6,0,540deg)",offset:.7},{transform:"perspective(500px) rotate3d(1,.6,0,720deg)"}],{duration:LAND,easing:"cubic-bezier(.2,.7,.35,1)"});
    sh.animate([{transform:"scale(.3)",opacity:.2},{transform:"scale(.55)",opacity:.3,offset:.45},{transform:"scale(1.05)",opacity:1,offset:.72},{transform:"scale(.85)",opacity:.75,offset:.83},{transform:"scale(1)",opacity:1}],{duration:1050});
    /* numbers flick past fast, then slow down as the die settles */
    let t=0,gap=45;while(t<LAND-60){T(()=>face(rnd()),t);t+=gap;gap*=1.13;}}
  T(()=>{const c=L.d===20?"crit":L.d===1?"fum":L.ok?"ok":"no";face(L.d);col(c);d.classList.add(L.d===20?"crit":L.ok?"ok":"no");X.tapv();
    dt.animate([{transform:"scale(1.16,.86)"},{transform:"scale(.95,1.06)",offset:.45},{transform:"none"}],{duration:380,easing:"ease-out"});
    const ring=d.querySelector(".rq-ring");ring.style.setProperty("--rc",DCOL[c==="fum"?"no":c][0]);ring.animate([{transform:"scale(.6)",opacity:.9},{transform:"scale(1.9)",opacity:0}],{duration:650,easing:"ease-out"});
    if(c==="crit"){for(let i=0;i<14;i++){const s=document.createElement("div");s.className="rq-spark";s.textContent=i%3?"✦":"✧";d.querySelector(".rq-stage").appendChild(s);const a=i/14*Math.PI*2,r=90+Math.random()*50;
        s.animate([{transform:"translate(-50%,-50%) scale(.3)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r}px)) scale(1.1) rotate(${180+Math.random()*180}deg)`,opacity:0}],{duration:900+Math.random()*300,easing:"cubic-bezier(.1,.7,.3,1)",fill:"forwards"});}
      X.confetti();}
    if(c==="fum"){const ck=svg.querySelector(".ck");ck.style.opacity=1;ck.animate([{strokeDashoffset:160},{strokeDashoffset:0}],{duration:260,fill:"forwards"});
      dw.animate([{transform:"translateX(0)"},{transform:"translateX(-9px)"},{transform:"translateX(8px)"},{transform:"translateX(-5px)"},{transform:"translateX(3px)"},{transform:"none"}],{duration:380,delay:60});}
    const cap=d.querySelector(".cap"),sub=d.querySelector(".sub");cap.textContent=L.d===20?"Critical!":L.d===1?"Fumble!":L.ok?"Success!":"Failed";
    cap.animate([{opacity:0,transform:"translateY(10px) scale(.9)"},{opacity:1,transform:"none"}],{duration:300,delay:120,easing:"cubic-bezier(.3,1.5,.5,1)",fill:"forwards"});
    sub.innerHTML=`<span>🎲 ${L.d}</span><span>${L.b>=0?"+":"−"} ${Math.abs(L.b)}</span><span>= ${L.tot}</span><span>DC ${L.dc}</span>`;
    sub.animate([{opacity:0,transform:"translateY(6px)"},{opacity:1,transform:"none"}],{duration:280,delay:260,fill:"forwards"});},LAND);
  T(close,LAND+2100);}