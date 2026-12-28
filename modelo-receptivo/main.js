(function () {
  // Cenas dos temas e da formação: o mouse-in toca a cena sob o mouse e, em seguida, as outras, uma após a outra.
  // Nenhuma é interrompida pelo mouse-out, e várias podem estar em movimento ao mesmo tempo.
  var INTERVALO = 650;
  document.querySelectorAll('.temas, .trajeto__lista').forEach(function (lista) {
    var cenas = Array.prototype.slice.call(lista.children);
    var emSequencia = false; // a rodada ainda está abrindo cenas
    var esperar = false;      // a rodada acabou, mas o mouse continua na seção

    function tocar(cena) {
      if (cena.classList.contains('viva')) return Promise.resolve();
      cena.classList.add('viva');
      var gestos = cena.querySelector('svg').getAnimations({ subtree: true });
      return Promise.all(gestos.map(function (g) { return g.finished; })).catch(function () {}).then(function () { cena.classList.remove('viva'); });
    }

    cenas.forEach(function (cena, i) {
      cena.addEventListener('mouseenter', function () {
        if (lista.classList.contains('passa')) return;
        tocar(cena);
        if (emSequencia || esperar) return;
        emSequencia = esperar = true;
        for (var n = 1; n < cenas.length; n += 1) setTimeout(tocar, n * INTERVALO, cenas[(i + n) % cenas.length]);
        setTimeout(function () { emSequencia = false; }, cenas.length * INTERVALO);
      });
    });
    // Uma nova sequência só começa quando o mouse sai da seção e volta
    lista.addEventListener('mouseleave', function () { esperar = false; });

    // Sem mouse, cada cena faz o seu gesto uma vez, quando chega ao meio da tela
    if (window.matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
      var aVista = new IntersectionObserver(function (entradas) {
        if (lista.classList.contains('passa')) return;
        entradas.filter(function (e) { return e.isIntersecting; }).forEach(function (e, n) {
          aVista.unobserve(e.target);
          setTimeout(tocar, n * 300, e.target);
        });
      }, { rootMargin: '-25% 0px -25% 0px', threshold: 0.6 });
      cenas.forEach(function (cena) { aVista.observe(cena); });
    }

    if (cenas.length > 4) passear(lista, cenas, tocar);
  });

  // Celular e tablet: os temas passam sozinhos. O portal que chega faz o seu gesto; quando o gesto
  // termina, a faixa avança um portal. Cópias nas duas pontas fazem a volta sem salto visível.
  function passear(lista, cenas, tocar) {
    var COPIAS = 4;       // o máximo de portais na tela
    var RESPIRO = 900;    // tempo parado entre o fim do gesto e o avanço
    var ENTRE = 450;      // entre um gesto e outro, quando chegam vários portais juntos
    var estreita = window.matchMedia('(max-width: 63.99rem)');
    var calma = window.matchMedia('(prefers-reduced-motion: reduce)');
    var total = cenas.length, atual = 0, vistos = [], rodada = 0, gestos = Promise.resolve();
    var parado = false, naTela = false, dedo = false, relogio, assentar, controles, copias = [];

    function copiar(cena) {
      var copia = cena.cloneNode(true);
      copia.classList.remove('viva');
      copia.setAttribute('aria-hidden', 'true');
      copia.querySelectorAll('a').forEach(function (a) { a.tabIndex = -1; });
      copias.push(copia);
      return copia;
    }
    function passo() { return lista.children[1].getBoundingClientRect().left - lista.children[0].getBoundingClientRect().left; }
    function irPara(posicao, suave) { lista.scrollTo({ left: (posicao + COPIAS) * passo(), behavior: suave ? 'smooth' : 'instant' }); }
    function podeAndar() { return !parado && naTela && !dedo && !document.hidden && !calma.matches && !lista.querySelector(':focus-visible'); }

    // Toca os portais que acabaram de chegar e marca o próximo avanço
    function rodar() {
      var esta = rodada += 1;
      clearTimeout(relogio);
      if (!naTela || document.hidden || !lista.classList.contains('passa')) return;
      var quantos = parseInt(getComputedStyle(lista).getPropertyValue('--por-vez'), 10) || 2, agora = [];
      for (var i = 0; i < quantos; i += 1) agora.push(atual + i);
      var novos = agora.filter(function (n) { return vistos.indexOf(n % total) < 0; });
      vistos = agora.map(function (n) { return n % total; });
      // Se a faixa parar de novo no mesmo lugar, o avanço ainda espera os gestos que já começaram
      gestos = Promise.all([gestos].concat(novos.map(function (n, ordem) {
        return new Promise(function (pronto) {
          setTimeout(function () { tocar(lista.children[n + COPIAS]).then(pronto); }, ordem * ENTRE);
        });
      })));
      gestos.then(function () {
        if (esta !== rodada || !podeAndar()) return;
        relogio = setTimeout(function () { if (esta === rodada && podeAndar()) irPara(atual + 1, true); }, RESPIRO);
      });
    }

    function chegou() {
      if (dedo || !lista.classList.contains('passa')) return;
      var posicao = Math.round(lista.scrollLeft / passo()) - COPIAS;
      var real = (posicao + total) % total;
      if (real !== posicao) irPara(real, false);
      atual = real;
      controles.querySelectorAll('.passeio__pontos span').forEach(function (p, i) { p.classList.toggle('aqui', i === real); });
      rodar();
    }

    function montar() {
      if (estreita.matches === lista.classList.contains('passa')) { if (estreita.matches) irPara(atual, false); return; }
      if (estreita.matches) {
        cenas.slice(-COPIAS).forEach(function (c) { lista.insertBefore(copiar(c), cenas[0]); });
        cenas.slice(0, COPIAS).forEach(function (c) { lista.appendChild(copiar(c)); });
        lista.classList.add('passa');
        irPara(atual, false);
      } else {
        rodada += 1; clearTimeout(relogio); vistos = [];
        lista.classList.remove('passa');
        copias.splice(0).forEach(function (c) { c.remove(); });
      }
    }

    function desenharPausa() {
      var botao = controles.querySelector('button');
      botao.setAttribute('aria-label', parado ? 'Continuar a passagem dos temas' : 'Pausar a passagem dos temas');
      botao.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="' + (parado ? 'M6 3.5v13l11-6.5Z' : 'M5 3.5h3.5v13H5ZM11.5 3.5H15v13h-3.5Z') + '"/></svg>';
    }

    controles = document.createElement('div');
    controles.className = 'passeio';
    controles.innerHTML = '<div class="passeio__pontos" aria-hidden="true">' + cenas.map(function (c, i) { return i ? '<span></span>' : '<span class="aqui"></span>'; }).join('') + '</div><button class="passeio__pausa" type="button"></button>';
    controles.querySelector('button').addEventListener('click', function () { parado = !parado; desenharPausa(); rodar(); });
    controles.querySelector('button').hidden = calma.matches;
    desenharPausa();
    lista.after(controles);

    lista.addEventListener('scroll', function () { clearTimeout(assentar); assentar = setTimeout(chegou, 130); }, { passive: true });
    lista.addEventListener('touchstart', function () { dedo = true; clearTimeout(relogio); }, { passive: true });
    ['touchend', 'touchcancel'].forEach(function (fim) {
      lista.addEventListener(fim, function () { dedo = false; clearTimeout(assentar); assentar = setTimeout(chegou, 250); }, { passive: true });
    });
    lista.addEventListener('focusout', function () { setTimeout(rodar, 0); });
    document.addEventListener('visibilitychange', rodar);
    new IntersectionObserver(function (e) {
      naTela = e[e.length - 1].isIntersecting;
      if (lista.classList.contains('passa')) rodar();
    }, { threshold: 0.35 }).observe(lista);
    // No celular, a barra do navegador muda a altura ao rolar; só a largura importa aqui
    var largura = window.innerWidth;
    window.addEventListener('resize', function () { if (window.innerWidth !== largura) { largura = window.innerWidth; montar(); } });
    montar();
  }

  // Menu do celular
  var topoSite = document.getElementById('topo');
  var botaoMenu = topoSite.querySelector('.topo__menu');
  if (botaoMenu) {
    var abrirMenu = function (abrir) {
      topoSite.classList.toggle('topo--aberto', abrir);
      botaoMenu.setAttribute('aria-expanded', String(abrir));
      botaoMenu.textContent = abrir ? 'Fechar' : 'Menu';
    };
    botaoMenu.hidden = false;
    botaoMenu.addEventListener('click', function () { abrirMenu(botaoMenu.getAttribute('aria-expanded') !== 'true'); });
    document.getElementById('menu').addEventListener('click', function (e) { if (e.target.closest('a')) abrirMenu(false); });
    document.addEventListener('click', function (e) { if (!topoSite.contains(e.target)) abrirMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || botaoMenu.getAttribute('aria-expanded') !== 'true') return;
      abrirMenu(false);
      botaoMenu.focus();
    });
  }

  // Botão flutuante: recolhe ao ícone enquanto outro botão de WhatsApp, ou a mensagem, está na tela
  var solto = document.querySelector('.flutuante');
  if (solto && 'IntersectionObserver' in window) {
    var naTela = new Set();
    solto.classList.add('flutuante--curto'); // a página abre com o botão principal à vista
    var vigia = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { naTela[e.isIntersecting ? 'add' : 'delete'](e.target); });
      solto.classList.toggle('flutuante--curto', naTela.size > 0);
    }, { rootMargin: '-68px 0px 0px 0px', threshold: 0.2 });
    document.querySelectorAll('.btn[href*="wa.me"], .recado__conversa').forEach(function (b) { vigia.observe(b); });
  }

  // Mensagem: junta o que a pessoa marcou com o que ela escreveu. Nada sai do aparelho até ela abrir o WhatsApp
  var conversaNova = document.querySelector('.recado__conversa');
  if (conversaNova) {
    var opcoes = Array.prototype.slice.call(document.querySelectorAll('.recado__temas input'));
    var campo = document.getElementById('recado-campo');
    var texto = document.getElementById('recado-texto');
    var extra = document.getElementById('recado-extra');
    var enviar = document.getElementById('recado-enviar');
    var balao = texto.parentNode;
    var flutuante = document.querySelector('.flutuante');
    var cidade = '';

    var juntar = function (temas) {
      if (temas.length < 2) return temas.join('');
      return temas.slice(0, -1).join(', ') + ' e sobre ' + temas[temas.length - 1];
    };
    var montar = function () {
      var marcadas = opcoes.filter(function (o) { return o.checked; });
      var partes = marcadas.filter(function (o) { return o.dataset.frase; }).map(function (o) { return o.dataset.frase; });
      var temas = marcadas.filter(function (o) { return o.dataset.tema; }).map(function (o) { return o.dataset.tema; });
      if (cidade) partes.push('Estou em ' + cidade + '.');
      if (temas.length) partes.push('Gostaria de conversar sobre ' + juntar(temas) + '.');
      var nova = marcadas.length ? conversaNova.dataset.ola + ' ' + partes.join(' ') : [conversaNova.dataset.padrao].concat(partes).join(' ');
      if (nova !== texto.textContent) {
        texto.textContent = nova;
        balao.classList.remove('chega');
        void balao.offsetWidth;
        balao.classList.add('chega');
      }
      var escrito = campo.value.trim();
      extra.textContent = escrito;
      extra.hidden = !escrito;
      enviar.href = enviar.href.split('?')[0] + '?text=' + encodeURIComponent(nova + (escrito ? '\n\n' + escrito : ''));
      // O botão flutuante leva a mesma mensagem, para nada se perder
      if (flutuante) flutuante.href = enviar.href;
    };

    opcoes.forEach(function (opcao) {
      opcao.addEventListener('change', function () {
        // "Ainda não sei dizer" não combina com um tema; em "para quem é", só vale uma escolha
        if (opcao.checked) opcoes.forEach(function (outra) {
          var mesmoGrupo = opcao.dataset.grupo && outra.dataset.grupo === opcao.dataset.grupo;
          if (outra !== opcao && (mesmoGrupo || (opcao.dataset.grupo === 'so' && outra.dataset.tema) || (opcao.dataset.tema && outra.dataset.grupo === 'so'))) outra.checked = false;
        });
        montar();
      });
    });
    campo.addEventListener('input', montar);
    document.addEventListener('cidade', function (e) { cidade = e.detail; montar(); });
    montar();
  }

  // Convite e frase final: digitados na primeira vez que aparecem. O texto inteiro continua na página,
  // só invisível. Antes de digitar, cada linha é travada onde já estava, para nada mudar de lugar.
  var digitaveis = 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? document.querySelectorAll('.convite p, .final h2') : [];
  Array.prototype.forEach.call(digitaveis, function (frase) {
    var texto = frase.textContent, relogio;
    frase.classList.add('digita--espera');

    // Em que ponto do texto cada linha termina, medido palavra por palavra
    function separarLinhas() {
      var no = frase.firstChild, trecho = document.createRange(), linhas = [], topo = null, inicio = 0, palavra = /\S+\s*/g, p;
      while ((p = palavra.exec(texto))) {
        trecho.setStart(no, p.index);
        trecho.setEnd(no, p.index + 1);
        var y = trecho.getBoundingClientRect().top;
        if (topo !== null && Math.abs(y - topo) > 4) { linhas.push(texto.slice(inicio, p.index)); inicio = p.index; }
        topo = y;
      }
      linhas.push(texto.slice(inicio));
      return linhas;
    }

    function encerrar() {
      clearTimeout(relogio);
      window.removeEventListener('resize', encerrar);
      frase.textContent = texto;
    }

    function comecar() {
      var linhas = separarLinhas(), barra = document.createElement('span');
      barra.className = 'digita__barra';
      frase.textContent = '';
      var partes = linhas.map(function (linha) {
        var caixa = document.createElement('span'), escrito = document.createElement('span'), resto = document.createElement('span');
        caixa.className = 'digita__linha';
        resto.className = 'digita__resto';
        resto.textContent = linha;
        caixa.append(escrito, resto);
        frase.append(caixa);
        return { escrito: escrito, resto: resto, texto: linha };
      });
      frase.classList.remove('digita--espera');
      partes[0].escrito.after(barra);
      window.addEventListener('resize', encerrar);

      function digitar(l, n) {
        var parte = partes[l];
        if (n === 1) parte.escrito.after(barra);
        parte.escrito.textContent = parte.texto.slice(0, n);
        parte.resto.textContent = parte.texto.slice(n);
        // um respiro a mais entre as palavras
        var pausa = (parte.texto[n - 1] === ' ' ? 75 : 32) + Math.random() * 32;
        if (n < parte.texto.trimEnd().length) relogio = setTimeout(digitar, pausa, l, n + 1);
        else if (l + 1 < partes.length) relogio = setTimeout(digitar, pausa + 45, l + 1, 1);
        else relogio = setTimeout(encerrar, 2400); // depois do ponto, a barra ainda pisca três vezes
      }
      relogio = setTimeout(digitar, 400, 0, 1);
    }

    var chegada = new IntersectionObserver(function (e) {
      if (!e[e.length - 1].isIntersecting) return;
      chegada.disconnect();
      comecar();
    }, { threshold: 0.6 });
    chegada.observe(frase);
  });

  // Luminária do rodapé: um pêndulo que o mouse ou o toque empurra e que para sozinho
  var lustre = document.querySelector('.lustre');
  if (!lustre) return;
  var cena = lustre.ownerSVGElement;
  var cupula = lustre.querySelector('.lustre__cupula');
  var toque = lustre.querySelector('.lustre__toque');
  var semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
  var MAXIMO = 0.12;  // balanço máximo, em radianos (cerca de 7 graus)
  var ATRITO = 0.8;   // quanto maior, mais cedo para
  var angulo = 0, giro = 0, folga = 0, giroFolga = 0;
  var topo = 0, braco = 100, ritmo = 6, escala = 1;
  var quadro = 0, antes = 0, ultimoX = null;

  // A corda se prende no alto da seção; no celular, no alto do desenho
  function medir() {
    var caixa = cena.getBoundingClientRect();
    escala = caixa.width / cena.viewBox.baseVal.width;
    var solta = getComputedStyle(cena).overflow === 'visible';
    topo = solta ? (cena.closest('.final').getBoundingClientRect().top - caixa.top) / escala : 0;
    braco = 100 - topo;
    ritmo = Math.sqrt(3500 / braco);
  }

  function empurrar(forca) {
    if (semMovimento.matches) return;
    var limite = MAXIMO * ritmo;
    giro = Math.max(-limite, Math.min(limite, giro + forca));
    if (!quadro) { antes = performance.now(); quadro = requestAnimationFrame(balancar); }
  }

  function balancar(agora) {
    var resta = Math.min(0.05, Math.max(0, (agora - antes) / 1000));
    antes = agora;
    while (resta > 0) {
      var dt = Math.min(resta, 0.008);
      var aceleracao = -ritmo * ritmo * angulo - ATRITO * giro;
      giro += aceleracao * dt;
      angulo += giro * dt;
      // A cúpula responde um instante depois da corda
      giroFolga += (-90 * folga - 5 * giroFolga - 0.9 * aceleracao) * dt;
      folga += giroFolga * dt;
      resta -= dt;
    }
    var parou = Math.abs(angulo) + Math.abs(giro) + Math.abs(folga) + Math.abs(giroFolga) < 0.003;
    if (parou) angulo = giro = folga = giroFolga = 0;
    lustre.setAttribute('transform', 'rotate(' + (-angulo * 180 / Math.PI).toFixed(3) + ' 220 ' + topo.toFixed(1) + ')');
    cupula.setAttribute('transform', 'rotate(' + (-folga * 180 / Math.PI).toFixed(3) + ' 220 62)');
    quadro = parou ? 0 : requestAnimationFrame(balancar);
  }

  toque.addEventListener('pointerenter', function (e) { medir(); ultimoX = e.clientX; });
  toque.addEventListener('pointermove', function (e) {
    if (ultimoX !== null) empurrar((e.clientX - ultimoX) / escala / braco * 1.3);
    ultimoX = e.clientX;
  });
  toque.addEventListener('pointerleave', function () { ultimoX = null; });
  // Clique ou toque: empurra para o lado oposto ao do dedo
  toque.addEventListener('pointerdown', function (e) {
    medir();
    var caixa = cena.getBoundingClientRect();
    empurrar((e.clientX > caixa.left + caixa.width / 2 ? -1 : 1) * MAXIMO * ritmo * 0.8);
  });
})();
