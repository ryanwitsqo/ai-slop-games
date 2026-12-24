'use strict'
// Aturan permainan. Semua yang acak berasal dari G.seed supaya hasilnya sama di semua pemain.
// VW ikut bentuk layar (view.js), tidak dipakai di aturan.
let VW=960
const VH=500,FUEL=70,MAXP=6,HPMAX=1000,HEAL=200
// Angka damage di senjata dan ultimate ditulis dalam satuan kecil, lalu dikali SKALA saat meledak. BIG = batas PERFECT.
const SKALA=5,BIG=300,PAS={0:250,8:230,10:180,11:205},pas=id=>PAS[id]||BIG // PAS = batas PERFECT untuk senjata yang puncaknya di bawah 300
// Ukuran arena: 0 normal, 1 besar. base/fx/fy/fw/fh/lift = pengali susunan pijakan, v = kecepatan peluru, dist = pengali jarak bonus.
const SIZES=[
 {w:1600,h:800,edge:34,base:1.6,thick:122,fx:5/3,fy:1.55,fw:1.45,fh:1.25,lift:1.5,v:1.17,dist:1.45,props:4},
 {w:2240,h:960,edge:40,base:1.95,thick:130,fx:7/3,fy:1.85,fw:1.7,fh:1.35,lift:1.8,v:1.38,dist:1.95,props:6}
]
let W=1600,H=800
// nama, senjata, warna, penjelasan, kelebihan, kekurangan. Pemain cuma mengatur sudut dan tenaga, sifat senjata selalu tetap.
const heroes=[
 ['Oyen','Sarden Terkam','#62efde','Climbs first, then pounces down at a slant. Pick where the pounce starts.','Fast pounce that ignores wind','Gets blocked by platforms overhead'],
 ['Bebek Cabe','Sambal Pecah','#ff987b','Splits into three chilies. Headwind keeps them tight, tailwind spreads them out.','Huge damage when all three land','Drifts easily in the wind'],
 ['Kapi','Kelapa Sedot','#c2ed72','The blast sucks everyone nearby into the middle of the crater.','Drags enemies into holes or off edges','Heavy shot, and it can pull you in too'],
 ['Bubu','Bass Dorr','#d3a3ff','Flies in waves and hits with a big shove. Push enemies off their platform.','Strongest knockback','Wavy path is hard to aim'],
 ['Mochi','Wortel Loncat','#8fe9ff','Bounces three times and hurts more each time. Tailwind makes long hops, headwind short ones.','Damage grows with every bounce','Weak on a direct hit'],
 ['Kodok Volt','Setrum Langit','#ffd54e','Flies straight, then lightning strikes straight down. Power sets the distance.','Strikes from above, barely feels wind','Misjudge the power and you miss completely'],
 ['Pandan','Jangkar Selam','#9fb4ff','The anchor dives into the ground and bursts up further ahead. Land it short of the enemy.','Attacks from below, goes through hills','Less damage on a direct hit'],
 ['Lulu','Gelembung Usil','#ff9fd0','A bubble floats up, falls and pops wide. The higher it goes, the further wind carries it.','Widest single blast','Light damage, blown around easily'],
 ['Olin','Bon Beruntun','#ffa04d','Drops five receipts along its path. They fall at a slant with the wind.','Can hit several enemies at once','Each receipt hits lightly'],
 ['Kang Uru','Nampan Balik','#4fd6a0','A boomerang tray. Headwind snaps it back hard, tailwind carries it away. Close and flat, wind does nothing.','Can hit from behind','Hardest one to judge'],
 ['Drakula','Pembalut Bekas','#e0314f','Glides down like a bat and sniffs out nearby enemies. Bites heal you.','Steals HP and corrects a near miss','Slow glide, the wind carries it off'],
 ['Pak Jenderal','Nampan MBG','#d9b84a','The lunch tray lands and slides along the ground until it hits someone.','Slides under roofs, hits harder after a long slide','Stopped by bumps, crates and gaps']
]
// Kesulitan 1-3 bintang: seberapa susah dapat PERFECT, bukan seberapa kuat. Makin susah, PERFECT-nya makin sakit. PERFECT = syaratnya.
const STAR=[1,2,2,2,1,3,3,3,2,3,2,2],PERFECT=['Pounce from far away. The longer the pounce, the harder it hits.','Land all three chilies. Shoot high so they close up in time.','Drop it straight down on the enemy.','Shove an enemy into a crate, rock or another car.','Shoot flat and hit after the third bounce.','Shoot flat with the lightning right above their head.','Dive in from a distance and burst up right under them.','Shoot high. The longer it floats, the harder it hits.','Pass high above the enemy so more receipts land.','Hit just as the tray turns back, all three in a row.','Shoot high. The longer it glides, the harder it bites.','Land it short and let the tray slide into them.']
// STATUS diukur oleh work/ukur-status.cjs, jangan diubah tangan. Sidik: 442fe500f6
const STATS=[[275,143,93,99,17],[309,113,59,93,30],[331,111,55,98,-60],[222,147,93,97,78],[335,139,100,67,16],[445,99,48,100,14],[340,149,80,96,23],[429,201,80,17,24],[263,528,75,84,19],[450,163,94,73,24],[136,107,95,94,6],[244,143,97,98,23]]
const DEMO=[{"e":1015,"f":[[40,53],[57,72],[74,91],[90,109],[107,126],[123,142],[140,158],[156,174],[173,188],[190,202],[206,216],[223,228],[239,240],[256,252],[272,262],[289,272],[305,282],[322,290],[339,298],[355,305],[372,312],[388,318],[405,323],[421,328],[438,332],[455,335],[471,338],[488,340],[504,341],[521,342],[551,325],[589,298],[626,272],[663,246],[701,220],[738,194],[776,167],[813,141],[850,115],[888,89],[925,63],[962,37],[]],"b":[[125,982,23,48]],"m":17},{"e":782,"f":[[33,55],[46,79],[59,101],[72,123],[84,144],[97,164],[110,183],[123,202],[136,219],[149,236],[161,252],[174,267],[187,281],[200,294],[213,307],[225,318],[238,329],[251,339],[264,348],[277,356],[290,363],[302,370],[315,375],[328,380],[341,384],[354,387],[366,389],[379,390],[392,391],[402,395,405,390,407,386],[413,398,418,389,423,380],[423,401,430,387,438,373],[433,402,443,384,454,365],[443,403,456,380,469,357],[454,403,469,375,484,347],[464,402,482,370,500,337],[474,401,495,363,515,326],[484,398,507,356,530,314],[495,395,520,348,546,302],[505,390,533,339,561,288],[515,385,546,329,577,274],[525,379,559,319,592,258],[536,372,571,307,607,242],[546,364,584,295,623,225],[556,356,597,281,638,207],[566,346,610,267,653,188],[577,336,623,252,669,169],[587,325,635,237,684,148],[597,313,648,220,700,127],[607,300,661,202,715,105],[618,286,674,184,730,82],[628,272,687,165,746,58],[638,256,700,145,761,33],[648,240,712,124],[659,223,725,102],[669,205,738,79],[679,186,751,56],[689,166,762,35],[700,146],[710,125],[720,102],[730,79],[741,55],[751,30],[761,5],[]],"b":[[156,761,33,26],[171,762,35,26],[193,763,0,26]],"m":29},{"e":876,"f":[[41,55],[60,77],[79,97],[98,117],[117,136],[136,153],[155,170],[174,185],[193,200],[212,213],[231,225],[250,236],[269,246],[288,255],[307,263],[326,270],[345,276],[364,281],[383,284],[402,287],[421,288],[440,288],[459,288],[478,286],[497,283],[516,279],[535,274],[554,268],[573,260],[592,252],[611,243],[630,232],[649,221],[668,208],[687,194],[706,180],[725,164],[744,147],[763,129],[782,110],[801,89],[820,68],[839,46],[853,29],[],[],[],[],[],[],[],[]],"b":[[129,853,29,42],[153,853,29,44]],"m":-23},{"e":621,"f":[[43,40],[56,42],[69,46],[82,52],[95,62],[107,75],[120,89],[133,105],[146,120],[159,132],[171,141],[184,146],[197,147],[210,144],[222,140],[235,136],[248,133],[261,132],[274,135],[286,141],[299,149],[312,158],[325,165],[338,171],[350,173],[363,170],[376,164],[389,155],[402,143],[414,132],[427,122],[440,115],[453,111],[466,110],[478,111],[491,113],[504,114],[517,112],[530,107],[542,98],[555,84],[568,68],[581,50],[594,31],[]],"b":[[130,598,26,49]],"m":78},{"e":1079,"f":[[51,47],[63,59],[76,70],[88,80],[100,89],[113,98],[125,105],[137,112],[149,118],[162,124],[174,128],[186,132],[199,135],[211,137],[223,138],[235,138],[248,138],[260,137],[272,135],[285,132],[297,128],[309,124],[321,118],[334,112],[346,105],[358,98],[371,89],[383,80],[395,70],[407,59],[420,47],[432,35],[444,21],[457,7],[464,6],[474,18],[484,28],[493,38],[503,47],[513,55],[523,63],[533,69],[543,75],[552,80],[562,84],[572,88],[582,90],[592,92],[602,93],[611,93],[621,92],[631,91],[641,88],[651,85],[661,81],[670,76],[680,71],[690,65],[700,57],[710,49],[719,41],[729,31],[739,21],[749,9],[756,1],[763,11],[771,20],[779,28],[787,35],[795,41],[803,47],[811,51],[818,55],[826,58],[834,61],[842,62],[850,63],[858,63],[866,62],[873,60],[881,57],[889,54],[897,50],[905,45],[913,39],[921,32],[928,25],[936,17],[944,8],[949,1],[956,9],[962,16],[968,22],[975,28],[981,32],[987,36],[993,39],[1000,41],[1006,43],[1012,43],[1019,43],[1025,42],[1031,40],[1038,37],[1044,34],[1050,29],[1056,25]],"b":[[318,1056,25,36]],"m":16},{"e":717,"f":[[60,40],[80,50],[100,59],[120,68],[140,76],[160,85],[180,93],[200,102],[219,110],[239,118],[259,126],[279,133],[299,141],[319,149],[339,156],[359,163],[379,170],[398,177],[418,184],[438,190],[458,197],[478,203],[498,209],[518,215],[538,221],[557,227],[577,232],[597,238],[617,243],[637,248],[657,253],[677,258],[697,263],[717,267],[717,240],[717,213],[717,186],[717,158],[717,131],[717,103],[717,75],[717,47],[],[],[],[],[]],"b":[[123,717,47,26],[130,717,47,23],[137,717,47,23]],"m":14},{"e":953,"f":[[44,57],[62,82],[80,106],[99,129],[117,150],[135,170],[154,189],[172,207],[191,223],[209,238],[227,251],[246,263],[264,274],[282,284],[301,292],[319,299],[338,305],[356,309],[374,312],[393,314],[411,314],[429,313],[448,311],[466,308],[485,303],[503,296],[521,289],[540,280],[558,270],[576,259],[595,246],[613,232],[632,216],[650,200],[668,182],[687,162],[705,142],[723,120],[742,97],[760,72],[779,46],[797,19],[815,-9],[833,-36],[850,-57],[866,-71],[881,-79],[895,-81],[909,-76],[921,-65],[933,-48],[944,-24],[]],"b":[[155,949,-10,45]],"m":23},{"e":643,"f":[[47,65],[61,94],[75,120],[88,144],[102,167],[115,188],[128,207],[141,225],[153,241],[166,256],[178,270],[190,283],[202,295],[213,306],[225,317],[236,326],[247,335],[258,343],[269,351],[280,358],[290,365],[301,371],[311,377],[321,383],[331,388],[341,393],[350,397],[360,402],[369,406],[378,409],[387,413],[396,416],[405,420],[414,423],[422,426],[430,428],[439,431],[447,432],[455,432],[463,431],[471,429],[478,426],[486,422],[493,418],[500,412],[508,405],[515,397],[522,388],[529,378],[535,368],[542,356],[549,343],[555,329],[562,315],[568,299],[574,282],[580,265],[586,246],[592,226],[598,206],[604,184],[610,161],[615,138],[621,113],[626,87],[631,61],[]],"b":[[197,634,45,68]],"m":24},{"e":977,"f":[[53,49],[72,68],[91,85],[110,102],[129,118],[148,133],[167,147],[186,161],[205,174],[223,185],[242,197],[261,207,241,193],[280,216,246,192],[299,225,250,190],[318,233,255,187],[337,240,260,183],[356,246,264,179],[375,251,269,174,364,248],[394,256,274,168,368,247],[412,260,279,161,373,246],[431,263,283,154,378,244],[450,265,288,145,383,241],[469,266,293,136,387,237],[488,267,297,126,392,232],[507,266,302,115,397,227,491,267],[526,265,307,104,401,221,496,266],[545,264,312,91,406,214,501,264],[564,261,316,78,411,206,505,262],[583,257,321,64,416,197,510,259],[602,253,326,49,420,188,515,255],[620,248,331,34,425,178,520,250],[639,242,335,17,430,167,524,244,619,249],[658,235,340,0,435,155,529,237,624,248],[677,228,439,142,534,230,628,246],[696,219,444,128,539,222,633,244],[715,210,449,114,543,213,638,240],[734,200,453,99,548,203,642,236],[753,189,458,83,553,193,647,231,742,197],[772,178,463,66,557,182,652,225,746,196],[791,165,468,49,562,169,657,218,751,195],[809,152,472,30,567,156,661,211,756,193],[828,138,477,11,572,143,666,202,761,190],[847,123,576,128,671,193,765,186],[866,107,581,113,676,183,770,181],[885,91,586,97,680,172,775,176],[904,74,590,80,685,161,780,170],[923,56,595,62,690,148,784,163],[942,37,600,43,694,135,789,155],[605,24,699,121,794,146],[609,3,704,106,798,137],[709,90,803,126],[713,74,808,115],[718,57,813,103],[723,39,817,91],[728,20,822,77],[732,0,827,63],[831,48],[836,32],[841,15],[845,0]],"b":[[96,340,0,28],[125,480,0,30],[143,953,25,30],[148,610,-1,30],[165,732,0,31],[177,845,0,29]],"m":14},{"e":551,"f":[[74,41],[102,56],[131,71],[159,86],[188,100],[217,115],[245,129],[274,143],[303,157],[331,171],[360,184],[389,197],[417,210],[446,223],[474,236],[503,249],[532,261],[560,273],[589,285],[618,297],[646,309],[675,320],[704,332],[732,343],[761,354],[787,363],[811,371],[831,377],[849,380],[863,382],[875,382],[883,379],[888,375],[890,369],[889,361],[885,350],[878,338,889,364],[868,324,885,355],[855,308,878,344,889,363],[838,290,868,331,885,352],[819,270,855,315,878,339],[797,248,839,298,868,324],[772,224,819,279,855,306],[746,197,797,258,839,287],[720,169,772,236,819,266],[694,139,746,211,797,243],[668,107,720,184,772,218],[642,73,694,155,746,191],[616,37,668,124,720,162],[642,91,694,131],[616,56,668,98],[642,63],[616,26],[]],"b":[[145,575,26,44],[152,573,31,44],[157,575,21,44]],"m":-24},{"e":873,"f":[[46,56],[58,77],[70,97],[83,116],[95,134],[107,152],[119,169],[131,185],[144,200],[156,214],[168,228],[180,241],[192,253],[204,265],[217,275],[229,285],[241,294],[253,303],[265,310],[278,317],[290,323],[302,328],[314,333],[326,337],[339,340],[351,342],[363,343],[375,344],[387,344],[399,343],[412,342],[424,339],[436,336],[448,332],[460,328],[473,322],[485,316],[497,309],[509,301],[521,293],[534,284],[546,274],[558,264],[570,253],[582,243],[594,233],[607,223],[619,213],[631,202],[643,192],[655,182],[668,172],[680,162],[692,151],[704,141],[716,131],[729,121],[741,111],[753,100],[765,90],[777,80],[789,70],[802,60],[814,49],[826,39],[840,29],[],[],[],[],[],[],[],[],[],[]],"b":[[197,850,23,33],[211,873,24,21],[225,873,24,21]],"m":6},{"e":854,"f":[[44,41],[60,52],[76,62],[93,71],[109,79],[125,86],[141,93],[157,98],[173,103],[189,107],[205,110],[221,112],[237,113],[254,114],[270,113],[286,112],[302,110],[318,107],[334,103],[350,98],[366,93],[382,86],[398,79],[415,71],[431,62],[447,52],[463,42],[479,30],[495,18],[511,5],[526,11],[539,11],[553,11],[566,11],[580,11],[593,11],[607,11],[620,11],[634,11],[647,11],[661,11],[674,11],[688,11],[701,11],[715,11],[728,11],[742,11],[755,11],[769,11],[782,11],[796,11],[809,11],[823,11],[836,1]],"b":[[159,836,1,46]],"m":23}]
// Damage, area, gampang kena, tahan angin, dorongan: [nama, panjang bar penuh, satuan, penjelasan].
const STAT=[['Damage',450,'','Best damage from one shot at an enemy 700 pixels away'],['Area',180,'','Width of the area taking at least 50 damage, in pixels'],['Easy Aim',100,'%','Damage you keep when your aim is slightly off'],['Wind Resist',100,'%','Higher means less drift from wind'],['Knockback',90,'','How hard it pushes enemies']]
// Jurus SS: aktif saat meteran penuh. Item: bawa 2, sekali pakai, satu per giliran.
const SS=[['Cakar Raksasa','Marks a spot, then a giant claw slams it three times from the sky.'],['Banjir Sambal','Burning sambal flows down the ground and pools at the bottom.'],['Lubang Hitam','Sucks in everyone nearby, then a giant coconut drops in the middle.'],['Gempa Bass','A shockwave runs along the ground and throws anyone standing there.'],['Dinding Es','Ice spikes grow forward and become a real wall.'],['Awan Badai','A cloud strikes five times while the wind moves it.'],['Naga Terowongan','A dragon drills straight through the ground and leaves a tunnel.'],['Penjara Gelembung','Traps an enemy, lets the wind carry them, then drops them.'],['Tagihan Menumpuk','At the top of its path, eight receipts chase the nearest enemy.'],['Nampan Pantul','A golden tray bounces from enemy to enemy, three times.'],['Tamu Bulanan','A red moon rises and blood rain pours on everyone below. You heal.'],['Joget Nasional','Forces nearby enemies to dance out of place, then a lunch rocket lands.']]
const ITEMS=[['✌️','Double','2 shots, 65% damage each'],['🌀','Teleport','Move to where it lands'],['🛡️','Shield','Take half damage'],['💊','Heal','Restore 200 HP']]
const okItems=a=>Array.isArray(a)&&a.length<=2&&new Set(a).size===a.length&&a.every(v=>Number.isInteger(v)&&v>=0&&v<ITEMS.length)
// Dudukan senjata dari titik tapak kendaraan.
const PX=[13,13,13,13,23,23,18,28,23,34,25,11],PY=[20,17,21,17,19,23,20,24,19,20,20,18]
// h: bentuk daratan utama, q = jarak dari tengah (0 tengah, 1 tepi). fly: platform terbang [x tengah, y, lebar, tebal, varian], dicerminkan.
const hill=(q,at,w)=>Math.exp(-(((q-at)/w)**2)),ramp=(q,at)=>clamp((q-at)/.09,0,1)
const MAPS=[
 {id:'bara',name:'Pulau Bara',brief:'High hills on both sides, thin crust in the middle.',base:378,h:(q,s)=>17*Math.sin(q*8+s)+10*Math.cos(q*4),rock:[[0,.24],[.44,.9]],fly:[[150,205,150,46,0],[316,284,112,40,0],[480,150,150,40,0]]},
 {id:'aurora',name:'Puncak Aurora',brief:'A whale bone bridge in the middle. Break it to drop enemies.'},
 {id:'port',name:'Teluk Bajak',brief:'A long wooden bridge in the middle. Break it to drop enemies.',base:372,h:(q,s)=>7*Math.sin(q*11+s)+12*ramp(q,.3),thin:.17,rock:[[.22,.52],[.68,.92]],fly:[[92,280,112,38,1],[232,186,160,44,1],[366,268,96,36,1],[480,150,126,34,1]]},
 {id:'neon',name:'Kota Volt',brief:'Two rooftops with a glass roof between them. Glass breaks.',base:400,h:q=>26*ramp(q,.24)+26*ramp(q,.62),rock:[[0,.2],[.34,.58],[.72,.93]],fly:[[128,268,140,40,0],[296,176,120,40,0],[480,248,190,38,0],[480,104,104,36,0]]},
 {id:'cake',name:'Bukit Lapis',brief:'A solid cake hill with crumbly edges. Take the top.',base:396,h:(q,s)=>70*hill(q,0,.36)+6*Math.sin(q*13+s),rock:[[0,.32],[.5,.9]],fly:[[92,284,112,38,1],[204,196,140,44,1],[356,132,112,36,0],[480,196,96,34,0]]}
]
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
const rand=x=>Math.abs(Math.sin(x*12.781)*13974)%1,round=Math.round
let G,film=null,map=new Uint8Array(0),applied=[],built='',dirty='all',fresh=map

function plan(g){ // Susunan pijakan untuk satu seed. Kiri dan kanan selalu cermin.
 let m=MAPS[g.map],z=SIZES[g.big],w=z.w,s=g.seed,list=[]
 if(SHAPE[m.id])return {m,w,h:z.h,list:shapes(m,z,g.seed*5+g.map)}
 list.push({main:true,l:z.edge,r:w-1-z.edge,y:round(m.base*z.base),h:z.thick,v:0})
 let fly=m.fly.map((f,i)=>[f[0]*z.fx+(f[0]===480?0:(rand(s+i*5)-.5)*44),f[1]*z.fy+(rand(s*3+i)-.5)*26,f[2]*z.fw,f[3]*z.fh,f[4]])
 for(let [cx,y,pw,h,v] of fly){let l=round(cx-pw/2),r=round(cx+pw/2),e={l,r,y:round(y),h:round(h),v}
 if(Math.abs(cx-w/2)<1){e.r=w-1-l;list.push(e);continue}
 if(list.some(o=>!o.main&&o.l<r+24&&o.r>l-24&&Math.abs(o.y-e.y)<100))continue
 list.push(e,{...e,l:w-1-r,r:w-1-l})}
 return {m,w,h:z.h,list}
}
// Map lukisan: daratan utama tetap seperti gambar, tapi platform melayang beda tiap seed: yang samping bergeser, yang tengah kadang tidak ada. Potongan gambarnya ikut pindah (lihat stamp).
// GESER: paling jauh berapa piksel ke samping dan ke atas/bawah. Tidak pernah saling menutup atau turun mendekati tanah. Acaknya bilangan bulat supaya sama di semua browser.
const GESER=[56,44],susun={}
function layout(m,seed){let key=m.id+seed;if(susun[key])return susun[key]
 let z=Math.imul(seed+11,2654435761)|0,R=n=>{z=Math.imul(z^z>>>15,2246822519)+1013904223|0;return ((z^z>>>13)>>>0)%n},parts=SHAPE[m.id].parts,box=s=>[s.l,s.l+s.t.length-1,Math.min(...s.t),Math.max(...s.b)],tanah=box(parts[0])[2],out=[parts[0]],undi=R(100),hilang=m.id==='cake'?2:1+R(2) // kue: platform luar tidak di atas pilar batu, jadi yang dalam harus tetap ada
 // 65% ronde tanpa platform tengah, dan 55% juga tanpa salah satu pasang samping, supaya ada ronde yang duelnya di tanah.
 let ada=parts.slice(1).filter((s,i)=>!(undi<65&&s.l+s.t.length>=800)&&!(undi<55&&i+1===hilang)),muat=(q,lain)=>q[0]>=40&&q[2]>=150&&q[3]<=tanah-70&&lain.every(o=>q[1]<o[0]-44||q[0]>o[1]+44||q[3]<o[2]-120||q[2]>o[3]+120)
 ada.forEach((s,i)=>{let mid=s.l+s.t.length>=800
  let pick=s,lain=[...out.slice(1).map(box),...ada.slice(i+1).map(box)]
  for(let t=0;t<8;t++){let dx=mid?0:R(GESER[0]*2+1)-GESER[0],dy=R(GESER[1]*2+1)-GESER[1],q=box(s);if(!mid&&q[1]+dx>745||!muat([q[0]+dx,q[1]+dx,q[2]+dy,q[3]+dy],lain))continue
   pick={l:s.l+dx,t:s.t.map(v=>v+dy),b:s.b.map(v=>v+dy),dx,dy};break}
  out.push(pick)})
 for(let k in susun){if(Object.keys(susun).length<60)break;delete susun[k]}
 return susun[key]=out}
function shapes(m,z,seed){let w=z.w,kx=w/1600,ky=z.h/800,out=[]
 layout(m,seed).forEach((s,i)=>{let n=s.t.length,l=Math.ceil(s.l*kx),r=Math.ceil((s.l+n)*kx)-1,y=round(Math.min(...s.t)*ky),e={main:!i,s,kx,ky,w,l,r,y,h:round((Math.max(...s.b)-Math.min(...s.t))*ky),v:0}
 if(s.l+n>=800)out.push({...e,r:w-1-l});else out.push(e,{...e,l:w-1-r,r:w-1-l})})
 return out}
const half=(p,x)=>clamp(Math.floor(Math.min(x,p.w-1-x)/p.kx)-p.s.l,0,p.s.t.length-1)
function lift(g,p,x){if(p.s)return p.y-round(p.s.t[half(p,x)]*p.ky)
 let w=SIZES[g.big].w,q=Math.abs(x-(w-1)/2)/((w-1)/2)
 return p.main?round(MAPS[g.map].h(q,g.seed%7)*SIZES[g.big].lift):g.map?0:round(Math.min(1,(x-p.l)/30,(p.r-x)/30)*(5+5*Math.sin(Math.abs(x-(w-1)/2)*.06+g.seed%7)))}
// Kolom tekstur (0..1) untuk posisi x. Daratan utama mengulang bagian tengah tekstur secara cermin.
function column(p,x){if(!p.main)return (x-p.l)/(p.r-p.l+1)
 let e=Math.min(x-p.l,p.r-x),t=e<80?e/80*.16:.16+.68*Math.abs((((e-80)/330+1)%2)-1)
 if(e>=80)t=.84-(t-.16);return x-p.l<p.r-x?t:1-t}
function slab(g,m,p,x){ // [atas, bawah] pijakan di kolom x
 if(p.s){let i=half(p,x);return [round(p.s.t[i]*p.ky),round(p.s.b[i]*p.ky)]}
 let top=p.y-lift(g,p,x),h=p.h,w=SIZES[g.big].w,q=Math.abs(x-(w-1)/2)/((w-1)/2)
 if(p.main&&m.thin)h*=.34+.66*clamp((q-m.thin+.05)/.07,0,1)
 if(!g.map){let e=Math.min(x-p.l,p.r-x);return [top,top+Math.floor(h*Math.min(1,.27+e/48)+rand(x>>3)*9-6)]}
 let c=PROFILE[m.id][p.v][Math.min(63,Math.floor(column(p,x)*64))];return [top+round(h*c[0]/100),top+round(h*c[1]/100)]}
function props(g,P,spots){ // Rintangan: 2 = peti, 3 = batu. Dicerminkan, tidak menimpa tempat muncul.
 let out=[],s=g.seed,put=(p,x,n)=>{x=round(x);if(spots.every(q=>Math.abs(q-x)>LAPANG)&&out.every(o=>Math.abs(o[1]-x)>70))for(let at of new Set([x,W-1-x]))out.push([rand(s*5+n)>.5?2:3,at,p])}
 let main=P[0],n=SIZES[g.big].props;for(let i=0;i<n*3&&out.length<n*2;i++)put(main,Math.max(70,main.l+34)+(W/2-70)*rand(s*2.3+i*3.1),i)
 for(let i=1;i<P.length;i++)if(P[i].l<W/2&&rand(s+i*8.8)>.55)put(P[i],P[i].l+(P[i].r-P[i].l)*(.25+.5*rand(s*7+i)),i+20)
 return out}
// Pilar batu di bawah daratan utama: tidak bisa hancur, jadi tidak ada yang jatuh di atasnya. Di antara pilar tanahnya tetap tipis.
// Hasil: jarak ke tepi pilar terdekat dalam piksel, 0 kalau di luar pilar.
function deep(g,x){let S=SHAPE[MAPS[g.map].id];if(S){let {w}=SIZES[g.big],k=w/1600,X=Math.min(x,w-1-x)/k;return Math.max(0,Math.min(X-S.core.l,S.core.l+S.core.t.length-X))*k}
 let half=(SIZES[g.big].w-1)/2,q=Math.abs(x-half)/half;for(let [a,b] of MAPS[g.map].rock)if(q>=a&&q<=b)return Math.min(a?q-a:9,b-q)*half;return 0}
const HARD=.8 // kedalaman batu dari permukaan, dibanding tebal tanah
// Tempat muncul: banyak susunan dicoba, dipilih yang paling renggang, ketinggiannya campur, dan selalu di atas pilar batu.
// Jumlah genap: cermin kiri-kanan. Ganjil: bebas, tapi tidak ada yang persis di tengah. Kursinya diacak, jadi tidak ada yang dapat posisi sama terus.
// Acaknya bilangan bulat, karena rintangan ikut titik ini dan harus sama persis di semua browser.
const TRIES=90
const LAPANG=110 // jarak peti dan batu dari tempat muncul, supaya tembakan pertama tidak langsung nabrak
// Jalur tembak: lengkung dari a ke b dengan sudut awal kira-kira 30 sampai 75 derajat (LENGKUNG = tinggi puncak dibagi jarak). Dihitung cuma dengan + - * / supaya sama di semua browser.
const LENGKUNG=[.15,.25,.43,.7,.95]
function jalur(g,P,m,a,b){let D=Math.abs(b[0]-a[0]),n=Math.ceil(D/22),ok=0;if(D<240)return 0 // terlalu dekat: banyak senjata pasti kelewatan
 for(let h of LENGKUNG){let bebas=true
 for(let i=1;i<n&&bebas;i++){let t=i/n,x=Math.floor(a[0]+(b[0]-a[0])*t),y=a[1]-24+(b[1]-a[1])*t-4*h*D*t*(1-t);if(D*Math.min(t,1-t)<26)continue
 for(let p of P)if(y>p.y-10&&x>=p.l-8&&x<=p.r+8&&(p.main||y<p.y+p.h+10)){let [u,d]=slab(g,m,p,clamp(x,p.l,p.r));if(y>u-10&&y<d+10){bebas=false;break}}}
 if(bebas)ok++;else if(D>620&&(h===.25||h===.43))return 0} // jauh: sudut 45 dan 60 wajib terbuka, sudut lain tidak sampai
 return ok}
function spots(g,n){
 let {list,w,m}=plan(g),odd=n%2,k=odd?n:n>>1,far=odd?w*.07:n<4?w*.19:130,gap=122*SIZES[g.big].fy,z=(g.seed+1)*7919+g.map*101+n|0
 let R=m=>{z=Math.imul(z^z>>>15,2246822519)+1013904223|0;return ((z^z>>>13)>>>0)%m}
 let top=(p,x)=>p.y-lift(g,p,x),free=(p,x)=>list.every(o=>o.main||o===p||x<o.l-30||x>o.r+30||o.y>=top(p,x)||top(p,x)-o.y>gap),atap=(p,x)=>list.some(o=>!o.main&&o!==p&&x>o.l-20&&x<o.r+20&&o.y<top(p,x)&&top(p,x)-o.y<260),cells=[]
 for(let p of list)for(let e=p.main?150:46,x=p.l+e;x<=Math.min(p.r-e,w/2-far);x+=26)if(deep(g,x)>34&&free(p,x))cells.push([x,top(p,x),p,atap(p,x)])
 if(odd)for(let [x,y,p,q] of cells.slice())cells.push([w-1-x,y,p,q])
 let near=n>4?110:180,cap=n<3?w*.41:n<4?w*.34:n<5?430:380,want=n<4?1+R(2)-(n<3):Math.max(1,n>>1>>(odd?0:1)),coba=[]
 let gapOf=(a,b)=>{let x=a[0]-b[0],y=(a[1]-b[1])*1.2;return Math.floor(Math.sqrt(x*x+y*y))-(Math.abs(x)<near?600:0)},twin=([x,y])=>[w-1-x,y]
 for(let t=0;t<(n===3?3:1)*TRIES;t++){
 // Tiap pemain berikutnya diambil dari beberapa titik acak, yang paling jauh dari yang sudah ada.
 let pick=[],all=[],d=9999
 for(let i=0;i<k;i++){let win,far=-1e9;for(let c=0;c<(i?14:1);c++){let q=cells[R(cells.length)],v=Math.min(9999,...all.map(o=>gapOf(q,o)),odd?9999:gapOf(q,twin(q)));if(v>far){far=v;win=q}}
 pick.push(win);all.push(win);if(!odd)all.push(twin(win));d=Math.min(d,far)}
 // Sebagian di atas, sebagian di bawah. Berdua: diundi.
 let up=pick.filter(q=>!q[2].main).length,v=Math.min(d,cap)-Math.abs(up-want)*(n<3?400:140)+R(160)-pick.filter(q=>q[3]).length*100
 coba.push([v,pick,(d>0?0:2)+(n<4||up&&up<k?0:1)])}
 // Dari susunan terbaik, ambil yang pertama di mana semua orang punya minimal 4 lengkung bebas ke seorang lawan. Kalau tidak ada, yang paling terbuka.
 // Syarat wajib dulu: tidak dempet, dan berempat ke atas harus campur atas dan bawah.
 let syarat=Math.min(...coba.map(q=>q[2])),best,score=-1;coba=coba.filter(q=>q[2]===syarat).sort((a,b)=>b[0]-a[0])
 for(let [,pick] of coba){let all=odd?pick:pick.flatMap(q=>[q,twin(q)]),v=9;for(let i=0;i<pick.length&&v>score;i++){let a=all[odd?i:i*2];v=Math.min(v,Math.max(...all.map(b=>a===b?0:jalur(g,list,m,a,b))))}
 if(v>score){score=v;best=pick;if(v>=4)break}}
 let y=p=>p.main?-1:p.y-30,same=R(2),out=best.flatMap(([x,,p])=>{if(odd)return [[x,y(p)]];let pair=[[x,y(p)],[w-1-x,y(p)]];return same?pair.reverse():pair})
 if(g.mode!=='team')for(let i=out.length-1;i>0;i--){let j=R(i+1);[out[i],out[j]]=[out[j],out[i]]}
 return out}
function terrain(){
 let key=[G.map,G.big,G.seed,G.mode,G.units.length].join()
 if(key!==built||applied.length>G.holes.length||applied.some((a,i)=>a!==G.holes[i].join())){
 let {m,w,h,list}=plan(G);W=w;H=h;built=key;applied=[];ruins={};dirty='all'
 if(map.length!==W*H)map=new Uint8Array(W*H);else map.fill(0)
 for(let p of list)for(let x=p.l;x<=p.r;x++){let [a,b]=slab(G,m,p,x);for(let y=a;y<Math.min(b,H);y++)map[y*W+x]=1}
 if(list[0].s){let p=list[0],{l,t}=SHAPE[m.id].core;for(let x=p.l;x<=p.r;x++){let i=Math.floor(Math.min(x,W-1-x)/p.kx)-l;if(i>=0&&i<t.length)for(let y=round(t[i]*p.ky);y<H;y++)if(map[y*W+x]===1)map[y*W+x]=5}}
 else for(let p=list[0],x=p.l;x<=p.r;x++){let e=deep(G,x);if(e>4)for(let y=p.y-lift(G,p,x)+round(p.h*HARD);y<H;y++)if(e>4+rand(y>>3)*16)map[y*W+x]=5}
 for(let [kind,x,p] of props(G,list,spots(G,G.units.length).map(q=>q[0]))){let w=kind===2?13:17,h=kind===2?25:23,base=floorAt(x,p.y-lift(G,p,x)-8)
 for(let j=-w;j<=w;j++){let top=kind===2?h:round(h*Math.sqrt(1-(j/(w+1))**2));for(let k=-8;k<top;k++){let at=(base-k)*W+x+j;if(!map[at])map[at]=kind}}}
 fresh=map.slice()
 }
 for(let i=applied.length;i<G.holes.length;i++)cut(...G.holes[i])
}
// h[3] = 4: bukan lubang, tapi duri es yang tumbuh (r = tinggi). Bisa dihancurkan seperti peti.
function spike(x,y,h,each){for(let j=-11;j<=11;j++){let top=round(h*(1-Math.abs(j)/13));for(let k=-8;k<top;k++){let X=x+j,Y=y-k;if(X>=0&&X<W&&Y>=0&&Y<H)each(X,Y)}}}
// Menggali lubang, lalu merapikan sisanya: kulit tanah setipis KULIT dan bongkahan yang lebih kecil dari REMAH (kira-kira sebesar mobil) ikut runtuh, termasuk peti dan batu yang dudukannya hilang.
// Pilar batu (5) tidak pernah hancur, dan semua yang menempel di sana aman. log: catatan untuk mengembalikan peta (dipakai simulate). Hasil: titik-titik yang runtuh.
const KULIT=7,REMAH=2600
let seen=new Int32Array(0),marks=0,heap=[]
function dig(x,y,r,log){
 let gone=[],set=i=>{if(log)log.push(i,map[i]);map[i]=0}
 for(let j=Math.max(0,Math.ceil(y-r));j<=Math.min(H-1,y+r);j++){
 let w=Math.sqrt(r*r-(y-j)**2),a=Math.max(0,Math.ceil(x-w)),b=Math.min(W,Math.floor(x+w)+1)
 for(let i=j*W+a;i<j*W+b;i++)if(map[i]&&map[i]!==5)set(i)}
 let R=Math.ceil(r)+10,l=Math.max(8,Math.floor(x-R)),q=Math.min(W-9,Math.ceil(x+R)),t=Math.max(8,Math.floor(y-R)),b=Math.min(H-9,Math.ceil(y+R));if(l>q||t>b)return gone
 // Tebal tanah lewat titik i ke arah d (W = tegak, 1 = mendatar). Kosong = 0, menempel batu atau tebal = KULIT.
 let thick=(i,d)=>{if(!map[i])return 0;let n=1;for(let s of [-d,d])for(let k=i+s;map[k];k+=s){if(map[k]===5||++n>=KULIT)return KULIT}return n}
 let thin=[];for(let j=t;j<=b;j++)for(let i=j*W+l;i<=j*W+q;i++)if(map[i]===1)for(let [d,e] of [[W,1],[1,W]]){let n=thick(i,d);if(n<KULIT){let u=thick(i-6*e,d),v=thick(i+6*e,d);if(u&&u<KULIT||v&&v<KULIT){thin.push(i);break}}}
 for(let i of thin){set(i);gone.push(i)}
 if(seen.length!==map.length){seen=new Int32Array(map.length);marks=0}
 let first=marks+1,firm=new Set
 for(let j=t;j<=b;j++)for(let i=j*W+l;i<=j*W+q;i++){if(!map[i]||map[i]===5||seen[i]>=first)continue
 let me=++marks,ok=false;heap=[i];seen[i]=me
 for(let k=0;k<heap.length&&!ok;k++){let p=heap[k],X=p%W;for(let n of [X?p-1:-1,X<W-1?p+1:-1,p-W,p+W]){if(n<0||n>=map.length||!map[n])continue;if(map[n]===5||seen[n]>=first&&firm.has(seen[n])){ok=true;break}if(seen[n]!==me){seen[n]=me;heap.push(n)}}if(heap.length>REMAH)ok=true}
 if(ok)firm.add(me);else for(let p of heap){set(p);gone.push(p)}}
 return gone}
let rubble=[] // sisa yang runtuh di lubang terakhir, dan kotak yang perlu digambar ulang per lubang
let ruins={}
function cut(x,y,r,ice){rubble=[];if(ice)spike(x,y,r,(X,Y)=>{if(!map[Y*W+X])map[Y*W+X]=4});else{
 rubble=dig(x,y,r);if(rubble.length){let a=W,b=0,t=H,d=0;for(let i of rubble){let X=i%W,Y=(i-X)/W;a=Math.min(a,X);b=Math.max(b,X);t=Math.min(t,Y);d=Math.max(d,Y)}ruins[applied.length]=[a,t,b,d]}
}let h=ice?[x,y,r,4]:[x,y,r];applied.push(h.join());if(dirty!=='all')dirty.push(h)}
function solid(x,y){return x>=0&&x<W&&y>=0&&y<H&&map[Math.floor(y)*W+Math.floor(x)]}
const crate=(x,y)=>{let k=solid(x,y);return k>1&&k<5} // peti, batu, atau es, bukan pilar
function floorAt(x,y){if(x<0||x>=W)return H+65
 for(let j=Math.max(0,Math.floor(y));j<H;j++)if(solid(x,j))return j
 return H+65}
// Catatan skor per pemain, ikut di G supaya tersinkron: damage, KO, PERFECT, tembakan, kena, tembakan terbesar, damage diterima, tanah hancur, damage ke diri sendiri.
const NOL=[0,0,0,0,0,0,0,0,0],DMG=0,KOS=1,PERF=2,SHOTN=3,HITN=4,BEST=5,TAKEN=6,DIRT=7,SELF=8
// SUDDEN DEATH: mulai setelah tiap pemain dapat sekian giliran. Damage 1,5x, dan pemain kebakar di awal gilirannya. Api menyisakan 1 HP, jadi KO selalu dari tembakan.
const sdAt=g=>g.units.length*(g.units.length<3?8:g.units.length<5?6:4),sudden=()=>G.n>=sdAt(G),heat=()=>sudden()?1.5:1,burnNow=()=>sudden()?Math.min(150,50+25*Math.floor((G.n-sdAt(G))/G.units.length)):0
function dirtIn([x,y,r,ice]){let n=0;if(!ice)for(let j=Math.max(0,Math.ceil(y-r));j<=Math.min(H-1,y+r);j++){let w=Math.sqrt(r*r-(y-j)**2);for(let i=Math.max(0,Math.ceil(x-w));i<=Math.min(W-1,x+w);i++)if(map[j*W+i]%5)n++}return n}
function make(ids,seed=1,{map=0,big=0,mode='ffa',teams,items}={}){
 G={turn:0,n:0,q:0,seed,map,big:big?1:0,mode,last:[-1,-1],holes:[],st:ids.map(()=>NOL.slice()),units:[]}
 let at=spots(G,ids.length),w=SIZES[G.big].w
 G.units=ids.map((id,i)=>({id,tm:mode==='team'?teams?.[i]??i%2:i,x:at[i][0],y:at[i][1],hp:HPMAX,d:at[i][0]<w/2?1:-1,move:FUEL,a:45,p:60,ss:0,it:[...(items?.[i]||[0,3])],arm:0,sh:0,used:0}))
 film=null;built='';terrain()
 for(let u of G.units){u.y=floorAt(u.x,u.y<0?0:u.y);if(at[G.units.indexOf(u)][1]<0){let {list}=plan(G),top=list[0].y-lift(G,list[0],u.x);u.y=floorAt(u.x,top-12)}}
}
const active=()=>G.units[G.turn],alive=()=>G.units.filter(u=>u.hp>0),over=()=>new Set(alive().map(u=>u.tm)).size<2
// LANGIT: angin dan cuaca bertahan satu babak, jadi tembakan meleset bisa dikoreksi. Satu babak = dua giliran per pemain (2-3 pemain) atau satu giliran per pemain (4+).
// Semua dihitung dari seed dan nomor giliran, jadi tidak perlu dikirim ke pemain lain. let: tes dan alat ukur boleh menggantinya.
const lap=g=>g.units.length*(g.units.length<4?2:1)
let breezeOf=[]
let wind=()=>{let e=Math.floor(G.n/lap(G));if(breezeOf[0]===G.seed&&breezeOf[1]===e)return breezeOf[2]
 // Tiap babak bergeser 1 sampai 3, dan berbalik kalau mentok di 5.
 let w=round(rand(G.seed)*10)-5;for(let i=1;i<=e;i++){let s=(1+Math.floor(rand(G.seed+i*31)*3))*(rand(G.seed+i*57)<.5?-1:1);w+=Math.abs(w+s)>5?-s:s}
 breezeOf=[G.seed,e,w];return w}
// Cuaca datang di babak genap: satu babak cerah (sudah diramalkan), satu babak cuaca. Keempatnya keluar dulu sebelum ada yang berulang.
const TORNADO=0,FORCE=1,THOR=2,MOON=3,COL=30,POW=1.3,GLOW=40
const SKY=[['🌪️','Tornado','Shots passing through spin inside it first','#8fd8ff'],['🔆','Force','Shots passing through deal 30% more damage','#ffd54e'],['🛰️','Thor','Every shot is followed by a laser from the sky','#7fa8ff'],['🌙','Moon','Restore '+GLOW+' HP at the start of every turn','#d9d3ff']]
let weather=()=>{let L=lap(G),e=Math.floor(G.n/L),j=e>>1,left=L-G.n%L,key=v=>rand(G.seed+(j>>2)*97+v*13+5)
 let k=[0,1,2,3].sort((a,b)=>key(a)-key(b))[j&3];if(k===MOON&&(2*j+1)*L>=sdAt(G))k=THOR // Moon melawan api sudden death
 return {k,on:e%2===1,left,x:round(W*(.3+.4*rand(G.seed+j*41+7)))}}
// Undakan sampai STEP piksel bisa dinaiki, jadi bibir kawah tidak bikin nyangkut. Tanjakan makan bensin setengah dari tingginya.
const STEP=14
function walk(u,dir,steps){
 for(let j=0;j<steps;j++){
 let x=u.x+dir,y=u.y
 if(solid(x,y-STEP)||blocked(u,x,dir))break
 let to=floorAt(x,y-STEP),cost=1+Math.floor(Math.max(0,y-to)/2)
 if(cost>u.move)break
 u.move-=cost;u.x=x;u.y=to
 if(u.y>H){u.hp=0;break}
 }}
// Badan kendaraan mentok di peti atau batu. Hancurkan dulu dengan tembakan.
function blocked(u,x,dir){for(let k=8;k<24;k+=5){let f=x+dir*22;if(crate(f,u.y-k)&&!crate(u.x+dir*18,u.y-k))return true}return false}
function move(d){let u=active();walk(u,d,12);u.d=d;if(!u.hp)next()}
function next(){G.n++;G.q=0;if(over())return
 let u=active()
 // Mode tim: giliran selalu gantian antar tim, walau jumlah yang hidup beda.
 let tm=G.mode==='team'?1-u.tm:-1
 if(tm>=0){G.last[u.tm]=G.turn;G.turn=G.last[tm]}
 do G.turn=(G.turn+1)%G.units.length;while(!active().hp||tm>=0&&active().tm!==tm)
 // arm: 1 SS, 2 dobel, 3 teleport. Perisai habis saat giliran pemiliknya datang lagi.
 for(let o of G.units)o.arm=0
 u=active();u.move=FUEL;u.sh=u.used=0;u.ss=Math.min(100,u.ss+8);u.hp=Math.max(1,u.hp-burnNow());let s=weather();if(s.on&&s.k===MOON)u.hp=Math.min(HPMAX,u.hp+GLOW)}
// Kemiringan tanah di bawah mobil, derajat. Positif = moncong naik. Permukaan ditelusuri sepiksel demi sepiksel, jadi kawah curam ikut terbaca. Tepi jurang dan rintangan dianggap datar.
const TILT=40
function slope(u){let at=dir=>{let y=u.y;for(let i=1;i<=15;i++){let x=u.x+dir*i;if(crate(x,y-6))break;let to=floorAt(x,y-9);if(to-y>12)break;y=to}return clamp(y,u.y-30,u.y+30)}
 return clamp(round(Math.atan2(at(-u.d)-at(u.d),30)*180/Math.PI),-TILT,TILT)}
const aim=u=>u.a+slope(u) // sudut sebenarnya
// Item dan SS adalah aksi biasa sebelum menembak, jadi ikut tersinkron.
function canUse(u,k){if(k==='ss')return u.ss>=100&&u.arm<2
 let i=+k.slice(1);return u.it.includes(i)&&!u.used&&(i>1||!u.arm)&&(i!==3||u.hp<HPMAX)&&(i!==2||!u.sh)}
function useKit(u,k){if(k==='ss'){u.arm=u.arm?0:1;return}
 let i=+k.slice(1);u.it=u.it.filter(v=>v!==i);u.used=1
 if(i<2)u.arm=i+2;else if(i===2)u.sh=1;else u.hp=Math.min(HPMAX,u.hp+HEAL)}
function pivot(u){let s=slope(u)*Math.PI/180,x=PX[u.id],y=PY[u.id],k=Math.cos(s),j=Math.sin(s);return [u.x+u.d*(x*k-y*j),u.y-x*j-y*k]}
// Jarak hanya bumbu (90% sampai 115%). Damage besar datang dari syarat mekanik tiap senjata di hitOf, bukan dari sudut tinggi.
function power(dist){dist/=SIZES[G.big].dist;return .9+.1*clamp((dist-60)/120,0,1)+.15*clamp((dist-220)/480,0,1)}
// Seberapa kena (0..1). pin = pukulan inti: penuh kalau jarak mendatarnya di bawah pin, habis di dua kali pin.
const reach=(o,b)=>{if(b.who>=0)return G.units[b.who]===o?1:0;let far=Math.hypot(o.x-b.x,o.y-23-b.y);return b.pin?far<95?clamp(2-Math.abs(o.x-b.x)/b.pin,0,1):0:clamp(1-Math.max(0,far-25)/(b.radius+17),0,1)}
// Per pilot: kecepatan, gravitasi, pengaruh angin.
const SHOT=[[.102,.074,.002],[.108,.095,.004],[.108,.12,.001],[.119,.055,.001],[.11,.09,.002],[.125,.016,.0006],[.117,.146,.0012],[.119,-.012,.006],[.112,.09,.002],[.165,.02,.0015],[.112,.085,.0022],[.112,.095,.002]]
// Besar ledakan ikut damage: makin sakit, makin lebar kawah, gambar, dan jangkauannya. AREA = sifat senjata (Lulu dan Kapi melebar, Volt dan cabai terpusat).
const AREA=[1,.85,1.25,1.2,.8,.7,.85,1.3,.8,1.15,.95,1.05],blastSize=(id,dmg)=>clamp(round(AREA[id]*(9+2.15*Math.sqrt(dmg))),12,80)
// Rentang sudut tiap senjata, dan seberapa kuat angin menggesernya.
const ANG=[[20,80],[15,80],[20,85],[5,70],[5,80],[3,60],[25,87],[30,87],[15,85],[5,65],[15,85],[10,80]],GUST=['sedang','kuat','lemah','sedang','sedang','nyaris nol','lemah','sangat kuat','sedang','sedang','sedang','lemah']
const MASS=['ringan','sedang','berat','ringan','sedang','ringan','paling berat','melayang','sedang','ringan','sedang','sedang']
// Dalam frame (60 per detik): Volt berbelok, Lulu mulai jatuh.
const TURNAT=100,FALL=105,SMELL=60
// Drakula menyembuhkan diri dari sebagian HP lawan yang hilang, paling banyak SEDOT per tembakan.
const SEDOT=60,HISAP=.25
// Ultimate ada di ultimate(); angka ini dipakai Olin (peluru utamanya).
const HITSS={8:[30,24,12]},MAXHIT=450,MINHIT=50
// Syarat damage besar: run = panjang terkaman Oyen, dig = panjang galian Pandan, age = umur gelembung Lulu, hops = lompatan Mochi, back = nampan sudah berbelok,
// ripe = lama cabai terbang sesudah pecah, drop = tinggi jatuh bon Olin, flat = seberapa datar tembakannya (Mochi, Volt), steep = seberapa tegak jatuhnya (Kapi),
// glide = lama pembalut Drakula melayang, slid = lama nampan Pak Jenderal meluncur di tanah.
function hitOf(id,b,ss){ // [radius, damage, dorongan]
 let grow=(v,a,z)=>clamp((v-a)/(z-a),0,1)
 if(b.note)return [27,round(14+20*grow(b.y-b.top,60,240)),6]
 if(ss)return HITSS[id]
 let run=grow(b.run||0,80,380),dig=grow(b.dig||0,30,110),old=grow(b.age||0,90,200),flat=grow(b.ux*b.ux,.45,.88)
 return [[42,round(13+45*run),19],b.split?[20,round(8+11*grow(b.ripe||0,18,60)),10]:[26,23,14],[44,23,-60],[50,41,78],[30+(b.hops||0)*2,round(30+(b.hops||0)*(6.3+4.2*flat)),16],[28,30,14],b.sub?[36,round(27+45*dig),26]:[32,32,20],[round(36+30*old),round(17+62*old),24],[29,30,14],b.back?[44,36,8]:[50,64,16],[26,round(5+20*grow(b.glide||0,14,80)),6],[36,round(17+30*grow(b.slid||0,8,62)),24]][id]}
const RAIN=170,JOGET=210 // jangkauan ultimate Drakula dan Pak Jenderal
// ULTIMATE: tembakan pertama hanya menandai titik, lalu kejadian besarnya beda total dari tembakan normal.
// S = alat dari simulate: t, boom, fx (gambar), later (titik peluru susulan). Semua kerusakan dihitung di sini, jadi hasilnya sama di semua pemain.
const foesOf=u=>G.units.map((o,i)=>[o,i]).filter(([o])=>o.hp&&o.tm!==u.tm)
function ultimate(S,u,b,px,py,vx){
 let {t,boom,fx,later}=S,d=u.d,id=u.id,foes=foesOf(u),dirt=(x,y)=>{if(x<0||x>=W)return H+65;for(let j=Math.max(0,Math.floor(y));j<H;j++)if(solid(x,j)===1)return j;return H+65}
 let hit=(at,i,dmg,push=0,side=0,more)=>{let o=G.units[i];boom(b,o.x-side*8,o.y-20,[30,dmg,push],{t:at,who:i,hole:null,...more})}
 // Oyen, Cakar Raksasa: tiga hantaman dari langit di sekitar tanda.
 if(id===0){fx.push({k:'mark',t,end:t+62,x:px,y:py});for(let [o,q] of [[-32,30],[32,46],[0,62]]){let x=px+o,y=floorAt(x,py-60);if(y>H)y=py;boom(b,x,y-6,[46,25,8],{t:t+q});fx.push({k:'claw',t:t+q-14,end:t+q+18,x,y})}}
 // Bebek, Banjir Sambal: sambal mengalir turun mengikuti tanah ke dua arah, lalu menggenang di ujungnya.
 if(id===1){boom(b,px,py,[30,20,6]);for(let dir of [-1,1]){let x=px,y=floorAt(px,py-14),up=0,s=0,at=t;for(;s<230;s++){let n=floorAt(x+dir,y-6);if(n>H||n<y&&(up+=y-n)>9)break;x+=dir;y=n;at=t+4+Math.round(s/3.2);if(s%16===8){boom(b,x,y-6,[20,11,0],{t:at,hole:null,quiet:1});fx.push({k:'lava',t:at,end:t+118,x,y})}}
  if(y<=H)for(let q of [0,12,24])boom(b,x,y-8,[26,13,0],{t:at+6+q,hole:q===24?undefined:null,quiet:q<24})}}
 // Kapi, Lubang Hitam: semua orang terseret ke tengah, lalu kelapa raksasa jatuh di sana.
 if(id===2){let R=185,land=floorAt(px,py-20),cy=Math.min(py,land)-74;if(land>H)land=py;fx.push({k:'void',t,end:t+80,x:px,y:cy},{k:'coco',t:t+62,end:t+80,x:px,y:land})
  G.units.forEach((o,i)=>{if(!o.hp)return;let far=Math.hypot(o.x-px,o.y-py);if(far>R)return;let x=o.x,dir=Math.sign(px-x),n=Math.min(Math.abs(px-x),Math.round(50+130*(1-far/R)));while(n-->0&&!solid(x+dir,o.y-34))x+=dir
   hit(t+4,i,0,0,0,{move:[x,floorAt(x,o.y-34)],to:t+66,lift:26,quiet:1});let k=clamp(1-Math.max(0,Math.abs(x-px)-18)/80,0,1);if(k>0)hit(t+80,i,62*k)})
  boom(b,px,land,[56,0,0],{t:t+80})}
 // Bubu, Gempa Bass: gelombang merambat di tanah ke kiri dan kanan. Yang berdiri di pijakan itu terlempar.
 if(id===3){boom(b,px,py,[40,22,0]);let hitted=new Set;for(let dir of [-1,1]){let y=dirt(px,py-20),x=px;for(let s=0;s<340;s++){let n=dirt(x,y-8);if(n>H||n-y>24||x<2||x>W-3)break;y=n;let at=t+Math.round(s/7);if(s%12===0)fx.push({k:'wave',t:at,end:at+20,x,y})
  for(let [o,i] of foes)if(!hitted.has(i)&&Math.abs(o.x-x)<=6&&Math.abs(o.y-y)<30){hitted.add(i);hit(at,i,38-s*.05,80,dir)}x+=dir}}}
 // Mochi, Dinding Es: duri tumbuh berderet ke depan dan jadi dinding sungguhan. Tidak tumbuh di badan pemain, jadi lawan bisa terkurung.
 if(id===4){let y=floorAt(px,py-20);[36,50,64,74,60,42].forEach((h,k)=>{let x=round(px+d*k*27),n=floorAt(x,y-26);if(n>H||n-y>60||y>H)return;y=n;let free=G.units.every(o=>!o.hp||Math.abs(o.x-x)>34||Math.abs(o.y-n)>90);boom(b,x,n-18,[26,20,3],{t:t+k*6,hole:free?[x,n,h,4]:null});fx.push({k:'ice',t:t+k*6,end:t+k*6+20,x,y:n,h})});if(floorAt(px,py-20)>H)boom(b,px,py,[30,30,5])}
 // Volt, Awan Badai: awan digeser angin sambil menyambar lima kali.
 if(id===5){let y=Math.min(py,floorAt(px,py-20)-150),drift=wind()*.36,at=t+22;y=Math.max(y,-200);fx.push({k:'cloud',t,end:t+22+4*18+16,x:px,y,v:drift});for(let k=0;k<5;k++){let q=at+k*18,x=round(px+drift*(q-t)),o=foes.find(([o])=>Math.abs(o.x-x)<24&&o.y>y),z=o?o[0].y-14:floorAt(x,y);if(z>H)continue;boom(b,x,z,[24,20,4],{t:q,hole:o&&k%2?null:[x,z+10,12]});fx.push({k:'bolt',t:q,end:q+9,x,y:y+14,to:z+8})}}
 // Pandan, Naga Terowongan: menembus tanah lurus dan meninggalkan terowongan.
 if(id===6){let f=floorAt(px,py-6),y=round(f-py<60?f+14:py),dir=Math.sign(vx)||d,x=px,hitted=new Set,s=0;for(;s<350;s+=8){x=px+dir*s;let at=t+s/8;if(x<4||x>W-4)break;later.push([at,[x,y+Math.sin(s*.05)*5,dir<0?Math.PI:0,false,false,false,solid(x,y)?1:0]]);if(s%24===0&&solid(x,y))boom(b,x,y,[21,0,0],{t:at,quiet:1})
  for(let [o,i] of foes)if(!hitted.has(i)&&Math.hypot(o.x-x,o.y-23-y)<58){hitted.add(i);hit(at,i,42,18,dir)}}
  boom(b,clamp(x,4,W-4),y,[38,30,20],{t:t+Math.ceil(s/8)})}
 // Lulu, Penjara Gelembung: terkurung, terangkat, dibawa angin, lalu dijatuhkan. Makin dalam jatuhnya, makin sakit.
 if(id===7){boom(b,px,py,[70,26,0],{hole:null});for(let [o,i] of foes){if(Math.hypot(o.x-px,o.y-23-py)>98)continue;let lift=0;while(lift<90&&!solid(o.x,o.y-52-lift))lift++
  let x=o.x,n=Math.abs(round(wind()*26+d*22)),dir=Math.sign(wind()*26+d*22);while(n-->0&&x>1&&x<W-2&&!solid(x+dir,o.y-20-lift))x+=dir;let y=floorAt(x,o.y-lift-4),drop=y-(o.y-lift)
  hit(t+6,i,0,0,0,{move:[x,y],to:t+76,lift,drop:1,quiet:1});fx.push({k:'cage',t:t+4,end:t+64,i});hit(t+76,i,20+clamp(drop,0,260)*.16)}}
 // Kang Uru, Nampan Pantul: memantul dari lawan ke lawan, tiga kali. Kalau lawannya cuma satu, kena dia terus.
 if(id===9){let cur=foes.find(([o])=>Math.hypot(px-o.x,py-o.y+23)<170);if(!cur)return boom(b,px,py,[36,40,16]);let at=t,seen=[];for(let k=0;k<3;k++){let [o,i]=cur;seen.push(i);hit(at,i,[32,26,22][k],k===2?20:0,d,{hole:k===2?undefined:null});if(k===2)break
  let near=([q])=>Math.abs(q.x-o.x)+Math.abs(q.y-o.y),next=foes.filter(q=>q[1]!==i&&near(q)<560).sort((a,b)=>seen.includes(a[1])-seen.includes(b[1])||near(a)-near(b))[0]||cur,[z]=next
  for(let j=1;j<=30;j++){let q=j/30;later.push([at+j,[o.x+(z.x-o.x)*q,o.y-23+(z.y-o.y)*q-Math.sin(q*Math.PI)*120,j*.4]])}at+=30;cur=next}}
 // Drakula, Tamu Bulanan: bulan merah terbit di atas titik jatuh, hujan darah mengenai semua lawan di bawahnya yang tidak terlindung atap.
 if(id===10){let land=floorAt(px,py-20);if(land>H)land=py;let low=Math.min(py,land),top=low-60;while(top>low-250&&!solid(px,top))top--;boom(b,px,py,[40,20,6]);fx.push({k:'moon',t:t+4,end:t+142,x:px,y:top},{k:'rain',t:t+30,end:t+136,x:px,y:top+40})
  let open=o=>{for(let y=o.y-52;y>top;y--)if(solid(o.x,y))return false;return true}
  for(let [o,i] of foes){let far=Math.abs(o.x-px);if(far>RAIN||o.y<top||o.y-land>200||!open(o))continue;for(let k=0;k<8;k++)hit(t+40+k*12,i,5.2*(far<100?1:.5),0,0,{quiet:k%2})}
  boom(b,px,land,[20,0,0],{t:t+142,hole:null,quiet:1})}
 // Pak Jenderal, Joget Nasional: lawan di sekitar panggung dipaksa joget dan tergeser tiap ketukan, lalu roket nampan jatuh.
 if(id===11){let land=floorAt(px,py-20);if(land>H)land=py;boom(b,px,py,[34,12,0],{hole:null});let rx=clamp(px+d*66,20,W-20),ry=floorAt(rx,land-40);if(ry>H)ry=land
  fx.push({k:'stage',t:t+6,end:t+196,x:px-d*70,y:land,d},{k:'antek',t:t+4,end:t+84},{k:'rocket',t:t+150,end:t+182,x:rx,y:ry},{k:'rice',t:t+182,end:t+218,x:rx,y:ry})
  for(let [o,i] of foes){if(Math.hypot(o.x-px,o.y-py)>JOGET)continue;let x=o.x,y=o.y;for(let k=0;k<3&&y<=H;k++){let at=t+82+k*24,n=28;hit(at,i,10);while(n-->0&&x>1&&x<W-2&&!solid(x+d,y-14))x+=d;y=floorAt(x,y-34);hit(at+1,i,0,0,0,{move:[x,y],to:at+19,lift:20,quiet:1})}
   let k=clamp(1-Math.max(0,Math.abs(x-rx)-30)/80,0,1);if(k>0&&y<=H&&Math.abs(y-ry)<90)hit(t+182,i,32*k,14,d)}
  boom(b,rx,ry,[52,0,0],{t:t+182})}
}
// Olin, Tagihan Menumpuk: di puncak jalurnya, delapan bon mengejar lawan terdekat, menempel, lalu meledak satu-satu.
function bills(S,u,b){let {t,boom,fx}=S,near=foesOf(u).map(([o,i])=>[Math.hypot(o.x-b.x,o.y-23-b.y),i]).filter(q=>q[0]<320).sort((a,b)=>a[0]-b[0]).slice(0,2)
 let end=t+30+Math.max(0,...near.map(q=>q[0]/8));for(let k=0;k<8;k++){let n=near[near.length>1&&k%3===2?1:0],at=round(end)+22+k*4;fx.push({k:'bill',t:t+k*3,hit:n?t+k*3+round(n[0]/8):t+k*3+60,end:n?at:t+k*3+60,x:b.x,y:b.y,i:n?n[1]:-1,n:k});if(n){let o=G.units[n[1]];boom(b,o.x,o.y-20,[26,8.5,k===7?14:0],{t:at,who:n[1],hole:null,quiet:k%2})}}}
// Bahan tanah: atap kaca Kota Volt pecah lebih lebar, jembatan kayu Teluk Bajak terbakar oleh sambal. Yang melebar cuma lubangnya, bukan damage-nya.
const LICIN=1.35 // Puncak Aurora: es licin, dorongan lebih jauh
function brittle(id,b){let m=MAPS[G.map].id;if(b.hole!==undefined||b.move||b.x<0||b.x>=W||deep(G,b.x))return;let k=m==='neon'?1.3:m==='port'&&id===1?1.45:0;if(k)b.hole=[b.x,b.y,Math.min(90,round(b.radius*k))]}
function simulate(u){
 let {id,d,p}=u,a=aim(u),ss=u.arm===1,tele=u.arm===3,spot=null,ang=a*Math.PI/180,[x,y]=pivot(u),[sp,grav,drift]=tele?[.11,.09,.001]:SHOT[id]
 if(tele)id=-1
 // tail: angin searah tembakan positif, angin lawan negatif (-5..5).
 let sky=weather(),beam=sky.on&&sky.k<THOR,inBeam=x=>Math.abs(x-sky.x)<COL,tail=wind()*d,gust=wind()*drift*(ss&&id===7?.3:1),v=p*sp*SIZES[G.big].v,blasts=[],frames=[]
 let shell=(off=0,wait=0)=>{let k=ang+off,dx=Math.cos(k)*d,dy=-Math.sin(k);return {x:x+dx*34,y:y+dy*34,vx:v*dx,vy:v*dy,wait,ux:dx,uy:dy}}
 let log=[],dug=new Set,fx=[],later=[],balls=u.arm===2?[shell(),shell(0,24)]:[shell()]
 for(let t=0;t<680&&balls.length;t++){
 // Tanah hancur sesuai urutan ledakan, jadi peluru berikutnya jatuh ke kawah yang sudah ada. Peta dikembalikan di akhir.
 for(let b of blasts)if(b.t<t&&!dug.has(b)){dug.add(b);let h=b.hole===undefined?[b.x,b.y,b.radius]:b.hole;if(h&&!h[3])dig(h[0],h[1],h[2],log)}
 let boom=(b,x,y,[radius,dmg,push],more)=>{x=round(x);let mul=power(Math.abs(x-u.x));dmg=round(dmg*SKALA*mul*(u.arm===2?.65:1)*(b.pow?POW:1));blasts.push({t,x,y:round(y),radius:ss?radius:blastSize(id,dmg),dmg,push,mul,...more});brittle(id,blasts.at(-1))}
 let S={t,boom,fx,later}
 // Power menentukan naiknya, angin menentukan jatuhnya: makin kencang jatuhnya, makin kuat angin. Tembakan datar jatuhnya pelan, jadi hampir bebas angin.
 // Kang Uru: angin nol sampai nampannya mulai belok.
 let blow=b=>id===9?(b.turn?1:0):b.vy<0?.1:Math.min(4,.1+b.vy*b.vy*.09)
 // Bebek: angin lawan merapatkan pecahan, angin searah menyebarkannya.
 let fan=1+.16*tail
 if(id===1&&!ss)balls=balls.flatMap(b=>b.split||b.vy<0||t-b.wait<10?[b]:[-1,0,1].map(k=>({...b,vx:b.vx*(1+k*.2*fan),vy:b.vy+k*1.55*Math.min(1,fan),split:true,born:t})))
 if(id===5)balls=balls.flatMap(b=>t-b.wait!==TURNAT?[b]:ss?(ultimate(S,u,b,b.x,b.y,b.vx),[]):[{...b,vx:0,vy:9,down:true}])
 let frame=[],extra=[];frames.push(frame)
 balls=balls.filter(b=>{
 let vx=b.vx,vy=b.vy,age=t-b.wait
 if(age<0)return true
 if(b.hold>0){b.hold--;return true}
 // Di dalam tornado: lurus tanpa gravitasi dan angin, memantul dua kali di tepinya, lalu keluar dengan arah semula. Umur peluru berhenti.
 let spin=b.tw>0;if(spin){b.wait++;b.tw--}
 if(id===3&&!spin)vy+=2.8*Math.cos(age*.15)
 // Oyen: begitu sampai puncak, menerkam lurus 35 derajat ke bawah, tanpa gravitasi dan angin.
 if(id===0&&!spin&&!b.dash&&age>8&&vy>=0){let s=13*SIZES[G.big].v;b.dash=true;b.run=0;vx=b.vx=d*s*.819;vy=b.vy=s*.574}
 // Bumerang: terbang hampir lurus, lalu menikung tajam ke arah penembak sambil turun. Kalau meleset, ditangkap lagi tanpa damage.
 // Angin lawan (e positif) bikin beloknya cepat dan tajam, angin searah bikin dia terbawa dan hampir tidak balik. Sudut tinggi memperkuat pengaruhnya.
 if(id===9&&!spin){let e=-wind()*d*(.35+.65*Math.sin(ang));if(age>=72-Math.max(0,e)*5){b.turn=1;b.vx=d*Math.max(b.vx*d-Math.max(.03,.34+.055*e),-v*.8);b.vy+=.2}b.back=vx*d<0;if(b.back&&Math.hypot(b.x-u.x,b.y-u.y+23)<60)return false}
 // Drakula: dari puncak, pembalutnya melayang pelan seperti kelelawar dan membelok ke lawan terdekat yang tercium.
 if(id===10&&!ss&&!spin&&(b.glide||vy>=0&&age>8)){b.glide=(b.glide||0)+1;b.vy=vy=Math.min(vy,3.4);let foe=G.units.filter(o=>o.hp&&o.tm!==u.tm).map(o=>[Math.hypot(o.x-b.x,o.y-23-b.y),o]).sort((p,q)=>p[0]-q[0])[0];if(foe&&foe[0]<SMELL){b.vx=vx=vx*.93+(foe[1].x-b.x)/foe[0]*.45;b.vy=vy=vy*.93+(foe[1].y-23-b.y)/foe[0]*.45}}
 // Pak Jenderal: nampan meluncur mengikuti tanah, jatuh kalau tanahnya habis, meledak di tembok atau lawan.
 if(b.roll){let dir=Math.sign(b.vx)||d,px=b.x+dir*4.5,fy=px<0||px>=W?H:floorAt(px,b.y-12),near=o=>o.hp&&Math.hypot(px-o.x,b.y-o.y+23)<30
 let foe=G.units.find(near),end=--b.roll<=0||fy<b.y-9||solid(px,b.y-10)
 b.slid=(b.slid||0)+1
 if(foe||end){boom(b,px,b.y,hitOf(id,b,ss));frame.push([px,b.y,0]);return false}
 if(fy<=b.y+16){b.x=px;b.y=fy-1;frame.push([b.x,b.y-10,0,false,b.slid%9===1]);return true}
 b.vx=dir*4;b.vy=1;b.left=b.roll;b.roll=0;b.x=px;frame.push([b.x,b.y-10,0]);return true}
 if(b.dash&&!spin)b.run+=Math.hypot(vx,vy)
 // Kang Uru: begitu berbalik, nampannya jadi tiga dan meluncur beruntun. Dekat titik belok masih rapat, makin jauh makin menyebar.
 if(id===9&&!ss&&b.back&&!b.tri){b.tri=1;for(let k of [-1,1])extra.push({...b,hold:k<0?6:12,wait:b.wait+(k<0?6:12),vy:b.vy+k*.35})}
 let nx=b.x+vx,ny=b.y+vy
 if(spin){let q=nx-sky.x;if(Math.abs(q)>=COL&&q*vx>0){if(b.turns-->0){b.vx=-vx;nx=sky.x+Math.sign(q)*COL}else b.tw=0}if(!b.tw)[b.vx,b.vy]=b.keep}
 else if(id===7){b.vx*=.995;b.vy=age<FALL?b.vy*.972+grav:b.vy+.11;b.vx+=gust*clamp(.3+(u.y-b.y)/300,.3,1.8)} // Lulu: makin tinggi, makin terbawa angin
 else if(b.sub){b.vy-=.7;b.vx*=.98;b.sub++}
 else if(!b.dash){b.vy+=grav+(b.up?.2:0);if(!b.down)b.vx+=gust*blow(b)*(b.note?3:1)} // Olin: bon ringan, jatuhnya miring
 if(id===8&&ss&&!b.open&&vy>=0&&age>10){b.open=1;bills(S,u,b)}
 if(id===8&&!ss&&!b.note&&!spin){let n=(age-30)/20;if(Number.isInteger(n)&&n>=0&&n<5)extra.push({x:b.x,y:b.y,vx:vx*.25,vy:0,wait:b.wait,note:true,top:b.y,split:true,pow:b.pow})}
 let steps=Math.ceil(Math.max(Math.abs(vx),Math.abs(vy),1)),bounce=false
 for(let j=1;j<=steps;j++){
 let px=b.x+vx*j/steps,py=b.y+vy*j/steps
 if(py>=H||(px<0||px>=W)&&id!==9)return false
 let wall=solid(px,py),target=G.units.some(o=>o.hp&&(o!==u||age>14&&id!==4&&id!==9)&&Math.hypot(px-o.x,py-o.y+23)<(b.back&&ss?64:b.back?60:id===9?46:b.sub||b.dash?34:24))
 if(tele){if(!wall&&!target)continue;spot=[round(px),round(py)];frame.push([px,py,0]);return false}
 if(wall&&!target&&id===4&&!ss&&(b.hops||0)<3){
 let side=solid(px,b.y)&&!solid(b.x,py)
 b.hops=(b.hops||0)+1;b.tw=0
 {if(side)b.vx*=-.8;else{b.vy=-Math.sign(vy||1)*Math.max(2.4,Math.abs(vy)*(.8-.02*tail));b.vx*=.8+.025*wind()*Math.sign(b.vx)} // Mochi: angin searah = lompatan panjang rendah, angin lawan = pendek tinggi
 }
 nx=b.x;ny=b.y;bounce=true;break
 }
 if(id===11&&!ss&&wall&&!target&&!solid(px,b.y-6)){b.roll=b.left||75;b.x=px;b.y=py-vy/steps;frame.push([b.x,b.y-10,0]);return true}
 // Pandan: tanah seperti laut. Jangkar menyelam, berbelok naik, lalu meledak saat menyembul. Tembus ke bawah pijakan tipis = jatuh lagi.
 let rise=false
 if(id===6&&!ss&&!target){if(wall){if(!b.sub){b.sub=1;b.from=px;b.vy=Math.max(vy,3)}if(b.sub<90)continue}else if(b.sub){if(vy>=0){b.sub=0;continue}rise=true}}
 if(wall||target||rise){
 if(ss&&id!==8){ultimate(S,u,b,round(px),round(py),vx);return false}
 // Nampan menyabet: ledakannya di badan lawan, bukan di pinggir sapuan.
 if(id===9&&target&&!wall){let o=G.units.filter(o=>o.hp&&o!==u).sort((p,q)=>Math.hypot(px-p.x,py-p.y+23)-Math.hypot(px-q.x,py-q.y+23))[0];px=o.x+(px-o.x)*.4;py=o.y-23+(py-o.y+23)*.4}
 b.age=age;b.ripe=t-b.born;if(b.from!=null)b.dig=Math.abs(px-b.from)
 boom(b,px,py,hitOf(id,b,ss))
 // Pukulan susulan ke inti: Kapi sesudah menyedot, Volt menyambar tiga kali tepat di atas kepala.
 if(!ss&&id===2)boom(b,px,py,[16,round(12+26*clamp((Math.abs(vy)/Math.hypot(vx,vy)-.6)/.32,0,1)),0],{t:t+24,pin:17})
 // Drakula menempel lalu menggigit dua kali lagi.
 if(id===10)for(let o of G.units)if(o.hp&&o.tm!==u.tm&&Math.hypot(px-o.x,py-o.y+23)<40)for(let q of [14,28])boom(b,o.x,o.y-24,[14,round(2+5*clamp((b.glide||0)/70,0,1)),0],{t:t+q,who:G.units.indexOf(o),hole:null});
 if(!ss&&id===5)for(let q of [7,14])boom(b,px,py,[10,round(9+17*clamp((Math.abs(b.ux)-.72)/.23,0,1)),0],{t:t+q,pin:10})
 frame.push([px,py,Math.atan2(vy,vx),b.split,false,false,b.sub>0])
 return false
 }}
 // Pilar cuaca hanya bekerja untuk peluru yang masuk dari luar, jadi berdiri di dalamnya bukan jalan pintas.
 if(beam&&!b.met&&!b.sub&&!inBeam(b.x)&&inBeam(nx)){b.met=1;if(sky.k===FORCE)b.pow=1;else if(Math.abs(b.vx)>.4){b.tw=50;b.turns=2;b.keep=[b.vx,b.vy]}}
 b.x=nx;b.y=ny;frame.push([nx,ny,Math.atan2(vy,vx),b.split,bounce,b.dash,b.sub>0,b.pow]);return true
 }).concat(extra)
 }
 // Thor: satu laser per tembakan, di ledakan pertama. Jadi senjata yang ledakannya banyak tidak dapat untung lebih.
 if(sky.on&&sky.k===THOR&&!tele){let b=blasts.filter(b=>!b.move).sort((a,b)=>a.t-b.t)[0];if(b){let {x,y}=b,t=b.t+26
 // Lasernya turun sampai dasar kawah, kecuali ada pemain di titik itu.
 for(let q of blasts)if(q.t<t&&!dug.has(q)){dug.add(q);let h=q.hole===undefined?[q.x,q.y,q.radius]:q.hole;if(h&&!h[3])dig(h[0],h[1],h[2],log)}
 if(!G.units.some(o=>o.hp&&Math.hypot(o.x-x,o.y-23-y)<50)){let z=floorAt(x,y);if(z<H)y=z}
 blasts.push({t,x,y,radius:26,dmg:12*SKALA,push:0,mul:1,hole:[x,y,18],thor:1});fx.push({k:'thor',t:t-14,end:t+16,x,y})}}
 while(log.length){let v=log.pop();map[log.pop()]=v}
 blasts.sort((a,b)=>a.t-b.t)
 for(let [at,z] of later){at=round(at);while(frames.length<=at)frames.push([]);frames[at].push(z)}
 if(blasts.length)while(frames.length<=blasts.at(-1).t+2)frames.push([])
 return {frames,blasts,id:u.id,d,ss,tele,spot,fx}
}
function resolve(f){
 let forces=G.units.map(()=>0),damage=forces.slice(),slam=forces.slice(),me=active(),moves=[],hot=heat(),cap=MAXHIT*hot,had=G.units.map(o=>o.hp),mark=G.st[G.turn],dug=0
 if(f.ss)me.ss=0
 me.arm=0
 if(f.spot){let x=clamp(f.spot[0],20,W-20),y=floorAt(x,f.spot[1]-26);if(y<H){me.x=x;me.y=y}}
 for(let b of f.blasts){
 let {x,y,radius,dmg,push}=b
 let hole=b.hole===undefined?[x,y,radius]:b.hole;if(hole){dug+=dirtIn(hole);G.holes.push(hole);cut(...hole)}b.on=[]
 // Dipindah: terseret lubang hitam atau dibawa gelembung. Hanya mengubah posisi, damage datang dari ledakan lain.
 if(b.move){let o=G.units[b.who];if(o.hp){moves.push({i:b.who,t:b.t,to:b.to,x0:o.x,y0:o.y,x1:b.move[0],y1:b.move[1],lift:b.lift,drop:b.drop});[o.x,o.y]=b.move}continue}
 G.units.forEach((o,i)=>{
 if(!o.hp)return
 let k=reach(o,b),mate=o!==me&&o.tm===me.tm
 let half=o.sh?.5:1,hurt=round(dmg*hot*k*(mate?.5:1)*half);if(hurt>0){damage[i]+=hurt;b.on.push([i,hurt])}
 forces[i]+=round(half*(push<0?-Math.sign(o.x-x)*Math.min(-push*k,Math.abs(o.x-x)):(Math.abs(o.x-x)<4?f.d:Math.sign(o.x-x))*push*k))
 })
 }
 G.units.forEach((o,i)=>{
 if(!o.hp)return
 if(damage[i]&&o.tm!==me.tm)damage[i]=Math.max(damage[i],o.sh?MINHIT/2:MINHIT)
 damage[i]=Math.min(cap,damage[i])
 o.ss=Math.min(100,o.ss+(o===me&&f.ss?0:round(damage[i]*.7/SKALA)))
 if(o.tm!==me.tm&&!f.ss)me.ss=Math.min(100,me.ss+round(damage[i]*.6/SKALA))
 o.hp=Math.max(0,o.hp-damage[i])
 if(o.hp){
 let h=Math.abs(round(forces[i]*(MAPS[G.map].id==='aurora'?LICIN:1))),d=Math.sign(forces[i]),start=o.y
 for(let j=1;j<=h;j++){let y=start-4-Math.sin(j/h*Math.PI)*Math.min(h,32);if(solid(o.x+d,y)||f.id===3&&(crate(o.x+d*20,start-9)||G.units.some(q=>q!==o&&q.hp&&Math.abs(q.y-start)<40&&(q.x-o.x)*d>0&&(q.x-o.x)*d<34))){if(f.id===3)slam[i]=h-j;break}o.x+=d}
 // Bubu: lawan yang terdorong sampai menabrak batu, peti, dinding, atau mobil lain kena damage tambahan.
 if(slam[i]>3&&o!==me){let z=Math.min(cap-damage[i],round((14+24*clamp(slam[i]/45,0,1))*SKALA*(o.sh?.5:1)*(o.tm===me.tm?.5:1)));damage[i]+=z;o.hp=Math.max(0,o.hp-z);slam[i]=z}else slam[i]=0
 o.y=floorAt(o.x,start-4)
 if(o.y>H)o.hp=0
 }})
 if(!f.tele){mark[SHOTN]++;mark[DIRT]+=dug;let any=0;G.units.forEach((o,i)=>{let d=had[i]-o.hp;if(o===me){mark[SELF]+=d;return}G.st[i][TAKEN]+=d;if(o.tm===me.tm)return
 if(d){any=1;mark[DMG]+=d;mark[BEST]=Math.max(mark[BEST],damage[i]);if(damage[i]>=pas(f.id)*hot&&!f.ss)mark[PERF]++}if(had[i]&&!o.hp)mark[KOS]++});mark[HITN]+=any}
 // Drakula: gigitannya menyembuhkan diri sendiri.
 f.heal=0;if(f.id===10&&!f.tele&&me.hp){let got=G.units.reduce((s,o,i)=>s+(o.tm!==me.tm?Math.max(0,had[i]-o.hp):0),0);f.heal=Math.min(HPMAX-me.hp,SEDOT,round(got*HISAP));me.hp+=f.heal}
 // Damage di skor = HP yang benar-benar hilang (jatuh ke jurang termasuk). Sisanya overkill.
 f.over=G.units.map((o,i)=>had[i]&&!o.hp?Math.max(0,damage[i]-had[i]):0)
 f.damage=damage;f.slam=slam;f.moves=moves;next()
}
