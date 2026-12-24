let intrusoRacha = 0;
let intrusoActivo = false;
let intrusoBloqueadoClic = false;
let intrusoCorrecto = "";
let intrusoExplicacionFallo = "";
let mapaFotosIntruso = {};

let MODO_ROTACION_HOY = (new Date().getDate() % 2 === 1) ? "silueta" : "intruso";

function devAlternarModoRotativo() {
  MODO_ROTACION_HOY = (MODO_ROTACION_HOY === "silueta") ? "intruso" : "silueta";
  intrusoActivo = false;
  intrusoBloqueadoClic = false;
  intrusoRacha = 0;

  const caja = document.getElementById("gridIntruso")?.parentElement;
  if (caja) {
    const desc = caja.querySelector("p");
    if (desc && MODO_ROTACION_HOY === "intruso") {
      desc.innerHTML = `3 Brawlers comparten <b>Calidad, Rol o Año de salida</b> y 1 es el intruso. ¡Descúbrelo! (+4 XP por acierto y +1 🎁 cada 10 seguidas)`;
    }
  }
  aplicarCabeceraRotacion();

  const msgEl = document.getElementById("mensajeIntruso");
  if (msgEl) msgEl.innerText = "Pulsa empezar para jugar";

  const grid = document.getElementById("gridIntruso");
  if (grid) {
    grid.innerHTML = `<button onclick="iniciarPartidaIntruso()" style="grid-column: span 2; background:#68fd58; color:#000; border:2.5px solid #000; border-radius:12px; padding:12px; font-family:inherit; font-weight:bold; cursor:pointer; box-shadow:0 4px 0 #000;">▶️ EMPEZAR PARTIDA</button>`;
  }
}

const DATOS_EXTRA_INTRUSO = {
  "Shelly": { rol: "Destructor", anio: "2017" }, "Nita": { rol: "Destructor", anio: "2017" },
  "Colt": { rol: "Destructor", anio: "2017" }, "Bull": { rol: "Tanque", anio: "2017" },
  "Brock": { rol: "Francotirador", anio: "2017" }, "El Primo": { rol: "Tanque", anio: "2017" },
  "Barley": { rol: "Artillero", anio: "2017" }, "Poco": { rol: "Apoyo", anio: "2017" },
  "Jessie": { rol: "Control", anio: "2017" }, "Dynamike": { rol: "Artillero", anio: "2017" },
  "Bo": { rol: "Control", anio: "2017" }, "Rico": { rol: "Destructor", anio: "2017" },
  "Darryl": { rol: "Tanque", anio: "2017" }, "Piper": { rol: "Francotirador", anio: "2017" },
  "Pam": { rol: "Apoyo", anio: "2017" }, "Mortis": { rol: "Asesino", anio: "2017" },
  "Tara": { rol: "Control", anio: "2017" }, "Spike": { rol: "Destructor", anio: "2017" },
  "Crow": { rol: "Asesino", anio: "2017" }, "Penny": { rol: "Artillero", anio: "2018" },
  "Frank": { rol: "Tanque", anio: "2018" }, "Leon": { rol: "Asesino", anio: "2018" },
  "Genio": { rol: "Control", anio: "2019" }, "Carl": { rol: "Destructor", anio: "2019" },
  "Rosa": { rol: "Tanque", anio: "2019" }, "Bibi": { rol: "Tanque", anio: "2019" },
  "Tick": { rol: "Artillero", anio: "2019" }, "8-Bit": { rol: "Destructor", anio: "2019" },
  "Sandy": { rol: "Control", anio: "2019" }, "Emz": { rol: "Control", anio: "2019" },
  "Bea": { rol: "Francotirador", anio: "2019" }, "Max": { rol: "Apoyo", anio: "2019" },
  "Mr. P": { rol: "Control", anio: "2020" }, "Jacky": { rol: "Tanque", anio: "2020" },
  "Sprout": { rol: "Artillero", anio: "2020" }, "Gale": { rol: "Control", anio: "2020" },
  "Nani": { rol: "Francotirador", anio: "2020" }, "Surge": { rol: "Destructor", anio: "2020" },
  "Colette": { rol: "Destructor", anio: "2020" }, "Amber": { rol: "Control", anio: "2020" },
  "Lou": { rol: "Control", anio: "2020" }, "Byron": { rol: "Apoyo", anio: "2020" },
  "Edgar": { rol: "Asesino", anio: "2020" }, "Ruffs": { rol: "Apoyo", anio: "2021" },
  "Stu": { rol: "Asesino", anio: "2021" }, "Belle": { rol: "Francotirador", anio: "2021" },
  "Squeak": { rol: "Control", anio: "2021" }, "Buzz": { rol: "Asesino", anio: "2021" },
  "Griff": { rol: "Control", anio: "2021" }, "Ash": { rol: "Tanque", anio: "2021" },
  "Meg": { rol: "Tanque", anio: "2021" }, "Lola": { rol: "Destructor", anio: "2021" },
  "Grom": { rol: "Artillero", anio: "2021" }, "Fang": { rol: "Asesino", anio: "2022" },
  "Eve": { rol: "Destructor", anio: "2022" }, "Janet": { rol: "Francotirador", anio: "2022" },
  "Bonnie": { rol: "Francotirador", anio: "2022" }, "Otis": { rol: "Control", anio: "2022" },
  "Sam": { rol: "Asesino", anio: "2022" }, "Gus": { rol: "Apoyo", anio: "2022" },
  "Buster": { rol: "Tanque", anio: "2022" }, "Chester": { rol: "Destructor", anio: "2022" },
  "Gray": { rol: "Apoyo", anio: "2022" }, "Mandy": { rol: "Francotirador", anio: "2023" },
  "R-T": { rol: "Destructor", anio: "2023" }, "Willow": { rol: "Control", anio: "2023" },
  "Maisie": { rol: "Francotirador", anio: "2023" }, "Hank": { rol: "Tanque", anio: "2023" },
  "Cordelius": { rol: "Asesino", anio: "2023" }, "Doug": { rol: "Apoyo", anio: "2023" },
  "Pearl": { rol: "Destructor", anio: "2023" }, "Chuck": { rol: "Control", anio: "2023" },
  "Charlie": { rol: "Control", anio: "2023" }, "Mico": { rol: "Asesino", anio: "2023" },
  "Kit": { rol: "Apoyo", anio: "2023" }, "Larry y Lawrie": { rol: "Artillero", anio: "2024" },
  "Angelo": { rol: "Francotirador", anio: "2024" }, "Melodie": { rol: "Asesino", anio: "2024" },
  "Lily": { rol: "Asesino", anio: "2024" }, "Draco": { rol: "Tanque", anio: "2024" },
  "Berry": { rol: "Apoyo", anio: "2024" }, "Clancy": { rol: "Destructor", anio: "2024" },
  "Moe": { rol: "Destructor", anio: "2024" }, "Kenji": { rol: "Asesino", anio: "2024" },
  "Juju": { rol: "Artillero", anio: "2024" }, "Shade": { rol: "Asesino", anio: "2024" },
  "Meeple": { rol: "Control", anio: "2025" }, "Ollie": { rol: "Tanque", anio: "2025" },
  "Finx": { rol: "Control", anio: "2025" }, "Lumi": { rol: "Destructor", anio: "2025" }
};

async function cargarFotosIntruso() {
  if (Object.keys(mapaFotosIntruso).length > 0) return;
  try {
    const resp = await fetch("/api/brawlers");
    if (!resp.ok) return;
    const data = await resp.json();
    const cdnBase = "https://" + ["cdn", "brawlify", "com"].join(".") + "/brawlers/borderless/";
    (data.items || []).forEach(b => {
      const clave = b.name.toUpperCase().replace(/[^A-Z0-9]/g, "");
      mapaFotosIntruso[clave] = `${cdnBase}${b.id}.png`;
    });
  } catch (e) {}
}

function obtenerFotoPorNombreIntruso(nombre) {
  const clave = nombre.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (mapaFotosIntruso[clave]) return mapaFotosIntruso[clave];
  if (clave === "GENIO" && mapaFotosIntruso["GENE"]) return mapaFotosIntruso["GENE"];
  if (clave === "LARRYYLAWRIE" && mapaFotosIntruso["LARRYLAWRIE"]) return mapaFotosIntruso["LARRYLAWRIE"];
  return "";
}

function obtenerPartidasIntrusoHoy() {
  const hoy = new Date().toLocaleDateString("es-ES");
  const datos = JSON.parse(localStorage.getItem("carlutusLimitesIntruso") || "null");
  if (!datos || datos.fecha !== hoy) return { fecha: hoy, jugadas: 0 };
  return datos;
}

function guardarPartidaIntrusoHoy() {
  const datos = obtenerPartidasIntrusoHoy();
  datos.jugadas += 1;
  localStorage.setItem("carlutusLimitesIntruso", JSON.stringify(datos));
  actualizarContadorIntruso();
}

function obtenerLimiteDiarioRotativo() {
  return (MODO_ROTACION_HOY === "silueta") ? 1 : 3;
}

function actualizarContadorIntruso() {
  const el = document.getElementById("contadorIntrusoHoy");
  if (!el) return;
  const maxHoy = obtenerLimiteDiarioRotativo();
  const datos = obtenerPartidasIntrusoHoy();
  const jugadas = Math.min(maxHoy, Math.max(0, datos.jugadas));
  el.innerText = `Partidas hoy: ${jugadas} / ${maxHoy}`;
}

function aplicarCabeceraRotacion() {
  const caja = document.getElementById("gridIntruso")?.parentElement;
  if (!caja) return;
  const h2 = caja.querySelector("h2");
  const desc = caja.querySelector("p");

  if (MODO_ROTACION_HOY === "silueta") {
    if (h2) h2.innerHTML = `🕵️‍♂️ ADIVINA LA SILUETA <span style="font-size:0.72rem; background:#ff9f1c; color:#000; padding:2px 7px; border-radius:6px; vertical-align:middle;">ROTACIÓN HOY</span>`;
      if (desc) desc.innerHTML = `Mira la sombra oscura y escribe el nombre del Brawler que se esconde. (+4 XP por acierto, +1 🎁 cada 10 y máx. 25 seguidas)`;
  } else {
    if (h2) h2.innerHTML = `🧩 EL INTRUSO <span style="font-size:0.72rem; background:#00d2ff; color:#000; padding:2px 7px; border-radius:6px; vertical-align:middle;">ROTACIÓN HOY</span>`;
  }
  actualizarContadorIntruso();
}

function resetearIntrusoTotal() {
  localStorage.removeItem("carlutusLimitesIntruso");
  intrusoActivo = false;
  intrusoRacha = 0;
  intrusoBloqueadoClic = false;
  actualizarContadorIntruso();
}

async function iniciarPartidaIntruso() {
  const maxHoy = obtenerLimiteDiarioRotativo();
  const datos = obtenerPartidasIntrusoHoy();
  if (datos.jugadas >= maxHoy && !intrusoActivo) {
    alert(`⏳ Ya has jugado tu${maxHoy > 1 ? 's ' + maxHoy + ' partidas' : ' partida'} de hoy. ¡Vuelve mañana para el siguiente modo!`);
    return;
  }

  await cargarFotosIntruso();

  if (!intrusoActivo) {
    guardarPartidaIntrusoHoy();
    intrusoRacha = 0;
    siluetasUsadasPartida = [];
    intrusoActivo = true;
    intrusoBloqueadoClic = false;
  }

  const rachaEl = document.getElementById("rachaIntrusoTxt");
  if (rachaEl) rachaEl.innerText = `🔥 Racha actual: ${intrusoRacha}`;

  const msgEl = document.getElementById("mensajeIntruso");
  if (MODO_ROTACION_HOY === "silueta") {
    if (msgEl) msgEl.innerText = "🕵️‍♂️ ¿Quién se esconde detrás de esta sombra?";
    generarRondaSilueta();
  } else {
    if (msgEl) msgEl.innerText = "👀 3 comparten Calidad, Rol o Año... ¡Toca al INTRUSO!";
    generarRondaIntruso();
  }
}


function generarRondaSilueta() {
  const grid = document.getElementById("gridIntruso");
  if (!grid) return;

  const baseStarr = (typeof obtenerTodosLosBrawlersStarr === "function") ? obtenerTodosLosBrawlersStarr() : [];
  const conFoto = baseStarr.filter(b => b.nombre !== "Starr Nova" && obtenerFotoPorNombreIntruso(b.nombre) !== "");
  if (conFoto.length < 4) return;

  // Filtrar los que ya salieron en esta partida para que no se repitan
  let disponibles = conFoto.filter(b => !siluetasUsadasPartida.includes(b.nombre));
  if (disponibles.length === 0) {
    siluetasUsadasPartida = [];
    disponibles = conFoto;
  }

  const ganador = disponibles[Math.floor(Math.random() * disponibles.length)];
  siluetasUsadasPartida.push(ganador.nombre);
  intrusoCorrecto = ganador.nombre;

  const urlRetrato = obtenerFotoPorNombreIntruso(ganador.nombre);
  const urlCuerpoEntero = urlRetrato.replace("/brawlers/borderless/", "/brawlers/model/");

  const opcionesDatalist = conFoto
    .map(b => `<option value="${b.nombre}">`)
    .join("");

  grid.innerHTML = `
    <div style="grid-column: span 2; background:#0b0f1d; border:2px solid #2a3559; border-radius:14px; padding:18px; text-align:center;">
      <img id="imgSiluetaActual" src="${urlCuerpoEntero}"
           onerror="this.onerror=null; generarRondaSilueta();"
           alt="Silueta"
           style="width:170px; height:170px; object-fit:contain; filter:brightness(0) contrast(1000%) drop-shadow(0 0 5px rgba(0, 210, 255, 0.9)); transition:filter 0.4s ease;">
    </div>
    <div style="grid-column: span 2; display:flex; gap:8px;">
      <input id="inputSiluetaRespuesta" list="listaBrawlersSilueta" type="text" placeholder="Escribe el nombre del Brawler..."
             onkeydown="if(event.key==='Enter') comprobarRespuestaSilueta()"
             style="flex:1; background:#0f1322; color:#fff; border:2.5px solid #00d2ff; border-radius:12px; padding:11px 14px; font-family:inherit; font-size:0.95rem; outline:none;">
      <datalist id="listaBrawlersSilueta">${opcionesDatalist}</datalist>
      <button id="btnEnviarSilueta" onclick="comprobarRespuestaSilueta()"
              style="background:#68fd58; color:#000; border:2.5px solid #000; border-radius:12px; padding:11px 18px; font-family:inherit; font-weight:bold; cursor:pointer; box-shadow:0 3px 0 #000;">
        ✅ PROBAR
      </button>
    </div>
  `;

  setTimeout(() => {
    const inp = document.getElementById("inputSiluetaRespuesta");
    if (inp) inp.focus();
  }, 60);
}


function normalizarNombreSilueta(txt) {
  return String(txt || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function comprobarRespuestaSilueta() {
  if (!intrusoActivo || intrusoBloqueadoClic) return;

  const inp = document.getElementById("inputSiluetaRespuesta");
  const btn = document.getElementById("btnEnviarSilueta");
  const escrito = inp ? inp.value.trim() : "";
  if (!escrito) return;

  intrusoBloqueadoClic = true;

  const grid = document.getElementById("gridIntruso");
  const msgEl = document.getElementById("mensajeIntruso");
  const rachaEl = document.getElementById("rachaIntrusoTxt");
  const imgSil = document.getElementById("imgSiluetaActual");

  if (inp) inp.disabled = true;
  if (btn) btn.disabled = true;
  if (imgSil) imgSil.style.filter = "brightness(1) drop-shadow(0 0 14px #ffcc00)";

  const esAcierto = normalizarNombreSilueta(escrito) === normalizarNombreSilueta(intrusoCorrecto);

  if (esAcierto) {
    if (inp) {
      inp.style.borderColor = "#68fd58";
      inp.style.background = "rgba(104, 253, 88, 0.25)";
    }
    intrusoRacha++;
    if (typeof avanzarMision === "function") avanzarMision("ciclo", "b_rotativo5", 1);
    if (typeof tocarSonido === "function") tocarSonido("ganar");
    if (typeof ganarXpMaestria === "function") ganarXpMaestria(4, "Silueta");

    let extraPremio = "";
    if (intrusoRacha % 10 === 0 && typeof starrEstado !== "undefined") {
      starrEstado.drops = (starrEstado.drops || 0) + 1;
      if (typeof guardarProgresoStarr === "function") guardarProgresoStarr();
      extraPremio = " 🎁 ¡+1 STARR DROP!";
    }

    if (rachaEl) rachaEl.innerText = `🔥 Racha actual: ${intrusoRacha} / 25`;

    if (intrusoRacha >= 25) {
      intrusoActivo = false;
      if (msgEl) msgEl.innerHTML = `<span style="color:#ffcc00;">🏆 ¡RACHA MÁXIMA COMPLETADA (25/25)! Era <b>${intrusoCorrecto}</b>.${extraPremio}</span>`;
      setTimeout(() => {
        intrusoBloqueadoClic = false;
        if (grid) {
          grid.innerHTML = `<button onclick="iniciarPartidaIntruso()" style="grid-column: span 2; background:#ffcc00; color:#000; border:2.5px solid #000; border-radius:12px; padding:12px; font-family:inherit; font-weight:bold; cursor:pointer; box-shadow:0 4px 0 #000;">🔄 Jugar otra partida</button>`;
        }
      }, 1600);
      return;
    }

    if (msgEl) msgEl.innerHTML = `<span style="color:#68fd58;">✅ ¡EXACTO! Era <b>${intrusoCorrecto}</b>.${extraPremio}</span>`;

    setTimeout(() => {
      intrusoBloqueadoClic = false;
      if (intrusoActivo) generarRondaSilueta();
    }, 1300);
  } else {
    if (inp) {
      inp.style.borderColor = "#ff3b3b";
      inp.style.background = "rgba(255, 59, 59, 0.25)";
    }
    intrusoActivo = false;
    if (typeof tocarSonido === "function") tocarSonido("tic");
    if (msgEl) msgEl.innerHTML = `<span style="color:#ff3b3b;">❌ ¡FALLASTE! La silueta era <b>${intrusoCorrecto}</b>.</span>`;

    setTimeout(() => {
      intrusoBloqueadoClic = false;
      if (grid) {
        grid.innerHTML = `<button onclick="iniciarPartidaIntruso()" style="grid-column: span 2; background:#ffcc00; color:#000; border:2.5px solid #000; border-radius:12px; padding:12px; font-family:inherit; font-weight:bold; cursor:pointer; box-shadow:0 4px 0 #000;">🔄 Jugar otra partida</button>`;
      }
    }, 1400);
  }
}


function generarRondaIntruso() {
  const grid = document.getElementById("gridIntruso");
  if (!grid) return;

  const baseStarr = (typeof obtenerTodosLosBrawlersStarr === "function") ? obtenerTodosLosBrawlersStarr() : [];
  const listaCompleta = baseStarr.map(b => {
    const extra = DATOS_EXTRA_INTRUSO[b.nombre] || {};
    return { nombre: b.nombre, calidad: b.calidad, rol: extra.rol || null, anio: extra.anio || null };
  });

  const criterios = [
    { campo: "rol", etiqueta: "el rol" },
    { campo: "anio", etiqueta: "el año de salida" },
    { campo: "calidad", etiqueta: "la calidad" }
  ];

  const criterioElegido = criterios[Math.floor(Math.random() * criterios.length)];
  const grupos = {};

  listaCompleta.forEach(b => {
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

  grid.innerHTML = cuarteto.map(b => {
    const urlFoto = obtenerFotoPorNombreIntruso(b.nombre);
    return `
      <div onclick="elegirCartaIntruso(this, '${b.nombre.replace(/'/g, "\\'")}', ${b.esIntruso}, '${b.dato}', '${valMayoria}', '${b.etiq}')"
           style="background:#0f1322; border:2.5px solid #2a3559; border-radius:14px; padding:10px; cursor:pointer; transition:all 0.2s; text-align:center;"
           onmouseover="if(!this.dataset.respondido){this.style.borderColor='#00d2ff'; this.style.transform='scale(1.03)';}"
           onmouseout="if(!this.dataset.respondido){this.style.borderColor='#2a3559'; this.style.transform='scale(1)';}">
        ${urlFoto ? `<img src="${urlFoto}" alt="${b.nombre}" style="width:76px; height:76px; object-fit:contain; border-radius:10px;">` : ""}
        <div style="font-weight:bold; color:#fff; font-size:0.95rem; margin-top:6px;">${b.nombre}</div>
      </div>
    `;
  }).join("");
}

function elegirCartaIntruso(tarjetaEl, nombreElegido, esIntruso, datoElegido, datoMayoria, etiqueta) {
  if (!intrusoActivo || intrusoBloqueadoClic) return;
  intrusoBloqueadoClic = true;

  const grid = document.getElementById("gridIntruso");
  const msgEl = document.getElementById("mensajeIntruso");
  const rachaEl = document.getElementById("rachaIntrusoTxt");

  if (tarjetaEl) tarjetaEl.dataset.respondido = "true";

  if (esIntruso) {
    if (tarjetaEl) {
      tarjetaEl.style.borderColor = "#68fd58";
      tarjetaEl.style.background = "rgba(104, 253, 88, 0.25)";
      tarjetaEl.style.boxShadow = "0 0 18px rgba(104, 253, 88, 0.6)";
    }

    intrusoRacha++;
    if (typeof tocarSonido === "function") tocarSonido("ganar");
    if (typeof ganarXpMaestria === "function") ganarXpMaestria(4, "Intruso");

    let extraPremio = "";
    if (intrusoRacha % 10 === 0 && typeof starrEstado !== "undefined") {
      starrEstado.drops = (starrEstado.drops || 0) + 1;
      if (typeof guardarProgresoStarr === "function") guardarProgresoStarr();
      extraPremio = " 🎁 ¡+1 STARR DROP!";
    }

    if (rachaEl) rachaEl.innerText = `🔥 Racha actual: ${intrusoRacha}`;
    if (msgEl) msgEl.innerHTML = `<span style="color:#68fd58;">✅ ¡CORRECTO! <b>${nombreElegido}</b> tiene ${etiqueta} <b>${datoElegido}</b> (los otros 3 eran <b>${datoMayoria}</b>).${extraPremio}</span>`;

    setTimeout(() => {
      intrusoBloqueadoClic = false;
      if (intrusoActivo) generarRondaIntruso();
    }, 1300);
  } else {
    if (tarjetaEl) {
      tarjetaEl.style.borderColor = "#ff3b3b";
      tarjetaEl.style.background = "rgba(255, 59, 59, 0.25)";
      tarjetaEl.style.boxShadow = "0 0 18px rgba(255, 59, 59, 0.6)";
    }

    intrusoActivo = false;
    if (typeof tocarSonido === "function") tocarSonido("tic");
    if (msgEl) msgEl.innerHTML = `<span style="color:#ff3b3b;">❌ ¡FALLASTE! ${intrusoExplicacionFallo}</span>`;

    setTimeout(() => {
      intrusoBloqueadoClic = false;
      if (grid) {
        grid.innerHTML = `<button onclick="iniciarPartidaIntruso()" style="grid-column: span 2; background:#ffcc00; color:#000; border:2.5px solid #000; border-radius:12px; padding:12px; font-family:inherit; font-weight:bold; cursor:pointer; box-shadow:0 4px 0 #000;">🔄 Jugar otra partida</button>`;
      }
    }, 1100);
  }
}


window.addEventListener("load", () => {
  aplicarCabeceraRotacion();
  actualizarContadorIntruso();
  cargarFotosIntruso();
});
