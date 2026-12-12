(function () {
  var d = document, WA = '5579999126312';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: o mural do André ----------
     Os fechamentos correm em colunas espelhadas (as de fora sobem, as de dentro descem, no mesmo ritmo dos dois lados).
     A cada 2,8 s um par simétrico de peças acende em cor. No celular viram duas faixas horizontais em sentidos opostos.
     Só transform, opacity e filter; para quando o hero sai da tela. */
  var hero = d.getElementById('inicio');
  var MURAL = ["008", "023", "011", "002", "022", "026", "019", "027", "028", "007", "025", "031", "020", "006", "033", "035", "073", "036", "012", "049", "057", "056", "034", "046"];
  var topoEl = d.querySelector('.topo');
  function navh() { if (topoEl) d.documentElement.style.setProperty('--navh', topoEl.offsetHeight + 'px'); }
  navh(); addEventListener('resize', navh);
  var parede = d.getElementById('muParede'), L1 = d.getElementById('muL1'), L2 = d.getElementById('muL2');
  var mqRet = matchMedia('(max-width:1100px) and (orientation:portrait),(max-width:600px)');
  function peca(n, sz) {
    return '<figure class="mu-t"><img src="img/m/' + n + '.webp" srcset="img/ms/' + n + '.webp 240w, img/m/' + n + '.webp 400w" sizes="' + sz + '" alt="" width="400" height="500" decoding="async" draggable="false"></figure>';
  }
  function rolo(lista, cls, dur, sz) {
    var h = lista.map(function (n) { return peca(n, sz); }).join('');
    return '<div class="mu-rolo ' + cls + '" style="--dur:' + dur + 's">' + h + h + '</div>';
  }
  var modo = null, pares = [], acesas = [], ultimo = -1;
  function montar() {
    var m = mqRet.matches ? 'ret' : 'col';
    if (m === modo) return; modo = m;
    parede.innerHTML = L1.innerHTML = L2.innerHTML = '';
    if (m === 'col') {
      var sz = '(max-width:1400px) 220px, 300px', q = [MURAL.slice(0, 6), MURAL.slice(6, 12), MURAL.slice(12, 18), MURAL.slice(18, 24)];
      parede.innerHTML =
        '<div class="mu-trilho">' + rolo(q[0], 'mu-sobe', 66, sz) + '</div>' +
        '<div class="mu-trilho">' + rolo(q[1], 'mu-desce', 58, sz) + '</div>' +
        '<div class="mu-trilho t2">' + rolo(q[2], 'mu-desce', 58, sz) + '</div>' +
        '<div class="mu-trilho t3">' + rolo(q[3], 'mu-sobe', 66, sz) + '</div>';
      var t = parede.querySelectorAll('.mu-rolo');
      pares = [[t[0], t[3]], [t[1], t[2]]];
    } else {
      L1.innerHTML = rolo(MURAL.slice(0, 12), 'mu-esq', 84, '200px');
      L2.innerHTML = rolo(MURAL.slice(12, 24), 'mu-dir', 84, '200px');
      pares = null;
    }
    acesas = [];
  }
  montar();
  mqRet.addEventListener ? mqRet.addEventListener('change', montar) : mqRet.addListener(montar);
  function apaga() { acesas.forEach(function (f) { f.classList.remove('acesa'); }); acesas = []; }
  function acende() {
    apaga();
    var H = hero.getBoundingClientRect();
    if (pares) {
      var p = pares[ultimo === 0 ? 1 : 0]; ultimo = ultimo === 0 ? 1 : 0;
      var fs = p[0].children, ok = [];
      for (var i = 0; i < fs.length; i++) { var r = fs[i].getBoundingClientRect(), c = r.top + r.height / 2 - H.top; if (c > H.height * .3 && c < H.height * .7) ok.push(i); }
      if (!ok.length) return;
      var k = ok[Math.floor(Math.random() * ok.length)];
      acesas = [p[0].children[k], p[1].children[k]];
    } else {
      [L1, L2].forEach(function (L) {
        var fs = L.querySelectorAll('.mu-t'), melhor = null, dist = 1e9, cx = innerWidth / 2;
        fs.forEach(function (f) { var r = f.getBoundingClientRect(), dd = Math.abs(r.left + r.width / 2 - cx); if (dd < dist) { dist = dd; melhor = f; } });
        if (melhor) acesas.push(melhor);
      });
    }
    acesas.forEach(function (f) {
      var cor = f.querySelector('.mu-cor');
      if (!cor) {
        var n = f.querySelector('img').getAttribute('src').split('/').pop();
        cor = new Image(); cor.className = 'mu-cor'; cor.alt = ''; cor.decoding = 'async'; cor.draggable = false;
        cor.onload = function () { cor.classList.add('ok'); };
        cor.src = 'img/mc/' + n; f.appendChild(cor);
      }
      f.classList.add('acesa');
    });
  }
  var vis = true;
  new IntersectionObserver(function (e) { vis = e[0].isIntersecting; hero.classList.toggle('parado', !vis); }).observe(hero);
  if (!reduz) {
    setTimeout(acende, 1500);
    setInterval(function () { if (vis && !d.hidden) acende(); }, 2800);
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
    f.innerHTML = '<div class="fr"><img src="img/p/' + p.c + '.webp" srcset="img/p4/' + p.c + '.webp 480w, img/p/' + p.c + '.webp 720w" sizes="(max-width:700px) 48vw, (max-width:1100px) 32vw, 340px" decoding="async" alt="' + p.t + ', tatuagem de André Stifler Tattoo" width="720" height="900"></div>';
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
