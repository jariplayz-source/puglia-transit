/* ---------- Sky events: eclipses, special full moons and meteor showers, worked out on the phone (no internet) ----------
   Moon and sun from Meeus' formulas (the biggest terms), good to a few hundredths of a degree: enough to say whether an eclipse
   happens where you are, roughly when and how much. */
const COSMIC=(()=>{const R=Math.PI/180,sin=x=>Math.sin(x*R),cos=x=>Math.cos(x*R),nrm=a=>((a%360)+360)%360;
  const jd=t=>t/864e5+2440587.5;
  const LT=[[0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],[0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],[0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],[2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036]];
  const RT=[[0,0,1,0,-20905355],[2,0,-1,0,-3699111],[2,0,0,0,-2955968],[0,0,2,0,-569925],[0,1,0,0,48888],[0,0,0,2,-3149],[2,0,-2,0,246158],[2,-1,-1,0,-152138],[2,0,1,0,-170733],[2,-1,0,0,-204586],[0,1,-1,0,-129620],[1,0,0,0,108743],[0,1,1,0,104755],[2,0,0,-2,10321],[0,0,1,-2,79661],[4,0,-1,0,-34782],[0,0,3,0,-23210],[4,0,-2,0,-21636],[2,1,-1,0,24208],[2,1,0,0,30824],[1,0,-1,0,-8379],[1,1,0,0,-16675],[2,-1,1,0,-12831]];
  const BT=[[0,0,0,1,5128122],[0,0,1,1,280602],[0,0,1,-1,277693],[2,0,0,-1,173237],[2,0,-1,1,55413],[2,0,-1,-1,46271],[2,0,0,1,32573],[0,0,2,1,17198],[2,0,1,-1,9266],[0,0,2,-1,8822],[2,-1,0,-1,8216],[2,0,-2,-1,4324],[2,0,1,1,4200],[2,1,0,-1,-3359],[2,-1,-1,1,2463]];
  function moon(t){const T=(jd(t)-2451545)/36525,Lp=218.3164477+481267.88123421*T,D=297.8501921+445267.1114034*T,M=357.5291092+35999.0502909*T,Mp=134.9633964+477198.8675055*T,F=93.2720950+483202.0175233*T,E=1-0.002516*T;
    const arg=r=>r[0]*D+r[1]*M+r[2]*Mp+r[3]*F,ef=r=>Math.abs(r[1])===1?E:Math.abs(r[1])===2?E*E:1;let l=0,d=0,b=0;
    for(const r of LT)l+=r[4]*ef(r)*sin(arg(r));for(const r of RT)d+=r[4]*ef(r)*cos(arg(r));for(const r of BT)b+=r[4]*ef(r)*sin(arg(r));
    b+=-2235*sin(Lp)+175*sin(119.75+131.849*T-F)+127*sin(Lp-Mp)-115*sin(Lp+Mp);l+=3958*sin(119.75+131.849*T)+1962*sin(Lp-F);
    return {lon:nrm(Lp+l/1e6),lat:b/1e6,dist:385000.56+d/1000};}
  function sun(t){const T=(jd(t)-2451545)/36525,L0=280.46646+36000.76983*T,M=357.52911+35999.05029*T,C=(1.914602-0.004817*T)*sin(M)+0.019993*sin(2*M)+0.000289*sin(3*M),e=0.016708634-0.000042037*T;
    return {lon:nrm(L0+C-0.00569),lat:0,au:1.000001018*(1-e*e)/(1+e*cos(M+C))};}
  const eps=23.4393;
  function equ(lon,lat){const a=Math.atan2(sin(lon)*cos(eps)-Math.tan(lat*R)*sin(eps),cos(lon))/R,d=Math.asin(sin(lat)*cos(eps)+cos(lat)*sin(eps)*sin(lon))/R;return [nrm(a),d];}
  const lst=(t,lonE)=>nrm(280.46061837+360.98564736629*(jd(t)-2451545)+lonE);
  const altOf=(ra,dec,t,la,lo)=>{const H=lst(t,lo)-ra;return Math.asin(sin(la)*sin(dec)+cos(la)*cos(dec)*cos(H))/R;};
  const sep=(a1,d1,a2,d2)=>Math.acos(Math.max(-1,Math.min(1,sin(d1)*sin(d2)+cos(d1)*cos(d2)*cos(a1-a2))))/R;
  const elong=t=>nrm(moon(t).lon-sun(t).lon);
  // the moments of new (0) and full (180) moon between t0 and t1
  function phases(t0,t1){const out=[];let p=elong(t0);for(let t=t0+36e5;t<=t1;t+=36e5){const q=elong(t);for(const tg of [0,180]){const a=nrm(p-tg+180)-180,b=nrm(q-tg+180)-180;
      if(a<0&&b>=0){let lo=t-36e5,hi=t;for(let i=0;i<14;i++){const m=(lo+hi)/2;(nrm(elong(m)-tg+180)-180)<0?lo=m:hi=m;}out.push({t:Math.round((lo+hi)/2),full:tg===180});}}p=q;}return out;}
  function lunarEclipse(tf,la,lo){
    const geo=t=>{const m=moon(t),s=sun(t),pm=Math.asin(6378.14/m.dist)/R,ps=8.794/3600/s.au,ss=0.2666/s.au,sm=Math.asin(1737.4/m.dist)/R;
      const d=sep(m.lon,m.lat,nrm(s.lon+180),0);return {d,u:1.02*(pm+ps-ss),p:1.02*(pm+ps+ss),sm};};
    const g0=geo(tf);if(g0.d>g0.p+g0.sm+0.3)return null;
    let best=null,ps=null,pe=null,ts=null,te=null,us=null,ue=null;
    for(let t=tf-5*36e5;t<=tf+5*36e5;t+=12e4){const g=geo(t);if(!best||g.d<best.d)best={...g,t};
      if(g.d<g.p+g.sm){ps=ps||t;pe=t;}if(g.d<g.u+g.sm){us=us||t;ue=t;}if(g.d<g.u-g.sm){ts=ts||t;te=t;}}
    if(!ps)return null;const kind=ts?"total":us?"partial":"penumbral",mag=(best.u+best.sm-best.d)/(2*best.sm);
    const a=us||ps,b=ue||pe;let vis=0;for(let t=a;t<=b;t+=6e5){const m=moon(t),[ra,de]=equ(m.lon,m.lat);if(altOf(ra,de,t,la,lo)>0)vis++;}
    let up=null;for(let t=a;t<=b;t+=6e5){const m=moon(t),[ra,de]=equ(m.lon,m.lat);if(altOf(ra,de,t,la,lo)>0){up=t;break;}}
    return {kind,t:best.t,start:a,end:b,tstart:ts,tend:te,mag,visible:vis>0,from:up};}
  function solarEclipse(tn,la,lo){const m0=moon(tn);if(Math.abs(m0.lat)>1.6)return null;
    let best=null,first=null,last=null;
    for(let t=tn-4*36e5;t<=tn+4*36e5;t+=12e4){const m=moon(t),s=sun(t);let [ra,de]=equ(m.lon,m.lat);const [sra,sde]=equ(s.lon,0);
      const sp=Math.asin(6378.14/m.dist),H=(lst(t,lo)-ra)*R,rc=Math.cos(la*R),rs=0.99664719*Math.sin(la*R),cd=Math.cos(de*R);
      const dA=Math.atan2(-rc*Math.sin(sp)*Math.sin(H),cd-rc*Math.sin(sp)*Math.cos(H));const de2=Math.atan2((Math.sin(de*R)-rs*Math.sin(sp))*Math.cos(dA),cd-rc*Math.sin(sp)*Math.cos(H))/R;ra=nrm(ra+dA/R);
      const ss=0.2666/s.au,sm=Math.asin(1737.4/m.dist)/R*1.005,d=sep(ra,de2,sra,sde),alt=altOf(sra,sde,t,la,lo);
      if(alt>-0.5&&d<ss+sm){first=first||t;last=t;if(!best||d<best.d)best={d,ss,sm,t,alt};}}
    if(!best)return null;const mag=(best.ss+best.sm-best.d)/(2*best.ss);
    return {kind:best.d<best.sm-best.ss?"total":best.d<best.ss-best.sm?"annular":"partial",t:best.t,start:first,end:last,mag:Math.min(1,mag),alt:best.alt};}
  // name, month, day of the peak night, meteors an hour, tip, radiant (RA, Dec in degrees: where they seem to come from)
  const SHOWERS=[["Quadrantids",0,3,110,"Short, sharp peak: best after midnight, towards the north-east.",[230,49]],["Lyrids",3,22,18,"An old shower with the odd bright fireball; best before dawn.",[271,34]],["Eta Aquariids",4,6,50,"Bits of Halley's comet. Best in the last hours before dawn, low in the east.",[338,-1]],["Perseids",7,12,100,"The summer favourite: up to 100 an hour in a dark place, best after midnight.",[48,58]],["Orionids",9,21,20,"Also from Halley's comet, fast and often with trails; best after midnight.",[95,16]],["Leonids",10,17,15,"Very fast meteors; best in the hours before dawn.",[152,22]],["Geminids",11,14,150,"The strongest shower of the year, already good from about 10 pm.",[112,33]]];
  // everything worth knowing in the coming months, for one place
  function events(la,lo,from,days){from=from||Date.now();days=days||400;const to=from+days*864e5,ev=[],ph=phases(from-2*864e5,to);
    const fulls=ph.filter(p=>p.full),moons=f=>new Date(f.t);
    for(const p of ph){if(p.t<from-864e5)continue;
      if(p.full){const le=lunarEclipse(p.t,la,lo);
        if(le&&le.kind!=="penumbral")ev.push({k:"lunar",t:le.from||le.t,end:le.end,title:le.kind==="total"?"🩸 Blood moon: total eclipse of the moon":"🌘 Partial eclipse of the moon",visible:le.visible,
          text:le.visible?(le.kind==="total"?"The earth's shadow turns the whole moon copper-red. Visible from where you are.":`The earth's shadow takes a bite out of the moon (${Math.round(le.mag*100)}% at most). Visible from where you are.`):"Not visible from where you are: the moon is below the horizon then.",d:le});
        const m=moon(p.t);if(m.dist<361500)ev.push({k:"super",t:p.t,title:"🌕 Supermoon",text:`The full moon is extra close (${Math.round(m.dist).toLocaleString("en-GB")} km): bigger and brighter than usual. Best just after it rises.`,visible:true});
        const dt=moons(p),same=fulls.find(q=>q!==p&&q.t<p.t&&new Date(q.t).getMonth()===dt.getMonth()&&new Date(q.t).getFullYear()===dt.getFullYear());
        if(same)ev.push({k:"blue",t:p.t,title:"🔵 Blue moon",text:"The second full moon this month. It isn't blue: it just doesn't happen often (every 2 to 3 years).",visible:true});
        const eq=new Date(dt.getFullYear(),la>=0?8:2,22).getTime();const near=fulls.filter(q=>Math.abs(q.t-eq)<20*864e5).sort((a,b)=>Math.abs(a.t-eq)-Math.abs(b.t-eq))[0];
        if(near===p)ev.push({k:"harvest",t:p.t,title:"🧡 Harvest moon",text:"The full moon nearest the start of autumn: a big orange moon rising around sunset several evenings in a row.",visible:true});}
      else{const se=solarEclipse(p.t,la,lo);if(se)ev.push({k:"solar",t:se.start,end:se.end,title:se.kind==="total"?"🌑 Total eclipse of the sun":se.kind==="annular"?"💍 Ring eclipse of the sun":"🌗 Partial eclipse of the sun",visible:true,
        text:se.kind==="total"?"The moon covers the whole sun: it gets dark in daytime. Never look without eclipse glasses before totality.":`From where you are the moon covers about ${Math.round(se.mag*100)}% of the sun's width. Never look at the sun without eclipse glasses.`,d:se});}}
    for(let y=new Date(from).getFullYear();y<=new Date(to).getFullYear();y++)for(const [n,mo,da,rate,txt,rd] of SHOWERS){const t=new Date(y,mo,da,22,0).getTime();if(t<from-864e5||t>to)continue;
      const lit=(1-cos(elong(t)))/2;ev.push({k:"meteor",t,radec:rd,name:n,title:`☄️ ${n} meteor shower`,visible:!(n==="Eta Aquariids"&&la>50),text:`Up to ${rate} shooting stars an hour at the peak. ${txt} ${lit>0.6?"The bright moon will wash out the fainter ones this year.":lit<0.3?"Little moonlight this year: a good one.":""}`.trim()});}
    return ev.sort((a,b)=>a.t-b.t);}
  return {events,moon,sun,phases,lunarEclipse,solarEclipse};})();
window.COSMIC=COSMIC;
/* where you are, as well as we know it (GPS now, else the last place, else home) */
function cosWhere(){try{if(typeof me!=="undefined"&&me&&me.lat)return [me.lat,me.lon];}catch(e){}
  try{const h=JSON.parse(localStorage.getItem("pt-lastll")||"null");if(h)return [h[0],h[1]];}catch(e){}
  try{if(typeof NLHOME!=="undefined"&&NLHOME)return [NLHOME.lat,NLHOME.lon];}catch(e){}return null;}
let COS_C=null;
function skyEvents(){const w=cosWhere();if(!w)return null;const k=w.map(x=>x.toFixed(1)).join()+new Date().toDateString();if(COS_C&&COS_C.k===k)return COS_C.ev;
  const ev=COSMIC.events(w[0],w[1],Date.now()-864e5,400);COS_C={k,ev};return ev;}
/* a push notification for every sky event you can see, scheduled ahead (works with the app closed) */
function planSkyNotifs(force){try{if(!window.AndroidNotify||!window.AndroidNotify.schedule)return;if(localStorage.getItem("pt-sky-notif")==="0"){window.AndroidNotify.cancelPrefix("sky:");return;}
  const day=new Date().toDateString();if(!force&&localStorage.getItem("pt-sky-plan")===day)return;localStorage.setItem("pt-sky-plan",day);
  const ev=skyEvents();if(!ev)return;window.AndroidNotify.cancelPrefix("sky:");const now=Date.now();
  const at=(t,h,m)=>{const d=new Date(t);d.setHours(h,m||0,0,0);return d.getTime();};
  for(const e of ev){if(!e.visible)continue;let when;
    if(e.k==="lunar"||e.k==="solar")when=e.t-60*6e4;
    else if(e.k==="meteor")when=at(e.t,21);
    else{const d=new Date(e.t);when=at(d.getHours()<6?e.t-864e5:e.t,18);}   // the evening the full moon comes up
    if(when<now+6e4||when>now+45*864e5)continue;
    const hm=new Date(e.t).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});
    const tx=(e.k==="lunar"||e.k==="solar"?`Starts around ${hm}. `:e.k==="meteor"?"Tonight is the peak. ":"Tonight. ")+e.text;
    try{window.AndroidNotify.schedule("sky:"+e.k+":"+Math.round(e.t/6e4),when,e.title,tx);}catch(x){}}}catch(e){}}
window.skyEvents=skyEvents;window.planSkyNotifs=planSkyNotifs;
