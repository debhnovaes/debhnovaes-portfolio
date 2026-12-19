/* Vídeos que tocam sozinhos, exceto para quem pediu menos movimento no sistema. */
(function () {
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function aplicar() {
    var calmo = mq && mq.matches;
    document.querySelectorAll('video[data-auto]').forEach(function (v) {
      v.muted = true;
      if (calmo) { v.autoplay = false; v.pause(); }
      else { v.autoplay = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aplicar); else aplicar();
  if (mq) { if (mq.addEventListener) mq.addEventListener('change', aplicar); else if (mq.addListener) mq.addListener(aplicar); }
})();

/* E-mail: além de abrir o programa de e-mail, copia o endereço (para quem não tem um configurado). */
(function () {
  function aviso(texto) {
    var el = document.getElementById('aviso-copia');
    if (!el) {
      el = document.createElement('div');
      el.id = 'aviso-copia';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;padding:12px 20px;border-radius:999px;background:#01295F;color:#F0F600;font-family:'Fira Sans',sans-serif;font-weight:700;font-size:15px;box-shadow:0 10px 24px rgba(20,14,8,.3);opacity:0;transition:opacity .2s;pointer-events:none";
      document.body.appendChild(el);
    }
    el.textContent = texto;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.style.opacity = '0'; }, 3200);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a) return;
    var endereco = a.getAttribute('href').replace(/^mailto:/, '').split('?')[0];
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(endereco).then(function () { aviso('E-mail copiado: ' + endereco); }, function () {});
    }
  });
})();

/* Menu do celular: fecha ao escolher um link, ao tocar fora ou com Esc. */
(function () {
  function abertos() { return document.querySelectorAll('details.menu-mob[open]'); }
  document.addEventListener('click', function (e) {
    abertos().forEach(function (d) {
      if (!d.contains(e.target) || (e.target.closest && e.target.closest('.menu-painel a'))) d.open = false;
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    abertos().forEach(function (d) { d.open = false; var s = d.querySelector('summary'); if (s) s.focus(); });
  });
})();
