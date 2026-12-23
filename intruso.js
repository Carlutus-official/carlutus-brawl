// --- MINIJUEGO 5: EL INTRUSO MULTICATEGORÍA (@CARLUTUS) ---
let intrusoRacha = 0;
let intrusoActivo = false;
let intrusoCorrecto = "";
let intrusoExplicacionFallo = "";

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
  if (msgEl) msgEl.innerText = "👀 3 comparten Calidad, Rol o Año... ¡Toca al INTRUSO!";

  generarRondaIntruso();
}

function generarRondaIntruso() {
  const grid = document.getElementById("gridIntruso");
  if (!grid) return;

  // Usar la base completa de Brawldle (tiene calidad, rol, año, etc.)
  const todos = (typeof brawlersData !== "undefined" && brawlersData.length > 0)
    ? brawlersData
    : (typeof obtenerTodosLosBrawlersStarr === "function" ? obtenerTodosLosBrawlersStarr() : []);

  if (todos.length < 10) return;

  const criterios = [
    { campo: "calidad", etiqueta: "la calidad" },
    { campo: "rol", etiqueta: "el rol" },
    { campo: "anio", etiqueta: "el año de salida" }
  ];

  const criteriosValidos = criterios.filter(c => {
    const vals = new Set(todos.map(b => b[c.campo]).filter(Boolean));
    return vals.size >= 2;
  });

  const criterioElegido = criteriosValidos[Math.floor(Math.random() * criteriosValidos.length)] || criterios[0];

  const grupos = {};
  todos.forEach(b => {
    const val = b[criterioElegido.campo];
    if (!val) return;
    if (!grupos[val]) grupos[val] = [];
    grupos[val].push(b);
  });

  const valoresValidos = Object.keys(grupos).filter(v => grupos[v].length >= 4);
  if (valoresValidos.length < 2) return;

  const valMayoria = valoresValidos[Math.floor(Math.random() * valoresValidos.length)];
  let valIntruso = valoresValidos[Math.floor(Math.random() * valoresValidos.length)];
  while (valIntruso === valMayoria) {
    valIntruso = valoresValidos[Math.floor(Math.random() * valoresValidos.length)];
  }

  const poolMayoria = [...grupos[valMayoria]].sort(() => Math.random() - 0.5).slice(0, 3);
  const poolIntruso = [...grupos[valIntruso]].sort(() => Math.random() - 0.5)[0];

  intrusoCorrecto = poolIntruso.nombre;
  intrusoExplicacionFallo = `El intruso era <b>${poolIntruso.nombre}</b> (${criterioElegido.etiqueta}: <b>${valIntruso}</b>; los otros 3 eran <b>${valMayoria}</b>).`;

  const cuarteto = [
    ...poolMayoria.map(b => ({ ...b, esIntruso: false, dato: valMayoria, etiq: criterioElegido.etiqueta })),
    { ...poolIntruso, esIntruso: true, dato: valIntruso, etiq: criterioElegido.etiqueta }
  ].sort(() => Math.random() - 0.5);

  const cdnBase = "https://" + ["cdn", "brawlify", "com"].join(".") + "/brawlers/borderless/";

  grid.innerHTML = cuarteto.map(b => {
    const bId = b.id || (typeof idsBrawlers !== "undefined" ? (idsBrawlers[b.nombre] || idsBrawlers[b.nombre.toUpperCase()]) : null);
    const urlFoto = bId ? `${cdnBase}${bId}.png` : (b.img && b.img.startsWith("http") ? b.img : "");
    return `
      <div onclick="elegirCartaIntruso('${b.nombre.replace(/'/g, "\\'")}', ${b.esIntruso}, '${b.dato}', '${valMayoria}', '${b.etiq}')"
           style="background:#0f1322; border:2.5px solid #2a3559; border-radius:14px; padding:10px; cursor:pointer; transition:transform 0.15s; text-align:center;"
           onmouseover="this.style.borderColor='#00d2ff'; this.style.transform='scale(1.03)'"
           onmouseout="this.style.borderColor='#2a3559'; this.style.transform='scale(1)'">
        ${urlFoto ? `<img src="${urlFoto}" alt="${b.nombre}" style="width:76px; height:76px; object-fit:contain; border-radius:10px;">` : ""}
        <div style="font-weight:bold; color:#fff; font-size:0.95rem; margin-top:6px;">${b.nombre}</div>
      </div>
    `;
  }).join("");
}


function elegirCartaIntruso(nombreElegido, esIntruso, datoElegido, datoMayoria, etiqueta) {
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
    if (msgEl) msgEl.innerHTML = `<span style="color:#68fd58;">✅ ¡CORRECTO! <b>${nombreElegido}</b> tiene ${etiqueta} <b>${datoElegido}</b> (los otros 3 eran <b>${datoMayoria}</b>).${extraPremio}</span>`;

    setTimeout(() => {
      if (intrusoActivo) generarRondaIntruso();
    }, 1300);
  } else {
    intrusoActivo = false;
    if (typeof tocarSonido === "function") tocarSonido("tic");
    if (msgEl) msgEl.innerHTML = `<span style="color:#ff3b3b;">❌ ¡FALLASTE! ${intrusoExplicacionFallo}</span>`;
    if (grid) {
      grid.innerHTML = `<button onclick="iniciarPartidaIntruso()" style="grid-column: span 2; background:#ffcc00; color:#000; border:2.5px solid #000; border-radius:12px; padding:12px; font-family:inherit; font-weight:bold; cursor:pointer; box-shadow:0 4px 0 #000;">🔄 Jugar otra partida</button>`;
    }
  }
}

window.addEventListener("load", () => {
  actualizarContadorIntruso();
  if (typeof devResetLimites === "function") {
    const origReset = devResetLimites;
    devResetLimites = function() {
      localStorage.removeItem("carlutusLimitesIntruso");
      actualizarContadorIntruso();
      return origReset.apply(this, arguments);
    };
  }
});
