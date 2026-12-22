const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function tocarSonido(tipo) {
  if (!document.getElementById("chkSonido").checked) return;
  if (audioCtx.state === "suspended") audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  const ahora = audioCtx.currentTime;

  if (tipo === "tic") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, ahora);
    osc.frequency.exponentialRampToValueAtTime(140, ahora + 0.04);
    gain.gain.setValueAtTime(0.12, ahora);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.04);
    osc.start(ahora); osc.stop(ahora + 0.04);
  } else if (tipo === "dado") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(300 + Math.random() * 400, ahora);
    gain.gain.setValueAtTime(0.1, ahora);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.06);
    osc.start(ahora); osc.stop(ahora + 0.06);
  } else if (tipo === "ganar") {
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = "square";
      o.frequency.setValueAtTime(freq, ahora + idx * 0.08);
      g.gain.setValueAtTime(0.09, ahora + idx * 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, ahora + idx * 0.08 + 0.25);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(ahora + idx * 0.08); o.stop(ahora + idx * 0.08 + 0.25);
    });
  }
}

function cambiarEstiloMusica() {
  const audio = document.getElementById("reproductorBrawl");
  const pista = document.getElementById("selectMusica").value;
  if (!audio) return;
  if (pista === "off") { audio.pause(); return; }
  audio.src = `musica/${pista}.mp3`;
  audio.volume = 0.25;
  audio.play().catch(() => {});
}

const coloresCalidad = {
  "Especial": "#68fd58",
  "Superespecial": "#5ab3ff",
  "Épico": "#d850ff",
  "Mítico": "#fe5e72",
  "Legendario": "#fff11e",
  "Ultra": "#ff7b00"
};

const refuerzos = ["Daño (+15%)", "Escudo (+900 PS)", "Velocidad", "Visión", "Curación (+50%)", "Carga Súper (+10%)", "Gadget extra (+1)"];

const modosJuego = [
  { nombre: "Atrapagemas", icono: "💎" },
  { nombre: "Supervivencia (Solo)", icono: "💀" },
  { nombre: "Supervivencia (Dúo)", icono: "👥" },
  { nombre: "Balón Brawl", icono: "⚽" },
  { nombre: "Atraco", icono: "💰" },
  { nombre: "Caza Estelar", icono: "⭐" },
  { nombre: "Noqueo", icono: "❌" },
  { nombre: "Zona Restringida", icono: "🚩" },
  { nombre: "Arena", icono: "🏟️" },
  { nombre: "Especiales", icono: "✨" },
  { nombre: "Hockey Brawl", icono: "🏒" },
  { nombre: "Destrucción", icono: "💥" },
  { nombre: "Modos 5vs5", icono: "🖐️" },
  { nombre: "Duelos", icono: "⚔️" }
];


let usados = new Set();
let calidadesActivas = [];
let calidadSeleccionada = "";
let listaActualBrawlers = [];
let cuentaConectada = null;
let filtroActual = "todos";
let girandoCalidad = false;
let girandoBrawler = false;
let tirandoDado = false;
let anguloCalidad = 0;
let anguloBrawler = 0;

const ctxCalidad = document.getElementById("ruletaCalidad").getContext("2d");
const ctxBrawler = document.getElementById("ruletaBrawler").getContext("2d");

function normalizarNombre(str) {
  return str.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function activarModoCuenta(datosJugador) {
  cuentaConectada = datosJugador;
  filtroActual = "todos";
  document.getElementById("filtroCuenta").value = "todos";
  document.getElementById("bannerCuentaActiva").style.display = "flex";
  document.getElementById("nombreCuentaRuleta").innerText = datosJugador.name;
  reiniciarSesion();
}

function desactivarModoCuenta() {
  cuentaConectada = null;
  document.getElementById("bannerCuentaActiva").style.display = "none";
  reiniciarSesion();
}

function aplicarFiltroCuenta() {
  filtroActual = document.getElementById("filtroCuenta").value;
  reiniciarSesion();
}

function dibujarRuleta(ctx, etiquetas, colores, anguloActual) {
  const n = etiquetas.length;
  ctx.clearRect(0, 0, 290, 290);
  if (n === 0) return;

  const radio = 140;
  const cx = 145, cy = 145;
  const arco = (Math.PI * 2) / n;

  for (let i = 0; i < n; i++) {
    const inicio = anguloActual + i * arco;
    const fin = inicio + arco;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radio, inicio, fin);
    ctx.closePath();

    if (etiquetas[i] === "Ultra") {
      const grad = ctx.createLinearGradient(0, 0, 290, 290);
      grad.addColorStop(0, "#ff2a5f");
      grad.addColorStop(0.5, "#ffae00");
      grad.addColorStop(1, "#00f0ff");
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = colores[i] || (i % 2 === 0 ? "#1d2642" : "#273357");
    }
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#0a0d18";
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(inicio + arco / 2);
    ctx.textAlign = "right";
    ctx.fillStyle = "#000";
    ctx.font = n > 18 ? "bold 10px 'Lilita One', sans-serif" : "bold 13px 'Lilita One', sans-serif";
    ctx.fillText(etiquetas[i], radio - 12, 4);
    ctx.restore();
  }
}

function obtenerDisponiblesPorCalidad(calidad) {
  let lista = (brawlersDB[calidad] || []).filter(b => !usados.has(b.n));
  if (cuentaConectada) {
    const mapaCuenta = new Map();
    (cuentaConectada.brawlers || []).forEach(b => mapaCuenta.set(normalizarNombre(b.name), b));
    lista = lista.filter(b => {
      const bReal = mapaCuenta.get(normalizarNombre(b.n));
      if (!bReal) return false;
      if (filtroActual === "max") return bReal.power === 11;
      if (filtroActual === "bajos") return bReal.trophies < 500;
      return true;
    });
  }
  return lista;
}

function recalcularCalidadesDisponibles() {
  calidadesActivas = Object.keys(brawlersDB).filter(c => obtenerDisponiblesPorCalidad(c).length > 0);
  dibujarRuleta(ctxCalidad, calidadesActivas, calidadesActivas.map(c => coloresCalidad[c]), anguloCalidad);
}

function girarCalidad() {
  if (girandoCalidad || girandoBrawler || calidadesActivas.length === 0) return;
  girandoCalidad = true;
  document.getElementById("btnCalidad").disabled = true;
  document.getElementById("btnBrawler").disabled = true;

  const vueltas = 4 + Math.random() * 3;
  const destino = anguloCalidad + vueltas * Math.PI * 2;
  const inicio = performance.now();
  const duracion = 2600;
  let ultimoIndice = -1;

  function animar(ahora) {
    const progreso = Math.min((ahora - inicio) / duracion, 1);
    const ease = 1 - Math.pow(1 - progreso, 3);
    anguloCalidad = destino * ease;
    dibujarRuleta(ctxCalidad, calidadesActivas, calidadesActivas.map(c => coloresCalidad[c]), anguloCalidad);

    const n = calidadesActivas.length;
    const indiceActual = Math.floor(((1.5 * Math.PI - (anguloCalidad % (Math.PI * 2))) + Math.PI * 4) % (Math.PI * 2) / ((Math.PI * 2) / n));
    if (indiceActual !== ultimoIndice) {
      tocarSonido("tic");
      ultimoIndice = indiceActual;
    }

    if (progreso < 1) {
      requestAnimationFrame(animar);
    } else {
      girandoCalidad = false;
      calidadSeleccionada = calidadesActivas[indiceActual];
      tocarSonido("ganar");
      actualizarRuletaBrawlers();
      document.getElementById("btnCalidad").disabled = false;
      document.getElementById("btnBrawler").disabled = false;
    }
  }
  requestAnimationFrame(animar);
}

function actualizarRuletaBrawlers() {
  listaActualBrawlers = obtenerDisponiblesPorCalidad(calidadSeleccionada);
  document.getElementById("tituloBrawler").innerText = `2. ${calidadSeleccionada.toUpperCase()} (${listaActualBrawlers.length})`;
  const cols = listaActualBrawlers.map((_, i) => i % 2 === 0 ? coloresCalidad[calidadSeleccionada] : "#ffffff");
  dibujarRuleta(ctxBrawler, listaActualBrawlers.map(b => b.n), cols, anguloBrawler);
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
    const cols = listaActualBrawlers.map((_, i) => i % 2 === 0 ? coloresCalidad[calidadSeleccionada] : "#ffffff");
    dibujarRuleta(ctxBrawler, listaActualBrawlers.map(b => b.n), cols, anguloBrawler);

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
      try {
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
          const bReal = (cuentaConectada.brawlers || []).find(x => normalizarNombre(x.name) === normalizarNombre(b.n));
          if (bReal) {
            const gReal = (bReal.gadgets && bReal.gadgets.length > 0) ? bReal.gadgets[Math.floor(Math.random() * bReal.gadgets.length)].name : "No desbloqueado";
            const sReal = (bReal.starPowers && bReal.starPowers.length > 0) ? bReal.starPowers[Math.floor(Math.random() * bReal.starPowers.length)].name : "No desbloqueada";
            const gearsReales = (bReal.gears && bReal.gears.length > 0) ? [...bReal.gears].sort(() => 0.5 - Math.random()) : [];
            document.getElementById("gadget").innerText = gReal;
            document.getElementById("estelar").innerText = sReal;
            document.getElementById("refuerzo1").innerText = gearsReales[0] ? gearsReales[0].name : "Ninguno";
            document.getElementById("refuerzo2").innerText = gearsReales[1] ? gearsReales[1].name : "Ninguno";
            document.getElementById("hiper").innerText = (bReal.power === 11 && b.h !== "Sin Hipercarga") ? b.h : "No disponible";
          }
        } else {
          const r = [...refuerzos].sort(() => 0.5 - Math.random());
          const listaG = b.g || ["---"];
          const listaE = b.e || b.s || ["---"];
          document.getElementById("gadget").innerText = listaG[Math.floor(Math.random() * listaG.length)];
          document.getElementById("estelar").innerText = listaE[Math.floor(Math.random() * listaE.length)];
          document.getElementById("refuerzo1").innerText = r[0] || "---";
          document.getElementById("refuerzo2").innerText = r[1] || "---";
          document.getElementById("hiper").innerText = b.h || "Sin Hipercarga";
        }

        if (document.getElementById("chkNoRepetir").checked) {
          usados.add(b.n);
          actualizarHistorial();
        }
      } finally {
        document.getElementById("btnCalidad").disabled = false;
        recalcularCalidadesDisponibles();
      }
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

async function actualizarSubsYouTube() {
  const el = document.getElementById("textoSubsYt");
  if (!el) return;
  try {
    const resp = await fetch("/api/subs");
    if (!resp.ok) return;
    const data = await resp.json();
    if (data && data.subs && data.subs !== "---") {
      el.innerText = data.subs.toUpperCase();
    } else {
      el.innerText = "EN DIRECTO";
    }
  } catch (e) {}
}

// --- ARRANCAR MÚSICA AUTOMÁTICAMENTE AL ENTRAR O AL PRIMER TOQUE ---
function iniciarMusicaAutomatica() {
  const audio = document.getElementById("reproductorBrawl");
  const select = document.getElementById("selectMusica");
  if (!audio || !select || select.value === "off") return;

  if (!audio.src || !audio.src.includes(select.value)) {
    audio.src = `musica/${select.value}.mp3`;
    audio.volume = 0.25;
  }

  audio.play().then(() => {
    document.removeEventListener("click", iniciarMusicaAutomatica);
    document.removeEventListener("touchstart", iniciarMusicaAutomatica);
  }).catch(() => {
    // Si el navegador la bloquea al cargar, sonará en el primer toque del usuario
  });
}

window.addEventListener("load", iniciarMusicaAutomatica);
document.addEventListener("click", iniciarMusicaAutomatica);
document.addEventListener("touchstart", iniciarMusicaAutomatica);

actualizarSubsYouTube();
setInterval(actualizarSubsYouTube, 15000);

// --- REPRODUCCIÓN AUTOMÁTICA DE MÚSICA (ESTILO YOUTUBE) ---
let autoMusicaActivo = localStorage.getItem("carlutusAutoMusica") !== "false";

function actualizarVisualAutoMusica() {
  const btn = document.getElementById("btnAutoMusica");
  const audio = document.getElementById("reproductorBrawl");
  if (btn) {
    btn.innerText = autoMusicaActivo ? "🔁 Auto: ON" : "🔁 Auto: OFF";
    btn.style.background = autoMusicaActivo ? "#68fd58" : "#3b425c";
    btn.style.color = autoMusicaActivo ? "#000" : "#ccc";
  }
  if (audio) {
    audio.loop = !autoMusicaActivo;
  }
}

function alternarAutoMusica() {
  autoMusicaActivo = !autoMusicaActivo;
  localStorage.setItem("carlutusAutoMusica", autoMusicaActivo);
  actualizarVisualAutoMusica();
  if (typeof tocarSonido === "function") tocarSonido("tic");
}

window.addEventListener("load", () => {
  actualizarVisualAutoMusica();
  const audio = document.getElementById("reproductorBrawl");
  const select = document.getElementById("selectMusica");

  if (audio && select) {
    audio.addEventListener("ended", () => {
      if (!autoMusicaActivo || select.value === "off") return;

      // Buscar todas las canciones válidas (excluyendo "off")
      const canciones = Array.from(select.options).filter(op => op.value !== "off");
      if (canciones.length === 0) return;

      const idxActual = canciones.findIndex(op => op.value === select.value);
      const siguiente = canciones[(idxActual + 1) % canciones.length];

      select.value = siguiente.value;
      audio.src = `musica/${siguiente.value}.mp3`;
      audio.volume = 0.25;
      audio.play().catch(() => {});
    });
  }
});
