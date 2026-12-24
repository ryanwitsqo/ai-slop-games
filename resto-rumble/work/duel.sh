#!/bin/sh
# duel.sh <berkas game> <ronde per pasangan>
D=$(dirname "$0")
for r in 0 1 2 3; do echo $r; done | xargs -P 4 -I{} nice -n 5 node $D/duel.cjs $1 4 {} $2 | node -e '
let L=require("fs").readFileSync(0,"utf8").trim().split("\n").map(JSON.parse),N=L[0].win.length,s=k=>Array.from({length:N},(_,i)=>L.reduce((a,l)=>a+l[k][i],0)),w=s("win"),p=s("play"),pit=s("pit"),D=s("dmg"),S=s("shots"),F=s("self"),K=s("hits"),t=L.reduce((a,l)=>a+l.turns,0),n=L.reduce((a,l)=>a+l.n,0)
let H="Oyen Bebek Kapi Bubu Mochi Volt Pandan Lulu Olin Uru Drakula Jenderal".split(" ")
w.map((x,i)=>[H[i],Math.round(x/p[i]*100),p[i],pit[i],(D[i]/S[i]).toFixed(1),Math.round(K[i]/S[i]*100),(F[i]/S[i]).toFixed(1)]).sort((a,b)=>b[1]-a[1]).forEach(r=>console.log(r[0].padEnd(8),String(r[1]).padStart(3)+"%","#".repeat(Math.round(r[1]/2)),"main",r[2],"jatuh",r[3],"| damage/tembakan",r[4],"| kena",r[5]+"%","| kena sendiri",r[6]))
console.log("rata-rata giliran",(t/n).toFixed(1),"dari",n,"duel")'
