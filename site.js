const $ = s => document.querySelector(s);
const S = window.SITE || {};

// O que falta para publicar, à vista enquanto «publicado» for false em config.js
if (!S.publicado) {
  const f = [[S.whatsapp, 'número de WhatsApp'], [S.email, 'e-mail'], [S.nomeCompleto && S.nif && S.morada, 'nome completo, NIF e morada profissional']].filter(x => !x[0]).map(x => x[1]);
  const local = /^(localhost|127\.0\.0\.1|)$/.test(location.hostname);
  $('#falta').textContent = 'Rascunho em revisão.' + (local && f.length ? ' Falta: ' + f.join('; ') + '.' : '');
  $('#falta').hidden = false;
}
if (S.nomeCompleto) $('[data-se=identificacao]').textContent = ` ${S.nomeCompleto}${S.nif ? ', NIF ' + S.nif : ''}${S.morada ? ', ' + S.morada : ''}.`;
if (S.email) { const li = $('[data-se=email]'), a = document.createElement('a'); a.href = 'mailto:' + S.email; a.textContent = S.email; li.append(a); li.hidden = false; }

// Calculadora por peso. DGE: 35 ml por quilo e por dia até aos 50 anos, 30 ml a partir dos 51 (bebidas e alimentos).
// A beber: 62% (tabela da DGE) a 80% (EFSA) desse total, em copos de 200 ml, nunca abaixo de 8 copos (SNS 24: 1,5 litros).
// O total nunca desce de 2,0 litros, a referência europeia para mulheres (EFSA), para não ficar abaixo do que se diz para beber.
// O peso e a idade ficam só no ecrã: não se guardam nem seguem na mensagem.
const peso = $('#peso'), regua = $('#regua'), MIN = 45, MAX = 110, PARTE = [.62, .8], COPO = 200, MINIMO = 8, BASE = 2000;
const litros = ml => (Math.round(ml / 100) / 10).toFixed(1).replace('.', ',') + ' L';
const total = (kg, q) => Math.max(BASE, kg * q);
const porQuilo = () => +$('[name=idade]:checked').value;
const alvo = (kg, q) => { const [a, b] = PARTE.map(p => Math.max(MINIMO, Math.round(kg * q * p / COPO))); return {a, b}; };
let meta = {a: 8, b: 10}, bebidos = 0;
const copo = i => `<svg viewBox="0 0 60 74" aria-hidden="true"><defs><clipPath id="c${i}"><path d="M5 3l6 64q.4 4 4 4h30q3.600 0 4-4l6-64Z"/></clipPath></defs><g clip-path="url(#c${i})"><path class="cheio" d="M0 14h60v60H0Z" fill="#bfe2f2"/></g><path d="M5 3l6 64q.4 4 4 4h30q3.600 0 4-4l6-64" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/></svg>`;
function dizer() {
  const l = (bebidos * COPO / 1000).toFixed(1).replace('.', ','), q = `${bebidos} ${bebidos == 1 ? 'copo' : 'copos'}, ${l} litros.`, f = meta.a - bebidos;
  $('#dito').textContent = !bebidos ? 'Toque nos copos que já bebeu.' : f > 0 ? `${q} ${f == 1 ? 'Falta 1' : 'Faltam ' + f} para os ${meta.a}.` : `${q} Já chegou ao que o seu corpo precisa num dia normal.`;
}
function pintar() { document.querySelectorAll('#copos button').forEach((c, j) => c.setAttribute('aria-pressed', j < bebidos)); dizer(); }
function copos() {
  if ($('#copos').childElementCount != meta.b) {
    $('#copos').innerHTML = Array.from({length: meta.b}, (_, i) => `<button type="button" aria-label="Copo ${i + 1}">${copo(i + 1)}</button>`).join('');
    $('#copos').style.setProperty('--n', meta.b);
    bebidos = Math.min(bebidos, meta.b);
    document.querySelectorAll('#copos button').forEach((b, i) => b.onclick = () => { bebidos = bebidos == i + 1 ? i : i + 1; pintar(); });
  }
  pintar();
}
function contas() {
  const kg = Math.round(+peso.value), q = porQuilo();
  if (!(kg >= MIN && kg <= MAX)) return false;
  regua.value = kg; meta = alvo(kg, q);
  $('#e-peso').textContent = ''; peso.removeAttribute('aria-invalid');
  $('#r-litros').textContent = litros(total(kg, q));
  $('#r-copos').textContent = meta.a == meta.b ? `${meta.a} copos` : `${meta.a} a ${meta.b} copos`;
  $('#r-dez').textContent = `Acima dos 2 litros, cada 10 kg pedem cerca de ${q * 10} ml a mais por dia.`;
  const perto = Math.min(100, Math.max(50, Math.round(kg / 10) * 10));
  $('#barras').innerHTML = [50, 60, 70, 80, 90, 100].map(p => `<li${p == perto ? ' class="seu"' : ''}><b>${litros(total(p, q))}</b><i style="height:calc((100% - 5rem) * ${total(p, q) / 3500})"></i><span>${p} kg</span></li>`).join('');
  copos();
  return true;
}
regua.oninput = () => { peso.value = regua.value; contas(); };
peso.oninput = contas;
peso.onchange = () => { if (!contas()) { peso.setAttribute('aria-invalid', true); $('#e-peso').textContent = `Esta conta serve para adultos entre ${MIN} e ${MAX} kg. Fora disso, pergunte ao seu médico.`; $('#r-litros').textContent = '…'; $('#r-copos').textContent = 'pergunte ao seu médico'; } };
document.querySelectorAll('[name=idade]').forEach(r => r.onchange = contas);

// O que atrapalha: cada resposta dá uma ajuda verdadeira e leva ao teste. O motivo segue na mensagem, à vista de quem a envia.
const MOTIVOS = [
  ['Não gosto do sabor', 'não gosto do sabor da água.', 'O cloro desinfeta a água e pode notar-se no sabor. Para já, guarde um jarro no frigorífico: o sabor passa. Na visita, meço o cloro e prova água filtrada ao lado da sua, sem saber qual é qual.'],
  ['Esqueço-me de beber', 'esqueço-me de beber água.', 'Comece por três momentos: ao acordar, às refeições e ao chegar a casa, com um jarro sempre à vista. Na visita, vemos se a água da sua torneira lhe sabe bem e escolhe um hábito para começar.'],
  ['Dependo dos garrafões', 'dependo dos garrafões.', 'Pesam e acabam. A torneira está sempre à mão. Na visita, prova a sua água ao lado de água filtrada e vê de qual gosta mais.'],
  ['Não sei que água tenho', 'não sei que água tenho em casa.', 'Na visita, meço o cloro e o calcário da sua torneira e explico os números. Se a água é de furo ou poço, peça antes a análise a um laboratório acreditado.']
];
let motivo = '';
$('#motivos').insertAdjacentHTML('beforeend', MOTIVOS.map((m, i) => `<label><input type="radio" name="motivo" value="${i}"><span>${m[0]}</span></label>`).join(''));
$('#motivos').onchange = e => { const m = MOTIVOS[e.target.value]; motivo = m[1]; $('#r-motivo').textContent = m[2]; $('#resposta').hidden = false; mensagem(); };

// Pedido: nada é guardado no site. A mensagem abre no WhatsApp (ou no e-mail) e só segue quando a pessoa a envia.
const zona = ['Alenquer', 'Amadora', 'Arruda dos Vinhos', 'Azambuja', 'Cadaval', 'Cascais', 'Lisboa', 'Loures', 'Lourinhã', 'Mafra', 'Odivelas', 'Oeiras', 'Sintra', 'Sobral de Monte Agraço', 'Torres Vedras', 'Vila Franca de Xira'];
$('#concelho').append(...zona.map(c => new Option(c, c)));
const v = id => $('#' + id).value.trim().replace(/\s+/g, ' ');
const fone = () => v('telefone').replace(/[\s.-]/g, '').replace(/^(\+|00)351/, '');
function mensagem() {
  const t = ['Olá, Ana Catarina. Gostava de marcar o teste à água em minha casa.', 'Nome: ' + v('nome'), 'Telefone: ' + v('telefone'), 'Concelho: ' + v('concelho')];
  if (motivo) t.push('Motivo: ' + motivo);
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
if (S.whatsapp) { $('#falar').href = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent('Olá, Ana Catarina. Tenho uma pergunta sobre o teste à água.')}`; $('#directo').hidden = false; }
// A ligação da calculadora abre a pergunta com a explicação
$('[href="#conta-peso"]').onclick = () => { $('#conta-peso').open = true; };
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
contas(); mensagem();

// Botão fixo no telemóvel: só aparece quando não há outro botão do teste, nem o pedido, à vista
const vistos = new Set();
const olho = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)); $('#fixo').classList.toggle('ver', !vistos.size); });
document.querySelectorAll('main .sinal, #pedido').forEach(b => olho.observe(b));
