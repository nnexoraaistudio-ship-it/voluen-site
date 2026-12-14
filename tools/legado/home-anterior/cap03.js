/* Voluen: capítulo 03 (direção editorial). Mapa ilustrativo (dados sintéticos) e revelações por rolagem. Sem prender a rolagem. */
(function(){

const B={"Centro":[112,262],"Mercadinho":[150,214],"Juçara":[168,300],"Bacuri":[150,352],"Nova Imperatriz":[212,250],"Santa Rita":[200,182],"Vila Lobão":[262,306],"Parque Anhanguera":[236,378],"Bom Sucesso":[300,152],"Vila Redenção":[306,408],"São José do Egito":[330,262],"Maranhão Novo":[262,204],"Santa Inês":[128,150],"Vila Nova":[118,430],"Parque Sanharol":[336,338],"Cafeteira":[190,440],"Vila Fiquene":[108,96],"Jardim São Luís":[276,462]};
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function base(o){
 const dark='#06214A',terra='#0A2D5E',agua='#0E4A7E',linha='#1C6A9C',via='#27456F',grade='#12376B';
 const KEEP=['Bacuri','Centro','Juçara','Santa Rita','Vila Nova','Parque Anhanguera'];const lab=o.labels?Object.entries(B).filter(([n])=>KEEP.includes(n)).map(([n,[x,y]])=>`<text x="${x}" y="${y-9}" text-anchor="middle" font-family="Inter" font-size="8.6" font-weight="600" fill="#6F8CB3">${n}</text>`).join(''):'';
 let g='';for(let i=0;i<12;i++)g+=`<line x1="80" y1="${40+i*40}" x2="400" y2="${40+i*40}"/>`;for(let i=0;i<8;i++)g+=`<line x1="${100+i*40}" y1="0" x2="${100+i*40}" y2="500"/>`;
 return `<rect width="400" height="500" fill="${terra}"/><g stroke="${grade}" stroke-width="1" opacity=".8">${g}</g>
 <path d="M0 0H62C52 60 74 120 60 180S80 260 66 330 52 430 70 500H0Z" fill="${agua}"/><path d="M62 0C52 60 74 120 60 180S80 260 66 330 52 430 70 500" fill="none" stroke="${linha}" stroke-width="1.5"/>
 <g fill="none" stroke="${linha}" stroke-width="2.4" stroke-linecap="round"><path d="M270 70C230 95 200 130 160 120S100 115 66 128"/><path d="M340 230C300 240 260 225 220 232S130 240 72 238"/><path d="M320 360C280 362 240 350 200 352S120 340 68 346"/><path d="M330 480C290 470 240 476 190 466S110 470 70 474"/></g>
 <path d="M296 0C300 120 290 240 300 360S296 450 300 500" fill="none" stroke="${via}" stroke-width="7"/><path d="M66 262H400" stroke="${via}" stroke-width="5"/>
 ${o.labels?`<text transform="translate(28 300) rotate(-90)" font-family="Inter" font-size="10" font-style="italic" font-weight="600" fill="#5FA6D6">Rio Tocantins</text><text x="196" y="114" font-family="Inter" font-size="9.5" font-style="italic" font-weight="600" fill="#5FA6D6">Riacho Cacau</text><text x="256" y="224" font-family="Inter" font-size="9.5" font-style="italic" font-weight="600" fill="#5FA6D6">Riacho Santa Teresa</text>`:''}${lab}`;
}
// miniatura da 01
var mini=document.querySelector('#engenharia .mini');if(mini)mini.innerHTML=base({})+`<circle cx="150" cy="352" r="26" fill="url(#hg)"/><path d="M150 352c-8-12-13-17-13-23a13 13 0 0126 0c0 6-5 11-13 23z" transform="translate(0 -4)" fill="#2BB3E6" stroke="#F3F6FA" stroke-width="2.5"/>`;
// mapa da 02
const r=rng(7),pts=[];
// agrupamentos em torno de bairros (sintético)
const foco={"Bacuri":5,"Juçara":3,"Centro":3,"Parque Anhanguera":3,"Santa Rita":2,"Vila Lobão":2,"Vila Nova":2,"Mercadinho":2,"Cafeteira":2,"Vila Redenção":1,"Maranhão Novo":1,"Parque Sanharol":1,"São José do Egito":1};
const cores=['#2563EB','#7C3AED','#0891B2','#B45309','#0F766E'];
for(const [n,k] of Object.entries(foco)){const [x,y]=B[n];for(let i=0;i<k;i++){const a=r()*6.283,d=Math.sqrt(r())*(n==='Bacuri'?9:15);pts.push([x+Math.cos(a)*d,y+Math.sin(a)*d+4,cores[Math.floor(r()*5)],n])}}
let calor='',pins='';
for(const [n,k] of Object.entries(foco)){const [x,y]=B[n];calor+=`<circle cx="${x}" cy="${y+4}" r="${10+k*5.5}" fill="url(#hg)" opacity="${.55+k*.09}"/>`}
pts.forEach(p=>pins+=`<circle cx="${p[0]}" cy="${p[1]}" r="2.4" fill="${p[2]}" stroke="#F3F6FA" stroke-width="1"/>`);
var mp=document.getElementById('mp');if(mp)mp.innerHTML=base({labels:true})+`<g class="heat" filter="url(#bl)" style="mix-blend-mode:screen">${calor}</g><g class="pins">${pins}</g><circle class="ring" cx="150" cy="356" r="30" fill="none" stroke="#F2B544" stroke-width="1" stroke-dasharray="3 3"/>`;

var els=document.querySelectorAll('#engenharia [data-rv]');
if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('on')});return}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{threshold:.28});
els.forEach(function(e){io.observe(e)});
})();
