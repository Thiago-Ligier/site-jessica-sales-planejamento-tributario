/* ==========================================================
   Jessica Sales | Planejamento Tributário
   Scripts compartilhados (Home + Landing Pages)
   ========================================================== */
(function () {
  "use strict";

  var WHATS_NUMERO = "5511947863575";
  var brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  var pct = new Intl.NumberFormat("pt-BR", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 });

  function linkWhats(texto) {
    return "https://wa.me/" + WHATS_NUMERO + "?text=" + encodeURIComponent(texto);
  }

  /* ---------- Header: fundo ao rolar ---------- */
  var header = document.querySelector(".header");
  function aoRolar() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 30);
    var ctaMobile = document.querySelector(".cta-mobile");
    if (ctaMobile) ctaMobile.classList.toggle("visivel", window.scrollY > window.innerHeight * 0.7);
  }
  window.addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector(".menu-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var aberto = document.body.classList.toggle("menu-aberto");
      toggle.setAttribute("aria-expanded", aberto ? "true" : "false");
    });
    document.querySelectorAll(".nav a").forEach(function (link) {
      link.addEventListener("click", function () {
        document.body.classList.remove("menu-aberto");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Revelar ao rolar ---------- */
  var revelar = document.querySelectorAll(".revelar");
  if ("IntersectionObserver" in window) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("visivel");
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revelar.forEach(function (el) { obs.observe(el); });
  } else {
    revelar.forEach(function (el) { el.classList.add("visivel"); });
  }

  /* ---------- Contadores animados ---------- */
  function animarContador(el) {
    var alvo = parseFloat(el.getAttribute("data-contar"));
    var prefixo = el.getAttribute("data-prefixo") || "";
    var sufixo = el.getAttribute("data-sufixo") || "";
    var casas = parseInt(el.getAttribute("data-casas") || "0", 10);
    var duracao = 1600;
    var inicio = null;
    function passo(ts) {
      if (!inicio) inicio = ts;
      var p = Math.min((ts - inicio) / duracao, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var valor = (alvo * eased).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
      el.textContent = prefixo + valor + sufixo;
      if (p < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }
  var contadores = document.querySelectorAll("[data-contar]");
  if ("IntersectionObserver" in window) {
    var obsC = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) {
          animarContador(e.target);
          obsC.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    contadores.forEach(function (el) { obsC.observe(el); });
  }

  /* ---------- Balão do WhatsApp flutuante ---------- */
  var whatsFlut = document.querySelector(".whats-flutuante");
  if (whatsFlut) {
    setTimeout(function () { whatsFlut.classList.add("mostrar-balao"); }, 4000);
    setTimeout(function () { whatsFlut.classList.remove("mostrar-balao"); }, 12000);
  }

  /* ---------- FAQ: abre um por vez ---------- */
  var faqs = document.querySelectorAll(".faq details");
  faqs.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* ---------- Ano no rodapé ---------- */
  document.querySelectorAll("[data-ano]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Utilitário do range ---------- */
  function pintarRange(input) {
    var min = parseFloat(input.min), max = parseFloat(input.max), v = parseFloat(input.value);
    input.style.setProperty("--pct", ((v - min) / (max - min)) * 100 + "%");
  }

  /* ==========================================================
     SIMULADOR — MERCADO DIGITAL
     Pessoa Física (Carnê-Leão + INSS autônomo)
     x Pessoa Jurídica no Simples Nacional (Anexo III via Fator R)
     Parâmetros de referência — simulação ilustrativa.
     ========================================================== */
  var TETO_INSS = 8157.41;

  function irMensal(base, rendaBruta) {
    var faixas = [
      [2428.80, 0, 0],
      [2826.65, 0.075, 182.16],
      [3751.05, 0.15, 394.16],
      [4664.68, 0.225, 675.49],
      [Infinity, 0.275, 908.73]
    ];
    var ir = 0;
    for (var i = 0; i < faixas.length; i++) {
      if (base <= faixas[i][0]) { ir = base * faixas[i][1] - faixas[i][2]; break; }
    }
    // Redutor (isenção até R$ 5 mil e redução gradual até R$ 7.350)
    if (rendaBruta <= 5000) ir = 0;
    else if (rendaBruta <= 7350) ir = ir - (978.62 - 0.133145 * rendaBruta);
    return Math.max(0, ir);
  }

  function dasAnexoIII(rbt12) {
    var faixas = [
      [180000, 0.06, 0],
      [360000, 0.112, 9360],
      [720000, 0.135, 17640],
      [1800000, 0.16, 35640],
      [3600000, 0.21, 125640],
      [4800000, 0.33, 648000]
    ];
    for (var i = 0; i < faixas.length; i++) {
      if (rbt12 <= faixas[i][0]) return (rbt12 * faixas[i][1] - faixas[i][2]) / rbt12;
    }
    return 0.33;
  }

  function simularDigital(fat) {
    // Pessoa Física
    var inssPF = Math.min(fat, TETO_INSS) * 0.2;
    var irPF = irMensal(fat - inssPF, fat);
    var totalPF = inssPF + irPF;

    // Pessoa Jurídica — Simples Nacional, Anexo III (Fator R ≥ 28%)
    var aliqDAS = dasAnexoIII(fat * 12);
    var das = fat * aliqDAS;
    var proLabore = fat * 0.28;
    var inssPJ = Math.min(proLabore, TETO_INSS) * 0.11;
    var irPJ = irMensal(proLabore - inssPJ, proLabore);
    var totalPJ = das + inssPJ + irPJ;

    return { totalPF: totalPF, totalPJ: totalPJ, economia: totalPF - totalPJ };
  }

  var simDigital = document.getElementById("sim-digital");
  if (simDigital) {
    var range = document.getElementById("faturamento");
    var el = function (id) { return document.getElementById(id); };
    var cta = el("sim-digital-cta");

    var atualizar = function () {
      var fat = parseFloat(range.value);
      var r = simularDigital(fat);
      pintarRange(range);
      el("faturamento-valor").textContent = brl.format(fat);
      el("pf-valor").textContent = brl.format(r.totalPF) + "/mês";
      el("pj-valor").textContent = brl.format(r.totalPJ) + "/mês";
      el("pf-aliq").textContent = pct.format(r.totalPF / fat) + " do faturamento";
      el("pj-aliq").textContent = pct.format(r.totalPJ / fat) + " do faturamento";
      el("pf-barra").style.width = "100%";
      el("pj-barra").style.width = Math.max(6, (r.totalPJ / r.totalPF) * 100) + "%";
      el("eco-anual").textContent = brl.format(r.economia * 12);
      el("eco-mensal").textContent = brl.format(r.economia);
      if (cta) {
        cta.href = linkWhats(
          "Olá, Jessica! Fiz a simulação no site: faturo cerca de " + brl.format(fat) +
          "/mês no digital e quero entender como pagar menos imposto de forma legal."
        );
      }
    };
    range.addEventListener("input", atualizar);
    atualizar();
  }

  /* ==========================================================
     SIMULADOR — CRIPTOATIVOS
     Custo de regularizar por conta própria (multa de mora 20%)
     x ser autuado pela Receita (multa de ofício 75%).
     Juros pela Selic — taxa média de referência.
     ========================================================== */
  var simCripto = document.getElementById("sim-cripto");
  if (simCripto) {
    var rLucro = document.getElementById("lucro");
    var rAnos = document.getElementById("anos");
    var $ = function (id) { return document.getElementById(id); };
    var ctaC = $("sim-cripto-cta");
    var SELIC = 0.12;

    var atualizarC = function () {
      var lucro = parseFloat(rLucro.value);
      var anos = parseFloat(rAnos.value);
      pintarRange(rLucro);
      pintarRange(rAnos);

      var imposto = lucro * 0.15;
      var juros = imposto * SELIC * anos;
      var agora = imposto + imposto * 0.2 + juros;
      var autuado = imposto + imposto * 0.75 + juros;

      $("lucro-valor").textContent = brl.format(lucro);
      $("anos-valor").textContent = anos + (anos > 1 ? " anos" : " ano");
      $("imp-valor").textContent = brl.format(imposto);
      $("agora-valor").textContent = brl.format(agora);
      $("autuado-valor").textContent = brl.format(autuado);
      $("imp-barra").style.width = (imposto / autuado) * 100 + "%";
      $("agora-barra").style.width = (agora / autuado) * 100 + "%";
      $("autuado-barra").style.width = "100%";
      $("dif-valor").textContent = brl.format(autuado - agora);
      $("dif-pct").textContent = "+" + Math.round(((autuado - imposto) / imposto) * 100) + "%";
      if (ctaC) {
        ctaC.href = linkWhats(
          "Olá, Jessica! Fiz a simulação no site: tenho cerca de " + brl.format(lucro) +
          " em ganhos com cripto para regularizar e quero resolver antes da Receita."
        );
      }
    };
    rLucro.addEventListener("input", atualizarC);
    rAnos.addEventListener("input", atualizarC);
    atualizarC();
  }
})();
