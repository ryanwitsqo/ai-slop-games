// Satukan game jadi satu file HTML. Jalankan dari folder proyek: node work/finish-arena.cjs
const fs=require('fs'),path=require('path'),read=n=>fs.readFileSync('arena/'+n,'utf8')
let html=read('index.html'),pack={}
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).forEach(e=>{let f=path.join(d,e.name);if(e.isDirectory())return walk(f);let t={'.png':'png','.jpg':'jpeg','.webp':'webp'}[path.extname(f)],s={'.wav':'wav','.mp3':'mpeg','.m4a':'mp4'}[path.extname(f)];if(t||s)pack[path.relative('arena/art',f)]='data:'+(t?'image/'+t:'audio/'+s)+';base64,'+fs.readFileSync(f).toString('base64')})
walk('arena/art')
html=html.replace('<script src="maps.js">',()=>'<script>globalThis.PACK='+JSON.stringify(pack)+'</script><script src="maps.js">')
for(let n of ['maps','game','view','net','preview'])html=html.replace('<script src="'+n+'.js"></script>',()=>'<script>\n'+read(n+'.js')+'\n</script>')
if(html.includes('script src'))throw Error('script')
fs.writeFileSync('Sambal-Skies-Arena.html',html)
