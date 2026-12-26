// Projetos Especiais: "a peça que falta".
// Uma tela 3D fixa ao fundo mostra três cenas (história, montagem, final); o texto é HTML por cima.

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const faixa = (v, a, b) => lim((v - a) / (b - a));
const suave = t => t * t * (3 - 2 * t);
const pousa = t => { const u = 1 - t; return 1 - u * u * u * (1 + 3 * t); };   // acelera e pousa sem tranco
const sai = t => 1 - Math.pow(1 - t, 4);
const mist = (a, b, t) => a + (b - a) * t;
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- formas: conjunto de casas -> contorno arredondado ---------- */
const MAPA = ['AABBBCC', 'AAPPBCC', 'DDDPPEE', 'FFDPGEE', 'FFHPPII', 'JHHHKII', 'JJJKKKK'];
const casas = l => MAPA.flatMap((r, z) => [...r].map((c, x) => c === l ? [x, z] : 0).filter(Boolean));
function contorno(cs, folga, raio) {          // devolve {pts, cantos} em x,z com o centro em 3.5
  const tem = new Set(cs.map(c => c + '')), ar = new Map(), por = (a, b) => ar.set(a + '', b);
  for (const [x, z] of cs) {
    if (!tem.has([x, z - 1] + '')) por([x, z], [x + 1, z]);
    if (!tem.has([x + 1, z] + '')) por([x + 1, z], [x + 1, z + 1]);
    if (!tem.has([x, z + 1] + '')) por([x + 1, z + 1], [x, z + 1]);
    if (!tem.has([x - 1, z] + '')) por([x, z + 1], [x, z]);
  }
  const ini = [...ar.keys()][0], v = []; let k = ini;
  do { v.push(k.split(',').map(Number)); k = ar.get(k) + ''; } while (k !== ini);
  const n = v.length, d = i => { const a = v[(i + n) % n], b = v[(i + 1) % n]; return [b[0] - a[0], b[1] - a[1]]; };
  const cantos = [];
  for (let i = 0; i < n; i++) {
    const a = d(i - 1), b = d(i);
    if (a[0] === b[0] && a[1] === b[1]) continue;
    cantos.push({ p: [v[i][0] - 3.5 - (a[1] + b[1]) * folga, v[i][1] - 3.5 + (a[0] + b[0]) * folga], a, b });
  }
  const pts = [];
  for (const { p, a, b } of cantos) for (let j = 0; j <= 7; j++) {
    const t = j / 7, u = 1 - t, A = [p[0] - a[0] * raio, p[1] - a[1] * raio], B = [p[0] + b[0] * raio, p[1] + b[1] * raio];
    pts.push([u * u * A[0] + 2 * u * t * p[0] + t * t * B[0], u * u * A[1] + 2 * u * t * p[1] + t * t * B[1]]);
  }
  return { pts, cantos: cantos.map(c => c.p) };
}
const PECA = casas('P');
{ // a mesma forma da peça, no desenho da última lista
  const c = contorno(PECA, .03, .22), s = 'M' + c.pts.map(([x, z]) => ((x + .5 + 2.15) * 22 + 3).toFixed(1) + ' ' + ((z + 2.7) * 22 + 6).toFixed(1)).join('L') + 'z';
  $('#odd').setAttribute('d', s); $('#odd2').setAttribute('d', s);
}

/* ---------- partes que não dependem do 3D ---------- */

// desenho e tela real: a luz segue o mouse ou o dedo com inércia; parada, passeia devagar
const comp = $('#comp'), corte = $('#corte'), ap = $('.ap'), traco = $('.traco');
{ const v = traco.cloneNode(true); v.classList.add('vivo'); traco.after(v); }
const luz = { x: 100, v: 0, alvo: null, larg: 1, gx: 0, gy: 0, tx: 0, ty: 0, t: 0, mao: false };
new ResizeObserver(e => { luz.larg = e[0].contentRect.width; }).observe($('.tela'));
corte.addEventListener('input', () => { if (!luz.mouse) { luz.mao = true; luz.alvo = +corte.value; } });
comp.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = comp.getBoundingClientRect(); luz.mouse = true; luz.alvo = lim((e.clientX - r.left - 9) / (r.width - 18)) * 100; luz.gx = (e.clientX - r.left) / r.width - .5; luz.gy = lim(e.clientY / innerHeight) - .5; }, { passive: true });
comp.addEventListener('pointerleave', () => { if (luz.mouse) { luz.mouse = false; luz.alvo = null; luz.gx = luz.gy = 0; luz.t = 0; } });
function comparar(dt, prog) {                  // prog: 0 quando a seção entra, 1 quando está em cena
  luz.t += dt; const solto = luz.alvo === null, passeio = calmo ? 0 : Math.sin(luz.t * .55) * 17 * lim(luz.t / 2);
  const alvo = solto ? mist(100, 50 + passeio, suave(prog)) : luz.alvo, w = solto ? 3.2 : 9;
  const n = Math.max(1, Math.ceil(dt / .017)), h = dt / n; for (let k = 0; k < n; k++) { luz.v += ((alvo - luz.x) * w * w - luz.v * 2 * w) * h; luz.x += luz.v * h; }
  comp.style.setProperty('--c', luz.x.toFixed(2) + '%'); comp.style.setProperty('--x', (luz.x / 100 * luz.larg).toFixed(1) + 'px');
  if (document.activeElement !== corte && !luz.mao) corte.value = luz.x;
  const e = 1 - Math.exp(-dt * 5); luz.tx += (luz.gx - luz.tx) * e; luz.ty += (luz.gy - luz.ty) * e;
  if (!calmo) ap.style.transform = `rotateY(${(luz.tx * 7).toFixed(2)}deg) rotateX(${(-luz.ty * 4).toFixed(2)}deg)`;
}

$$('#formas a').forEach(a => {
  a.addEventListener('pointerenter', e => e.pointerType === 'mouse' && a.classList.add('enc'));
  a.addEventListener('pointerleave', () => a.classList.remove('enc'));
});
if (matchMedia('(hover:none)').matches) {
  const ob = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('enc', e.isIntersecting)), { rootMargin: '-44% 0px -44% 0px' });
  $$('#formas a').forEach(a => ob.observe(a));
}

const MODS = [
  { id: 'registro', nome: 'Registro pelo celular', curto: 'Registro', d: 'M7 2.500h10a1.500 1.500 0 0 1 1.500 1.500v16a1.500 1.500 0 0 1-1.500 1.500H7A1.500 1.500 0 0 1 5.500 20V4A1.500 1.500 0 0 1 7 2.500zM12 8v6M9 11h6M10.500 18.500h3' },
  { id: 'mapa', nome: 'Mapa', curto: 'Mapa', d: 'M12 21.500s7-6.200 7-11.500a7 7 0 0 0-14 0c0 5.300 7 11.500 7 11.500zM14.500 10a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z' },
  { id: 'painel', nome: 'Painel de gestão', curto: 'Painel', d: 'M3 4h18v16H3zM7.500 16v-4M12 16V8M16.500 16v-6' },
  { id: 'avisos', nome: 'Avisos por e-mail', curto: 'Avisos', d: 'M3 5.500h18v13H3zM3.500 6.500l8.500 6.500 8.500-6.500' },
  { id: 'relatorio', nome: 'Relatórios em PDF', curto: 'Relatórios', d: 'M6 2.500h8l5 5v14H6zM14 2.500v5h5M9.500 13h6M9.500 17h6' },
  { id: 'perfil', nome: 'Acesso por perfil', curto: 'Perfis', d: 'M12 11.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.500-6.500 8-6.500s8 2.500 8 6.500' }
];
const LIVRE = { id: 'livre', nome: '', curto: 'A sua parte', d: 'M4 20l1.200-5L16 4.200l3.800 3.800L9 18.800zM13.500 6.700l3.800 3.800' };
const ordem = [];                               // ids na ordem em que foram empilhados
const campo = $('#livre'), zap = $('#zap'), resumo = $('#resumo'), limpa = $('#limpa');
$('#mods').innerHTML = MODS.map(m => `<button type="button" id="m-${m.id}" data-m="${m.id}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${m.d}"/></svg>${m.nome}</button>`).join('');
let mudou = () => {};
function por(id, v) {
  const i = ordem.indexOf(id);
  if (v && i < 0) ordem.push(id); else if (!v && i >= 0) ordem.splice(i, 1); else return;
  atualiza(); mudou(id, v);
}
function atualiza() {
  MODS.forEach(m => $('#m-' + m.id).setAttribute('aria-pressed', ordem.includes(m.id)));
  const livre = campo.value.trim(), nomes = ordem.filter(i => i !== 'livre').map(i => MODS.find(m => m.id === i).nome);
  let t = 'Olá! Montei uma necessidade na página Projetos Especiais.';
  if (nomes.length) t += '\nPreciso de: ' + nomes.join(', ') + '.';
  if (livre) t += '\nTambém preciso de: ' + livre;
  if (!ordem.length) t = 'Olá! Tenho uma necessidade que não cabe num sistema pronto.';
  zap.href = 'https://wa.me/559981816552?text=' + encodeURIComponent(t);
  resumo.textContent = ordem.length ? 'A mensagem já vai escrita: ' + [...nomes, livre].filter(Boolean).join(', ') + '. Você confere antes de enviar.' : 'Nenhuma parte escolhida ainda.';
  limpa.hidden = !ordem.length; $('#arena').classList.toggle('tem', ordem.length > 0);
}
$('#mods').addEventListener('click', e => { const b = e.target.closest('button'); if (b) por(b.dataset.m, !ordem.includes(b.dataset.m)); });
campo.addEventListener('input', () => { por('livre', !!campo.value.trim()); atualiza(); });
limpa.addEventListener('click', () => { campo.value = ''; [...ordem].forEach(i => por(i, false)); atualiza(); $('#mods button').focus(); });
atualiza();

/* ---------- 3D ---------- */
let R, T;
// sem a biblioteca ou sem WebGL, a página segue com texto, desenho e o montador
const sem3d = () => {
  document.documentElement.classList.add('sem3d'); let u = 0;
  const so = a => { const d = Math.min((a - u) / 1000, .05); u = a; const r = comp.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) comparar(d, 1 - faixa(r.top / innerHeight, .3, .8)); requestAnimationFrame(so); };
  requestAnimationFrame(so);
};
// a página aparece inteira primeiro; a cena é montada depois, em partes curtas, para a troca de página não travar
const vez = Voluen.vez;
vez().then(() => import('/assets/three-sm.js')).then(async m => {
  T = m; await vez(); R = new T.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' });
  await vez(); await tresD();
}).catch(sem3d);

async function tresD() {
  const V3 = T.Vector3, cor = (h, f = 1) => new T.Color(h).multiplyScalar(f);
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.05;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;

  /* estúdio de luz que os materiais refletem */
  const est = new T.Scene(), caixa = (c, f, x, y, z, l, a) => { const m = new T.Mesh(new T.PlaneGeometry(l, a), new T.MeshBasicMaterial({ color: cor(c, f), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m); };
  est.add(new T.Mesh(new T.SphereGeometry(30, 24, 16), new T.MeshBasicMaterial({ color: cor('#0a2f74', .55), side: T.BackSide })));
  caixa('#dff2ff', 9, -6, 14, -4, 9, 5); caixa('#3fb4ff', 7, 15, 4, -6, 3, 14); caixa('#1a6dff', 6, -14, 3, 9, 4, 12); caixa('#bfe9ff', 3, 5, 9, 14, 12, 2);
  await vez();
  const env = new T.PMREMGenerator(R).fromScene(est, .03).texture;
  await vez();

  const fundoMat = new T.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: { t: { value: 0 }, c: { value: new T.Vector2(.7, .5) }, f: { value: 1 }, a: { value: 1.6 }, j: { value: 0 }, e: { value: 1 }, m: { value: new T.Vector2() } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy*2.,1.,1.);}',
    // líquido: massas que se fundem, claras na borda de cima e profundas no miolo
    fragmentShader: `varying vec2 u;uniform float t,f,a,j,e;uniform vec2 c,m;
      float mn(float x,float y,float k){float h=max(k-abs(x-y),0.)/k;return min(x,y)-h*h*k*.25;}
      float ci(vec2 p,vec2 q,float r){return length(p-q)-r;}
      vec2 o(float k,float r){return vec2(sin(t*.23+k*2.1),cos(t*.19+k*1.7))*r;}
      float A(vec2 p){float w=p.y+.30+.10*sin(p.x*2.3+t*.21)+.05*sin(p.x*4.1-t*.17);
        float d=mn(w,ci(p,vec2(-.62,-.12)*a*.6+o(1.,.05),.24),.34);return mn(d,ci(p,vec2(.55,.06)*a*.6+o(2.,.05),.27),.34);}
      float B(vec2 p){vec2 z=(c-.5)*vec2(a,1.);vec2 x=mix(1.,.45,j)*vec2(1.);
        float d=ci(p,z+vec2(-.40,-.16)*x+o(3.,.045),.26);d=mn(d,ci(p,z+vec2(-.02,.06)*x+o(4.,.05),.31),.26);
        d=mn(d,ci(p,z+vec2(.40,-.12)*x+o(5.,.045),.25),.26);return mn(d,ci(p,z+vec2(.16,-.42)*x+o(6.,.04),.24),.26);}
      float C(vec2 p){vec2 z=(c-.5)*vec2(a,1.);
        float d=ci(p,mix(vec2(-.485*a,.17),z+vec2(-.42,-.2),j)+o(7.,.05)-m*.05,.105);
        d=mn(d,ci(p,mix(vec2(.45*a,.33),z+vec2(.35,.2),j)+o(8.,.05)-m*.07,.085),.2);
        return mn(d,ci(p,mix(vec2(-.02*a,.40),z+vec2(-.1,.3),j)+o(9.,.06)-m*.04,.075),.2);}
      vec3 tinta(vec3 k,float d,vec2 n,float prof,vec3 cl,vec3 fu,float al){
        k*=1.-.42*exp(-max(d,0.)*9.)*al;                                   // sombra em volta
        float q=clamp(-d/prof,0.,1.);q=q*q*(3.-2.*q);float luz=clamp(dot(n*(1.-q),normalize(vec2(-.45,.9)))*.5+.5,0.,1.);
        vec3 v=mix(fu,cl,pow(luz,2.)*(1.-q)+.16*luz);
        v+=cl*.55*exp(d*46.)*pow(luz,3.);
        return mix(k,v,smoothstep(.0022,-.0022,d)*al);}
      void main(){vec2 p=(u-.5)*vec2(a,1.);vec2 h=vec2(.004,0.);
      vec3 k=mix(vec3(.0012,.0065,.040),vec3(.003,.030,.170),smoothstep(-.55,.6,p.y+.25*p.x/a));
      vec2 q=p-m*.012;float d=A(q);vec2 n=normalize(vec2(A(q+h.xy)-d,A(q+h.yx)-d)+1e-6);
      k=tinta(k,d,n,.23,vec3(.003,.075,.36),vec3(.0012,.009,.075),.9);
      q=p-m*.028;d=B(q);n=normalize(vec2(B(q+h.xy)-d,B(q+h.yx)-d)+1e-6);
      k=tinta(k,d,n,.25,vec3(.004,.16,.60),vec3(.0012,.013,.095),e);
      d=C(p);n=normalize(vec2(C(p+h.xy)-d,C(p+h.yx)-d)+1e-6);
      k=tinta(k,d,n,.075,vec3(.005,.20,.74),vec3(.002,.020,.16),.95);
      k*=.62+.38*f;
      k+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.003;
      gl_FragColor=vec4(max(k,0.),1.);}` });
  const fundo = () => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), fundoMat); m.frustumCulled = false; m.renderOrder = -9; return m; };

  const extr = (pts, h, bis = .1) => {
    const s = new T.Shape(); pts.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z)); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: h - bis * 2, bevelEnabled: true, bevelSize: bis, bevelOffset: -bis, bevelThickness: bis, bevelSegments: 6, steps: 1 });
    g.translate(0, 0, bis); g.rotateX(-Math.PI / 2);
    const c = T.toCreasedNormals(g, .7), P = c.attributes.position, N = c.attributes.normal; // as faces de cima e de baixo ficam planas de verdade
    for (let i = 0; i < P.count; i += 3) { const y = P.getY(i); if (Math.abs(y - P.getY(i + 1)) < 1e-4 && Math.abs(y - P.getY(i + 2)) < 1e-4) for (let j = 0; j < 3; j++) N.setXYZ(i + j, 0, y > h / 2 ? 1 : -1, 0); }
    return c;
  };
  const tubo = (pts, y, r = .018) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x, z]) => new V3(x, y, z)), true, 'centripetal'), pts.length * 4, r, 6, true);
  const ret = (l, p, r) => { const o = []; [[1, -1], [1, 1], [-1, 1], [-1, -1]].forEach(([sx, sz], i) => { for (let j = 0; j <= 10; j++) { const a = (-90 + i * 90 + j * 9) * Math.PI / 180; o.push([sx * (l - r) + Math.cos(a) * r, sz * (p - r) + Math.sin(a) * r]); } }); return o; };
  const acesa = (c, f) => new T.MeshBasicMaterial({ color: cor(c, f), transparent: true });
  // degradê líquido dentro de cada forma: claro na ponta iluminada, profundo na outra, com um brilho que anda devagar
  const relogio = { value: 0 };
  const liquido = (m, claro, fundo, vd) => {
    m.userData.u = { cl: { value: new T.Color(claro) }, fu: { value: new T.Color(fundo) }, mi: { value: new V3(-1, 0, -1) }, ta: { value: new V3(2, 1, 2) }, tq: relogio, fz: { value: Math.random() * 6 } };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, m.userData.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;uniform vec3 cl,fu,mi,ta;uniform float tq,fz;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec3 lq=clamp((vL-mi)/ta,0.,1.);
        float onda=.5+.5*sin(lq.x*2.6-lq.z*2.1+tq*.45+fz);
        float gr=clamp(.62*(1.-lq.x)+.30*(1.-lq.z)+.20*(onda-.5),0.,1.);gr*=mix(.45,1.,lq.y);
        vec3 tom=mix(fu,cl,smoothstep(.12,.95,gr));
        float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2);
        float aresta=clamp(dot(normal,normalize(vec3(-.55,.75,.35))),0.,1.);
        ${vd ? `diffuseColor.rgb=tom*.5;totalEmissiveRadiance=totalEmissiveRadiance*.25*tom+tom*(.34+.5*smoothstep(.45,1.,gr))*emissiveIntensity_()+cl*fr*.75;
        diffuseColor.a=clamp(mix(.66,.93,gr)+fr*.5,0.,1.);` : `diffuseColor.rgb=tom;totalEmissiveRadiance+=tom*.16*gr+cl*fr*.16;`}`);
      if (vd) s.fragmentShader = s.fragmentShader.replace('void main() {', 'float emissiveIntensity_(){return clamp(dot(emissive,vec3(.4)),.0,4.);}\nvoid main() {');
    };
    m.customProgramCacheKey = () => vd ? 'vidro' : 'cheio'; return m;
  };
  const mede3 = (o) => { const g = o.geometry, u = o.material.userData.u; g.computeBoundingBox(); u.mi.value.copy(g.boundingBox.min); g.boundingBox.getSize(u.ta.value); return o; };
  const satin = (c, f = '#02144f') => liquido(new T.MeshPhysicalMaterial({ roughness: .5, metalness: .1, clearcoat: .22, clearcoatRoughness: .35, envMapIntensity: .5, specularColor: '#3aaeff' }), c, f, false);
  const vidro = (c, f) => liquido(new T.MeshPhysicalMaterial({ roughness: .2, clearcoat: .8, clearcoatRoughness: .1, transparent: true, emissive: '#ffffff', envMapIntensity: .5, specularColor: '#6fd0ff' }), c, f, true);
  const luzes = (cena, a) => {
    cena.environment = env; cena.add(new T.HemisphereLight('#8cc4ff', '#041230', .5));
    const s = new T.DirectionalLight('#e6f4ff', 2.3); s.position.set(-5, 13, 5); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.radius = 5; s.shadow.bias = -.0006; s.shadow.normalBias = .03;
    Object.assign(s.shadow.camera, { left: -a, right: a, top: a, bottom: -a, near: 1, far: 34 }); cena.add(s);
    const r = new T.DirectionalLight('#3aa7ff', 1.6); r.position.set(8, 4, -9); cena.add(r);
  };
  const halo = (tam, c, f) => { // mancha de luz no chão
    const m = new T.Mesh(new T.PlaneGeometry(tam, tam), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { c: { value: cor(c, f) }, k: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform vec3 c;uniform float k;void main(){float d=length(u)*2.;gl_FragColor=vec4(c*k*pow(max(0.,1.-d),2.),1.);}' }));
    m.rotation.x = -Math.PI / 2; return m;
  };

  await vez();
  /* ===== cena 1: a base com o vão ===== */
  const A = new T.Scene(); A.add(fundo()); luzes(A, 7);
  const base = new T.Group(); A.add(base);
  const chao = halo(26, '#1a7fe0', .55); chao.position.y = -1.6; base.add(chao);
  const mesa = (g, l, y, c) => { const p = ret(l, l, .5), m = mede3(new T.Mesh(extr(p, .34), satin(c))); m.position.y = y; m.receiveShadow = true; g.add(m); const f = new T.Mesh(tubo(ret(l + .01, l + .01, .5), y + .17, .022), acesa('#2BB3E6', 1.5)); g.add(f); return f; };
  const fA = mesa(base, 3.72, -.36, '#1258c8'), fB = mesa(base, 3.95, -1.02, '#0c3f9c');
  const TONS = { A: '#0f8df2', B: '#0a6fdc', C: '#0e82ea', D: '#1a9cf6', E: '#0868d4', F: '#0c7ae4', G: '#2ab0fb', H: '#0f86ec', I: '#0c78e0', J: '#0869d4', K: '#0d7ee6' };
  const ALT = { A: 1.0, B: .82, C: 1.12, D: .92, E: 1.04, F: .86, G: .7, H: 1.02, I: .84, J: .74, K: .94 };
  const blocos = Object.keys(TONS).map(l => {
    const cs = casas(l), g = new T.Group(), { pts } = contorno(cs, .035, .26);
    const m = mede3(new T.Mesh(extr(pts, ALT[l]), satin(TONS[l]))); m.castShadow = m.receiveShadow = true; g.add(m);
    if (l === 'G') { m.material.clearcoat = 0; m.material.roughness = .85; }
    const luz = acesa('#4cc8ff', .3); g.add(new T.Mesh(tubo(contorno(cs, .13, .2).pts, ALT[l] - .002, .011), luz)); base.add(g);
    const cx = cs.reduce((s, c) => s + c[0] - 3, 0) / cs.length, cz = cs.reduce((s, c) => s + c[1] - 3, 0) / cs.length;
    m.userData.b = { g, m, luz, y: 0, v: 0, g0: 0, brilho: 0, hv: 0, dist: Math.hypot(cx - .2, cz + .3), fase: cx * .7 + cz * .5 }; return m.userData.b;
  });
  const vaoMat = new T.ShaderMaterial({ uniforms: { k: { value: 1 }, t: { value: 0 } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;uniform float k,t;void main(){float d=length((p.xz-vec2(.1,-.5))*vec2(1.,.62));float o=.5+.5*sin(d*5.-t*1.6);gl_FragColor=vec4(mix(vec3(.28,1.05,1.75),vec3(.02,.24,.85),smoothstep(0.,1.9,d))*(.8+.45*o)*k,1.);}' });
  const vao = new T.Mesh(extr(contorno(PECA, -.03, .12).pts, .1, .02), vaoMat); vao.position.y = -.06; base.add(vao);
  const luzVao = new T.PointLight('#0f9bff', 14, 6, 1.6); luzVao.position.set(.1, 1.7, -.6); base.add(luzVao);

  const H = .36, NC = 5, peca = new T.Group(); base.add(peca);
  const cP = contorno(PECA, .045, .27), camadas = [];
  for (let i = 0; i < NC; i++) {
    const k = i / (NC - 1), m = mede3(new T.Mesh(extr(cP.pts, H, .11), vidro(new T.Color('#12a0ff').lerp(new T.Color('#62e0ff'), k), new T.Color('#053a9e').lerp(new T.Color('#0a6ae0'), k))));
    m.castShadow = true; m.renderOrder = 10 + i; const f = new T.Mesh(tubo(contorno(PECA, .13, .2).pts, H - .004, .009), acesa('#a8ecff', 1.4)); f.renderOrder = 11 + i; m.add(f); m.userData.f = f; peca.add(m); camadas.push(m);
  }
  const pronto = new T.Mesh(extr(ret(1.5, 1.5, .28), 1.7, .1), new T.MeshPhysicalMaterial({ color: '#8494ab', roughness: .5, clearcoat: .5, clearcoatRoughness: .4, envMapIntensity: .32 }));
  pronto.castShadow = true; const gp = new T.Group(); pronto.position.y = 0; gp.add(pronto); base.add(gp);

  const linha = acesa('#9beaff', 2), rP = contorno(PECA, .02, .2);
  const aro0 = new T.Mesh(tubo(rP.pts, 0, .026), linha), aro1 = new T.Mesh(aro0.geometry.clone(), linha); base.add(aro0, aro1);
  const nIdx = aro0.geometry.index.count;
  const pes = rP.cantos.map(([x, z]) => { const m = new T.Mesh(new T.CylinderGeometry(.016, .016, 1, 6), linha); m.position.set(x, 0, z); base.add(m); return m; });
  const Y0 = 1.32, ALTP = NC * (H + .02);
  const matCota = acesa('#ffffff', 1.5);
  const cota = (a, b) => { const g = new T.Group(), L = a.distanceTo(b), d = b.clone().sub(a).normalize(); const c = new T.Mesh(new T.BoxGeometry(.022, L, .022), matCota); g.add(c);
    [-1, 1].forEach(s => { const e = new T.Mesh(new T.SphereGeometry(.07, 14, 10), matCota); e.position.y = s * L / 2; g.add(e); });
    g.quaternion.setFromUnitVectors(new V3(0, 1, 0), d); g.position.copy(a).lerp(b, .5); base.add(g); return g; };
  const cotas = [cota(new V3(-1.15, Y0, 2), new V3(-1.15, Y0 + ALTP, 2)), cota(new V3(-.5, Y0, 2.1), new V3(1.5, Y0, 2.1)), cota(new V3(2.1, Y0, 1.5), new V3(2.1, Y0, -2.5))];
  const etqC = $$('#cotas b');

  await vez();
  /* ===== cena 2: monte a sua peça ===== */
  const B = new T.Scene(); B.add(fundo()); luzes(B, 7);
  const ch2 = halo(22, '#1a7fe0', .5); ch2.position.y = -1; B.add(ch2);
  const pl = new T.Group(); B.add(pl);
  const m1 = mede3(new T.Mesh(extr(ret(1.62, 1.62, .4), .34), satin('#0a6fdc'))); m1.position.y = -.4; m1.receiveShadow = true; pl.add(m1);
  const m2 = mede3(new T.Mesh(extr(ret(2, 2, .5), .26), satin('#0f4cb4'))); m2.position.y = -.72; m2.receiveShadow = true; pl.add(m2);
  const anel1 = acesa('#4cc8ff', 1.8), anel2 = acesa('#2BB3E6', 1.2);
  pl.add(new T.Mesh(tubo(ret(1.35, 1.35, .3), -.05, .02), anel1), new T.Mesh(tubo(ret(2.01, 2.01, .5), -.58, .024), anel2));
  const pulso = new T.Mesh(tubo(ret(1.35, 1.35, .3), 0, .02), acesa('#7fe0ff', 2)); pl.add(pulso); let tPulso = 9;
  const texto2 = m => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.translate(38, 38); x.scale(7.5, 7.5); x.lineWidth = 1.9; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.stroke(new Path2D(m.d)); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const HM = .46, geoM = extr(ret(1.25, 1.25, .38), HM, .14), geoF = tubo(ret(1.08, 1.08, .27), HM - .004, .01);
  const TOM = ['#2f9bff', '#35a6ff', '#3cb1ff', '#45bcff', '#2f9bff', '#3aaeff', '#6fdcff'];
  const etqs = $('#etqs');
  const mods = [...MODS, LIVRE].map((m, i) => {
    const g = new T.Group(), mat = vidro(TOM[i], '#0546b0');
    const corpo = mede3(new T.Mesh(geoM, mat)); corpo.castShadow = corpo.receiveShadow = true; g.add(corpo);
    const f = acesa('#a8ecff', .9); g.add(new T.Mesh(geoF, f));
    const ic = new T.Mesh(new T.PlaneGeometry(1.35, 1.35), new T.MeshBasicMaterial({ map: texto2(m), transparent: true, depthWrite: false })); ic.rotation.set(-Math.PI / 2, 0, Math.PI / 4); ic.position.y = HM + .012; ic.renderOrder = 30; g.add(ic);
    const a = (-138 + i * 46) * Math.PI / 180 + Math.PI / 4, casa = new V3(Math.cos(a) * 3.75, -.7, Math.sin(a) * 3.75); // volta pela frente, sem passar atrás da torre
    const pad = new T.Mesh(tubo(ret(.86, .86, .24).map(([x, z]) => [x + casa.x, z + casa.z]), -.7, .014), acesa('#2BB3E6', .55)); B.add(pad);
    const e = document.createElement('b'); e.textContent = m.curto; etqs.append(e);
    const o = { ...m, i, g, mat, f, ic, casa, p: casa.clone(), v: new V3(), s: .64, hv: 0, e, eo: 0, chegou: false }; corpo.userData.m = o; g.position.copy(casa); B.add(g); return o;
  });
  const achaMod = id => mods.find(m => m.id === id);
  mudou = (id) => { achaMod(id).chegou = false; };

  await vez();
  /* ===== câmera, tamanho e pós ===== */
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 120);
  let W, Hh, dpr, cel, compo, bloom;
  const passo = new T.RenderPass(A, cam);
  function mede() {
    W = innerWidth; Hh = innerHeight; cel = W <= 860; dpr = Math.min(devicePixelRatio || 1, cel ? 1.6 : 1.6, Math.sqrt(2.6e6 / (W * Hh))) * quali;
    R.setPixelRatio(dpr); R.setSize(W, Hh, false);
    if (!compo) {
      compo = new T.EffectComposer(R, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }));
      bloom = new T.UnrealBloomPass(new T.Vector2(4, 4), .62, .75, .86);
      compo.addPass(passo); compo.addPass(bloom); compo.addPass(new T.OutputPass());
    }
    compo.setPixelRatio(dpr); compo.setSize(W, Hh); bloom.setSize(W * dpr * .5, Hh * dpr * .5); fundoMat.uniforms.a.value = W / Hh;
  }
  let quali = 1; mede(); addEventListener('resize', mede);
  const alvo = new V3();
  function mira(cx, cy, ppu, az, el, ty) {      // centro da cena em pixels, escala em pixels por unidade
    cam.left = -cx / ppu; cam.right = (W - cx) / ppu; cam.top = cy / ppu; cam.bottom = -(Hh - cy) / ppu;
    alvo.set(0, ty, 0); cam.position.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).multiplyScalar(40).add(alvo);
    cam.lookAt(alvo); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); fundoMat.uniforms.c.value.set(cx / W, 1 - cy / Hh);
  }
  const naTela = (v, d = new V3()) => { d.copy(v).project(cam); return [(d.x + 1) / 2 * W, (1 - d.y) / 2 * Hh]; };

  await vez();
  /* ponteiro */
  const mouse = { x: -1e4, y: -1e4, nx: 0, ny: 0, sx: 0, sy: 0, vale: false }, raio = new T.Raycaster(), n2 = new T.Vector2();
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.vale = e.pointerType === 'mouse'; mouse.ui = !!e.target.closest?.('a,button,.nav,.eco'); if (mouse.vale) { mouse.nx = e.clientX / W * 2 - 1; mouse.ny = e.clientY / Hh * 2 - 1; } }, { passive: true });
  const toca = (lista, x = mouse.x, y = mouse.y) => { n2.set(x / W * 2 - 1, 1 - y / Hh * 2); raio.setFromCamera(n2, cam); const h = raio.intersectObjects(lista, false)[0]; return h && h.object; };
  $('#palco').addEventListener('pointerdown', e => { if (cenaAtual !== 'A' || e.target.closest('a,button')) return; const o = toca(blocos.map(b => b.m), e.clientX, e.clientY); if (o) o.userData.b.v -= 3.2; });

  const arena = $('#arena'), corpos = mods.map(m => m.g.children[0]), planoM = new T.Plane(new V3(0, 1, 0), -1.4), pt = new V3();
  if (matchMedia('(hover:none)').matches) $('#dica').textContent = 'Toque em um bloco para levar à base';
  let leva = null, ini = null, sobre = null;
  arena.addEventListener('pointerdown', e => { const o = toca(corpos, e.clientX, e.clientY); if (!o) return; ini = { m: o.userData.m, x: e.clientX, y: e.clientY, tipo: e.pointerType }; if (e.pointerType === 'mouse') { e.preventDefault(); arena.setPointerCapture(e.pointerId); } });
  arena.addEventListener('pointermove', e => { if (ini && !leva && ini.tipo === 'mouse' && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 7 && (ini.m.id !== 'livre' || ordem.includes('livre'))) { leva = ini.m; arena.classList.add('leva'); } });
  const solta = e => {
    if (leva) { const [x, y] = naTela(new V3(0, ordem.length * .25, 0)), perto = Math.hypot(e.clientX - x, e.clientY - y) < escB * 2.7, m = leva; leva = null; arena.classList.remove('leva'); m.chegou = false; if (perto !== ordem.includes(m.id)) alterna(m); }
    else if (ini && e.type === 'pointerup' && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) < 9) alterna(ini.m);
    ini = null;
  };
  const alterna = m => { if (m.id === 'livre') { if (ordem.includes('livre')) { campo.value = ''; por('livre', false); atualiza(); } else campo.focus(); } else por(m.id, !ordem.includes(m.id)); };
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  $$('#mods button').forEach(b => { const m = achaMod(b.dataset.m); b.addEventListener('pointerenter', () => m.dom = true); b.addEventListener('pointerleave', () => m.dom = false); });

  /* textos da história */
  const qs = $$('.q'), JAN = [[-1, .76], [.72, 1.96], [1.94, 3.0], [2.98, 4.2], [4.18, 5.66], [5.64, 99]], botoes = $$('#trilho button'), TOTAL = 7.2;
  const sec = $('#topo');
  $('#trilho').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const j = JAN[+b.dataset.ir]; scrollTo({ top: sec.offsetTop + (j[0] + .5 + (+b.dataset.ir === 5 ? .4 : 0)) * innerHeight * (sec.offsetHeight - innerHeight) / innerHeight / TOTAL, behavior: calmo ? 'auto' : 'smooth' }); } });
  $$('a[href="#como"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: sec.offsetTop + 1.4 / TOTAL * (sec.offsetHeight - innerHeight), behavior: calmo ? 'auto' : 'smooth' }); }));
  function textos(s) {
    qs.forEach((q, i) => {
      const [a, b] = JAN[i], e = i ? pousa(faixa(s, a, a + .4)) : 1, x = b > 90 ? 0 : suave(faixa(s, b - .3, b)), o = (i ? suave(faixa(s, a, a + .3)) : 1) * (1 - x);
      q.style.opacity = o; q.style.visibility = o < .01 ? 'hidden' : 'visible'; q.style.transform = `translate3d(0,${((1 - e) * 90 - x * 80).toFixed(1)}px,0)`; q.inert = o < .5;
    });
    $('#trilho').classList.toggle('on', s > 1.95);
    botoes.forEach((b, i) => { const j = JAN[i + 2], k = faixa(s, j[0], i === 3 ? 6.7 : JAN[i + 3][0]); b.style.setProperty('--k', k.toFixed(3)); b.classList.toggle('on', k > 0 && k < 1 || i === 3 && k === 1); });
  }

  /* ----- quadro da cena 1 ----- */
  let s1 = null, vs = 0, abre3 = 0; const V = new V3(), larguraEt = [];
  function cenaA(dt, t, sAlvo, desl, fim) {
    if (s1 === null || calmo) { s1 = sAlvo; vs = 0; }
    else { const w = 8.5, n = Math.max(1, Math.ceil(dt / .017)), h = dt / n; for (let k = 0; k < n; k++) { vs += ((sAlvo - s1) * w * w - vs * 2 * w) * h; s1 += vs * h; } } const s = fim ? TOTAL : s1;
    const bob = calmo ? 0 : Math.sin(t * 1.1);
    abre3 = calmo ? 1 : lim(abre3 + dt / 2.2); const leque = 1 - Math.pow(1 - abre3, 4);
    const orb = suave(faixa(s, .3, 6.4)) * .5, az = Math.PI / 4 - .2 + orb + mouse.sx * .16 + (fim ? Math.sin(t * .12) * .22 : 0), el = .64 - mouse.sy * .07 + (fim ? .12 : 0);
    let cx, cy, ppu;
    if (fim) { cx = cel ? W * .5 : W * .74; cy = desl + (cel ? Hh * .82 : Hh * .56); ppu = cel ? W / 9.6 : Math.min(W / 13.5, Hh / 8.6); }
    else { cx = cel ? W * .5 : W * .715; cy = desl + (cel ? Hh * .75 : Hh * .6); ppu = cel ? Math.min(W / 10.8, Hh * .52 / 8.8) : Math.min(W * .54 / 11.2, Hh / 10.8); }
    mira(cx, cy, ppu, az, el, .9);
    const TETO = (cy - desl + 90) / ppu / Math.cos(el) + 1.5;  // altura em que uma peça já saiu da tela

    // camadas da peça: na abertura pairam; saem por cima; voltam uma a uma; descem ao vão
    const desce = suave(faixa(s, 5.72, 6.36)), onda = (s - 6.28) * 7;
    camadas.forEach((m, i) => {
      const sobe = Math.pow(faixa(s, .1 + (NC - 1 - i) * .09, .8 + (NC - 1 - i) * .09), 2.4), vem = pousa(faixa(s, 4.22 + i * .24, 4.78 + i * .24));
      const paira = mist(1.5, 2.05, leque) + i * (H + .02 + .28 * leque) + (calmo ? 0 : Math.sin(t * 1.1 - i * .35)) * (.05 + i * .02) + sobe * TETO, montada = Y0 + .02 + i * (H + .02) + (1 - vem) * TETO;
      m.position.y = s < 2.4 ? paira : mist(montada, .1 + i * (H + .02), desce);
      m.visible = m.position.y < TETO;
      const novo = s > 4 ? 1 - faixa(s, 4.7 + i * .24, 5.05 + i * .24) : 0;
      m.material.emissiveIntensity = .75 + novo * vem * 1.3 + Math.max(0, 1 - Math.abs(onda) * .5) * 1.5 + suave(faixa(s, 6.3, 6.6)) * (.5 + .15 * bob);
      m.userData.f.material.color.copy(cor('#a8ecff', 1.2 + novo * vem * 2));
    });
    // o bloco pronto: desce, balança sobre o vão e volta
    const vemP = pousa(faixa(s, .8, 1.38)), vaiP = Math.pow(faixa(s, 1.84, 2.36), 2.4), ba = faixa(s, 1.3, 1.9), env = Math.pow(Math.sin(ba * Math.PI), 2);
    gp.position.set(.15, 1.13 + (1 - vemP) * TETO + vaiP * TETO + env * .14, -.5);
    gp.rotation.set(Math.sin(ba * Math.PI * 4) * .1 * env, .16 * env, Math.sin(ba * Math.PI * 4 + 1.2) * .08 * env); gp.visible = gp.position.y < TETO;
    // contorno, volume e cotas
    const dz = suave(faixa(s, 2.15, 2.98)), vol = suave(faixa(s, 3.02, 3.48)), some = 1 - faixa(s, 5.9, 6.3), yb = Y0 - .06 - desce * .3;
    aro0.visible = dz > 0 && some > 0; aro0.position.y = yb; aro0.geometry.setDrawRange(0, Math.floor(nIdx * dz / 3) * 3);
    aro1.visible = vol > 0 && some > 0; aro1.position.y = yb + vol * (ALTP + .06) * (1 - desce * .9);
    pes.forEach(p => { p.visible = aro1.visible; p.scale.y = Math.max(.001, aro1.position.y - yb); p.position.y = (aro1.position.y + yb) / 2; }); linha.opacity = some * (.75 + .25 * bob * bob);
    cotas.forEach((c, i) => { const k = suave(faixa(s, 3.26 + i * .1, 3.62 + i * .1)) * (1 - suave(faixa(s, 4.16, 4.4))); c.visible = k > .002; c.scale.setScalar(Math.max(.001, k)); });
    const pos = [[cotas[0].position, -1, 0], [cotas[1].position, -.62, 18], [cotas[2].position, .08, 16]];
    const ult = camadas[Math.round(lim((s - 4.6) / .24, 0, 4))];
    etqC.forEach((e, i) => {
      let o, p;
      if (i < 3) { o = faixa(s, 3.42 + i * .1, 3.58 + i * .1) * (1 - faixa(s, 4.12, 4.28)); p = pos[i]; } else { o = faixa(s, 4.62, 4.78) * (1 - faixa(s, 5.6, 5.74)); p = [new V3(1.7, ult.position.y + .2, -1.4), .06, -20]; }
      if (fim) o = 0; e.style.opacity = o; if (o <= 0) return;
      const [x, y] = naTela(p[0]), l = larguraEt[i] ||= e.offsetWidth; e.style.transform = `translate3d(${lim(x + (i === 0 ? -l - 16 : p[1] * l + (i > 1 ? 14 : 0)), 8, W - l - 8).toFixed(1)}px,${(y - desl + p[2]).toFixed(1)}px,0)`;
    });
    // blocos em volta: respiram, reagem ao mouse e recebem a onda de luz quando a peça encaixa
    const alvoB = mouse.vale && cenaAtual === 'A' && mouse.x > W * .42 && !mouse.ui ? toca(blocos.map(b => b.m)) : null;
    blocos.forEach(b => {
      const hv = alvoB === b.m, passa = Math.exp(-Math.pow((onda - b.dist) * .9, 2)), aceso = suave(faixa(onda, b.dist, b.dist + 1.4)), diag = suave(faixa(s, 2.1, 2.5)) * (1 - suave(faixa(s, 2.9, 3.2))) * (.5 + .5 * Math.sin(s * 14 - b.dist * 3));
      const y = (calmo ? 0 : Math.sin(t * .9 + b.fase) * .045) + (hv ? .3 : 0) + passa * .34 + diag * .16;
      b.v += ((y - b.y) * 90 - b.v * 13) * dt; b.y += b.v * dt; b.g.position.y = lim(b.y, -.35, .9);
      b.brilho = mist(b.brilho, .28 + (hv ? 2.1 : 0) + passa * 3 + aceso * 1.9 + diag * 1.3, 1 - Math.exp(-dt * 9)); b.luz.color.copy(cor('#4cc8ff', b.brilho));
      b.m.material.emissive.set('#0a4fb8'); b.m.material.emissiveIntensity = aceso * .22 + (hv ? .28 : 0) + passa * .4;
    });
    const gl = 1 - desce * .6 + .15 * bob; vaoMat.uniforms.k.value = gl; vaoMat.uniforms.t.value = calmo ? 0 : t; luzVao.intensity = 4 * gl + Math.max(0, 1 - Math.abs(onda)) * 30;
    chao.material.uniforms.k.value = .8 + desce * .5 + .08 * bob; fundoMat.uniforms.f.value = .85 + desce * .4; fundoMat.uniforms.j.value = fim ? 1 : desce;
    fA.material.color.copy(cor('#2BB3E6', 1.1 + desce * 1.2)); fB.material.color.copy(cor('#2BB3E6', .7 + desce)); base.position.y = bob * .05;
    passo.scene = A;
  }

  /* ----- quadro da cena 2 ----- */
  let escB = 60, altB = 0;
  function cenaB(dt, t) {
    const r = arena.getBoundingClientRect(); altB = mist(altB, ordem.length, 1 - Math.exp(-dt * 4));
    escB = Math.min(r.width / 9.4, r.height / (8 + Math.max(0, altB - 3) * .45));
    mira(r.left + r.width / 2, r.top + r.height * (cel ? .47 : .56), escB, Math.PI / 4 + mouse.sx * .12, .66 - mouse.sy * .05, altB * .26);
    const h = mouse.vale && !leva && mouse.x > r.left && mouse.x < r.right && mouse.y > r.top && mouse.y < r.bottom ? toca(corpos) : null, sobreM = h && h.userData.m;
    if (sobreM !== sobre) { sobre = sobreM; arena.classList.toggle('pega', !!sobre); $$('#mods button').forEach(b => b.classList.toggle('hv', !!sobre && b.dataset.m === sobre.id)); }
    let k = 0;
    mods.forEach(m => {
      const n = ordem.indexOf(m.id), al = m.al ||= new V3(), hv = leva === m || sobre === m || m.dom; let es;
      if (leva === m) { n2.set(mouse.x / W * 2 - 1, 1 - mouse.y / Hh * 2); raio.setFromCamera(n2, cam); raio.ray.intersectPlane(planoM, pt); al.copy(pt); es = .85; }
      else if (n >= 0) { al.set(0, .02 + n * (HM + .11), 0); const d = Math.hypot(m.p.x, m.p.z); al.y += Math.min(d * .9, 2.4); es = 1; if (d < .12 && !m.chegou && Math.abs(m.p.y - al.y) < .3) { m.chegou = true; tPulso = 0; } }
      else { al.copy(m.casa); const d = Math.hypot(m.p.x - al.x, m.p.z - al.z); al.y += Math.min(d * .9, 2.4) + (hv ? .32 : 0) + (calmo ? 0 : Math.sin(t * 1.2 + m.i * 1.3) * .05); es = .64; }
      const f = leva === m ? 240 : 46, c = leva === m ? 27 : 11.5, np = Math.max(1, Math.ceil(dt / .017)), h = dt / np;
      for (let q = 0; q < np; q++) { m.v.x += ((al.x - m.p.x) * f - m.v.x * c) * h; m.v.y += ((al.y - m.p.y) * f - m.v.y * c) * h; m.v.z += ((al.z - m.p.z) * f - m.v.z * c) * h; m.p.addScaledVector(m.v, h); } m.s = mist(m.s, es, 1 - Math.exp(-dt * 7));
      m.g.position.copy(m.p); m.g.scale.setScalar(m.s); m.g.rotation.set(lim(m.v.z * .035, -.3, .3), 0, lim(-m.v.x * .035, -.3, .3));
      m.hv = mist(m.hv, hv ? 1 : 0, 1 - Math.exp(-dt * 10)); m.f.color.copy(cor('#a8ecff', .8 + m.hv * 1.8 + (n >= 0 ? .5 : 0)));
      m.mat.emissiveIntensity = .7 + m.hv * 1.1 + (n >= 0 ? .5 : 0); m.g.children[0].renderOrder = 10 + Math.round(m.p.y * 4);
      m.ic.material.opacity = n >= 0 && n < ordem.length - 1 ? .0 : 1;
      m.eo = mist(m.eo, m.chegou && n >= 0 && leva !== m ? 1 : 0, 1 - Math.exp(-dt * 8)); m.e.style.opacity = m.eo;
      if (m.eo > .01) { const l = n % 2 ? -1 : 1, [x, y] = naTela(new V3(1.05 * l, m.p.y + HM / 2, -1.05 * l)), lg = m.lg ||= m.e.offsetWidth; m.e.style.transform = `translate3d(${lim(x - r.left + (l > 0 ? 12 : -lg - 12) + (1 - m.eo) * -24 * l, 2 - r.left * .5, r.width - lg - 2).toFixed(1)}px,${(y - r.top - 18).toFixed(1)}px,0)`; }
      k += n >= 0;
    });
    tPulso += dt; const p = lim(tPulso / .9); pulso.scale.set(1 + p * .75, 1, 1 + p * .75); pulso.material.opacity = 1 - p; pulso.visible = p < 1;
    const o = calmo ? .5 : .5 + .5 * Math.sin(t * 2); anel1.color.copy(cor('#4cc8ff', k ? 1.6 : .9 + o * 1.8)); anel2.color.copy(cor('#2BB3E6', .8 + k * .22 + (1 - p) * 2));
    ch2.material.uniforms.k.value = .8 + k * .12 + (1 - p) * .5; fundoMat.uniforms.f.value = .8 + Math.min(k, 5) * .08; fundoMat.uniforms.j.value = mist(fundoMat.uniforms.j.value, Math.min(k, 6) / 6, 1 - Math.exp(-dt * 2)); passo.scene = B;
  }

  /* ----- laço ----- */
  const palco = $('#palco'), sMonte = $('#monte'), sFim = $('#contato'), sDes = $('#desenho');
  let dl = .016, ultY = 0, quieto = 0, cenaAtual = '', ant = 0, lento = 0, tempo = 0;
  const vis = r => Math.min(r.bottom, Hh) - Math.max(r.top, 0);
  function quadro(dt) {
    tempo += dt; const t = tempo; relogio.value = calmo ? 0 : t; fundoMat.uniforms.t.value = calmo ? 4 : t; fundoMat.uniforms.m.value.set(mouse.sx, -mouse.sy);
    mouse.sx = mist(mouse.sx, mouse.nx, 1 - Math.exp(-dt * 4)); mouse.sy = mist(mouse.sy, mouse.ny, 1 - Math.exp(-dt * 4));
    const ra = palco.getBoundingClientRect(), rb = sMonte.getBoundingClientRect(), rc = sFim.getBoundingClientRect(), rd = sDes.getBoundingClientRect(), rr = sec.getBoundingClientRect();
    if (rd.top < Hh && rd.bottom > 0) comparar(dt, faixa(-rd.top / Hh, -.75, -.1));
    const va = vis(ra), vb = vis(rb), vc = Math.max(vis(rc), rc.bottom < Hh ? Hh : 0), m = Math.max(va, vb, vc);
    if (m <= 0) { cenaAtual = ''; return false; }
    const s = lim(-rr.top / (rr.height - Hh)) * TOTAL;
    if (m === va) { cenaAtual = 'A'; cenaA(dt, t, s, ra.top, false); textos(s1); }
    else if (m === vb) { cenaAtual = 'B'; cenaB(dt, t); }
    else { cenaAtual = 'A'; cenaA(dt, t, TOTAL, Math.max(rc.top, -Hh * .15), true); }
    compo.render(); return true;
  }
  function laco(a) {
    requestAnimationFrame(laco);
    const d = (a - ant) / 1000; ant = a; if (d <= 0) return;
    dl = mist(dl, Math.min(d, .05), .25); const fez = quadro(d > .1 ? .017 : dl);
    if (fez && d < .5) { lento = mist(lento, d, .04); if (scrollY !== ultY) { ultY = scrollY; quieto = 0; } else quieto += d; if (lento > .024 && tempo > 4 && quieto > .35) { lento = .012; quieto = -3; if (quali > .55) { quali *= .8; mede(); } else if (bloom.enabled) bloom.enabled = false; } }
  }
  // aquece as duas cenas antes de mostrar, para nada engasgar na primeira vez que aparece
  const aquece = async c => { const v = []; c.traverse(o => { v.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; }); passo.scene = c; R.setRenderTarget(compo.readBuffer); await R.compileAsync(c, cam); R.setRenderTarget(null); await vez(); compo.render(); v.forEach(([o, a, b]) => { o.visible = a; o.frustumCulled = b; }); };
  const brilho = async () => { // os filtros de brilho também são preparados antes de aparecer
    const c = new T.Scene(), g = new T.PlaneGeometry(1, 1);
    [bloom.materialHighPassFilter, bloom.compositeMaterial, bloom.blendMaterial, ...bloom.separableBlurMaterials].forEach(m => m && c.add(new T.Mesh(g, m)));
    R.setRenderTarget(compo.readBuffer); await R.compileAsync(c, cam); R.setRenderTarget(null); g.dispose();
  };
  await document.fonts.ready; await vez(); mira(W / 2, Hh / 2, 60, 1, .6, 0); textos(0);
  await brilho(); await vez(); await aquece(A); $('#gl').classList.add('pr'); Voluen.mostra();
  requestAnimationFrame(a => { ant = a; requestAnimationFrame(laco); });
  // a segunda cena fica mais abaixo: é preparada com a primeira já em movimento
  setTimeout(() => { R.setRenderTarget(compo.readBuffer); R.compileAsync(B, cam); R.setRenderTarget(null); }, 1200);
}
