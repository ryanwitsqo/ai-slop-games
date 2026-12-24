const $=id=>document.getElementById(id),ctx=$('field').getContext('2d')
const url=p=>globalThis.PACK?.[p]||'art/'+p,load1=p=>{let im=new Image,go=n=>{im.src=url(p)+(n?'?'+n:'');im.decode().then(()=>im.ok=true).catch(()=>{if(n<5)setTimeout(()=>go(n+1),700*(n+1))})};go(0);return im}
const lazy={},pic=p=>lazy[p]??=load1(p),face=(id,cls='')=>'<span class="face pf'+id+' '+cls+'"></span>'
$('skin').textContent=[-1,...heroes.keys()].map(i=>'.pf'+i+'{background-image:url("'+url('ui/'+(i<0?'random-hero':'pilot-'+i)+'.png')+'")}'+(i<0?'':'.hf'+i+'{background-image:url("'+url('fx/hurt-'+i+'.png')+'")}')).join('')+':root{'+['txt-winner','win-crown','win-medal','win-gelar'].map(n=>'--'+n+':url("'+url('final/'+n+'.webp')+'");').join('')+'--sky:url("'+url('lobi/bg.webp')+'");--logo:url("'+url('lobi/logo.webp')+'");--olin:url("'+url('lobi/olin.webp')+'");'+[0,1,2,3].map(i=>'--k'+i+':url("'+url('lobi/card-'+i+'.webp')+'");').join('')+['panel','slot','gauge','gauge-fill','gauge-mark','fire'].map(n=>'--h-'+n+':url("'+url('hud/'+n+'.png')+'")').join(';')+'}'
const pics=Array.from({length:heroes.length*3},(_,i)=>pic('heroes/'+i+'.png')),flight=heroes.map((_,i)=>pic('fx/flight-'+i+'.png')),FX={blast:pic('fx/blast.png'),impact:pic('fx/impact.png'),muzzle:pic('fx/muzzle.png'),dizzy:pic('fx/dizzy.png')}
const ssArt=(k,id)=>pic('ss/'+k+'-'+id+'.webp'),efek=(k,id)=>pic('efek/'+k+'-'+id+'.webp'),itemPic=i=>pic('ss/item-'+i+'.png'),itemTag=i=>'<img class=ico src="'+url('ss/item-'+i+'.png')+'" alt="">'
// Pilih frame dari daftar durasi, k = 0..1.
const beatAt=(list,k)=>{let left=k*list.reduce((a,b)=>a+b);for(let i=0;i<list.length;i++)if((left-=list[i])<0)return i;return list.length-1}
const TEAM=['Red','Blue'],TCOL=['#ff7a6b','#6fb2ff'],HIGH=[66,55,62,65,67,61,61,72,64,64,62,62],GUN=[22,17,28,30,26,21,27,30,26,26,26,26],GRIP={10:[16,14.5],11:[5,15.5]}
let c=ctx,ac,sound=true,room=null,playing=true,lastFrame=-1,seenEnd,hurt=[],pops=[],cam={x:0,y:0},look=null,grab=null,rest=null,lastN=-1
// Pemain mengendalikan mobilnya: kamera kembali ke dia.
const focus=()=>{look=rest=null}
const colorOf=u=>G.mode==='team'?TCOL[u.tm]:heroes[u.id][2]
const copy=o=>JSON.parse(JSON.stringify(o))
function unlock(){try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume();loadAudio()}catch{}}
document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock)
// Tombol suara: semua, tanpa musik, mati. Pilihannya diingat browser.
let songs=true
{let names=['Sound ON','Music OFF','Sound OFF'],n=0;try{n=+localStorage.getItem('rr:sound')||0}catch{}
 let set=()=>{sound=n<2;songs=n<1;$('sound').textContent=names[n]||names[n=0];try{localStorage.setItem('rr:sound',n)}catch{}}
 set();$('sound').onclick=()=>{n=(n+1)%3;set()}}
// Suara dari art/audio (semuanya CC0, sumber di art/audio/SUMBER.md). Selama belum termuat, bunyi buatan kode yang dipakai.
const SOUNDS=['boom0','boom1','boom2','bigboom','launch','shot','cannon','laser','pop','bounce','hit','perfect','ko','item','ult','void','cage','fall','turn','click','win'],SONGS={lobby:['lobby.mp3',.2],battle:['battle.m4a',.15]},SHOTS=['launch','shot','cannon','cannon','shot','laser','cannon','pop','shot','launch','pop','cannon']
let bank=null,song=null
function loadAudio(){if(bank||!ac)return;bank={};let get=(k,f)=>fetch(url('audio/'+f)).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((y,n)=>ac.decodeAudioData(b,y,n))).then(b=>{bank[k]=b}).catch(()=>{});for(let k of SOUNDS)get(k,k+'.wav');for(let k in SONGS)get(k,SONGS[k][0])}
function play(k,vol=.3,rate=1,delay=0){if(!ac||!sound)return true;if(!bank?.[k])return false;let s=ac.createBufferSource(),g=ac.createGain();s.buffer=bank[k];s.playbackRate.value=rate;g.gain.value=vol;s.connect(g);g.connect(out());s.start(ac.currentTime+delay);return true}
// Musik: satu lagu untuk lobi, satu untuk main. Senyap di awal dan akhir file dipotong supaya putarannya menyambung.
function music(k){if(!ac||!bank)return;if(!sound||!songs||document.hidden)k=null;if(song?.k===k||!song&&!k)return
 if(song){let g=song.g,t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.15);song.s.stop(t+.9);song=null}
 let b=k&&bank[k];if(!b)return
 let d=b.getChannelData(0),n=d.length,lim=Math.min(n>>2,ac.sampleRate*.2),i=0,j=n-1;while(i<lim&&Math.abs(d[i])<.003)i++;while(n-j<lim&&Math.abs(d[j])<.003)j--
 let s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=i/b.sampleRate;s.loopEnd=(j+1)/b.sampleRate;g.gain.value=0;g.gain.setTargetAtTime(SONGS[k][1],ac.currentTime,.3);s.connect(g);g.connect(out());s.start(0,s.loopStart);song={k,s,g}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)music(null)})
document.addEventListener('click',e=>{let b=e.target?.closest?.('button');if(b&&!b.disabled&&b.id!=='fire')play('click',.22)})
// Semua suara lewat satu pengeras dan pembatas, supaya keras tapi tidak pecah.
let bus
function out(){if(!bus){let lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=12;lim.attack.value=.002;lim.release.value=.15;bus=ac.createGain();bus.gain.value=3.4;let soft=ac.createWaveShaper();soft.curve=Float32Array.from({length:2049},(_,i)=>{let x=(i/1024-1)*3;return Math.tanh(x)*.95});let pre=ac.createGain();pre.gain.value=1/3;bus.connect(lim);lim.connect(pre);pre.connect(soft);soft.connect(ac.destination)}return bus}
// Ledakan dari desis, bukan nada rendah saja: nada di bawah 150 Hz hampir tidak keluar di speaker laptop dan HP.
let hiss
function crash(size=1){
 if(!ac||!sound)return
 if(!hiss){hiss=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);let d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 let s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime,len=.3+.35*size
 s.buffer=hiss;s.playbackRate.value=.9+Math.random()*.2;f.type='lowpass';f.frequency.setValueAtTime(3800,t);f.frequency.exponentialRampToValueAtTime(180,t+len)
 g.gain.setValueAtTime(.2+.12*size,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f);f.connect(g);g.connect(out());s.start(t);s.stop(t+len)
 tone(230,55,len*.7,'triangle',0,.16)}
function tone(hz,end,len,type,delay=0,vol=.09){
 if(!ac||!sound)return
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+len)
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g);g.connect(out());o.start(t);o.stop(t+len)
}
function sfx(id){play(SHOTS[id]||'shot',.32,.94+Math.random()*.12)
 if(id===0)tone(1600,115,.35,'sawtooth')
 if(id===1)for(let j=0;j<3;j++)tone(460+j*190,99,.14,'square',j*.07,.05)
 if(id===2){tone(119,38,.55,'triangle',0,.3);tone(320,60,.18,'square')}
 if(id===3)for(let j=0;j<4;j++)tone(112+j*45,54,.32,'sine',j*.11,.26)
 if(id===4){tone(1900,700,.2,'triangle');tone(2600,1500,.12,'sine',.08)}
 if(id===5)for(let j=0;j<5;j++)tone(900+j%2*800,200,.07,'sawtooth',j*.04,.07)
 if(id===6){tone(90,30,.6,'square',0,.2);tone(200,45,.3,'triangle',0,.25)}
 if(id===7)for(let j=0;j<3;j++)tone(420+j*160,820+j*160,.12,'sine',j*.09,.14)
 if(id===8){for(let j=0;j<6;j++)tone(700+j%2*90,640,.04,'square',j*.045,.06);tone(1568,1560,.4,'sine',.3,.12)}
 if(id===9)for(let j=0;j<5;j++)tone(520+j*60,900+j*60,.1,'triangle',j*.09,.12)
 if(id===10){tone(1500,260,.3,'sawtooth',0,.05);for(let j=0;j<4;j++)tone(300+j%2*120,170,.07,'sine',.1+j*.11,.14)}
 if(id===11){tone(1250,1230,.35,'triangle',0,.1);tone(1870,1850,.25,'sine',.02,.08);tone(140,60,.3,'square',0,.12)}}
// Jeda pembuka SS, dalam milidetik.
const INTRO=1500,intro=()=>film&&now()<film.start
const power1=()=>{if(play('ult',.4))return;tone(90,900,.9,'sawtooth',0,.08);tone(180,1800,.9,'triangle',.1,.09);tone(1800,300,.35,'square',.95,.08)}
const chime=()=>{if(play('item',.25))return;tone(620,980,.12,'triangle');tone(980,1480,.16,'triangle',.09)}
// Balon teks di atas mobil dan di kartu pemain.
// Stiker chat Olin, urutannya sama dengan EMOTES di net.js.
const stick=e=>e>=0?'<span class=st style="background-position:'+e*20+'% 0"></span>':''
function pop(i,txt,e){pops[i]={txt,e,until:now()+2600};sync();setTimeout(sync,2650)}
function sync(){
 let u=active(),h=heroes[u.id],ok=can(),R=room,me=seat()
 for(let k of BAHAN[MAPS[G.map].id]||[])pic('tanah/serpihan-'+k+'.webp')
 for(let o of G.units){if(BEKAS.includes(o.id))pic('tanah/bekas-'+o.id+'.webp');ssArt('cutin',o.id);ssArt('blast',o.id);for(let k of ['flight3','trail','hit3'])peluru(k,o.id);for(let k of ['muzzle','hit','ssflight','bit'])efek(k,o.id);pic('kena/'+o.id+'.webp');for(let k of ULTPICS[o.id]||[])pic('efek/ult-'+k+'.webp');for(let k of ANIM[o.id]||[])pic('anim/'+k+'-'+o.id+'.webp');if(o.id===0)efek('flight2',0);if(o.id===6)efek('dive',6)}
 $('roster').innerHTML=G.units.map((o,i)=>{let away=R&&playing&&(R.host?!here(R,R.P[i]):R.off.includes(R.P[i])),hit=hurt[i]>now()
 let seatName=R?nameOf(i):'P'+(i+1)
 return '<div class="unit '+(i===G.turn?'on':'')+(o.hp?'':' ko')+'" style="color:'+colorOf(o)+'">'+(hit?'<span class="face hurt hf'+o.id+'"></span>':face(o.id))+'<div><p><strong>'+seatName+(i===me?' (you)':'')+'</strong><small>'+(pops[i]?.until>now()?'<em class=pop>'+stick(pops[i].e)+pops[i].txt+'</em>':heroes[o.id][0]+(o.sh?' 🛡️':'')+(away?' ⚠':''))+'</small><b>'+(o.hp||'KO')+'</b></p><i class=hp><s style="width:'+(bars[i]?.ghost??o.hp)/HPMAX*100+'%"></s><u style="width:'+(bars[i]?.now??o.hp)/HPMAX*100+'%"></u></i><i class="ssbar'+(o.ss>=100?' full':'')+'"><u style="width:'+o.ss+'%"></u></i></div></div>'}).join('')
 $('turn').textContent=over()?'Game over':film?(film.ss?SS[film.id][0]:h[1])+'!':playing?(R&&G.turn===me?'Your turn':(R?nameOf(G.turn):'P'+(G.turn+1)+' '+h[0])+' to shoot'):'Waiting for players'
 strip();$('main').style?.setProperty?.('--c',colorOf(u));$('main').dataset&&($('main').dataset.film=film?1:0)
 $('weapon').textContent=h[1];$('weapon').style.color=h[2];$('tip').textContent=h[3]
 $('av').textContent=aim(u)+'°';[$('angle').min,$('angle').max]=ANG[u.id];$('angle').value=u.a;gauge()
 $('steps').textContent='Fuel '+u.move;$('place').textContent=MAPS[G.map].name+(G.big?' · Big':'')
 put('tools',btn('ss-1',u.arm===1,!ok||!canUse(u,'ss'),'<span class=slot>★</span><span>'+(u.ss>=100?SS[u.id][0]:'SS '+u.ss+'%')+'</span>','ss'+(u.ss>=100?' full':''))+u.it.map(i=>btn('i-'+i,false,!ok||!canUse(u,'i'+i),'<span class=slot>'+itemTag(i)+'</span><span>'+ITEMS[i][1]+'</span>')).join('')+(u.arm>1?'<strong class=armed>'+itemTag(u.arm-2)+' '+ITEMS[u.arm-2][1]+' ON</strong>':''))
 for(let id of ['angle','fire','left','right','flip'])$(id).disabled=!ok||!u.move&&(id==='left'&&u.d<0||id==='right'&&u.d>0)
 $('mode').textContent=R?'Room '+R.code+' · '+(!connected(R)?'Connecting…':!playing?'Lobby':me<0?'Watching, you join next round':'You are P'+(me+1)):G.units.length+' players · '+(G.mode==='team'?'Team Battle':'Free for All')
 $('local').disabled=!!R;clock();save();chatPlace();if($('box').open)lobby()
 if(over()&&!film&&playing){
 award();let key=(R?R.g:'')+'.'+G.seed+'.'+G.n,open=$('result').open
 fin={g:G,ids:R?R.P.slice():[],names:G.units.map((_,i)=>nameOf(i)),me}
 if(!open&&seenEnd!==key){seenEnd=key;$('result').showModal();chatPlace();play('win',.4)}}
 if($('result').open)ending()}
// ---- Layar menang. Gelar: [nama, nilai dari catatan skor]. Urutan ikon sama dengan win-gelar.png.
let fin=null
const GELAR=[['PERFECT King','🎯',s=>s[PERF]],['Excavator','⛏️',s=>s[DIRT]],['Punching Bag','🥊',s=>s[TAKEN]],['Executioner','💀',s=>s[KOS]],['Eagle Eye','🔭',s=>s[SHOTN]>1&&s[HITN]/s[SHOTN]>=.6?s[HITN]/s[SHOTN]:0],['Untouched','🛡️',s=>1e6-s[TAKEN]],['Spray and Pray','💨',s=>s[SHOTN]-s[HITN]],['Own Goal','💣',s=>s[SELF]]]
// Satu gelar per orang, yang paling lucu dibagi duluan. Gelar hanya untuk yang nilainya memang tertinggi; sisanya dapat SISA sesuai mainnya.
const SISA=s=>!s[DMG]?'🕊️ Pacifist':s[HITN]*2>=s[SHOTN]?'👌 Pretty Good':'🚶 Just Passing By'
function gelar(st){let out=st.map(()=>-1);for(let k of [7,0,3,6,4,2,1,5]){
 let v=st.map(GELAR[k][2]),pool=st.map((_,i)=>i).filter(i=>v[i]>0),top=pool.sort((a,b)=>v[b]-v[a])[0];if(top!==undefined&&out[top]<0)out[top]=k}return out}
function ending(){if(!fin)return
 let {g,ids,names,me}=fin,R=room,win=g.units.filter(u=>u.hp),w=win[0],order=g.units.map((_,i)=>i).sort((a,b)=>!!g.units[b].hp-!!g.units[a].hp||g.st[b][DMG]-g.st[a][DMG]),tag=gelar(g.st),mvp=order.slice().sort((a,b)=>g.st[b][DMG]-g.st[a][DMG])[0]
 let who=i=>R?names[i]:'P'+(i+1)+' · '+heroes[g.units[i].id][0],wins=i=>R?.m.find(x=>x[0]===ids[i])?.[6]||0,lead=Math.max(1,...g.units.map((_,i)=>wins(i)))
 $('winner').textContent=!w?'Draw!':g.mode==='team'?'Team '+TEAM[w.tm]+' wins!':who(g.units.indexOf(w))+' wins!'
 $('summary').textContent=g.n+' turns · '+(w?win.reduce((s,u)=>s+u.hp,0)+' HP left':'Everyone is KO')+(g.n>=sdAt(g)?' · Sudden Death':'')
 let star=w||g.units[mvp];put('champ','<span style="--c:'+heroes[star.id][2]+';background-image:url(\''+url('ss/cutin-'+star.id+'.webp')+'\')"></span>'+(w?'<i class=winner></i>':''))
 put('board','<div class="row head"><span></span><span></span><span></span><span>DMG</span><span>KO</span><span>PERFECT</span><span class=opt>Hit</span><span class=opt>Best</span></div>'+order.map((i,n)=>{let s=g.st[i],u=g.units[i],k=tag[i],t=R&&talk[ids[i]],x=wins(i)
 return '<div class="row'+(i===me?' me':'')+(u.hp?' won':'')+'" style="--c:'+(g.mode==='team'?TCOL[u.tm]:heroes[u.id][2])+'"><span class="rank r'+n+'"'+(n<3?' style="background-position:'+n*50+'% 0" aria-label='+(n+1)+'>':'>'+(n+1))+'</span>'+face(u.id)+'<div class=id><strong>'+(i===mvp&&s[DMG]?'<em class=mvp>MVP</em> ':'')+esc(who(i))+(x?' <em>'+(x===lead?'<i class=crown></i>':'🏆')+x+'</em>':'')+'</strong><small>'+(k<0?SISA(s):'<i class=gelar style="background-position:'+k*100/7+'% 0"></i>'+GELAR[k][0])+'</small>'+(t?.until>now()?'<span class=say>'+stick(t.e)+esc(t.txt)+'</span>':'')+'</div><b>'+s[DMG]+'</b><span>'+s[KOS]+'</span><span>'+s[PERF]+'</span><span class=opt>'+(s[SHOTN]?round(s[HITN]/s[SHOTN]*100)+'%':'–')+'</span><span class=opt>'+s[BEST]+'</span></div>'}).join(''))
 $('endTalk').hidden=!R;$('look').hidden=!!R&&!playing;$('again').textContent=R?'Back to Lobby':'Play Again';$('endNote').textContent=R&&!playing?'The others are back in the lobby.':''}
$('angle').oninput=()=>{if(!can())return;touch();focus();active().a=+$('angle').value;sync()}
$('flip').onclick=()=>{if(!charge)request('flip')}
// Tahan spasi atau tombol TEMBAK untuk mengisi tenaga, lepas untuk menembak. Garis putih = tenaga terakhir.
const FULL=1900
let charge=0,mark=0,charging
function gauge(){let p=active().p;$('fill').style.clipPath='inset(0 '+(100-(charge?p:0))+'% 0 0)';$('last').style.left=(charge?mark:p)+'%';$('pv').textContent=charge?p+'%':'Last shot '+p+'%';$('fire').classList.toggle?.('press',!!charge);$('fire').textContent=charge?'RELEASE!':'HOLD TO FIRE'}
function load(){focus();if(charge||!can())return;halt();touch();mark=active().p;charge=now();fillUp();charging=setInterval(fillUp,25)}
function fillUp(){if(!can())return drop();setPower();gauge();if(left()<200)release()}
function stopLoad(){clearInterval(charging);charge=0}
function release(){if(!charge)return;if(can())setPower();stopLoad();request('fire')}
const setPower=()=>active().p=Math.round(12+88*Math.min(1,(now()-charge)/FULL))
function drop(){if(!charge)return;stopLoad();if(can())active().p=mark;gauge()}
$('fire').onpointerdown=e=>{if(e.button)return;e.preventDefault();$('fire').setPointerCapture?.(e.pointerId);load()}
$('fire').onclick=e=>{if(!e.detail&&!charge)request('fire')}
$('fire').oncontextmenu=e=>e.preventDefault()
// Tahan tombol atau A/D untuk terus bergerak.
let holding
const halt=()=>{clearInterval(holding);holding=0},repeat=(f,ms)=>{halt();f();holding=setInterval(()=>can()?f():halt(),ms)},turned=k=>active().d===(k==='left'?-1:1),hold=k=>repeat(()=>(active().move||!turned(k))&&!charge?request(k):0,130) // bensin habis: panah tetap bisa membalik arah
function tilt(d){if(!can())return;touch();focus();active().a=clamp(active().a+d,...ANG[active().id]);sync()}
for(let key of ['left','right']){$(key).onpointerdown=e=>{e.preventDefault();hold(key)};$(key).onclick=e=>{if(!e.detail)request(key)};$(key).oncontextmenu=e=>e.preventDefault()}
onpointerup=()=>{halt();release()}
onpointercancel=onblur=()=>{halt();drop()}
// Kiri/kanan (A/D) menggerakkan mobil, atas/bawah (W/S) hanya mengubah sudut.
const KEYS={a:'left',arrowleft:'left',d:'right',arrowright:'right',w:1,arrowup:1,s:-1,arrowdown:-1}
let heldKey
onkeydown=e=>{if(e.key==='Enter'&&room&&!$('box').open&&!$('result').open&&!/text|select|button/.test(e.target.type||'')){e.preventDefault();halt();return $('chatText').focus()}
 let key=e.key?.toLowerCase(),k=key===' '?'load':key==='q'?'ss':/^[12]$/.test(key)?'item':KEYS[key];if(key==='escape')return drop();if(!k||e.ctrlKey||e.metaKey||e.altKey||/text|select/.test(e.target.type||'')||$('box').open||$('result').open)return
 e.preventDefault();if(e.repeat)return;if(k==='load')return load();if(k==='ss'||k==='item'){if(charge)return;let i=active().it[+key-1];return k==='ss'?request('ss'):i===undefined?0:request('i'+i)}heldKey=key;typeof k==='string'?hold(k):repeat(()=>tilt(k),55)}
onkeyup=e=>{if(e.key===' '&&charge){e.preventDefault();return release()}
 if(e.key?.toLowerCase()===heldKey){heldKey=0;halt()}}
$('look').onclick=()=>$('result').close()
function layer(w,h){let el=document.createElement('canvas');el.width=w;el.height=h;return el}
const bg=layer(VW,VH),ground=layer(VW,VH)
// Arena selebar layar: lebar pandangan ikut bentuk layar, tinggi selalu VH. DOCK = tinggi panel bawah dalam satuan arena.
// DENSE = ketajaman gambar. Turun ke 1 dan tidak naik lagi kalau 60 frame berturut-turut rata-ratanya lebih lambat dari 24 md.
let DOCK=0,DENSE=1,LIMIT=2,pace=0,paced=0,frameAt=0
function speed(time){let g=time-frameAt;frameAt=time;if(document.hidden||g>120||LIMIT===1){paced=pace=0;return}pace+=g;if(++paced===60){if(pace/60>24&&DENSE>1){LIMIT=1;fit()}paced=pace=0}}
function fit(){let f=$('field'),w=f.clientWidth,h=f.clientHeight;if(!w||!h)return
 VW=clamp(Math.round(VH*w/h),380,1240);DENSE=clamp(Math.ceil(h*(globalThis.devicePixelRatio||1)/VH),1,LIMIT)
 let a=f.getBoundingClientRect(),b=$('panel').getBoundingClientRect();DOCK=SHOW?0:Math.max(0,a.bottom-b.top)*VH/h
 if(f.width!==VW*DENSE||f.height!==VH*DENSE){f.width=VW*DENSE;f.height=VH*DENSE;bg.width=VW;landscape();cam.x=clamp(cam.x,0,Math.max(0,W-VW));c=ctx}}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
function disc(x,y,r,col){r=Math.round(r);for(let j=-r;j<=r;j++){let k=Math.round(Math.sqrt(r*r-j*j));rect(x-k,y+j,k*2+1,1,col)}}
const FACE='"Barlow Condensed","Avenir Next Condensed","Arial Narrow",sans-serif'
function label(txt,x,y,col,size=16){c.textAlign='center';c.font='italic 800 '+size*1.12+'px '+FACE;c.lineJoin='round';c.lineWidth=3.5;c.strokeStyle='#0a1022';c.strokeText(txt,x,y);c.fillStyle=col;c.fillText(txt,x,y)}
function landscape(){
 c=bg.getContext('2d')
 let gr=c.createLinearGradient(0,0,0,VH);['#514596','#bc659f','#ff966f','#ffce83','#994978','#392755'].forEach((s,i)=>gr.addColorStop(i/5,s))
 rect(0,0,VW,VH,gr)
 for(let j=0;j<65;j++)rect(rand(j)*VW,rand(j*7)*142,2,2,'#ffe4ae99')
 for(let r of [100,85,70])disc(480,137,r,r===70?'#ffedac':'#ffcf742b')
 for(let j=0;j<37;j++){let x=rand(j)*1100-90,y=rand(j+1)*260+31;for(let k=0;k<4;k++)rect(x+15*k,y-k*4,115-k*29,4,'#ffd69145')}
 for(let z=0;z<3;z++)for(let x=0;x<VW;x+=3){
 let y=246+z*75+42*Math.sin(x/74+z*2)+14*Math.sin(x/20)+rand(x)*5,col=['#c36884','#874978','#54366a'][z]
 rect(x,y,3,VH,col)
 if(x%15===0){let h=20+rand(x)*50;for(let k=0;k<h;k+=3){let w=k*.23;rect(x-w,y-h+k,w*2+1,4,col)}}
 }
 for(let x of [154,773]){let y=x===154?193:201;rect(x-15,y,30,180,'#803d68')
 for(let k=0;k<4;k++){let w=14+5*k;rect(x-10,y-1,20,22,'#773862');rect(x-4,y,8,10,'#ffb275')
 for(let j=0;j<12;j++)rect(x-w*j/12,y-12+j,w*2*j/12+1,2,'#613561');y+=22}}
 c=ctx
}
// Pilar batu: susunan balok gelap dengan tepi terang, supaya kelihatan beda dari tanah yang bisa hancur.
const ROCK=[['#6a5a78','#53465f'],['#5d7f9e','#476480'],['#6f6a72','#57525c'],['#565a86','#43466b'],['#8a5f7c','#6e4a64']]
function pillar(x,y){let row=y>>4,at=x+(row%2)*17,[lit,dim]=ROCK[G.map],up=solid(x,y-2)!==5,side=solid(x-2,y)!==5||solid(x+2,y)!==5
 rect(x,y,1,1,side?'#241a36':up?'#d9d0e8':solid(x,y-5)!==5?lit:y%16<1||at%34<1?'#2f2542':y%16<3?lit:rand((x>>2)*31+(y>>2))>.8?lit:dim)}
// Rintangan: peti kayu dan batu.
function chunk(x,y,kind){if(kind===5)return pillar(x,y);let edge=solid(x,y-2)!==kind||solid(x,y+2)!==kind||solid(x-2,y)!==kind||solid(x+2,y)!==kind
 rect(x,y,1,1,edge?theme().rock[0]:kind===2?(y%8===0?'#7d4526':(x+y)%13===0?'#e0a35c':'#bf7a3f'):rand((x>>2)*91+(y>>2))>.6?theme().rock[1]:solid(x-5,y-6)===kind?theme().rock[2]:theme().rock[3])}
function soil(x0,x1){ // Pulau Bara digambar per piksel
 for(let x=Math.max(0,x0);x<Math.min(W,x1);x++){let dep=0
 for(let y=0;y<H;y++){
 let kind=map[y*W+x];if(!kind){dep=0;continue}
 if(kind>1){dep=0;chunk(x,y,kind);continue}
 let noise=rand((x>>4)*377+(y>>3)),col=['#563052','#713953','#8c4451','#643052'][Math.floor(noise*4)]
 if(!solid(x,y+4)||!solid(x-2,y)||!solid(x+2,y))col='#311f40'
 else if(dep<3)col='#ffe580'
 else if(dep<8)col='#a5d94c'
 else if(dep<13+rand(x>>2)*6)col='#389761'
 else if(dep<24)col='#bd604c'
 else if(rand(x+y*W)>.986)col='#e48459'
 rect(x,y,1,1,col);dep++
 if(dep===1&&x%13===0&&(y<1||!map[(y-1)*W+x])){rect(x,y-5,2,6,'#b3dc48');rect(x+2,y-3,3,3,'#e5ec60');if(x%39===0)rect(x-1,y-7,4,3,'#ff8266')}
 }}}
// Warna tiap map: ink = garis tepi, rim = tepi lubang, batu [tepi, bintik, bayangan, terang], kabut bawah, udara (salju, bara, dan lain-lain).
const THEME={
 aurora:{ink:[14,32,66],rim:[12,28,58],rock:['#0e2042','#8fcbe8','#4f8fc4','#d8f3ff'],fog:'#0d1f44',air:['#e6f6ff'],n:54,fall:.018},
 bara:{ink:[42,12,22],rim:[52,14,16],rock:['#2a0f18','#8a5a52','#4f3038','#b98a70'],fog:'#2a0a1c',air:['#ffb347','#ff7a3c','#ffe08a'],n:40,fall:-.022},
 port:{ink:[43,22,24],rim:[50,24,24],rock:['#2b1a1e','#a08a72','#6f5a4e','#d8c3a0'],fog:'#16263f',air:['#ffe9b0','#fff6dc'],n:22,fall:.006},
 neon:{ink:[16,14,42],rim:[14,12,40],rock:['#120f2c','#6f78a8','#474c7c','#b4bce0'],fog:'#0d0b2c',air:['#9fc4ff'],n:70,fall:.42,rain:9},
 cake:{ink:[74,28,44],rim:[70,26,40],rock:['#4a1f2e','#ffb7cf','#c9718f','#ffe3ea'],fog:'#3b1d47',air:['#ffd3e6','#fff3b8','#c9f0ff'],n:38,fall:.02}}
const theme=()=>THEME[MAPS[G.map].id]
// ---- MAP LUKISAN: tanah dari art/map2/<id>/terrain, isi lubang dari inner, latar tiga lapis.
const art2=k=>pic('map2/'+MAPS[G.map].id+'/'+k+'.webp'),painted2=()=>!!SHAPE[MAPS[G.map].id]
let pure=null,core2=null
const pixels=(im,w,h)=>{let el=layer(w,h),x=el.getContext('2d');x.drawImage(im,0,0);return x.getImageData(0,0,w,h).data}
function stamp(){let im=art2('terrain'),w=W/2;core2={id:G.map,d:pixels(art2('inner'),512,512)}
 let u=im.naturalWidth/800,k=w/800,q=H/800,lukis=()=>{c.drawImage(im,0,0,w,H);for(let s of layout(MAPS[G.map],G.seed*5+G.map))if(s.dx||s.dy){let l=s.l-3,t=Math.min(...s.t)-6,n=Math.min(s.t.length+6,800-l),h=Math.max(...s.b)-t+6;c.drawImage(im,(l-s.dx)*u,(t-s.dy)*u,n*u,h*u,l*k,t*q,n*k,h*q)}}
 lukis();c.save();c.translate(W,0);c.scale(-1,1);lukis();c.restore()
 let D=c.getImageData(0,0,W,H),d=D.data,[r,g,b]=theme().ink,ink=i=>{d[i*4]=r;d[i*4+1]=g;d[i*4+2]=b;d[i*4+3]=255}
 for(let i=0;i<fresh.length;i++)if(!fresh[i]||fresh[i]>1&&fresh[i]<5)d[i*4+3]=0;else if(d[i*4+3]<255)ink(i)
 // Ujung yang dibulatkan diberi garis tepi seperti bagian bawah gambar.
 for(let p of plan(G).list)for(let x=p.l;x<=p.r;x++){if(Math.min(x-p.l,p.r-x)>54)continue;let [a,b]=slab(G,0,p,x);for(let y=a+2;y<Math.min(b,H-2);y++){let i=y*W+x;if(!fresh[i-2]||!fresh[i+2]||!fresh[i+2*W])ink(i)}}
 c.putImageData(D,0,0);pure=layer(W,H);pure.getContext('2d').drawImage(ground,0,0)}
// Lubang: tepi gelap (atau warna senjata), lalu isi tanah, lalu lukisan asli. Bagian inti tetap utuh.
function gouge(x,y,r,ruin){let R=r+18,E=ruin||[x,y,x,y],l=Math.max(0,Math.floor(Math.min(x-R,E[0]-2))),t=Math.max(0,Math.floor(Math.min(y-R,E[1]-2))),w=Math.min(W,Math.ceil(Math.max(x+R,E[2]+3)))-l,h=Math.min(H,Math.ceil(Math.max(y+R,E[3]+3)))-t;if(w<1||h<1)return
 let A=c.getImageData(l,t,w,h),a=A.data,b=pure.getContext('2d').getImageData(l,t,w,h).data,q=core2.d,dark=theme().rim,rim=Array.from({length:12},(_,i)=>6+rand(x+i*7.3+r)*8)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let X=l+i,Y=t+j,k=map[Y*W+X],o=(j*w+i)*4;if(!k){a[o+3]=0;continue}if(k===5){let d=Math.hypot(X-x,Y-y)/(r+9),f=d>=1?1:.38+.62*d*d;for(let z=0;z<3;z++)a[o+z]=Math.min(a[o+z],b[o+z]*f);continue}if(k!==1)continue
  let d=Math.hypot(X-x,Y-y)-r,s=((Math.atan2(Y-y,X-x)/6.2832+1)%1)*12,e=rim[Math.floor(s)%12]*(1-s%1)+rim[Math.ceil(s)%12]*(s%1);if(d<-1||d>e)continue
  let n=((Y&511)*512+(X&511))*4,f=d<2?0:.62+.38*clamp(d/e,0,1);for(let z=0;z<3;z++)a[o+z]=d<2?dark[z]:q[n+z]*f;a[o+3]=255}
 c.putImageData(A,l,t);tempel(x,y,r)}
// Bekas khas senjata: gambar cincin 192 px dengan lubang 96 px, diskalakan ke kawah dan hanya menempel di tanah.
const BEKAS=[1,4,5,7,8,10,11]
function tempel(x,y,r){let id=scars[[G.seed,x,y,r].join()];if(r<11||!BEKAS.includes(id))return;let im=pic('tanah/bekas-'+id+'.webp');if(!im.ok)return
 c.save();c.globalCompositeOperation='source-atop';c.drawImage(im,Math.floor(rand(x*3+y*7)*4)*192,0,192,192,x-r*2,y-r*2,r*4,r*4);c.restore()}
function punch([x,y,r,ice],n){
 if(painted2()&&!ice)return gouge(x,y,r,ruins[n])
 if(ice){let g=(j,k)=>map[k*W+j]===4;return spike(x,y,r,(j,k)=>{if(!g(j,k))return;let edge=!solid(j-2,k)||!solid(j+2,k)||!solid(j,k-2),q=(j-x)*1.4+(y-k)*.3;rect(j,k,1,1,edge?'#2f6d8c':q<-6?'#f2fdff':q<8?'#a9e6f7':'#6cc0dc')})}
 // Lubang ledakan. Hanya bagian sekitarnya yang digambar ulang.
 if(!G.map){for(let j=Math.max(0,Math.ceil(y-r));j<=Math.min(H-1,y+r);j++){let w=Math.sqrt(r*r-(y-j)**2),a=Math.ceil(x-w);c.clearRect(a,j,Math.floor(x+w)+1-a,1)}scar(x,y,r);return bare(x,y,r)}
 for(let j=Math.max(0,Math.ceil(y-r));j<=Math.min(H-1,y+r);j++){let w=Math.sqrt(r*r-(y-j)**2),a=Math.ceil(x-w);c.clearRect(a,j,Math.floor(x+w)+1-a,1)}
 scar(x,y,r);bare(x,y,r)}
// Pilar yang kena ledakan digambar lagi utuh.
function bare(x,y,r){let R=r+16;for(let j=Math.max(0,Math.floor(y-R));j<=Math.min(H-1,y+R);j++)for(let i=Math.max(0,Math.floor(x-R));i<=Math.min(W-1,x+R);i++)if(map[j*W+i]===5)pillar(i,j)}
// Bekas ledakan: tepi bergerigi, lapisan gosong yang memudar, dan retakan pendek. Hanya warna, bentuk tanah untuk peluru tidak berubah.
// Warna lapisan dalam per map, dan warna bekas khusus senjata (Bebek gosong, Mochi es, Volt sambaran).
const CORE=[['#8c4451','#5a2f4c'],['#5fb6cf','#2f6d8c'],['#a9774a','#6b4430'],['#6f5f96','#3f3560'],['#f0b27a','#b5695a']],BURN={1:'#ff7a3c',4:'#c9f6ff',5:'#ffe664'}
function scar(x,y,r){
 let [warm,deep]=CORE[G.map],who=scars[[G.seed,x,y,r].join()],hot=BURN[who],n=11,rim=Array.from({length:n},(_,i)=>3+rand(x+i*7.3+r)*6),R=r+13
 for(let j=Math.floor(y-R);j<=y+R;j++)for(let i=Math.floor(x-R);i<=x+R;i++){if(!solid(i,j))continue
 let d=Math.hypot(i-x,j-y)-r,q=(Math.atan2(j-y,i-x)/6.2832+1)%1*n,e=rim[Math.floor(q)]*(1-q%1)+rim[Math.ceil(q)%n]*(q%1)
 if(d<2)rect(i,j,1,1,hot&&rand(i*3+j)>.45?hot:'#1d1430')
 else if(d<e)rect(i,j,1,1,rand((i>>1)*17+(j>>1))>.55?warm:deep)
 else if(d<e+4&&rand(i+j*13)>.5)rect(i,j,1,1,'#1d143099')}
 for(let k=0;k<5;k++){let a=rand(x*3+k)*6.283,px=x+Math.cos(a)*(r+4),py=y+Math.sin(a)*(r+4);for(let s=0;s<9+rand(y+k)*9;s++){a+=(rand(x+s*5+k)-.5)*.9;px+=Math.cos(a)*1.5;py+=Math.sin(a)*1.5;if(solid(px,py))rect(Math.floor(px),Math.floor(py),2,2,hot&&who===5?hot:'#1d1430')}}}
// Bongkahan tanah: diambil dari warna tanah yang benar-benar hancur, terlempar, memantul sekali, lalu hilang.
let chunks=[],scars={}
// Bahan tanah: jembatan tipis tiap map beda dari daratannya. Menentukan bunyi pecahnya.
const stuff=(x,y)=>{let m=MAPS[G.map].id,thin=!deep(G,x);return m==='port'?(thin?'kayu':'karang'):m==='neon'?(thin?'kaca':'genteng'):m==='aurora'?(thin&&y>H*.55?'tulang':'es'):m==='cake'?(thin?'wafer':'krim'):'batu-lava'}
const BAHAN={bara:['batu-lava'],aurora:['es','tulang'],port:['kayu','karang'],neon:['kaca','genteng'],cake:['wafer','krim']}
const CRACK={kaca:()=>{for(let j=0;j<6;j++)tone(2100+Math.random()*2600,1500,.12+Math.random()*.2,'triangle',j*.035,.05)},kayu:()=>{for(let j=0;j<3;j++)tone(420-j*70,120,.06,'square',j*.05,.07)},es:()=>{for(let j=0;j<3;j++)tone(1700+j*420,900,.09,'triangle',j*.04,.04)},tulang:()=>{for(let j=0;j<2;j++)tone(760,340,.05,'square',j*.06,.05)}}
function spill(x,y,time,vx,vy,s){let q;try{q=ground.getContext('2d').getImageData(clamp(Math.floor(x),0,W-1),clamp(Math.floor(y),0,H-1),1,1).data}catch{return}if(q&&q[3]>200)chunks.push({sx:x,sy:y,x,y:y-6,vx,vy,s,col:'rgb('+q[0]+','+q[1]+','+q[2]+')',a:Math.random()*6,at:time,life:500+Math.random()*500})}
function burst(b,time){
 let g=ground.getContext('2d'),r=Math.ceil(b.radius),x0=Math.max(0,Math.floor(b.x-r)),y0=Math.max(0,Math.floor(b.y-r)),w=Math.min(W-x0,2*r),h=Math.min(H-y0,2*r);if(w<1||h<1)return
 let px;try{px=g.getImageData(x0,y0,w,h).data}catch{return}
 let kind=stuff(b.x,b.y),any=false;for(let k=3;k<px.length&&!any;k+=404)any=px[k]>200;if(any&&!b.quiet)CRACK[kind]?.()
 let n=Math.min(46,Math.round(b.radius*.9));for(let i=0;i<n*3&&n>0;i++){let u=Math.floor(Math.random()*w),v=Math.floor(Math.random()*h),k=(v*w+u)*4;if(!px||px[k+3]<200)continue;n--
 let dx=x0+u-b.x,dy=y0+v-b.y,sp=1.5+Math.random()*4.5;chunks.push({sx:x0+u,sy:y0+v,x:x0+u,y:y0+v,vx:dx/r*sp*(b.push<0?-.5:1),vy:-Math.abs(sp)*(.7+Math.random()*.7)+dy/r,s:3+Math.random()*6,col:'rgb('+px[k]+','+px[k+1]+','+px[k+2]+')',a:Math.random()*6,at:time,life:700+Math.random()*700})}
 if(chunks.length>260)chunks.splice(0,chunks.length-260)}
// Sisa tanah yang kehilangan pegangan: jatuh sebagai bongkahan, warnanya dari tanah yang masih tergambar.
function crumble(time){if(!rubble.length)return;let g=ground.getContext('2d'),n=Math.min(40,6+rubble.length/40);for(let i=0;i<n;i++){let p=rubble[Math.floor(Math.random()*rubble.length)],x=p%W,y=(p-x)/W,q;try{q=g.getImageData(x,y,1,1).data}catch{return}if(!q||q[3]<200)continue
 chunks.push({sx:x,sy:y,x,y,vx:(Math.random()-.5)*1.4,vy:Math.random()*1.2,s:4+Math.random()*7,col:'rgb('+q[0]+','+q[1]+','+q[2]+')',a:Math.random()*6,at:time,life:900+Math.random()*700})}}
let chunkAt=0,hits=[],late=[] // late = tulisan akhir, digambar paling atas
// Serpihan: potongan bersudut dari lukisan tanah di titik asalnya.
function shard({s,col,sx,sy},f){if(s>5.5){let im=pic('tanah/serpihan-'+stuff(sx,sy)+'.webp'),w=s*3.6;if(im.ok)return sheet(im,8,Math.floor(rand(sx*5+sy)*8),48,48,-w/2,-w/2,w,w)}
 let z=s*1.5,q=[[-.5,-.2],[-.1,-.5],[.5,-.25],[.4,.4],[-.25,.5]],way=o=>{c.beginPath();q.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x*z*o,y*z*o));c.closePath()}
 c.fillStyle='#1d1430';way(1.25);c.fill();c.fillStyle=col;way(1);c.fill();if(pure&&painted2()){way(1);c.clip();c.drawImage(pure,clamp(Math.round(sx-z/2),0,W-z),clamp(Math.round(sy-z/2),0,H-z),z,z,-z/2,-z/2,z,z)}}
function drawChunks(time){let k=Math.min(3,(time-chunkAt)*.06);chunkAt=time
 chunks=chunks.filter(p=>{let f=(time-p.at)/p.life;if(f>=1||f<0)return false
 p.vy+=.26*k;let ny=p.y+p.vy*k;if(p.vy>0&&solid(p.x,ny)){if(p.hit)p.vx=p.vy=0;else{p.hit=1;p.vy*=-.35;p.vx*=.5}ny=p.y}
 p.x+=p.vx*k;p.y=ny;p.a+=p.vx*.08*k;c.save();c.globalAlpha=Math.min(1,(1-f)*3);c.translate(p.x,p.y);c.rotate(p.a);shard(p,f);c.restore();return true})}
const lorong=layer(1,1)
// Galian Pandan: lorong gelap di belakang jangkar, dan permukaan tanah asli yang terangkat mulus lalu turun lagi.
function burrow(t,time){let F=film.frames,E=[],now=Math.min(t,F.length-1);for(let j=Math.max(0,t-70);j<=now;j++)F[j].forEach((z,n)=>{if(z[6])(E[n]??=[]).push([z[0],z[1],t-j])})
 for(let P of E){if(!P||P.length<2)continue
  // Lorong: gambar isi tanah (inner) yang digelapkan, dipotong ke tanah yang masih ada.
  let X0=Math.max(0,Math.floor(Math.min(...P.map(p=>p[0]))-20)),Y0=Math.max(0,Math.floor(Math.min(...P.map(p=>p[1]))-20)),w=Math.min(W,Math.ceil(Math.max(...P.map(p=>p[0]))+20))-X0,h=Math.min(H,Math.ceil(Math.max(...P.map(p=>p[1]))+20))-Y0,im=painted2()&&art2('inner')
  if(w>0&&h>0){if(lorong.width<w||lorong.height<h){lorong.width=Math.max(w,lorong.width);lorong.height=Math.max(h,lorong.height)}
   let g=lorong.getContext('2d');g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,lorong.width,lorong.height);g.lineCap='round';g.strokeStyle='#000'
   for(let j=1;j<P.length;j++){let q=1-P[j][2]/70,[a,b]=P[j-1],[d,e]=P[j];if(q<=0||Math.hypot(d-a,e-b)>60)continue;g.lineWidth=22*Math.min(1,q*1.6);g.beginPath();g.moveTo(a-X0,b-Y0);g.lineTo(d-X0,e-Y0);g.stroke()}
   g.globalCompositeOperation='source-atop';if(im&&im.ok)for(let u=-(X0%512);u<w;u+=512)for(let v=-(Y0%512);v<h;v+=512)g.drawImage(im,u,v);g.globalAlpha=.5;g.fillStyle='rgb('+theme().rim+')';g.fillRect(0,0,w,h);g.globalAlpha=1
   g.globalCompositeOperation='destination-in';g.drawImage(ground,-X0,-Y0);c.drawImage(lorong,0,0,w,h,X0,Y0,w,h)}
  // Tinggi gundukan per kolom 3 piksel: naik cepat saat jangkar lewat, turun pelan, melebar halus ke samping.
  let hump={},rapat=P.flatMap(([x,y,a],j)=>{let o=P[j+1],n=o&&Math.hypot(o[0]-x,o[1]-y)<60?Math.ceil(Math.abs(o[0]-x)/2)||1:1;return Array.from({length:n},(_,i)=>o?[x+(o[0]-x)*i/n,y+(o[1]-y)*i/n,a-i/n]:[x,y,a])});for(let [x,y,age] of rapat){let up=age<7?Math.sin(age/7*Math.PI/2):Math.cos(Math.min(1,(age-7)/60)*Math.PI/2);for(let v=-24;v<=24;v+=2){let k=Math.round((x+v)/2),h=13*up*Math.cos(v/25*Math.PI/2)**2;let z=hump[k]??=[0,1e9,99];if(h>z[0]){z[0]=h;z[2]=age}if(Math.abs(v)<13)z[1]=Math.min(z[1],y)}}
  for(let k in hump){let [h,y,age]=hump[k],X=k*2;if(y>1e8)y=hump[k-6]?.[1]<1e8?hump[k-6][1]:hump[+k+6]?.[1]??1e9;if(y>1e8)continue;if(h<.6||X<2||X>W-4)continue;let top=Math.floor(y);while(top>y-170&&solid(X,top))top--;if(y-top<4||y-top>=170)continue;top++;let tebal=Math.min(30,Math.floor(y-top-10));if(tebal<5)continue;c.drawImage(ground,X,top-2,2,tebal,X,top-2-h,2,tebal+h)}
  // Tanah terlempar dan debu di atas kepala jangkar.
  let [x,y,age]=P.at(-1);if(!age&&t!==lastFrame){let top=Math.floor(y);while(top>y-170&&solid(x,top))top--;if(y-top<170)for(let n=0;n<3;n++)spill(x+(Math.random()-.5)*26,top+4,time,(Math.random()-.5)*2.6,-1.6-Math.random()*2.4,2+Math.random()*4)}}}
// painted/done: tanah dan lubang yang sudah ada di kanvas, supaya tiap tembakan cukup menggambar lubang barunya.
let painted='',done=[]
function paint(){
 if(dirty==='all'&&painted===built&&done.length<=applied.length&&done.every((h,i)=>h===applied[i]))dirty=applied.slice(done.length).map(h=>h.split(',').map(Number))
 let m=MAPS[G.map],tex=painted2()?[art2('terrain'),art2('inner')]:m.id==='bara'?[]:[0,1].map(v=>pic('maps/'+m.id+'-'+v+'.png'))
 if(tex.some(t=>!t.ok)){if(dirty==='all')return}
 c=ground.getContext('2d')
 if(dirty==='all'){
 if(ground.width!==W||ground.height!==H){ground.width=W;ground.height=H}
 c.clearRect(0,0,W,H);c.imageSmoothingEnabled=false
 if(!G.map&&!painted2()){let now=map;map=fresh;soil(0,W);map=now}
 else{if(painted2())stamp();else for(let p of plan(G).list)for(let x=p.l;x<=p.r;x++){let t=tex[p.v],[a,b]=slab(G,m,p,x),row=PROFILE[m.id][p.v][Math.min(63,Math.floor(column(p,x)*64))],h=row[1]>row[0]?(b-a)*100/(row[1]-row[0]):p.h
 c.drawImage(t,Math.min(t.naturalWidth-1,column(p,x)*t.naturalWidth),0,1,t.naturalHeight,x,a-h*row[0]/100,1,h)}
 for(let i=0;i<map.length;i++)if(fresh[i]>1&&!(fresh[i]===5&&painted2()))chunk(i%W,Math.floor(i/W),fresh[i])}
 applied.forEach((h,n)=>punch(h.split(',').map(Number),n))
 }else dirty.forEach((h,n)=>punch(h,applied.length-dirty.length+n))
 dirty=[];painted=built;done=applied.slice();c=ctx
}
// Gambar ultimate tiap karakter, dimuat lebih dulu begitu karakternya ikut main.
const ULTPICS={0:['mark','claw'],1:['lava'],2:['void','coco'],3:['wave'],5:['cloud','bolt'],7:['cage'],8:['bill'],10:['moon','drop','splash'],11:['stage','rocket','rice','mic','ajudan','antek','slam','shout','dance','glasses']}
for(let k of ['dmg-putih','dmg-emas','txt-hit','txt-total','txt-perfect','txt-ko','txt-nabrak'])pic('efek/'+k+'.webp')
// Angka damage dan tulisan pertarungan dari gambar. y = garis bawah tulisan. Selama gambarnya belum termuat, false (pemanggil memakai label biasa).
const TXT={hit:[1,192,80],total:[1,224,80],perfect:[6,448,128],sudden:[6,576,128],ko:[1,224,112],nabrak:[1,288,80]}
function words(list,x,y,h){ // list: nama di TXT, atau ['emas'|'putih', angka]
 let parts=[];for(let q of list){if(Array.isArray(q)){let im=pic('efek/dmg-'+q[0]+'.webp');if(!im.ok)return false;for(let ch of String(q[1]))parts.push([im,ch==='−'?10:+ch,48,64,h*.6,h,0])}
 else{let [k,f=0]=q.split(':'),im=pic((k==='sudden'?'final':'efek')+'/txt-'+k+'.webp'),m=TXT[k];if(!im.ok)return false;let H=h*(m[2]>80?1.15:1.08);parts.push([im,+f,m[1],m[2],H*m[1]/m[2],H,1])}}
 let w=parts.reduce((s,p)=>s+p[4],0),at=x-w/2;c.imageSmoothingEnabled=true
 for(let [im,f,sw,sh,dw,dh,t] of parts){let over=t?0:dw*.125;c.drawImage(im,f*sw,0,sw,sh,at-over,y-dh,dw+2*over,dh);at+=dw}
 c.imageSmoothingEnabled=false;return true}
function sheet(im,n,f,w,h,x,y,sw,sh){if(im.ok)c.drawImage(im,Math.min(n-1,Math.max(0,f))*w,0,w,h,x,y,sw,sh)}
// Penunjuk arah: satu tanda > yang mengambang di depan laras. Saat tenaga ditahan jadi tiga, terisi dari dalam ke luar. Tidak menunjukkan lintasan.
// Busur = rentang sudut yang bisa dipakai. Tanda oranye = arah tembakan terakhir pemain ini.
let arc=true,shots=[]
// Bidikan: busur dan tanda > tipis supaya mobil dan medan tetap terlihat. Busur terang saat sudut diubah, lalu meredup.
let aimKey='',aimAtTime=-1e9
function meter(o){
 let [x,y]=pivot(o),deg=aim(o),[lo,hi]=ANG[o.id],q=-deg*Math.PI/180,p=o.p/100,key=[G.n,G.turn,o.a,o.d].join(),R=60
 if(key!==aimKey){aimKey=key;aimAtTime=now()}
 let glow=clamp(1-(now()-aimAtTime-900)/500,.35,1)
 c.save();c.translate(x,y);c.scale(o.d,1);c.lineCap=c.lineJoin='round'
 if(arc&&!charge){let s=deg-o.a,rad=v=>-(v+s)*Math.PI/180,ring=(a,b,w,col)=>{c.beginPath();c.arc(0,0,R,rad(b),rad(a));c.lineWidth=w;c.strokeStyle=col;c.stroke()},tick=(a,n,w,col)=>{c.beginPath();c.moveTo(Math.cos(a)*(R-n),Math.sin(a)*(R-n));c.lineTo(Math.cos(a)*(R+n),Math.sin(a)*(R+n));c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 c.globalAlpha=glow;ring(lo,hi,3,'#0a102270');ring(lo,hi,1,'#ffffffa0')
 // Hijau = sudut yang hampir bebas angin (diukur di jarak 600 piksel). Lulu, Mochi, Kang Uru ringan jadi tidak punya; Oyen dan Volt bebas di semua sudut.
 let calm=[0,5].includes(o.id)?hi:[4,7,9].includes(o.id)?-99:Math.min(hi,35-s);if(calm>lo)ring(lo,calm,1.8,'#7dffb0')
 let old=shots[G.turn];if(old?.[0]===G.seed){let a=-old[1]*Math.PI/180;tick(a,5,4,'#0a1022b0');tick(a,4,2,'#ffb03c')}
 c.globalAlpha=1}
 c.rotate(q)
 for(let j=0;j<(charge?3:1);j++){let at=R+13+j*11,fill=clamp(p*3-j,0,1),chev=(w,col)=>{c.beginPath();c.moveTo(at-3.5,-6);c.lineTo(at+3.5,0);c.lineTo(at-3.5,6);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 chev(5,'#0a1022c0');chev(2.4,charge?'#8c86a3':'#fff')
 if(charge&&fill){c.save();c.beginPath();c.rect(at-6,-10,12*fill,20);c.clip();chev(2.4,p>.8?'#ff5a3c':'#ffb03c');c.restore()}}
 c.restore()
 // Angka digeser sejauh setengah lebarnya supaya tidak menimpa tanda >.
 let txt=deg+'°'+(charge?' · '+o.p+'%':o.a>=hi?' max':o.a<=lo?' min':''),far=charge?106:84,half=txt.length*4
 label(txt,clamp(x+Math.cos(q)*(far+half)*o.d,cam.x+half+6,cam.x+VW-half-6),Math.max(cam.y+18,y+Math.sin(q)*far+5),'#fff',12.5)
}
// Reaksi kena, beda per senjata penembak. Hanya tampilan, tidak mengubah aturan. RX = [goyang, miring, lompat] mobil yang kena.
let kena=[]
const RX=[[9,.18,18],[10,.12,30],[4,.7,8],[14,.1,20],[1,.02,4],[12,.06,10],[5,.3,62],[4,.14,44],[6,.2,16],[7,.55,28],[6,.12,12],[10,.3,30]]
const TINT={1:'sepia(1) saturate(5) hue-rotate(-35deg)',4:'sepia(1) saturate(4) hue-rotate(155deg) brightness(1.25)',5:'invert(1)'}
// Strip 8 frame 192x192, pusat mobil di (96,104). Dua frame muncul cepat, puncaknya ditahan, lalu menghilang.
const react=(id,x,y,k)=>sheet(pic('kena/'+id+'.webp'),8,beatAt([80,90,250,250,250,230,190,160],k),192,192,x-80,y-87,160,160)
// ---- Rasa pukulan. Semuanya hanya tampilan, hasil tembakan sudah dihitung di resolve.
const calm=!!globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches
// Panggung satu tembakan: tahan lebih lama kalau besar, dan slow motion plus zoom kalau ini KO penutup ronde.
function stage(f){let fell=f.end.units.map((u,i)=>!u.hp&&G.units[i].hp>0),big=!f.ss&&f.damage.some((d,i)=>i!==G.turn&&d>=pas(f.id)*heat()),last=fell.lastIndexOf(true)
 f.got={};f.big=big;f.final=last>=0&&new Set(f.end.units.filter(u=>u.hp).map(u=>u.tm)).size<2;f.hold=f.final?96:big||last>=0?60:36
 if(f.final){let k=Math.max(-1,...f.blasts.filter(b=>b.on?.some(q=>q[0]===last)).map(b=>b.t));if(k<0)k=f.frames.length-1;f.victim=last;if(!calm)f.slow=[Math.max(0,k-12),k+14]}}
// Waktu nyata ke nomor frame. Di dalam f.slow jalannya sepertiga.
function frameOf(time){let raw=Math.max(0,(time-film.start)*.06),s=film.slow;if(!s||raw<=s[0])return raw;let len=(s[1]-s[0])*3;return raw<s[0]+len?s[0]+(raw-s[0])/3:raw-len+s[1]-s[0]}
let shock=null
const jolt=(d,time)=>{if(!calm&&d>=150)shock={at:time,amp:Math.min(13,3+d/MAXHIT*8)}}
// Bar HP dua lapis: warna turun saat kena, lapisan putih menyusul pelan.
let bars=[]
function barFx(time,t){let rows=$('roster').querySelectorAll?.('.unit'),done=film&&t>=film.frames.length
 bars.length=G.units.length
 G.units.forEach((u,i)=>{let hp=!film?u.hp:done?film.end.units[i].hp:Math.max(i===G.turn||film.got[i]>=u.hp?1:0,u.hp-(film.got[i]||0)),b=bars[i]
 if(!b||b.key!==G.seed)b=bars[i]={key:G.seed,now:hp,ghost:hp,at:-1e9,last:time}
 if(hp<b.now)b.at=time;b.now=hp;if(b.ghost<hp)b.ghost=hp
 if(b.ghost>hp&&time-b.at>420)b.ghost=Math.max(hp,b.ghost-Math.max(1.2,(b.ghost-hp)*.09)*Math.min(4,(time-b.last)/16));b.last=time
 let el=rows?.[i]?.querySelector('.hp');if(el){el.children[0].style.width=b.ghost/HPMAX*100+'%';el.children[1].style.width=hp/HPMAX*100+'%';let n=rows[i].querySelector('b'),v=String(hp||'KO');if(n&&n.textContent!==v)n.textContent=v}})}
// Bar kecil di atas tanah, di bawah mobil yang baru kena.
function hpTag(i,x,y,time){let b=bars[i];if(!b||time-b.at>1500&&b.ghost<=b.now)return;let w=74,at=k=>round(w*k/HPMAX);rect(x-w/2-3,y+7,w+6,12,'#211938');rect(x-w/2,y+10,w,6,'#4a3f6b');rect(x-w/2,y+10,at(b.ghost),6,'#fff');rect(x-w/2,y+10,at(b.now),6,b.now>HPMAX*.3?'#7df07d':'#ff5a4a')}
// Strip badan yang bergerak: [jumlah frame, frame per detik]. Karakter tanpa strip memakai gambar diam.
const ANIM={10:['idle','drive','fire','win'],11:['idle','drive','fire','win']},BEAT={idle:[8,8],drive:[8,14],fire:[6,16],win:[8,10]}
// Posisi di aturan pindah 12 piksel sekaligus. Di layar mobilnya meluncur halus ke sana, termasuk miringnya.
let glides=[]
function glide(o,i,time){let g=glides[i],s=slope(o)*o.d
 if(film||!g||g.key!==G.seed||Math.hypot(o.x-g.x,o.y-g.y)>70){glides[i]=film?null:{key:G.seed,x:o.x,y:o.y,s,at:time};return {x:o.x,y:o.y,s}}
 let k=1-Math.exp(-clamp(time-g.at,0,64)/55);g.at=time;for(let [n,v] of [['x',o.x],['y',o.y],['s',s]])g[n]=Math.abs(v-g[n])<.3?v:g[n]+(v-g[n])*k
 return g}
function unit(o,i,time,t){
 if(!o.hp)return
 let at=film?.moves?.length&&spotAt(o,i,t);if(at)o={...o,...at}
 let real=o,g=glide(o,i,time);if(!film)o={...o,x:g.x,y:g.y}
 let col=colorOf(o),a=o.a*Math.PI/180,shake=0,tilt=0,dy=0,high=HIGH[o.id],dizzy=0,kick=0,tiny=1
 if(film&&i===G.turn&&intro()){let k=1-(film.start-now())/INTRO;shake=Math.sin(time*.09)*4*k;dy=-14*Math.abs(Math.sin(k*9))
 for(let j=0;j<14;j++){let a=j*.9+time/160,r=70*(1-(time/700+j/14)%1);rect(o.x+Math.cos(a)*r,o.y-28+Math.sin(a)*r,4,4,j%2?'#ffe664':col)}}
 else if(film&&i===G.turn&&t<14)kick=-6*(1-t/14)*(t<2?t/2:1)
 if(film&&t>=film.frames.length){let end=film.end.units[i],f=clamp((t-film.frames.length)/32,0,1)
 if(film.heal&&i===G.turn){let h=film.heal;late.push(()=>label('+'+h+' HP',clamp(o.x,cam.x+60,cam.x+VW-60),o.y-88-f*30,'#7df07d',24*(1+.4*Math.max(0,1-f*6))))}
 if(film.damage[i]||!end.hp){let [g,r,j]=RX[film.id]||[7,.24,26];shake=Math.sin(f*31)*g*(1-f);tilt=Math.sin(f*12)*r*(1-f);dy=-j*Math.sin(f*Math.PI);dizzy=film.damage[i]>=125
 let n=film.count?.[i]||0,sum=film.damage[i],big=sum>=pas(film.id)*heat()&&i!==G.turn&&!film.ss;late.push(()=>{let ko=!end.hp,run=clamp((t-film.frames.length)/16,0,1),pop1=(1+.35*Math.max(0,1-f*7))*(.85+.6*Math.min(1,sum/MAXHIT));sum=round(sum*(1-(1-run)**3));if(!words(end.y>H?['ko']:[...(big||n>1?['total']:[]),['emas','−'+sum],...(ko?['ko']:[])],clamp(o.x,cam.x+110,cam.x+VW-110),o.y-84-f*28,(big?34:28)*pop1))label(end.y>H?'KO!':(big||n>1?'TOTAL ':'')+'−'+sum,o.x,o.y-92-f*28,big?'#ffb03c':'#ffdf7a',big?30:24)
 if(film.over?.[i]>=150)label('OVERKILL! +'+film.over[i],clamp(o.x,cam.x+150,cam.x+VW-150),o.y+56,'#ff5a4a',30*(1+.8*Math.max(0,1-f*6)))
 if(film.slam?.[i]&&!words(['nabrak',['putih','−'+film.slam[i]]],o.x,o.y-58-f*28,20))label('NABRAK! −'+film.slam[i],o.x,o.y-66-f*28,'#ff9d8c',17)
 if(big&&!words(['perfect:'+Math.min(5,Math.floor(f*9))],clamp(o.x,cam.x+130,cam.x+VW-130),o.y-122-f*28,58))label('PERFECT!',clamp(o.x,cam.x+90,cam.x+VW-90),o.y-124-f*28,'#8dffe9',22+6*Math.max(0,1-f*5))})}
 if(film.tele&&i===G.turn){tiny=Math.abs(1-2*f);if(f>=.5){o={...o,x:end.x,y:end.y}}}
 let shift=(end.x-o.x)*f;dy+=(end.y-o.y)*f*f;shake+=shift}
 else if(hurt[i]>now())dizzy=1
 c.save();c.translate(o.x+shake+kick*o.d,o.y+dy);c.rotate(tilt);c.scale(o.d*tiny,tiny);c.rotate(-(film?slope(o):g.s*o.d)*Math.PI/180)
 let rk=kena[i],ra=rk?(time-rk.at)/1500:1;if(ra>=0&&ra<.09)c.filter='brightness(260%)';else if(ra>=0&&ra<1&&TINT[rk.id]&&(rk.id!==5||Math.floor(time/70)%2))c.filter=TINT[rk.id]
 // Ultimate siap: mobil menyala berdenyut dengan warna karakternya.
 if(o.ss>=100){c.shadowColor=heroes[o.id][2];c.shadowBlur=16+10*Math.sin(time/170)}
 let shotAt=film&&i===G.turn&&!intro()&&t<24,pose=!ANIM[o.id]?'':shotAt?'fire':!film&&(Math.abs(real.x-g.x)>1.5)?'drive':over()&&!film?'win':'idle',strip=pose&&pic('anim/'+pose+'-'+o.id+'.webp')
 for(let q=0;q<(o.ss>=100?3:1);q++)if(strip?.ok){let [n,v]=BEAT[pose];sheet(strip,n,shotAt?Math.floor(t/4):Math.floor(time*v/1000+i*3)%n,210,155,-43,-61.5,86,63.5)}else if(pics[o.id*3].ok)c.drawImage(pics[o.id*3],-43,-high,86,high)
 c.shadowBlur=0
 c.translate(PX[o.id],-PY[o.id]);c.rotate(-a);let hh=GUN[o.id],[gx,gy]=GRIP[o.id]||[7,hh/2]
 if(pics[o.id*3+1].ok)c.drawImage(pics[o.id*3+1],-gx,-gy,46,hh)
 if(film&&i===G.turn&&t<8&&!intro()){let im=efek('muzzle',o.id);sheet(im.ok?im:FX.muzzle,4,Math.floor(t/2),128,128,36,-28,56,56)}
 c.restore()
 if(dizzy)sheet(FX.dizzy,4,Math.floor(time/100)%4,128,128,o.x+shake-26,o.y+dy-high-32,52,52)
 if(ra>=0&&ra<1)react(rk.id,o.x+shake,o.y+dy-28,ra)
 if(o.sh){c.beginPath();c.arc(o.x+shake,o.y+dy-28,46,0,7);c.lineWidth=3;c.strokeStyle='#8fe9ff';c.fillStyle='#8fe9ff2b';c.fill();c.stroke()}
 if(o.ss>=100&&!film)for(let j=0;j<12;j++){let p=(time/1100+j*.37)%1,s=3+j%3*2;c.globalAlpha=1-p;rect(o.x-40+(j*29)%82,o.y+4-p*82,s,s*1.6,j%3?heroes[o.id][2]:'#fff');c.globalAlpha=1}
 if(pops[i]?.until>now()){if(pops[i].e>=0)sheet(pic('lobi/olin.webp'),6,pops[i].e,160,160,o.x-32,o.y-high-(i===G.turn&&!film?48:30)-78,64,64);label(pops[i].txt,o.x,o.y-high-(i===G.turn&&!film?48:30),'#fff',17)}
 if(!film){label(nameOf(i),o.x,o.y-high-10,col,15)
 if(i===G.turn&&!over()&&playing){for(let j=0;j<7;j++)rect(o.x-7+j,o.y-high-34+j+Math.sin(time/180)*3,15-j*2,2,'#ffe664')
 if(mine())meter(real)}}
}
// Kamera mengunci peluru, menahan sebentar di titik ledakan, lalu ke pemain yang giliran.
// Geser layar atau klik peta kecil untuk melihat-lihat; kamera diam di sana sampai pemain bergerak, membidik, atau giliran berganti.
function aimCam(t,snap){
 let x,y,f=film&&(film.frames[Math.min(t,film.frames.length-1)]||[]).filter(Boolean),core=f&&f.filter(b=>!b[3])
 if(core?.length)f=core
 if(G.n!==lastN){lastN=G.n;turnAt=performance.now();if(playing&&!over()&&(room?mine():G.n))play('turn',.28);if(!grab)look=null}
 if(film&&t>=film.frames.length-1&&film.blasts.length){let b=film.blasts.at(-1);x=b.x;y=b.y}
 else if(film&&!f?.length&&film.blasts.some(b=>b.t<=t)){let b=film.blasts.filter(b=>b.t<=t).at(-1);x=b.x;y=b.y}
 else if(f?.length){x=f.reduce((s,b)=>s+b[0],0)/f.length;y=f.reduce((s,b)=>s+b[1],0)/f.length}
 else{let u=active();x=u.x+u.d*90;y=u.y-90}
 if(film)rest=t>=film.frames.length-1?{x,y,until:now()+700}:null;else if(rest?.until>now()){x=rest.x;y=rest.y}
 if(look&&!film){x=look.x;y=look.y}
 x=clamp(x-(VW>>1),0,W-VW);y=clamp(y-VH/2,film?-1500:-60,H-VH+DOCK);let k=snap?1:film?.28:look?.5:.09
 cam.x+=(x-cam.x)*k;cam.y+=(y-cam.y)*k}
// Latar berlapis: [nama, lebar, tinggi, tempat kaki]. Makin dekat makin cepat ikut kamera. Lapisan menempel di dasar.
const DEPTH=[['bg-1',.2],['bg-2',.45],['bg-3',.8]],CREW={ // titik kaki di bg-3; 0 = cari sendiri dari gambar
 aurora:{loop:[[1318,612]],fans:[[575,0],[668,0],[1400,0]]},bara:{loop:[[1644,329]],fans:[[54,379],[324,301],[1370,220]]},port:{loop:[[1644,313]],fans:[[54,240],[324,181],[1370,220]]},
 neon:{loop:[[1489,202]],fans:[[158,174],[364,186],[1320,194]]},cake:{loop:[[1644,335]],fans:[[54,356],[324,301],[1370,300]]}}
let fansMood=null,snowX=0,snowAt=0,perch={}
// Tinggi pijakan penonton: titik teratas lapisan bg-3 di kolom itu.
function perchAt(im,x){let k=G.map+'.'+x;if(perch[k]==null){let d=layer(1,im.naturalHeight),q=d.getContext('2d');q.drawImage(im,-x,0);let a=q.getImageData(0,0,1,im.naturalHeight).data,y=0;while(y<im.naturalHeight-1&&a[y*4+3]<200)y++;perch[k]=y}return perch[k]}
function vista(){let time=performance.now(),tx=W>VW?cam.x/(W-VW):0,ty=H>VH?clamp(cam.y/(H-VH),0,1):1,far=0
 c.imageSmoothingEnabled=true
 for(let [k,v] of DEPTH){let im=art2(k);if(!im.ok)return false;let w=VW+640*v,h=VH+300*v,z=w/im.naturalWidth,ih=im.naturalHeight*z,x=-tx*(w-VW),y=h-ih-ty*(h-VH);if(k==='bg-1')y=Math.min(0,y);c.drawImage(im,x,y,w,ih);far={im,x,y,z}}
 c.imageSmoothingEnabled=false
 let {loop,fans}=CREW[MAPS[G.map].id],f=Math.floor(time/95),mood=fansMood&&time-fansMood.at<2600&&time>fansMood.at?fansMood.k:'idle'
 for(let [x,y] of loop)sheet(art2('loop'),8,f%8,96,96,far.x+x*far.z-26,far.y+y*far.z-52,52,52)
 fans.forEach(([x,y],i)=>sheet(art2('fan-'+mood),8,(f+i*3)%8,96,96,far.x+x*far.z-29,far.y+(y||perchAt(far.im,x))*far.z-54,58,58))
 let {fog,air,n,fall,rain}=theme(),g=c.createLinearGradient(0,VH*.35,0,VH);g.addColorStop(0,fog+'00');g.addColorStop(1,fog+'88');c.fillStyle=g;c.fillRect(0,0,VW,VH)
 // Salju, bara, hujan, atau taburan ikut angin, jadi arah angin terbaca dari layar.
 snowX+=(wind()*.028+.012)*Math.min(60,time-snowAt);snowAt=time
 for(let i=0;i<n;i++){let z=1+i%3,x=((rand(i*3)*VW+snowX*z*.7-cam.x*.25*z)%VW+VW)%VW,y=((rand(i*7)*VH+time*fall*z-cam.y*.25*z)%VH+VH)%VH;c.globalAlpha=.25+.2*z;if(rain)rect(x,y,1,rain+z*3,air[0]);else rect(x+Math.sin(time*.001+i)*5,y,z,z,air[i%air.length])}
 c.globalAlpha=1;return true}
// Warna: latar map lama dibuat lebih redup dan berkabut sekali saja, lalu disimpan. Tidak menambah kerja tiap frame.
const MIST={bara:'#3a2a6338',port:'#2c5a7e4d',neon:'#1a144040',cake:'#7d5a864d'},toned={}
function muted(im,id){let w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,k=id+w+(im.ok?1:0);if(toned[k])return toned[k]
 let el=layer(w,h),x=el.getContext('2d');x.filter='saturate(.68) brightness(.86)';x.drawImage(im,0,0);x.filter='none';x.fillStyle=MIST[id]||'#0f235030';x.fillRect(0,0,w,h);return toned[k]=el}
function scenery(){
 if(painted2()&&vista())return
 let m=MAPS[G.map],im=m.id==='bara'?bg:pic('maps/'+m.id+'-sky.jpg');if(m.id!=='bara'&&!im.ok)im=bg
 im=muted(im,m.id);let z=1.18;c.drawImage(im,-(W>VW?cam.x/(W-VW):0)*VW*(z-1),-(H>VH?Math.max(0,cam.y)/(H-VH):0)*VH*(z-1),VW*z,VH*z)}
// Tulisan giliran di tengah layar. HP, waktu, angin, dan cuaca ada di elemen HTML (sync dan clock).
let turnAt=0
function hud(){
 if(!due||!playing||film||over()||now()<omen)return
 let since=performance.now()-turnAt;if(room&&mine()&&since<1500){c.globalAlpha=clamp((1500-since)/300,0,1);label('YOUR TURN!',VW/2,VH*.4,'#ffd43b',Math.min(54,VW/9)*(1+Math.max(0,1-since/160)));c.globalAlpha=1}}
// Baris info: angin dan ramalan.
function strip(){let w=wind(),s=weather(),[ic,name]=SKY[s.k],n=sdAt(G)-G.n,t=k=>k+(k===1?' turn':' turns')
 $('wind').innerHTML='Wind '+(w?'<i class=gust style="--w:'+Math.abs(w)+';transform:scaleX('+(w<0?-1:1)+')"></i> ':'')+Math.abs(w)
 $('wind').ariaLabel='Wind '+Math.abs(w)+(w<0?' to the left':w>0?' to the right':'')
 $('sky').textContent=ic+' '+(s.on?name+', '+t(s.left)+' left':name+' in '+t(s.left))
 $('late').textContent=n<=0?'🔥 1.5x damage':n<=G.units.length?'🔥 Sudden death in '+t(n):''}
// ---- SUDDEN DEATH. Gambar dari art/final dipakai kalau namanya sudah ada di FINAL, kalau belum digambar dari kode.
const FINAL=['sd-skull','sd-fire','txt-sudden']
const finalPic=k=>FINAL.includes(k)&&pic('final/'+k+'.webp')
for(let k of FINAL)finalPic(k)
function laugh(){for(let j=0;j<7;j++){let h=250-j*17;tone(h*1.5,h*.8,.15,'sawtooth',.75+j*.21,.12);tone(h*.75,h*.4,.17,'square',.75+j*.21,.07)}tone(70,34,1.1,'triangle',0,.3);crash(1)}
// Api di tepi bawah layar dan warna merah selama sudden death.
function hell(time){let im=finalPic('sd-fire'),f=Math.floor(time/90)
 let g=c.createLinearGradient(0,VH*.45,0,VH);g.addColorStop(0,'#ff3a1c00');g.addColorStop(1,'#ff3a1c66');c.fillStyle=g;c.fillRect(0,0,VW,VH)
 if(im?.ok)for(let x=0,i=0;x<VW;x+=96,i++)sheet(im,6,(f+i)%6,128,96,x,VH-72,96,72)
 else for(let x=0;x<VW;x+=12){let h=16+14*Math.abs(Math.sin(x*.7+f*.55))+9*Math.sin(x*.21-f*.4);rect(x,VH-h,12,h,'#d8341c');rect(x+2,VH-h*.65,8,h,'#ff8a2e');rect(x+4,VH-h*.32,4,h,'#ffe07a')}}
// Peringatan: layar gelap, tengkorak koki muncul lalu ketawa. k = 0..1.
function doom(k,time){let a=clamp(k/.1,0,1)*clamp((1-k)/.1,0,1),z=clamp((k-.08)/.12,0,1),im=finalPic('sd-skull'),shake=k>.2&&k<.75?Math.sin(time*.06)*4:0,s=250*z*(1+.25*Math.max(0,1-Math.abs(k-.2)*14)),x=VW/2+shake,y=VH*.38
 c.globalAlpha=.84*a;rect(0,0,VW,VH,'#0b0612');c.globalAlpha=a
 let g=c.createRadialGradient(x,y,20,x,y,280);g.addColorStop(0,'#ff4a1c80');g.addColorStop(1,'#ff4a1c00');c.fillStyle=g;c.fillRect(0,0,VW,VH)
 let open=k>.2&&k<.82?Math.abs(Math.sin(time*.015)):0
 if(im?.ok)sheet(im,8,k>.2&&k<.82?Math.floor(time/75)%8:0,256,256,x-s/2,y-s/2,s,s)
 else if(s>1){c.save();c.translate(x,y-open*8);c.scale(s/250,s/250);let R=(a,b,w,h,q)=>{rect(a-5,b-5,w+10,h+10,'#211938');rect(a,b,w,h,q)}
 R(-44,54+open*24,88,26,'#e4d8c4');for(let j=0;j<6;j++)rect(-38+j*13,52+open*24,9,13,'#fffaed')
 R(-68,-34,136,76,'#fffaed');R(-46,38,92,20,'#fffaed');for(let j=0;j<6;j++)rect(-38+j*13,46,9,12,'#c9b9a4')
 for(let q of [-1,1]){rect(q*34-20,-14,40,34,'#211938');rect(q*34-9,-3,18,16,'#ff5a1c');rect(q*34-4,1,8,8,'#ffe07a');c.save();c.translate(q*34,-20);c.rotate(q*-.35);rect(-24,-6,48,10,'#211938');c.restore()}
 rect(-7,24,14,14,'#211938');R(-58,-66,116,30,'#fff');for(let [q,w,r] of [[-42,-88,30],[42,-88,30],[0,-98,36]])disc(q,w,r+5,'#211938');for(let [q,w,r] of [[-42,-88,30],[42,-88,30],[0,-98,36]])disc(q,w,r,'#fff');rect(-58,-66,116,8,'#d9d3ea');c.restore()}
 if(k>.24){let p=(k-.24)/.76,big=1+.6*Math.max(0,1-p*9);if(!FINAL.includes('txt-sudden')||!words(['sudden:'+Math.min(5,Math.floor(p*12))],VW/2,VH*.83,88))label('SUDDEN DEATH!',VW/2,VH*.79,'#ff6a3d',58*big)
 if(k>.38){label('1.5x damage. You burn at the start of every turn.',VW/2,VH*.9,'#ffe07a',19)}}
 c.globalAlpha=1}
// ---- CUACA. Pilar tornado dan force ikut dunia, satelit dan bulan menempel di langit layar. Yang baru diramalkan digambar tipis putus-putus.
let skyKey='',skyAt=-1e9
function pillarOf(time){let s=weather(),{x,k,on}=s;if(!playing||k>FORCE)return
 let top=Math.min(0,cam.y)-20,h=H-top,col=SKY[k][3]
 if(!on){c.globalAlpha=.4;for(let y=top-(time*.02%28);y<H;y+=28)for(let q of [-1,1])rect(x+q*COL-1,y,3,14,col);c.globalAlpha=1
  let y=cam.y+150;label(SKY[k][0]+' '+s.left,x,y,col,18);return}
 if(k===TORNADO){c.globalAlpha=.2;rect(x-COL,top,COL*2,h,col);for(let y=top,i=0;y<H;y+=15,i++){let a=time*.007+i*.55,w=COL*(.75+.25*Math.sin(i*.9+time*.002)),q=Math.sin(a)*w*.55;c.globalAlpha=.7;rect(x-w,y,w*2,3,'#4d93c4');c.globalAlpha=.95;rect(x+q-13,y-1,26,5,Math.cos(a)>0?'#fff':col)}}
 else{let p=.5+.5*Math.sin(time*.006);c.globalAlpha=.22+.12*p;rect(x-COL,top,COL*2,h,col);c.globalAlpha=.4;rect(x-COL*.45,top,COL*.9,h,'#fff3b0');c.globalAlpha=.9;for(let i=0;i<34;i++){let y=H-((time*.12+i*97)%h);rect(x-COL+4+rand(i*3)*(COL*2-10),y,4,12,i%2?'#fff':col)}for(let q of [-1,1])rect(x+q*COL-1,top,3,h,col)}
 c.globalAlpha=1}
function heaven(time){let {k,on}=weather();if(!playing||!on||k<THOR)return
 let x=VW*.29,y=66+Math.sin(time*.0012)*7
 if(k===THOR){c.save();c.translate(x,y);c.rotate(-.12);for(let [z,s] of [[4,'#211938'],[0,'#7fa8ff']]){rect(-62-z,-13-z,36+2*z,26+2*z,s);rect(26-z,-13-z,36+2*z,26+2*z,s)}for(let q of [-50,-38,38,50])rect(q-1,-13,2,26,'#3b56a8');for(let [z,s] of [[4,'#211938'],[0,'#e8ecff']])rect(-22-z,-20-z,44+2*z,40+2*z,s);disc(0,22,13,'#211938');disc(0,22,9,Math.sin(time*.008)>0?'#ff6a5a':'#ffd0c8');c.restore()}
 else{disc(x,y,46,'#d9d3ff30');disc(x,y,36,'#d9d3ff40');disc(x,y,28,'#fffbe8');disc(x-9,y-7,6,'#e2dcc4');disc(x+9,y+6,8,'#e2dcc4');disc(x+7,y-13,4,'#e2dcc4')}}
// Tulisan besar begitu cuacanya datang.
function herald(time){let s=weather(),key=G.seed+'.'+Math.floor(G.n/lap(G)),on=playing&&!film&&!over()
 if(on&&key!==skyKey){skyKey=key;skyAt=s.on?time:-1e9;if(s.on)for(let j=0;j<4;j++)tone(320+j*150,380+j*150,.13,'triangle',j*.09,.09)}
 if(film)skyAt=-1e9
 let f=(time-skyAt)/2600;if(f<0||f>=1||now()<omen)return
 let [ic,name,info,col]=SKY[s.k],k=Math.min(1,VW/560);c.globalAlpha=Math.min(1,f*10,(1-f)*5);rect(0,VH*.48,VW,86*k,'#0a1022d0');label(ic+' '+name.toUpperCase()+'!',VW/2,VH*.48+42*k,col,(34+18*Math.max(0,1-f*12))*k);label(info,VW/2,VH*.48+70*k,'#fff',15*k);c.globalAlpha=1}
let mini
function minimap(){
 if(W<=VW||SHOW)return;let k=Math.min(G.big?180:150,VW*.3)/W,x=VW-W*k-12,y=VH-DOCK-H*k-10
 c.globalAlpha=.82;mini={x,y,k};rect(x-2,y-2,W*k+4,H*k+4,'#0a1022');c.drawImage(ground,x,y,W*k,H*k);c.globalAlpha=1
 c.strokeStyle='#fff';c.lineWidth=1;{let top=Math.max(0,cam.y),h=cam.y+VH-top;if(h>0)c.strokeRect(x+cam.x*k+.5,y+top*k+.5,VW*k,h*k)}
 {let s=weather();if(playing&&s.k<THOR){c.globalAlpha=s.on?.85:.4;rect(x+(s.x-COL)*k,y,COL*2*k,H*k,SKY[s.k][3]);c.globalAlpha=1}}
 G.units.forEach((u,i)=>{if(u.hp){if(i===G.turn)disc(x+u.x*k,y+u.y*k-3,5,'#fff');disc(x+u.x*k,y+u.y*k-3,3,colorOf(u))}})}
// Kartu map digambar dari susunan pijakan yang dipakai di permainan.
const cards=MAPS.map((m,i)=>{let el=layer(240,125),own=SHAPE[m.id],sky=own?pic('map2/'+m.id+'/bg-1.webp'):i?pic('maps/'+m.id+'-sky.jpg'):null,whale=own&&pic('map2/'+m.id+'/bg-3.webp'),land=own&&pic('map2/'+m.id+'/terrain.webp'),tex=own?[whale,land]:i?[0,1].map(v=>pic('maps/'+m.id+'-'+v+'.png')):[]
 let draw=()=>{let x=el.getContext('2d'),g={map:i,big:0,seed:5};x.drawImage(sky||bg,0,0,240,125);if(own){x.drawImage(whale,0,12,240,102);x.drawImage(land,0,0,120,125);x.translate(240,0);x.scale(-1,1);x.drawImage(land,0,0,120,125);return}x.scale(240/SIZES[0].w,125/SIZES[0].h)
 for(let p of plan(g).list)for(let k=p.l;k<=p.r;k+=4){let [a,b]=slab(g,m,p,k),t=tex[p.v];if(t)x.drawImage(t,column(p,k)*(t.naturalWidth-3),0,3,t.naturalHeight,k,a,6,b-a);else{x.fillStyle='#713953';x.fillRect(k,a,6,b-a);x.fillStyle='#a5d94c';x.fillRect(k,a,6,18)}if(p.main&&deep(g,k)>12){let q=p.y-lift(g,p,k)+p.h*HARD;x.fillStyle=ROCK[i][1];x.fillRect(k,q,5,SIZES[0].h-q)}}}
 el.paint=()=>Promise.all([sky,...tex].filter(Boolean).map(im=>im.decode())).then(draw).catch(()=>{});return el})
// Pembuka SS ala game fighting: layar gelap, pita miring, karakter masuk lalu melesat.
function cutin(id,d,k){
 let col=heroes[id][2],open=clamp(k/.12,0,1)*clamp((1-k)/.08,0,1),mid=VH*.52,h=112*open,band=()=>{c.beginPath();c.moveTo(0,mid-h+26);c.lineTo(VW,mid-h-26);c.lineTo(VW,mid+h-26);c.lineTo(0,mid+h+26);c.closePath()}
 c.globalAlpha=.7*open;rect(0,0,VW,VH,'#0b0718');c.globalAlpha=1
 c.save();band();c.fillStyle=col;c.fill();c.fillStyle='#170f2e80';c.fill();c.clip()
 c.globalAlpha=.45;for(let j=0;j<30;j++){let w=VW+400,x=((rand(j*3)*w-d*k*3000*(.6+rand(j)))%w+w)%w-200;rect(x,mid-140+rand(j*7)*280,150+rand(j*5)*190,j%3?3:6,j%4?'#fff':col)}
 c.restore();band();c.lineWidth=6;c.strokeStyle='#fff';c.stroke()
 // Karakter boleh keluar dari sisi atas pita, tapi terpotong rapi di sisi bawah.
 let im=ssArt('cutin',id),slide=k<.14?(1-k/.14)**2*-620:k>.93?((k-.93)/.07)**2*800:(k-.14)*36
 c.save();c.beginPath();c.moveTo(0,-9);c.lineTo(VW,-9);c.lineTo(VW,mid+h-29);c.lineTo(0,mid+h+23);c.closePath();c.clip()
 c.translate(VW/2-d*225+slide*d,mid+h+34);c.scale(d,1)
 if(im.ok)sheet(im,8,beatAt([90,80,70,70,80,95,135,100],clamp((k-.1)/.84,0,.999)),480,270,-288,-324,576,324)
 else{let car=pics[id*3];if(car.ok)c.drawImage(car,-120,-215,240,240*car.naturalHeight/car.naturalWidth)}
 c.restore()
 let words=SS[id][0].toUpperCase().split(' '),s=1+(1-clamp((k-.2)/.1,0,1))*1.5
 if(k>.2&&open===1)words.forEach((w,i)=>label(w+(i===words.length-1?'!':''),VW/2+d*225,mid-8+i*52,'#ffe664',50*s))
 if(k>.94){c.globalAlpha=(k-.94)/.06;rect(0,0,VW,VH,'#fff');c.globalAlpha=1}}
// Preview tembakan di pilih karakter. Datanya hasil simulasi asli (DEMO), bukan animasi karangan.
function demo(time){
 let el=$('demo'),id=+el?.dataset?.id,D=DEMO[id];if(!D)return
 let x=el.getContext('2d'),w=el.width,h=el.height,xs=D.f.flat(),far=Math.max(D.e+70,...xs.filter((_,i)=>i%2===0)),tall=Math.max(120,...xs.filter((_,i)=>i%2)),z=Math.min((w-44)/far,(h-44)/tall),X=v=>26+v*z,Y=v=>h-24-v*z
 let n=D.f.length*3,T=time*.075%(n+80),hit=Math.max(...D.b.map(b=>b[0])),go=clamp((T-hit)/18,0,1),foe=(id+1)%heroes.length,car=(i,cx,d,j=0)=>{let im=pics[i*3];if(im?.ok){let q=34,r=q*im.naturalHeight/im.naturalWidth;x.save();x.translate(cx,h-23+j);x.scale(d,1);x.drawImage(im,-q/2,-r,q,r);x.restore()}}
 x.imageSmoothingEnabled=false;x.fillStyle='#0a1022';x.fillRect(0,0,w,h);x.fillStyle='#3a3160';x.fillRect(0,h-24,w,24);x.fillStyle='#8f7bc4';x.fillRect(0,h-24,w,2)
 for(let [t,bx,by,r] of D.b)if(T>=t){x.fillStyle='#0a1022';x.beginPath();x.arc(X(bx),Math.max(h-24,Y(by)),r*z,0,Math.PI);x.fill()}
 car(id,X(0),1);car(foe,X(D.e+D.m*go),-1,go&&go<1?-7*Math.sin(go*Math.PI):0)
 x.fillStyle=heroes[id][2]
 for(let j=0;j<=Math.min(D.f.length-1,T/3);j++){x.globalAlpha=.45;for(let i=0;i<D.f[j].length;i+=2)x.fillRect(X(D.f[j][i])-1,Y(D.f[j][i+1])-1,2.5,2.5)}
 x.globalAlpha=1;for(let q=D.f[Math.floor(T/3)]||[],i=0;i<q.length;i+=2){x.fillStyle='#fff';x.beginPath();x.arc(X(q[i]),Y(q[i+1]),4,0,7);x.fill()}
 for(let [t,bx,by,r] of D.b){let f=(T-t)/22;if(f<0||f>1)continue;x.globalAlpha=1-f;x.fillStyle=heroes[id][2];x.beginPath();x.arc(X(bx),Y(by),Math.max(5,r*z)*(1+f*.8),0,7);x.fill();x.globalAlpha=1}
}
// Gambar ultimate. Data tempat dan waktunya dari film.fx, jadi yang terlihat selalu sama dengan yang dihitung.
// Kalau ada gambar art/efek/ult-<nama>.webp, gambar itu yang dipakai; kalau belum, digambar dari kotak-kotak.
const ULTART={claw:[8,192,256],void:[8,256,256],coco:[4,128,128],lava:[6,64,64],wave:[6,96,128],cloud:[6,256,128],bolt:[4,96,256],cage:[6,160,160],bill:[4,48,48],mark:[4,128,128],moon:[8,256,256],splash:[8,128,128],stage:[6,512,256],rocket:[8,192,128],rice:[10,256,256],mic:[8,96,96],ajudan:[4,192,192]}
const ULTON=['claw','void','coco','lava','wave','cloud','bolt','cage','bill','mark','moon','splash','stage','rocket','rice','mic','ajudan'] // nama gambar ultimate yang sudah dipasang di art/efek
function ultArt(k,f,x,y,w,h,loop){if(!ULTON.includes(k))return false;let im=pic('efek/ult-'+k+'.webp'),m=ULTART[k];if(!im.ok)return false;let n=loop?Math.floor(performance.now()/90)%m[0]:Math.floor(clamp(f,0,.999)*m[0]);sheet(im,m[0],n,m[1],m[2],x-w/2,y-h/2,w,h);return true}
// Posisi mobil selama film: terseret atau terangkat, lalu diam di tempat barunya.
function spotAt(o,i,t){let p=null;for(let m of film?.moves||[])if(m.i===i&&t>=m.t){let q=clamp((t-m.t)/(m.to-m.t),0,1),go=m.drop?clamp((q-.15)/.6,0,1):q*q*(3-2*q),up=m.drop?q<.78?Math.min(1,q/.2):0:Math.sin(q*Math.PI)
 let x=m.x0+(m.x1-m.x0)*go,y=m.drop?(q<.78?m.y0-m.lift*up:m.y0-m.lift+(m.y1-m.y0+m.lift)*((q-.78)/.22)**2):m.y0+(m.y1-m.y0)*q-m.lift*up;p={x,y}}return p}
const FXSOUND={void:['void',.36],cage:['cage',.34],thor:['laser',.34],bolt:['laser',.3],coco:['fall',.34],claw:['fall',.24],moon:['void',.3],rain:['fall',.2],antek:['ult',.34],stage:['turn',.3],rocket:['fall',.4],rice:['bigboom',.34],bill:['click',.2]}
function ultfx(t,time){for(let e of film.fx||[]){if(t<e.t||t>e.end)continue
 if(!e.heard){e.heard=1;if(FXSOUND[e.k])play(...FXSOUND[e.k])}
 let {k,x,y}=e,f=(t-e.t)/(e.end-e.t),col=heroes[film.id][2]
 if(k==='mark'){let r=34-6*Math.sin(t*.3);if(!ultArt(k,0,x,y-14,92,92,1)){c.lineWidth=4;c.strokeStyle='#211938';for(let w of [6,3]){c.lineWidth=w;c.strokeStyle=w>4?'#211938':'#ff5a3c';c.beginPath();c.arc(x,y,r,0,7);c.stroke();for(let a=0;a<4;a++){let q=a*1.571+t*.04;c.beginPath();c.moveTo(x+Math.cos(q)*r*.6,y+Math.sin(q)*r*.6);c.lineTo(x+Math.cos(q)*r*1.35,y+Math.sin(q)*r*1.35);c.stroke()}}}}
 if(k==='claw'){let down=clamp((t-e.t)/14,0,1),py=y-420*(1-down**2)-(t>e.t+14?(t-e.t-14)**2*.9:0);if(!ultArt(k,f,x,y-104,202,270)){c.save();c.translate(x,py-34);for(let [w,q] of [['#211938',5],['#f39a3d',0]]){rect(-26-q,-420,52+2*q,400,w);disc(0,-18,38+q,w);for(let j=-1;j<2;j++)disc(j*24,6,15+q,w)}for(let j=0;j<5;j++)rect(-26,-70-j*52,52,12,'#c96a22');disc(0,-20,15,'#ffc9b0');for(let j=-1;j<2;j++){c.beginPath();c.moveTo(j*24-8,12);c.lineTo(j*24+8,12);c.lineTo(j*24,38);c.closePath();c.fillStyle='#fff7df';c.fill();c.lineWidth=2;c.strokeStyle='#211938';c.stroke()}c.restore()}
  if(t>e.t+13&&!pic('efek/ult-claw.webp').ok){let q=(t-e.t-13)/19;c.globalAlpha=1-q;for(let j=-1;j<2;j++)for(let [w,s] of [[10,'#211938'],[5,'#fff']]){c.beginPath();c.moveTo(x+j*22+16,y-64);c.quadraticCurveTo(x+j*22+4,y-20,x+j*22-14,y+18);c.lineWidth=w*(1-q);c.strokeStyle=s;c.stroke()}c.globalAlpha=1}}
 if(k==='lava'){let a=Math.min(1,(1-f)*4),h=(9+4*Math.sin(t*.25+x))*a;if(!ultArt(k,0,x,y-13*a,38,38*a,1)){rect(x-9,y-h*.5-2,18,h*.5+5,'#7d1f1f');rect(x-9,y-h*.5,18,h*.5+2,'#e8401c');rect(x-6,y-h*.5,8,3,'#ffd05a');let q=(t*.03+x*.37)%1;rect(x-3+Math.sin(x+t*.2)*5,y-8-q*26,6-4*q,8-5*q,q<.4?'#ffd05a':'#ff7a2e')}}
 if(k==='void'){let r=52*Math.min(1,f*5)*(f>.9?(1-f)*10:1);if(!ultArt(k,0,x,y,r*3.4,r*3.4,1)){for(let j=0;j<34;j++){let q=(t*.02+j*.29)%1,a=j*2.4+t*.05+q*3,R=r+(1-q)*170;rect(x+Math.cos(a)*R,y+Math.sin(a)*R*.7,3+q*4,3+q*4,j%3?'#5f9a3c':'#c2ed72')}disc(x,y,r+8,'#5f9a3c');disc(x,y,r+4,'#c2ed72');disc(x,y,r,'#120b22');for(let j=0;j<3;j++){c.beginPath();c.arc(x,y,r*(.3+j*.24),t*.14+j*2,t*.14+j*2+3.4);c.lineWidth=4;c.strokeStyle=['#6b3fa0','#3b7a4a','#8fd06a'][j];c.stroke()}}}
 if(k==='coco'){let py=y-46-460*(1-f)**1.3;if(!ultArt(k,f,x,py,120,120)){disc(x,py,50,'#211938');disc(x,py,45,'#7a4a2a');disc(x-10,py-12,28,'#9a6438');for(let [a,b] of [[-12,-6],[8,-10],[0,8]])disc(x+a,py+b,6,'#2b1a18');for(let j=0;j<9;j++)rect(x-34+j*8,py-58-(j%3)*8,3,16,'#c2ed72')}}
 if(k==='wave'){let h=54*Math.sin(Math.min(1,f*1.3)*Math.PI);if(h>1&&!(ULTON.includes(k)&&round(x/12)%3||ultArt(k,f,x,y-38,58,78))){for(let j=0;j<4;j++)rect(x-7,y-h+j*h/4,13,h/4-3,['#fff','#d3a3ff','#a566ff','#6b3fa0'][j]);rect(x-9,y-3,17,6,CORE[G.map][1])}}
 if(k==='cloud'){let X=x+e.v*(t-e.t),a=Math.min(1,f*8,(1-f)*8);c.globalAlpha=a;if(!ultArt(k,0,X,y,196,98,1)){for(let [q,s] of [[5,'#211938'],[0,'#5b5680']])for(let [a,b,r] of [[-46,6,22],[-20,-8,30],[16,-10,32],[46,5,23],[0,10,28]])disc(X+a,y+b,r+q,s);for(let [a,b,r] of [[-22,-16,17],[12,-20,19]])disc(X+a,y+b,r,'#8d86b8');if(t%18<5)disc(X,y+8,18,'#ffe664')}c.globalAlpha=1}
 if(k==='bolt'){if(!ultArt(k,f,x,(y+e.to)/2,60,e.to-y)){let n=Math.max(3,round((e.to-y)/26));for(let [w,s] of [[14,'#ffd54e80'],[8,'#ffe664'],[3,'#fff']]){c.beginPath();c.moveTo(x,y);for(let j=1;j<n;j++)c.lineTo(x+(rand(j*7+e.t+(t>>1))-.5)*34,y+(e.to-y)*j/n);c.lineTo(x,e.to);c.lineWidth=w*(1-f*.6);c.strokeStyle=s;c.stroke()}}}
 if(k==='thor'){let q=clamp((t-e.t)/14,0,1),a=t<e.t+14?.35*q:1-(t-e.t-14)/16,w=t<e.t+14?3:30*a,top=cam.y-40;c.globalAlpha=clamp(a,0,1);for(let [z,s] of [[w*1.8,'#4a6cff70'],[w,'#7fa8ff'],[w*.4,'#fff']])rect(x-z/2,top,z,y-top,s);if(t>=e.t+14)disc(x,y,26*(1.3-a*.3),'#cfe0ffb0');c.globalAlpha=1}
 if(k==='cage'){let o=G.units[e.i],p=spotAt(o,e.i,t)||o,r=50+2*Math.sin(t*.2);if(!ultArt(k,0,p.x,p.y-26,124,124,1)){disc(p.x,p.y-26,r,'#ff9fd038');c.lineWidth=5;c.strokeStyle='#ff9fd0';c.beginPath();c.arc(p.x,p.y-26,r,0,7);c.stroke();c.lineWidth=2;c.strokeStyle='#fff';c.beginPath();c.arc(p.x,p.y-26,r-6,3.5,4.6);c.stroke();disc(p.x-20,p.y-50,6,'#ffffffd0')}}
 // Drakula: bulan merah terbit, lalu hujan darah sampai ke tanah.
 if(k==='moon'){let up=clamp((t-e.t)/24,0,1),a=Math.min(1,(e.end-t)/16);c.globalAlpha=.34*a*up;rect(cam.x-20,cam.y-20,VW+40,VH+40,'#5a0618');c.globalAlpha=a;ultArt(k,0,x,y+90*(1-up)**2,170,170,1);c.globalAlpha=1}
 if(k==='rain'){let im=pic('efek/ult-drop.webp'),sp=pic('efek/ult-splash.webp');if(!e.cols){e.cols=[];for(let j=0;j<26;j++){let X=x-RAIN+(j+.5)*RAIN*2/26,Y=floorAt(X,y+20);e.cols.push([X,Math.min(Y,H),(j*37)%30])}}for(let [X,Y,o] of e.cols){let q=((t-e.t+o)%30)/30,dy=y+(Y-y)*Math.min(1,q/.62);if(t-e.t<o*.6)continue;if(q<.62){if(im.ok)c.drawImage(im,X-9,dy-24,18,24)}else if(Y<H)sheet(sp,8,1+Math.floor((q-.62)/.38*7),128,128,X-26,Y-44,52,52)}}
 // Pak Jenderal: panggung, teriakan, mik berputar, ajudan joget datar, lalu roket nampan.
 if(k==='stage'){let up=clamp((t-e.t)/12,0,1),a=Math.min(1,(e.end-t)/12),beat=Math.abs(Math.sin((t-e.t)*Math.PI/24)),lag=Math.abs(Math.sin((t-e.t-6)*Math.PI/24)),w=230*up,hh=115*up;c.globalAlpha=a;ultArt(k,0,x,y-hh/2+4,w,hh,1)
  if(up===1){let fl=y-24,n=Math.max(0,Math.floor((t-e.t-14)/6)),gl=t-e.t<38,put=(k,f,m,X)=>{let im=pic('efek/ult-'+k+'.webp');sheet(im,m,f,192,192,X-46,fl-89,92,92)};put('dance',n%8,8,x-30);if(gl)put('glasses',Math.floor((t-e.t-12)/7),4,x+34);else put('ajudan',Math.max(0,n-1)%8,8,x+34);let m=(t-e.t-12)/40;if(m<1)ultArt('mic',0,x-26+m*90,fl-70-Math.sin(m*Math.PI)*90,40,40,1)}c.globalAlpha=1}
 if(k==='antek'){let bust=t-e.t<20?'slam':'shout',q=t-e.t,bi=pic('efek/ult-'+bust+'.webp');c.globalAlpha=.45*Math.min(1,q/6,(e.end-t)/10);rect(cam.x-20,cam.y-20,VW+40,VH+40,'#0b0718');c.globalAlpha=Math.min(1,(e.end-t)/10);sheet(bi,bust==='slam'?8:6,bust==='slam'?Math.floor(q/2.5):Math.floor((q-20)/5)%6,480,270,cam.x+VW/2-150,cam.y+VH*.17,300,169);c.globalAlpha=1;let im=q>=18&&pic('efek/ult-antek.webp'),z=1+.5*Math.max(0,1-(q-18)/7),w=Math.min(VW*.86,680)*z;if(im&&im.ok){c.globalAlpha=Math.min(1,(e.end-t)/10);c.drawImage(im,cam.x+VW/2-w/2+Math.sin(t*1.9)*4,cam.y+VH*.53-w/15,w,w*160/1200);c.globalAlpha=1}}
 if(k==='rocket'){let py=y-24-560*(1-f);c.save();c.translate(x,py);c.rotate(Math.PI/2);ultArt(k,0,0,0,132,88,1);c.restore()}
 if(k==='rice')ultArt(k,f,x,y-40,250,250)
 if(k==='bill'){let q=clamp((t-e.t)/(e.hit-e.t),0,1),o=e.i>=0?G.units[e.i]:null,a=e.n*2.4,tx=o?o.x+Math.cos(a)*22:x+Math.cos(a)*90,ty=o?o.y-26+Math.sin(a)*18:y+130,X=x+(tx-x)*q+Math.sin(q*9+a)*26*(1-q),Y=y+(ty-y)*q-Math.sin(q*Math.PI)*40;if(q>=1&&o&&e.end-t<16&&t%6<3)disc(X,Y,16,'#ff5a3c');if(!ultArt(k,0,X,Y,34,34,1)){c.save();c.translate(X,Y);c.rotate(q<1?Math.sin(t*.3+a)*.6:a%1-.5);rect(-10,-14,20,28,'#211938');rect(-8,-12,16,24,'#fff7df');for(let j=0;j<4;j++)rect(-5,-8+j*5,j===3?6:10,2,j===3?'#ff5a3c':'#8f84ad');c.restore()}}
}}
// Peluru: art/peluru/{flight3,trail,hit3}-ID. TEGAK: gambarnya sudah berputar sendiri atau berwajah, jadi tidak ikut miring dengan arah terbang.
const TEGAK=[2,7,9,10],P3SIZE=.56,TRAIL=28
const peluru=(k,id)=>pic('peluru/'+k+'-'+id+'.webp')
let lastTurn='',fitAt=-1e9
function draw(time){
 c=ctx;speed(time);if(time-fitAt>400){fitAt=time;fit()}c.setTransform?.(DENSE,0,0,DENSE,0,0);c.imageSmoothingEnabled=false
 let t=film?Math.floor(frameOf(time)):0,key=G.seed+'.'+G.map
 if(film)for(let b of film.blasts)if(t>=b.t&&!b.shown){b.shown=true;let h=b.hole===undefined?[b.x,b.y,b.radius]:b.hole;if(h&&!h[3]){burst({...b,x:h[0],y:h[1],radius:h[2]},time);scars[[G.seed,...h].join()]=film.id}for(let [i,d] of b.on||[])film.got[i]=(film.got[i]||0)+d,i!==G.turn&&jolt(d,time),hits.push({i,d,n:(film.count[i]=(film.count[i]||0)+1),at:time}),play('hit',.6,Math.min(2,.9+.1*film.count[i]));if(h){cut(...h);crumble(time)}if(!b.quiet&&!play(b.radius>=50?'bigboom':'boom'+b.x%3,b.radius>=50?.42:.34,.92+(b.x%7)*.03))crash(clamp(b.radius/50,.4,1.3))}
 // PERFECT: berhenti sekejap tepat saat totalnya keluar.
 if(film&&t>=film.frames.length){if(!film.hitstop){film.hitstop=1;jolt(Math.max(0,...film.damage.filter((_,i)=>i!==G.turn)),time);if(film.big&&!calm&&t<film.frames.length+8){film.start+=130;film.freeze=time+130}}if(film.freeze>time)t=film.frames.length}
 barFx(time,t)
 if(dirty==='all'||dirty.length)paint()
 aimCam(t,key!==lastTurn);lastTurn=key;scenery();heaven(time)
 let kick=shock?shock.amp*Math.max(0,1-(time-shock.at)/330)**2:0,zoom=film?.final&&!calm?1+.32*(q=>q*q*(3-2*q))(clamp((t-film.slow[0])/10,0,1)):1,quake=film?.ss&&film.blasts.some(b=>!b.quiet&&t>=b.t&&t<b.t+22)?5:0;c.save();if(zoom>1){let v=G.units[film.victim],p=spotAt(v,film.victim,t)||v,X=clamp(p.x-cam.x,0,VW),Y=clamp(p.y-cam.y-70,90,VH);c.translate(X,Y);c.scale(zoom,zoom);c.translate(-X,-Y)}c.translate(-round(cam.x)+Math.sin(t*2.1)*quake+Math.sin(time*.09)*kick,-round(cam.y)+Math.cos(t*2.7)*quake+Math.cos(time*.11)*kick);c.drawImage(ground,0,0)
 if(film&&t>=film.frames.length&&!film.kena){film.kena=1;{let best=Math.max(0,...film.damage.filter((_,i)=>i!==G.turn)),dead=film.end.units.some((u,i)=>!u.hp&&G.units[i].hp);if(!film.tele)fansMood=dead||best>=pas(film.id)*heat()?{k:'cheer',at:time}:!best?{k:'facepalm',at:time}:null}film.damage.forEach((d,i)=>{if(d)kena[i]={id:film.id,at:time}})}
 if(film&&film.id===6&&!intro())burrow(t,time)
 drawChunks(time);pillarOf(time)
 G.units.forEach((o,i)=>unit(o,i,time,t));G.units.forEach((o,i)=>{if(!o.hp||film&&film.end.units[i].y>H)return;let p=film&&spotAt(o,i,t)||o,k=film&&t>=film.frames.length?clamp((t-film.frames.length)/32,0,1):0,z=film?film.end.units[i]:o;hpTag(i,p.x+(z.x-p.x)*k,p.y+(z.y-p.y)*k*k,time)})
 if(film){
 let {frames,blasts,id}=film
 let puff=peluru('trail',id),fresh3=!film.tele&&!film.ss&&puff.ok
 if(fresh3)for(let j=Math.max(0,t-TRAIL);j<t-1&&j<frames.length;j++)if(j%5===0)frames[j].forEach(([x,y,r,s,,,sub])=>{if(sub||id===8&&s)return;let f=(t-j)/TRAIL,z=s?34:54;c.save();c.translate(x,y);if(id===3)c.rotate(r);sheet(puff,8,Math.floor(f*8),96,96,-z/2,-z/2,z,z);c.restore()})
 if(!fresh3)for(let j=Math.max(0,t-13);j<t&&j<frames.length;j++)frames[j].forEach(([x,y],n)=>{let old=(t-j)/13,im=efek('bit',id);if(film.tele||!im.ok||j%3)disc(x,y,Math.max(1,3-old*2.5),heroes[id][2]+'90');else{let z=(film.ss?20:15)*(1-old*.55);c.globalAlpha=1-old*.8;sheet(im,4,(j/3+n)%4,32,32,x-z/2+Math.sin(j*5)*5*old,y-z/2+old*9,z,z);c.globalAlpha=1}})
 for(let [x,y,r,s,b,dash,sub,pow] of intro()?[]:frames[t]||[]){
 if(b&&t!==lastFrame&&!play('bounce',.3))tone(310,104,.09,'triangle')
 if(sub){if(t!==lastFrame&&t%5===0)tone(95,48,.12,'square',0,.07);}
 if(pow){disc(x,y,24+3*Math.sin(t*.5),'#ffd54e55');disc(x,y,16,'#fff3b080')}
 if(y<cam.y){label('▲ '+round(cam.y-y),clamp(x,cam.x+30,cam.x+VW-30),cam.y+22,'white');continue}
 if(film.ss&&(id===9||id===10))r=0 // nampan emas sudah berputar di gambarnya
 c.save();c.translate(x,y);c.rotate(r);if(!film.tele&&Math.cos(r)<0)c.scale(1,-1);let k=(s?.6:1)*(film.ss?[1.6,1.8,2,1.9,1.6,1.5,2.2,2.2,1.5,1.7,1.7,1.7][id]:1);if(film.tele){c.rotate(-r);if(itemPic(1).ok)c.drawImage(itemPic(1),-20,-20,40,40)}else if(id===8&&s)sheet(efek('bit',8),4,0,32,32,-13,-13,26,26);else if(film.ss&&efek('ssflight',id).ok){k=(s?.75:1)*[.75,.8,.85,.85,.75,.72,1.1,.9,.85,.8,.85,.85][id];sheet(efek('ssflight',id),8,Math.floor(time*.014)%8,192,128,-96*k,-64*k,192*k,128*k)}else if(!film.ss&&peluru('flight3',id).ok){let q=P3SIZE*(s?.65:1)*(dash?1.15:1);if(TEGAK.includes(id)){let left=Math.cos(r)<0;if(left)c.scale(1,-1);c.rotate(-r);if(left)c.scale(-1,1)}sheet(peluru('flight3',id),12,Math.floor(time*.0143)%12,192,128,-96*q,-64*q,192*q,128*q)}else sheet(dash&&efek('flight2',0).ok?efek('flight2',0):flight[id],8,Math.floor(time*.014)%8,96,64,-36*k,-24*k,72*k,48*k);c.restore()}
 // Pandan: tanah terciprat di titik jangkar masuk.
 if(id===6)for(let [at,x,y] of film.dives??=frames.flatMap((q,j)=>q.flatMap((z,n)=>z[6]&&!frames[j-1]?.[n]?.[6]?[[j,z[0],z[1]]]:[]))){let f=(t-at)/26;if(f>=0&&f<1){let top=y;while(top>y-60&&solid(x,top))top--;sheet(efek('dive',6),6,Math.floor(f*6),128,128,x-45,top-79,90,90)}}
 for(let b of blasts){let im=peluru('hit3',id),q=(t-b.t)/38,s=b.radius*3.7;if(!film.ss&&im.ok&&q>=0&&q<1&&!b.quiet&&!b.thor)sheet(im,10,Math.floor(q*10),256,256,b.x-s/2,b.y-s/2,s,s)}
 for(let b of blasts){let f=(t-b.t)/26;if(f<0||f>=1||b.quiet||b.thor)continue
 let s=b.radius*3.1,big=film.ss&&ssArt('blast',id);if(!film.ss&&peluru('hit3',id).ok);else if(big?.ok)sheet(big,6,beatAt([35,45,65,60,65,80],f),256,256,b.x-s/2,b.y-s/2,s,s);else if(efek('hit',id).ok)sheet(efek('hit',id),6,beatAt([35,45,65,60,65,80],f),128,128,b.x-s/2,b.y-s/2,s,s);else{if(f<.3)sheet(FX.impact,4,Math.floor(f/.3*4),128,128,b.x-s/2,b.y-s/2,s,s);sheet(FX.blast,4,Math.floor(f*4),128,128,b.x-s/2,b.y-s/2,s,s)}
 c.globalAlpha=1-f;for(let i=0,g=b.push<0?1-f:f,im=efek('bit',id);i<14;i++){let x=b.x+Math.cos(i*41)*g*b.radius*(1.5+i%3*.35),y=b.y+Math.sin(i*41)*g*b.radius*(1.5+i%3*.35)+(b.push<0?0:f*f*24),z=film.ss?18:13;if(im.ok&&i%2)sheet(im,4,(i>>1)%4,32,32,x-z/2,y-z/2,z,z);else rect(x,y,3,3,i%4?heroes[id][2]:'#fffbd7')};c.globalAlpha=1}
 if(t===frames.length&&lastFrame!==t&&film.damage.some(Boolean)){let foe=(d,i)=>i!==G.turn&&d>=pas(film.id)*heat()&&!film.ss,dead=film.end.units.some((u,i)=>!u.hp&&G.units[i].hp);if(!(dead?play('ko',.45,film.final?.72:1):film.damage.some(foe)?play('perfect',.38):true))tone(260,90,.2,'square',0,.07)}
 lastFrame=t}
 if(film?.fx?.length&&!intro())ultfx(t,time)
 // Angka per hit, bertumpuk naik supaya hit beruntun terbaca.
 hits=hits.filter(h=>{let f=(time-h.at)/900,o=G.units[h.i];if(o&&film)o=spotAt(o,h.i,t)||o;if(!o||f>=1||f<0)return false;if(film&&t>=film.frames.length&&film.count[h.i]<2)return false
 let hx=o.x+(h.n%2?-1:1)*(20+f*16),big=Math.max(0,1-f*6),ended=film&&t>=film.frames.length,sum=film?.damage?.[h.i]||0;if(!ended&&!words([['putih','−'+h.d]],hx,o.y-56-f*34,22+9*big))label('−'+h.d,hx,o.y-62-f*30,'#fff',17+7*big);if(h.n>1&&!hits.some(q=>q.i===h.i&&q.n>h.n)&&!words([['emas',h.n],'hit'],o.x,o.y-(!ended?112:sum>=pas(film.id)*heat()&&!film.ss&&h.i!==G.turn?206:146),28+12*big))label(h.n+' HIT!',o.x,o.y-160,'#ffe664',18+8*Math.max(0,1-f*6));return true})
 for(let f of late.splice(0))f()
 c.restore();if(film?.freeze>time){c.globalAlpha=.4*clamp((film.freeze-time)/130,0,1);rect(0,0,VW,VH,'#fff');c.globalAlpha=1}
 if(film?.final){let q=round(38*clamp((t-film.slow?.[0]||0)/10,0,1));rect(0,0,VW,q,'#0b0612');rect(0,VH-q,VW,q,'#0b0612')}
 if(sudden()&&playing)hell(time);if(!film?.final||t<(film.slow?.[0]??film.frames.length)){minimap();hud();herald(time)}if(now()<omen&&playing)doom(1-(omen-now())/OMEN,time)
 if(look&&!film&&W>VW)label('Double-click to return to the player',VW/2,VH-DOCK-52,'#fff',13)
 if(film?.ss&&intro())cutin(film.id,film.d,1-(film.start-now())/INTRO)
 if(film&&t>=film.frames.length+film.hold)settle()
 if($('box').open)demo(time)
 if(song)song.s.playbackRate.value=song.k==='battle'&&playing&&sudden()?1.12:1
 if(!SHOW)music($('box').open||!playing?'lobby':over()&&!film?null:'battle')
 requestAnimationFrame(draw)
}
{let f=$('field'),at=e=>{let r=f.getBoundingClientRect(),k=VH/r.height;return [(e.clientX-r.left)*k,(e.clientY-r.top)*k]}
const go=(x,y)=>{rest=null;look={x:clamp(x,VW/2,W-VW/2),y:clamp(y,VH/2-60,H-VH/2+DOCK)}},onMini=([x,y])=>mini&&x>=mini.x&&x<=mini.x+W*mini.k&&y>=mini.y&&y<=mini.y+H*mini.k,jump=([x,y])=>go((x-mini.x)/mini.k,(y-mini.y)/mini.k)
f.onpointerdown=e=>{if(W<=VW||film||e.button)return;let p=at(e);grab={p,x:cam.x+VW/2,y:cam.y+VH/2,mini:onMini(p)};if(grab.mini)jump(p);f.setPointerCapture?.(e.pointerId)}
f.onpointermove=e=>{if(!grab||film)return;let p=at(e),dx=p[0]-grab.p[0],dy=p[1]-grab.p[1];if(grab.mini)jump(p);else if(grab.on||Math.hypot(dx,dy)>5){grab.on=true;go(grab.x-dx,grab.y-dy)}}
f.onpointerup=f.onpointercancel=()=>{grab=null}
f.ondblclick=e=>{if(!onMini(at(e)))focus()}}
document.fonts?.load('italic 800 20px "Barlow Condensed"');landscape();cards.forEach(x=>x.paint?.());make([0,1,2,3],Math.floor(Math.random()*9999));Promise.all([...pics,...flight].map(im=>im.decode().catch(()=>{}))).then(()=>requestAnimationFrame(draw))
