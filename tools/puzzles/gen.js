// runs in the page: window.PZGEN(nGames, seed0) -> list of puzzles
window.PZGEN=function(nGames,seed0,want){
const T=SHARDS._t,D=SHARDS.def;const IDS=T.IDS;
const R0=()=>0.37;
const strip=S=>{const o={};for(const [k,v] of Object.entries(S)){if(typeof v==="function"||["log","ev","fx","fxn","names","sk","vp","flash","R"].includes(k))continue;o[k]=v;}return o;};
const clone=S=>{const o=structuredClone(strip(S));o.R=R0;o.log=[];o.ev=[];o.fx=[];o.fxn=0;o.names=S.names;return o;};
const objOk=(S,P)=>P.ty==="clear"?!S.units.some(u=>u.o===1):S.win===0;
function cands(S){const k=0,out=[];const ids=S.units.map(u=>u.id);
  if(S.bt){if(S.bt.pr!==0)return [[6]];out.push([6]);S.hand[0].forEach((_,i)=>{out.push([1,i]);ids.forEach(t=>out.push([1,i,t]));out.push([1,i,1],[1,i,2]);});}
  else{S.hand[0].forEach((_,i)=>{out.push([1,i]);ids.forEach(t=>out.push([1,i,t]));out.push([1,i,1],[1,i,2]);});
    S.units.filter(u=>u.o===0).forEach(u=>{for(const d of [0,1,2])out.push([2,u.id,d]);});
    out.push([3]);ids.forEach(t=>out.push([3,t]));}
  const seen=new Set(),res=[];for(const a of out){if(!D.check(S,D.turn(S),a))continue;
    // collapse actions with identical outcome (e.g. a target that the effect ignores)
    const S2=clone(S);D.apply(S2,D.turn(S2),a);const h=JSON.stringify(strip(S2));if(seen.has(h))continue;seen.add(h);res.push([a,S2]);}
  return res;}
// opponent passes in battles; returns state where it is player 0 to act (or game over)
function settle(S){let g=0;while(S.win<0&&S.bt&&S.bt.pr===1&&g++<20)D.apply(S,1,[6]);return S;}
function solve(S0,P,cap){let nodes=0,best=null;const seen=new Map();const firstWin=new Set();
  function rec(S,path,first){if(nodes++>cap)return;settle(S);
    if(objOk(S,P)){if(!best||path.length<best.length)best=path.slice();firstWin.add(first);return;}
    if(S.win>=0||path.length>=10)return;
    const h=JSON.stringify(strip(S));const pd=seen.get(h);if(pd!=null&&pd<=path.length&&!(path.length===1))return;seen.set(h,path.length);
    for(const [a,S2] of cands(S)){path.push(a);rec(S2,path,first==null?JSON.stringify(a):first);path.pop();}}
  rec(S0,[],null);return {nodes,best,firstWin:firstWin.size,capped:nodes>cap,wins:best?1:0,leaves:1};}
function rollouts(S0,P,n){let ok=0;for(let i=0;i<n;i++){const S=clone(S0);let g=0;while(g++<30){settle(S);if(objOk(S,P)){ok++;break;}if(S.win>=0)break;const cs=cands(S);if(!cs.length||Math.random()<0.08)break;S2=cs[Math.floor(Math.random()*cs.length)][1];Object.assign(S,S2);}}return ok/n;}
var S2;
function greedy(S0,P){const S=clone(S0);let g=0;while(g++<40){settle(S);if(objOk(S,P))return true;if(S.win>=0)return false;if(S.turn!==0)return false;const a=D.ai(S,0);if(a[0]===4)return objOk(S,P);if(!D.apply(S,0,a))return false;}return objOk(S,P);}
const rnd=(()=>{let s=seed0>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};})();
const out=[];window.PZDBG=[];
for(let g=0;g<nGames&&out.length<want;g++){
  const S=D.init([{name:"You"},{name:"Rival"}],Math.floor(rnd()*1e9),[]);
  const pk=[];for(const k of [0,1]){const a=Math.floor(rnd()*8);let b=Math.floor(rnd()*7);if(b>=a)b++;pk.push([a,b]);}
  let steps=0;const snaps=[];
  while(S.win<0&&steps<3000){const k=D.turn(S);if(k<0)break;
    if(S.phase==="play"&&k===0&&!S.bt&&S.turn===0&&S.turnNo[0]>=3&&S.turnNo[0]!==S._lastSnap){S._lastSnap=S.turnNo[0];snaps.push(clone(S));}
    let a=S.phase==="pick"?[5,pk[k][0],pk[k][1]]:D.ai(S,k);if(!D.apply(S,k,a)){if(!D.apply(S,k,[4]))if(!D.apply(S,k,[6]))break;}steps++;}
  let pg=0;for(const snap of snaps.reverse()){if(out.length>=want||pg>=2)break;if(snap.win>=0)continue;
  // the rival does nothing: no cards in hand
  snap.hand[1]=[];if(snap.hv)snap.hv[1]=[];
  const foes=snap.units.filter(u=>u.o===1),mine=snap.units.filter(u=>u.o===0);
  if(!foes.length||!mine.length)continue;
  const tries=[];const tun=[0,1,2];const ctrlNot0=[1,2].filter(d=>snap.ctrl[d-1]!==0).length;
  if(ctrlNot0>=2)tries.push({ty:"win",need:2});if(ctrlNot0>=1)tries.push({ty:"win",need:1});if(foes.length>=2)tries.push({ty:"clear"});
  let got=false;for(const P0 of tries)for(const bo of tun){if(got)break;const P=Object.assign({},P0);const S1=clone(snap);if(bo){S1.units.forEach(u=>{if(u.o===1)u.m+=bo;});P.bo=bo;}if(P.ty==="win"){S1.pts[0]=10-P.need;S1.pts[1]=Math.min(9,Math.max(S1.pts[1],5+Math.floor(rnd()*3)));}else{S1.pts=[5,6];}
    const r=solve(clone(S1),P,25000);
    if(!r.best)continue;
    const ratio=rollouts(S1,P,150);
    if(r.best.length<2||ratio>0.15||(r.best.length<3&&ratio>0.06))continue;
    if(greedy(S1,P))continue;
    // double check the stored line from a fresh copy
    const S3=clone(S1);for(const a of r.best){settle(S3);if(!D.apply(S3,D.turn(S3),a))break;}settle(S3);if(!objOk(S3,P))continue;
    out.push({P,S:strip(S1),sol:r.best,ratio:+ratio.toFixed(4),len:r.best.length,nodes:r.nodes,fw:r.firstWin});got=true;pg++;}
}}
return out;};
