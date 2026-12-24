// Mengukur seberapa adil posisi muncul: tembakan PERTAMA tiap karakter ke lawan, tanpa jalan dan tanpa menghancurkan tanah.
// node work/ukur-map.cjs [berkas game] [seed per map]. macet = tidak ada satu bidikan pun yang memberi 50+ damage ke lawan mana pun.
const vm=require('vm'),fs=require('fs'),cp=require('child_process'),F=process.argv[2]||'arena/game.js',S=+(process.argv[3]||10)
if(process.argv[4]===undefined){let L=[],n=0;for(let k=0;k<6;k++)cp.execFile(process.execPath,[__filename,F,S,k],{maxBuffer:1e8},(e,o,r)=>{if(e)throw Error(r);L.push(...JSON.parse(o));if(++n===6){
 let nama='Oyen Bebek Kapi Bubu Mochi Volt Pandan Lulu Olin Uru Drakula Jenderal'.split(' '),peta=['bara','aurora','port','neon','cake'],baris=(t,q)=>{let v=q.map(r=>r.kena).sort((a,b)=>a-b);console.log(t.padEnd(16),'macet',(q.filter(r=>!r.kena).length/q.length*100).toFixed(0).padStart(3)+'%','| sempit',(q.filter(r=>r.kena&&r.kena<.015).length/q.length*100).toFixed(0).padStart(3)+'%','| peluang kena tengah',(v[v.length>>1]*100).toFixed(1)+'%','| n',q.length)}
 baris('SEMUA',L);for(let m=0;m<5;m++)baris(peta[m],L.filter(r=>r.m===m));for(let n of [2,4])baris(n+' pemain',L.filter(r=>r.n===n));nama.forEach((t,i)=>baris(t,L.filter(r=>r.id===i)))
 let per={};for(let r of L){let k=[r.m,r.s,r.n].join();(per[k]??=[]).push(r)}let buruk=Object.entries(per).map(([k,q])=>[k,q.filter(r=>!r.kena).length,q.length,JSON.stringify(q[0].pos)]).sort((a,b)=>b[1]-a[1]);console.log('spawn dengan 2+ karakter macet:',buruk.filter(b=>b[1]>1).length,'dari',buruk.length);for(let b of buruk.slice(0,8))console.log(' map,seed,n',b.join(' '))}});return}
const x=vm.createContext({console})
vm.runInContext(fs.readFileSync(F.replace(/game\.js$/,'maps.js'),'utf8')+'\n'+fs.readFileSync(F,'utf8')+`
wind=()=>0;weather=()=>({})
{let out=[],job=0;for(let m=0;m<5;m++)for(let s=0;s<${S};s++)for(let n of [2,4]){if(job++%6!==${+process.argv[4]})continue
 let seed=s*37+m*5+3;make(n===2?[0,1]:[0,1,2,3],seed,{map:m,big:0});let u=G.units[0],foes=G.units.slice(1),pos=G.units.map(v=>[v.x,v.y])
 for(let id=(s+(n>>2))%2;id<12;id+=2){u.id=id;let [lo,hi]=ANG[id],hit=0,all=0,arah=[1,-1].filter(d=>foes.some(o=>(o.x-u.x)*d>0));for(let d0 of arah)for(let a=lo;a<=hi;a+=6)for(let p=30;p<=100;p+=7){all++;Object.assign(u,{d:d0,a,p,arm:0});let f=simulate(u),d=0;for(let o of foes){let v=0;for(let b of f.blasts)v+=b.dmg*reach(o,b);d=Math.max(d,v)}if(d>=50)hit++}out.push({m,s,n,id,kena:hit/all,pos})}}
 console.log(JSON.stringify(out))}`,x)
