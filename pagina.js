(function () {
  "use strict";
  var C = window.CONTACTO || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var whatsapp = (C.whatsapp || "").replace(/\D/g, "");

  // Contactos: só aparece o que estiver preenchido em config.js
  function mostra(el, href) { el.href = href; el.hidden = false; }
  if (C.telefone) $$("[data-tel]").forEach(function (a) { $("span", a).textContent = C.telefone; mostra(a, "tel:" + C.telefone.replace(/[^\d+]/g, "")); });
  if (C.email) $$("[data-mail]").forEach(function (a) { a.textContent = C.email; mostra(a, "mailto:" + C.email); });
  if (whatsapp) {
    $$("[data-wa]").forEach(function (a) { mostra(a, "https://wa.me/" + whatsapp); });
    $("[data-wa-flutua]").href = "https://wa.me/" + whatsapp;
  }
  $$("[data-rede]").forEach(function (a) { var u = C[a.dataset.rede]; if (/^https:\/\//.test(u || "")) mostra(a, u); });
  if (C.fotografia) { var r = $("#retrato"); r.textContent = ""; r.style.backgroundImage = 'url("' + C.fotografia + '")'; }
  $("#rascunho").hidden = !!(whatsapp || C.email);
  if (whatsapp && !C.email) $('.enviar [value="email"]').hidden = true;
  if (!whatsapp && C.email) $('.enviar [value="whatsapp"]').hidden = true;

  // Topo e menu
  var topo = $("#topo"), botao = $(".abrir-menu");
  function pinta() { topo.classList.toggle("cheio", scrollY > 40); }
  addEventListener("scroll", pinta, { passive: true }); pinta();
  function menu(abre) { topo.classList.toggle("aberto", abre); botao.setAttribute("aria-expanded", abre); }
  botao.addEventListener("click", function () { menu(!topo.classList.contains("aberto")); });
  $("#menu").addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && topo.classList.contains("aberto")) { menu(false); botao.focus(); } });

  // Vídeo: só em ecrãs largos, sem poupança de dados nem movimento reduzido
  var video = $(".inicio video"), pausa = $(".pausa");
  var poupa = navigator.connection && navigator.connection.saveData;
  if (matchMedia("(min-width:900px) and (prefers-reduced-motion:no-preference)").matches && !poupa) {
    video.src = video.dataset.src;
    video.play().then(function () { pausa.hidden = false; }).catch(function () {});
    pausa.addEventListener("click", function () {
      if (video.paused) { video.play(); pausa.textContent = "Pausar vídeo"; } else { video.pause(); pausa.textContent = "Retomar vídeo"; }
    });
  }

  // Categorias: cada uma abre numa janela e tem endereço próprio (#ar, #torneiras...)
  function morada(modo, url) { try { history[modo](null, "", url); } catch (erro) { /* aberta sem endereço próprio */ } }
  function janela(id) { return document.getElementById("j-" + id); }
  function abre(id) {
    var j = janela(id); if (!j) return false;
    $$("dialog[open]").forEach(function (d) { if (d !== j) d.close(); });
    if (!j.open) { j.showModal(); $(".corpo", j).scrollTop = 0; $("h2", j).focus(); document.documentElement.style.overflow = "hidden"; }
    return true;
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-abre]");
    if (a && janela(a.dataset.abre)) { e.preventDefault(); morada("pushState", "#" + a.dataset.abre); abre(a.dataset.abre); }
  });
  function pelaMorada() {
    if (!abre(location.hash.slice(1))) $$("dialog[open]").forEach(function (d) { d.close(); });
  }
  addEventListener("popstate", pelaMorada);
  // Ligação direta a uma secção (#empresas): ir já para lá, sem animação
  addEventListener("load", function () {
    var alvo = location.hash && document.getElementById(location.hash.slice(1));
    if (alvo) setTimeout(function () { alvo.scrollIntoView({ behavior: "instant" }); }, 60);
  });
  $$("dialog").forEach(function (d) {
    d.addEventListener("click", function (e) { if (e.target === d || e.target.closest(".fechar")) d.close(); });
    d.addEventListener("close", function () {
      if ($("dialog[open]")) return;
      document.documentElement.style.overflow = "";
      if (location.hash === "#" + d.dataset.categoria) morada("replaceState", location.href.split("#")[0]);
    });
  });
  pelaMorada();

  // Marcas
  var faixa = $(".carrossel ul"), setas = $$(".anda");
  function limites() {
    setas[0].disabled = faixa.scrollLeft < 12;
    setas[1].disabled = faixa.scrollLeft + faixa.clientWidth > faixa.scrollWidth - 12;
  }
  setas.forEach(function (b) {
    b.addEventListener("click", function () { faixa.scrollBy({ left: b.dataset.anda * ($(".marca").offsetWidth + 26), behavior: "smooth" }); });
  });
  faixa.addEventListener("scroll", limites, { passive: true }); addEventListener("resize", limites); limites();

  // Pedido: leva o produto para o formulário
  var form = $("#formulario"), estado = $("#estado"), mensagem = form.elements.mensagem;
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-pedir]"); if (!b) return;
    var d = b.closest("dialog"), cat = $("h2", d).textContent, area = $("header p", d).textContent;
    d.close();
    form.elements.interesse.value = cat + " (" + area + ")";
    var frase = "Gostava de saber mais sobre: " + b.dataset.pedir + ".";
    if (mensagem.value.indexOf(frase) < 0) mensagem.value = (mensagem.value ? mensagem.value.trim() + "\n" : "") + frase;
    location.hash = "contacto";
    form.elements.nome.focus({ preventScroll: true });
  });

  function diz(t, bem) { estado.textContent = t; estado.classList.toggle("bem", !!bem); }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements, via = (e.submitter && e.submitter.value) || (whatsapp ? "whatsapp" : "email");
    ["nome", "telefone", "email"].forEach(function (n) { f[n].removeAttribute("aria-invalid"); });
    function erro(campo, t) { f[campo].setAttribute("aria-invalid", "true"); f[campo].focus(); diz(t); }
    if (!f.nome.value.trim()) return erro("nome", "Escreva o seu nome.");
    if (f.telefone.value.trim() && f.telefone.value.replace(/\D/g, "").length < 9) return erro("telefone", "Confirme o número de telefone.");
    if (f.email.value.trim() && !f.email.checkValidity()) return erro("email", "Confirme o endereço de e-mail.");
    if (!f.telefone.value.trim() && !f.email.value.trim()) return erro("telefone", "Indique um telefone ou um e-mail para a resposta.");
    if (!(via === "whatsapp" ? whatsapp : C.email)) return diz("Este contacto ainda não está ativo nesta página.");
    var linhas = ["Olá, Catarina.", mensagem.value.trim(), "",
      "Nome: " + f.nome.value.trim(),
      f.telefone.value.trim() && "Telefone: " + f.telefone.value.trim(),
      f.email.value.trim() && "E-mail: " + f.email.value.trim(),
      f.interesse.value && "Solução: " + f.interesse.value
    ].filter(function (l) { return l !== false && l !== undefined && l !== null; }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
    var texto = encodeURIComponent(linhas);
    if (via === "whatsapp") window.open("https://wa.me/" + whatsapp + "?text=" + texto, "_blank", "noopener");
    else location.href = "mailto:" + C.email + "?subject=" + encodeURIComponent("Pedido de informações") + "&body=" + texto;
    diz("A mensagem está pronta. Falta só carregar em enviar.", true);
  });
})();
