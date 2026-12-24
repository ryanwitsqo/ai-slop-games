// ONLINE lewat server MQTT publik (WebSocket), bukan P2P, jadi jalan di jaringan yang memblokir P2P.
// Pesan dienkripsi pakai kode room. Tiap aksi bernomor (n = giliran, q = urutan aksi).
// Pemain aktif langsung melihat aksinya, host memvalidasi, lalu state host yang jadi patokan.
const TURN=30000,GRACE=1500,MAX=MAXP,turnMs=()=>G.units.length>4?20000:TURN,SERVERS=[['wss://public.cloud.shiftr.io','public'],['wss://broker.hivemq.com:8884/mqtt'],['wss://broker.emqx.io:8084/mqtt']]
const EMOTES=[['😂','lol'],['😜','missed!'],['😱','so close!'],['🔥','let’s go'],['😭','mercy'],['👏','nice!']]
// Nama datang dari pemain lain, jadi hanya huruf, angka, dan sedikit tanda baca yang lolos.
const clean=s=>String(s??'').replace(/[^\p{L}\p{N} ._-]/gu,'').replace(/\s+/g,' ').trim().slice(0,12)
const keep=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{}}
let nick=clean(keep('sambal-nama')),kit=[0,3];try{let v=JSON.parse(keep('sambal-item'));if(okItems(v)&&v.length===2)kit=v}catch{}
const nameOf=i=>room&&room.m.find(x=>x[0]===room.P[i])?.[4]||'P'+(i+1)
const alphabet='ABCDEFGHJKMNPQRSTUVWXYZ23456789',randomId=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>alphabet[x%alphabet.length]).join('')
// SHOW = halaman ini jalan di dalam layar WATCH (lihat preview.js): tanpa room, tanpa simpanan, tanpa musik.
const SHOW=/[?&]show\b/.test(globalThis.location?.search||'')
const enc=new TextEncoder,KEY=(SHOW?'show:':'')+'sambal-arena17:'+(globalThis.location?.pathname||''),now=()=>performance.now(),int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b
const statusMsg=s=>$('status').textContent=s
let due=0,cfg={mode:'ffa',map:-1,big:0,pub:keep('sambal-pub')==='0'?0:1},localIds=[0,1,2,3],localKit=[],who=0,peek=-1,lastMap=-1
const left=()=>due?Math.max(0,due-now()):turnMs()
const upNow=R=>Object.values(R.net).some(x=>x.up),connected=R=>upNow(R)&&(R.host||now()-R.heard<15000)
const here=(R,id)=>id===R.id||now()-(R.seen[id]??-1e9)<20000
const seat=()=>room?room.P.indexOf(room.id):-1,mine=()=>!room||connected(room)&&room.P[G.turn]===room.id
const OMEN=3400;let omen=0 // layar peringatan sudden death
const can=()=>playing&&!film&&now()>=omen&&!over()&&left()>0&&mine()
const later=(a,b)=>a.n-b.n||a.q-b.q
function turnStart(){let first=G.n===sdAt(G)&&!over();due=room||due?now()+turnMs()+(first?OMEN:0):0
 if(first){omen=now()+OMEN;laugh();setTimeout(sync,OMEN+30)}
 if(sudden()&&!over()){pop(G.turn,'🔥 burning −'+burnNow());kena[G.turn]={id:1,at:performance.now()+(first?OMEN:0)}}}
function touch(){if(!room&&!due)due=now()+turnMs()}

// ---- Jalannya permainan
function install(g){let old=G,s=seat(),me=old.units[s];G=g;film=null;if(g.n!==old.n)turnStart()
 if(room&&me&&G.units[s]?.id===me.id)Object.assign(G.units[s],{a:me.a,p:me.p})
 terrain();sync()}
// Anggota lobi: [id, karakter (-1 = acak), ready, tim]. Hanya host yang mengundi, hasilnya dikirim ke semua.
// 5-6 pemain selalu pakai map besar, yang kecil terlalu sempit.
const crowd=n=>n>4
const conf=()=>room?room.cfg:cfg,clash=(list,e,hero,tm=e[3])=>hero>=0&&list.some(x=>x!==e&&x[1]===hero&&(conf().mode!=='team'||x[3]===tm))
const fair=list=>conf().mode!=='team'||list.filter(x=>x[3]).length*2===list.length
const any=a=>a[Math.floor(Math.random()*a.length)]
function cast(list){let out=list.map(x=>x.slice());for(let e of out)if(e[1]<0)e[1]=any(heroes.map((_,i)=>i).filter(i=>!clash(out,e,i)));return out.map(x=>x[1])}
const locals=()=>localIds.map((h,i)=>[i,h,0,i%2,'',localKit[i]||[0,3]])
function start(list){let {mode,map,big}=conf();if(map<0)map=any(MAPS.map((_,i)=>i).filter(i=>i!==lastMap));lastMap=map;if(crowd(list.length))big=1
 make(cast(list),Math.floor(Math.random()*10000),{map,big,mode,teams:list.map(x=>x[3]),items:list.map(x=>x[5])});pops=[]}
function begin(){
 let list=locals()
 if(room){if(!room.host)return
 list=room.m.filter(([id])=>here(room,id));if(list.length<2||!fair(list))return
 room.m=list
 if(room.cfg.mode==='team'){let side=t=>list.filter(x=>x[3]===t),A=side(room.g%2),B=side(1-room.g%2);list=A.flatMap((x,i)=>[x,B[i]])}
 room.P=list.map(x=>x[0]);room.g++;room.go=0;room.hold=0;talk={};room.log=[];room.inbox=[]}
 $('box').close();$('result').close();playing=true;due=omen=0;start(list);if(room)due=now()+turnMs();sync()
 if(room){pushState();beat(room)}
}
function settle(){if(!film)return;let end=film.end;hurt=film.damage.map(d=>d?now()+900:0);setTimeout(sync,950);install(end)
 if(!room)return
 if(room.host)pushState();else if(room.pend){let g=room.pend;room.pend=null;if(later(g,G)>=0)install(g)}
 drain()}
function act(cmd){
 let [n,q,k,a,p]=cmd,u=active();Object.assign(u,{a,p});G.q++
 if(k==='fire'){
 shots[G.turn]=[G.seed,aim(u)];let f=simulate(u),before=copy(G);resolve(f);f.end=G;G=before;terrain();f.count={};stage(f);film=f;focus();grab=null;lastFrame=-1;f.start=now()+(f.ss?INTRO:0);f.ss?power1():0;setTimeout(()=>sfx(u.id),f.ss?INTRO:0)
 }else if(k==='flip')u.d*=-1
 else if(k==='ss'||k[0]==='i'){let i=G.turn;useKit(u,k);pop(i,k==='ss'?(u.arm?'★ SS ready!':'SS off'):k==='i3'?'💊 +'+HEAL:ITEMS[+k[1]][0]+' '+ITEMS[+k[1]][1]);chime()}
 else{let i=G.turn,x=u.x;move(k==='left'?-1:1);if(G.n!==n)turnStart();else if(u.x===x&&u.move>1&&!(pops[i]?.until>now()))pop(i,'🧱 blocked!')}
 sync()
}
function valid(cmd){
 if(!playing||film||over()||!Array.isArray(cmd))return false
 let [n,q,k,a,p]=cmd
 return n===G.n&&q===G.q&&(['fire','left','right','flip'].includes(k)||['ss','i0','i1','i2','i3'].includes(k)&&canUse(active(),k))&&int(a,...ANG[active().id])&&int(p,12,100)
}
function request(k){
 if(!can())return;touch();focus()
 let {a,p}=active(),cmd=[G.n,G.q,k,a,p];if(!valid(cmd))return
 if(room){room.log=[...room.log.filter(c=>c[0]===G.n),cmd];tx({k:'act',g:room.g,cmd})}
 act(cmd);if(room?.host&&G.n!==cmd[0])pushState()
}
// Aksi bisa datang tidak berurutan. Simpan dulu, jalankan saat nomornya cocok.
function drain(){let R=room;if(!R)return
 for(let again=true;again&&!film;){again=false
 for(let e of R.inbox)if(e.g===R.g&&R.P[G.turn]===e.f&&valid(e.cmd)){let n=G.n;R.inbox.splice(R.inbox.indexOf(e),1);act(e.cmd);if(R.host&&G.n!==n)pushState();again=true;break}}
 R.inbox=R.inbox.filter(e=>e.g===R.g&&e.cmd[0]>=G.n).slice(-60)}

// ---- Lobi: kalau semua yang tersambung sudah siap, host bisa menekan START atau menunggu hitungan. Host bisa menahan hitungan.
const WAIT=10000,allReady=(R,skip)=>{let on=R.m.filter(([id])=>here(R,id));return on.length>1&&fair(on)&&on.every(x=>x[2]||x[0]===skip)}
function readyCheck(R){if(!R.host||playing)return
 let ok=allReady(R);if(!ok)R.hold=0
 if(ok&&!R.go&&!R.hold){R.go=now()+WAIT;beat(R)}else if(R.go&&(!ok||R.hold)){R.go=0;beat(R)}
 if(R.go&&now()>=R.go)begin()}
function setReady(R,id,v){let e=R.m.find(x=>x[0]===id);if(e&&!playing){e[2]=v?1:0;readyCheck(R);beat(R);sync()}}
function toLobby(){let R=room;playing=false;film=null;due=0;R.go=0;R.log=[];R.inbox=[];R.pend=null
 if(R.host){for(let e of R.m)e[2]=0;R.m=R.m.filter(([id])=>here(R,id));beat(R)}
 statusMsg('Click a character to ready up.');sync();if(!$('result').open)popup(true)} // yang masih baca skor tidak ditarik paksa
$('again').onclick=()=>{$('result').close();if(!room)begin();else if(!playing)popup(true);else if(room.host)toLobby();else tx({k:'again',g:room.g})}
$('result').onclose=()=>{chatPlace();if(room&&!playing&&!$('box').open)popup(true)}
// Jumlah menang per room disimpan di kursi (m[6]). Hanya host yang menambah, sekali per ronde.
function award(){let R=room;if(!R?.host||R.won===R.g)return;R.won=R.g;G.units.forEach((u,i)=>{let e=u.hp&&R.m.find(x=>x[0]===R.P[i]);if(e)e[6]=(e[6]||0)+1});beat(R)}
function popup(net){
 $('title').textContent=net?'Play Online':'Local Play';peek=-1
 $('network').hidden=!net;$('countBox').hidden=net
 setupOpen(false);lobby();if(!$('box').open)$('box').showModal();cursors();chatPlace()
}
$('local').onclick=$('homeLocal').onclick=()=>popup(false);$('online').onclick=()=>{if(room&&playing&&over()&&!film&&fin)$('result').showModal(),sync();else popup(true)};$('close').onclick=()=>$('box').close()
$('count').onchange=()=>{resize(+$('count').value);lobby()}
function resize(n){localIds.length=Math.min(localIds.length,n);while(localIds.length<n){let list=[...locals(),[-1,-1,0,localIds.length%2]],e=list.at(-1);localIds.push(heroes.findIndex((_,i)=>!clash(list,e,i)))}who=Math.min(who,n-1)}
// Ganti isi hanya kalau berubah, dan kembalikan fokus keyboard.
function put(id,html){let el=$(id);if(el.last===html)return false;let k=document.activeElement?.dataset?.k;el.last=el.innerHTML=html;if(k)el.querySelector?.('[data-k="'+k+'"]')?.focus();return true}
const btn=(k,on,off,body,cls='')=>'<button type=button data-k="'+k+'" class="'+cls+(on?' sel':'')+'" aria-pressed='+!!on+(off?' disabled':'')+'>'+body+'</button>'
const stars=i=>'★'.repeat(STAR[i])+'<span class=dim>'+'★'.repeat(3-STAR[i])+'</span>'
const SEAT=['#ffd86b','#6fb2ff','#ff7a6b','#8df58d','#d3a3ff','#ff9fd0'],AVG=STAT.map((_,k)=>STATS.reduce((a,h)=>a+Math.abs(h[k]),0)/(STATS.length||1))
function lobby(){
 let net=!$('network').hidden,R=room,list=net?(R?R.m:[]):locals(),C=net&&R?R.cfg:cfg,team=C.mode==='team'
 $('entry').hidden=!!R;$('online').textContent=R?'Lobby':'Play Online';$('nickBox').hidden=!!R&&playing;$('leave').hidden=!net||!R;$('roomBox').hidden=!net||!R;$('code').textContent=R?R.code:'';$('pub').hidden=!R?.host;$('pub').textContent=C.pub===0?'🔒 Private':'🌐 Public';$('pub').title=C.pub===0?'Join by code or invite only':'Shown in Open Rooms';hallList()
 let off=list.map(([id])=>net&&(R.host?!here(R,id):R.off.includes(id))),own=net?R&&list.find(x=>x[0]===R.id):list[who]
 let boss=!net||R?.host,lock=net&&playing,many=crowd(list.length),big=C.big||many,blank=net&&!R
 for(let id of ['stage','list','foot','sum'])$(id).hidden=blank
 $('title').textContent=blank?'':net?'Play Online':'Local Play'
 $('box').className=blank?'blank':net?'':'solo'
 $('change').hidden=blank||!boss||lock;if($('change').hidden)setupOpen(false);$('lobbyEmo').hidden=!net||lock
 $('sum').textContent=(team?'Team Battle':'Free for All')+' · '+(C.map<0?'Random Map':MAPS[C.map].name)+' · '+(big?many?'Big (5+ players)':'Big':'Normal')
 put('rules',btn('mode-ffa',!team,!boss||lock,'Free for All')+btn('mode-team',team,!boss||lock,'Team Battle')+'<span class=gap></span>'+btn('big-0',!big,!boss||lock||many,'Normal Map')+btn('big-1',big,!boss||lock,'Big Map'))
 if(put('maps',btn('map--1',C.map<0,!boss||lock,'<img src="'+url('ui/random-map.png')+'" alt="">Random','card')+MAPS.map((m,i)=>btn('map-'+i,C.map===i,!boss||lock,'<span class=shot></span>'+m.name,'card')).join('')))
 $('maps').querySelectorAll?.('.shot').forEach((el,i)=>el.append(cards[i]))
 $('brief').textContent=C.map<0?'The map is picked when the match starts.':MAPS[C.map].brief
 let row=(e,i)=>{let [id,h,ready]=e,me=net?id===R.id:i===who,t=net&&talk[id],tag=net?'div':'button'
 return '<'+tag+(net?'':' type=button data-k="who-'+i+'"')+' class="seat'+(me?' me':'')+'" style="--c:'+SEAT[i]+'"><strong>'+(net&&esc(e[4])||'P'+(i+1))+(net&&me?' (you)':'')+(net&&i===0?' 👑':'')+(net&&e[6]?' 🏆'+e[6]:'')+'</strong><img src="'+url(h<0?'ui/random-hero.png':'heroes/'+h*3+'.png')+'" alt="'+(h<0?'Random':heroes[h][0])+'"><span class="tag'+(ready?' ok':'')+'">'+(!net?(me?'Choosing…':''):playing?'':off[i]?'Disconnected':ready?'✔ Ready':'Choosing…')+'</span>'+(net&&R.host&&!me&&!lock?btn('kick-'+esc(id),false,false,'✕','kick').replace('type=button','type=button title="Kick" aria-label="Kick '+(esc(e[4])||'P'+(i+1))+'"'):'')+(t?.until>now()?'<span class=say>'+stick(t.e)+esc(t.txt)+'</span>':'')+'</'+tag+'>'}
 let empty=n=>net&&!lock?'<div class="seat no">Empty slot</div>'.repeat(Math.max(0,n)):''
 put('list',team?[0,1].map(t=>{let n=list.filter(x=>x[3]===t).length;return '<div class="side t'+t+'"><header><strong>Team '+TEAM[t]+'</strong>'+(net&&own&&own[3]!==t?btn('team-'+t,false,lock||n>=MAX/2,'Join'):'')+'</header>'+list.map((e,i)=>e[3]===t?row(e,i):'').join('')+empty(MAX/2-n)+'</div>'}).join(''):list.map(row).join('')+empty(MAX-list.length))
 $('list').className=team?'teams':''
 let fixed=!own||lock,mineHero=own?own[1]:-1,view=peek>=0?peek:mineHero,n=heroes.length+1
 $('heroes').style.setProperty?.('--n',Math.ceil(n/2))
 put('heroes',[...heroes.keys(),-1].map(i=>{let used=net&&own&&clash(list,own,i);return btn('hero-'+i,mineHero===i,fixed||used,face(i)+'<small>'+(i<0?'Random':heroes[i][0]+'<span class=star>'+stars(i)+'</span>')+'</small>'+(used?'<span class=sr>already picked</span>':''),'pilot'+(used?' used':''))}).join(''))
 let h=heroes[view],done=net&&own?.[2]&&view===mineHero
 put('about','<div id=art class="'+(h?'':'any ')+(done?'done':'')+'" style="--c:'+(h?h[2]:'#8f84ad')+'"><span style="background-image:url(\''+url(h?'ss/cutin-'+view+'.webp':'ui/random-hero.png')+'\')"></span>'+(h?'<canvas id=demo data-id='+view+' width=240 height=126 aria-label="Shot preview"></canvas><button type=button id=see data-k=see-'+view+'>▶ WATCH</button>':'')+(done?'<em>READY!</em>':'')+'</div><div id=desc style="--c:'+(h?h[2]:'#cfc6e8')+'"><h3>'+(h?h[0]+' · '+h[1]+' <span class=star title="Difficulty" aria-label="Difficulty '+STAR[view]+' of 3">'+stars(view)+'</span>':'Random')+'</h3><p>'+(h?h[3]:'Picked when the match starts. Never the same as '+(team?'a teammate.':'another player.'))+'</p>'+(h?'<p class=perf>PERFECT: '+PERFECT[view]+'</p><p class=ssline>ULTIMATE '+SS[view][0]+': '+SS[view][1]+'</p>':'')+'<div id=stat>'+STAT.map((t,k)=>{let raw=h&&STATS[view]?.[k],v=Math.abs(raw);return '<span title="'+(raw<0?'How hard it pulls enemies':t[3])+'">'+(raw<0?'Pull':t[0])+'</span><i><s style="width:'+(h?Math.min(100,v/t[1]*100):0)+'%"></s><u style="left:'+AVG[k]/t[1]*100+'%"></u></i><span>'+(h?v+t[2]:'?')+'</span>'}).join('')+'</div></div>')
 let bag=own?own[5]:[];put('items','<p>Items '+bag.length+'/2</p>'+ITEMS.map((t,i)=>btn('item-'+i,bag.includes(i),fixed,itemTag(i)+'<strong>'+t[1]+'</strong><small>'+t[2]+'</small>')).join(''))
 $('count').value=localIds.length;for(let o of $('count').options)o.disabled=team&&+o.value%2===1
 let live=list.filter((x,i)=>!off[i]),m=live.length,ok=live.filter(x=>x[2]).length,sec=R?.go?Math.max(1,Math.ceil((R.go-now())/1000)):0
 $('play').hidden=net&&(!own||playing&&!R.host)
 $('play').disabled=net&&playing&&!!film
 $('play').textContent=!net?'START':playing?'Back to Lobby':own?.[2]?'CANCEL':'READY';$('play').className=net&&!playing&&own?.[2]?'on':'hot'
 $('start').hidden=!net||!R?.host||playing;$('start').disabled=!R?.host||!allReady(R,R.id);$('start').textContent=sec?'START ('+sec+')':'START'
 $('holdGo').hidden=!net||!R?.host||playing||!(R.go||R.hold);$('holdGo').textContent=R?.hold?'Resume':'Hold'
 $('help').textContent=!net?'Pick a player below, then click a character. Take turns on one screen.':!R?'':playing?'Match in progress.':sec?'Starting in '+sec+'. You can still switch characters.':R.hold?(R.host?'Countdown on hold. Press START any time.':'The host paused the countdown.'):m<2?'Nobody here yet. Send the invite first.':!fair(live)?'Team Red and Team Blue need the same number of players.':!own?.[2]?'Click a character to ready up. ('+ok+'/'+m+')':ok+'/'+m+' ready. '+(R.host?'START unlocks when everyone is ready.':'Waiting for the others.')
 globalThis.watching?.()
 cursors()
}
// Kursor tiap pemain di atas kartu karakter. Putus-putus = sedang melihat, garis = dipilih, ganda = siap.
let curEls={}
function cursors(){
 let grid=$('heroes').children;if(!grid?.length)return
 let net=!$('network').hidden,R=room,list=net?(R?R.m:[]):locals(),keep={}
 list.forEach(([id,h,ready],i)=>{let me=net?id===R.id:i===who,see=ready?-1:me?peek:net?R.cur[id]??-1:-1,at=see>=0?see:h,el=curEls[id],card=grid[at<0?heroes.length:at],g=i*3
 if(!el){el=curEls[id]=document.createElement('div');el.append(document.createElement('span'));$('curs').append(el)}
 keep[id]=1;el.className=ready?'ok':see>=0&&see!==h?'':'on';el.firstChild.textContent='P'+(i+1);el.style.setProperty('--c',SEAT[i]);el.style.setProperty('--x',6+i*13+'%')
 Object.assign(el.style,{left:card.offsetLeft-3-g/2+'px',top:card.offsetTop-3-g/2+'px',width:card.offsetWidth+6+g+'px',height:card.offsetHeight+6+g+'px'})})
 for(let id in curEls)if(!keep[id]){curEls[id].remove();delete curEls[id]}}
globalThis.addEventListener?.('resize',()=>{if($('box').open)cursors()})
// Kirim posisi kursor sendiri, paling sering empat kali per detik (dipanggil dari watch).
function sendCur(){let R=room,h=R.m.find(x=>x[0]===R.id)?.[2]?-1:peek;if(h!==(R.sent??-1)){R.sent=h;tx({k:'cur',h})}}
function setupOpen(v){$('setup').hidden=!v;$('change').textContent=v?'Done':'Map & Mode';$('change').ariaExpanded=v}
$('change').onclick=()=>setupOpen($('setup').hidden)
$('start').onclick=()=>{let R=room;if(!R?.host||playing||!allReady(R,R.id))return;R.m.find(x=>x[0]===R.id)[2]=1;begin()}
$('holdGo').onclick=()=>{let R=room;if(!R?.host||playing)return;R.hold=R.hold?0:1;if(R.hold)R.go=0;readyCheck(R);beat(R);sync()}
function kick(R,id){let i=R.m.findIndex(x=>x[0]===id);if(!R.host||playing||i<0||id===R.id)return;R.m.splice(i,1);R.ban.add(id);delete R.seen[id];tx({k:'kick',to:id});readyCheck(R);beat(R);sync()}
const tap=(id,f)=>$(id).onclick=e=>{let k=e.target.closest?.('[data-k]')?.dataset.k;if(k){let i=k.indexOf('-');f(k.slice(0,i),k.slice(i+1))}}
tap('rules',(k,v)=>setup({[k]:k==='big'?+v:v}));tap('maps',(k,v)=>setup({map:+v}))
tap('roomList',(k,v)=>enter(v))
$('pub').onclick=()=>{let R=room;if(!R?.host)return;R.cfg.pub=cfg.pub=R.cfg.pub===0?1:0;keep('sambal-pub',cfg.pub);shout(R,R.cfg.pub===0);sync();lobby()}
tap('list',(k,v)=>{if(k==='kick')kick(room,v);else if(k==='who'){who=+v;lobby()}else if(k==='team'){let R=room;R.host?joinTeam(R,R.id,+v):tx({k:'team',t:+v})}})
tap('heroes',(k,v)=>{peek=-1;let R=room;if($('network').hidden)pickLocal(who,+v);else if(R.host)pick(R,R.id,+v,1);else{let e=R.m.find(x=>x[0]===R.id);if(!e||playing||clash(R.m,e,+v))return;e[1]=+v;e[2]=1;tx({k:'pick',hero:+v,on:1});lobby()}})
tap('items',(k,v)=>{let R=room,net=!$('network').hidden,own=net?R?.m.find(x=>x[0]===R.id):locals()[who];if(!own)return
 let i=+v,bag=own[5].includes(i)?own[5].filter(x=>x!==i):[...own[5],i].slice(-2)
 if(!net){localKit[who]=bag;return lobby()}
 kit=bag;keep('sambal-item',JSON.stringify(bag));R.host?setKit(R,R.id,bag):tx({k:'items',v:bag})})
function setKit(R,id,v){let e=R.m.find(x=>x[0]===id);if(e&&!playing&&okItems(v))e[5]=v.slice();beat(R);sync()}
function setName(R,id,v){let e=R.m.find(x=>x[0]===id);if(e)e[4]=clean(v);beat(R);sync()}
$('nick').value=nick
$('nick').onchange=()=>{nick=$('nick').value=clean($('nick').value);keep('sambal-nama',nick);let R=room;if(R)R.host?setName(R,R.id,nick):tx({k:'name',v:nick})}
// Emote: langsung ke semua orang, tidak memengaruhi permainan.
let lastEmo=-1e9,emoAt={}
$('emotes').innerHTML=EMOTES.map((e,i)=>'<button type=button data-k="emo-'+i+'" aria-label="'+e[1]+'">'+stick(i)+' <span>'+e[1]+'</span></button>').join('')
$('endEmo').innerHTML=$('lobbyEmo').innerHTML=EMOTES.map((e,i)=>'<button type=button data-k="emo-'+i+'" aria-label="'+e[1]+'">'+stick(i)+'</button>').join('')
tap('lobbyEmo',(k,v)=>{if(!room||playing||now()-lastEmo<1200)return;lastEmo=now();bubble(room.id,EMOTES[+v][1],+v);logChat(room.id,EMOTES[+v][1],+v);tx({k:'emo',e:+v})})
tap('endEmo',(k,v)=>{if(!room||now()-lastEmo<1200)return;lastEmo=now();bubble(room.id,EMOTES[+v][1],+v);logChat(room.id,EMOTES[+v][1],+v);tx({k:'emo',e:+v})})
tap('emotes',(k,v)=>{document.activeElement?.blur?.();let i=room?seat():G.turn;if(!playing||i<0||now()-lastEmo<1200)return;lastEmo=now();pop(i,EMOTES[+v][1],+v);if(room){logChat(room.id,EMOTES[+v][1],+v);tx({k:'emo',e:+v})}})
// Chat room. Teks dipasang lewat textContent, jadi tidak bisa menyisipkan HTML.
let chats=[],lastChat=-1e9,chatAt={}
const tidy=s=>String(s??'').replace(/[\p{Cc}\p{Cf}\s]+/gu,' ').trim().slice(0,120)
function chatPlace(){$('main').className=room?'net':'';let el=$('chat'),slot=$($('box').open?'chatLobby':$('result').open?'chatEnd':'chatGame');el.hidden=!room;if(el.parentNode!==slot){slot.append(el);$('chatLog').scrollTop=1e6}}
// Satu baris di jendela chat. e = nomor emote, digambar kecil di samping teksnya.
function logChat(id,txt,e){let R=room;if(!R)return;let who=R.m.find(x=>x[0]===id),row=document.createElement('p'),name=document.createElement('strong')
 name.textContent=(who?.[4]||'P'+(R.m.indexOf(who)+1))+': ';row.append(name);if(e>=0){let s=document.createElement('span');s.className='st';s.style.backgroundPosition=e*20+'% 0';row.className='emo';row.append(s,' ')}
 row.append(txt);chats.push(row);while(chats.length>60)chats.shift().remove?.()
 $('chatLog').append(row);$('chatLog').scrollTop=1e6}
function addChat(id,txt){let i=room.P.indexOf(id);logChat(id,txt);txt=txt.length>26?txt.slice(0,25)+'…':txt;bubble(id,txt);if(playing&&i>=0)pop(i,txt)}
// Balon chat dan emoji di atas kursi, hanya di lobi.
let talk={}
function bubble(id,txt,e){talk[id]={txt,e,until:now()+3500};if($('box').open)lobby();if($('result').open){ending();setTimeout(()=>{if($('result').open)ending()},3550)}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function say(){let v=tidy($('chatText').value);if(!v||!room||now()-lastChat<600)return
 if(!connected(room))return statusMsg('Not connected yet. Message not sent.')
 lastChat=now();$('chatText').value='';addChat(room.id,v);tx({k:'chat',v})}
$('chatSend').onclick=say
$('chatText').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();say()}else if(e.key==='Escape'){e.preventDefault();$('chatText').blur()}}
$('box').onclose=()=>{chatPlace();globalThis.unwatch?.()}
tap('tools',(k,v)=>{document.activeElement?.blur?.();if(!charge)request(k==='ss'?'ss':'i'+v)})
for(let ev of ['onpointerover','onfocusin'])$('heroes')[ev]=e=>{let k=e.target.closest?.('[data-k]')?.dataset.k;if(k&&e.pointerType!=='touch'){peek=+k.slice(5);lobby()}}
$('heroes').onpointerleave=()=>{peek=-1;lobby()}
// Ganti aturan membatalkan semua Ready, supaya tidak ada yang kaget.
function setup(part){let R=room;if(R&&(!R.host||playing))return
 let c=conf(),was=c.mode;Object.assign(c,part)
 if(R){R.m.forEach((e,i)=>{e[2]=0;if(c.mode==='team'&&was!=='team')e[3]=i%2;if(clash(R.m,e,e[1]))e[1]=-1});R.go=0;beat(R);return sync()}
 if(c.mode==='team'&&localIds.length%2)resize(localIds.length+1)
 localIds.forEach((_,i)=>{let l=locals();if(clash(l,l[i],l[i][1]))localIds[i]=-1});lobby()}
function pickLocal(i,hero){let l=locals(),j=l.findIndex((x,k)=>k!==i&&hero>=0&&x[1]===hero&&(cfg.mode!=='team'||x[3]===l[i][3]));if(j>=0)localIds[j]=localIds[i];localIds[i]=hero
 l=locals();if(j>=0&&clash(l,l[j],localIds[j]))localIds[j]=-1;lobby()}
function pick(R,id,hero,on){let e=R.m.find(x=>x[0]===id);if(e&&int(hero,-1,heroes.length-1)&&!clash(R.m,e,hero)){e[1]=hero;if(on&&!playing){e[2]=1;readyCheck(R)}}beat(R);sync()}
function joinTeam(R,id,t){let e=R.m.find(x=>x[0]===id);if(!e||playing||!int(t,0,1)||e[3]===t||R.m.filter(x=>x[3]===t).length>=MAX/2)return
 if(clash(R.m,e,e[1],t)){e[1]=-1;e[2]=0}e[3]=t;readyCheck(R);beat(R);sync()}
$('play').onclick=()=>{let R=room;if(!R||$('network').hidden)return R?0:begin();if(playing)return R.host&&toLobby()
 let v=!R.m.find(x=>x[0]===R.id)?.[2];if(R.host)setReady(R,R.id,v);else tx({k:'ready',on:v})}

// ---- Koneksi
function save(){try{room?sessionStorage.setItem(KEY,JSON.stringify({code:room.code,id:room.id,host:room.host,was:room.was,wasGone:room.gone,cfg:room.cfg,m:room.m,P:room.P,g:room.g,won:room.won,playing,G:film?film.end:G})):sessionStorage.removeItem(KEY)}catch{}remember()}
// Catatan di browser (bukan cuma di tab), supaya yang menutup tab bisa kembali ke kursinya. Host dan tamu disimpan terpisah.
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(KEY+k));v===null?localStorage.removeItem(KEY+k):localStorage.setItem(KEY+k,JSON.stringify(v))}catch{}}
function remember(more){let R=room;if(R&&!(playing&&seat()<0))store(R.host?':host':':tamu',{code:R.code,id:R.id,t:Date.now(),...(R.host?{cfg:R.cfg,m:R.m,P:R.P,g:R.g,won:R.won,playing,G:film?film.end:G}:{}),...more})}
// Host yang membuka lagi link room-nya sendiri melanjutkan sebagai host, asal tab lamanya sudah mati.
function enter(code){let h=store(':host');h?.code===code&&(h.gone||Date.now()-h.t>300000)?openNet(code,true,h):openNet(code,false)}
async function openNet(code,host,old){
 let rec=!host&&!old&&store(':tamu'),was=old?.was||(rec?.code===code?rec.id:''),gone=old?.was?old.wasGone:!!rec?.gone
 leaveRoom()
 let R=room={was,gone,sid:Date.now(),fresh:!old,code,host,id:old?.id||randomId(12),m:old?.m||[],P:old?.P||[],g:old?.g||0,won:old?.won,cfg:old?.cfg||{...cfg},off:[],go:0,hold:0,cur:{},ban:new Set,net:{},seen:{},dup:new Set,inbox:[],log:[],pend:null,ahead:0,ticks:0,heard:-1e9,born:now(),last:now()}
 if(host&&!R.m.length)R.m=[[R.id,0,0,0,nick,kit,0]];for(let [id] of R.m)R.seen[id]=now()
 playing=!!(old?.g&&old.playing);if(playing){G=old.G;film=null;terrain();due=now()+turnMs()}
 statusMsg('Connecting…');sync();if(!playing)popup(true)
 let dig=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s)))
 try{R.key=await crypto.subtle.importKey('raw',await dig('sambal-arena17-key:'+code),'AES-GCM',false,['encrypt','decrypt']);R.topic='sambal-arena/'+Array.from((await dig('sambal-arena17-topic:'+code)).slice(0,16),b=>b.toString(16).padStart(2,'0')).join('')}
 catch{leaveRoom();popup(true);return statusMsg('This browser is not supported. Try the https link.')}
 if(R!==room)return
 for(let s of SERVERS)dial(R,s);R.timer=setInterval(()=>tick(R),1000)
}
function leaveRoom(quiet){
 let R=room;if(!R)return;if(!quiet){tx({k:'bye'});shout(R,1);R.host?store(':host',null):remember({gone:1,left:1})}room=null;clearInterval(R.timer);for(let x of chats.splice(0))x.remove?.();setTimeout(()=>{for(let x of Object.values(R.net))x.ws.close()},400)
 playing=true;due=0;$('box').close();$('result').close();start(locals());sync()
}
$('leave').onclick=()=>{leaveRoom();statusMsg('')}
const str=s=>{let b=enc.encode(s);return [b.length>>8,b.length&255,...b]}
function packet(type,...parts){let n=parts.reduce((s,p)=>s+p.length,0),out=[type],m=n;do{let d=m%128;m=Math.floor(m/128);out.push(m?d|128:d)}while(m);let r=new Uint8Array(out.length+n),at=out.length;r.set(out);for(let p of parts){r.set(p,at);at+=p.length}return r}
const live=R=>R===room||R===hall
function dial(R,srv){
 if(!live(R))return
 let [url,user]=srv,ws=new WebSocket(url,'mqtt'),x=R.net[url]={ws,up:false},buf=new Uint8Array(0),ping,done,slow=setTimeout(()=>{if(!x.up)ws.close()},12000);ws.binaryType='arraybuffer'
 ws.onopen=()=>ws.send(packet(0x10,str('MQTT'),[4,user?0xC2:2,0,45],str('sa'+randomId(16)),user?[...str(user),...str(user)]:[]))
 ws.onmessage=e=>{x.wait=0;let add=new Uint8Array(e.data),all=new Uint8Array(buf.length+add.length);all.set(buf);all.set(add,buf.length);buf=all
 for(;;){let len=0,mul=1,i=1,b;do{if(i>=buf.length)return;b=buf[i++];len+=(b&127)*mul;mul*=128}while(b&128&&i<5)
 if(len>60000)return ws.close();if(buf.length<i+len)return
 let type=buf[0]>>4,body=buf.slice(i,i+len);buf=buf.slice(i+len)
 if(type===2){if(body[1])return ws.close();ws.send(packet(0x82,[0,1],str(R.topic),[0]));x.ping=()=>{if(ws.readyState===1)ws.send(Uint8Array.of(0xC0,0));x.wait=1};ping=setInterval(()=>x.wait?x.end():x.ping(),20000)}
 else if(type===9){x.up=true;if(R===hall)hallList();if(R===room){hello(R);statusMsg(playing?'Connected.':R.host?'Room ready. Use Copy Invite to bring friends.':R.heard<0?'Looking for the room…':'Connected.');sync()}}
 else if(type===3)(R===hall?hear:rx)(R,body.slice(2+body[0]*256+body[1]))}}
 // Koneksi mati tidak selalu memberi kabar (HP terkunci, ganti wifi). Ping tanpa balasan berarti sambung ulang.
 x.end=()=>{if(done)return;done=1;ws.onmessage=null;clearInterval(ping);clearTimeout(slow);x.up=false;try{ws.close()}catch{}if(live(R)){if(R===room)sync();setTimeout(()=>dial(R,srv),x.fast?100:3000+Math.random()*3000)}};ws.onclose=x.end
}
function wake(){let R=room;if(!R||document.hidden)return;remember();hello(R)
 for(let x of Object.values(R.net))if(x.up){x.ping();setTimeout(()=>{if(x.wait){x.fast=1;x.end()}},4000)}}
globalThis.addEventListener?.('online',wake);globalThis.addEventListener?.('pageshow',wake);document.addEventListener('visibilitychange',wake)
globalThis.addEventListener?.('pagehide',()=>remember({gone:1}))
async function tx(msg){let R=room;if(!R?.key)return
 let iv=crypto.getRandomValues(new Uint8Array(12)),data=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},R.key,enc.encode(JSON.stringify({...msg,f:R.id,s:R.sid,i:randomId(10)}))))
 for(let x of Object.values(R.net))if(x.up&&x.ws.readyState===1)x.ws.send(packet(0x30,str(R.topic),iv,data))}
// ---- Daftar room. Host Public mengumumkan room-nya tiap 3 detik di satu topik bersama, yang sedang di menu mendengarkan.
// Isi pesan datang dari siapa saja, jadi semuanya diperiksa. Kunci topiknya ada di kode ini, jadi anggap daftar ini terbuka untuk umum.
let hall=null,rooms=new Map,sign
const hallKey=()=>sign??=(async()=>{let dig=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s)));return {key:await crypto.subtle.importKey('raw',await dig('sambal-arena17-hall-key'),'AES-GCM',false,['encrypt','decrypt']),topic:'sambal-arena/'+Array.from((await dig('sambal-arena17-hall')).slice(0,16),b=>b.toString(16).padStart(2,'0')).join('')}})()
async function shout(R,gone){
 if(!R?.host||!gone&&R.cfg.pub===0)return
 let on=R.m.filter(([id])=>here(R,id)).length,msg={c:R.code,t:Date.now(),gone:gone?1:0,h:nick,n:on,mode:R.cfg.mode,map:R.cfg.map,big:R.cfg.big||crowd(on)?1:0,play:playing?1:0}
 try{let {key,topic}=await hallKey(),iv=crypto.getRandomValues(new Uint8Array(12)),data=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(msg))))
 for(let x of Object.values(R.net))if(x.up&&x.ws.readyState===1)x.ws.send(packet(0x30,str(topic),iv,data))}catch{}}
async function hear(L,b){let m;try{m=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},L.key,b.slice(12))))}catch{return}
 if(L===hall)listed(m)}
function listed(m){
 if(!m||typeof m.c!=='string'||!/^[A-Z2-9]{6}$/.test(m.c)||!int(m.t,1,1e14)||!int(m.gone,0,1)||!int(m.n,0,MAX)||!okCfg(m)||!int(m.play,0,1))return
 // Pesan sama datang lewat tiga server, urutannya bisa tertukar.
 let old=rooms.get(m.c);if(old&&m.t<=old.t||!old&&rooms.size>=40)return
 rooms.set(m.c,{c:m.c,t:m.t,gone:m.gone,h:clean(m.h),n:m.n,mode:m.mode,map:m.map,big:m.big,play:m.play,at:now()});hallList()}
function hallList(){
 for(let [c,r] of rooms)if(now()-r.at>11000)rooms.delete(c)
 let open=[...rooms.values()].filter(r=>!r.gone&&r.n).sort((a,b)=>a.play-b.play||(a.n>=MAX)-(b.n>=MAX)||(a.c<b.c?-1:1))
 put('roomList',open.map(r=>'<div class=open><strong>'+(esc(r.h)||'No name')+'</strong><span>'+r.n+'/'+MAX+' · '+(r.mode==='team'?'Team Battle':'Free for All')+' · '+(r.map<0?'Random Map':MAPS[r.map].name)+(r.big?' · Big':'')+'</span>'+(r.play?'<em>In game</em>':'')+btn('open-'+r.c,false,r.n>=MAX,r.n>=MAX?'Full':'Join')+'</div>').join('')||'<p>'+(hall&&upNow(hall)&&now()-hall.born>6000?'No open rooms yet. Create one and it shows up here.':'Looking for rooms…')+'</p>')}
// Dengarkan hanya saat menu online terbuka dan belum masuk room.
function roam(){let want=!room&&!!$('box').open&&!$('network').hidden&&!document.hidden
 if(want&&!hall){let L=hall={net:{},born:now()};hallKey().then(k=>{if(L!==hall)return;Object.assign(L,k);for(let s of SERVERS)dial(L,s)},()=>{})}
 else if(!want&&hall){let L=hall;hall=null;rooms.clear();for(let x of Object.values(L.net))x.ws.close()}
 if(hall)hallList()}
async function rx(R,b){let m;try{m=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},R.key,b.slice(12))))}catch{return}
 // Room yang sama dibuka lagi di tab lain: tab terbaru yang lanjut, tab ini berhenti.
 if(R===room&&m?.f===R.id&&m.s>R.sid){leaveRoom(true);popup(true);return statusMsg('This room is already open in another tab.')}
 if(R!==room||!m||m.f===R.id||typeof m.f!=='string'||typeof m.i!=='string'||R.dup.has(m.i))return
 R.dup.add(m.i);if(R.dup.size>400)R.dup.delete(R.dup.values().next().value);incoming(R,m)}
function hello(R){R.host?beat(R):tx({k:'hi',name:nick,items:kit,...(R.was&&seat()<0?{was:R.was,gone:R.gone}:{}),g:R.g,n:G.n,q:G.q,film:!!film})}
function beat(R){tx({k:'beat',g:R.g,n:G.n,q:G.q,film:!!film,m:R.m,cfg:R.cfg,P:R.P,off:R.m.map(x=>x[0]).filter(id=>!here(R,id)),play:playing,go:R.go?Math.max(0,Math.round(R.go-now())):0,hold:R.hold,left:film?null:Math.round(left())})}
function pushState(){if(!film)tx({k:'state',g:room.g,P:room.P,G})}
const okIds=a=>Array.isArray(a)&&a.length<=MAX&&a.every(v=>typeof v==='string'&&v.length<20)
const okCfg=c=>c&&['ffa','team'].includes(c.mode)&&int(c.map,-1,MAPS.length-1)&&int(c.big,0,1)
function okState(g,P){let {w:W,h:H}=SIZES[g?.big?1:0];return g&&int(g.map,0,MAPS.length-1)&&int(g.big,0,1)&&['ffa','team'].includes(g.mode)&&Array.isArray(g.last)&&g.last.length===2&&g.last.every(v=>int(v,-1,MAX-1))&&int(g.n,0,1e6)&&int(g.q,0,1e6)&&int(g.seed,0,1e6)&&okIds(P)&&Array.isArray(g.units)&&int(g.units.length,2,MAX)&&g.units.length===P.length&&int(g.turn,0,P.length-1)
 &&g.units.every(u=>u&&int(u.id,0,heroes.length-1)&&int(u.tm,0,g.mode==='team'?1:MAX-1)&&int(u.x,-99,W+99)&&int(u.y,-99,H+99)&&int(u.hp,0,HPMAX)&&(u.d===1||u.d===-1)&&int(u.move,0,FUEL)&&int(u.a,...ANG[u.id])&&int(u.p,12,100)&&int(u.ss,0,100)&&okItems(u.it)&&int(u.arm,0,3)&&int(u.sh,0,1)&&int(u.used,0,1))
 &&Array.isArray(g.holes)&&g.holes.length<3000&&g.holes.every(h=>Array.isArray(h)&&(h.length===3||h.length===4&&h[3]===4)&&int(h[0],-99,W+99)&&int(h[1],-9999,H+99)&&int(h[2],1,99))
 &&Array.isArray(g.st)&&g.st.length===g.units.length&&g.st.every(a=>Array.isArray(a)&&a.length===NOL.length&&a.every(v=>int(v,0,1e8)))}
// Pemain yang kembali dengan identitas baru mengambil lagi kursi lamanya, asal kursi itu memang kosong.
// Dikenali dari catatan browser, atau dari nama yang sama kalau pindah browser atau HP.
function reclaim(R,m){
 let e=R.m.find(x=>x[0]===m.f);if(playing?R.P.includes(m.f):e)return
 let name=clean(m.name),free=R.m.filter(x=>x[0]!==R.id&&x[0]!==m.f&&(!playing||R.P.includes(x[0]))&&(!here(R,x[0])||x[0]===m.was&&(m.gone||now()-(R.seen[x[0]]??-1e9)>9000)))
 let same=free.filter(x=>name&&x[4]===name),old=free.find(x=>x[0]===m.was)||(same.length===1?same[0]:0);if(!old)return
 let id=old[0];R.m=R.m.filter(x=>x!==e);R.P=R.P.map(v=>v===id?m.f:v);old[0]=m.f;if(!playing)old[2]=0
 delete R.seen[id];R.seen[m.f]=now();beat(R);if(playing&&!film)pushState();sync()}
function incoming(R,m){
 if(R.host){
 if(R.ban.has(m.f))return m.k==='hi'?tx({k:'kick',to:m.f}):0
 if(m.k==='hi')reclaim(R,m)
 let back=!here(R,m.f),e=R.m.find(x=>x[0]===m.f)
 if(m.k==='hi'){
 if(!e){if(R.m.length>=MAX){let d=R.m.findIndex(([id])=>!here(R,id)&&!(playing&&R.P.includes(id)));if(d<0)return tx({k:'full',to:m.f});R.m.splice(d,1)}
 let e=[m.f,-1,0,R.m.filter(x=>x[3]).length*2<R.m.length?1:0,clean(m.name),okItems(m.items)?m.items:[0,3],0];R.m.push(e);e[1]=heroes.findIndex((_,i)=>!R.m.some(x=>x[1]===i));back=true}
 R.seen[m.f]=now();if(back){beat(R);sync()}
 if(playing&&!film&&(m.g!==R.g||!m.film&&later(m,G)<0||m.force))pushState();return}
 if(!e)return
 if(m.k==='bye'){delete R.seen[m.f];if(!playing)R.m=R.m.filter(x=>x!==e);beat(R);return sync()}
 R.seen[m.f]=now();if(m.k==='pick')return pick(R,m.f,m.hero,m.on===1)
 if(m.k==='name')return setName(R,m.f,m.v)
 if(m.k==='items')return setKit(R,m.f,m.v)
 if(m.k==='team')return joinTeam(R,m.f,m.t)
 if(m.k==='ready')return setReady(R,m.f,m.on)
 if(m.k==='again'){if(playing&&over()&&!film&&m.g===R.g)toLobby();return}
 }else if(m.k==='beat'){
 if(!okIds(m.P)||!okIds(m.off)||!Array.isArray(m.m)||m.m.length>MAX||!m.m.every(x=>Array.isArray(x)&&typeof x[0]==='string'&&int(x[1],-1,heroes.length-1)&&int(x[2],0,1)&&int(x[3],0,1)&&okItems(x[5])&&int(x[6],0,1e4))||!okCfg(m.cfg))return
 let first=R.heard<0;R.boss=m.f;R.heard=now();R.m=m.m.map(x=>[x[0],x[1],x[2],x[3],clean(x[4]),x[5],x[6]]);R.cfg={mode:m.cfg.mode,map:m.cfg.map,big:m.cfg.big};R.off=m.off;R.hold=m.hold?1:0;if(playing&&m.g===R.g&&m.P.length===G.units.length)R.P=m.P;R.go=int(m.go,1,WAIT)?now()+m.go:0
 if(first)statusMsg(m.g&&!playing?'Match in progress. You join next round.':'')
 if(!m.m.some(x=>x[0]===R.id)||m.g!==R.g)hello(R)
  else if(playing&&m.play===false)return film?sync():toLobby()
 else if(playing&&!film){
 if(m.n===G.n&&int(m.left,0,TURN+OMEN))due=now()+m.left
 if(!m.film&&later(m,G)<0){for(let cmd of R.log)if(cmd[0]===m.n&&cmd[1]>=m.q)tx({k:'act',g:R.g,cmd});if(++R.ahead>=3){R.force=true;tx({k:'hi',g:R.g,n:G.n,q:G.q,force:true})}}else R.ahead=0}
 sync();return drain()
 }else if(m.k==='state'){if(R.boss&&m.f!==R.boss)return;R.heard=now();return adopt(R,m)}
 else if(m.k==='full'&&m.to===R.id){leaveRoom();popup(true);return statusMsg('Room is full. The limit is '+MAX+' players.')}
 else if(m.k==='kick'&&m.to===R.id&&m.f===R.boss){leaveRoom();popup(true);return statusMsg('The host removed you. To come back, enter the room code again.')}
 else if(m.k==='bye'&&m.f===R.boss){R.heard=-1;statusMsg('The host left. Wait for them, or create a new room.');sync();return popup(true)}
 if(m.k==='chat'){let v=tidy(m.v);if(v&&R.m.some(x=>x[0]===m.f)&&!(now()-chatAt[m.f]<300)){chatAt[m.f]=now();addChat(m.f,v)}return}
 if(m.k==='cur'){if(!playing&&int(m.h,-1,heroes.length-1)){R.cur[m.f]=m.h;if($('box').open)cursors()}return}
 if(m.k==='emo'&&int(m.e,0,EMOTES.length-1)){let i=R.P.indexOf(m.f);if((!playing||i>=0)&&!(now()-emoAt[m.f]<800)){emoAt[m.f]=now();bubble(m.f,EMOTES[m.e][1],m.e);if(R.m.some(x=>x[0]===m.f))logChat(m.f,EMOTES[m.e][1],m.e);if(playing)pop(i,EMOTES[m.e][1],m.e)}return}
 if(m.k==='act'&&m.g===R.g&&playing&&Array.isArray(m.cmd)&&int(m.cmd[0],0,1e6)&&int(m.cmd[1],0,1e6)&&!R.inbox.some(e=>e.f===m.f&&e.cmd[0]===m.cmd[0]&&e.cmd[1]===m.cmd[1])){R.inbox.push({f:m.f,g:m.g,cmd:m.cmd});drain()}
}
function adopt(R,m){
 if(!int(m.g,1,1e6)||!okState(m.G,m.P))return
 let g=m.G;g={turn:g.turn,n:g.n,q:g.q,seed:g.seed,map:g.map,big:g.big,mode:g.mode,last:g.last,holes:g.holes,st:g.st,units:g.units.map(u=>({id:u.id,tm:u.tm,x:u.x,y:u.y,hp:u.hp,d:u.d,move:u.move,a:u.a,p:u.p,ss:u.ss,it:u.it,arm:u.arm,sh:u.sh,used:u.used}))}
 if(m.g===R.g&&!playing)return
 if(m.g!==R.g){if(m.g<R.g)return;R.g=m.g;R.P=m.P;R.log=[];R.inbox=[];R.pend=null;R.ahead=0;playing=true;G=g;film=null;due=now()+turnMs();terrain();$('result').close();$('box').close();return sync()}
 if(film&&g.n<=film.end.n){if(g.n===film.end.n)R.pend=g;return}
 if(later(g,G)<0&&!R.force)return
 R.force=false;R.ahead=0;install(g);drain()}
function tick(R){if(R!==room)return
 if(R.ticks%3===1)shout(R)
 let gap=now()-R.last;R.last=now()
 if(gap>5000){due=Math.max(due,now()+5000);for(let id in R.seen)R.seen[id]=Math.max(R.seen[id],now()-5000)}
 // Pemilik room membuka link-nya lagi dan tidak ada host yang menjawab: lanjutkan sebagai host.
 if(!R.host&&R.fresh&&R.heard<0&&upNow(R)&&now()-R.born>9000){let h=store(':host');if(h?.code===R.code){leaveRoom(true);return openNet(R.code,true,h)}}
 if(++R.ticks%4===0||!R.host&&R.heard<0&&R.ticks%2===0){hello(R);sync()}
 if(!upNow(R)&&now()-R.born>10000)statusMsg('Still connecting, trying again…')
 else if(!R.host&&R.heard<-1&&now()-R.born>10000)statusMsg('Room '+R.code+' not found. Check the code and make sure the host still has the game open.')}
// Penjaga waktu. Tetap jalan walau tab tersembunyi dan animasi berhenti.
function clock(){let run=due&&playing&&!film&&!over(),s=Math.ceil(left()/1000);$('clock').textContent=run?s:'';$('clock').className=run&&s<=5?'hurry':''}
function watch(){
 roam()
 if(room&&!playing){readyCheck(room);if(room&&!playing&&$('box').open){sendCur();lobby()}}
 if(film){if(now()-film.start>(film.frames.length+film.hold+(film.slow?90:0))/.06+1200)settle();return}
 clock();if(!due||!playing||over())return
 if(!room){if($('box').open)due+=250;else if(!left()){next();turnStart();sync()}return}
 if(!left()&&!$('fire').disabled)sync()
 if(!room.host)return
 let away=!here(room,room.P[G.turn]);if(now()>due+GRACE||away&&left()<turnMs()-3000){next();turnStart();pushState();sync();drain()}}
// Baca room tersimpan sebelum sync() pertama, karena sync() menimpa simpanan itu.
let saved;try{saved=JSON.parse(sessionStorage.getItem(KEY))}catch{}
setInterval(watch,250);sync()

$('create').onclick=()=>openNet(randomId(6),true)
$('join').onclick=()=>{let v=$('joinCode').value.trim().toUpperCase();if(/^[A-Z2-9]{6}$/.test(v))enter(v);else statusMsg('Room codes have 6 characters.')}
$('joinCode').onkeydown=e=>{if(e.key==='Enter')$('join').click()}
const invite=()=>/^https?:/.test(location.protocol)?location.href.split('#')[0]+'#'+room.code:room.code
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(invite());statusMsg('Invite copied. Send it to your friends.')}catch{statusMsg('Could not copy. Send your friends the code '+room.code+'.')}}
{let h=(globalThis.location?.hash||'').slice(1).toUpperCase(),ok=/^[A-Z2-9]{6}$/.test(h)
 if(SHOW);else if(saved?.code&&(!ok||saved.code===h))openNet(saved.code,saved.host,saved)
 else if(ok&&[store(':host'),store(':tamu')].some(r=>r?.code===h&&!r.left))enter(h)
 else if(ok){$('joinCode').value=h;popup(true);statusMsg('You are invited to room '+h+'. Enter your name, then press Join.')}
 else popup(true)}
