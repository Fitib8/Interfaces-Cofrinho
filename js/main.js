/* ==========================================================
   Cofrinho 2.0 — JavaScript puro (sem bibliotecas)
   Módulos: acessibilidade, carrossel, glossário (abas+busca),
   calculadora, formulário de contato e login.
   ========================================================== */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const root = document.documentElement;
  const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

  /* ---------------------------------------------------------
     1. ACESSIBILIDADE (tema, fonte, contraste, animações)
     --------------------------------------------------------- */
  const KEY = "cofrinho-a11y";
  const DEFAULTS = { theme: null, scale: 1, contrast: false, dyslexia: false, motion: true };

  function load() {
    try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(KEY) || "{}")); }
    catch (e) { return Object.assign({}, DEFAULTS); }
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  const state = load();
  if (!state.theme) state.theme = root.dataset.theme || "light";

  function apply() {
    root.dataset.theme = state.theme;
    if (state.contrast) root.dataset.contrast = "high"; else delete root.dataset.contrast;
    if (state.dyslexia) root.dataset.dyslexia = "on"; else delete root.dataset.dyslexia;
    if (state.motion === false) root.dataset.motion = "off"; else delete root.dataset.motion;
    root.style.setProperty("--font-scale", state.scale);

    const themeBtn = $("#themeToggle");
    if (themeBtn) {
      themeBtn.textContent = state.theme === "dark" ? "☀️" : "🌙";
      themeBtn.setAttribute("aria-pressed", String(state.theme === "dark"));
    }
    const set = (id, v) => { const el = $(id); if (el) el.checked = v; };
    set("#optDark", state.theme === "dark");
    set("#optContrast", state.contrast);
    set("#optDyslexia", state.dyslexia);
    set("#optMotion", state.motion === false);
    save(state);
  }

  function initA11y() {
    const toggle = $("#a11yToggle"), panel = $("#a11yPanel");
    if (!toggle || !panel) return;

    toggle.addEventListener("click", () => {
      const open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      if (open) $("#optDark").focus();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !panel.hidden) {
        panel.hidden = true; toggle.setAttribute("aria-expanded", "false"); toggle.focus();
      }
    });

    $("#themeToggle").addEventListener("click", () => { state.theme = state.theme === "dark" ? "light" : "dark"; apply(); });
    $("#optDark").addEventListener("change", (e) => { state.theme = e.target.checked ? "dark" : "light"; apply(); });
    $("#optContrast").addEventListener("change", (e) => { state.contrast = e.target.checked; apply(); });
    $("#optDyslexia").addEventListener("change", (e) => { state.dyslexia = e.target.checked; apply(); });
    $("#optMotion").addEventListener("change", (e) => { state.motion = !e.target.checked; apply(); stopAutoplayIfOff(); });

    const clamp = (v) => Math.min(1.6, Math.max(0.85, Math.round(v * 100) / 100));
    $("#fontUp").addEventListener("click", () => { state.scale = clamp(state.scale + 0.1); apply(); });
    $("#fontDown").addEventListener("click", () => { state.scale = clamp(state.scale - 0.1); apply(); });
    $("#fontReset").addEventListener("click", () => { state.scale = 1; apply(); });
    $("#a11yReset").addEventListener("click", () => {
      Object.assign(state, DEFAULTS, { theme: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light" });
      apply();
    });
    apply();
  }

  /* ---------------------------------------------------------
     2. CARROSSEL (acessível: pausar, setas, teclado)
     --------------------------------------------------------- */
  let timer = null, autoplayOn = true, current = 0;
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches || state.motion === false;
  function stopAutoplayIfOff() { if (reduceMotion()) stopAuto(); }
  function stopAuto() { clearInterval(timer); timer = null; autoplayOn = false; syncPlayBtn(); }
  function syncPlayBtn() {
    const b = $("#playPause"); if (!b) return;
    b.textContent = autoplayOn ? "⏸" : "▶";
    b.setAttribute("aria-pressed", String(!autoplayOn));
    b.setAttribute("aria-label", autoplayOn ? "Pausar rotação automática" : "Retomar rotação automática");
  }

  function initCarousel() {
    const track = $("#carouselTrack"); if (!track) return;
    const slides = $$(".slide", track);
    const dotsBox = $("#dots");

    slides.forEach((_, i) => {
      const d = document.createElement("button");
      d.type = "button"; d.className = "dot";
      d.setAttribute("aria-label", `Ir para o slide ${i + 1}`);
      d.addEventListener("click", () => go(i, true));
      dotsBox.appendChild(d);
    });
    const dots = $$(".dot", dotsBox);

    function go(i, user) {
      current = (i + slides.length) % slides.length;
      track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((d, k) => d.setAttribute("aria-current", String(k === current)));
      slides.forEach((s, k) => s.setAttribute("aria-hidden", String(k !== current)));
      if (user && autoplayOn) restart();
    }
    function restart() { clearInterval(timer); timer = setInterval(() => go(current + 1), 6000); }

    $("#prevSlide").addEventListener("click", () => go(current - 1, true));
    $("#nextSlide").addEventListener("click", () => go(current + 1, true));
    $("#playPause").addEventListener("click", () => {
      if (autoplayOn) stopAuto(); else { autoplayOn = true; restart(); syncPlayBtn(); }
    });
    $("#carousel").addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") go(current - 1, true);
      if (e.key === "ArrowRight") go(current + 1, true);
    });
    // Pausa ao focar/passar o mouse (WCAG 2.2.2)
    const c = $("#carousel");
    c.addEventListener("mouseenter", () => { if (autoplayOn) clearInterval(timer); });
    c.addEventListener("mouseleave", () => { if (autoplayOn) restart(); });
    c.addEventListener("focusin", () => { if (autoplayOn) clearInterval(timer); });
    c.addEventListener("focusout", () => { if (autoplayOn) restart(); });

    go(0);
    if (reduceMotion()) { autoplayOn = false; } else { restart(); }
    syncPlayBtn();
  }

  /* ---------------------------------------------------------
     3. GLOSSÁRIO — abas + pesquisa
     --------------------------------------------------------- */
  const TERMS = [
    { t: "Orçamento", c: "Básico", i: "🧾", d: "Plano que organiza quanto entra e quanto sai do seu dinheiro no mês." },
    { t: "Mesada", c: "Básico", i: "💵", d: "Valor recebido regularmente. Com ela dá para treinar planejamento e metas." },
    { t: "Reserva de emergência", c: "Poupar", i: "🛟", d: "Dinheiro guardado para imprevistos, como um celular quebrado, sem precisar pedir emprestado." },
    { t: "Poupança", c: "Poupar", i: "🐷", d: "Aplicação simples e segura, boa para começar a guardar." },
    { t: "Meta financeira", c: "Poupar", i: "🎯", d: "Objetivo com valor e prazo. Exemplo: juntar R$ 600 em 6 meses." },
    { t: "Juros compostos", c: "Investir", i: "📈", d: "Juros que rendem sobre o valor guardado e também sobre os juros anteriores. É o “juros sobre juros”." },
    { t: "Renda fixa", c: "Investir", i: "🏦", d: "Tipo de investimento com regras de rendimento conhecidas desde o início, como o CDB." },
    { t: "Inflação", c: "Básico", i: "🛒", d: "Aumento geral dos preços. Faz o mesmo dinheiro comprar menos com o tempo." },
    { t: "Crédito", c: "Dívidas", i: "💳", d: "Dinheiro emprestado que será pago depois, quase sempre com juros." },
    { t: "Juros do cartão", c: "Dívidas", i: "⚠️", d: "Cobrança alta sobre quem não paga a fatura inteira. Por isso, evite o parcelamento do rotativo." },
    { t: "Juros simples", c: "Investir", i: "➕", d: "Juros calculados sempre sobre o valor inicial, sem render sobre os juros anteriores. No longo prazo, rendem menos que os compostos." },
    { t: "CDB", c: "Investir", i: "📄", d: "Certificado de Depósito Bancário: você empresta dinheiro ao banco e recebe de volta com juros no prazo combinado. É um tipo de renda fixa." },
    { t: "Parcelamento", c: "Dívidas", i: "🧮", d: "Dividir uma compra em prestações. Confira se há juros: parcelar sem juros pode compensar, com juros o total sai mais caro." }
  ];
  const CATS = ["Tudo", "Básico", "Poupar", "Investir", "Dívidas"];

  function initGlossary() {
    const grid = $("#glossGrid"); if (!grid) return;
    const tabs = $("#tabs"), search = $("#busca"), count = $("#resultCount"), empty = $("#emptyMsg");
    let cat = "Tudo";

    CATS.forEach((name, idx) => {
      const b = document.createElement("button");
      b.type = "button"; b.setAttribute("role", "tab");
      b.id = "tab-" + name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      b.setAttribute("aria-selected", String(idx === 0));
      b.setAttribute("aria-controls", "glossGrid");
      b.tabIndex = idx === 0 ? 0 : -1;
      b.textContent = name;
      b.addEventListener("click", () => select(name));
      tabs.appendChild(b);
    });

    // Navegação por setas entre abas (padrão WAI-ARIA)
    tabs.addEventListener("keydown", (e) => {
      const list = $$('[role="tab"]', tabs);
      const i = list.indexOf(document.activeElement);
      if (i < 0) return;
      let n = null;
      if (e.key === "ArrowRight") n = (i + 1) % list.length;
      if (e.key === "ArrowLeft") n = (i - 1 + list.length) % list.length;
      if (e.key === "Home") n = 0;
      if (e.key === "End") n = list.length - 1;
      if (n !== null) { e.preventDefault(); list[n].focus(); select(CATS[n]); }
    });

    function select(name) {
      cat = name;
      $$('[role="tab"]', tabs).forEach((b) => {
        const on = b.textContent === name;
        b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1;
        if (on) grid.setAttribute("aria-labelledby", b.id);
      });
      render();
    }

    const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    function render() {
      const q = norm(search.value.trim());
      const list = TERMS.filter((x) => (cat === "Tudo" || x.c === cat) && (!q || norm(x.t + " " + x.d).includes(q)));
      grid.innerHTML = "";
      list.forEach((x) => {
        const a = document.createElement("article"); a.className = "card";
        a.innerHTML = `<span class="icon" aria-hidden="true">${x.i}</span><span class="tag">${x.c}</span><h3>${x.t}</h3><p>${x.d}</p>`;
        grid.appendChild(a);
      });
      empty.hidden = list.length > 0;
      count.textContent = `${list.length} ${list.length === 1 ? "termo encontrado" : "termos encontrados"}`;
    }
    search.addEventListener("input", render);
    render();
  }

  /* ---------------------------------------------------------
     4. CALCULADORA DE JUROS COMPOSTOS
     VF = P(1+i)^n + A·[((1+i)^n − 1) / i]
     --------------------------------------------------------- */
  function initCalc() {
    const form = $("#calcForm"); if (!form) return;
    const err = $("#calcErro");

    function calc() {
      const P = parseFloat($("#cInicial").value) || 0;
      const A = parseFloat($("#cMensal").value) || 0;
      const i = (parseFloat($("#cTaxa").value) || 0) / 100;
      const n = parseInt($("#cMeses").value, 10);

      if (!(n >= 1 && n <= 600)) { err.textContent = "Informe um prazo entre 1 e 600 meses."; return; }
      if (P < 0 || A < 0 || i < 0) { err.textContent = "Os valores não podem ser negativos."; return; }
      err.textContent = "";

      const f = Math.pow(1 + i, n);
      const total = P * f + (i === 0 ? A * n : A * ((f - 1) / i));
      const invested = P + A * n;
      const juros = total - invested;

      $("#rTotal").textContent = brl.format(total);
      $("#rInv").textContent = brl.format(invested);
      $("#rJur").textContent = brl.format(juros);
      const pctInv = total > 0 ? (invested / total) * 100 : 100;
      $("#barInv").style.width = pctInv.toFixed(1) + "%";
      $("#barInt").style.width = (100 - pctInv).toFixed(1) + "%";
      $("#rBar").setAttribute("aria-label",
        `${pctInv.toFixed(0)}% do total é o que você guardou e ${(100 - pctInv).toFixed(0)}% são juros`);
    }
    form.addEventListener("submit", (e) => { e.preventDefault(); calc(); });
    $$("input", form).forEach((el) => el.addEventListener("input", calc));
    calc();
  }

  /* ---------------------------------------------------------
     5. FORMULÁRIO DE CONTATO (validação acessível)
     --------------------------------------------------------- */
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  function fieldError(input, errEl, msg) {
    errEl.textContent = msg || "";
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    return !msg;
  }

  function initContact() {
    const form = $("#contactForm"); if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const n = $("#nome"), m = $("#email"), g = $("#msg");
      const r = [
        fieldError(n, $("#nomeErr"), n.value.trim().length < 2 ? "Digite seu nome." : ""),
        fieldError(m, $("#emailErr"), !emailOk(m.value.trim()) ? "Digite um e-mail válido, como nome@email.com." : ""),
        fieldError(g, $("#msgErr"), g.value.trim().length < 10 ? "A mensagem precisa ter ao menos 10 caracteres." : "")
      ];
      if (r.every(Boolean)) {
        $("#contactOk").hidden = false; form.reset();
      } else {
        $("#contactOk").hidden = true;
        [n, m, g].find((x) => x.getAttribute("aria-invalid") === "true").focus();
      }
    });
  }

  /* ---------------------------------------------------------
     6. LOGIN (simulado — nada é enviado nem guardado além do nome)
     --------------------------------------------------------- */
  function initLogin() {
    const form = $("#loginForm"); if (!form) return;
    const pw = $("#lSenha"), show = $("#showPw");
    show.addEventListener("click", () => {
      const vis = pw.type === "password";
      pw.type = vis ? "text" : "password";
      show.setAttribute("aria-pressed", String(vis));
      show.setAttribute("aria-label", vis ? "Ocultar senha" : "Mostrar senha");
    });
    $("#forgot").addEventListener("click", (e) => {
      e.preventDefault();
      const ok = $("#loginOk"); ok.hidden = false;
      ok.textContent = "Demonstração: em um site real enviaríamos um link de recuperação para o seu e-mail.";
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const em = $("#lEmail");
      const a = fieldError(em, $("#lEmailErr"), !emailOk(em.value.trim()) ? "Digite um e-mail válido." : "");
      const b = fieldError(pw, $("#lSenhaErr"), pw.value.length < 6 ? "A senha precisa ter 6 ou mais caracteres." : "");
      if (!(a && b)) { (a ? pw : em).focus(); return; }
      const cadastro = findUser(em.value.trim());
      const nome = cadastro ? cadastro.nome : em.value.split("@")[0];
      try { if ($("#lembrar").checked) localStorage.setItem("cofrinho-user", nome); else localStorage.removeItem("cofrinho-user"); } catch (x) {}
      const ok = $("#loginOk"); ok.hidden = false;
      ok.textContent = `Bem-vindo(a), ${nome}! (login simulado)`;
    });
  }

  /* ---------------------------------------------------------
     7. CADASTRO (simulado) + abas Entrar/Cadastrar
     Guarda só nome e e-mail no navegador. A senha NUNCA é salva.
     --------------------------------------------------------- */
  const USERS_KEY = "cofrinho-usuarios";
  function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); } catch (e) { return []; }
  }
  function findUser(email) {
    return getUsers().find((u) => u.email === email.toLowerCase());
  }

  function initAuthTabs() {
    const tabs = $("#authTabs"); if (!tabs) return;
    const map = { "tab-entrar": "painel-entrar", "tab-cadastrar": "painel-cadastrar" };
    const list = $$('[role="tab"]', tabs);

    function show(id) {
      list.forEach((t) => {
        const on = t.id === id;
        t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
        $("#" + map[t.id]).hidden = !on;
      });
    }
    list.forEach((t) => t.addEventListener("click", () => show(t.id)));
    tabs.addEventListener("keydown", (e) => {
      const i = list.indexOf(document.activeElement); if (i < 0) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const n = list[(i + (e.key === "ArrowRight" ? 1 : list.length - 1)) % list.length];
        n.focus(); show(n.id);
      }
    });
    if (location.hash === "#cadastro") show("tab-cadastrar");
    initSignup(show);
  }

  function initSignup(show) {
    const form = $("#signupForm"); if (!form) return;
    const senha = $("#sSenha"), forca = $("#forca");

    senha.addEventListener("input", () => {
      const v = senha.value;
      let pts = 0;
      if (v.length >= 6) pts++;
      if (v.length >= 10) pts++;
      if (/[A-Z]/.test(v) && /[a-z]/.test(v)) pts++;
      if (/\d/.test(v)) pts++;
      if (/[^A-Za-z0-9]/.test(v)) pts++;
      forca.textContent = !v ? "" : pts <= 2 ? "Força: fraca" : pts <= 3 ? "Força: média" : "Força: forte";
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = $("#sNome"), email = $("#sEmail"), s2 = $("#sSenha2"), ok = $("#sAceite");
      const emailVal = email.value.trim();
      const existe = emailOk(emailVal) && findUser(emailVal);
      const checks = [
        [nome, $("#sNomeErr"), nome.value.trim().length < 2 ? "Digite seu nome." : ""],
        [email, $("#sEmailErr"), !emailOk(emailVal) ? "Digite um e-mail válido." : existe ? "Este e-mail já está cadastrado. Use a aba Entrar." : ""],
        [senha, $("#sSenhaErr"), senha.value.length < 6 ? "A senha precisa ter 6 ou mais caracteres." : ""],
        [s2, $("#sSenha2Err"), s2.value !== senha.value || !s2.value ? "As senhas não são iguais." : ""],
        [ok, $("#sAceiteErr"), !ok.checked ? "Marque a caixa para continuar." : ""],
      ];
      const results = checks.map(([i, er, msg]) => fieldError(i, er, msg));
      if (!results.every(Boolean)) { checks[results.indexOf(false)][0].focus(); return; }

      const users = getUsers();
      users.push({ nome: nome.value.trim(), email: emailVal.toLowerCase() }); // sem senha!
      try { localStorage.setItem(USERS_KEY, JSON.stringify(users)); } catch (x) {}

      const box = $("#signupOk"); box.hidden = false;
      box.textContent = `Conta criada, ${nome.value.trim()}! (simulação) Agora entre na aba "Entrar".`;
      const pre = emailVal; form.reset(); forca.textContent = "";
      show("tab-entrar"); $("#lEmail").value = pre; $("#lSenha").focus();
    });
  }

  /* ---------------------------------------------------------
     9. QUIZ FINANCEIRO
     --------------------------------------------------------- */
  const QUIZ = [
    { q: "Você recebeu R$ 100 de mesada e quer guardar 10%. Quanto guardar?", o: ["R$ 1", "R$ 25", "R$ 10"], c: 2, e: "10% de R$ 100 é R$ 10. Guardar antes de gastar é o hábito “pague-se primeiro”." },
    { q: "O que é uma reserva de emergência?", o: ["Dinheiro separado para uma viagem", "Dinheiro guardado para imprevistos", "Um investimento de alto risco"], c: 1, e: "A reserva de emergência cobre imprevistos, como um celular quebrado, sem precisar pedir emprestado." },
    { q: "O que são juros compostos?", o: ["Juros que rendem sobre o valor guardado e também sobre os juros anteriores", "Juros que nunca mudam", "Uma taxa cobrada para abrir conta"], c: 0, e: "Nos juros compostos, os juros entram na conta e passam a render também: é o “juros sobre juros”." },
    { q: "O que é inflação?", o: ["A queda dos preços", "O aumento do salário", "O aumento geral dos preços"], c: 2, e: "Com a inflação, o mesmo dinheiro compra menos coisas com o passar do tempo." },
    { q: "Antes de parcelar uma compra, o que é mais importante conferir?", o: ["A cor do produto", "Se há juros e qual o valor total a pagar", "A opinião de um amigo"], c: 1, e: "Parcelas com juros deixam a compra mais cara. Compare o total pago com o preço à vista." }
  ];

  function initQuiz() {
    const form = $("#quizForm"); if (!form) return;
    const box = $("#quizBox"), err = $("#quizErro"), res = $("#quizResult");

    QUIZ.forEach((item, qi) => {
      const fs = document.createElement("fieldset"); fs.className = "quiz-q";
      const lg = document.createElement("legend"); lg.textContent = `${qi + 1}. ${item.q}`; fs.appendChild(lg);
      item.o.forEach((txt, oi) => {
        const lb = document.createElement("label"); lb.className = "quiz-opt";
        const inp = document.createElement("input"); inp.type = "radio"; inp.name = "q" + qi; inp.value = String(oi);
        lb.appendChild(inp); lb.appendChild(document.createTextNode(txt)); fs.appendChild(lb);
      });
      box.appendChild(fs);
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const answers = QUIZ.map((_, qi) => { const s = form.querySelector(`input[name="q${qi}"]:checked`); return s ? Number(s.value) : null; });
      const faltam = answers.filter((a) => a === null).length;
      if (faltam) { err.textContent = `Responda todas as perguntas (faltam ${faltam}).`; return; }
      err.textContent = "";
      const pontos = answers.filter((a, i) => a === QUIZ[i].c).length;
      const nivel = pontos === 5 ? "Mandou muito bem!" : pontos >= 3 ? "Está no caminho certo!" : "Vale reler os cartões e o glossário.";
      const itens = QUIZ.map((it, i) => `<li><strong>${answers[i] === it.c ? "✔ Acertou" : "✖ Errou"}:</strong> ${it.e}</li>`).join("");
      res.innerHTML = `<strong>Você acertou ${pontos} de ${QUIZ.length}. ${nivel}</strong><ol class="quiz-result-list">${itens}</ol>`;
      res.hidden = false; res.focus();
    });

    $("#quizReset").addEventListener("click", () => {
      form.reset(); err.textContent = ""; res.hidden = true; res.innerHTML = "";
      const first = form.querySelector("input"); if (first) first.focus();
    });
  }

  /* ---------------------------------------------------------
     8. BOTÃO "VOLTAR AO TOPO"
     --------------------------------------------------------- */
  function initToTop() {
    const btn = $("#toTop"); if (!btn) return;
    const toggle = () => { btn.hidden = window.scrollY < 600; };
    window.addEventListener("scroll", toggle, { passive: true });
    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });
      const brand = $(".brand"); if (brand) brand.focus({ preventScroll: true });
    });
    toggle();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initA11y(); initCarousel(); initGlossary(); initCalc(); initContact(); initLogin(); initAuthTabs(); initToTop(); initQuiz();
  });
})();
