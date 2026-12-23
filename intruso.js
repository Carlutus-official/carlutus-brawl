let intrusoRacha = 0;
let intrusoActivo = false;
let intrusoCorrecto = "";
let intrusoExplicacionFallo = "";
let mapaFotosIntruso = {};

const DATOS_EXTRA_INTRUSO = {
  "Shelly": { rol: "Destructor", anio: "2017" }, "Nita": { rol: "Destructor", anio: "2017" },
  "Colt": { rol: "Destructor", anio: "2017" }, "Bull": { rol: "Tanque", anio: "2017" },
  "Brock": { rol: "Francotirador", anio: "2017" }, "El Primo": { rol: "Tanque", anio: "2017" },
  "Barley": { rol: "Artillero", anio: "2017" }, "Poco": { rol: "Apoyo", anio: "2017" },
  "Jessie": { rol: "Control", anio: "2017" }, "Dynamike": { rol: "Artillero", anio: "2017" },
  "Bo": { rol: "Control", anio: "2017" }, "Ricochet": { rol: "Destructor", anio: "2017" },
  "Rico": { rol: "Destructor", anio: "2017" }, "Darryl": { rol: "Tanque", anio: "2017" },
  "Piper": { rol: "Francotirador", anio: "2017" }, "Pam": { rol: "Apoyo", anio: "2017" },
  "Mortis": { rol: "Asesino", anio: "2017" }, "Tara": { rol: "Control", anio: "2017" },
  "Spike": { rol: "Destructor", anio: "2017" }, "Crow": { rol: "Asesino", anio: "2017" },
  "Penny": { rol:Rico "Artillero", anio: "2018" }, "Frank": { rol: "Tanque", anio: "2018" },
  "Leon": { rol: "Asesino", anio: "2018" }, "Gene": { rol: "Control", anio: "2019" },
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

function actualizarContadorIntruso() {
  const el = document.getElementById("contadorIntrusoHoy");
  if (!el) return;
  const datos = obtenerPartidasIntrusoHoy();
  el.innerText = `Partidas hoy: ${Math.max(0, 3 - datos.jugadas)} / 3`;
}

async function iniciarPartidaIntruso() {
  const datos = obtenerPartidasIntrusoHoy();
  if (datos.jugadas >= 3 && !intrusoActivo) {
    alert("⏳ Ya has jugado tus 3 partidas de El Intruso hoy. ¡Vuelve mañana!");
    return;
  }

  await cargarFotosIntruso();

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

  const baseStarr = (typeof obtenerTodosLosBrawlersStarr === "function") ? obtenerTodosLosBrawlersStarr() : [];
  const listaCompleta = baseStarr.map(b => {
    const extra = DATOS_EXTRA_INTRUSO[b.nombre] || {};
    return {
      nombre: b.nombre,
      calidad: b.calidad,
      rol: extra.rol || null,
      anio: extra.anio || null
    };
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

let intrusoBloqueadoClic = false;

function elegirCartaIntruso(tarjetaEl, nombreElegido, esIntruso, datoElegido, datoMayoria, etiqueta) {
  if (!intrusoActivo || intrusoBloqueadoClic) return;
  intrusoBloqueadoClic = true;

  const grid = document.getElementById("gridIntruso");
  const msgEl = document.getElementById("mensajeIntruso");
  const rachaEl = document.getElementById("rachaIntrusoTxt");

  if (tarjetaEl) {
    tarjetaEl.dataset.respondido = "true";
  }

  if (esIntruso) {
    if (tarjetaEl) {
      tarjetaEl.style.borderColor = "#68fd58";
      tarjetaEl.style.background = "rgba(104, 253, 88, 0.25)";
      tarjetaEl.style.boxShadow = "0 0 18px rgba(104, 253, 88, 0.6)";
    }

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
  actualizarContadorIntruso();
  cargarFotosIntruso();
  if (typeof devResetLimites === "function") {
    const origReset = devResetLimites;
    devResetLimites = function() {
      localStorage.removeItem("carlutusLimitesIntruso");
      actualizarContadorIntruso();
      return origReset.apply(this, arguments);
    };
  }
});
