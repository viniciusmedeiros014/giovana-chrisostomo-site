// Interações mínimas. Sem rastreamento (LGPD — diretriz 4).
(function () {
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('menu');
  var mobile = window.matchMedia('(max-width: 959px)');

  // Menu: sem JS ele fica sempre aberto; com JS vira botão "Menu" no celular.
  function syncNav() {
    if (!toggle || !nav) return;
    if (mobile.matches) {
      toggle.hidden = false;
      nav.hidden = toggle.getAttribute('aria-expanded') !== 'true';
    } else {
      toggle.hidden = true;
      nav.hidden = false;
      toggle.setAttribute('aria-expanded', 'false');
    }
  }

  function closeNav() {
    if (!mobile.matches) return;
    toggle.setAttribute('aria-expanded', 'false');
    nav.hidden = true;
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.hidden = open;
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !nav.hidden && mobile.matches) {
        closeNav();
        toggle.focus();
      }
    });
    mobile.addEventListener('change', syncNav);
    syncNav();
  }

  // Borda no cabeçalho após rolar
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();
