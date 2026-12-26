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
  { nombre: "LEGENDARIO", color: "#fff11e", probSubir: 0.12 },
  { nombre: "ULTRA", color: "#ff7b00", probSubir: 0 }
];

const tablaRecursosStarr = [
  { monedas: 10, creditos: 5 },
  { monedas: 25, creditos: 15 },
  { monedas: 50, creditos: 30 },
  { monedas: 100, creditos: 70 },
  { monedas: 200, creditos: 100 },
  { monedas: 500, creditos: 250 }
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
  const r = rarezasStarr[rarezaIdx] || rarezasStarr[0];
  const titulo = document.getElementById("tituloRarezaStarr");
  const poly = document.getElementById("polyEstrella");
  const inst = document.getElementById("instruccionToques");

  if (titulo) {
    titulo.innerText = r.nombre;
    if (rarezaIdx === 5) {
      titulo.style.background = "linear-gradient(90deg, #ff2a5f, #ffcc00, #68fd58, #00d2ff)";
      titulo.style.webkitBackgroundClip = "text";
      titulo.style.webkitTextFillColor = "transparent";
    } else {
      titulo.style.background = "none";
      titulo.style.webkitTextFillColor = r.color;
      titulo.style.color = r.color;
    }
  }

  if (poly) {
    poly.setAttribute("fill", rarezaIdx === 5 ? "url(#arcoirisUltra)" : r.color);
  }

  if (inst) {
    inst.innerText = `👆 ¡TOCA LA PANTALLA! (${toquesActuales} / 4)`;
  }

  const ojosNormales = document.getElementById("ojosNormalesStarr");
  const gafas = document.getElementById("gafasStarr");
  if (ojosNormales && gafas) {
    const esAlta = rarezaIdx >= 3;
    ojosNormales.style.display = esAlta ? "none" : "block";
    gafas.style.display = esAlta ? "block" : "none";
  }

  const estrella = document.getElementById("estrellaGigante");
  if (estrella) {
    estrella.style.filter = `drop-shadow(0 0 32px ${r.color})`;
    estrella.classList.remove("sacudida-starr");
    void estrella.offsetWidth;
    estrella.classList.add("sacudida-starr");
  }
}

function clicPantallaStarr() {
  if (starrAbierto) return;
  toquesActuales++;

  if (toquesActuales <= 4) {
    const prob = (rarezasStarr[rarezaIdx] && rarezasStarr[rarezaIdx].probSubir) || 0;
    if (Math.random() < prob && rarezaIdx < 5) {
      rarezaIdx++;
      if (typeof tocarSonido === "function") tocarSonido("ganar");
    } else {
      if (typeof tocarSonido === "function") tocarSonido("tic");
    }
    actualizarVisualEstrella();
  } else {
    starrAbierto = true;
    const estrella = document.getElementById("estrellaGigante");
    const inst = document.getElementById("instruccionToques");
    const caja = document.getElementById("cajaPremioFull");
    if (estrella) estrella.style.display = "none";
    if (inst) inst.style.display = "none";
    if (caja) caja.style.display = "block";
    abrirStarrDropFinal(rarezaIdx);
  }
}

function cerrarPantallaStarr() {
  const pantalla = document.getElementById("pantallaStarr");
  if (pantalla) pantalla.style.display = "none";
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
  } else if (nivelRareza === 5) {
    if (tirada < 0.40) calidadObjetivo = "Ultra";
    else if (tirada < 0.60) calidadObjetivo = "Legendario";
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
    const fotoGanada = obtenerFotoBrawler(brawlerGanado.nombre);
    iconoFull.innerHTML = fotoGanada ? `<img src="${fotoGanada}" style="width:110px;height:110px;border-radius:16px;border:4px solid #000;">` : "🌟";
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
    document.getElementById("starrRecompensa").innerText = "⚠️ Necesitas 200 Monedas.";
    return;
  }
  starrEstado.monedas -= 200;
  guardarProgresoStarr();
  lanzarPantallaStarr(0);
}

function comprarLegendario() {
  if (starrEstado.monedas < 1000) {
    document.getElementById("starrRecompensa").innerText = "⚠️ Necesitas 1000 Monedas.";
    return;
  }
  starrEstado.monedas -= 1000;
  guardarProgresoStarr();
  lanzarPantallaStarr(4);
}

function canjearBrawlerCreditos() {
  if (starrEstado.creditos < 250) {
    document.getElementById("starrRecompensa").innerText = "⚠️ Necesitas 250 Tickets.";
    return;
  }
  const todos = obtenerTodosLosBrawlersStarr();
  const faltan = todos.filter(b => !starrEstado.desbloqueados.includes(b.nombre));
  if (faltan.length === 0) return;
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
  document.getElementById("starrRecompensa").innerText = "Álbum reiniciado a 0.";
  guardarProgresoStarr();
}

const aliasEspanolIngles = {
  "SEORP": "MRP", "SENORP": "MRP", "SRP": "MRP",
  "GENIO": "GENE", "LARRYYLAWRIE": "LARRYLAWRIE",
  "THUNDERFROGS": "THUNDER", "THUNDERFROG": "THUNDER"
};

const idsBrawlersExactos = {
  "SHELLY": 16000000, "COLT": 16000001, "BULL": 16000002, "BROCK": 16000003, "RICO": 16000004,
  "SPIKE": 16000005, "BARLEY": 16000006, "JESSIE": 16000007, "NITA": 16000008, "DYNAMIKE": 16000009,
  "ELPRIMO": 16000010, "MORTIS": 16000011, "CROW": 16000012, "POCO": 16000013, "BO": 16000014,
  "PIPER": 16000015, "PAM": 16000016, "TARA": 16000017, "DARRYL": 16000018, "PENNY": 16000019,
  "FRANK": 16000020, "GENE": 16000021, "TICK": 16000022, "LEON": 16000023, "ROSA": 16000024,
  "CARL": 16000025, "BIBI": 16000026, "8BIT": 16000027, "SANDY": 16000028, "BEA": 16000029,
  "EMZ": 16000030, "MRP": 16000031, "MAX": 16000032, "JACKY": 16000034, "GALE": 16000035,
  "NANI": 16000036, "SPROUT": 16000037, "SURGE": 16000038, "COLETTE": 16000039, "AMBER": 16000040,
  "LOU": 16000041, "BYRON": 16000042, "EDGAR": 16000043, "RUFFS": 16000044, "STU": 16000045,
  "BELLE": 16000046, "SQUEAK": 16000047, "GROM": 16000048, "BUZZ": 16000049, "GRIFF": 16000050,
  "ASH": 16000051, "MEG": 16000052, "LOLA": 16000053, "FANG": 16000054, "EVE": 16000056,
  "JANET": 16000057, "BONNIE": 16000058, "OTIS": 16000059, "SAM": 16000060, "GUS": 16000061,
  "BUSTER": 16000062, "CHESTER": 16000063, "GRAY": 16000064, "MANDY": 16000065, "RT": 16000066,
  "WILLOW": 16000067, "MAISIE": 16000068, "HANK": 16000069, "CORDELIUS": 16000070, "DOUG": 16000071,
  "PEARL": 16000072, "CHUCK": 16000073, "CHARLIE": 16000074, "MICO": 16000075, "KIT": 16000076,
  "LARRYLAWRIE": 16000077, "MELODIE": 16000078, "ANGELO": 16000079, "DRACO": 16000080, "LILY": 16000081,
  "BERRY": 16000082, "CLANCY": 16000083, "MOE": 16000084, "KENJI": 16000085, "SHADE": 16000086,
  "JUJU": 16000087, "MEEPLE": 16000089, "OLLIE": 16000090, "LUMI": 16000091, "FINX": 16000092,
  "JAEYONG": 16000093, "KAZE": 16000094, "ALLI": 16000095, "TRUNK": 16000096, "MINA": 16000097,
  "ZIGGY": 16000098, "GIGI": 16000099, "PIERCE": 16000100, "GLOWBERT": 16000101, "SIRIUS": 16000102,
  "NAJIA": 16000103
};

async function sincronizarIdsOficialesSupercell() {
  try {
    const resp = await fetch("/api/brawlers");
    if (!resp.ok) return;
    const data = await resp.json();
    (data.items || []).forEach(b => {
      const clave = b.name.toUpperCase().replace(/[^A-Z0-9]/g, "");
      idsBrawlersExactos[clave] = b.id;
    });
    actualizarVistaStarr();
  } catch (e) {}
}

sincronizarIdsOficialesSupercell();

function obtenerFotoBrawler(nombre) {
  let clave = nombre.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (aliasEspanolIngles[clave]) clave = aliasEspanolIngles[clave];
  let id = idsBrawlersExactos[clave];
  if (!id && clave.includes("THUNDER")) {
    id = idsBrawlersExactos["THUNDER"] || idsBrawlersExactos["FROGS"] || idsBrawlersExactos["THUNDERFROGS"];
  }
  if (!id) return "";
  const cdn = ["cdn", "brawlify", "com"].join(".");
  return `https://${cdn}/brawlers/borderless/${id}.png`;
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
    const foto = obtenerFotoBrawler(b.nombre);
    if (loTiene) {
      return `<div class="album-item album-ok" style="border-color:${b.color}; color:${b.color};">
                ${foto ? `<img src="${foto}" alt="${b.nombre}" class="album-retrato" onerror="this.style.display='none'">` : ""}
                <span>${b.nombre}</span>
              </div>`;
    } else {
      return `<div class="album-item album-lock">🔒<br>???</div>`;
    }
  }).join("");
}

setTimeout(actualizarVistaStarr, 300);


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
      <button onclick="devResetearMisiones()" style="background:#e63946; color:#fff; border:2px solid #000; border-radius:8px; padding:8px; cursor:pointer; font-weight:bold;">🔄 Resetear Misiones</button>
      <button onclick="devDarXpMaestria(500)" style="background:#ff9f1c; color:#000; border:2px solid #000; border-radius:8px; padding:8px; cursor:pointer;">🎖️ +500 XP Maestría</button>
      <button onclick="devResetMaestria()" style="background:#fe5e72; color:#fff; border:2px solid #000; border-radius:8px; padding:8px; cursor:pointer;">🔄 Resetear Maestría (0 XP)</button>
      <button onclick="abrirVisorCuentasDev()" style="background:#00d2ff; color:#000; border:2px solid #000; border-radius:8px; padding:8px; cursor:pointer; font-weight:bold;">👥 Ver Visitantes Web</button>
      <button onclick="devAlternarModoRotativo()" style="background:#9b5de5; color:#fff; border:2px solid #000; border-radius:8px; padding:8px; cursor:pointer; font-weight:bold;">🔄 Cambiar Intruso / Silueta</button>
      <button onclick="devAlternarTandaMisiones()" style="background:#ff9f1c; color:#000; border:2px solid #000; border-radius:8px; padding:8px; cursor:pointer; font-weight:bold;">🔄 Cambiar Misiones (A / B)</button>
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
  localStorage.removeItem("carlutusLimitesIntruso");
  if (typeof resetearIntrusoTotal === "function") resetearIntrusoTotal();

  Object.keys(localStorage).forEach(clave => {
    const low = clave.toLowerCase();
    if (low.includes("limite") || low.includes("brawldle") || low.includes("hol") || low.includes("intruso")) {
      localStorage.removeItem(clave);
    }
  });

  if (typeof actualizarContadorIntruso === "function") actualizarContadorIntruso();
  if (typeof actualizarContadoresMinijuegos === "function") actualizarContadoresMinijuegos();

  const bEl = document.getElementById("contadorBrawldleHoy");
  if (bEl) bEl.innerText = "Partidas hoy: 3 / 3";

  const hEl = document.getElementById("contadorHolHoy");
  if (hEl) hEl.innerText = "Partidas hoy: 3 / 3";

  alert("✅ Límites diarios de todos los minijuegos reseteados a 0/3.");

}

function abrirLegendarioMision() {
  // Buscar la pantalla completa de Starr Drops y mostrarla
  const pantallas = document.querySelectorAll("[id*='starr' i], [id*='Starr'], [class*='overlay' i], [class*='modal' i]");
  pantallas.forEach(el => {
    if (el.innerHTML.includes("Toca") || el.id.toLowerCase().includes("overlay") || el.id.toLowerCase().includes("pantalla")) {
      el.style.display = "flex";
    }
  });

  // Forzar calidad Legendaria (índice 4) y saltar directamente a los 4 toques listos para abrir
  if (typeof rarezaActualStarr !== "undefined") rarezaActualStarr = 4;
  if (typeof nivelStarr !== "undefined") nivelStarr = 4;
  if (typeof toquesStarr !== "undefined") toquesStarr = 4;
  if (typeof toques !== "undefined") toques = 4;

  if (typeof actualizarVisualEstrella === "function") actualizarVisualEstrella();
  if (typeof clicPantallaStarr === "function") clicPantallaStarr();
}
