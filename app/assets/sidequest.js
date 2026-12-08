/* ---------- SIDEQUEST GENERATOR ----------
   Rolls a day out (or a shorter trip) from real places in OpenStreetMap, near you or around any town you type.
   One Overpass query for the places, one more for a lunch stop, and for car trips one OSRM request for real
   driving times. The quest is saved on the phone, so it stays readable offline once rolled. */
(function(){
const QK="pt-quest",QSET="pt-quest-set";
let Q=null,SET={len:"half",how:"car",th:["nature","culture","food","odd"],from:"here",town:""},busy=false,err="";
try{Q=JSON.parse(localStorage.getItem(QK))||null;}catch(e){}
try{Object.assign(SET,JSON.parse(localStorage.getItem(QSET))||{});}catch(e){}
const saveQ=()=>{try{localStorage.setItem(QK,JSON.stringify(Q));}catch(e){}};
const saveSet=()=>{try{localStorage.setItem(QSET,JSON.stringify(SET));}catch(e){}};

const LEN={short:{n:"1–2 hours",min:110,stops:2},half:{n:"Half a day",min:240,stops:3},day:{n:"A whole day",min:480,stops:5}};
// radius (km) for the whole quest, longest hop between stops (km), speed (km/h, straight-line distance), minutes added per hop
const HOW={walk:{n:"Walk",ic:"🚶",r:{short:2,half:3.5,day:5},hop:1.6,v:4.2,add:0},
  bike:{n:"Bike",ic:"🚲",r:{short:5,half:10,day:16},hop:5,v:13,add:2},
  ov:{n:"Public transport",ic:"🚆",r:{short:8,half:18,day:30},hop:12,v:20,add:12},
  car:{n:"Car",ic:"🚗",r:{short:15,half:35,day:60},hop:30,v:45,add:6}};
const TH={nature:{n:"Nature",ic:"🌿"},culture:{n:"Culture",ic:"🏛️"},food:{n:"Food & drink",ic:"🍽️"},odd:{n:"Hidden gems",ic:"🧭"}};

/* what a place is, from its OpenStreetMap tags */
function kind(t){
  if(t.tourism==="museum")return ["culture","Museum",90];if(t.tourism==="gallery")return ["culture","Gallery",60];
  if(/^(castle|fort|manor)$/.test(t.historic||""))return ["culture","Castle",60];if(t.historic==="ruins"||t.historic==="archaeological_site")return ["culture","Ruins",45];
  if(/^(windmill|watermill)$/.test(t.historic||"")||t.man_made==="windmill")return ["odd","Mill",30];if(t.historic==="city_gate")return ["culture","City gate",20];
  if(t.historic==="monument")return ["culture","Monument",20];if(t.amenity==="theatre")return ["culture","Theatre",20];
  if(t.leisure==="nature_reserve"||t.boundary==="protected_area")return ["nature","Nature reserve",90];if(t.natural==="beach")return ["nature","Beach",90];
  if(t.natural==="peak")return ["nature","Hilltop",60];if(t.natural==="waterfall")return ["nature","Waterfall",30];if(t.natural==="cave_entrance")return ["nature","Cave",30];
  if(t.natural==="spring")return ["nature","Spring",20];if(t.tourism==="viewpoint")return ["nature","Viewpoint",20];if(t.leisure==="park"||t.leisure==="garden")return ["nature","Park",45];
  if(t.leisure==="bird_hide")return ["odd","Bird hide",30];if(t.tourism==="artwork")return ["odd","Artwork",15];if(t.man_made==="lighthouse")return ["odd","Lighthouse",30];
  if(t.man_made==="tower")return ["odd","Tower",20];if(t.historic==="memorial")return ["odd","Memorial",15];if(/^(wayside_shrine|wayside_cross|boundary_stone|milestone)$/.test(t.historic||""))return ["odd","Old marker",10];
  if(t.tourism==="attraction")return ["odd","Attraction",45];
  if(t.amenity==="restaurant")return ["food","Restaurant",75];if(t.amenity==="cafe")return ["food","Café",35];if(t.amenity==="ice_cream")return ["food","Ice cream",15];
  if(t.amenity==="pub"||t.amenity==="biergarten")return ["food","Pub",45];
  return null;}
/* a small challenge for each stop: things to do there, not facts about the place */
const DARE={Museum:["Pick your favourite piece and tell someone why","Find the oldest thing in the building"],Gallery:["Find a work you'd hang at home"],Castle:["Find the best spot to defend it from","Count the towers you can see"],
  Ruins:["Imagine what stood here and sketch it in two lines"],Mill:["Work out which way the wind is blowing"],"City gate":["Walk through it both ways"],Monument:["Read every line on it"],Theatre:["Check what's on tonight"],
  "Nature reserve":["Spot three different birds","Stand still for one minute and listen"],Beach:["Find the smoothest pebble or shell"],Hilltop:["Take a photo of the view from the top"],Waterfall:["Film ten seconds of it with sound"],
  Cave:["Peek in, but only as far as is safe"],Spring:["Find where the water goes"],Viewpoint:["Take a photo of the view and find your home direction"],Park:["Find the biggest tree","Find a bench with the best view"],
  "Bird hide":["Count the birds you see in five minutes"],Artwork:["Copy its pose for a photo"],Lighthouse:["Count the stripes or windows"],Tower:["Guess how tall it is, then look it up"],Memorial:["Read who or what it remembers"],
  "Old marker":["Find what's written on it"],Attraction:["Find out why it's famous"],Restaurant:["Order something you've never had"],Café:["Try the house special"],"Ice cream":["Pick a flavour you'd never choose"],Pub:["Try a local drink"]};

function themesQL(th,A,how){const q=[];
  if(th.includes("nature")){q.push(`nwr["leisure"="nature_reserve"]["name"]${A};`,`nwr["natural"~"^(peak|beach|waterfall|cave_entrance|spring)$"]["name"]${A};`,`nwr["tourism"="viewpoint"]${A};`);
    if(how==="walk"||how==="bike")q.push(`nwr["leisure"~"^(park|garden)$"]["name"]${A};`);}
  if(th.includes("culture"))q.push(`nwr["tourism"~"^(museum|gallery)$"]["name"]${A};`,`nwr["historic"~"^(castle|fort|ruins|archaeological_site|manor|city_gate|monument)$"]["name"]${A};`);
  if(th.includes("odd"))q.push(`nwr["tourism"~"^(artwork|attraction)$"]["name"]${A};`,`nwr["man_made"~"^(lighthouse|windmill)$"]${A};`,`nwr["historic"~"^(windmill|watermill|memorial)$"]["name"]${A};`,`nwr["leisure"="bird_hide"]${A};`);
  return q.join("");}
const ll=e=>e.center?[e.center.lat,e.center.lon]:[e.lat,e.lon];
function toPlace(e){const t=e.tags||{},k=kind(t);if(!k)return null;const p=ll(e);if(p[0]==null)return null;
  return {id:e.type[0]+e.id,name:t.name||k[1],lat:p[0],lon:p[1],th:k[0],kind:k[1],stay:k[2],hours:t.opening_hours||"",web:t.website||t["contact:website"]||"",
    wiki:t.wikipedia||"",fee:t.fee||"",named:!!t.name,score:(t.name?2:0)+(t.wikipedia||t.wikidata?3:0)+(t.website?1:0)+(t.tourism==="attraction"?1:0)+(t.opening_hours?1:0)};}
async function where(){
  if(SET.from==="here"){if(typeof me!=="undefined"&&me)return {lat:me.lat,lon:me.lon,name:"Your spot"};throw new Error("No GPS fix yet: wait for your location, or pick a town");}
  const town=(SET.town||"").trim();if(!town)throw new Error("Type a town first");
  const j=JSON.parse(await netGet(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(town)}&format=jsonv2&limit=1`,15000));
  if(!j||!j.length)throw new Error(`Couldn't find “${town}”`);return {lat:+j[0].lat,lon:+j[0].lon,name:(j[0].name||town)};}
const pick=(arr,w)=>{const tot=arr.reduce((a,x)=>a+w(x),0);let r=Math.random()*tot;for(const x of arr){r-=w(x);if(r<=0)return x;}return arr[arr.length-1];};
function hopMin(a,b,how){const H=HOW[how],d=hav([a.lat,a.lon],[b.lat,b.lon])*1.3;return Math.round(d/H.v*60+H.add);}

/* choose the stops: a first stop somewhere in range, then each next one close to the last, mixing themes */
function build(P,start,len,how,th){const L=LEN[len],H=HOW[how],out=[];let at=start,used=0;const taken=new Set();
  const main=P.filter(p=>p.th!=="food");if(!main.length)return null;
  let pool=main.filter(p=>p.named);if(pool.length<4)pool=main;
  for(let i=0;i<L.stops+2&&used<L.min;i++){
    const near=pool.filter(p=>!taken.has(p.id)&&!out.some(o=>hav([o.lat,o.lon],[p.lat,p.lon])<0.15)&&(i===0||hav([at.lat,at.lon],[p.lat,p.lon])<=H.hop));
    if(!near.length)break;const last=out[out.length-1];
    const p=pick(near,x=>(1+x.score)*(last&&x.th===last.th?0.4:1)*(i===0?1:1/(0.5+hav([at.lat,at.lon],[x.lat,x.lon]))));
    const go=hopMin(at,p,how);if(i>0&&used+go+p.stay>L.min+30)break;
    out.push(Object.assign({},p,{go}));taken.add(p.id);used+=go+p.stay;at=p;}
  return out.length?out:null;}
async function lunch(stops,how,FOOD,start){if(stops.length<2)return null;const mid=stops[Math.floor(stops.length/2)-1]||stops[0],r=how==="walk"?700:how==="bike"?1500:3000;
  let P=(FOOD||[]).filter(p=>hav([mid.lat,mid.lon],[p.lat,p.lon])*1000<=r);
  if(!P.length){const A=`(around:${r},${mid.lat},${mid.lon})`;
    const j=await overpassGet(`[out:json][timeout:20];(nwr["amenity"~"^(restaurant|cafe|pub|biergarten)$"]["name"]${A};);out center tags 80;`);
    P=(j.elements||[]).map(toPlace).filter(Boolean);
    const n=POOL.near[POOL.near.length-1];if(n&&start&&n.lat===start.lat&&n.lon===start.lon){n.f=(n.f||[]).concat(capped(P.slice(),60));savePool();}}
  if(!P.length)return null;
  const p=pick(P,x=>1+x.score+(x.kind==="Restaurant"?2:0));return {p,after:stops.indexOf(mid)};}
async function carTimes(start,stops){try{const pts=[start,...stops].map(p=>`${p.lon.toFixed(5)},${p.lat.toFixed(5)}`).join(";");
  const j=JSON.parse(await netGet(`https://router.project-osrm.org/route/v1/driving/${pts}?overview=false`,15000));
  if(j.code!=="Ok")return false;j.routes[0].legs.forEach((l,i)=>{stops[i].go=Math.max(1,Math.round(l.duration/60));stops[i].km=Math.round(l.distance/100)/10;stops[i].real=true;});return true;}catch(e){return false;}}

/* ---- ready-made place lists ----
   Drenthe and Puglia are fetched once in the background (one region tile at a time, then kept for 45 days), so a
   sidequest there needs no map server at all. Every place list fetched live is also kept for 30 days for its spot,
   so rolling again in the same area is instant. */
const PK="pt-quest-pool",DAY=864e5;
const REG={drenthe:{n:"Drenthe",t:[[52.60,6.10,52.90,7.10],[52.90,6.10,53.22,7.10]]},
  puglia:{n:"Puglia",t:[[40.95,14.95,42.00,16.30],[40.60,15.80,41.40,17.20],[40.30,16.80,41.00,18.10],[39.75,17.60,40.60,18.60]]}};
let POOL={tiles:{},near:[]};try{Object.assign(POOL,JSON.parse(localStorage.getItem(PK))||{});}catch(e){}
const savePool=()=>{for(let k=0;k<3;k++){try{localStorage.setItem(PK,JSON.stringify(POOL));return true;}catch(e){POOL.near=POOL.near.slice(-2);if(k===1)for(const t of Object.values(POOL.tiles))t.f=(t.f||[]).slice(0,150);}}return false;};
const slim=p=>{const o={id:p.id,name:p.name,lat:Math.round(p.lat*1e5)/1e5,lon:Math.round(p.lon*1e5)/1e5,th:p.th,kind:p.kind,stay:p.stay,named:p.named,score:p.score};
  if(p.hours)o.hours=p.hours;if(p.web)o.web=p.web;if(p.wiki)o.wiki=p.wiki;if(p.fee)o.fee=p.fee;return o;};
const capped=(arr,n)=>arr.sort((a,b)=>b.score-a.score+(Math.random()-.5)).slice(0,n).map(slim);
const inB=(b,p,m)=>p.lat>=b[0]-m&&p.lat<=b[2]+m&&p.lon>=b[1]-m&&p.lon<=b[3]+m;
const tileKey=(r,i)=>r+i;
function regionReady(r){return REG[r].t.every((b,i)=>{const t=POOL.tiles[tileKey(r,i)];return t&&Date.now()-t.at<45*DAY;});}
/* places within R metres of the start from the ready-made tiles and the kept live lists */
function fromCache(start,R,th,how){const out=new Map(),food=new Map(),km=R/1000;
  for(const [k,t] of Object.entries(POOL.tiles)){if(Date.now()-t.at>45*DAY)continue;
    const b=t.b;if(!(start.lat+km/111>=b[0]&&start.lat-km/111<=b[2]&&start.lon+km/70>=b[1]&&start.lon-km/70<=b[3]))continue;
    for(const p of t.p)if(hav([start.lat,start.lon],[p.lat,p.lon])<=km)out.set(p.id,p);for(const p of (t.f||[]))food.set(p.id,p);}
  const whole=Object.entries(POOL.tiles).some(([k,t])=>Date.now()-t.at<45*DAY&&inB(t.b,start,-km/111*0));
  for(const n of POOL.near){if(Date.now()-n.at>30*DAY)continue;if(hav([start.lat,start.lon],[n.lat,n.lon])*1000+R>n.R*1.05)continue;if(!th.every(x=>x==="food"||n.th.includes(x)))continue;
    for(const p of n.p)if(hav([start.lat,start.lon],[p.lat,p.lon])<=km)out.set(p.id,p);for(const p of (n.f||[]))food.set(p.id,p);return {P:[...out.values()].filter(p=>th.includes(p.th)&&(p.kind!=="Park"||how==="walk"||how==="bike")),F:[...food.values()],sure:true};}
  return {P:[...out.values()].filter(p=>th.includes(p.th)&&(p.kind!=="Park"||how==="walk"||how==="bike")),F:[...food.values()],sure:whole};}
let PF=null;   // background fetch of the regions: {i,n,label}
async function prefetch(){if(PF||busy)return;if(typeof isOffline==="function"&&isOffline())return;
  const todo=[];for(const r of Object.keys(REG))REG[r].t.forEach((b,i)=>{const t=POOL.tiles[tileKey(r,i)];if(!t||Date.now()-t.at>45*DAY)todo.push([r,i,b]);});
  if(!todo.length)return;PF={i:0,n:todo.length};drawPF();
  for(const [r,i,b] of todo){if(busy)break;PF.i++;PF.label=REG[r].n;drawPF();
    try{const bb=`[bbox:${b.join(",")}]`,all=["nature","culture","odd"];
      const j=await overpassGet(`[out:json][timeout:90]${bb};(${themesQL(all,"","walk")});out center tags;`);
      const P=(j.elements||[]).map(toPlace).filter(Boolean);let F=[];
      try{const k=await overpassGet(`[out:json][timeout:60]${bb};(nwr["amenity"~"^(restaurant|cafe|pub|biergarten)$"]["name"];);out center tags;`);F=(k.elements||[]).map(toPlace).filter(Boolean);}catch(e){}
      if(P.length){POOL.tiles[tileKey(r,i)]={at:Date.now(),b,p:capped(P,900),f:capped(F,450)};savePool();}}
    catch(e){if(/internet|offline/i.test(e.message||""))break;}
    await new Promise(z=>setTimeout(z,3000));}
  PF=null;drawPF();}
function pfText(){const ready=Object.keys(REG).filter(regionReady).map(r=>REG[r].n);
  if(PF)return `Getting ${PF.label||"regions"} ready so sidequests there are instant… (${PF.i}/${PF.n})`;
  return ready.length?`⚡ Instant in ${ready.join(" and ")}: those places are already on your phone.`:"";}
function drawPF(){const e=BOX&&BOX.querySelector("#sqPF");if(e)e.textContent=pfText();}
/* progress while rolling: steps with a weight each; inside a step the bar creeps on towards the end of the step, slower as it takes longer */
let PR=null,PRT=null;
function prog(k){if(!PR)return;const i=PR.steps.findIndex(x=>x.k===k);if(i>=0){PR.i=i;PR.ts=Date.now();}tick();}
function tick(){if(!PR)return;const bar=document.getElementById("sqBar"),pt=document.getElementById("sqPt");if(!bar||!pt)return;
  const tot=PR.steps.reduce((a,x)=>a+x.w,0),st=PR.steps[PR.i],before=PR.steps.slice(0,PR.i).reduce((a,x)=>a+x.w,0),dt=(Date.now()-PR.ts)/1000;
  const f=Math.min(.95,1-Math.exp(-dt/st.exp)),pc=Math.round((before+st.w*f)/tot*100),el=Math.round((Date.now()-PR.t0)/1000);
  let lab=st.n;if(st.k==="places"&&typeof overpassGet!=="undefined"&&overpassGet.n>2)lab=`Map server busy, trying another (${Math.ceil(overpassGet.n/2)}/${(typeof OVERPASS!=="undefined"?OVERPASS.length:4)})`;
  bar.style.width=pc+"%";pt.innerHTML=`<span>${escH(lab)}… ${pc}%</span><span>${el} s${st.k==="places"&&el<45?" · usually 5–30 s":""}</span>`;}
async function roll(){if(busy)return;busy=true;err="";
  {const S=[];if(SET.from==="town")S.push({k:"where",n:"Finding the town",w:6,exp:3});S.push({k:"places",n:"Searching OpenStreetMap for places",w:60,exp:14},{k:"route",n:"Picking the stops",w:6,exp:1});
   if(SET.th.includes("food")&&SET.len!=="short")S.push({k:"lunch",n:"Finding a place for lunch",w:18,exp:8});if(SET.how==="car")S.push({k:"times",n:"Working out driving times",w:10,exp:4});
   PR={steps:S,i:0,t0:Date.now(),ts:Date.now()};}
  draw();clearInterval(PRT);PRT=setInterval(tick,250);tick();
  try{if(typeof isOffline==="function"&&isOffline())throw new Error("Rolling a sidequest needs internet. A saved one still works offline.");
    const start=await where(),how=SET.how,len=SET.len,th=SET.th.length?SET.th:Object.keys(TH),R=HOW[how].r[len]*1000;
    const A=`(around:${Math.round(R)},${start.lat},${start.lon})`,mainTh=th.filter(x=>x!=="food");
    prog("places");const mt=mainTh.length?mainTh:["nature","culture","odd"],C=fromCache(start,R,mt,how);let P,FOOD=C.F;
    if(C.P.length>=LEN[len].stops*3||(C.sure&&C.P.length>=LEN[len].stops)){P=C.P;}
    else{const j=await overpassGet(`[out:json][timeout:30];(${themesQL(mt,A,how)});out center tags 400;`);
      P=(j.elements||[]).map(toPlace).filter(Boolean);
      if(P.length){POOL.near=POOL.near.filter(n=>Date.now()-n.at<30*DAY).slice(-5);POOL.near.push({at:Date.now(),lat:start.lat,lon:start.lon,R,th:mt,p:capped(P.slice(),400)});savePool();}}
    if(!P.length)throw new Error("Found nothing for these choices around here. Try a bigger trip, another way to travel or more themes.");
    prog("route");const stops=build(P,start,len,how,th);if(!stops)throw new Error("Couldn't make a route from what's around. Try a longer trip or the car.");
    if(th.includes("food")&&len!=="short"){prog("lunch");try{const l=await lunch(stops,how,FOOD,start);if(l)stops.splice(l.after+1,0,Object.assign({},l.p,{lunch:true}));}catch(e){}}
    let prev=start;stops.forEach(s=>{s.go=hopMin(prev,s,how);s.km=Math.round(hav([prev.lat,prev.lon],[s.lat,s.lon])*1.3*10)/10;prev=s;});
    if(how==="car"){prog("times");await carTimes(start,stops);}
    stops.forEach(s=>{const d=DARE[s.kind]||["Take a photo here"];s.dare=d[Math.floor(Math.random()*d.length)];});
    // start in a quarter of an hour; if that would run past 21:00, plan it for tomorrow at 10:00
    const now=new Date(),t0=new Date(now.getTime()+15*60000);t0.setMinutes(Math.ceil(t0.getMinutes()/15)*15,0,0);
    let m0=t0.getHours()*60+t0.getMinutes(),tmr=false;const total=stops.reduce((a,x)=>a+x.go+x.stay,0);
    if(t0.getDate()!==now.getDate()||m0+total>21*60){m0=10*60;tmr=true;}
    Q={made:Date.now(),start,how,len,th,t0:m0,tmr,stops,done:[],pool:P.slice(0,300)};saveQ();
  }catch(e){err=e.message||"Something went wrong";}
  busy=false;clearInterval(PRT);PR=null;draw();}
/* swap one stop for another place close to the stops around it */
function swap(i){if(!Q||!Q.pool)return;const s=Q.stops[i],prev=i?Q.stops[i-1]:Q.start,next=Q.stops[i+1],H=HOW[Q.how];
  const C=Q.pool.filter(p=>p.th!=="food"&&!Q.stops.some(x=>x.id===p.id)&&hav([prev.lat,prev.lon],[p.lat,p.lon])<=H.hop*1.2&&(!next||hav([next.lat,next.lon],[p.lat,p.lon])<=H.hop*1.4));
  if(s.lunch||!C.length){toast("No other place close enough to swap in");return;}
  const p=pick(C,x=>1+x.score),d=DARE[p.kind]||["Take a photo here"];Q.stops[i]=Object.assign({},p,{dare:d[Math.floor(Math.random()*d.length)]});
  let a=Q.start;Q.stops.forEach(x=>{x.go=hopMin(a,x,Q.how);x.km=Math.round(hav([a.lat,a.lon],[x.lat,x.lon])*1.3*10)/10;x.real=false;a=x;});Q.done=Q.done.filter(id=>Q.stops.some(x=>x.id===id));saveQ();draw();}
const hm=m=>`${String(Math.floor(m/60)%24).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;
const geoL=(p,n)=>IN_APP?`geo:${p.lat},${p.lon}?q=${p.lat},${p.lon}(${encodeURIComponent(n)})`:`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}`;
const gmaps=(a,b,how)=>`https://www.google.com/maps/dir/?api=1&origin=${a.lat},${a.lon}&destination=${b.lat},${b.lon}&travelmode=${({walk:"walking",bike:"bicycling",ov:"transit",car:"driving"})[how]}`;
function title(){const s=Q.stops.find(x=>x.named&&!x.lunch)||Q.stops[0];return `Sidequest: ${s.name}`;}

let BOX=null;
function draw(){const B=BOX;if(!B)return;const sel=(k,v)=>SET[k]===v?"on":"";
  const form=`<div class="card sq-form"><h3 style="margin:0 0 4px">🎲 Sidequest generator</h3><p class="small" style="margin:0 0 10px">A day out made from real places on OpenStreetMap. Pick how long and how you travel, then roll.</p>
    <div class="sq-l">Start</div><div class="seg sq-seg"><button data-sf="here" class="${sel("from","here")}">📍 Near me</button><button data-sf="town" class="${sel("from","town")}">🏙️ Other town</button></div>
    ${SET.from==="town"?`<input class="search" id="sqTown" type="search" placeholder="Town or city, e.g. Utrecht, Lecce" value="${escH(SET.town)}" style="margin-top:8px">`:""}
    <div class="sq-l">How long</div><div class="seg sq-seg">${Object.entries(LEN).map(([k,v])=>`<button data-sl="${k}" class="${sel("len",k)}">${v.n}</button>`).join("")}</div>
    <div class="sq-l">Travel by</div><div class="seg sq-seg">${Object.entries(HOW).map(([k,v])=>`<button data-sh="${k}" class="${sel("how",k)}">${v.ic} ${v.n}</button>`).join("")}</div>
    <div class="sq-l">Themes</div><div class="chips sq-th">${Object.entries(TH).map(([k,v])=>`<button class="chip ${SET.th.includes(k)?"on":""}" data-st="${k}">${v.ic} ${v.n}</button>`).join("")}</div>
    <button class="btn primary" id="sqGo" style="width:100%;margin-top:12px" ${busy?"disabled":""}>${busy?"Rolling… looking up places":Q?"🎲 Roll a new sidequest":"🎲 Roll a sidequest"}</button>
    <p class="small" id="sqPF" style="margin:8px 0 0;opacity:.8">${escH(pfText())}</p>
    ${busy?`<div class="sq-prog"><div class="sq-pbar"><i id="sqBar"></i></div><div class="sq-pt" id="sqPt"></div></div>`:""}
    ${err?`<p class="small live-err" style="margin:8px 0 0">${escH(err)}</p>`:""}</div>`;
  let q="";if(Q){let t=Q.t0;const done=new Set(Q.done);
    q=`<div class="card sq-q"><div class="sq-h"><b>${escH(title())}</b><small>${LEN[Q.len].n} · ${HOW[Q.how].ic} ${HOW[Q.how].n} · from ${escH(Q.start.name)}</small></div>
      <div class="sq-t0">${Q.tmr&&new Date().toDateString()===new Date(Q.made).toDateString()?"Tomorrow, start at":"Start at"} <input type="time" id="sqT0" value="${hm(Q.t0)}"> <span class="small">${Q.done.length}/${Q.stops.length} done</span></div><ol class="sq-list">`+
      Q.stops.map((s,i)=>{t+=s.go;const a=t;t+=s.stay;const prev=i?Q.stops[i-1]:Q.start;
        return `<li class="${done.has(s.id)?"done":""}"><div class="sq-go">${HOW[Q.how].ic} ${s.real?"":"about "}${s.go} min · ${s.km} km${Q.how==="ov"||Q.how==="walk"||Q.how==="bike"?` · <a href="${gmaps(prev,s,Q.how)}" target="_blank">route</a>`:""}</div>
          <div class="sq-stop"><button class="sq-ck" data-ck="${i}" aria-label="Done">${done.has(s.id)?"✓":""}</button><div class="sq-b"><b>${escH(s.name)}</b><small>${hm(a)}–${hm(t)} · ${TH[s.th].ic} ${escH(s.kind)}${s.lunch?" · food stop":""}</small>
            <p class="sq-dare">🎯 ${escH(s.dare||"")}</p>${s.hours?`<p class="small">Hours: ${escH(s.hours)}</p>`:""}
            <div class="sq-acts"><a class="mini" href="${geoL(s,s.name)}" target="_blank">🗺️ Map</a>${s.web?`<a class="mini" href="${escH(s.web)}" target="_blank">🌐 Website</a>`:""}${s.lunch?"":`<button class="mini" data-sw="${i}">🔄 Swap</button>`}</div></div></div></li>`;}).join("")+
      `</ol><p class="small">Back around ${hm(t+Math.round(Q.stops.length?hopMin(Q.stops[Q.stops.length-1],Q.start,Q.how):0))}. Places and hours come from OpenStreetMap: check a place's own site before you go.${Q.how==="car"&&Q.stops.some(s=>s.real)?" Driving times from OSRM.":" Travel times are estimates."}</p>
      ${Q.done.length===Q.stops.length&&Q.stops.length?`<p class="sq-win">🏆 Sidequest complete!</p>`:""}</div>`;}
  B.innerHTML=form+q;
  B.querySelectorAll("[data-sf]").forEach(b=>b.onclick=()=>{SET.from=b.dataset.sf;saveSet();draw();});
  B.querySelectorAll("[data-sl]").forEach(b=>b.onclick=()=>{SET.len=b.dataset.sl;saveSet();draw();});
  B.querySelectorAll("[data-sh]").forEach(b=>b.onclick=()=>{SET.how=b.dataset.sh;saveSet();draw();});
  B.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>{const k=b.dataset.st,i=SET.th.indexOf(k);if(i>=0)SET.th.splice(i,1);else SET.th.push(k);saveSet();draw();});
  const tw=B.querySelector("#sqTown");if(tw)tw.oninput=()=>{SET.town=tw.value;saveSet();};
  B.querySelector("#sqGo").onclick=roll;
  const t0=B.querySelector("#sqT0");if(t0)t0.onchange=()=>{const [h,m]=t0.value.split(":").map(Number);if(!isNaN(h)){Q.t0=h*60+(m||0);saveQ();draw();}};
  B.querySelectorAll("[data-ck]").forEach(b=>b.onclick=()=>{const s=Q.stops[+b.dataset.ck],i=Q.done.indexOf(s.id);if(i>=0)Q.done.splice(i,1);else{Q.done.push(s.id);if(Q.done.length===Q.stops.length)toast("🏆 Sidequest complete!");}saveQ();draw();});
  B.querySelectorAll("[data-sw]").forEach(b=>b.onclick=()=>swap(+b.dataset.sw));}
window.renderQuest=function(box){BOX=box;draw();setTimeout(prefetch,1500);};
})();
