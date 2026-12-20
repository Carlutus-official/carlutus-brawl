const ULTRA_GRADIENT_CSS = "linear-gradient(135deg, #c926ff 0%, #ff4b6e 50%, #ffd426 100%)";

const calidadesBase = new Array(
  { id: "Especial", color: "#68fd58", esUltra: false },
  { id: "Superespecial", color: "#5ab3ff", esUltra: false },
  { id: "Épico", color: "#d850ff", esUltra: false },
  { id: "Mítico", color: "#fe5e72", esUltra: false },
  { id: "Legendario", color: "#fff11e", esUltra: false },
  { id: "Ultra", color: "#ff7b00", esUltra: true }
);

const modosJuego = new Array(
  { nombre: "Competitivo (Ranked)", icono: "🏆" },
  { nombre: "Balón Brawl", icono: "⚽" },
  { nombre: "Supervivencia Solo", icono: "💀" },
  { nombre: "Supervivencia Dúo", icono: "👥" },
  { nombre: "Supervivencia Trío", icono: "👨‍👩‍👦" },
  { nombre: "Atrapagemas", icono: "💎" },
  { nombre: "Noqueo", icono: "❌" },
  { nombre: "Atraco", icono: "💰" },
  { nombre: "Caza Estelar", icono: "⭐" },
  { nombre: "Zona Restringida", icono: "🚩" },
  { nombre: "Duelos", icono: "⚔️" },
  { nombre: "Modos 5vs5", icono: "🖐️" },
  { nombre: "Arena", icono: "🏟️" },
  { nombre: "Hockey Brawl", icono: "🏒" },
  { nombre: "Destrucción", icono: "💥" },
  { nombre: "Brawloncesto", icono: "🏀" },
  { nombre: "Modos Especiales", icono: "🎪" }
);

const refuerzosLista = new Array("Daño", "Escudo", "Velocidad", "Visión", "Salud", "Carga de Súper (+10%)", "Gadget extra (+1)");
let cuentaConectada = null, calidadesActivas = calidadesBase.slice(), usados = new Set(), historial = new Array(), brawlersActuales = new Array(), calidadSeleccionada = null, angulo1 = 0, angulo2 = 0;

function normalizarNombre(str) { return str.toUpperCase().replace(/[^A-Z0-9]/g, ""); }
function traducirRefuerzo(nom) {
  const m = { "DAMAGE": "Daño", "SHIELD": "Escudo", "SPEED": "Velocidad", "VISION": "Visión", "HEALTH": "Salud", "SUPER CHARGE": "Carga de Súper", "GADGET CHARGE": "Gadget extra (+1)", "PET POWER": "Poder de mascota" };
  return m[nom.toUpperCase()] || nom;
}

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function cambiarEstiloMusica() {
  const sel = document.getElementById("selectMusica");
  const audio = document.getElementById("reproductorBrawl");
  if (!sel || !audio) return;
  if (sel.value === "off") { audio.pause(); return; }
  audio.src = "musica/" + sel.value + ".mp3";
  audio.volume = 0.25;
  audio.play().catch(() => {});
}

document.addEventListener("click", () => {
  const audio = document.getElementById("reproductorBrawl");
  const sel = document.getElementById("selectMusica");
  if (audio && audio.paused && sel && sel.value !== "off") cambiarEstiloMusica();
}, { once: true });

function tocarSonido(tipo) {
  if (!document.getElementById("chkSonido").checked) return;
  if (audioCtx.state === "suspended") audioCtx.resume();
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain(), ahora = audioCtx.currentTime;
  osc.connect(gain); gain.connect(audioCtx.destination);
  if (tipo === "tic") {
    osc.type = "triangle"; osc.frequency.setValueAtTime(650, ahora); osc.frequency.exponentialRampToValueAtTime(180, ahora + 0.04);
    gain.gain.setValueAtTime(0.14, ahora); gain.gain.exponentialRampToValueAtTime(0.01, ahora + 0.04);
    osc.start(ahora); osc.stop(ahora + 0.04);
  } else if (tipo === "dado") {
    osc.type = "square"; osc.frequency.setValueAtTime(320 + Math.random() * 280, ahora);
    gain.gain.setValueAtTime(0.07, ahora); gain.gain.exponentialRampToValueAtTime(0.01, ahora + 0.06);
    osc.start(ahora); osc.stop(ahora + 0.06);
  } else if (tipo === "ganar") {
    new Array(523.25, 659.25, 783.99, 1046.50).forEach((freq, idx) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.connect(g); g.connect(audioCtx.destination); o.type = "sawtooth"; o.frequency.setValueAtTime(freq, ahora + idx * 0.09);
      g.gain.setValueAtTime(0.11, ahora + idx * 0.09); g.gain.exponentialRampToValueAtTime(0.01, ahora + idx * 0.09 + 0.25);
      o.start(ahora + idx * 0.09); o.stop(ahora + idx * 0.09 + 0.25);
    });
  }
}
function crearDegradadoUltra(ctx, radio) {
  const grad = ctx.createLinearGradient(0, 0, radio * 2, radio * 2);
  grad.addColorStop(0, "#c926ff"); grad.addColorStop(0.5, "#ff4b6e"); grad.addColorStop(1, "#ffd426");
  return grad;
}

function dibujarRuleta(canvasId, items, getTexto, getColor, usarDegradadoUltra = false) {
  const canvas = document.getElementById(canvasId), ctx = canvas.getContext("2d"), radio = canvas.width / 2;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (items.length === 0) {
    ctx.fillStyle = "#222b4a";
    ctx.beginPath(); ctx.arc(radio, radio, radio, 0, 2 * Math.PI); ctx.fill();
    return;
  }

  if (items.length === 1) {
    const item = items.at(0);
    ctx.beginPath();
    ctx.arc(radio, radio, radio, 0, 2 * Math.PI);
    ctx.fillStyle = (item.esUltra || usarDegradadoUltra) ? crearDegradadoUltra(ctx, radio) : getColor(item, 0);
    ctx.fill();

    ctx.save();
    ctx.translate(radio, radio);
    ctx.textAlign = "center";
    ctx.fillStyle = "#000";
    ctx.font = "22px 'Lilita One', 'Arial Black', sans-serif";
    ctx.fillText(getTexto(item), 0, 8);
    ctx.restore();
    return;
  }

  const arco = (2 * Math.PI) / items.length, fontSize = items.length > 25 ? 8.5 : (items.length > 12 ? 11 : 13.5);
  for (let i = 0; i < items.length; i++) {
    ctx.beginPath(); ctx.moveTo(radio, radio); ctx.arc(radio, radio, radio, i * arco, (i + 1) * arco);
    ctx.fillStyle = (items.at(i).esUltra || (usarDegradadoUltra && i % 2 === 0)) ? crearDegradadoUltra(ctx, radio) : getColor(items.at(i), i);
    ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = "#111"; ctx.stroke();
    ctx.save(); ctx.translate(radio, radio); ctx.rotate(i * arco + arco / 2); ctx.textAlign = "right"; ctx.fillStyle = "#000";
    ctx.font = fontSize + "px 'Lilita One', 'Arial Black', sans-serif"; ctx.fillText(getTexto(items.at(i)), radio - 12, fontSize / 3); ctx.restore();
  }
}

function animarGiro(canvasId, anguloInicial, anguloFinal, numSectores, duracion, alTerminar) {
  const canvas = document.getElementById(canvasId), inicio = performance.now(), gradosPorSector = 360 / numSectores;
  let ultimoSector = Math.floor(anguloInicial / gradosPorSector);
  function frame(ahora) {
    const progreso = Math.min((ahora - inicio) / duracion, 1), ease = 1 - Math.pow(1 - progreso, 4);
    const anguloActual = anguloInicial + (anguloFinal - anguloInicial) * ease;
    canvas.style.transform = "rotate(" + anguloActual + "deg)";
    const sectorActual = Math.floor(anguloActual / gradosPorSector);
    if (sectorActual !== ultimoSector) { tocarSonido("tic"); ultimoSector = sectorActual; }
    if (progreso < 1) requestAnimationFrame(frame); else alTerminar(anguloFinal);
  }
  requestAnimationFrame(frame);
}

function activarModoCuenta(jugador) {
  cuentaConectada = jugador;
  document.getElementById("bannerCuentaActiva").style.display = "flex";
  document.getElementById("nombreCuentaRuleta").innerText = jugador.name + " (" + jugador.tag + ")";
  document.getElementById("filtroCuenta").value = "todos";
  reiniciarSesion();
}

function desactivarModoCuenta() { cuentaConectada = null; document.getElementById("bannerCuentaActiva").style.display = "none"; reiniciarSesion(); }
function aplicarFiltroCuenta() { reiniciarSesion(); }

function obtenerBrawlersFiltradosPorCalidad(calidadId) {
  const noRepetir = document.getElementById("chkNoRepetir").checked;
  let lista = brawlersDB[calidadId] || new Array();
  if (cuentaConectada && cuentaConectada.brawlers) {
    const filtro = document.getElementById("filtroCuenta").value, mapaCuenta = new Map();
    cuentaConectada.brawlers.forEach(bApi => {
      if (filtro === "max" && bApi.power < 11) return;
      if (filtro === "bajos" && bApi.trophies >= 500) return;
      mapaCuenta.set(normalizarNombre(bApi.name), bApi);
    });
    lista = lista.filter(b => mapaCuenta.has(normalizarNombre(b.n))).map(b => ({ ...b, datosApi: mapaCuenta.get(normalizarNombre(b.n)) }));
  }
  return noRepetir ? lista.filter(b => !usados.has(b.n)) : lista;
}

function recalcularCalidadesDisponibles() {
  calidadesActivas = !cuentaConectada ? calidadesBase.slice() : calidadesBase.filter(c => obtenerBrawlersFiltradosPorCalidad(c.id).length > 0);
  angulo1 = 0; document.getElementById("ruletaCalidad").style.transform = "rotate(0deg)";
  dibujarRuleta("ruletaCalidad", calidadesActivas, c => c.id, c => c.color);
  document.getElementById("btnCalidad").disabled = calidadesActivas.length === 0;
}

recalcularCalidadesDisponibles();
dibujarRuleta("ruletaBrawler", new Array(), () => "", () => "");
function girarCalidad() {
  if (calidadesActivas.length === 0) return;
  document.getElementById("btnCalidad").disabled = true; document.getElementById("btnBrawler").disabled = true;
  const ganador = Math.floor(Math.random() * calidadesActivas.length), grados = 360 / calidadesActivas.length;
  const destino = 270 - (ganador * grados) - (grados / 2), nuevoAngulo = angulo1 + 2160 + ((destino - (angulo1 % 360) + 360) % 360);
  animarGiro("ruletaCalidad", angulo1, nuevoAngulo, calidadesActivas.length, 3600, (fin) => {
    angulo1 = fin; calidadSeleccionada = calidadesActivas.at(ganador); actualizarRuletaBrawlers(); tocarSonido("ganar");
    document.getElementById("btnCalidad").disabled = false;
    if (brawlersActuales.length > 0) document.getElementById("btnBrawler").disabled = false;
  });
}

function actualizarRuletaBrawlers() {
  if (!calidadSeleccionada) return;
  brawlersActuales = obtenerBrawlersFiltradosPorCalidad(calidadSeleccionada.id);
  const titulo = document.getElementById("tituloBrawler");
  titulo.innerText = "2. " + calidadSeleccionada.id.toUpperCase() + " (" + brawlersActuales.length + ")";
  titulo.style.color = calidadSeleccionada.esUltra ? "#ff66aa" : calidadSeleccionada.color;
  angulo2 = 0; document.getElementById("ruletaBrawler").style.transform = "rotate(0deg)";
  dibujarRuleta("ruletaBrawler", brawlersActuales, b => b.n, (b, idx) => idx % 2 === 0 ? calidadSeleccionada.color : "#ffffff", calidadSeleccionada.esUltra);
}

function girarBrawler() {
  if (!calidadSeleccionada || girandoBrawler || listaActualBrawlers.length === 0) return;
  girandoBrawler = true;
  document.getElementById("btnBrawler").disabled = true;
  document.getElementById("btnCalidad").disabled = true;

  const vueltas = 5 + Math.random() * 4;
  const destino = anguloBrawler + vueltas * Math.PI * 2;
  const inicio = performance.now();
  const duracion = 3400;
  let ultimoIndice = -1;

  function animar(ahora) {
    const progreso = Math.min((ahora - inicio) / duracion, 1);
    const ease = 1 - Math.pow(1 - progreso, 3.5);
    anguloBrawler = destino * ease;
    dibujarRuleta(ctxBrawler, listaActualBrawlers.map(b => b.n), Array(listaActualBrawlers.length).fill("#1d2642"), anguloBrawler);

    const n = listaActualBrawlers.length;
    const indiceActual = Math.floor(((1.5 * Math.PI - (anguloBrawler % (Math.PI * 2))) + Math.PI * 4) % (Math.PI * 2) / ((Math.PI * 2) / n));
    if (indiceActual !== ultimoIndice) {
      tocarSonido("tic");
      ultimoIndice = indiceActual;
    }

    if (progreso < 1) {
      requestAnimationFrame(animar);
    } else {
      girandoBrawler = false;
      const b = listaActualBrawlers[indiceActual];
      tocarSonido("ganar");

      const badge = document.getElementById("calidadTag");
      badge.innerText = calidadSeleccionada.toUpperCase();
      badge.style.background = coloresCalidad[calidadSeleccionada];
      badge.style.color = (calidadSeleccionada === "Especial" || calidadSeleccionada === "Legendario") ? "#000" : "#fff";

      document.getElementById("nombreBrawler").innerText = b.n;

      const imgRuleta = document.getElementById("fotoBrawlerRuleta");
      if (imgRuleta && typeof obtenerFotoBrawler === "function") {
        const urlFoto = obtenerFotoBrawler(b.n);
        imgRuleta.src = urlFoto;
        imgRuleta.style.display = urlFoto ? "block" : "none";
        imgRuleta.onerror = () => { imgRuleta.style.display = "none"; };
      }

      if (cuentaConectada) {
        const bReal = cuentaConectada.brawlers.find(x => normalizarNombre(x.name) === normalizarNombre(b.n));
        if (bReal) {
          const gReal = (bReal.gadgets && bReal.gadgets.length > 0)
            ? bReal.gadgets[Math.floor(Math.random() * bReal.gadgets.length)].name
            : "No desbloqueado";
          const sReal = (bReal.starPowers && bReal.starPowers.length > 0)
            ? bReal.starPowers[Math.floor(Math.random() * bReal.starPowers.length)].name
            : "No desbloqueada";
          const gearsReales = (bReal.gears && bReal.gears.length > 0)
            ? [...bReal.gears].sort(() => 0.5 - Math.random())
            : [];

          document.getElementById("gadget").innerText = gReal;
          document.getElementById("estelar").innerText = sReal;
          document.getElementById("refuerzo1").innerText = gearsReales[0] ? gearsReales[0].name : "Ninguno";
          document.getElementById("refuerzo2").innerText = gearsReales[1] ? gearsReales[1].name : "Ninguno";
          document.getElementById("hiper").innerText = (bReal.power === 11 && b.h !== "Sin Hipercarga") ? b.h : "No disponible";
        }
      } else {
        const r = [...refuerzos].sort(() => 0.5 - Math.random());
        document.getElementById("gadget").innerText = b.g[Math.floor(Math.random() * b.g.length)];
        document.getElementById("estelar").innerText = b.s[Math.floor(Math.random() * b.s.length)];
        document.getElementById("refuerzo1").innerText = r[0];
        document.getElementById("refuerzo2").innerText = r[1];
        document.getElementById("hiper").innerText = b.h;
      }

      if (document.getElementById("chkNoRepetir").checked) {
        usados.add(b.n);
        actualizarHistorial();
      }
      document.getElementById("btnCalidad").disabled = false;
      recalcularCalidadesDisponibles();
    }
  }
  requestAnimationFrame(animar);
}

function tirarDadoModo() {
  if (tirandoDado) return;
  tirandoDado = true;
  const btn = document.getElementById("btnDado");
  const icono = document.getElementById("dadoIcono");
  const texto = document.getElementById("modoTexto");
  btn.disabled = true;
  icono.classList.add("girando-dado");

  let pasos = 0;
  const intervalo = setInterval(() => {
    const mTemp = modosJuego[Math.floor(Math.random() * modosJuego.length)];
    icono.innerHTML = `<span style="font-size:2rem;">${mTemp.icono}</span>`;
    texto.innerText = mTemp.nombre;
    tocarSonido("dado");
    pasos++;
    if (pasos >= 18) {
      clearInterval(intervalo);
      icono.classList.remove("girando-dado");
      const mFinal = modosJuego[Math.floor(Math.random() * modosJuego.length)];
      icono.innerHTML = `<span style="font-size:2.2rem;">${mFinal.icono}</span>`;
      texto.innerText = mFinal.nombre;
      tocarSonido("ganar");
      btn.disabled = false;
      tirandoDado = false;
    }
  }, 75);
}

function actualizarHistorial() {
  document.getElementById("contadorSalidos").innerText = usados.size;
  document.getElementById("listaHistorial").innerHTML = [...usados].map(n => `<span class="chip">${n}</span>`).join("");
}

function reiniciarSesion() {
  usados.clear();
  calidadSeleccionada = "";
  listaActualBrawlers = [];
  actualizarHistorial();
  document.getElementById("tituloBrawler").innerText = "2. BRAWLERS (---)";
  document.getElementById("btnBrawler").disabled = true;
  document.getElementById("calidadTag").innerText = "ESPERANDO GIRO";
  document.getElementById("calidadTag").style.background = "#555";
  document.getElementById("calidadTag").style.color = "#fff";
  document.getElementById("nombreBrawler").innerText = "???";
  const imgRuleta = document.getElementById("fotoBrawlerRuleta");
  if (imgRuleta) imgRuleta.style.display = "none";
  ["gadget", "estelar", "refuerzo1", "refuerzo2", "hiper"].forEach(id => document.getElementById(id).innerText = "---");
  ctxBrawler.clearRect(0, 0, 290, 290);
  recalcularCalidadesDisponibles();
}

recalcularCalidadesDisponibles();
document.fonts.ready.then(() => {
  recalcularCalidadesDisponibles();
  if (calidadSeleccionada) actualizarRuletaBrawlers();
});
