(function(){
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Menu */
  var top = document.querySelector(".top"), mb = top.querySelector(".menu-btn");
  mb.addEventListener("click", function(){ var o = top.classList.toggle("open"); mb.setAttribute("aria-expanded", o); mb.textContent = o ? "Fechar" : "Menu"; });
  top.querySelectorAll(".nav a").forEach(function(a){ a.addEventListener("click", function(){ top.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); mb.textContent = "Menu"; }); });

  /* Lente do hero */
  var st = document.getElementById("stage"), btn = st.querySelector(".reveal-btn"), ring = st.querySelector(".ring");
  var auto = !reduce, t0 = performance.now(), raf;
  function setPos(x, y){ st.style.setProperty("--x", x + "px"); st.style.setProperty("--y", y + "px"); }
  function drift(t){
    if(!auto) return;
    var r = st.getBoundingClientRect(), k = (t - t0) / 1000;
    setPos(r.width * (.5 + .3 * Math.sin(k * .55)), r.height * (.5 + .28 * Math.sin(k * .9 + 1)));
    raf = requestAnimationFrame(drift);
  }
  function start(){ var r = st.getBoundingClientRect(); setPos(r.width * .62, r.height * .5); if(auto){ setTimeout(function(){ st.classList.add("tracking"); raf = requestAnimationFrame(drift); }, 1300); } }
  start();
  st.addEventListener("pointermove", function(e){
    if(e.pointerType !== "mouse") return;
    auto = false; cancelAnimationFrame(raf);
    st.classList.add("tracking","used");
    var r = st.getBoundingClientRect(); setPos(e.clientX - r.left, e.clientY - r.top);
  });
  btn.addEventListener("click", function(){
    var on = st.classList.toggle("full");
    btn.setAttribute("aria-pressed", on); btn.textContent = on ? "Voltar ao rótulo" : "Ver o laudo inteiro";
    st.classList.remove("tracking");
  });
  new IntersectionObserver(function(e){
    if(!e[0].isIntersecting){ cancelAnimationFrame(raf); }
    else if(auto && !reduce){ st.classList.add("tracking"); raf = requestAnimationFrame(drift); }
  }).observe(st);

  /* Cromatograma */
  var peaks = [
    {x:.07, h:.30, t:"Tatame", s:"Atleta de judô", d:"A disciplina do esporte vira método de trabalho."},
    {x:.20, h:.44, t:"Formação", s:"Administração e auditoria", d:"Especializações em qualidade, auditoria e normas da Anvisa."},
    {x:.34, h:.70, t:"2012", s:"Primeiros laudos", d:"Começa a mandar suplementos para análise laboratorial independente."},
    {x:.48, h:.98, t:"2013", s:"Senado Federal", d:"Relata em audiência pública ter sido ameaçado de morte por denunciar fraudes."},
    {x:.61, h:.74, t:"Imprensa", s:"Músculos de farinha", d:"O tema chega ao O Globo e às revistas especializadas."},
    {x:.74, h:.84, t:"Abenutri", s:"Coordenação do PAM", d:"Auto Monitoramento com regras rígidas de rotulagem entre associadas."},
    {x:.86, h:.90, t:"Hoje", s:"Consultoria", d:"Leva a régua do laudo para dentro das empresas do setor."},
    {x:.96, h:.56, t:"Próximo", s:"Observatório", d:"Laudos e ranking de transparência das marcas.", fut:true}
  ];
  var W = 2600, H = 400, N = 520, line = "", fut = "", area = "M0 " + H;
  function yAt(x){
    var v = 0;
    peaks.forEach(function(p){ var w = p.fut ? .018 : .014; v += p.h * Math.exp(-Math.pow((x - p.x) / w, 2)); });
    v += .015 * Math.sin(x * 190) + .01 * Math.sin(x * 470 + 2);
    return H - Math.max(0, v) * H * .92 - 2;
  }
  for(var i = 0; i <= N; i++){
    var fx = i / N, px = (fx * W).toFixed(1), py = yAt(fx).toFixed(1);
    if(fx <= .915){ line += (i ? "L" : "M") + px + " " + py; area += "L" + px + " " + py; }
    if(fx >= .91){ fut += (fut ? "L" : "M") + px + " " + py; }
  }
  area += "L" + (W * .915).toFixed(1) + " " + H + "Z";
  var lp = document.getElementById("chroma-line"), track = document.getElementById("track"), list = document.getElementById("peaks-list");
  lp.setAttribute("d", line); document.getElementById("chroma-area").setAttribute("d", area); document.getElementById("chroma-future").setAttribute("d", fut);
  list.className = "";
  peaks.forEach(function(p){
    var li = document.createElement("li"); li.className = "peak";
    li.style.left = (p.x * 100) + "%";
    li.style.bottom = "calc(64px + " + (p.h * .62 * .92 * 100) + "% + 48px)";
    li.innerHTML = '<span class="t">' + p.t + '</span><strong>' + p.s + '</strong>' + p.d;
    list.appendChild(li);
  });
  list.style.cssText = "list-style:none;margin:0;padding:0";
  var len = lp.getTotalLength();
  var chroma = document.getElementById("trajetoria"), wrap = chroma.querySelector(".track-wrap"), prog = chroma.querySelector(".progress");
  var pinned = function(){ return !reduce && innerWidth > 900; };
  function onScroll(){
    if(!pinned()){ lp.style.strokeDasharray = ""; track.style.transform = ""; return; }
    var r = chroma.getBoundingClientRect(), total = r.height - innerHeight;
    var p = Math.min(1, Math.max(0, -r.top / total));
    track.style.transform = "translate3d(" + (-p * (track.offsetWidth - wrap.offsetWidth)) + "px,0,0)";
    lp.style.strokeDasharray = len; lp.style.strokeDashoffset = len * (1 - Math.min(1, p * 1.08 + .08));
    prog.style.setProperty("--p", p.toFixed(3));
  }
  addEventListener("scroll", function(){ requestAnimationFrame(onScroll); }, {passive:true});
  addEventListener("resize", onScroll); onScroll();

  /* Índice da consultoria */
  var items = document.querySelectorAll(".index-item");
  function openItem(it){
    items.forEach(function(o){ var on = o === it; o.classList.toggle("open", on); o.querySelector(".index-btn").setAttribute("aria-expanded", on); });
  }
  items.forEach(function(it){
    var b = it.querySelector(".index-btn");
    b.addEventListener("click", function(){ openItem(it); });
    if(matchMedia("(hover:hover) and (pointer:fine)").matches){ b.addEventListener("mouseenter", function(){ openItem(it); }); }
  });

  /* Folhas de laudo se abrem ao entrar na tela */
  var laudos = document.getElementById("laudos");
  new IntersectionObserver(function(e){ laudos.classList.toggle("spread", e[0].isIntersecting && e[0].intersectionRatio > .55); }, {threshold:[0,.55,1]}).observe(laudos);

  /* Formulário: WhatsApp ou e-mail */
  var f = document.getElementById("form-contato"), msg = f.querySelector(".form-msg");
  var obrigatorios = [["nome","nome"],["sobrenome","sobrenome"],["perfil","você é"],["telefone","WhatsApp"],["empresa","empresa"],["mensagem","mensagem"]];
  function marcar(campo, erro){ if(erro){ campo.setAttribute("aria-invalid", "true"); } else { campo.removeAttribute("aria-invalid"); } }
  f.addEventListener("input", function(ev){ marcar(ev.target, false); });
  f.addEventListener("submit", function(ev){
    ev.preventDefault();
    var d = new FormData(f), v = function(n){ return (d.get(n) || "").trim(); };
    var faltam = obrigatorios.filter(function(o){ var vazio = !v(o[0]); marcar(f.elements[o[0]], vazio); return vazio; });
    if(faltam.length){
      var nomes = faltam.map(function(o){ return o[1]; }), ultimo = nomes.pop();
      msg.textContent = "Falta preencher: " + (nomes.length ? nomes.join(", ") + " e " : "") + ultimo + ".";
      f.elements[faltam[0][0]].focus(); return;
    }
    var digitos = v("telefone").replace(/\D/g, "").length;
    if(digitos < 10 || digitos > 15){ marcar(f.telefone, true); msg.textContent = "Confira o WhatsApp: digite o número com DDD."; f.telefone.focus(); return; }
    var perfil = v("perfil");
    var corpo = "Olá, Felix. Meu nome é " + v("nome") + " " + v("sobrenome") + ", da " + v("empresa") + " (" + perfil + ").\n\n" + v("mensagem") + "\n\nWhatsApp: " + v("telefone");
    if(f.dataset.whatsapp){ window.open("https://wa.me/" + f.dataset.whatsapp + "?text=" + encodeURIComponent(corpo), "_blank", "noopener"); }
    else { location.href = "mailto:" + f.dataset.email + "?subject=" + encodeURIComponent("Contato pelo site: " + perfil) + "&body=" + encodeURIComponent(corpo); }
    msg.textContent = "Mensagem pronta. Confirme o envio no aplicativo que abriu.";
  });
})();
