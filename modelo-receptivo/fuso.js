// Compara o fuso da pessoa com o horário de Brasília. Tudo é calculado no aparelho; nada é enviado.
(function () {
  var cidade = document.getElementById('cidade');
  var links = Array.prototype.slice.call(document.querySelectorAll('a[href*="wa.me"]:not(#recado-enviar)'));
  var originais = links.map(function (link) { return link.href; });
  var BRASILIA = 'America/Sao_Paulo';
  var el = function (id) { return document.getElementById(id); };

  function minutos(zona, agora) {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: zona, hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric', hourCycle: 'h23' }).formatToParts(agora);
    var v = {};
    p.forEach(function (x) { v[x.type] = Number(x.value); });
    return Date.UTC(v.year, v.month - 1, v.day, v.hour, v.minute) / 60000;
  }
  function hora(m) {
    var d = ((m % 1440) + 1440) % 1440;
    return String(Math.floor(d / 60)).padStart(2, '0') + 'h' + String(d % 60).padStart(2, '0');
  }
  function relogio(id, m) {
    var d = ((m % 1440) + 1440) % 1440;
    el(id + '-h').style.transform = 'rotate(' + (d % 720) / 2 + 'deg)';
    el(id + '-m').style.transform = 'rotate(' + (d % 60) * 6 + 'deg)';
    el(id + '-t').textContent = hora(m);
  }
  function mostrar() {
    var agora = new Date();
    var la = minutos(cidade.value, agora);
    var br = minutos(BRASILIA, agora);
    var nome = cidade.options[cidade.selectedIndex].text;
    var dif = Math.abs(la - br);
    var horas = Math.floor(dif / 60) + (dif % 60 ? 'h' + dif % 60 : dif === 60 ? ' hora' : ' horas');
    relogio('la', la);
    relogio('br', br);
    el('la-n').textContent = nome;
    var frase = dif ? nome + ' está ' + horas + (la > br ? ' à frente' : ' atrás') + ' do horário de Brasília.' : nome + ' está no mesmo horário de Brasília.';
    if (el('fuso-frase').textContent !== frase) el('fuso-frase').textContent = frase;
  }

  try {
    var minha = Intl.DateTimeFormat().resolvedOptions().timeZone;
    Array.prototype.forEach.call(cidade.options, function (o) { if (o.value === minha) cidade.value = minha; });
    mostrar();
  } catch (erro) { return; }
  document.querySelectorAll('.fuso, .fuso__escolha').forEach(function (x) { x.hidden = false; });
  setInterval(mostrar, 30000);
  cidade.addEventListener('change', function () {
    mostrar();
    // A cidade escolhida entra na mensagem do WhatsApp
    var frase = encodeURIComponent(' Estou em ' + cidade.options[cidade.selectedIndex].text + '.');
    links.forEach(function (link, i) { link.href = originais[i] + frase; });
    document.dispatchEvent(new CustomEvent('cidade', { detail: cidade.options[cidade.selectedIndex].text }));
  });
}());
