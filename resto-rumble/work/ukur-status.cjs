// Mengukur status tiap karakter dari kode game yang asli. Jalankan dari folder proyek: node work/ukur-status.cjs
// Tanah datar, lawan 700 piksel di depan, tanpa angin kecuali untuk ukuran angin.
const vm=require('vm'),fs=require('fs'),cp=require('child_process'),MARK=/^\/\/ STATUS .*\nconst STATS=.*\n(?:const DEMO=.*\n)?/m
const sidik=s=>require('crypto').createHash('md5').update(s.replace(MARK,'')).digest('hex').slice(0,10)
if(process.argv[2]===undefined){let g=fs.readFileSync('arena/game.js','utf8'),N=(g.match(/^ \['[^']+','[^']+','#/gm)||[]).length,ids=[...Array(N).keys()],res=[],go=()=>{let i=ids.shift();if(i===undefined){if(res.filter(Boolean).length===N&&!go.done){go.done=1;console.table(res.map(({demo,...r})=>r));let row=res.map(r=>[r.damage,r.area,r.mudah,Math.max(0,Math.round(100-r.geser/2.5)),r.push]);if(!MARK.test(g))throw Error('blok STATUS tidak ada');fs.writeFileSync('arena/game.js',g.replace(MARK,()=>'// STATUS diukur oleh work/ukur-status.cjs, jangan diubah tangan. Sidik: '+sidik(g)+'\nconst STATS='+JSON.stringify(row)+'\nconst DEMO='+JSON.stringify(res.map(r=>r.demo))+'\n'))}return}
 cp.execFile(process.execPath,[__filename,i],(e,o)=>{if(e)throw e;res[i]=JSON.parse(o);go()})};for(let k=0;k<3;k++)go();return}
let src=fs.readFileSync('arena/game.js','utf8'),old='wind=()=>round(rand(G.seed+G.n)*10)-5';if(src.split(old).length!==2)throw Error('fungsi angin berubah')
const out={},x=vm.createContext({console,out})
vm.runInContext('let WIND=0;\n'+fs.readFileSync('arena/maps.js','utf8')+'\n'+src.replace(old,'wind=()=>WIND')+`
make([0,1],1,{map:0,big:0});map.fill(0);map.fill(1,600*W);const id=${+process.argv[2]}
let U=G.units[0],E=G.units[1];Object.assign(U,{x:300,y:600,d:1});Object.assign(E,{x:1000,y:600,d:-1})
const part=(b,at)=>reach({x:at,y:E.y},b)
const dmg=(f,at=E.x)=>Math.min(MAXHIT,f.blasts.reduce((s,b)=>s+round(b.dmg*part(b,at)),0)),shoot=(a,p)=>simulate(Object.assign(U,{id,a,p,arm:0}))
let T={},best=[0],[lo,hi]=ANG[id];for(let a=lo;a<=hi;a+=2)for(let p=20;p<=100;p++){let d=T[a+','+p]=dmg(shoot(a,p));if(d>best[0])best=[d,a,p]}
let [damage,a,p]=best,f=shoot(a,p),area=0,push=0;for(let at=400;at<1500;at++)if(dmg(f,at)>=MINHIT)area++
for(let b of f.blasts)push+=b.push*part(b,E.x)
// Gampang kena: rata-rata damage yang tersisa kalau bidikan meleset sampai 2 derajat dan 3% tenaga, di sekitar bidikan paling aman.
let mudah=0;for(let a=lo+2;a<=hi-2;a+=2)for(let p=23;p<=97;p++){let s=0;for(let i=-2;i<=2;i+=2)for(let j=-3;j<=3;j++)s+=T[(a+i)+','+(p+j)]||0;mudah=Math.max(mudah,s/21/damage)}
// Angin: geseran titik jatuh pada angin 3, sudut 45, tenaga yang jatuh paling dekat 700 piksel.
E.x=99999;let land=(p,w)=>{WIND=w;let b=shoot(45,p).blasts;WIND=0;return b.length?b.reduce((s,q)=>s+q.x,0)/b.length:NaN},q=0,near=1e9;for(let p=20;p<=100;p++){let e=Math.abs(land(p,0)-1000);if(e<near){near=e;q=p}}
let geser=(Math.abs(land(q,3)-land(q,0))+Math.abs(land(q,-3)-land(q,0)))/2
// Contoh tembakan untuk preview di pilih karakter: posisi peluru tiap 3 frame, relatif ke penembak.
let [da,dp]=[[50,72],[62,72],[50,78],[40,40],[45,45],[25,50],[55,78],[65,80],[45,68],[28,56]][id],z=shoot(da,dp).blasts;E.x=(id===8?z[2]:z.at(-1)).x;let g0=shoot(da,dp),ex=E.x
let demo={e:ex-300,f:g0.frames.filter((_,i)=>i%3===0).map(q=>q.flatMap(b=>[round(b[0]-300),round(600-b[1])])),b:g0.blasts.map(b=>[b.t,b.x-300,600-b.y,b.radius])};G.turn=0;G.units.forEach(o=>o.hp=HPMAX);resolve(g0);demo.m=round(E.x-ex)
Object.assign(out,{demo,nama:heroes[id][0],damage,area,mudah:round(mudah*100),push:round(push),geser:round(geser),bidik:a+'/'+p})`,x)
console.log(JSON.stringify(out))
