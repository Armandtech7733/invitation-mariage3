const S = SITE, $ = s => document.querySelector(s);
const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const q = encodeURIComponent(S.lieuRecherche);
document.title = `${S.prenom1} & ${S.prenom2} · Invitation de mariage`;
$('#cardNames').textContent = `${S.prenom1} & ${S.prenom2}`;
$('#cardDate').textContent = S.dateTexte.replace(/^\w+ /, '');
$('#sealTxt').textContent = S.initiales;

$('#site').innerHTML = `
<section class="hero" id="accueil"><div class="bg"></div>
  <span class="sm rv">Nous nous marions</span>
  <h1 class="names rv">${S.prenom1}<i>&amp;</i>${S.prenom2}</h1>
  <p class="hdate rv">${S.dateTexte}</p>
  <p class="welcome rv">${S.accueil}</p>
  <div class="cd4 rv" id="cd" aria-live="off"></div>
</section>
<section class="story"><div class="wrap"><span class="sm rv">Depuis le premier jour</span>
  <h2 class="tw">${S.histoireTitre}</h2>
  <div class="tl" id="tl">${S.histoire.map(e => `<div class="ev rv"><span class="sm">${e.date}</span><p>${e.texte}</p></div>`).join('')}</div></div></section>
<section class="gal"><span class="sm rv">Un aperçu</span><h2 class="tw">${S.galerieTitre}</h2>
  ${S.photos.map(p => `<figure class="fig rv"><img src="photos/${p}" alt="Photo des mariés" loading="lazy" decoding="async"></figure>`).join('')}</section>
<section class="prog"><div class="wrap"><span class="sm rv">Le jour J</span><h2 class="tw">${S.programmeTitre}</h2>
  ${S.programme.map(p => `<div class="row rv"><b>${p.h}</b><div><h3>${p.t}</h3><p>${p.d}</p></div></div>`).join('')}</div></section>
<section class="place"><div class="wrap"><span class="sm rv">Où nous retrouver</span><h2 class="tw">${S.lieuTitre}</h2>
  <address class="rv"><b>${S.lieuNom}</b>${S.lieuAdresse}</address>
  <iframe class="map rv" title="Carte" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${q}&output=embed"></iframe>
  <a class="btn rv" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${q}">Ouvrir l'itinéraire</a></div></section>
<section class="dress"><div class="wrap"><span class="sm rv">Dress code</span><h2 class="tw">${S.tenueTitre}</h2>
  <p class="rv">${S.tenueTexte}</p>
  <div class="sw rv">${S.couleurs.map(c => `<div><i style="background:${c.hex}"></i>${c.nom}</div>`).join('')}</div></div></section>
<section class="rsvp"><div class="wrap"><span class="sm rv">Votre réponse</span><h2 class="tw">${S.rsvpTitre}</h2>
  <p class="rv">${S.rsvpTexte} <b>${S.rsvpDate}</b></p>
  <a class="btn rv" target="_blank" rel="noopener" href="https://wa.me/${S.whatsapp}?text=${encodeURIComponent(S.whatsappMessage)}">Répondre</a></div></section>
<footer><p class="sm rv">${S.merci}</p><p class="script rv">${S.prenom1} &amp; ${S.prenom2}</p><p class="hdate rv">${S.initiales} · ${S.hashtag}</p></footer>`;

// titres mot par mot
document.querySelectorAll('.tw').forEach(t => {
  t.innerHTML = t.textContent.split(' ').map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');
});

// compte à rebours
const target = new Date(S.dateISO).getTime();
function tick() {
  let d = Math.max(0, target - Date.now()), s = Math.floor(d / 1000);
  const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
  $('#cd').innerHTML = ['jours', 'heures', 'minutes', 'secondes'].map((l, i) => `<div><b>${String(v[i]).padStart(2, '0')}</b><span>${l}</span></div>`).join('');
}
tick(); setInterval(tick, 1000);

// apparitions au défilement
function startReveal() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
  document.querySelectorAll('.rv,.tw').forEach((el, i) => {
    if (el.closest('.hero')) el.style.transitionDelay = (i * .25) + 's';
    io.observe(el);
  });
}

// frise + profondeur
const tl = $('#tl'), figs = [...document.querySelectorAll('.fig')], bg = $('.hero .bg');
function onScroll() {
  const h = innerHeight, r = tl.getBoundingClientRect();
  tl.style.setProperty('--p', Math.min(1, Math.max(0, (h * .75 - r.top) / r.height)));
  if (rm) return;
  figs.forEach(f => { const b = f.getBoundingClientRect(); if (b.bottom < 0 || b.top > h) return;
    f.firstElementChild.style.transform = `translateY(${(b.top + b.height / 2 - h / 2) / h * -50}px) scale(1.18)`; });
  bg.style.transform = `translateY(${Math.min(scrollY, h) * .18}px)`;
}
let tk = false;
addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { onScroll(); tk = false; }); } }, { passive: true });
addEventListener('resize', onScroll);

// ouverture de l'enveloppe
let opened = false;
function open() {
  if (opened) return; opened = true;
  $('#env').classList.add('open'); $('#intro').classList.add('go');
  setTimeout(() => { $('#intro').classList.add('done'); $('#site').classList.add('show'); }, rm ? 200 : 3700);
  setTimeout(() => { $('#intro').remove(); document.body.classList.remove('locked'); startReveal(); onScroll(); }, rm ? 600 : 5200);
}
$('#openBtn').addEventListener('click', open);
$('#seal').addEventListener('click', open);

// visionneuse : toucher une photo pour l'agrandir
const lb = document.createElement('div');
lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
lb.innerHTML = '<button class="x" aria-label="Fermer">&times;</button><button class="p" aria-label="Photo précédente">&#8249;</button><img alt=""><button class="n" aria-label="Photo suivante">&#8250;</button>';
document.body.appendChild(lb);
const lbi = lb.querySelector('img'); let cur = 0, sx = 0;
const show = i => { cur = (i + figs.length) % figs.length; lbi.src = figs[cur].querySelector('img').src; };
const openLb = i => { show(i); lb.classList.add('on'); requestAnimationFrame(() => lb.classList.add('vis')); document.body.classList.add('lbopen'); lb.querySelector('.x').focus(); };
const closeLb = () => { lb.classList.remove('vis'); setTimeout(() => { lb.classList.remove('on'); document.body.classList.remove('lbopen'); }, rm ? 0 : 500); };
figs.forEach((f, i) => { f.tabIndex = 0; f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Agrandir la photo ' + (i + 1));
  f.addEventListener('click', () => openLb(i));
  f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(i); } }); });
lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('x')) closeLb(); });
lb.querySelector('.p').addEventListener('click', () => show(cur - 1));
lb.querySelector('.n').addEventListener('click', () => show(cur + 1));
lb.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(cur + (d < 0 ? 1 : -1)); });
addEventListener('keydown', e => { if (!lb.classList.contains('vis')) return;
  if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
