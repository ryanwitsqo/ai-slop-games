// Mencari bidikan contoh untuk layar WATCH (SHOT, PERFECT, ULTIMATE) di map asli, tanpa angin dan cuaca.
// Jalankan dari folder proyek setiap mekanik senjata berubah: node work/ukur-preview.cjs
const vm=require('vm'),fs=require('fs'),cp=require('child_process')
if(process.argv[2]===undefined){let g=fs.readFileSync('arena/game.js','utf8'),N=(g.match(/^ \['[^']+','[^']+','#/gm)||[]).length,ids=[...Array(N).keys()],res=[],n=0,go=()=>{let i=ids.shift();if(i===undefined)return
 cp.execFile(process.execPath,[__filename,i],(e,o,r)=>{if(e)throw Error(r);res[i]=JSON.parse(o);console.log(i,o.trim());if(++n===N){let f='arena/preview.js',s=fs.readFileSync(f,'utf8'),M=/^const CONTOH=.*$/m;if(!M.test(s))throw Error('CONTOH tidak ada');fs.writeFileSync(f,s.replace(M,()=>'const CONTOH='+JSON.stringify(res)))}else go()})};for(let k=0;k<6;k++)go();return}
const x=vm.createContext({console,out:{}}),id=+process.argv[2]
vm.runInContext(fs.readFileSync('arena/maps.js','utf8')+'\n'+fs.readFileSync('arena/game.js','utf8')+`
wind=()=>0;weather=()=>({})
{const id=${id},best=[null,null,null],[lo,hi]=ANG[id],foe=id?0:1
 for(let m of [0,1,2,3,4].map(v=>(v+id)%5)){if(best.every(Boolean)&&best[1][5]>=pas(id))break;for(let gap of [420,560,700,860]){make([id,foe],12,{map:m,big:0});let u=G.units[0],o=G.units[1];Object.assign(u,{x:460,d:1});Object.assign(o,{x:460+gap,d:-1});u.y=floorAt(u.x,400);o.y=floorAt(o.x,400)
  if(u.y>=H||o.y>=H)continue
  for(let arm=0;arm<2;arm++){let list=[];for(let a=lo+(lo%2);a<=hi;a+=arm?6:4)for(let p=30;p<=100;p+=arm?4:2){Object.assign(u,{a,p,arm});let f=simulate(u),d=0;for(let b of f.blasts)d+=b.dmg*reach(o,b);if(d>20||arm)list.push([d,a,p])}
   list.sort((p,q)=>q[0]-p[0]);let pick=arm?(list[0]?.[0]>20?list.slice(0,30):list.filter((_,i)=>i%5===0)):[...list.slice(0,24),...list.filter((_,i)=>i%5===0).slice(0,70)]
   let keep=JSON.stringify(G);for(let [,a,p] of pick){G=JSON.parse(keep);terrain();let s=G.units[0];Object.assign(s,{a,p,arm});let f=simulate(s);resolve(f);let hit=f.damage[1],self=f.damage[0],ok=G.units.every(v=>v.hp>0&&v.y<H)&&self<=(arm?60:0)
    if(!ok)continue;let row=[m,460,460+gap,a,p,hit]
    if(arm){if(!best[2]||hit>best[2][5])best[2]=row}else{if(!best[1]||hit>best[1][5])best[1]=row;if(hit<pas(id)){let far=Math.abs(hit-pas(id)*.55);if(!best[0]||far<Math.abs(best[0][5]-pas(id)*.55))best[0]=row}}}
   G=JSON.parse(keep);terrain()}}}
 console.log(JSON.stringify(best))}`,x)
