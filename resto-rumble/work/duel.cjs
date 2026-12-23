// Turnamen bot: node duel.cjs <berkas game> <pembagi> <sisa> <ronde> . Bot mencari tembakan bagus, lalu tangannya meleset sedikit dan salah menaksir angin.
const vm=require('vm'),fs=require('fs'),[,,file,mod,rest,rounds]=process.argv,x=vm.createContext({console})
vm.runInContext('let WK=1;'+fs.readFileSync('arena/maps.js','utf8')+'\n'+fs.readFileSync(file,'utf8').replace('let steps=Math.ceil(Math.max(Math.abs(vx),Math.abs(vy),1))','let steps=Math.ceil(Math.max(Math.abs(vx),Math.abs(vy),1)/3)')+`
{let w=wind;wind=()=>w()*WK}
if('${process.env.CERAH??''}')weather=()=>({})
if('${process.env.CUACA??''}'!==''){let w=weather;weather=()=>({...w(),k:+'${process.env.CUACA??''}'})}
let sd=${+rest}*7919+13;const R=()=>{sd=(sd*1103515245+12345)%2147483648;return sd/2147483648},gauss=()=>Math.sqrt(-2*Math.log(R()+1e-9))*Math.cos(6.283*R())
const N=heroes.length,win=Array(N).fill(0),play=Array(N).fill(0),turns=[],pit=Array(N).fill(0),vs={},dmg=Array(N).fill(0),shots=Array(N).fill(0),self=Array(N).fill(0),hits=Array(N).fill(0)
function val(u,a,p,arm){Object.assign(u,{a,p,arm});let f=simulate(u),s=0;u.arm=0
 for(let o of G.units){let d=0,m=0;for(let b of f.blasts){let k=reach(o,b);d+=round(b.dmg*k);m+=round((b.push<0?-Math.sign(o.x-b.x)*Math.min(-b.push*k,Math.abs(o.x-b.x)):Math.sign(o.x-b.x)*b.push*k))}
 d=Math.min(MAXHIT,d);let q=Math.min(d,o.hp)+(d>=o.hp?HPMAX*.3:0);if(m){let to=floorAt(clamp(o.x+m,0,W-1),o.y-24);if(to>H)q+=HPMAX*.4}s+=o===u?-q*1.3:q}
 return s}
let game=0;for(let i=0;i<N;i++)for(let j=0;j<i;j++)for(let r=0;r<${+rounds};r++){if('${process.env.ONLY??''}'!==''&&![i,j].includes(+'${process.env.ONLY??''}'))continue;if(game++%${+mod}!==${+rest})continue
 let ids=r%2?[i,j]:[j,i];make(ids,game*17+r,{map:(game+r)%5,big:0,items:[[],[]]});let n=0
 while(!over()&&n++<60){let u=active(),foe=G.units.find(o=>o!==u);u.d=foe.x>u.x?1:-1;let arm=u.ss>=100?1:0,[lo,hi]=ANG[u.id],best=[-99,45,60],K=clamp(1+gauss()*.35,.3,1.7);WK=K
 for(let k=0;k<44;k++){let a=k<28?lo+R()*(hi-lo):clamp(best[1]+gauss()*3,lo,hi),p=k<28?25+R()*75:clamp(best[2]+gauss()*4,12,100);a=round(a);p=round(p);let v=val(u,a,p,arm);if(v>best[0])best=[v,a,p]}
 WK=1;if(best[0]<=0&&u.move){walk(u,u.d,12+floor(R()*50));if(!u.hp){next();continue}}
 Object.assign(u,{a:clamp(round(best[1]+gauss()*1.6),lo,hi),p:clamp(round(best[2]+gauss()*2.2),12,100),arm});let b4=foe.hp,f=simulate(u);resolve(f);{let me=u.id,D=f.damage[G.units.indexOf(foe)];shots[me]++;dmg[me]+=Math.min(D,b4);self[me]+=f.damage[G.units.indexOf(u)];if(D>=8)hits[me]++}if(!foe.hp&&f.damage[G.units.indexOf(foe)]<b4)pit[u.id]++}
 let w=alive()[0];play[i]++;play[j]++;if(w&&alive().length===1){win[w.id]++;let k=[i,j].join();(vs[k]??=[0,0])[w.id===i?0:1]++}else{win[i]+=.5;win[j]+=.5}turns.push(n)}
console.log(JSON.stringify({win,play,pit,dmg,shots,self,hits,turns:turns.reduce((a,b)=>a+b,0),n:turns.length,vs}))`.replace(/floor\(R/g,'Math.floor(R'),x)
