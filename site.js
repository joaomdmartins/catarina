const $ = s => document.querySelector(s);
const S = window.SITE || {};
const euros = v => Math.round(v).toLocaleString('pt-PT', {useGrouping: v >= 10000}) + ' €';

// O que falta para publicar, à vista enquanto «publicado» for false em config.js
if (!S.publicado) {
  const f = [[S.whatsapp, 'número de WhatsApp'], [S.email, 'e-mail'], [S.nomeCompleto && S.nif && S.morada, 'nome completo, NIF e morada profissional']].filter(x => !x[0]).map(x => x[1]);
  const local = /^(localhost|127\.0\.0\.1|)$/.test(location.hostname);
  $('#falta').textContent = 'Rascunho em revisão.' + (local && f.length ? ' Falta: ' + f.join('; ') + '.' : '');
  $('#falta').hidden = false;
}
if (S.nomeCompleto) $('[data-se=identificacao]').textContent = ` ${S.nomeCompleto}${S.nif ? ', NIF ' + S.nif : ''}${S.morada ? ', ' + S.morada : ''}.`;
if (S.email) { const li = $('[data-se=email]'), a = document.createElement('a'); a.href = 'mailto:' + S.email; a.textContent = S.email; li.append(a); li.hidden = false; }

// Calculadora. 6 litros por garrafão, 52 semanas. Torneira: 0,77 € por 1460 litros (DECO PROteste, março de 2024).
const semana = $('#semana'), preco = $('#preco'), estreito = matchMedia('(max-width:47.99rem)');
let mexeu = false;
const limite = v => Math.min(14, Math.max(1, Math.round(v) || 1));
function campo(n) {
  // cada coluna é uma semana; no telemóvel o ano parte-se em dois semestres
  const col = estreito.matches ? 26 : 52, L = 20, A = 26, partes = 52 / col, espaco = 14, alt = n * A;
  const faixa = i => `<rect y="${i * (alt + espaco)}" width="${col * L}" height="${alt}" fill="url(#g${i})"/>` + (i ? '' : `<rect width="${L}" height="${alt}" fill="url(#s)"/>`);
  const molde = (id, cor, y) => `<pattern id="${id}" width="${L}" height="${A}" y="${y}" patternUnits="userSpaceOnUse">${cor == 'var(--sinal)' ? `<path d="M0 0h${L}v${A}H0Z" fill="var(--fundo)"/>` : ''}<path transform="translate(2.200 1)" d="M4.600 0h6.200v3.200l3.600 2.600q1.200 1 1.200 2.600V21a2.600 2.600 0 0 1-2.600 2.600H2.600A2.600 2.600 0 0 1 0 21V8.400Q0 6.800 1.200 5.800L4.600 3.200Z" fill="${cor}"/></pattern>`;
  $('#campo').innerHTML = `<svg viewBox="0 0 ${col * L} ${partes * alt + (partes - 1) * espaco}"><defs>${molde('g0', 'var(--garrafa)', 0)}${molde('g1', 'var(--garrafa)', alt + espaco)}${molde('s', 'var(--sinal)', 0)}</defs>${Array.from({length: partes}, (_, i) => faixa(i)).join('')}</svg>`;
}
function contas() {
  const n = limite(+semana.value), ano = n * 52, litros = ano * 6;
  const p = parseFloat(preco.value.replace(',', '.')), certo = p > 0 && p < 20;
  preco.setAttribute('aria-invalid', !certo);
  const g = certo ? euros(ano * p) : '…', t = litros * .77 / 1460;
  $('#r-ano').textContent = ano; $('#r-kg').textContent = litros + ' kg';
  $('#r-euro').textContent = $('#l-garrafoes').textContent = g;
  $('#l-torneira').textContent = t < 1 ? 'menos de 1 €' : 'cerca de ' + euros(t);
  $('#menos').disabled = n <= 1; $('#mais').disabled = n >= 14;
  campo(n); mensagem();
}
const passo = d => { semana.value = limite(+semana.value + d); mexeu = true; contas(); };
$('#menos').onclick = () => passo(-1); $('#mais').onclick = () => passo(1);
semana.oninput = () => { if (semana.value) { mexeu = true; contas(); } };
semana.onchange = () => { semana.value = limite(+semana.value); contas(); };
preco.oninput = contas;
estreito.onchange = contas;

// Copos
const copo = i => `<svg viewBox="0 0 60 74" aria-hidden="true"><defs><clipPath id="c${i}"><path d="M5 3l6 64q.4 4 4 4h30q3.600 0 4-4l6-64Z"/></clipPath></defs><g clip-path="url(#c${i})"><path d="M0 0h60v74H0Z" fill="#fff"/><path class="cheio" d="M0 14h60v60H0Z" fill="${i <= 8 ? 'var(--agua)' : 'var(--garrafa)'}"/></g><path d="M5 3l6 64q.4 4 4 4h30q3.600 0 4-4l6-64" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/></svg>`;
$('#copos').innerHTML = Array.from({length: 10}, (_, i) => `<button type="button" aria-pressed="false" aria-label="Copo ${i + 1}">${copo(i + 1)}</button>`).join('');
const copos = [...document.querySelectorAll('#copos button')];
let bebidos = 0;
copos.forEach((b, i) => b.onclick = () => {
  bebidos = bebidos == i + 1 ? i : i + 1;
  copos.forEach((c, j) => c.setAttribute('aria-pressed', j < bebidos));
  const l = (bebidos * .2).toFixed(1).replace('.', ','), q = `${bebidos} ${bebidos == 1 ? 'copo' : 'copos'}, cerca de ${l} litros.`;
  $('#dito').textContent = !bebidos ? 'Toque nos copos que já bebeu.' : bebidos < 8 ? `${q} ${bebidos == 7 ? 'Falta 1' : 'Faltam ' + (8 - bebidos)} para os 8.` : `${q} Está dentro do que, em geral, se recomenda.`;
});

// Pedido: nada é guardado no site. A mensagem abre no WhatsApp (ou no e-mail) e só segue quando a pessoa a envia.
const zona = ['Alenquer', 'Amadora', 'Arruda dos Vinhos', 'Azambuja', 'Cadaval', 'Cascais', 'Lisboa', 'Loures', 'Lourinhã', 'Mafra', 'Odivelas', 'Oeiras', 'Sintra', 'Sobral de Monte Agraço', 'Torres Vedras', 'Vila Franca de Xira'];
$('#concelho').append(...zona.map(c => new Option(c, c)));
const v = id => $('#' + id).value.trim().replace(/\s+/g, ' ');
const fone = () => v('telefone').replace(/[\s.-]/g, '').replace(/^(\+|00)351/, '');
function mensagem() {
  const n = limite(+semana.value);
  const t = ['Olá, Ana Catarina. Gostava de marcar o teste à água em minha casa.', 'Nome: ' + v('nome'), 'Telefone: ' + v('telefone'), 'Concelho: ' + v('concelho')];
  if (mexeu) t.push(`Compramos ${n} ${n == 1 ? 'garrafão' : 'garrafões'} por semana.`);
  if ($('#dicas').checked) t.push('Quero receber uma dica por mês sobre hábitos de água.');
  return $('#mensagem').textContent = t.join('\n');
}
const regras = {
  nome: () => v('nome').length > 1 ? '' : 'Escreva o seu nome.',
  telefone: () => /^[29]\d{8}$/.test(fone()) ? '' : 'Escreva um número português com 9 algarismos.',
  concelho: () => v('concelho') ? '' : 'Escolha o concelho.',
  aceito: () => $('#aceito').checked ? '' : 'Para responder ao pedido, preciso desta autorização.'
};
const ver = id => { const e = regras[id](); $('#e-' + id).textContent = e; $('#' + id).setAttribute('aria-invalid', !!e); return !e; };
const valido = () => { const maus = Object.keys(regras).filter(id => !ver(id)); if (maus[0]) $('#' + maus[0]).focus(); return !maus.length; };
Object.keys(regras).forEach(id => { $('#' + id).addEventListener('input', () => { mensagem(); if ($('#' + id).getAttribute('aria-invalid') == 'true') ver(id); }); });
$('#dicas').onchange = mensagem;
const estado = t => $('#estado').textContent = t;
$('#form').onsubmit = e => {
  e.preventDefault();
  if (!valido()) return;
  if (!S.whatsapp) return estado('Pré-visualização: o pedido está bem preenchido, mas falta o número de WhatsApp em config.js. Nada foi enviado.');
  window.open(`https://wa.me/${S.whatsapp}?text=${encodeURIComponent(mensagem())}`, '_blank', 'noopener');
  estado('Abriu-se o WhatsApp com a mensagem. O pedido só segue quando a enviar.');
};
if (S.email) {
  $('#email').hidden = false;
  $('#email').onclick = () => {
    if (!valido()) return;
    location.href = `mailto:${S.email}?subject=${encodeURIComponent('Teste à água em casa')}&body=${encodeURIComponent(mensagem())}`;
    estado('Abriu-se o seu e-mail com a mensagem. O pedido só segue quando a enviar.');
  };
}
contas();

// Botão fixo no telemóvel: aparece depois da calculadora e esconde-se no pedido
const vistos = new Set();
new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)); $('#fixo').classList.toggle('ver', !vistos.size); }).observe($('#contas'));
new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)); $('#fixo').classList.toggle('ver', !vistos.size); }).observe($('#pedido'));
