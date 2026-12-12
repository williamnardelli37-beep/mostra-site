(() => {
const $ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hover = matchMedia('(hover: hover)').matches, small = innerWidth < 820;

/* ---------- Títulos palavra por palavra + contadores ---------- */
function split(el){let n=0;(function walk(nd){[...nd.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(t=>{if(!t.trim()){f.append(t);return}const s=document.createElement('span');s.className='wd';s.innerHTML='<i style="transition-delay:'+(n++*70)+'ms">'+t+'</i>';f.append(s)});c.replaceWith(f)}else if(c.nodeType===1)walk(c)})})(el)}
const heads = $('.hero h1, .sec-h h2, .title, footer .big');
heads.forEach(split);
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in');
  if (e.target.dataset.n) { const to = +e.target.dataset.n, t0 = performance.now();
    (function step(t){const k=Math.min((t-t0)/1400,1);e.target.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step)})(t0); }
}), { threshold: .3 });
heads.forEach(h => io.observe(h)); $('[data-n]').forEach(n => io.observe(n));

/* ---------- Botões magnéticos ---------- */
if (hover) $('.btn').forEach(b => { b.addEventListener('mousemove', e => { const r=b.getBoundingClientRect(); b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.25)+'px,'+((e.clientY-r.top-r.height/2)*.35)+'px) scale(1.05)'; }); b.addEventListener('mouseleave', () => b.style.transform=''); });

/* ---------- Serviços: troca de imagem/legenda ---------- */
const lis = $('.svc-list li'), imgs = $('.pic img'), cap = $('#cap')[0];
const pick = i => {
  lis.forEach((l, k) => l.classList.toggle('on', k === i));
  imgs.forEach((m, k) => m.classList.toggle('on', k === i));
  cap.textContent = lis[i].dataset.c;
};
lis.forEach((l, i) => ['click', 'mouseenter', 'focus'].forEach(ev => l.addEventListener(ev, () => pick(i))));
lis.forEach(l => l.tabIndex = 0);

/* ---------- Filtro de serviços ---------- */
$('#f')[0].addEventListener('change', e => {
  const v = e.target.value;
  $('.item').forEach(it => it.classList.toggle('hide', v !== 'todos' && !it.classList.contains(v)));
});

/* ---------- Tilt 3D com o mouse ---------- */
if (hover) $('.tilt').forEach(el => {
  el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    el.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.03)`;
  });
  el.addEventListener('mouseleave', () => el.style.transform = '');
});

/* ---------- Motor de rolagem 3D ---------- */
const items = $('[data-3d]'), hs = $('.hs')[0], track = $('.hs-track')[0], cards = $('.hs-card');
const stack = $('.stack .item'), mq = $('.marq-t')[0]; stack.forEach((c, i) => c.style.setProperty('--i', i));
let sp = 0;
function onScroll() {
  const vh = innerHeight, max = root.scrollHeight - vh;
  sp = max > 0 ? scrollY / max : 0;
  root.style.setProperty('--sp', sp.toFixed(4));
  root.style.setProperty('--sy', Math.min(scrollY / vh, 1).toFixed(4));
  items.forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.bottom < -vh * .5 || r.top > vh * 1.5) return;
    const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh * .9)));
    el.style.setProperty('--p', p.toFixed(3));
  });
  stack.forEach((c, i) => { const n = stack[i + 1]; if (!n || n.classList.contains('hide')) return c.style.setProperty('--s', 0);
    const top = parseFloat(getComputedStyle(n).top) || 0;
    c.style.setProperty('--s', Math.max(0, Math.min(1, 1 - (n.getBoundingClientRect().top - top) / (vh * .6))).toFixed(3)); });
  if (mq) mq.style.transform = 'translateX(' + (-(scrollY * .7) % (mq.scrollWidth / 2)) + 'px)';
  if (hs) { // galeria horizontal presa na tela
    const r = hs.getBoundingClientRect(), hp = Math.max(0, Math.min(1, -r.top / (hs.offsetHeight - vh)));
    track.style.setProperty('--hp', hp.toFixed(4));
    const tx = hp * (track.offsetWidth - innerWidth + innerWidth * .08); // posição sem depender do transform (evita tremida)
    cards.forEach(c => {
      const x = c.offsetLeft + c.offsetWidth / 2 - tx;
      c.style.setProperty('--c', Math.max(-1.5, Math.min(1.5, (x - innerWidth / 2) / innerWidth)).toFixed(3));
    });

  }
}
addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
addEventListener('resize', onScroll);
onScroll();

/* ---------- Cena 3D de fundo (Three.js): cidade em wireframe ---------- */
const cv = $('#bg')[0];
if (!window.THREE || reduce) return;
let R;
try { R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); } catch (e) { return; }
R.setPixelRatio(small ? 1 : Math.min(devicePixelRatio, 1.5));
const S = new THREE.Scene(); S.fog = new THREE.Fog(0x0b0b0c, 8, 70);
const C = new THREE.PerspectiveCamera(65, 1, .1, 120);
const lineM = new THREE.LineBasicMaterial({ color: 0xffcc00, transparent: true, opacity: .5 });
const fillM = new THREE.MeshBasicMaterial({ color: 0x121214 });
const city = new THREE.Group(); S.add(city);
for (let i = 0; i < (small ? 70 : 150); i++) {
  const w = 1 + Math.random() * 2.2, h = 1.5 + Math.random() * 11, d = 1 + Math.random() * 2.2;
  const g = new THREE.BoxGeometry(w, h, d), m = new THREE.Mesh(g, fillM);
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), lineM));
  const side = Math.random() < .5 ? -1 : 1;
  m.position.set(side * (4 + Math.random() * 14), h / 2 - 3, 8 - Math.random() * 150);
  city.add(m);
}
const grid = new THREE.GridHelper(300, 120, 0xffcc00, 0xffcc00);
grid.position.set(0, -3, -60); grid.material.transparent = true; grid.material.opacity = .12; S.add(grid);
// estrutura "em construção": andares que sobem com a rolagem
const floors = [];
for (let i = 0; i < 9; i++) {
  const g = new THREE.BoxGeometry(3.2, .5, 3.2), m = new THREE.Mesh(g, fillM);
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: 0xffcc00 })));
  m.position.set(0, -3 + i * 1.3, -20 - i * .0); S.add(m); floors.push(m);
}
const size = () => { R.setSize(innerWidth, innerHeight, false); C.aspect = innerWidth / innerHeight; C.updateProjectionMatrix(); };
addEventListener('resize', size); size();
let mx = 0, my = 0, cur = 0;
addEventListener('mousemove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
(function loop(t) {
  cur += (sp - cur) * .06;
  C.position.set(Math.sin(cur * 6) * 2.5 + mx * 2, 1.5 - my * 1.5 + Math.sin(cur * 9) * .8, 8 - cur * 135);
  C.rotation.set(-.08 + my * .05, -mx * .15 - Math.sin(cur * 6) * .12, Math.sin(cur * 5) * .06);
  floors.forEach((f, i) => {
    f.position.z = C.position.z - 22;
    f.position.y = -3 + i * 1.3 * Math.min(1, .2 + (cur * 6 % 1) * 1.3);
    f.rotation.y = t * .0003 + i * .25 + cur * 8;
  });
  R.render(S, C); requestAnimationFrame(loop);
})(0);
})();
