// --- MINIJUEGO 5: EL INTRUSO (¿CUÁL NO ENCAJA?) ---
let intrusoRacha = 0;
let intrusoActivo = false;
let intrusoCorrecto = "";

function obtenerPartidasIntrusoHoy() {
  const hoy = new Date().toLocaleDateString("es-ES");
  const datos = JSON.parse(localStorage.getItem("carlutusLimitesIntruso") || "null");
  if (!datos || datos.fecha !== hoy) {
    return { fecha: hoy, jugadas: 0 };
  }
  return datos;
}

function guardarPartidaIntrusoHoy() {
  const datos = obtenerPartidasIntrusoHoy();
  datos.jugadas += 1;
  localStorage.setItem("carlutusLimitesIntruso", JSON.stringify(datos));
  actualizarContadorIntruso();
}

function actualizarContadorIntruso() {
  const el = document.getElementById("contadorIntrusoHoy");
  if (!el) return;
  const datos = obtenerPartidasIntrusoHoy();
  const restantes = Math.max(0, 3 - datos.jugadas);
  el.innerText = `Partidas hoy: ${restantes} / 3`;
}

function iniciarPartidaIntruso() {
  const datos = obtenerPartidasIntrusoHoy();
  if (datos.jugadas >= 3 && !intrusoActivo) {
    alert("⏳ Ya has jugado tus 3 partidas de El Intruso hoy. ¡Vuelve mañana!");
    return;
  }

  if (!intrusoActivo) {
    guardarPartidaIntrusoHoy();
    intrusoRacha = 0;
    intrusoActivo = true;
  }

  const rachaEl = document.getElementById("rachaIntrusoTxt");
  if (rachaEl) rachaEl.innerText = `🔥 Racha actual: ${intrusoRacha}`;

  const msgEl = document.getElementById("mensajeIntruso");
  if (msgEl) msgEl.innerText = "👀 3 son de la misma calidad... ¡Toca al INTRUSO!";

  generarRondaIntruso();
}

function generarRondaIntruso() {
  const grid = document.getElementById("gridIntruso");
  if (!grid) return;

  // Obtener la lista completa de Brawlers con su calidad y retrato
  let todos = [];
  if (typeof obtenerTodosLosBrawlersStarr === "function") {
    todos = obtenerTodosLosBrawlersStarr();
  } else if (typeof brawlersData !== "undefined") {
    todos = brawlersData;
  }

  if (todos.length < 10) {
    grid.innerHTML = `<div style="grid-column: span 2; color:#ff5e5e;">⚠️ Cargando datos de Brawlers, inténtalo de nuevo en un segundo.</div>`;
    return;
  }

  // Agrupar Brawlers por su calidad
  const grupos = {};
  todos.forEach(b => {
    const cal = b.calidad || b.rarity || "Especial";
    if (!grupos[cal]) grupos[cal] = [];
    grupos[cal].push(b);
  });

  const calidadesValidas = Object.keys(grupos).filter(c => grupos[c].length >= 4);
  if (calidadesValidas.length < 2) return;

  // Elegir calidad mayoritaria (3 Brawlers) y calidad del intruso (1 Brawler)
  const calMayoria = calidadesValidas[Math.floor(Math.random() * calidadesValidas.length)];
  let calIntruso = calidadesValidas[Math.floor(Math.random() * calidadesValidas.length)];
  while (calIntruso === calMayoria) {
    calIntruso = calidadesValidas[Math.floor(Math.random() * calidadesValidas.length)];
  }

  const poolMayoria = [...grupos[calMayoria]].sort(() => Math.random() - 0.5).slice(0, 3);
  const poolIntruso = [...grupos[calIntruso]].sort(() => Math.random() - 0.5)[0];

  intrusoCorrecto = poolIntruso.nombre;

  const cuarteto = [
    ...poolMayoria.map(b => ({ ...b, esIntruso: false, cal: calMayoria })),
    { ...poolIntruso, esIntruso: true, cal: calIntruso }
  ].sort(() => Math.random() - 0.5);

  grid.innerHTML = cuarteto.map(b => `
    <div onclick="elegirCartaIntruso('${b.nombre.replace(/'/g, "\\'")}', ${b.esIntruso}, '${b.cal}', '${calMayoria}')"
         style="background:#0f1322; border:2.5px solid #2a3559; border-radius:14px; padding:10px; cursor:pointer; transition:transform 0.15s; text-align:center;"
         onmouseover="this.style.borderColor='#00d2ff'; this.style.transform='scale(1.03)'"
         onmouseout="this.style.borderColor='#2a3559'; this.style.transform='scale(1)'">
      <img src="${b.img || 'https://brawlify.com'}" alt="${b.nombre}" style="width:76px; height:76px; object-fit:contain; border-radius:10px;">
      <div style="font-weight:bold; color:#fff; font-size:0.9rem; margin-top:6px;">${b.nombre}</div>
    </div>
  `).join("");
}


function elegirCartaIntruso(nombreElegido, esIntruso, calElegida, calMayoria) {
  if (!intrusoActivo) return;
  const grid = document.getElementById("gridIntruso");
  const msgEl = document.getElementById("mensajeIntruso");
  const rachaEl = document.getElementById("rachaIntrusoTxt");

  if (esIntruso) {
    intrusoRacha++;
    if (typeof tocarSonido === "function") tocarSonido("ganar");
    if (typeof ganarXpMaestria === "function") ganarXpMaestria(10, "Intruso");

    let extraPremio = "";
    if (intrusoRacha % 5 === 0 && typeof starrEstado !== "undefined") {
      starrEstado.drops = (starrEstado.drops || 0) + 1;
      if (typeof guardarProgresoStarr === "function") guardarProgresoStarr();
      extraPremio = " 🎁 ¡+1 STARR DROP!";
    }

    if (rachaEl) rachaEl.innerText = `🔥 Racha actual: ${intrusoRacha}`;
    if (msgEl) msgEl.innerHTML = `<span style="color:#68fd58;">✅ ¡CORRECTO! ${nombreElegido} es <b>${calElegida}</b> (los otros eran ${calMayoria}).${extraPremio}</span>`;

    setTimeout(() => {
      if (intrusoActivo) generarRondaIntruso();
    }, 1100);
  } else {
    intrusoActivo = false;
    if (typeof tocarSonido === "function") tocarSonido("tic");
    if (msgEl) msgEl.innerHTML = `<span style="color:#ff3b3b;">❌ ¡FALLASTE! ${nombreElegido} también es <b>${calMayoria}</b>. El intruso era <b>${intrusoCorrecto}</b>.</span>`;
    if (grid) {
      grid.innerHTML = `<button onclick="iniciarPartidaIntruso()" style="grid-column: span 2; background:#ffcc00; color:#000; border:2.5px solid #000; border-radius:12px; padding:12px; font-family:inherit; font-weight:bold; cursor:pointer; box-shadow:0 4px 0 #000;">🔄 Jugar otra partida</button>`;
    }
  }
}

window.addEventListener("load", () => {
  actualizarContadorIntruso();
  // Conectar también con el botón de Resetear Límite Diario del Panel Dev
  if (typeof devResetLimites === "function") {
    const origReset = devResetLimites;
    devResetLimites = function() {
      localStorage.removeItem("carlutusLimitesIntruso");
      actualizarContadorIntruso();
      return origReset.apply(this, arguments);
    };
  }
});
