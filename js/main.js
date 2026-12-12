(function () {
  var d = document, WA = '5579999126312';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: a agulha do André ----------
     A peça nova desce por cima da anterior atrás de uma linha vermelha (a agulha passando),
     de cima a baixo, em ~1,1 s. Ciclo de 5 s. Só transform, opacity e clip-path. */
  var hero = d.getElementById('inicio');
  var OBRAS_H = [{"n": "leaojesus", "alt": "Leão e Jesus em preto e cinza nas costas inteiras", "ref": ["Leão e Jesus", "Preto e cinza"], "pele": ["Costas inteiras", "Fechamento"]}, {"n": "zeus", "alt": "Zeus em realismo preto e cinza no braço", "ref": ["Zeus", "Realismo"], "pele": ["Braço", "Preto e cinza"]}, {"n": "lettering", "alt": "Costas fechadas com lettering e rosto religioso", "ref": ["Lettering e religioso", "Chicano"], "pele": ["Costas inteiras", "Fechamento"]}, {"n": "floral", "alt": "Braço inteiro com flores e borboleta em fine line", "ref": ["Floral com borboleta", "Fine line"], "pele": ["Braço inteiro", "Delicado e forte"]}, {"n": "leao", "alt": "Leão em realismo preto e cinza nas costas", "ref": ["Leão", "Realismo"], "pele": ["Costas inteiras", "Preto e cinza"]}, {"n": "religioso", "alt": "Fechamento de braço com Jesus e lettering", "ref": ["Jesus e lettering", "Religioso"], "pele": ["Braço inteiro", "Fechamento"]}, {"n": "leoa", "alt": "Leoa e filhotes com girassóis no braço", "ref": ["Leoa e filhotes", "Realismo"], "pele": ["Braço", "Família"]}, {"n": "olho", "alt": "Fechamento de braço com olho, relógio e lettering", "ref": ["Olho e relógio", "Preto e cinza"], "pele": ["Braço inteiro", "Fechamento"]}];
  var CICLO = 5000, PASSA = 1100, EZ = 'cubic-bezier(.55,.06,.3,1)';
  var topoEl = d.querySelector('.topo');
  function navh() { if (topoEl) d.documentElement.style.setProperty('--navh', topoEl.offsetHeight + 'px'); }
  navh(); addEventListener('resize', navh);
  var A = d.getElementById('qA'), B = d.getElementById('qB'), jan = d.getElementById('qJanela');
  var ag = jan.querySelector('.as-agulha'), fR = d.getElementById('fichaRef'), fP = d.getElementById('fichaPele');
  var SIZES = '(max-width:900px) 86vw, 34vh';
  function src(el, n) { el.sizes = SIZES; el.srcset = 'img/h9m/' + n + '.webp 600w, img/h9/' + n + '.webp 900w'; el.src = 'img/h9/' + n + '.webp'; }
  var pre = [];
  OBRAS_H.forEach(function (o, i) { if (i) { var im = new Image(); src(im, o.n); pre.push(im); } });
  function ficha(el, v) {
    el.classList.add('troca');
    setTimeout(function () { el.querySelector('.f-t').textContent = v[0]; el.querySelector('.f-s').textContent = v[1]; el.classList.remove('troca'); }, 300);
  }
  function passa(img, atraso) {
    var h = jan.offsetHeight;
    img.animate([{ clipPath: 'inset(0 0 100% 0)', opacity: 1 }, { clipPath: 'inset(0 0 0% 0)', opacity: 1 }], { duration: PASSA, delay: atraso, easing: EZ, fill: 'both' });
    ag.animate([{ transform: 'translateY(0)', opacity: 0 }, { opacity: 1, offset: .06 }, { opacity: 1, offset: .9 }, { transform: 'translateY(' + h + 'px)', opacity: 0 }], { duration: PASSA, delay: atraso, easing: EZ, fill: 'both' });
  }
  var frente = A;
  function trocar(i) {
    var o = OBRAS_H[i], nova = frente === A ? B : A, velha = frente;
    src(nova, o.n); nova.alt = o.alt; nova.removeAttribute('aria-hidden'); velha.setAttribute('aria-hidden', 'true'); velha.alt = '';
    nova.style.zIndex = 2; velha.style.zIndex = 1;
    nova.getAnimations().forEach(function (a) { a.cancel(); });
    passa(nova, 0);
    velha.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(.55)' }], { duration: PASSA, easing: EZ, fill: 'forwards' });
    ficha(fR, o.ref); ficha(fP, o.pele);
    frente = nova;
    setTimeout(function () { velha.getAnimations().forEach(function (a) { a.cancel(); }); velha.style.opacity = 0; }, PASSA + 60);
  }
  if (!reduz) {
    var atual = 0, vis = true;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(jan);
    passa(A, 250);
    setInterval(function () { if (!vis || d.hidden) return; atual = (atual + 1) % OBRAS_H.length; trocar(atual); }, CICLO);
  }
  requestAnimationFrame(function () { setTimeout(function () { hero.classList.add('pronto'); }, 30); });

  /* ---------- topo e gaveta ---------- */
  var topo = d.getElementById('topo'), gav = d.getElementById('gaveta'), burger = d.getElementById('burger');
  function rolar() { topo.classList.toggle('solido', scrollY > 30); }
  addEventListener('scroll', rolar, { passive: true }); rolar();
  function gaveta(a) { gav.hidden = !a; burger.setAttribute('aria-expanded', a); burger.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu'); d.body.style.overflow = a ? 'hidden' : ''; }
  burger.addEventListener('click', function () { gaveta(gav.hidden); });
  gav.addEventListener('click', function (e) { if (e.target.closest('a')) gaveta(false); });

  /* ---------- entrada ao rolar ---------- */
  var io = new IntersectionObserver(function (es) {
    var meio = innerWidth / 2; es.forEach(function (e) { if (!e.isIntersecting) return; var r = e.boundingClientRect, dist = Math.abs(r.left + r.width / 2 - meio) / meio; e.target.style.transitionDelay = Math.round(Math.min(1, dist) * 240) + 'ms'; e.target.classList.add('vis'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -6% 0px' });
  function observar() { d.querySelectorAll('.rev:not(.vis),.item:not(.vis)').forEach(function (el) { io.observe(el); }); }

  /* ---------- portfólio ---------- */
  var grade = d.getElementById('grade'), mais = d.getElementById('mais'), filtro = 'todos';
  var passoN = matchMedia('(max-width:640px)').matches ? 12 : 24, limite = passoN;
  OBRAS.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'item'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar: ' + p.t);
    f.innerHTML = '<div class="fr"><img src="img/p/' + p.c + '.webp" alt="' + p.t + ', tatuagem de André Stifler Tattoo" width="720" height="900"></div>';
    grade.appendChild(f);
  });
  var itens = [].slice.call(grade.children);
  function visiveis() { return itens.filter(function (el) { return filtro === 'todos' || OBRAS[el.dataset.i].f === filtro; }); }
  function aplicar() {
    var v = visiveis();
    itens.forEach(function (el) { el.classList.add('sai'); });
    v.forEach(function (el, k) { if (k < limite) el.classList.remove('sai'); });
    mais.hidden = v.length <= limite;
    observar();
  }
  aplicar(); observar();
  mais.addEventListener('click', function () { limite += passoN; aplicar(); });

  /* lightbox */
  var lb = d.getElementById('lb'), lbImg = d.getElementById('lbImg'), lbCap = d.getElementById('lbCap'), at = 0, lista = [];
  function abrirLb(i) { lista = visiveis().map(function (el) { return +el.dataset.i; }); at = Math.max(0, lista.indexOf(i)); mostrar(); lb.hidden = false; d.body.style.overflow = 'hidden'; }
  function mostrar() { var p = OBRAS[lista[at]]; lbImg.src = 'img/g/' + p.c + '.webp'; lbImg.alt = p.t + ', tatuagem de André Stifler Tattoo'; lbCap.textContent = p.t; }
  function passo(n) { at = (at + n + lista.length) % lista.length; mostrar(); }
  function fechar() { lb.hidden = true; d.body.style.overflow = ''; }
  grade.addEventListener('click', function (e) { var f = e.target.closest('.item'); if (f) abrirLb(+f.dataset.i); });
  grade.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var f = e.target.closest('.item'); if (f) { e.preventDefault(); abrirLb(+f.dataset.i); } } });
  d.getElementById('lbX').onclick = fechar;
  d.getElementById('lbP').onclick = function () { passo(-1); };
  d.getElementById('lbS').onclick = function () { passo(1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
  addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') fechar(); if (e.key === 'ArrowLeft') passo(-1); if (e.key === 'ArrowRight') passo(1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 45) passo(dx < 0 ? 1 : -1); tx = null; });

  /* "Quero uma assim": preenche a ideia e leva ao formulário */
  var form = d.getElementById('form'), erro = d.getElementById('erro'), ideia = d.getElementById('ideia');
  d.getElementById('lbQuero').addEventListener('click', function () {
    var p = OBRAS[lista[at]];
    ideia.value = 'Quero uma tatuagem parecida com "' + p.t + '", que vi no seu portfólio. ';
    var mapa = {"fech": "Fechamentos", "real": "Realismo", "fine": "Fine line"};
    var r = form.querySelector('input[name=estilo][value="' + mapa[p.f] + '"]'); if (r) r.checked = true;
    fechar();
    form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
  });

  d.querySelectorAll('[data-quero]').forEach(function (b) {
    b.addEventListener('click', function () {
      ideia.value = b.getAttribute('data-quero') + ' ';
      var v = b.getAttribute('data-estilo'); if (v) { var r = form.querySelector('input[name=estilo][value="' + v + '"]'); if (r) r.checked = true; }
      form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
    });
  });

  /* ---------- pedido pelo WhatsApp ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), nome = (f.get('nome') || '').trim();
    if (!nome) { erro.hidden = false; form.nome.focus(); return; }
    erro.hidden = true;
    var l = ['Olá, André! Sou *' + nome + '* e quero um orçamento.', '',
      '*Estilo:* ' + f.get('estilo'),
      '*Cobertura:* ' + f.get('cob'),
      '*Local:* ' + ((f.get('local') || '').trim() || 'a definir'),
      '*Tamanho:* ' + f.get('tamanho'),
      '*Disponibilidade:* ' + f.get('quando')];
    var txt = (f.get('ideia') || '').trim();
    if (txt) l.push('', '*Ideia:* ' + txt);
    l.push('', '(pedido enviado pelo site)');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
  });
})();
