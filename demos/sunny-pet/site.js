(function(){
  document.documentElement.classList.add("js");
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lenis = null;
  function scrollToY(y, immediate){
    if (lenis) { lenis.scrollTo(y, { immediate: !!immediate, force: true }); return; }
    if (immediate) {
      /* salto seco: sem isso o scroll-behavior:smooth do CSS anima
         a troca de página e briga com a view transition */
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, y);
      requestAnimationFrame(function(){ document.documentElement.style.scrollBehavior = ""; });
    } else window.scrollTo(0, y);
  }
  function scrollToEl(el){
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -86, duration: 1.15 });
    else el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
  }
  var WA = "https://wa.me/5599981561710?text=";
  var check = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round"><path d="m4 12.5 5 5L20 6.5"/></svg>';
  var paw = '<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="31" rx="9.5" ry="7.6"/><ellipse cx="10.5" cy="22" rx="4" ry="5.4"/><ellipse cx="17.5" cy="14.5" rx="4.2" ry="5.8"/><ellipse cx="30.5" cy="14.5" rx="4.2" ry="5.8"/><ellipse cx="37.5" cy="22" rx="4" ry="5.4"/></svg>';

  /* marquee */
  var items = ["Clínica 24 horas","Consultas","Laboratório","Cirurgias","Estética pet","Vacinas","Pet shop","Entrega na cidade","Preço popular"];
  var set = items.map(function(t){ return "<span>" + t + "</span>" + paw; }).join("");
  document.getElementById("mq-track").innerHTML =
    '<div class="mq-set">' + set + '</div><div class="mq-set">' + set + "</div>";

  /* header sombra ao rolar */
  var header = document.getElementById("site-header");
  function onScroll(){ header.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* reveal */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.04 });
    document.querySelectorAll(".reveal").forEach(function(el){ io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function(el){ el.classList.add("in"); });
  }

  /* serviços: cada card abre a página do serviço (#servico/...) */
  var services = {
    "consultas": {
      tag: "Clínica veterinária 24h",
      title: "Consultas",
      lead: "Do check-up de rotina à urgência de madrugada: a equipe da Sunny Pet avalia seu pet com calma, escuta você, explica tudo sem \u201Cveterinarês\u201D e monta o melhor plano de cuidado — a qualquer hora do dia ou da noite.",
      facts: ["Atendimento 24 horas", "Todos os dias da semana", "Preço popular"],
      img: "assets/clinica2.webp", pos: ["48%", "36%"],
      alt: "Veterinária examinando um golden retriever ao lado da tutora",
      caption: "Avaliação completa, com você do lado",
      stepsSub: "É assim que a consulta acontece, do primeiro olá à saída com tudo explicado:",
      steps: [
        ["A gente escuta você", "Você conta o que percebeu no pet: apetite, comportamento, sintomas e há quanto tempo começou. Ninguém conhece seu amiguinho melhor que você."],
        ["Exame completo", "O veterinário examina o pet dos focinhos à ponta do rabo: peso, temperatura, coração, pulmões, boca, pele e barriguinha."],
        ["Exames, se precisar", "Se for necessário investigar mais, o laboratório fica na própria clínica — sem peregrinar pela cidade com o pet doente."],
        ["Plano de cuidado", "Você sai sabendo o diagnóstico, o tratamento e os cuidados em casa, com tudo explicado com calma e sem pressa."]
      ],
      includes: ["Avaliação veterinária completa", "Orientação sobre alimentação e rotina", "Pedido de exames quando necessário", "Acompanhamento de filhotes, adultos e idosos"],
      when: ["Check-up de rotina e prevenção", "Pet apático, sem apetite ou com comportamento diferente", "Vômitos, diarreia, coceira ou qualquer sintoma novo", "Urgência a qualquer hora — a clínica é 24h"],
      before: ["Anote os sintomas e quando começaram", "Traga a carteirinha de vacinação, se tiver", "Conte quais remédios o pet já usa"],
      cta: "Agendar consulta",
      ctaTitle: "Seu pet está precisando de uma consulta?",
      ctaImg: "assets/cta-hamster.webp", ctaAlt: "Hamsterzinho de cerâmica dourado segurando uma sementinha, sentado olhando para a câmera",
      msg: "Olá, Sunny Pet! Quero agendar uma consulta para o meu pet. Quais horários vocês têm?",
      booking: "uma consulta"
    },
    "vacinas": {
      tag: "Prevenção e carteirinha em dia",
      title: "Vacinas",
      lead: "Vacina é a proteção mais simples e mais importante que o seu pet pode ter. Na Sunny Pet, a gente confere a carteirinha, monta o protocolo certo para a idade e o estilo de vida dele e aplica com todo o cuidado — é rapidinho.",
      facts: ["Protocolo por idade", "Carteirinha atualizada", "Orientação da próxima dose"],
      img: "assets/vacina.jpg", pos: ["56%", "42%"],
      alt: "Veterinário aplicando vacina num golden retriever enquanto a tutora acompanha",
      caption: "Picadinha rápida, proteção longa",
      stepsSub: "Da conferência da carteirinha ao registro da dose, é assim que funciona:",
      steps: [
        ["Conferência da carteirinha", "A equipe olha o histórico do pet e identifica quais vacinas estão em dia e quais estão faltando ou vencidas."],
        ["Avaliação antes da dose", "Antes de vacinar, o pet passa por uma avaliação rápida para garantir que ele está bem e pode receber a vacina naquele dia."],
        ["Aplicação com cuidado", "A aplicação é rápida e feita com contenção gentil, para o pet ficar tranquilo — a maioria nem percebe a picadinha."],
        ["Registro e próxima dose", "A dose é registrada na carteirinha e você sai sabendo exatamente quando voltar para o reforço."]
      ],
      includes: ["Conferência completa da carteirinha", "Avaliação do pet antes da aplicação", "Vacina indicada para idade e estilo de vida", "Registro da dose e data do reforço"],
      when: ["Filhote começando o protocolo de vacinas", "Reforço anual vencido ou perto de vencer", "Pet adotado sem histórico conhecido", "Antes de viagens, creche ou hotelzinho"],
      before: ["Traga a carteirinha de vacinação", "Conte se o pet está comendo e se comportando bem", "Avise se ele já teve reação a alguma vacina"],
      cta: "Agendar vacina",
      ctaTitle: "A carteirinha do seu pet está em dia?",
      ctaImg: "assets/cta-cachorrinho.webp", ctaAlt: "Cachorrinho de cerâmica creme e dourado, de coleira laranja, sentado olhando para a câmera",
      msg: "Olá, Sunny Pet! Quero agendar a vacina do meu pet. Vocês conferem a carteirinha e me passam os horários?",
      booking: "vacina"
    },
    "laboratorio": {
      tag: "Diagnóstico rápido",
      title: "Laboratório de exames",
      lead: "Diagnóstico rápido é tratamento certo. Com laboratório na própria clínica, você descobre o que o seu pet tem sem rodar laboratórios da cidade — e o tratamento já começa no mesmo lugar, com a mesma equipe.",
      facts: ["Laboratório na clínica", "Check-ups preventivos", "Resultado explicado com calma"],
      img: "assets/laboratorio.webp", pos: ["46%", "38%"],
      alt: "Profissional analisando uma amostra no microscópio do laboratório da clínica",
      caption: "Investigação séria, sem sair da clínica",
      stepsSub: "Do pedido do exame à explicação do resultado, o caminho é este:",
      steps: [
        ["Pedido do exame", "A partir da consulta, o veterinário indica quais exames fazem sentido para investigar os sintomas ou fazer o check-up."],
        ["Coleta com cuidado", "A coleta é feita na clínica, com contenção gentil e o mínimo de estresse para o seu pet."],
        ["Análise no laboratório", "A amostra é analisada no laboratório da Sunny Pet, sem depender de terceiros para começar a investigar."],
        ["Resultado e conduta", "Com o resultado em mãos, a equipe explica o que ele significa e qual é o próximo passo do tratamento."]
      ],
      includes: ["Exames para investigar sintomas", "Check-ups preventivos por idade", "Apoio ao diagnóstico de doenças", "Explicação do resultado sem enrolação"],
      when: ["Sintomas que precisam de investigação", "Check-up preventivo, principalmente em pets idosos", "Antes de cirurgias e procedimentos", "Acompanhamento de tratamentos em andamento"],
      before: ["Pergunte no WhatsApp se o exame precisa de jejum", "Conte quais remédios o pet está usando", "Traga exames anteriores, se tiver"],
      cta: "Pedir um exame",
      ctaTitle: "Precisa investigar a saúde do seu pet?",
      ctaImg: "assets/cta-coelhinho.webp", ctaAlt: "Coelhinho de cerâmica branquinho, de orelhas levantadas, sentado olhando para a câmera",
      msg: "Olá, Sunny Pet! Preciso fazer um exame no meu pet. Como funciona e quais horários estão disponíveis?",
      booking: "um exame"
    },
    "cirurgias": {
      tag: "Cuidado completo, do pré ao pós",
      title: "Cirurgias",
      lead: "Quando o pet precisa de cirurgia, o que o tutor mais quer é confiança. Na Sunny Pet, o cuidado vai da avaliação e dos exames pré-operatórios ao acompanhamento da recuperação — tudo sob o mesmo teto, com a equipe que você já conhece.",
      facts: ["Avaliação prévia", "Exames pré-operatórios", "Acompanhamento do pós"],
      img: "assets/cuidado.jpg", pos: ["42%", "38%"],
      alt: "Veterinária segurando com carinho o rostinho de um golden retriever",
      caption: "Confiança em cada etapa",
      stepsSub: "Nenhuma cirurgia começa no centro cirúrgico — ela começa com avaliação e preparo:",
      steps: [
        ["Avaliação do caso", "O veterinário avalia o pet, entende a necessidade da cirurgia e explica para você como o procedimento funciona."],
        ["Exames pré-operatórios", "Exames no laboratório da clínica confirmam que o pet está apto e ajudam a equipe a planejar tudo com segurança."],
        ["Preparo e procedimento", "Você recebe as orientações de preparo — como o jejum — e, no dia, o pet é acompanhado de perto durante todo o procedimento."],
        ["Recuperação e pós", "Depois, a equipe acompanha a recuperação e você sai com as orientações claras de cuidado em casa e retorno."]
      ],
      includes: ["Avaliação veterinária do caso", "Exames pré-operatórios no local", "Orientações de preparo antes do dia", "Acompanhamento e orientações do pós-operatório"],
      when: ["Indicação veterinária após consulta e exames", "Castração e procedimentos programados", "Casos que precisam de avaliação urgente", "Quando você quer uma segunda opinião com calma"],
      before: ["Siga o jejum exatamente como a equipe orientar", "Traga exames e lista de remédios do pet", "Prepare um cantinho tranquilo para a recuperação"],
      cta: "Falar sobre cirurgia",
      ctaTitle: "Seu pet pode precisar de cirurgia?",
      ctaImg: "assets/cta-gatinho-cinza.webp", ctaAlt: "Gatinho de cerâmica cinza tigrado, sentado olhando para a câmera",
      msg: "Olá, Sunny Pet! Meu pet pode precisar de cirurgia e quero uma avaliação. Como funciona?",
      booking: "uma avaliação para cirurgia"
    },
    "banho-e-tosa": {
      tag: "Estética pet · dia de spa",
      title: "Banho & tosa",
      lead: "Aqui o banho é tratado como spa: cachorrinho na banheira, espuma caprichada, produto certo para cada pelagem e tosa do jeitinho que você pediu. Você agenda pelo WhatsApp, sem fila no balcão, e busca seu pet limpo, cheiroso e pronto para o abraço.",
      facts: ["Banho adequado à pelagem", "Tosa higiênica e da raça", "Agendamento no WhatsApp"],
      img: "assets/banho-poodle-antes.webp", pos: ["50%", "34%"],
      alt: "Poodle marrom sorrindo na banheira, com espuma na cabecinha e muita espuma ao redor, sobre fundo claro",
      caption: "Espuma, carinho e cheirinho bom",
      stepsSub: "É assim que o dia de spa do seu pet acontece, da chegada ao abraço final:",
      steps: [
        ["Chegada e avaliação", "A equipe conhece seu pet, observa pele, pelagem e temperamento, e combina com você o tipo de banho e de tosa."],
        ["Banho na banheira", "Água na temperatura certa, produto adequado ao tipo de pele e pelagem e massagem com espuma — do jeitinho que ele merece."],
        ["Secagem e escovação", "Secagem completa e escovação para deixar a pelagem soltinha, macia e sem nós."],
        ["Tosa e acabamento", "Tosa higiênica ou da raça, do seu jeito, com o toque final daquele cheirinho que dura dias. Pronto para o abraço!"]
      ],
      includes: ["Banho com produto para cada pelagem", "Secagem e escovação completas", "Tosa higiênica e tosa da raça", "Acabamento cheiroso de spa"],
      when: ["Pet com cheirinho de quem brincou demais", "Pelagem com nós ou precisando de manutenção", "Antes de passeio, visita ou foto em família", "Rotina de higiene para pele e pelo saudáveis"],
      before: ["Avise se a pele do pet é sensível ou tem alergia", "Conte se ele tem nós, medo de secador ou é agitado", "Combine o estilo de tosa que você quer"],
      cta: "Agendar banho & tosa",
      ctaTitle: "Bora deixar seu pet cheiroso?",
      ctaImg: "assets/cta-poodle.webp", ctaAlt: "Poodlezinho de cerâmica marrom claro, de gravatinha laranja, sentado olhando para a câmera",
      msg: "Olá, Sunny Pet! Quero agendar banho e tosa para o meu pet. Quais horários estão disponíveis?",
      booking: "banho e tosa"
    },
    "pet-shop": {
      tag: "Pet shop completo · entrega",
      title: "Pet shop & entrega",
      lead: "As melhores rações, acessórios e produtos de higiene para o seu amiguinho — na loja, na Av. Dorgival Pinheiro de Sousa, ou entregues na sua casa, em Imperatriz. Acabou a ração? É só chamar no WhatsApp.",
      facts: ["Rações e nutrição", "Acessórios e higiene", "Entrega na cidade"],
      img: "assets/loja.webp", pos: ["50%", "42%"],
      alt: "Golden retriever sorrindo no corredor do pet shop, entre prateleiras de rações",
      caption: "Tudo para o seu pet, num só lugar",
      stepsSub: "Pedir é simples — você nem precisa sair de casa:",
      steps: [
        ["Você chama no WhatsApp", "Conta o que o seu pet precisa: ração, petisco, acessório ou produto de higiene, com porte e idade dele."],
        ["A equipe confirma", "A Sunny Pet confirma disponibilidade, opções e valores, e ajuda você a escolher o produto certo."],
        ["Separação do pedido", "Seu pedido é separado com cuidado, conferido item a item."],
        ["Entrega ou retirada", "Você recebe em casa, em Imperatriz, ou retira na loja no horário combinado."]
      ],
      includes: ["Rações para cada fase do pet", "Acessórios, brinquedos e coleiras", "Produtos de higiene e cuidado", "Entrega pedindo pelo WhatsApp"],
      when: ["Ração acabando no pote", "Filhote novo em casa precisando de tudo", "Troca de ração por idade ou porte", "Reposição de higiene e petiscos"],
      before: ["Informe idade, porte e peso aproximado do pet", "Conte se ele tem alguma restrição alimentar", "Passe o bairro para a equipe confirmar a entrega"],
      cta: "Pedir produtos",
      ctaTitle: "Acabou alguma coisa do seu pet?",
      ctaImg: "assets/cta-calopsita.webp", ctaAlt: "Calopsita de cerâmica amarelinha, de topete levantado e bochechas laranja, olhando para a câmera",
      msg: "Olá, Sunny Pet! Quero pedir produtos para o meu pet com entrega. Vocês me passam as opções e valores?",
      booking: "produtos"
    }
  };
  var svcOrder = Object.keys(services);
  /* de quem é o bichinho do verso em cada serviço (sempre em dupla) */
  var ctaPar = {
    "vacinas": "banho-e-tosa", "banho-e-tosa": "vacinas",
    "consultas": "laboratorio", "laboratorio": "consultas",
    "cirurgias": "pet-shop", "pet-shop": "cirurgias"
  };
  svcOrder.forEach(function(k){ var i = new Image(); i.src = services[k].img; var j = new Image(); j.src = services[k].ctaImg; });

  var detailEl = document.getElementById("service-detail");
  var homeTitle = document.title;
  function el(id){ return document.getElementById(id); }
  function listHTML(items){
    return items.map(function(i){ return "<li>" + check + "<span>" + i + "</span></li>"; }).join("");
  }
  function renderService(key){
    var s = services[key];
    el("d-crumb").textContent = s.title;
    el("d-tag").textContent = s.tag;
    el("d-title").textContent = s.title;
    el("d-lead").textContent = s.lead;
    el("d-facts").innerHTML = s.facts.map(function(f){ return "<li>" + f + "</li>"; }).join("");
    var img = el("d-img");
    img.src = s.img; img.alt = s.alt;
    el("d-frame").style.setProperty("--fx", s.pos[0]);
    el("d-frame").style.setProperty("--fy", s.pos[1]);
    el("d-caption").textContent = s.caption;
    el("d-steps-sub").textContent = s.stepsSub;
    el("d-steps").innerHTML = s.steps.map(function(st, i){
      return '<div class="proc-step"><span class="n">' + (i + 1) + "</span><h4>" + st[0] + "</h4><p>" + st[1] + "</p></div>";
    }).join("");
    el("d-includes").innerHTML = listHTML(s.includes);
    el("d-when").innerHTML = listHTML(s.when);
    el("d-before").innerHTML = listHTML(s.before);
    el("d-cta-title").textContent = s.ctaTitle;
    var ctaImg = el("d-cta-img");
    ctaImg.src = s.ctaImg; ctaImg.alt = s.ctaAlt;
    var ctaArt = el("d-cta-art");
    var par = services[ctaPar[key]], ctaImg2 = el("d-cta-img2");
    ctaImg2.src = par.ctaImg; ctaImg2.alt = par.ctaAlt;
    ctaArt.classList.remove("flipped");
    ctaArt.style.animation = "none"; void ctaArt.offsetWidth; ctaArt.style.animation = "";
    el("d-wa").href = WA + encodeURIComponent(s.msg);
    el("d-wa2").href = WA + encodeURIComponent(s.msg);
    el("d-wa-label").textContent = s.cta;
    el("d-wa2-label").textContent = s.cta;
    el("d-book").setAttribute("data-booking", s.booking);
    var start = svcOrder.indexOf(key);
    var others = [1, 2, 3].map(function(n){ return svcOrder[(start + n) % svcOrder.length]; });
    el("d-others").innerHTML = others.map(function(k){
      var o = services[k];
      return '<a class="other-card" href="#servico/' + k + '" aria-label="' + o.title + ' — ver como funciona" style="--fx:' + o.pos[0] + ";--fy:" + o.pos[1] + '">' +
        '<span class="ph"><span class="ph-zoom"><img class="photo-grade" src="' + o.img + '" alt="' + o.alt + '" loading="lazy"></span></span>' +
        '<span class="txt"><span class="other-meta"><h4>' + o.title + '</h4>' +
        '<span class="other-tag">' + o.tag + '</span></span>' +
        '<svg class="paw-mark" viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="31" rx="9.5" ry="7.6"/><ellipse cx="10.5" cy="22" rx="4" ry="5.4"/><ellipse cx="17.5" cy="14.5" rx="4.2" ry="5.8"/><ellipse cx="30.5" cy="14.5" rx="4.2" ry="5.8"/><ellipse cx="37.5" cy="22" rx="4" ry="5.4"/></svg>' +
        '<span class="go" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round"><path d="M7 17 17 7M9 7h8v8"/></svg></span></span></a>';
    }).join("");
    document.title = s.title + " — Sunny Pet · Clínica Veterinária 24h em Imperatriz";
  }
  var homeScrollY = 0, homeHash = "#servicos", currentServiceKey = null;
  function openService(key){
    if (detailEl.hidden) { homeScrollY = window.scrollY; }
    currentServiceKey = key;
    renderService(key);
    detailEl.hidden = false;
    document.body.classList.add("detail-open");
    scrollToY(0, true);
    if (lenis) lenis.resize();
    el("d-title").focus({ preventScroll: true });
  }
  function closeService(hash){
    if (detailEl.hidden) return;
    detailEl.hidden = true;
    document.body.classList.remove("detail-open");
    document.title = homeTitle;
    var id = (hash || "").replace("#", "");
    /* Voltar restaura a posição exata de onde a pessoa saiu da home;
       link de seção (ex.: montar agendamento) rola até a seção. */
    var restore = (!id || id === "servicos");
    var target = (!restore && id !== "topo") ? document.getElementById(id) : null;
    if (lenis) lenis.resize();
    if (restore) scrollToY(homeScrollY, true);
    else if (target) scrollToEl(target);
    else scrollToY(0, true);
  }
  /* view transition: a foto do cartão voa e vira a foto da página
     interna (e volta voando no Voltar); sem suporte, troca direta */
  function cardImgFor(key){
    var a = document.querySelector('.svc-grid a[href="#servico/' + key + '"]');
    return a ? a.querySelector("img") : null;
  }
  function transitionTo(apply, sourceImg, getTargetImg){
    if (!document.startViewTransition || prefersReduced) { apply(); return; }
    if (sourceImg) sourceImg.classList.add("vt-photo");
    var targetImg = null;
    var vt = document.startViewTransition(function(){
      apply();
      if (sourceImg) sourceImg.classList.remove("vt-photo");
      targetImg = getTargetImg ? getTargetImg() : null;
      if (targetImg) targetImg.classList.add("vt-photo");
    });
    function cleanup(){ if (targetImg) targetImg.classList.remove("vt-photo"); }
    if (vt.finished && vt.finished.then) vt.finished.then(cleanup, cleanup);
    if (vt.ready && vt.ready.catch) vt.ready.catch(function(){});
  }
  var routeInit = true;
  function route(){
    var m = window.location.hash.match(/^#servico\/([a-z-]+)$/);
    var apply = function(){
      if (m && services[m[1]]) openService(m[1]);
      else closeService(window.location.hash);
    };
    var stateChanges = (m && services[m[1]]) || !detailEl.hidden;
    if (routeInit || !stateChanges) { apply(); routeInit = false; return; }
    if (m && services[m[1]]) {
      transitionTo(apply, cardImgFor(m[1]), function(){ return el("d-img"); });
    } else {
      var key = currentServiceKey;
      transitionTo(apply, el("d-img"), function(){ return cardImgFor(key); });
    }
  }
  window.addEventListener("hashchange", route);
  route();

  /* cliques em âncoras: serviço abre com a foto voando; seção rola
     com a inércia do smooth scroll; sair da página interna também
     passa pela view transition */
  document.addEventListener("click", function(e){
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var hash = a.getAttribute("href");
    if (!hash || hash.length < 2) return;
    var m = hash.match(/^#servico\/([a-z-]+)$/);
    if (m && services[m[1]]) {
      if (!document.startViewTransition || prefersReduced) return;
      e.preventDefault();
      var srcImg = a.querySelector("img");
      transitionTo(function(){
        history.pushState(null, "", hash);
        openService(m[1]);
      }, srcImg, function(){ return el("d-img"); });
      return;
    }
    if (!detailEl.hidden) {
      if (!document.startViewTransition || prefersReduced) return;
      e.preventDefault();
      var key = currentServiceKey;
      transitionTo(function(){
        history.pushState(null, "", hash);
        closeService(hash);
      }, el("d-img"), function(){ return hash === "#servicos" ? cardImgFor(key) : null; });
      return;
    }
    if (lenis) {
      var target = document.getElementById(hash.slice(1));
      if (target) {
        e.preventDefault();
        history.pushState(null, "", hash);
        if (hash === "#topo") lenis.scrollTo(0, { duration: 1.15 });
        else scrollToEl(target);
      }
    }
  });

  /* montador de agendamento */
  var state = { pet: "cachorro", petPhrase: "meu cachorro", servico: "uma consulta", periodo: "pela manhã" };
  var nameInput = document.getElementById("pet-name");
  var preview = document.getElementById("msg-preview");
  var bookingWa = document.getElementById("booking-wa");

  function bookingMessage(){
    var name = nameInput.value.trim();
    var who = name ? (state.petPhrase + ", o(a) " + name) : state.petPhrase;
    if (state.servico === "produtos") {
      return "Olá, Sunny Pet! Quero pedir produtos para " + who + " com entrega, de preferência " + state.periodo + ". Vocês me passam as opções e valores?";
    }
    return "Olá, Sunny Pet! Quero agendar " + state.servico + " para " + who + ", de preferência " + state.periodo + ". Quais horários vocês têm disponíveis?";
  }
  var bubbleEl = document.querySelector(".chat-bubble");
  var firstRefresh = true;
  function refreshBooking(){
    var msg = bookingMessage();
    if (preview.textContent !== msg) {
      preview.textContent = msg;
      if (!firstRefresh) {
        bubbleEl.classList.remove("pop");
        void bubbleEl.offsetWidth;
        bubbleEl.classList.add("pop");
      }
    }
    firstRefresh = false;
    bookingWa.href = WA + encodeURIComponent(msg);
  }
  /* fotinha fofa sobre a prévia da mensagem, trocando conforme o pet */
  var PET_PHOTOS = {
    cachorro: { key: "cachorro", tag: "Cachorro", phrase: "meu cachorro" },
    gato: { key: "gato", tag: "Gato", phrase: "meu gato" }
  };
  var chatPet = document.getElementById("chat-pet");
  var chatPetImgs = chatPet.querySelectorAll("[data-pet-photo]");
  var chatPetPaw = document.getElementById("chat-pet-paw");
  var chatPetTag = document.getElementById("chat-pet-tag");
  /* decodifica todas as fotinhas já na abertura da página: no clique,
     a troca é só acender a foto certa, sem esperar baixar/decodificar */
  chatPetImgs.forEach(function(img){
    if (img.decode) img.decode().catch(function(){});
  });
  function setPetPhoto(info){
    var key = info ? info.key : null;
    chatPetImgs.forEach(function(img){
      img.classList.toggle("active", img.getAttribute("data-pet-photo") === key);
    });
    chatPetPaw.hidden = !!key;
    chatPetTag.textContent = info ? info.tag : "Meu pet";
    chatPet.classList.remove("swap");
    void chatPet.offsetWidth;
    chatPet.classList.add("swap");
  }
  chatPet.addEventListener("animationend", function(){ chatPet.classList.remove("swap"); });

  /* quadradinho do "Outro": abre pertinho do botão, some ao marcar */
  var petPicker = document.getElementById("pet-picker");
  var petPop = document.getElementById("pet-pop");
  var outroBtn = document.getElementById("pet-outro-btn");
  var outroLabel = document.getElementById("pet-outro-label");
  var otherInput = document.getElementById("pet-other-input");
  var outroChosen = null;
  function openPetPop(){
    petPop.hidden = false;
    petPop.classList.remove("open");
    void petPop.offsetWidth;
    petPop.classList.add("open");
    outroBtn.setAttribute("aria-expanded", "true");
  }
  function closePetPop(){
    petPop.hidden = true;
    petPop.classList.remove("open");
    outroBtn.setAttribute("aria-expanded", "false");
  }
  function markPetButtons(activeBtn){
    document.querySelectorAll('[data-group="pet"] button').forEach(function(b){
      b.setAttribute("aria-pressed", b === activeBtn ? "true" : "false");
    });
  }
  function chooseOutro(info){
    outroChosen = info;
    state.pet = info.pet;
    state.petPhrase = info.phrase;
    outroLabel.textContent = info.tag;
    markPetButtons(outroBtn);
    setPetPhoto(info);
    closePetPop();
    refreshBooking();
    outroBtn.focus();
  }
  petPop.querySelectorAll(".pet-opt").forEach(function(opt){
    opt.addEventListener("click", function(){
      chooseOutro({
        pet: opt.getAttribute("data-pet"),
        phrase: opt.getAttribute("data-phrase"),
        tag: opt.getAttribute("data-tag"),
        key: opt.getAttribute("data-pet")
      });
    });
  });
  function confirmTypedPet(){
    var typed = otherInput.value.trim();
    if (!typed) { otherInput.focus(); return; }
    var label = typed.charAt(0).toUpperCase() + typed.slice(1);
    chooseOutro({ pet: "outro pet", phrase: "meu pet (" + typed.toLowerCase() + ")", tag: label, key: null });
  }
  document.getElementById("pet-other-ok").addEventListener("click", confirmTypedPet);
  otherInput.addEventListener("keydown", function(e){
    if (e.key === "Enter") { e.preventDefault(); confirmTypedPet(); }
  });
  document.addEventListener("pointerdown", function(e){
    if (!petPop.hidden && !petPicker.contains(e.target)) closePetPop();
  });
  document.addEventListener("keydown", function(e){
    if (e.key === "Escape" && !petPop.hidden) { closePetPop(); outroBtn.focus(); }
  });

  document.querySelectorAll(".seg").forEach(function(group){
    var key = group.getAttribute("data-group");
    group.querySelectorAll("button").forEach(function(btn){
      btn.addEventListener("click", function(){
        if (key === "pet") {
          if (btn === outroBtn) {
            markPetButtons(outroBtn);
            if (outroChosen) {
              state.pet = outroChosen.pet;
              state.petPhrase = outroChosen.phrase;
              setPetPhoto(outroChosen);
            } else {
              state.pet = "outro pet";
              state.petPhrase = "meu pet";
            }
            if (petPop.hidden) openPetPop(); else closePetPop();
            refreshBooking();
            return;
          }
          closePetPop();
          outroLabel.textContent = "Outro";
          outroChosen = null;
          markPetButtons(btn);
          state.pet = btn.getAttribute("data-val");
          state.petPhrase = PET_PHOTOS[state.pet].phrase;
          setPetPhoto(PET_PHOTOS[state.pet]);
          refreshBooking();
          return;
        }
        group.querySelectorAll("button").forEach(function(b){ b.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", "true");
        state[key] = btn.getAttribute("data-val");
        refreshBooking();
      });
    });
  });
  nameInput.addEventListener("input", refreshBooking);
  document.querySelectorAll("[data-booking]").forEach(function(link){
    link.addEventListener("click", function(){
      var val = link.getAttribute("data-booking");
      document.querySelectorAll('[data-group="servico"] button').forEach(function(btn){
        if (btn.getAttribute("data-val") === val) btn.click();
      });
    });
  });
  document.getElementById("booking-form").addEventListener("submit", function(e){ e.preventDefault(); });
  refreshBooking();

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* entrada em cascata */
  [".steps .step", ".contact-grid .contact-card", ".svc-grid .svc-card", ".checks li"].forEach(function(sel){
    document.querySelectorAll(sel).forEach(function(el, i){
      el.classList.add("reveal");
      el.style.setProperty("--d", (i * 0.1) + "s");
      if ("IntersectionObserver" in window) io.observe(el); else el.classList.add("in");
    });
  });

  /* barra de progresso */
  var progress = document.getElementById("progress");
  function onProgress(){
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", onProgress, { passive: true });
  window.addEventListener("resize", onProgress);
  onProgress();

  /* números contando */
  function countUp(el){
    var target = parseFloat(el.getAttribute("data-count"));
    var dec = parseInt(el.getAttribute("data-dec") || "0", 10);
    if (reduced) return;
    var start = null, dur = 1400;
    function frame(ts){
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(dec).replace(".", ",");
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = target.toFixed(dec).replace(".", ",");
    }
    requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window) {
    var ioNum = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { countUp(e.target); ioNum.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    document.querySelectorAll(".num[data-count]").forEach(function(el){ ioNum.observe(el); });
  }

  /* patinha do banho & tosa: vira no próprio eixo sozinha, mostrando a
     poodle marrom no banho (antes) de um lado e prontinho de
     gravatinha e roupinha (depois) do outro — sem botão e sem clique, no notebook e no
     celular (pedido expresso do dono: gira também com a economia de
     movimento/bateria do celular ligada, igual à faixa de serviços).
     O selinho fica fora da parte que vira e só troca o texto no meio
     da virada, então nunca aparece espelhado. Só gira com ela na tela. */
  var pawFlip = document.getElementById("paw-flip");
  var pawCaption = document.getElementById("paw-caption");
  if (pawFlip) {
    var pawVisible = false;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function(entries){
        entries.forEach(function(e){ pawVisible = e.isIntersecting; });
      }, { threshold: 0.15 }).observe(pawFlip);
    } else pawVisible = true;
    setInterval(function(){
      if (!pawVisible) return;
      pawFlip.classList.toggle("flipped");
      var depois = pawFlip.classList.contains("flipped");
      if (pawCaption) {
        setTimeout(function(){
          pawCaption.textContent = depois ? "Depois do banho" : "Antes do banho";
        }, 700);
      }
    }, 3200);
  }

  /* giro do bichinho na página do serviço: mesmo ritmo da patinha,
     só enquanto está na tela */
  (function(){
    var flip = document.getElementById("d-cta-art"), visible = false;
    if (!flip) return;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function(entries){
        entries.forEach(function(e){ visible = e.isIntersecting; });
      }, { threshold: 0.3 }).observe(flip);
    } else visible = true;
    setInterval(function(){
      if (visible && !detailEl.hidden) flip.classList.toggle("flipped");
    }, 3200);
  })();

  /* card do gatinho na página principal: gira passando por TODOS os
     bichinhos do site, um por volta. A face escondida recebe o
     próximo, e só vira quando a imagem já está pronta */
  (function(){
    var flip = document.getElementById("h-cta-art");
    if (!flip) return;
    var faces = [document.getElementById("h-cta-a"), document.getElementById("h-cta-b")];
    var bichos = [{ src: faces[0].getAttribute("src"), alt: faces[0].alt }];
    ["vacinas","pet-shop","laboratorio","cirurgias","banho-e-tosa","consultas"].forEach(function(k){
      bichos.push({ src: services[k].ctaImg, alt: services[k].ctaAlt });
    });
    var atual = 0, frente = 0, visible = false, pronto = false;
    function preparar(){
      var n = bichos[(atual + 1) % bichos.length], img = faces[1 - frente];
      pronto = false;
      img.src = n.src; img.alt = n.alt;
      var ok = function(){ pronto = true; };
      if (img.decode) img.decode().then(ok, ok); else ok();
    }
    preparar();
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function(entries){
        entries.forEach(function(e){ visible = e.isIntersecting; });
      }, { threshold: 0.3 }).observe(flip);
    } else visible = true;
    setInterval(function(){
      if (!visible || !pronto || document.hidden) return;
      flip.classList.toggle("flipped");
      frente = 1 - frente;
      atual = (atual + 1) % bichos.length;
      pronto = false;
      setTimeout(preparar, 1500);
    }, 3200);
  })();

  /* barra "Todos os serviços": quando o rodapé chega, ela para logo
     acima dele em vez de passar por cima dos textos */
  (function(){
    var bar = document.querySelector(".detail-top"), foot = document.querySelector("footer.site");
    if (!bar || !foot) return;
    var ticking = false;
    function update(){
      ticking = false;
      if (detailEl.hidden) return;
      var cs = getComputedStyle(bar);
      var base = window.innerHeight - parseFloat(cs.bottom) - parseFloat(cs.marginBottom);
      var over = base - (foot.getBoundingClientRect().top - 22);
      bar.style.setProperty("--park", Math.max(0, over).toFixed(1) + "px");
    }
    function request(){
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    window.addEventListener("load", request);
    new MutationObserver(request).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    request();
  })();

  /* parallax suave da capa (mouse) */
  var heroVisual = document.querySelector(".hero-visual");
  if (finePointer && !reduced && heroVisual) {
    var tx = 0, ty = 0, cx = 0, cy = 0, rafId = null;
    function lerp(){
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      heroVisual.style.setProperty("--px", cx.toFixed(3));
      heroVisual.style.setProperty("--py", cy.toFixed(3));
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) rafId = requestAnimationFrame(lerp);
      else rafId = null;
    }
    document.querySelector(".hero").addEventListener("pointermove", function(e){
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!rafId) rafId = requestAnimationFrame(lerp);
    });
  }

  /* inclinação sutil das fotos das seções */
  if (finePointer && !reduced) {
    document.querySelectorAll(".split-media .frame").forEach(function(frame){
      frame.addEventListener("pointermove", function(e){
        var r = frame.getBoundingClientRect();
        var rx = ((e.clientY - r.top) / r.height - 0.5) * -4;
        var ry = ((e.clientX - r.left) / r.width - 0.5) * 5;
        frame.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
      });
      frame.addEventListener("pointerleave", function(){ frame.style.transform = ""; });
    });
  }

  /* patinhas decorativas pelo site inteiro: muitas delas (20 por
     seção, pequenas), surgindo e sumindo num ciclo bem rápido
     (4–7s na prática), sempre atrás do conteúdo — quando uma some,
     outra já está aparecendo em outro canto */
  (function(){
    var spots = [
      [5,12,24,-18],[88,9,19,16],[13,74,21,12],[93,66,26,-14],
      [45,5,16,20],[69,89,22,-10],[27,40,17,-22],[81,36,18,24],
      [58,18,14,-12],[8,46,15,10],[96,24,16,-20],[36,88,19,14],
      [64,58,14,8],[18,24,14,-8],[22,62,13,18],[76,74,15,-16],
      [52,34,12,10],[33,16,13,-20],[88,48,13,12],[12,88,14,-10],
      [3,30,15,-12],[97,84,17,18],[40,66,13,-18],[60,44,12,14],
      [24,8,14,10],[74,22,13,-8],[16,54,12,20],[84,92,15,-20]
    ];
    var zones = document.querySelectorAll(".hero, main > section, footer.site");
    zones.forEach(function(zone, zi){
      var isFooter = zone.tagName === "FOOTER";
      spots.forEach(function(sp, i){
        var el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        el.setAttribute("viewBox", "0 0 48 48");
        el.setAttribute("aria-hidden", "true");
        el.setAttribute("class", "paw-drift" + (isFooter ? " light" : ((i + zi) % 3 === 0 ? " navy" : "")));
        el.innerHTML = '<ellipse cx="24" cy="31" rx="9.5" ry="7.6"/><ellipse cx="10.5" cy="22" rx="4" ry="5.4"/><ellipse cx="17.5" cy="14.5" rx="4.2" ry="5.8"/><ellipse cx="30.5" cy="14.5" rx="4.2" ry="5.8"/><ellipse cx="37.5" cy="22" rx="4" ry="5.4"/>';
        /* patinha perto da borda direita é ancorada pela direita,
           para nunca vazar da tela no celular */
        if (sp[0] > 88) el.style.right = (100 - sp[0]) + "%";
        else el.style.left = sp[0] + "%";
        el.style.top = sp[1] + "%";
        el.style.width = sp[2] + "px";
        el.style.setProperty("--rot", sp[3] + "deg");
        el.style.setProperty("--dur", (7 + ((i * 1.37 + zi * 1.91) % 4.5)).toFixed(1) + "s");
        el.style.setProperty("--delay", (-((i * 0.61 + zi * 0.83) % 5)).toFixed(1) + "s");
        if (isFooter) el.style.setProperty("--peak", ".07");
        zone.appendChild(el);
      });
    });
    /* e dentro dos cards grandes (CTA de cada serviço, seção do
       calico, agendamento, números e card azul do interior):
       pouquinhas, pequenas e sutis, surgindo e sumindo atrás do
       conteúdo, no mesmo ciclo rápido */
    var innerSpots = [
      [6,16,22,-16],[92,12,19,14],[14,84,18,18],[86,80,21,-12],
      [48,8,15,-20],[58,90,16,12],[30,52,14,-8]
    ];
    document.querySelectorAll(".detail-cta,.cta-final,.booking,.stats-band,.info-navy").forEach(function(card, ci){
      var light = card.classList.contains("detail-cta") || card.classList.contains("cta-final") || card.classList.contains("info-navy");
      innerSpots.forEach(function(sp, i){
        var el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        el.setAttribute("viewBox", "0 0 48 48");
        el.setAttribute("aria-hidden", "true");
        el.setAttribute("class", "paw-drift" + (light ? " light" : ""));
        el.innerHTML = '<ellipse cx="24" cy="31" rx="9.5" ry="7.6"/><ellipse cx="10.5" cy="22" rx="4" ry="5.4"/><ellipse cx="17.5" cy="14.5" rx="4.2" ry="5.8"/><ellipse cx="30.5" cy="14.5" rx="4.2" ry="5.8"/><ellipse cx="37.5" cy="22" rx="4" ry="5.4"/>';
        if (sp[0] > 88) el.style.right = (100 - sp[0]) + "%";
        else el.style.left = sp[0] + "%";
        el.style.top = sp[1] + "%";
        el.style.width = sp[2] + "px";
        el.style.setProperty("--rot", sp[3] + "deg");
        el.style.setProperty("--dur", (6.4 + ((i * 1.13 + ci * 1.71) % 3.6)).toFixed(1) + "s");
        el.style.setProperty("--delay", (-((i * 0.73 + ci * 0.97) % 5)).toFixed(1) + "s");
        el.style.setProperty("--peak", light ? ".15" : ".16");
        card.appendChild(el);
      });
    });
  })();

  /* ===== regras novas (lições do Ateliê, adaptadas ao pet) ===== */

  /* faixa de serviços: gira sozinha e dá para arrastar para ir mais
     rápido; ao soltar, retoma o giro. Roda igual no celular. */
  (function(){
    var mq = document.querySelector(".marquee");
    var track = document.getElementById("mq-track");
    if (!mq || !track) return;
    mq.classList.add("mq-js");
    var offset = 0, vel = 0, dragging = false, lastX = 0, lastT = 0, half = 0;
    function measure(){ half = track.scrollWidth / 2; }
    measure();
    window.addEventListener("resize", measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    var SPEED = 34; /* px/s: giro calmo, premium */
    var prev = performance.now();
    function frame(now){
      var dt = Math.min((now - prev) / 1000, 0.05); prev = now;
      if (!dragging && !document.hidden) {
        offset -= SPEED * dt + vel * dt;
        vel *= Math.pow(0.12, dt); /* inércia do arrasto desacelera */
        if (Math.abs(vel) < 2) vel = 0;
      }
      if (half > 0) { offset = ((offset % half) + half) % half; }
      track.style.transform = "translate3d(" + (-offset).toFixed(1) + "px,0,0)";
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    mq.addEventListener("pointerdown", function(e){
      dragging = true; vel = 0; lastX = e.clientX; lastT = performance.now();
      mq.classList.add("dragging");
      if (mq.setPointerCapture) { try { mq.setPointerCapture(e.pointerId); } catch(_){} }
    });
    mq.addEventListener("pointermove", function(e){
      if (!dragging) return;
      var now = performance.now(), dx = e.clientX - lastX;
      offset -= dx;
      var dt = Math.max(now - lastT, 1);
      vel = -(dx / dt) * 1000;
      lastX = e.clientX; lastT = now;
    });
    function endDrag(){
      if (!dragging) return;
      dragging = false; mq.classList.remove("dragging");
      vel = Math.max(-1400, Math.min(1400, vel));
    }
    mq.addEventListener("pointerup", endDrag);
    mq.addEventListener("pointercancel", endDrag);
  })();

  /* preto-e-branco ganhando cor conforme a rolagem aproxima a foto
     (clínica 24h e banho & tosa), igual no celular e no notebook */
  (function(){
    if (reduced) return;
    var els = Array.prototype.slice.call(document.querySelectorAll(".colorize"));
    if (!els.length) return;
    var ticking = false;
    function update(){
      ticking = false;
      var vh = window.innerHeight || 1;
      els.forEach(function(el){
        var r = el.getBoundingClientRect();
        var p = (vh * 0.94 - r.top) / (vh * 0.58);
        p = Math.max(0, Math.min(1, p));
        el.style.setProperty("--col", p.toFixed(3));
      });
    }
    function request(){
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    update();
  })();

  /* botão flutuante do WhatsApp sai da frente dos cartões de serviço,
     do agendamento, do contato e da página de serviço. No celular ele
     também fica escondido na abertura e só aparece depois que as
     estatísticas da capa já subiram para fora da zona dele — nunca
     fica sobre as estatísticas nem cobre a terceira coluna. Ao voltar
     para o topo, ele se esconde de novo. */
  (function(){
    var btn = document.querySelector(".float-wa");
    if (!btn) return;
    var stats = document.querySelector(".hero-stats");
    var zones = ["servicos", "agendar", "contato"].map(function(id){
      return document.getElementById(id);
    }).filter(Boolean);
    var inZone = new Set();
    function statsClear(){
      if (!stats || window.innerWidth > 820) return true;
      /* as estatísticas precisam estar acima do botão (com folga
         para a barra inferior do aparelho) ou já fora da tela */
      return stats.getBoundingClientRect().bottom <= window.innerHeight - 168;
    }
    function updateWa(){
      var show = inZone.size === 0 &&
        !document.body.classList.contains("detail-open") && statsClear();
      btn.classList.toggle("tucked", !show);
      document.body.classList.toggle("wa-live", show);
    }
    if ("IntersectionObserver" in window) {
      var ioWa = new IntersectionObserver(function(entries){
        entries.forEach(function(e){
          if (e.isIntersecting) inZone.add(e.target); else inZone.delete(e.target);
        });
        updateWa();
      }, { threshold: 0.12 });
      zones.forEach(function(z){ ioWa.observe(z); });
    }
    new MutationObserver(updateWa)
      .observe(document.body, { attributes: true, attributeFilter: ["class"] });
    var ticking = false;
    function request(){
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(function(){ ticking = false; updateWa(); });
      }
    }
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    updateWa();
  })();

  /* ===== 1 · smooth scroll com inércia (Lenis) =====
     desliza com peso e desacelera macio, no notebook e no celular;
     sem a biblioteca ou com reduced-motion, fica a rolagem nativa */
  if (window.Lenis && !prefersReduced) {
    lenis = new window.Lenis({
      lerp: 0.09,
      smoothWheel: true,
      syncTouch: true,
      syncTouchLerp: 0.09,
      touchInertiaMultiplier: 16
    });
    var lenisRaf = function(time){ lenis.raf(time); requestAnimationFrame(lenisRaf); };
    requestAnimationFrame(lenisRaf);
  }

  /* ===== 2 · texto revelado por máscara, linha por linha ===== */
  (function(){
    if (prefersReduced) return;
    var headings = document.querySelectorAll(
      ".hero h1, .sec-head h2, .split h2, .stats-band h2, .booking h2, .faq-side h2, .cta-final h2");
    function collect(node, wrappers, out, mergeHl){
      node.childNodes.forEach(function(child){
        if (child.nodeType === 3) {
          child.textContent.split(/\s+/).filter(Boolean).forEach(function(w){
            var prev = out[out.length - 1];
            if (prev && /^[,.;:!?%\])]/.test(w)) { prev.word += w; return; }
            var inHl = wrappers.some(function(x){ return x.classList && x.classList.contains("hl"); });
            if (mergeHl && inHl && prev && prev.inHl) { prev.word += " " + w; return; }
            out.push({ word: w, wrappers: wrappers, inHl: inHl });
          });
        } else if (child.nodeType === 1 && child.tagName.toLowerCase() !== "svg") {
          collect(child, wrappers.concat([child]), out, mergeHl);
        }
      });
    }
    function splitLines(el){
      if (el.dataset.maskSplit) return;
      var tokens = [];
      collect(el, [], tokens, el.tagName === "H1");
      if (!tokens.length) return;
      el.dataset.maskSplit = "1";
      el.classList.add("mask-split");
      el.setAttribute("aria-label", tokens.map(function(t){ return t.word; }).join(" "));
      el.innerHTML = "";
      var wordEls = tokens.map(function(t, i){
        var span = document.createElement("span");
        span.style.display = "inline-block";
        var host = span;
        t.wrappers.forEach(function(w){
          var clone = w.cloneNode(false);
          clone.removeAttribute("id");
          host.appendChild(clone);
          host = clone;
        });
        host.textContent = t.word;
        el.appendChild(span);
        if (i < tokens.length - 1) el.appendChild(document.createTextNode(" "));
        return span;
      });
      var lines = [], currentTop = null;
      wordEls.forEach(function(w){
        var top = w.offsetTop;
        if (currentTop === null || Math.abs(top - currentTop) > 4) {
          lines.push([]);
          currentTop = top;
        }
        lines[lines.length - 1].push(w);
      });
      el.innerHTML = "";
      lines.forEach(function(lineWords, li){
        var line = document.createElement("span");
        line.className = "mask-line";
        line.setAttribute("aria-hidden", "true");
        var inner = document.createElement("span");
        inner.className = "mask-line-inner";
        inner.style.setProperty("--ld", (li * 0.11) + "s");
        lineWords.forEach(function(w, wi){
          inner.appendChild(w);
          if (wi < lineWords.length - 1) inner.appendChild(document.createTextNode(" "));
        });
        line.appendChild(inner);
        el.appendChild(line);
      });
    }
    function initMask(){
      headings.forEach(splitLines);
      if ("IntersectionObserver" in window) {
        var ioMask = new IntersectionObserver(function(entries){
          entries.forEach(function(e){
            if (e.isIntersecting) { e.target.classList.add("mask-in"); ioMask.unobserve(e.target); }
          });
        }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
        headings.forEach(function(h){ ioMask.observe(h); });
        /* reserva: se o observador falhar (salto de âncora, por ex.),
           qualquer título que já passou pela tela é revelado */
        var revealPassed = function(){
          headings.forEach(function(h){
            if (!h.classList.contains("mask-in") &&
                h.getBoundingClientRect().top < window.innerHeight * 0.94) {
              h.classList.add("mask-in");
            }
          });
        };
        window.addEventListener("scroll", revealPassed, { passive: true });
        window.addEventListener("resize", revealPassed);
        revealPassed();
      } else {
        headings.forEach(function(h){ h.classList.add("mask-in"); });
      }
    }
    if (document.fonts && document.fonts.ready) {
      var maskDone = false;
      var runMask = function(){ if (!maskDone) { maskDone = true; initMask(); } };
      document.fonts.ready.then(runMask);
      setTimeout(runMask, 700);
    } else initMask();
  })();

  /* ===== 3 · foto viva no topo: parallax de rolagem das camadas ===== */
  (function(){
    if (prefersReduced || !heroVisual) return;
    var heroEl = document.querySelector(".hero");
    var ticking = false;
    function update(){
      ticking = false;
      var h = heroEl.offsetHeight || 1;
      var p = Math.max(0, Math.min(1, window.scrollY / h));
      heroVisual.style.setProperty("--hp", p.toFixed(3));
    }
    window.addEventListener("scroll", function(){
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  })();

  /* ===== 4 · scrolltelling com pin: um passo por vez no palco =====
     Só o passo atual fica visível; os próximos ficam totalmente
     ocultos até a vez deles (nada vazando atrás, sem cara de bug) */
  (function(){
    if (prefersReduced) return;
    var story = document.querySelector(".pin-story");
    if (!story) return;
    var steps = story.querySelectorAll(".steps .step");
    var dots = story.querySelectorAll(".pin-dots i");
    var current = document.getElementById("pin-current");
    var ticking = false;
    function update(){
      ticking = false;
      var total = story.offsetHeight - window.innerHeight;
      var p = total > 0 ? Math.max(0, Math.min(1, -story.getBoundingClientRect().top / total)) : 1;
      story.style.setProperty("--pin", p.toFixed(3));
      var active = p >= 0.68 ? 2 : (p >= 0.36 ? 1 : 0);
      steps.forEach(function(step, i){
        step.classList.toggle("active", i === active);
        step.classList.toggle("done", i < active);
        if (i === active) step.removeAttribute("aria-hidden");
        else step.setAttribute("aria-hidden", "true");
      });
      dots.forEach(function(dot, i){ dot.classList.toggle("on", i <= active); });
      if (current) current.textContent = String(active + 1);
    }
    function request(){
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    update();
  })();

  /* vídeo do golden no topo, notebook e celular: autoplay mudo, em
     loop e inline, sem botão de play/pausa e sem barra — e rodando
     SEMPRE, inclusive com "reduzir movimento"/economia de energia
     ligados no aparelho (pedido do dono; antes esse ajuste pausava
     o vídeo e o cachorro ficava estático no iPhone). Poster estático do
     mesmo golden atrás (sem banners de cachorros passando): o vídeo
     aparece assim que o primeiro quadro carrega e fica por cima. Se o sistema barrar o
     autoplay (pouca energia, WebView exigindo gesto), qualquer
     toque/rolagem retoma na hora, e uma vigia leve confere a cada
     1,5s se ele pausou com a capa na tela e manda tocar de novo —
     nunca fica foto estática permanente. Nada aqui pausa o vídeo
     por conta própria. */
  (function(){
    var arch = document.getElementById("hero-arch");
    var video = document.getElementById("hero-video");
    if (!arch || !video) return;
    video.removeAttribute("controls");
    video.setAttribute("poster","assets/hero-poster.webp");
    video.muted = true;
    video.defaultMuted = true;
    video.volume = 0;
    video.autoplay = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("autoplay", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.setAttribute("preload", "auto");
    function markReady(){ arch.classList.add("video-ready"); }
    function tryPlay(){
      if (document.hidden || !video.paused || video.ended) return;
      video.muted = true;
      video.defaultMuted = true;
      var p;
      try { p = video.play(); } catch (err) { p = null; }
      /* autoplay barrado: a vigia e o próximo gesto tentam de novo */
      if (p && p.catch) p.catch(function(){});
    }
    video.addEventListener("loadeddata", function(){ markReady(); tryPlay(); });
    video.addEventListener("canplay", function(){ markReady(); tryPlay(); });
    video.addEventListener("canplaythrough", tryPlay);
    video.addEventListener("playing", function(){
      markReady();
      arch.classList.add("video-on");
    });
    /* só some se o arquivo realmente não carregar (aí o poster estático assume);
       erro de um <source> isolado não esconde nada, o próximo é tentado */
    video.addEventListener("error", function(){
      if (video.error || video.networkState === 3) {
        arch.classList.remove("video-ready");
        arch.classList.remove("video-on");
      }
    }, true);
    /* o sistema pausou (ligação, pouca energia, troca de aba): retoma */
    video.addEventListener("pause", function(){
      if (!document.hidden) setTimeout(tryPlay, 350);
    });
    document.addEventListener("visibilitychange", function(){
      if (!document.hidden) tryPlay();
    });
    window.addEventListener("pageshow", tryPlay);
    window.addEventListener("focus", tryPlay);
    window.addEventListener("load", tryPlay);
    /* qualquer gesto destrava o autoplay barrado pelo aparelho */
    ["pointerdown", "touchstart", "touchend", "click", "scroll", "keydown"].forEach(function(ev){
      window.addEventListener(ev, tryPlay, { passive: true });
    });
    /* vigia: capa visível + vídeo pausado = manda tocar de novo */
    setInterval(function(){
      if (document.hidden || !video.paused) return;
      var r = arch.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) tryPlay();
    }, 1500);
    /* arquivo certo para a tela, já na abertura e ao girar o aparelho:
       nem todo navegador respeita o media do <source>, então a gente
       confere e troca sem perder o ponto do vídeo */
    var narrow = window.matchMedia("(max-width: 820px)");
    function pickSource(){
      var want = narrow.matches ? "assets/hero-loop-mobile.mp4" : "assets/hero-loop.mp4";
      if (video.currentSrc && video.currentSrc.indexOf(want) !== -1) { tryPlay(); return; }
      var t = video.currentTime || 0;
      video.src = want;
      video.addEventListener("loadedmetadata", function seek(){
        video.removeEventListener("loadedmetadata", seek);
        if (t > 0) { try { video.currentTime = t; } catch (err) {} }
        tryPlay();
      });
      video.load();
      tryPlay();
    }
    if (narrow.addEventListener) narrow.addEventListener("change", pickSource);
    else if (narrow.addListener) narrow.addListener(pickSource);
    if (video.readyState >= 2) markReady();
    pickSource();
    tryPlay();
  })();

  /* vitrine viva: parallax sutil das fotos dos serviços conforme a
     rolagem (o zoom lento é CSS); igual no notebook e no celular */
  (function(){
    if (prefersReduced) return;
    var ticking = false;
    function update(){
      ticking = false;
      /* relê a lista a cada quadro: os cards de "Conheça também"
         nascem depois, dentro da página de cada serviço */
      var cards = Array.prototype.slice.call(
        document.querySelectorAll(".svc-card, .other-card"));
      var vh = window.innerHeight || 1;
      cards.forEach(function(card){
        var r = card.getBoundingClientRect();
        if (r.bottom < -80 || r.top > vh + 80) return;
        var p = ((r.top + r.height / 2) - vh / 2) / vh;
        p = Math.max(-1, Math.min(1, p));
        card.style.setProperty("--par", p.toFixed(3));
      });
    }
    function request(){
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    update();
  })();

})();

/* reserva: se o vídeo não estiver andando (bloqueado ou autoplay barrado),
   entra o mesmo golden em imagem animada; se o vídeo voltar, ele reassume */
(function(){
  var arch=document.getElementById("hero-arch"),v=document.getElementById("hero-video"),img=null,last=-1;
  var SRC="assets/golden-reserva.avif";
  setInterval(function(){
    if(document.hidden)return;
    var anda=v.currentTime!==last&&!v.paused&&v.readyState>=2; last=v.currentTime;
    if(anda){ if(img){img.remove();img=null;arch.classList.remove("golden-reserva");} return; }
    if(!img){ img=new Image();img.className="golden-vivo";img.alt="";img.setAttribute("aria-hidden","true");img.src=SRC;
      v.parentNode.insertBefore(img,v.nextSibling);arch.classList.add("golden-reserva"); }
  },700);
})();
