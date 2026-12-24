// LAYAR WATCH: contoh tembakan tiap karakter dari game asli, dijalankan di jendela kecil (iframe halaman ini dengan ?show).
// Tidak ada video. Kalau senjata berubah, jalankan node work/ukur-preview.cjs supaya bidikannya tetap kena.
// CONTOH[karakter] = [SHOT, PERFECT, ULTIMATE], masing-masing [map, x penembak, x lawan, sudut, tenaga, damage].
const CONTOH=[[[0,460,1020,56,66,136],[0,460,1320,76,70,282],[0,460,1320,62,82,374]],[[1,460,880,40,48,164],[1,460,1320,60,70,301],[1,460,880,22,74,450]],[[2,460,1160,44,68,165],[2,460,1320,72,100,342],[2,460,1320,56,78,346]],[[3,460,1020,14,34,169],[3,460,1320,6,60,413],[3,460,1160,6,82,450]],[[4,460,1320,6,76,167],[4,460,1020,10,34,320],[4,460,1320,36,62,376]],[[0,460,1320,36,58,167],[0,460,1320,44,56,450],[0,460,880,28,38,450]],[[1,460,880,30,74,164],[1,460,1320,42,80,349],[1,460,1020,26,34,351]],[[2,460,1320,46,70,166],[2,460,1320,42,62,442],[2,460,1320,36,58,343]],[[3,460,1160,32,58,127],[3,460,880,44,34,346],[3,460,1160,16,86,450]],[[4,460,880,18,42,185],[4,460,880,6,30,450],[4,460,1320,18,86,446]],[[0,460,1020,48,62,100],[0,460,1320,72,64,218],[0,460,1320,46,94,344]],[[1,460,1020,50,44,112],[1,460,1320,30,64,252],[1,460,1320,34,90,413]]]
const JENIS=['SHOT','PERFECT','ULTIMATE']
if(SHOW){
 document.documentElement.className='show';wind=()=>0;weather=()=>({k:MOON,on:false,x:0,left:9}) // cuaca mati
 let turnNo=0
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),gambar=()=>Object.values(lazy).every(im=>im.ok)
 // Satu putaran: arahkan, isi tenaga, tembak, lalu ulang. Berhenti begitu ada pilihan baru.
 async function putar(id,kind){
  let me=++turnNo,[m,x0,x1,a,p]=CONTOH[id][kind],foe=id?0:1,ganti=()=>me!==turnNo
  for(;;){
   make([id,foe],12,{map:m});playing=true;due=omen=0;pops=[];shots=[];kena=[];chunks=[];hits=[];stopLoad()
   let [u,o]=G.units;Object.assign(u,{x:x0,d:1,p:12,a:clamp(a-22,...ANG[id])});Object.assign(o,{x:x1,d:-1});for(let v of G.units)v.y=floorAt(v.x,400)
   if(kind===2){u.ss=100;u.arm=1}
   terrain();sync();focus()
   for(let i=0;i<80&&!gambar();i++)await wait(100)
   if(ganti())return;parent.postMessage({watch:'siap',id,kind},'*');await wait(450)
   while(active().a!==a){if(ganti())return;active().a+=Math.sign(a-active().a);await wait(22)}
   await wait(250);if(ganti())return
   mark=12;charge=now();while((setPower(),active().p)<p){await wait(16);if(ganti())return stopLoad()}
   stopLoad();act([G.n,G.q,'fire',a,p])
   while(film){await wait(60);if(ganti())return}
   await wait(1100);if(ganti())return}}
 addEventListener('message',e=>{let {id,kind,suara}=e.data?.show||{};if(e.source!==parent||!int(id,0,heroes.length-1)||!int(kind,0,2))return;sound=!!suara;if(sound)unlock();putar(id,kind)})
 parent.postMessage({watch:'buka'},'*')
}else{
 let el=document.createElement('div'),id=0,kind=0,open=false,asal=null
 el.id='watch';el.hidden=true;$('box').append(el)
 el.innerHTML='<div class=layar role=dialog aria-modal=true aria-label="Character preview"><header><h3></h3><span id=watchTime></span><button type=button data-k=x-0 aria-label="Close preview">✕</button></header><div class=film><p>Loading…</p></div><p class=info></p><nav><button type=button data-k=step--1 aria-label="Previous character">◀</button>'+JENIS.map((t,i)=>'<button type=button data-k=kind-'+i+'>'+t+'</button>').join('')+'<button type=button data-k=step-1 aria-label="Next character">▶</button><button type=button class=hot data-k=pick-0></button></nav></div>'
 const q=s=>el.querySelector(s),kirim=()=>q('iframe')?.contentWindow.postMessage({show:{id,kind,suara:sound}},'*')
 const tile=()=>document.querySelector('[data-k="hero-'+id+'"]')
 function isi(){let h=heroes[id];q('.layar').style.setProperty('--c',h[2]);q('h3').textContent=h[0]+' · '+(kind===2?SS[id][0]:h[1]);q('.info').textContent=[h[3],PERFECT[id],SS[id][1]][kind]
  for(let b of el.querySelectorAll('[data-k^=kind]'))b.setAttribute('aria-pressed',b.dataset.k==='kind-'+kind)
  watching()}
 function ganti(){q('.film').classList.add('load');isi();kirim()}
 // Dipanggil lobby() setiap kali isinya berubah: hitungan mundur dan tombol PICK ikut keadaan room.
 globalThis.watching=()=>{if(!open)return;let t=tile(),mine=t?.getAttribute('aria-pressed')==='true',R=room,s=R?.go?Math.max(1,Math.ceil((R.go-now())/1000)):0
  q('#watchTime').textContent=s?'Starting in '+s:'';let b=q('.hot');b.disabled=!t||t.disabled||mine;b.textContent=mine?'PICKED':t?.disabled?'TAKEN':'PICK '+heroes[id][0].toUpperCase()}
 globalThis.unwatch=()=>{if(!open)return;open=false;el.hidden=true;q('iframe')?.remove();if(asal?.isConnected)asal.focus();else $('see')?.focus()}
 function buka(v){id=v;kind=0;open=true;asal=document.activeElement;el.hidden=false;q('.film').classList.add('load')
  let f=document.createElement('iframe');f.title='Shot preview';f.allow='autoplay';f.tabIndex=-1;f.src=location.href.split(/[?#]/)[0]+'?show';q('.film').append(f);isi();q('[data-k=kind-0]').focus()}
 addEventListener('message',e=>{if(!open||e.source!==q('iframe')?.contentWindow)return;if(e.data?.watch==='buka')kirim();if(e.data?.watch==='siap'&&e.data.id===id&&e.data.kind===kind)q('.film').classList.remove('load')})
 const geser=d=>{id=(id+d+heroes.length)%heroes.length;ganti()}
 tap('about',(k,v)=>{if(k==='see')buka(+v)})
 el.onclick=e=>{e.stopPropagation();if(e.target===el)return unwatch();let k=e.target.closest?.('[data-k]')?.dataset.k;if(!k)return;let i=k.indexOf('-'),v=k.slice(i+1);k=k.slice(0,i)
  if(k==='x')unwatch();else if(k==='step')geser(+v);else if(k==='kind'){kind=+v;ganti()}else if(k==='pick'){let t=tile();unwatch();t?.click()}}
 el.onkeydown=e=>{e.stopPropagation();if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();geser(e.key==='ArrowLeft'?-1:1)}}
 $('box').addEventListener('cancel',e=>{if(open){e.preventDefault();unwatch()}})
}
