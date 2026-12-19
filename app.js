const ULTRA_GRADIENT_CSS = "linear-gradient(135deg, #c926ff 0%, #ff4b6e 50%, #ffd426 100%)";

const calidadesBase = [
  { id: "Especial", color: "#68fd58", esUltra: false },
  { id: "Superespecial", color: "#5ab3ff", esUltra: false },
  { id: "Épico", color: "#d850ff", esUltra: false },
  { id: "Mítico", color: "#fe5e72", esUltra: false },
  { id: "Legendario", color: "#fff11e", esUltra: false },
  { id: "Ultra", color: "#ff7b00", esUltra: true }
];

const modosJuego = [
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
];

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
  if (items.length === 0) { ctx.fillStyle = "#222b4a"; ctx.beginPath(); ctx.arc(radio, radio, radio, 0, 2 * Math.PI); ctx.fill(); return; }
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
  if (brawlersActuales.length === 0) return;
  document.getElementById("btnCalidad").disabled = true; document.getElementById("btnBrawler").disabled = true;
  const ganador = Math.floor(Math.random() * brawlersActuales.length), grados = 360 / brawlersActuales.length;
  const destino = 270 - (ganador * grados) - (grados / 2), nuevoAngulo = angulo2 + 2160 + ((destino - (angulo2 % 360) + 360) % 360);
  animarGiro("ruletaBrawler", angulo2, nuevoAngulo, brawlersActuales.length, 3800, (fin) => {
    angulo2 = fin; const b = brawlersActuales.at(ganador); tocarSonido("ganar");
    let gadget = b.g.at(Math.floor(Math.random() * b.g.length)), estelar = b.e.at(Math.floor(Math.random() * b.e.length)), r1 = "", r2 = "";
    if (b.datosApi) {
      const api = b.datosApi;
      gadget = (api.gadgets && api.gadgets.length > 0) ? api.gadgets.at(Math.floor(Math.random() * api.gadgets.length)).name : "❌ Sin Gadget";
      estelar = (api.starPowers && api.starPowers.length > 0) ? api.starPowers.at(Math.floor(Math.random() * api.starPowers.length)).name : "❌ Sin Estelar";
      if (api.gears && api.gears.length > 0) {
        const mez = api.gears.slice().sort(() => Math.random() - 0.5);
        r1 = traducirRefuerzo(mez.at(0).name); r2 = mez.length > 1 ? traducirRefuerzo(mez.at(1).name) : "❌ Solo 1 refuerzo";
      } else { r1 = "❌ Sin refuerzos"; r2 = "❌ Sin refuerzos"; }
    } else {
      const mez = refuerzosLista.slice().sort(() => Math.random() - 0.5); r1 = mez.at(0); r2 = mez.at(1);
    }
    const tarjeta = document.getElementById("tarjeta"), tag = document.getElementById("calidadTag"), nom = document.getElementById("nombreBrawler");
    tag.innerText = calidadSeleccionada.id; nom.innerText = b.datosApi ? b.n + " (Fuerza " + b.datosApi.power + ")" : b.n;
    if (calidadSeleccionada.esUltra) { tarjeta.style.borderColor = "#ff4b6e"; tag.style.background = ULTRA_GRADIENT_CSS; nom.style.color = "#ffd426"; }
    else { tarjeta.style.borderColor = calidadSeleccionada.color; tag.style.background = calidadSeleccionada.color; nom.style.color = calidadSeleccionada.color; }
    document.getElementById("gadget").innerText = gadget; document.getElementById("estelar").innerText = estelar;
    document.getElementById("refuerzo1").innerText = r1; document.getElementById("refuerzo2").innerText = r2;
    document.getElementById("hiper").innerText = b.h || "Sin Hipercarga";
    usados.add(b.n); historial.unshift({ nombre: b.n, bg: calidadSeleccionada.esUltra ? ULTRA_GRADIENT_CSS : calidadSeleccionada.color });
    renderizarHistorial(); recalcularCalidadesDisponibles(); actualizarRuletaBrawlers();
    if (brawlersActuales.length > 0) document.getElementById("btnBrawler").disabled = false;
  });
}

function tirarDadoModo() {
  const btn = document.getElementById("btnDado"), icono = document.getElementById("dadoIcono"), texto = document.getElementById("modoTexto");
  btn.disabled = true; icono.classList.add("girando-dado"); let pasos = 0;
  const intervalo = setInterval(() => {
    const temp = modosJuego.at(Math.floor(Math.random() * modosJuego.length));
    icono.innerHTML = '<span style="font-size:2rem;">' + temp.icono + '</span>'; texto.innerText = temp.nombre; tocarSonido("dado");
    if (++pasos >= 16) { clearInterval(intervalo); icono.classList.remove("girando-dado"); tocarSonido("ganar"); btn.disabled = false; }
  }, 80);
}

function renderizarHistorial() {
  document.getElementById("contadorSalidos").innerText = historial.length;
  document.getElementById("listaHistorial").innerHTML = historial.map(item => '<span class="chip-historial" style="background:' + item.bg + '">' + item.nombre + '</span>').join("");
}

function reiniciarSesion() {
  usados.clear(); historial = new Array(); renderizarHistorial(); recalcularCalidadesDisponibles();
  if (calidadSeleccionada && calidadesActivas.some(c => c.id === calidadSeleccionada.id)) {
    actualizarRuletaBrawlers(); document.getElementById("btnBrawler").disabled = brawlersActuales.length === 0;
  } else {
    brawlersActuales = new Array(); document.getElementById("tituloBrawler").innerText = "2. BRAWLERS (---)";
   function dibujarRuleta(canvasId, items, getTexto, getColor, usarDegradadoUltra = false) {
  const canvas = document.getElementById(canvasId), ctx = canvas.getContext("2d"), radio = canvas.width / 2;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (items.length === 0) {
    ctx.fillStyle = "#222b4a";
    ctx.beginPath(); ctx.arc(radio, radio, radio, 0, 2 * Math.PI); ctx.fill();
    return;
  }

  // Diseño limpio y centrado cuando solo queda 1 elemento en la ruleta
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
