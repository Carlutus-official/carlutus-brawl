let starrEstado = JSON.parse(localStorage.getItem("carlutusStarr") || "null") || {
  drops: 2,
  monedas: 0,
  creditos: 0,
  desbloqueados: []
};


let toquesActuales = 0;
let rarezaIdx = 0;
let starrAbierto = false;

const rarezasStarr = [
  { nombre: "ESPECIAL", color: "#68fd58", probSubir: 0.55 },
  { nombre: "SUPERESPECIAL", color: "#5ab3ff", probSubir: 0.45 },
  { nombre: "ÉPICO", color: "#d850ff", probSubir: 0.35 },
  { nombre: "MÍTICO", color: "#fe5e72", probSubir: 0.25 },
  { nombre: "LEGENDARIO", color: "#fff11e", probSubir: 0 }
];

const tablaRecursosStarr = [
  { monedas: 10, creditos: 5 },
  { monedas: 25, creditos: 15 },
  { monedas: 50, creditos: 30 },
  { monedas: 100, creditos: 70 },
  { monedas: 200, creditos: 100 }
];

function guardarProgresoStarr() {
  localStorage.setItem("carlutusStarr", JSON.stringify(starrEstado));
  actualizarVistaStarr();
}

function darRecompensaJuego(dropsExtra = 0, monedasExtra = 0, motivo = "") {
  starrEstado.drops = (starrEstado.drops || 0) + dropsExtra;
  starrEstado.monedas = (starrEstado.monedas || 0) + monedasExtra;
  guardarProgresoStarr();
  if (motivo) {
    const aviso = document.getElementById("starrRecompensa");
    if (aviso) aviso.innerHTML = `🎁 <b>${motivo}</b> (+${dropsExtra} Starr Drop, +${monedasExtra} 🪙)`;
  }
}

function obtenerTodosLosBrawlersStarr() {
  const lista = [];
  if (typeof brawlersDB === "undefined") return lista;
  const colores = { Especial: "#68fd58", Superespecial: "#5ab3ff", Épico: "#d850ff", Mítico: "#fe5e72", Legendario: "#fff11e", Ultra: "#ff7b00" };
  Object.keys(brawlersDB).forEach(calidad => {
    (brawlersDB[calidad] || []).forEach(b => {
      lista.push({ nombre: b.n, calidad: calidad, color: colores[calidad] || "#fff" });
    });
  });
  return lista;
}

function intentarAbrirStarrDrop() {
  if ((starrEstado.drops || 0) <= 0) {
    document.getElementById("starrRecompensa").innerHTML = "🔒 <b>¡No te quedan Starr Drops!</b> Gana en <i>Brawldle</i>, <i>¿Quién tiene más copas?</i> o compra uno con Monedas.";
    return;
  }
  starrEstado.drops--;
  guardarProgresoStarr();
  lanzarPantallaStarr(0);
}

function lanzarPantallaStarr(nivelInicial = 0) {
  toquesActuales = 1;
  rarezaIdx = nivelInicial;
  starrAbierto = false;

  document.getElementById("pantallaStarr").style.display = "flex";
  document.getElementById("estrellaGigante").style.display = "block";
  document.getElementById("cajaPremioFull").style.display = "none";
  document.getElementById("instruccionToques").style.display = "block";

  actualizarVisualEstrella();
  if (typeof tocarSonido === "function") tocarSonido("tic");
}

function actualizarVisualEstrella() {
  const r = rarezasStarr[rarezaIdx];
  const titulo = document.getElementById("tituloRarezaStarr");
  titulo.innerText = r.nombre;
  titulo.style.color = r.color;

  document.getElementById("polyEstrella").setAttribute("fill", r.color);
  document.getElementById("instruccionToques").innerText = `👆 ¡TOCA LA PANTALLA! (${toquesActuales} / 4)`;

  const estrella = document.getElementById("estrellaGigante");
  estrella.classList.remove("sacudida-starr");
  void estrella.offsetWidth;
  estrella.classList.add("sacudida-starr");
}

function clicPantallaStarr() {
  if (starrAbierto) return;
  toquesActuales++;

  if (toquesActuales <= 4) {
    if (Math.random() < rarezasStarr[rarezaIdx].probSubir && rarezaIdx < 4) {
      rarezaIdx++;
      if (typeof tocarSonido === "function") tocarSonido("ganar");
    } else {
      if (typeof tocarSonido === "function") tocarSonido("tic");
    }
    actualizarVisualEstrella();
  } else {
    starrAbierto = true;
    document.getElementById("estrellaGigante").style.display = "none";
    document.getElementById("instruccionToques").style.display = "none";
    document.getElementById("cajaPremioFull").style.display = "block";
    abrirStarrDropFinal(rarezaIdx);
  }
}

function cerrarPantallaStarr() {
  document.getElementById("pantallaStarr").style.display = "none";
}

function elegirBrawlerPorReglas(nivelRareza) {
  const todos = obtenerTodosLosBrawlersStarr();
  const faltan = todos.filter(b => !starrEstado.desbloqueados.includes(b.nombre));
  if (faltan.length === 0) return null;

  const tirada = Math.random();
  let calidadObjetivo = null;

  if (nivelRareza === 2) {
    if (tirada < 0.25) calidadObjetivo = "Especial";
    else if (tirada < 0.37) calidadObjetivo = "Superespecial";
  } else if (nivelRareza === 3) {
    if (tirada < 0.25) calidadObjetivo = "Épico";
    else if (tirada < 0.33) calidadObjetivo = "Mítico";
  } else if (nivelRareza === 4) {
    if (tirada < 0.16) calidadObjetivo = "Mítico";
    else if (tirada < 0.22) calidadObjetivo = "Legendario";
  }

  if (!calidadObjetivo) return null;

  const candidatos = faltan.filter(b => b.calidad === calidadObjetivo);
  if (candidatos.length === 0) return null;
  return candidatos[Math.floor(Math.random() * candidatos.length)];
}

function abrirStarrDropFinal(nivelRareza) {
  const iconoFull = document.getElementById("iconoPremioFull");
  const textoFull = document.getElementById("textoPremioFull");
  const cajaFull = document.getElementById("cajaPremioFull");
  cajaFull.style.borderColor = rarezasStarr[nivelRareza].color;

  const brawlerGanado = nivelRareza >= 2 ? elegirBrawlerPorReglas(nivelRareza) : null;

  if (brawlerGanado) {
    starrEstado.desbloqueados.push(brawlerGanado.nombre);
    iconoFull.innerText = "🌟";
    textoFull.innerHTML = `¡NUEVO BRAWLER!<br><span style="color:${brawlerGanado.color}; font-size:2.6rem;">${brawlerGanado.nombre}</span><br><span style="font-size:1.1rem; color:#ccc;">(${brawlerGanado.calidad})</span>`;
    document.getElementById("starrRecompensa").innerHTML = `🎉 Desbloqueaste a <b style="color:${brawlerGanado.color};">${brawlerGanado.nombre}</b>`;
  } else {
    const rec = tablaRecursosStarr[nivelRareza];
    if (Math.random() < 0.55) {
      starrEstado.monedas += rec.monedas;
      iconoFull.innerText = "🪙";
      textoFull.innerHTML = `+${rec.monedas}<br><span style="color:#ffcc00;">MONEDAS</span>`;
      document.getElementById("starrRecompensa").innerHTML = `🪙 Ganaste <b>+${rec.monedas} Monedas</b>`;
    } else {
      starrEstado.creditos += rec.creditos;
      iconoFull.innerText = "🎟️";
      textoFull.innerHTML = `+${rec.creditos}<br><span style="color:#00d2ff;">TICKETS</span>`;
      document.getElementById("starrRecompensa").innerHTML = `🎟️ Ganaste <b>+${rec.creditos} Tickets</b>`;
    }
  }

  if (typeof tocarSonido === "function") tocarSonido("ganar");
  guardarProgresoStarr();
}

function comprarStarrNormal() {
  if (starrEstado.monedas < 200) {
    document.getElementById("starrRecompensa").innerText = "⚠️ Necesitas 200 Monedas. ¡Juega Brawldle o ¿Quién tiene más copas? para ganar!";
    return;
  }
  starrEstado.monedas -= 200;
  guardarProgresoStarr();
  lanzarPantallaStarr(0);
}

function comprarLegendario() {
  if (starrEstado.monedas < 1000) {
    document.getElementById("starrRecompensa").innerText = "⚠️ Necesitas 1000 Monedas para un Starr Drop Legendario.";
    return;
  }
  starrEstado.monedas -= 1000;
  guardarProgresoStarr();
  lanzarPantallaStarr(4);
}

function canjearBrawlerCreditos() {
  if (starrEstado.creditos < 250) {
    document.getElementById("starrRecompensa").innerText = "⚠️ Necesitas 250 Tickets para desbloquear un Brawler.";
    return;
  }
  const todos = obtenerTodosLosBrawlersStarr();
  const faltan = todos.filter(b => !starrEstado.desbloqueados.includes(b.nombre));
  if (faltan.length === 0) {
    document.getElementById("starrRecompensa").innerText = "🏆 ¡Ya tienes TODOS los Brawlers del álbum!";
    return;
  }
  starrEstado.creditos -= 250;
  const nuevo = faltan[Math.floor(Math.random() * faltan.length)];
  starrEstado.desbloqueados.push(nuevo.nombre);
  document.getElementById("starrRecompensa").innerHTML = `🎟️ ¡Canjeado! Desbloqueaste a <span style="color:${nuevo.color};">${nuevo.nombre}</span>`;
  if (typeof tocarSonido === "function") tocarSonido("ganar");
  guardarProgresoStarr();
}

function reiniciarAlbumStarr() {
  if (!confirm("¿Seguro que quieres reiniciar tu álbum y volver a 0?")) return;
  starrEstado = { drops: 0, monedas: 0, creditos: 0, desbloqueados: [] };
  document.getElementById("starrRecompensa").innerText = "Álbum reiniciado a 0. ¡Juega minijuegos para ganar Starr Drops!";
  guardarProgresoStarr();
}

let mapaRetratosBrawlers = {};

async function cargarRetratosOficiales() {
  if (Object.keys(mapaRetratosBrawlers).length > 0) return;
  try {
    const hostApi = ["api", "brawlify", "com"].join(".");
    const resp = await fetch(`https://${hostApi}/v1/brawlers`);
    const data = await resp.json();
    (data.list || []).forEach(b => {
      const clave = b.name.toUpperCase().replace(/[^A-Z0-9]/g, "");
      mapaRetratosBrawlers[clave] = b.imageUrl;
    });
    actualizarVistaStarr();
  } catch (e) {
    console.log("No se pudieron cargar los retratos");
  }
}

let mapaRetratosBrawlers = {};

async function cargarRetratosOficiales() {
  if (Object.keys(mapaRetratosBrawlers).length > 0) return;
  try {
    const hostApi = ["api", "brawlify", "com"].join(".");
    const resp = await fetch(`https://${hostApi}/v1/brawlers`);
    const data = await resp.json();
    (data.list || []).forEach(b => {
      const clave = b.name.toUpperCase().replace(/[^A-Z0-9]/g, "");
      mapaRetratosBrawlers[clave] = b.imageUrl2 || b.imageUrl;
    });
    actualizarVistaStarr();
  } catch (e) {}
}

function actualizarVistaStarr() {
  const mEl = document.getElementById("starrMonedas");
  if (!mEl) return;

  const drops = starrEstado.drops || 0;
  mEl.innerText = (starrEstado.monedas || 0).toLocaleString("es-ES");
  document.getElementById("starrCreditos").innerText = (starrEstado.creditos || 0).toLocaleString("es-ES");
  document.getElementById("starrDropsDisponibles").innerText = drops;

  const btnAbrir = document.getElementById("btnStarrDrop");
  if (btnAbrir) {
    btnAbrir.style.background = drops > 0 ? "#ffcc00" : "#3b425c";
    btnAbrir.style.color = drops > 0 ? "#000" : "#999";
    btnAbrir.innerHTML = drops > 0
      ? `🎁 ABRIR STARR DROP (${drops})<br><span style="font-size:0.85rem;">¡Listo para abrir a pantalla completa!</span>`
      : `🔒 SIN STARR DROPS (0)<br><span style="font-size:0.85rem;">Gana jugando arriba o compra abajo</span>`;
  }

  const todos = obtenerTodosLosBrawlersStarr();
  document.getElementById("starrContadorAlbum").innerText = `${starrEstado.desbloqueados.length} / ${todos.length}`;

  const grid = document.getElementById("gridAlbumStarr");
  grid.innerHTML = todos.map(b => {
    const loTiene = starrEstado.desbloqueados.includes(b.nombre);
    const clave = b.nombre.toUpperCase().replace(/[^A-Z0-9]/g, "");
    const foto = mapaRetratosBrawlers[clave];

    if (loTiene) {
      const imgHtml = foto ? `<img src="${foto}" alt="${b.nombre}" class="album-retrato">` : "";
      return `<div class="album-item album-ok" style="border-color:${b.color}; color:${b.color};">${imgHtml}<span>${b.nombre}</span></div>`;
    } else {
      return `<div class="album-item album-lock">🔒<br>???</div>`;
    }
  }).join("");
}

cargarRetratosOficiales();
setTimeout(actualizarVistaStarr, 300);

// --- MODO DESARROLLADOR PRIVADO ---
(async function verificarAccesoDev() {
  const params = new URLSearchParams(window.location.search);
  const clave = params.get("dev");
  if (!clave) return;

  try {
    const resp = await fetch(`/api/dev?pass=${encodeURIComponent(clave)}`);
    if (resp.ok) {
      window.history.replaceState({}, document.title, window.location.pathname);
      abrirPanelDesarrollador();
    }
  } catch (e) {}
})();

function abrirPanelDesarrollador() {
  if (document.getElementById("panelDevFlotante")) return;
  const panel = document.createElement("div");
  panel.id = "panelDevFlotante";
  panel.style.cssText = "position:fixed; bottom:15px; right:15px; background:#0f1322; border:3px solid #ff3b3b; border-radius:16px; padding:15px; z-index:9998; box-shadow:0 10px 30px rgba(0,0,0,0.9); text-align:center; max-width:260px;";
  panel.innerHTML = `
    <div style="color:#ff3b3b; font-weight:bold; margin-bottom:10px; font-size:1.1rem;">🛠️ PANEL DEV @CARLUTUS</div>
    <div style="display:flex; flex-direction:column; gap:8px;">
      <button onclick="devDarRecursos(20, 5000, 2500)" style="background:#ffcc00; color:#000; border:2px solid #000; border-radius:8px; padding:8px; cursor:pointer;">🎁 +20 Drops | +5000 🪙 | +2500 🎟️</button>
      <button onclick="devDesbloquearTodos()" style="background:#d850ff; color:#fff; border:2px solid #000; border-radius:8px; padding:8px; cursor:pointer;">🌟 Desbloquear Todo el Álbum</button>
      <button onclick="devResetLimites()" style="background:#00d2ff; color:#000; border:2px solid #000; border-radius:8px; padding:8px; cursor:pointer;">🔄 Resetear Límite Diario (0/3)</button>
      <button onclick="document.getElementById('panelDevFlotante').remove()" style="background:#333; color:#fff; border:none; border-radius:8px; padding:6px; cursor:pointer; margin-top:4px;">✖ Cerrar Panel</button>
    </div>
  `;
  document.body.appendChild(panel);
}

function devDarRecursos(drops, monedas, tickets) {
  starrEstado.drops = (starrEstado.drops || 0) + drops;
  starrEstado.monedas = (starrEstado.monedas || 0) + monedas;
  starrEstado.creditos = (starrEstado.creditos || 0) + tickets;
  guardarProgresoStarr();
  if (typeof tocarSonido === "function") tocarSonido("ganar");
}

function devDesbloquearTodos() {
  const todos = obtenerTodosLosBrawlersStarr();
  starrEstado.desbloqueados = todos.map(b => b.nombre);
  guardarProgresoStarr();
  if (typeof tocarSonido === "function") tocarSonido("ganar");
}

function devResetLimites() {
  const hoy = new Date().toLocaleDateString("es-ES");
  localStorage.setItem("carlutusLimites", JSON.stringify({ fecha: hoy, brawldle: 0, hol: 0 }));
  alert("✅ Límites diarios de minijuegos reseteados a 0/3.");
}
