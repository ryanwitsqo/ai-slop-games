// Membaca alpha terrain.png (format PAM) jadi bentuk tanah per kolom untuk maps.js. Jalankan: node work/bentuk-map.cjs <id> <terrain.pam> <core.pam>
const fs=require('fs'),[,,id,A,B]=process.argv,load=f=>{let b=fs.readFileSync(f),e=b.indexOf('ENDHDR\n')+7;return b.subarray(e)},a=load(A),k=load(B),N=800,on=(d,x,y)=>d[(y*N+x)*4+3]>127
const rand=x=>Math.abs(Math.sin(x*12.781)*13974)%1
// Kumpulkan rentang padat tiap kolom, lalu sambungkan antar kolom jadi beberapa bagian.
let parts=[]
for(let x=0;x<N;x++){let runs=[];for(let y=0;y<N;y++)if(on(a,x,y)){let s=y;while(y<N&&on(a,x,y))y++;if(y-s>6)runs.push([s,y])}
 for(let [s,e] of runs){let p=parts.find(p=>p.l+p.t.length===x&&Math.abs(p.t.at(-1)-s)<12);if(p){p.t.push(s);p.b.push(e)}else parts.push({l:x,t:[s],b:[e]})}}
parts=parts.filter(p=>p.t.length>40).sort((p,q)=>q.t.length-p.t.length)
let loss=0;for(let x=0;x<N;x++)for(let y=0;y<N;y++)if(on(a,x,y)&&!parts.some(p=>x>=p.l&&x<p.l+p.t.length&&y>=p.t[x-p.l]&&y<p.b[x-p.l]))loss++
// Ujung yang menghadap udara dibulatkan supaya tidak terpotong lurus.
for(let p of parts){let n=p.t.length,seam=p.l+n>=N,R=p===parts[0]?52:34;for(let i=0;i<n;i++){let e=seam?i:Math.min(i,n-1-i);if(e>=R)continue
 let h=p.b[i]-p.t[i],q=Math.min(1,.2+.8*Math.sqrt(e/R)+(rand((p.l+i>>2)*7)-.5)*.12);p.b[i]=p.t[i]+Math.max(8,Math.round(h*q));if(e<8)p.t[i]+=Math.round((8-e)**2/11)}}
let l=N,r=-1,c=[];for(let x=0;x<N;x++){let y=0;while(y<N&&!on(k,x,y))y++;if(y<N){l=Math.min(l,x);r=x;c.push(y)}}
// Inti dilebarkan ke CORE_L..CORE_R (60 px di bawah permukaan) supaya tempat muncul 5-6 pemain cukup renggang.
// Bukit Lapis: intinya di tengah, sayap kiri dan kanan tetap bisa runtuh.
{let L=id==="cake"?170:Math.min(l,100),R=Math.max(r,575),m=parts[0],t=[];for(let x=L;x<=R;x++)t.push(x>=l&&x<=r?c[x-l]:m.t[x-m.l]+60);l=L;r=R;c=t}
console.error(id,parts.map(p=>[p.l,p.l+p.t.length-1,Math.min(...p.t),Math.max(...p.b)].join()),'inti',l,r,'piksel di luar bentuk',loss)
console.log(JSON.stringify({core:{l,t:c},parts}))
