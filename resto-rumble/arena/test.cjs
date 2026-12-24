const vm=require('vm'),fs=require('fs'),path=require('path'),assert=require('assert')
const source=['maps','game','view','net'].map(x=>fs.readFileSync(path.join(__dirname,x+'.js'),'utf8')).join('\n')+'\n'+fs.readFileSync(path.join(__dirname,'preview.js'),'utf8').match(/^const CONTOH=.*$/m)[0]
function client(store){
 let ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})})
 class El {constructor(){this.classList={};this.options=[];this.style={};this.hidden=false;this.value='';this.open=false}getContext(){return ctx}decode(){return new Promise(()=>{})}cloneNode(){return new El()}showModal(){this.open=true}close(){this.open=false}add(v){this.options.push(v)}append(){}replaceChildren(){}}
 let els={},sandbox=vm.createContext({WebSocket:class{close(){}},sessionStorage:{getItem:()=>store||null,setItem(){},removeItem(){store=null}},performance,TextEncoder,crypto:require('crypto').webcrypto,setInterval(){return 1},clearInterval(){},setTimeout(){},clearTimeout(){},document:{getElementById:id=>els[id]??=new El(),createElement:()=>new El(),addEventListener(){}},Image:El,Option:El,requestAnimationFrame(){},console})
 let run=code=>vm.runInContext(code,sandbox);run(source);if(store)return run;run('draw(100);$("local").onclick();$("play").onclick()');return run
}
// Tanpa argumen: semua bagian dijalankan bersamaan, maksimal 4 proses.
const part=process.argv[2]
if(!part){let jobs=['map0,0','map0,1','aturan','map1,0','map1,1','map2,0','map2,1','map3,0','map3,1','map4,0','map4,1','net0,0','net.25,0','net0,1','net.25,1'],bad=0,go=()=>{let j=jobs.shift();if(!j)return
 require('child_process').execFile(process.execPath,[__filename,j],(e,out,err)=>{process.stdout.write(out);if(e){bad=1;console.log('GAGAL '+j+'\n'+err)}process.exitCode=bad;go()})};for(let i=0;i<4;i++)go();return}
if(part.startsWith('map'))maps(+part[3],part[5]?[+part[5]]:[0,1]);else if(part==='aturan')rules();else online(...part.slice(3).split(',').map(Number))
function maps(map,sizes){const a=client()
// Semua karakter, mode senjata, dan map.
let modes=0
for(let big of sizes)for(let i=0;i<a('heroes.length');i++)for(let m=0;m<3;m++){modes++
 a(`make([${i},${(i+1)%10},${(i+2)%10}],${map*31+m},{map:${map},big:${big}});Object.assign(active(),{a:${[30,45,60][m]},p:66});act([0,0,"fire",${[30,45,60][m]},66]);draw(film.start+50);draw(film.start+900);if(film)draw(film.start+99000)`)
 assert(a('!film&&G.n===1&&G.q===0&&G.units.every(u=>int(u.x,-99,W+99)&&u.hp>=0)'),[map,big,i,m].join())
}
console.log('Lolos map '+map+' ukuran '+sizes+':',modes,'tembakan')}
function rules(){
const a=client(),flat='make([0,1],1);map.fill(0);map.fill(1,350*W,400*W);G.units.forEach((u,i)=>Object.assign(u,{x:i?700:200,y:350,d:i?-1:1}));'
a(flat+'cut(200,350,130);G.units[0].x=200;G.units[0].y=219;walk(active(),1,1)');assert(a('over() && G.units[0].hp===0'))
a('make([0,1,2,3]);G.units[1].hp=0;next()');assert.equal(a('G.turn'),2)
// Sifat senjata: Mochi melompat tiga kali, Kapi menyedot, Oyen menerkam, Pandan menyelam, Bebek pecah di puncak, Volt tegak, Pandan menembus, Lulu melayang, Olin menjatuhkan lima bon.
a(flat+'var shoot=(id,a,p)=>simulate(Object.assign(active(),{id,a,p}));G.units[1].x=1590;var s=shoot(4,45,45)');assert(a('s.frames.flat().filter(b=>b[4]).length===3&&s.blasts.length===1&&s.blasts[0].dmg>200'))
a('s=shoot(2,45,45);G.units[1].x=Math.round(s.blasts[0].x)+45;var ux=G.units[1].x;resolve(shoot(2,45,45))');assert(a('s.blasts.length===2&&s.blasts[0].push<0&&s.blasts[1].pin&&s.blasts[1].t>s.blasts[0].t&&s.frames.length>s.blasts[1].t&&G.units[1].x<ux'));a(flat)
a('s=shoot(0,50,60);var dv=s.frames.flat().filter(b=>b[5])');assert(a('dv.length>5&&Math.abs((dv.at(-1)[1]-dv[0][1])/(dv.at(-1)[0]-dv[0][0])-.7)<.05'))
a('s=shoot(1,50,60);var i=s.frames.findIndex(f=>f.length===3)');assert(a('i>10&&s.blasts.length===3&&s.frames[i][0][1]<=Math.min(...s.frames.slice(0,i-3).map(f=>f[0][1]))+2'))
a('s=shoot(5,20,50)');assert(a('Math.abs(s.blasts[0].x-s.frames[108][0][0])<3'));assert(a('shoot(5,20,70).blasts[0].x>s.blasts[0].x+150'))
a(flat+'map.fill(1,350*W,600*W);s=shoot(6,60,80)');assert(a('var un=s.frames.flat().filter(b=>b[6]);s.blasts.length===1&&s.blasts[0].y<356&&un.length>8&&Math.max(...un.map(b=>b[1]))>375&&s.blasts[0].x>un[0][0]+30'))
a(flat+'s=shoot(7,70,60)');assert(a('s.frames.length>120&&s.blasts.length===1'))
a('s=shoot(8,60,75)');assert.equal(a('s.blasts.length'),6);assert(a('s.blasts.filter(b=>b.push===6).length===5'))
assert(a('!$("skill").onchange&&G.units.every(u=>!("m" in u))'))
// Mekanik karakter berikutnya: bumerang balik arah.
a('s=shoot(9,30,60)');assert(a('var xs=s.frames.map(f=>f[0]?.[0]).filter(Number.isFinite);Math.max(...xs)-xs.at(-1)>40'))
// Main berdua atau bertiga: tidak muncul terlalu dekat.
for(let m=0;m<5;m++)for(let big of [0,1])for(let s=0;s<400;s++)assert(a(`(()=>{let q=spots({map:${m},big:${big},seed:${s},mode:'ffa'},2);return Math.abs(q[0][0]-q[1][0])>=(${big}?850:600)})()`),[m,big,s].join())
for(let n=3;n<=6;n++)assert(a(`(()=>{for(let m=0;m<5;m++)for(let s=0;s<400;s++){let q=spots({map:m,big:${n>4||n%2?1:0},seed:s,mode:'ffa'},n=${n}).map(v=>v[0]);for(let i=0;i<n;i++)for(let j=0;j<i;j++)if(Math.abs(q[i]-q[j])<(n>4?110:180))return false}return true})()`.replace('n='+n,n).replace('(n>4','('+n+'>4').replace(/i<n/,'i<'+n)),'dempet '+n)
// Ledakan: simulate tidak mengubah peta, serpihan kecil dan peti tanpa dudukan runtuh, kawah ikut damage, dan cabai berikutnya jatuh ke kawah yang sudah ada.
a(flat+'for(let y=300;y<310;y++)map.fill(1,y*W+800,y*W+830);for(let y=325;y<350;y++)map.fill(2,y*W+900,y*W+926);cut(815,335,34);cut(913,375,40)');assert(a('!solid(815,302)&&!solid(913,328)&&solid(200,360)'))
a(flat+'map.fill(1,350*W,600*W);G.units[1].x=1590;var was=map.slice();s=shoot(1,70,60)');assert(a('map.every((v,i)=>v===was[i])&&s.blasts.length===3&&s.blasts.every((b,i,l)=>b.radius===blastSize(1,b.dmg)&&(!i||b.t===l[0].t||Math.abs(b.x-l[0].x)>l[0].radius||b.y>l[0].y))'));assert(a('blastSize(0,300)>blastSize(0,100)+10'))
// Spawn: tidak tertutup atap, mulai 4 pemain selalu ada yang di atas dan di bawah, 5-6 pemain renggang di map besar.
for(let n=2;n<=6;n++)for(let big of n>4?[1]:[0,1]){let r=a(`(()=>{let near=0,all=0;for(let m=0;m<5;m++)for(let s=0;s<120;s++){let g={map:m,big:${big},seed:s*31+m,mode:'ffa'},L=plan(g).list,q=spots(g,${n}).map(([x,y])=>{let p=y<0?L[0]:L.find(p=>!p.main&&p.y-30===y&&x>=p.l&&x<=p.r);if(!p)return 0;return [x,p.y-lift(g,p,x),p.main,p]});if(q.some(v=>!v))return 'melayang '+m+' '+s;if(q.some(([x,y,,p])=>L.some(o=>!o.main&&o!==p&&x>o.l&&x<o.r&&y-o.y>10&&y-o.y<185)))return 'atap '+m+' '+s;if(${n}>3&&new Set(q.map(v=>!!v[2])).size<2)return 'satu lantai '+m+' '+s;let d=1e9;q.forEach((v,i)=>q.forEach((o,j)=>{if(j<i)d=Math.min(d,Math.hypot(v[0]-o[0],v[1]-o[1]))}));all++;near+=d<250}return near/all})()`);assert(typeof r==='number'&&r<.03,[n,big,r].join())}
// Pilar batu: tempat muncul selalu di atasnya, tidak bisa dihancurkan, dan di antara pilar tetap bisa jatuh. Bertiga: tidak ada yang di tengah, dan kursinya bergilir.
for(let m=0;m<5;m++)for(let big of [0,1]){a(`make([0,1,2],${m*9+4},{map:${m},big:${big}});var spot=G.units[0].x;for(let y=200;y<H+60;y+=30)G.holes.push([spot,y,70]);terrain()`);assert(a('floorAt(spot,0)<H'),'pilar '+m);a('var thin=0;for(let x=60;x<W-60;x+=10)if(!deep(G,x-40)&&!deep(G,x+40)&&!deep(G,x))thin=x;if(thin)for(let y=100;y<H+60;y+=20)G.holes.push([thin,y,40]);terrain()');assert(a('thin>0&&floorAt(thin,0)>H'),'tipis '+m)}
for(let n of [3,5])assert(a(`(()=>{let seat=Array(${n}).fill(0);for(let s=0;s<300;s++){let g={map:s%5,big:${n>4?1:0},seed:s,mode:'ffa'},q=spots(g,${n}).map(v=>v[0]),w=SIZES[g.big].w;if(q.some(x=>Math.abs(x-w/2)<w*.06||deep(g,x)<30))return false;seat[q.indexOf(q.slice().sort((a,b)=>a-b)[${n>>1}])]++}return Math.min(...seat)>300/${n}*.6})()`),'giliran tengah '+n)
// Ultimate: cara kerjanya beda dari tembakan normal. Arahkan ke lawan dulu, lalu cek kejadiannya.
const ult=(id,x=700)=>a(flat+`map.fill(1,350*W,600*W);G.units[1].x=${x};var B=[-1];for(let q=ANG[${id}][0];q<=ANG[${id}][1];q+=4)for(let p=20;p<=100;p+=4){Object.assign(active(),{id:${id},a:q,p,arm:1});let d=0;for(let b of simulate(active()).blasts)d+=b.dmg*reach(G.units[1],b);if(d>B[0])B=[d,q,p]}Object.assign(active(),{a:B[1],p:B[2],arm:1});var f=simulate(active()),before=copy(G),earth=map.slice();resolve(f);B[0]`)
for(let id=0;id<a('heroes.length');id++){assert(ult(id)>=250,'ult '+id);assert(a('f.damage[1]>=225&&f.blasts.every((b,i)=>!i||b.t>=f.blasts[i-1].t)&&f.frames.length>f.blasts.at(-1).t&&f.frames.length<900'),'ult '+id)
 // Dihitung ulang dari keadaan yang sama harus persis sama, dan keadaan akhirnya lolos pemeriksaan online.
 assert(a('(()=>{let end=JSON.stringify(G);let keep=G,now2=map.slice();map.set(earth);G=JSON.parse(JSON.stringify(before));G.units[G.turn].arm=1;let same=JSON.stringify(simulate(active()).blasts.map(b=>[b.t,b.x,b.y,b.dmg]))===JSON.stringify(f.blasts.map(b=>[b.t,b.x,b.y,b.dmg]));G=keep;map.set(now2);return same&&end===JSON.stringify(G)&&okState(JSON.parse(end),["a","b"])})()'),'sama '+id)}
ult(0);assert.equal(a('f.blasts.filter(b=>b.dmg).length'),3);ult(5);assert.equal(a('f.fx.filter(e=>e.k==="bolt").length'),5)
ult(2);assert(a('f.moves.length&&f.moves.every(m=>m.i<2)'));ult(7);assert(a('f.moves[0].i===1&&f.moves[0].lift>40'))
ult(3);assert(a('f.blasts.some(b=>b.who===1)&&f.fx.some(e=>e.k==="wave")'));ult(9);assert.equal(a('f.blasts.filter(b=>b.who===1).length'),3)
ult(6);assert(a('f.blasts.filter(b=>b.quiet&&!b.dmg).length>=3'));ult(8);assert(a('f.blasts.filter(b=>b.who===1).length===8'))
// Drakula menyembuhkan diri dari HP lawan yang hilang, tidak lewat batas. Pak Jenderal menggeser lawan tiga kali, dan nampannya meluncur di tanah.
ult(10);assert(a('f.fx.some(e=>e.k==="rain")&&f.blasts.filter(b=>b.who===1).length===8'));a(flat+'G.units[0].id=10;G.units[0].hp=500;var f={id:10,d:1,blasts:[{x:700,y:328,radius:40,dmg:200,push:0,mul:1}]};resolve(f)');assert(a('f.heal===50&&G.units[0].hp===550&&G.st[0][SELF]===0'))
ult(11);assert(a('f.moves.filter(m=>m.i===1).length===3&&f.moves.at(-1).x1>f.moves[0].x0+40&&f.fx.some(e=>e.k==="rocket")'))
a(flat+'map.fill(1,350*W,600*W);Object.assign(G.units[0],{id:11,a:30,p:45});G.units[1].x=1500;var f=simulate(G.units[0])');assert(a('f.frames.filter(q=>q[0]&&Math.abs(q[0][1]-339)<2).length>40&&f.blasts.length===1'),'nampan meluncur')
// Bensin habis: panah tidak menjalankan mobil, tapi tetap membalik arah.
a(flat+'Object.assign(active(),{d:1,move:0});var x0=active().x;act([0,0,"left",45,60])');assert(a('active().d===-1&&active().x===x0&&active().move===0&&G.n===0'))
// Dinding es: tanah baru yang ikut tersimpan, muncul lagi saat map dibangun ulang, dan bisa dihancurkan. Tidak tumbuh di badan pemain.
a(`make([4,1],7);G.holes.push([800,400,60,4]);terrain();var ice=map.filter(v=>v===4).length,one=map.slice();built="";terrain()`);assert(a('ice>300&&map.every((v,i)=>v===one[i])'))
a('G.holes.push([800,380,60]);terrain()');assert(a('map.filter(v=>v===4).length<ice/2'));assert(a('okState(copy(G),["a","b"])&&!okState({...copy(G),holes:[[1,1,9,5]]},["a","b"])'))
ult(4);assert(a('G.holes.some(h=>h[3]===4)&&G.holes.filter(h=>h[3]).every(h=>before.units.every(u=>Math.abs(u.x-h[0])>34))'))
assert(a('STAR.length===heroes.length&&PERFECT.length===heroes.length&&SS.length===heroes.length&&STAR.every(v=>v>0&&v<4)'))
// SS dan item.
for(let id=0;id<a('heroes.length');id++){a(flat+`Object.assign(active(),{id:${id},a:45,p:60,ss:100});act([0,0,"ss",45,60]);`);assert(a('active().arm===1'));a('act([0,1,"fire",45,60])');assert(a('film.start>now()+900&&film.ss&&film.end.units[0].ss<=78&&film.blasts.every(b=>b.radius<=99)'),'ss '+id);a('for(let k=0;k<13;k++)cutin(film.id,1,k/12);draw(film.start-600);draw(film.start+400);settle()')}
a(flat);assert(!a('valid([0,0,"ss",45,60])'));assert(!a('valid([0,0,"i3",45,60])'));assert(!a('valid([0,0,"i1",45,60])'))
a('G.units[0].hp=250;act([0,0,"i3",45,60])');assert(a('active().hp===450&&active().it.join()==="0"&&!canUse(active(),"i0")'))
a(flat+'act([0,0,"i0",45,60]);act([0,1,"fire",45,60])');assert(a('film.blasts.length===2&&film.blasts[1].t>film.blasts[0].t'));a('settle()')
a(flat+'active().it=[1,2];act([0,0,"i1",45,60]);act([0,1,"fire",45,50])');assert(a('film.tele&&film.spot&&!film.blasts.length&&film.end.units[0].x!==200&&film.end.units[0].y===350&&film.end.holes.length===0'));a('draw(film.start+9000)');a('if(film)settle()')
let bang=sh=>a(flat+`G.units[1].sh=${sh};var f={d:1,blasts:[{x:700,y:328,radius:40,dmg:200,push:0,mul:1}]};resolve(f);f.damage[1]`);assert.equal(bang(0),200);assert.equal(a('G.units[0].ss'),24);assert.equal(a('G.units[1].ss'),36);assert.equal(bang(1),100)
a(flat+'G.units[1].x=208;var f={d:1,blasts:Array(9).fill({x:208,y:328,radius:40,dmg:200,push:0,mul:1})};resolve(f)');assert(a('f.damage[1]===450&&G.units[1].hp===550'))
a(flat+'active().sh=1;next();var s1=G.units[0].sh;next()');assert(a('s1===1&&G.units[0].sh===0'))
assert.equal(a('clean("<img src=x onerror=1>&\\"Budi")'),'img srcx one');assert.equal(a('clean({})').includes('['),false)
// Kursi kosong: hanya kembali kalau pemilik lama memang hilang. Nama sama juga dikenali.
{let r=client(),set=seen=>r(`playing=true;make([0,1],5);film=null;room={code:'TEST22',id:'h',host:true,m:[['h',0,0,0,'Ani',[0,3]],['b',1,0,1,'Budi',[0,3]]],P:['h','b'],cfg:{mode:'ffa',map:0,big:0},g:1,off:[],net:{},seen:{b:${seen}},dup:new Set,inbox:[],log:[],go:0,hold:0,cur:{},ban:new Set};globalThis.out=[];tx=m=>out.push(m)`),hi=x=>r(`incoming(room,{k:'hi',f:'z',i:'1',g:0,items:[0,3],...${JSON.stringify(x)}});room.P.join()`)
 set(1e15);assert.equal(hi({was:'b',name:'Budi'}),'h,b');assert.equal(hi({was:'b',gone:1}),'h,z');assert.equal(r('room.m.map(x=>x[0]).join()+room.m[1][4]'),'h,zBudi');assert(r('out.some(m=>m.k==="state")'))
 set(-1e9);assert.equal(hi({name:'Citra'}),'h,b');set(-1e9);assert.equal(hi({name:'Budi'}),'h,z');set(-1e9);assert.equal(hi({was:'b'}),'h,z');set(-1e9);assert.equal(hi({was:'h',gone:1}),'h,b')}
// Kemiringan mengubah sudut tembak, peluru berat jatuh lebih dekat.
a(flat+'for(let x=150;x<260;x++)for(let y=350-Math.round((x-150)*.5);y<350;y++)map[y*W+x]=1;active().y=floorAt(200,200)');assert.equal(a('slope(active())'),27);a('active().d=-1');assert.equal(a('slope(active())'),-27);assert.equal(a('aim(active())'),18)
let reach=id=>a(flat+`Object.assign(active(),{id:${id},a:45,p:60});simulate(active()).blasts[0].x`);assert(reach(0)>reach(1)&&reach(1)>reach(6))
// Spawn: tembakan pertama hampir selalu punya jalur (3+ lengkung bebas ke seorang lawan), dan platform berubah tiap ronde tanpa keluar gambar.
for(let n of [2,3,4,6]){let r=a(`(()=>{let c=0;for(let m=0;m<5;m++)for(let s=0;s<60;s++){let g={map:m,big:${n===2||n===4?0:1},seed:s*37+m,mode:'ffa'},{list,m:M}=plan(g),A=spots(g,${n}).map(([x,y])=>{let p=y<0?list[0]:list.find(p=>!p.main&&p.y-30===y&&x>=p.l&&x<=p.r);return [x,p.y-lift(g,p,x)]});if(A.some(a=>Math.max(...A.map(b=>a===b?0:jalur(g,list,M,a,b)))<3))c++}return c})()`);assert(r<=6,'jalur tembak '+[n,r])}
assert(a(`(()=>{for(let m of MAPS){let S=new Set;for(let s=0;s<80;s++){let L=layout(m,s),k=L.slice(1).map(q=>[q.dx,q.dy]).join('|');S.add(k);for(let q of L)if(q.t.length!==q.b.length||q.l<0||q.l+q.t.length>800)return false}if(S.size<50)return false}return true})()`),'platform bervariasi')
// Bensin, rintangan, dan bertemu di daratan yang sama.
a(flat+'move(1)');assert.equal(a('active().x'),212);assert.equal(a('active().move'),58)
a('for(let i=0;i<9;i++)move(1)');assert.equal(a('active().x'),270);assert.equal(a('active().move'),0)
a(flat+'for(let y=325;y<350;y++)map.fill(2,y*W+240,y*W+260);move(1);move(1);move(1)');assert(a('active().x<240'))
a('cut(250,338,30);for(let u of G.units)u.y=floorAt(u.x,u.y-4);active().move=70;for(let i=0;i<6;i++)move(1)');assert(a('active().x>240'))
// Tim: giliran gantian antar tim walau jumlahnya beda, teman kena setengah.
a('make([0,1,2,3,4,5],3,{mode:"team",teams:[0,1,0,1,0,1]});G.units[0].hp=0;G.units[2].hp=0;G.turn=4;var o=[];for(let i=0;i<8;i++){o.push(active().tm+":"+G.turn);next()}')
assert.equal(a('o.join()'),'0:4,1:1,0:4,1:3,0:4,1:5,0:4,1:1');assert(a('!over()&&G.big===0&&turnMs()===20000'));a('G.units[4].hp=0');assert(a('over()'))
a('make([0,1,2,3],3,{mode:"team",teams:[0,1,0,1]});map.fill(0);map.fill(1,350*W,400*W);G.units.forEach((u,i)=>Object.assign(u,{x:[100,500,460,800][i],y:350}));var f={d:1,blasts:[{x:480,y:328,radius:40,dmg:200,push:0,mul:1}]};resolve(f)');assert(a('f.damage[1]===200&&f.damage[2]===100'))
// Skill shot dan kontrol.
assert(a('power(60)<1&&power(700)>power(400)&&power(960)<=1.15'))
// Damage besar datang dari mekanik: lompatan, lama melayang, panjang terkaman dan galian. Nyerempet pun minimal 10.
assert(a('hitOf(4,{hops:3,ux:.95})[1]>=2*hitOf(4,{ux:.95})[1]&&hitOf(7,{age:200})[1]>2*hitOf(7,{age:60})[1]&&hitOf(0,{run:400})[1]>1.6*hitOf(0,{})[1]&&hitOf(7,{age:200})[1]>hitOf(0,{run:400})[1]&&hitOf(6,{sub:9,dig:140})[1]>hitOf(4,{hops:3,ux:.95})[1]&&hitOf(6,{sub:9,dig:140})[1]>2*hitOf(6,{sub:9,dig:20})[1]'))
a(flat+'var f={d:1,blasts:[{x:775,y:328,radius:40,dmg:200,push:0,mul:1}]};resolve(f)');assert.equal(a('f.damage[1]'),50)
// Nampan jadi tiga setelah berbelok, dan Bubu memberi damage tambahan kalau lawan menabrak peti.
a(flat+'G.units[1].x=1590;s=shoot(9,30,60)');assert(a('Math.max(...s.frames.map(f=>f.length))===3'))
a(flat+'for(let x=745;x<771;x++)for(let y=325;y<350;y++)map[y*W+x]=2;var f={id:3,d:1,blasts:[{x:690,y:328,radius:50,dmg:200,push:82,mul:1}]};resolve(f)');assert(a('f.slam[1]>10&&f.damage[1]>250&&G.units[1].x<745'))
a('$("result").close();due=now()+30000;'+flat+'onkeydown({key:"ArrowUp",target:{},preventDefault(){}});onkeyup({key:"ArrowUp"})');assert(a('active().a===46&&active().x===200&&active().move===70'))
// Jalan: undakan kecil dan bibir kawah bisa dinaiki, tembok tinggi tidak. Di kawah curam mobil ikut miring, bukan datar.
for(let [up,ok] of [[8,1],[13,1],[24,0]]){a(flat+`map.fill(0);for(let y=350;y<400;y++)map.fill(1,y*W,y*W+W);for(let y=350-${up};y<350;y++)map.fill(1,y*W+210,y*W+W);active().move=FUEL;walk(active(),1,30)`);assert.equal(a('active().x>212'),!!ok,'undakan '+up)}
a(flat+'map.fill(1,350*W,600*W);cut(200,350,50);var u=active();u.x=200;u.y=floorAt(200,300);u.move=FUEL;walk(u,1,90)');assert(a('u.x>=250&&u.y<=350'),'keluar kawah')
a('u.x=238;u.y=floorAt(238,300);u.d=1');assert(a('slope(u)>=35'),'miring kawah');a('u.d=-1');assert(a('slope(u)<=-35'));a('u.x=200;u.y=floorAt(200,300)');assert(a('Math.abs(slope(u))<4'))
a(flat);
a('for(let i=0;i<99;i++)tilt(1)');assert.equal(a('active().a'),80)
a('onkeydown({key:"ArrowRight",target:{},preventDefault(){}});onkeyup({key:"ArrowRight"})');assert(a('active().x===212'))
a('make([0,1]);due=0;var K=k=>({key:k,target:{},preventDefault(){}});onkeydown(K(" "))');a('charge-=950;fillUp()');assert(a('active().p>=55&&active().p<=58&&!film'))
a('onkeydown(K("Escape"))');assert(a('!charge&&active().p===60&&!film'))
a('onkeydown(K(" "));charge-=9999;onkeyup(K(" "))');assert(a('film&&film.end.units[0].p===100&&!charge'));a('settle()')
a('onkeydown(K(" "));due=now()+100;fillUp()');assert(a('!!film'));a('settle()')
{let r=client(),ok="{c:'ABC234',t:5,gone:0,h:'Ani<b>',n:2,mode:'ffa',map:-1,big:0,play:0}"
 r(`listed(${ok})`);assert.equal(r('rooms.size+rooms.get("ABC234").h'),'1Anib')
 r(`listed({...${ok},t:4,n:5})`);assert.equal(r('rooms.get("ABC234").n'),2)
 for(let bad of ["c:'x\"><b>'","n:7","n:'2'","map:9","mode:'x'","play:2","t:'9'"])r(`listed({...${ok},c:'ABC235',${bad}})`);assert.equal(r('rooms.size'),1)
 r(`listed({...${ok},t:6,gone:1})`);assert(!r('hallList(),$("roomList").innerHTML').includes('ABC234'))
 r(`listed({...${ok},t:5})`);assert.equal(r('rooms.get("ABC234").gone'),1)
 r('for(let i=0;i<80;i++)listed({c:"AAAA"+alphabet[i%31]+alphabet[i/31|0],t:1,gone:0,h:"",n:1,mode:"ffa",map:0,big:0,play:0})');assert.equal(r('rooms.size'),40)
 r('localIds=[0,1,2,3,4];cfg.big=0;start(locals())');assert.equal(r('G.big'),1);r('localIds=[0,1,2,3];start(locals())');assert.equal(r('G.big'),0)}
a('make([0,1]);due=now()-1;watch()');assert.equal(a('G.turn'),1)
// Lobi lokal: acak tidak pernah kembar, ganti mode membereskan bentrok.
for(let k=0;k<40;k++){a('localIds=[-1,-1,-1,-1,-1,-1];cfg.mode="ffa";begin()');assert.equal(a('new Set(G.units.map(u=>u.id)).size'),6)}
{let last=-1;for(let k=0;k<20;k++){a('begin()');assert.notEqual(a('G.map'),last);last=a('G.map')}}
a('localIds=[3,3,1];setup({mode:"team"})');assert.equal(a('localIds.length'),4);assert(a('localIds[0]===3&&localIds[1]===3'));a('setup({mode:"ffa"})');assert.equal(a('localIds[1]===3&&localIds[0]===3'),false)
a('localIds=[0,1,2,3];pickLocal(0,2)');assert.equal(a('localIds.join()'),'2,1,0,3')
{let g=a('make([0,1],5);next();JSON.stringify(G)'),r=client(JSON.stringify({code:'TEST22',id:'b',host:false,cfg:{mode:'ffa',map:2,big:0},m:[['a',0,1,0,'Ani',[0,3]],['b',1,1,1,'Budi',[1,2]]],P:['a','b'],g:3,playing:true,G:JSON.parse(g)}))
assert(r('room.code==="TEST22"&&room.g===3&&seat()===1&&G.n===1&&playing'))}
// Status di lobi harus diukur dari kode game yang sekarang.
// Catatan skor dan sudden death.
{a('due=0;omen=0;make([0,1],5,{map:0});G.units[0].x=300;G.units[0].y=floorAt(300,0);G.units[1].hp=100;G.units[1].x=G.units[0].x+300;G.units[1].y=floorAt(G.units[1].x,0);var o=G.units[1],F;resolve(F={frames:[],id:0,d:1,fx:[],blasts:[{t:0,x:o.x,y:o.y-23,radius:40,dmg:300,push:0}]})');assert.equal(a('F.over.join()'),'0,200')
assert.equal(a('G.st[0].slice(0,7).join()'),'100,1,1,1,1,300,0');assert(a('G.st[0][DIRT]>0&&G.st[1][TAKEN]===100&&okState(G,["a","b"])'))
a('var bad=copy(G);bad.st[0][0]=-1');assert(a('!okState(bad,["a","b"])'));a('delete bad.st');assert(a('!okState(bad,["a","b"])'))
// Angin dan cuaca: bertahan satu babak, geser paling banyak 3, dan keempat cuaca muncul sebelum berulang.
{for(let n of [2,3,4,6]){a(`make(Array.from({length:${n}},(_,i)=>i),9,{map:0,big:${n>4?1:0}})`)
 assert(a(`(()=>{let L=lap(G),p=null,ks=[];for(let s=1;s<60;s++){G.seed=s;p=null;ks=[];for(G.n=0;G.n<L*16;G.n++){let w=wind(),q=weather();if(!int(w,-5,5)||q.x<W*.29||q.x>W*.71)return false;if(G.n%L){if(w!==p)return false}else if(p!==null&&(Math.abs(w-p)>3||w===p))return false;p=w;if(q.on!==(Math.floor(G.n/L)%2===1)||q.left!==L-G.n%L)return false;if(q.on&&G.n%L===0){if(q.k===MOON&&G.n>=sdAt(G))return false;ks.push(q.k)}}
 if(G.units.length===2&&new Set(ks.slice(0,2)).size!==2)return false}return true})()`),'langit '+n)}
 // Tiap senjata, tiap cuaca: tanah datar, pilar di antara penembak dan lawan.
 a('var W0=weather,A0=wind;wind=()=>0;var lab=(id,k,x=700,ss=0)=>{make([id,0],1,{map:0});map.fill(0);map.fill(1,600*W);let [u,e]=G.units;Object.assign(u,{x:300,y:600,d:1,a:Math.min(45,ANG[id][1]),p:80,arm:ss});Object.assign(e,{x:1500,y:600});weather=()=>({k,on:k>=0,left:1,x});return simulate(u)}')
 for(let id=0;id<a('heroes.length');id++)for(let ss of [0,1]){assert(a(`(()=>{for(let k=-1;k<4;k++){let f=lab(${id},k,700,${ss});if(f.frames.length>900||f.blasts.some(b=>![b.t,b.x,b.y,b.dmg].every(Number.isFinite)))return false;let h=f.blasts.filter(b=>b.thor).length;if(h!==(k===THOR&&f.blasts.length?1:0))return false}return true})()`),'cuaca '+id+ss)}
 assert(a('(()=>{let p=lab(1,-1).blasts,q=lab(1,FORCE).blasts;return p.length===q.length&&q.every((b,i)=>Math.abs(b.dmg-p[i].dmg*POW)<=1)})()'))
 assert(a('(()=>{let p=lab(1,-1,320).blasts,q=lab(1,FORCE,320).blasts;return q.every((b,i)=>b.dmg===p[i].dmg)})()'),'berdiri di dalam Force')
 assert(a('(()=>{let far=f=>f.blasts[0].x,p=lab(2,-1),up=lab(2,TORNADO,480),down=lab(2,TORNADO,far(p)-90);return far(up)>far(p)&&far(down)<far(p)})()'),'tornado')
 a('make([0,1],1,{map:0});G.units[1].hp=500;weather=()=>({k:MOON,on:true,left:1,x:700});next()');assert(a('G.units[1].hp===500+GLOW&&G.units[0].hp===HPMAX'))
 a('weather=W0;wind=A0')}
a('make([0,1],5,{map:0});G.n=sdAt(G)-1');assert(a('!sudden()&&burnNow()===0&&heat()===1&&sdAt(G)===16'))
a('G.units[1].hp=500;next()');assert.equal(a('[sudden(),G.turn,G.units[1].hp,heat()].join()'),'true,1,450,1.5')
a('G.units[0].hp=20;next()');assert.equal(a('G.units[0].hp'),1);assert(a('!over()'))
for(let i=0;i<40;i++)a('next()');assert(a('burnNow()===150&&G.units.every(u=>u.hp===1)&&okState(G,["a","b"])'))
assert.equal(a('[3,4,5,6].map(n=>{make([...Array(n).keys()],1);return sdAt(G)}).join()'),'18,24,20,24')
assert.equal(a('new Set(gelar([[9,1,2,3,3,9,0,9,0],[1,0,0,3,0,1,50,2,20],[5,0,0,3,2,3,20,99,0]])).size'),3)}
{let g=fs.readFileSync(path.join(__dirname,'game.js'),'utf8'),MARK=/^\/\/ STATUS .*\nconst STATS=.*\n(?:const DEMO=.*\n)?/m,id=require('crypto').createHash('md5').update(g.replace(MARK,'')).digest('hex').slice(0,10);assert(g.includes('Sidik: '+id),'game.js berubah, jalankan: node work/ukur-status.cjs');assert.equal(a('STATS.length'),a('heroes.length'))}
// Layar WATCH: semua contoh tembakan masih kena dengan damage yang tercatat, dan contoh PERFECT memang PERFECT.
{let r=a(`(()=>{let w0=wind,c0=weather,bad=[];wind=()=>0;weather=()=>({k:MOON,on:false,x:0,left:9});CONTOH.forEach((K,id)=>K.forEach((q,kind)=>{let [m,x0,x1,a,p,d]=q;make([id,id?0:1],12,{map:m,big:0});let [u,o]=G.units;Object.assign(u,{x:x0,d:1,a,p});Object.assign(o,{x:x1,d:-1});for(let v of G.units)v.y=floorAt(v.x,400);if(kind===2){u.ss=100;u.arm=1}let f=simulate(u);resolve(f);if(f.damage[1]!==d||kind===1&&d<pas(id))bad.push([id,kind,f.damage[1],d].join())}));wind=w0;weather=c0;return CONTOH.length+' '+bad.join(' ')})()`);assert.equal(r,a('heroes.length')+' ','jalankan: node work/ukur-preview.cjs')}
console.log('Lolos: fisika, tim, kontrol, lobi lokal')}
// Beberapa klien (4 semua lawan semua, 6 tim). Pesan diacak, digandakan, dan sebagian hilang untuk meniru server publik.
function online(loss,team){let seed=7,rnd=()=>(seed=seed*16807%2147483647)/2147483647
{
 let ids=team?['a','b','c','d','e','f']:['a','b','c','d'],q=[],C=ids.map(id=>{let run=client();run('$("network").hidden=false');run(`room={code:'TEST22',id:'${id}',host:${id==='a'},m:${JSON.stringify(ids.map((x,i)=>[x,i,0,0,'n'+i,[0,3],0]))},P:[],cfg:{mode:'ffa',map:-1,big:0},g:0,off:[],net:{x:{up:true,ws:{}}},seen:{b:1e15,c:1e15,d:1e15,e:1e15,f:1e15},dup:new Set,inbox:[],log:[],pend:null,ahead:0,ticks:0,heard:1e15,go:0,hold:0,cur:{},ban:new Set,born:0,last:0};playing=false`);run(`globalThis.out=[];tx=m=>out.push(JSON.stringify({...m,f:'${id}'}))`);return run})
 // Satu pemain menutup tab lalu kembali dengan identitas baru: kursinya harus balik.
 let back=()=>{let r=client();r('$("network").hidden=false');r(`room={code:'TEST22',id:'z',was:'c',gone:1,host:false,m:[],P:[],cfg:{mode:'ffa',map:-1,big:0},g:0,off:[],net:{x:{up:true,ws:{}}},seen:{},dup:new Set,inbox:[],log:[],pend:null,ahead:0,ticks:0,heard:-1e9,go:0,hold:0,cur:{},ban:new Set,born:0,last:0};playing=false;globalThis.out=[];tx=m=>out.push(JSON.stringify({...m,f:'z'}))`);C[2]=r;ids[2]='z';for(let k=0;k<30;k++){r('hello(room)');pump()}C[0]('room.seen.z=1e15');for(let k=0;k<30;k++){C[0]('beat(room)');pump()}r('room.heard=1e15');heal();assert.equal(r('seat()'),C[0]('room.P.indexOf("z")'));assert(r('seat()>=0')&&C.every(x=>x('!room.P.includes("c")&&room.m.length==='+ids.length)))}
 let pump=()=>{C.forEach((r,i)=>{for(let m of r('out.splice(0)'))C.forEach((_,j)=>{if(j!==i&&rnd()>=loss){q.push([j,m]);if(rnd()<.1)q.push([j,m])}})});while(q.length){let [j,m]=q.splice(Math.floor(rnd()*q.length),1)[0];C[j]('incoming(room,'+m+')')}}
 let same=()=>{let s=C.map(r=>r('film?"film":JSON.stringify({...G,units:G.units.map(({a,p,m,...u})=>u)})'));return s.every(v=>v===s[0])&&s[0]!=='film'}
 let heal=()=>{for(let k=0;k<60;k++){C.forEach(r=>r('settle();hello(room)'));pump();C.forEach(r=>r('settle()'));pump();if(C.every(r=>r('playing'))&&same())return}assert.fail('tidak sinkron')}
 // Lobi: belum mulai sebelum semua ready, batal ready menghentikan hitungan.
 let click=(i,on)=>{for(let k=0;k<40&&C[0]('room.m['+i+'][2]')!==on;k++){C[i]('$("play").onclick()');pump();C[0]('beat(room)');pump()}}
 if(team){C[0]('setup({mode:"team"})');for(let k=0;k<30;k++){C[0]('beat(room)');pump()}assert(C.every(r=>r('room.cfg.mode==="team"&&room.m.filter(x=>x[3]).length===3')))
 C[1]('$("list").onclick({target:{closest:()=>({dataset:{k:"team-0"}})}})');pump();assert.equal(C[0]('room.m[1][3]'),1)
 C[1]('setup({mode:"ffa"})');assert.equal(C[0]('room.cfg.mode'),'team')
 for(let k=0;k<30;k++){C[1]('tx({k:"pick",hero:0})');pump()}assert.equal(C[0]('room.m[1][1]'),0)}
 for(let k=0;k<30;k++){C[2]('tx({k:"pick",hero:-1})');pump()}assert.equal(C[0]('room.m[2][1]'),-1)
 for(let k=0;k<30;k++){C[1]('tx({k:"name",v:"<b>Budi"});tx({k:"items",v:[1,2]});tx({k:"items",v:[7,7,7]})');pump()}for(let k=0;k<20;k++){C[0]('beat(room)');pump()}
 assert(C.every(r=>r('room.m[1][4]==="bBudi"&&room.m[1][5].join()==="1,2"')))
 C.forEach(r=>r('var got=[];addChat=(id,v)=>got.push(v)'))
 C[1]('$("chatText").value="  <b>halo</b>\\n wkwk ";say()');pump();if(!loss)assert(C.every(r=>r('got.join()==="<b>halo</b> wkwk"')))
 C[1]('$("chatText").value="spam";say()');pump();assert(C.every(r=>r('!got.includes("spam")')))
 C[0]('incoming(room,{k:"chat",v:"asing",f:"orang-luar",i:"x"})');assert(C[0]('!got.includes("asing")'))
 for(let i=1;i<ids.length;i++)click(i,1);C[0]('watch()');assert.equal(C[0]('room.go'),0)
 click(0,1);assert(C[0]('room.go>0'));click(2,0);assert.equal(C[0]('room.go'),0);click(2,1);assert(C[0]('room.go>0&&!playing'))
 // Sekali klik kartu = pilih dan ready. Ganti karakter atau item saat ready tidak membatalkan ready.
 C[0]('pick(room,room.m[1][0],7,1)');assert(C[0]('room.m[1][1]===7&&room.m[1][2]===1'));C[0]('pick(room,room.m[1][0],1,1);setKit(room,room.m[1][0],[1,2])');assert(C[0]('room.m[1][1]===1&&room.m[1][2]===1&&room.go>0'))
 // Host bisa menahan hitungan. Batal siap menghapus tahanan. START jalan walau host sendiri belum menekan siap.
 C[0]('$("holdGo").onclick();watch()');assert(C[0]('room.hold===1&&room.go===0&&!playing'));C[0]('$("holdGo").onclick()');assert(C[0]('room.hold===0&&room.go>now()+9000'))
 C[1]('$("start").onclick()');assert(C[0]('!playing'));C[0]('$("holdGo").onclick()');click(2,0);assert(C[0]('room.hold===0'));C[0]('$("start").onclick()');assert(C[0]('!playing'));click(2,1)
 // Kursor dan emoji lobi sampai ke orang lain, nilai aneh ditolak.
 for(let k=0;k<30;k++){C[1]('room.sent=9;peek='+(k%2?3:2)+';room.m[1][2]=0;sendCur();tx({k:"cur",h:99})');pump()}assert(C[0]('[2,3].includes(room.cur.b)'));for(let k=0;k<20;k++){C[0]('beat(room)');pump()}
 // Keluarkan: hanya host, dan yang dikeluarkan tidak bisa balik diam-diam dengan identitas yang sama.
 {let save=C[0]('JSON.stringify(room.m)');C[0]('incoming(room,{k:"hi",f:"tamu",i:"q1",name:"Tamu",items:[0,3]})');if(ids.length<6){assert.equal(C[0]('room.m.length'),ids.length+1);C[1]('kick(room,"a")');assert(C[1]('room.m.some(x=>x[0]==="a")'));C[0]('kick(room,"tamu");incoming(room,{k:"hi",f:"tamu",i:"q2",name:"Tamu",items:[0,3]})');assert.equal(C[0]('JSON.stringify(room.m)'),save)}else assert.equal(C[0]('JSON.stringify(room.m)'),save);C[0]('kick(room,"a")');assert.equal(C[0]('JSON.stringify(room.m)'),save);C[0]('out=[]')}
 for(let i=1;i<ids.length;i++)click(i,1);
 if(team)C[0]('room.go=now()-1;watch()');else{C[0]('room.m[0][2]=0;$("start").onclick()')}assert(C[0]('playing'));pump();heal();assert(C.every(r=>r('playing&&seat()>=0&&G.units.every(u=>u.id>=0)')));if(team)assert(C.every(r=>r('G.big===(G.units.length>4?1:0)&&G.units.map(u=>u.tm).join().match(/^(0,1,0,1,0,1|1,0,1,0,1,0)$/)')))
 // Mulai dekat sudden death, supaya sebagian besar giliran diuji dengan damage 1,5x dan api.
 C[0]('G.n=sdAt(G)-5;pushState()');heal()
 for(let i=0;i<24&&!C[0]('over()');i++){C.forEach(r=>r('omen=0'));if(i===6)back();let t=C[0]('G.turn');assert.deepEqual(C.map(r=>r('can()')),ids.map(id=>id===C[0]('room.P[G.turn]')))
 if(i===4)for(let r of C)r('if(!film)G.units.forEach(u=>u.ss=100)')
 for(let k of [i%5===4?'ss':'flip',i===1?'i2':i%5===4?'left':'flip','right','fire'])C[ids.indexOf(C[0]('room.P['+t+']'))]('active().a=39;active().p=70;request("'+k+'")');pump();heal()}
 assert(C.every(r=>r('sudden()')))
 // Menang dihitung sekali per ronde dan sampai ke semua orang.
 if(!C[0]('over()'))C[0]('G.units.forEach((u,i)=>{if(i)u.hp=0})');C[0]('sync();sync();award()');for(let k=0;k<20;k++){C[0]('beat(room)');pump()}
 assert(C.every(r=>r('room.m.map(x=>x[6]).join()')===C[0]('room.m.map(x=>x[6]).join()')));assert.equal(C[0]('room.m.reduce((s,x)=>s+x[6],0)'),C[0]('alive().length'))
 let g=C[0]('room.g');C[0]('toLobby()');for(let k=0;k<20;k++){C[0]('beat(room)');pump()}assert(C.every(r=>r('!playing&&room.m.every(x=>!x[2])')));assert.equal(C[1]('room.g'),g)
 console.log('Sinkron '+ids.length+' klien, pesan hilang '+loss*100+'%:',C[0]('G.n'),'giliran')
}
}
