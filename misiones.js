const TRES_DIAS_MS = 3 * 24 * 60 * 60 * 1000;

const MISIONES_UNICAS_DEF = [
  { id: "u_tag", texto: "🔍 Consulta tu perfil en el buscador #Tag", meta: 1, premio: { drops: 1 }, descPremio: "1 Starr Drop 🎁" },
  { id: "u_foto", texto: "📸 Descarga una foto de tu perfil", meta: 1, premio: { drops: 1 }, descPremio: "1 Starr Drop 🎁" },
  { id: "u_leg", texto: "🌟 Compra 1 Starr Drop Legendario", meta: 1, premio: { creditos: 25, monedas: 100 }, descPremio: "25 Tickets 🎟️ y 100 Monedas 🪙" },
  { id: "u_oro1", texto: "🥇 Alcanza el rango ORO I en Maestría (1.250 XP)", meta: 1250, premio: { drops: 1, creditos: 50 }, descPremio: "1 Starr Drop 🎁 y 50 Tickets 🎟️" },
  { id: "u_mitico2", texto: "🔮 Alcanza el rango MÍTICO II en Maestría (4.150 XP)", meta: 4150, premio: { legendario: 1 }, descPremio: "1 Starr Drop Legendario 🌟" }
];

const MISIONES_3DIAS_TANDA_A = [
  { id: "c_brawldle", texto: "🟩 Acierta en 3 intentos o menos en Brawldle", meta: 1, premio: { monedas: 100 }, descPremio: "100 Monedas 🪙" },
  { id: "c_abrir5", texto: "🎁 Abre 5 Starr Drops", meta: 5, premio: { creditos: 25 }, descPremio: "25 Tickets 🎟️" },
  { id: "c_racha7", texto: "🏆 Consigue una racha de 7 en ¿Quién tiene más copas?", meta: 7, premio: { drops: 1 }, descPremio: "1 Starr Drop 🎁" },
  { id: "c_comprar4", texto: "🛒 Compra 4 Starr Drops normales", meta: 4, premio: { monedas: 75 }, descPremio: "75 Monedas 🪙" }
];

const MISIONES_3DIAS_TANDA_B = [
  { id: "b_rotativo5", texto: "🧩 Consigue 5 aciertos en Intruso / Silueta", meta: 5, premio: { monedas: 100 }, descPremio: "100 Monedas 🪙" },
  { id: "b_abrir8", texto: "🎁 Abre 8 Starr Drops", meta: 8, premio: { creditos: 35 }, descPremio: "35 Tickets 🎟️" },
  { id: "b_xp250", texto: "🎖️ Gana 250 XP de Maestría", meta: 250, premio: { drops: 1 }, descPremio: "1 Starr Drop 🎁" },
  { id: "b_comprar2", texto: "🛒 Compra 2 artículos en la tienda Starr", meta: 2, premio: { monedas: 75 }, descPremio: "75 Monedas 🪙" }
];


let devForzarTandaMisiones = null;

function obtenerCicloActual3Dias() {
  const numCiclo = Math.floor(Date.now() / TRES_DIAS_MS);
  const tandaNatural = (numCiclo % 2 === 0) ? MISIONES_3DIAS_TANDA_A : MISIONES_3DIAS_TANDA_B;
  const tandaActiva = devForzarTandaMisiones === "A"
    ? MISIONES_3DIAS_TANDA_A
    : (devForzarTandaMisiones === "B" ? MISIONES_3DIAS_TANDA_B : tandaNatural);

  return {
    numCiclo: devForzarTandaMisiones ? `dev_${devForzarTandaMisiones}` : numCiclo,
    tanda: tandaActiva
  };
}

let MISIONES_3DIAS_DEF = obtenerCicloActual3Dias().tanda;

function devAlternarTandaMisiones() {
  const actualEsA = (MISIONES_3DIAS_DEF === MISIONES_3DIAS_TANDA_A);
  devForzarTandaMisiones = actualEsA ? "B" : "A";
  MISIONES_3DIAS_DEF = obtenerCicloActual3Dias().tanda;
  obtenerEstadoMisiones();
  if (typeof renderizarMisiones === "function") renderizarMisiones();
  if (typeof tocarSonido === "function") tocarSonido("tic");
  alert(`✅ Misiones cambiadas a TANDA ${devForzarTandaMisiones}`);
}

function obtenerEstadoMisiones() {
  const { numCiclo, tanda } = obtenerCicloActual3Dias();
  let datos = JSON.parse(localStofunction avanzarMisionrage.getItem("carlutusMisiones") || "null");

  const crearBase = (listaDef) => {
    const obj = {};
    listaDef.forEach(m => { obj[m.id] = { prog: 0, ok: false, revelada: false }; });
    return obj;
  };

  if (!datos) {
    datos = {
      unicas: crearBase(MISIONES_UNICAS_DEF),
      numCiclo: numCiclo,
      cicloInicio: Math.floor(Date.now() / TRES_DIAS_MS) * TRES_DIAS_MS,
      ciclo: crearBase(tanda)
    };
  } else {
    if (!datos.unicas) datos.unicas = {};
    MISIONES_UNICAS_DEF.forEach(m => {
      if (!datos.unicas[m.id]) datos.unicas[m.id] = { prog: 0, ok: false, revelada: false };
    });

    if (datos.numCiclo !== numCiclo || !datos.ciclo) {
      datos.numCiclo = numCiclo;
      datos.cicloInicio = Math.floor(Date.now() / TRES_DIAS_MS) * TRES_DIAS_MS;
      datos.ciclo = crearBase(tanda);
    } else {
      tanda.forEach(m => {
        if (!datos.ciclo[m.id]) datos.ciclo[m.id] = { prog: 0, ok: false, revelada: false };
      });
    }
  }

  localStorage.setItem("carlutusMisiones", JSON.stringify(datos));
  return datos;
}


function registrarProgresoMision(id, cantidad = 1, esValorMaximo = false) {
  const datos = obtenerEstadoMisiones();
  let modificado = false;

  if (datos.unicas[id] && !datos.unicas[id].ok) {
    const def = MISIONES_UNICAS_DEF.find(m => m.id === id);
    datos.unicas[id].prog = esValorMaximo ? Math.max(datos.unicas[id].prog, cantidad) : datos.unicas[id].prog + cantidad;
    if (datos.unicas[id].prog > def.meta) datos.unicas[id].prog = def.meta;
    modificado = true;
  }

  if (datos.ciclo[id] && !datos.ciclo[id].ok) {
    const def = MISIONES_3DIAS_DEF.find(m => m.id === id);
    datos.ciclo[id].prog = esValorMaximo ? Math.max(datos.ciclo[id].prog, cantidad) : datos.ciclo[id].prog + cantidad;
    if (datos.ciclo[id].prog > def.meta) datos.ciclo[id].prog = def.meta;
    modificado = true;
  }

  if (modificado) {
    localStorage.setItem("carlutusMisiones", JSON.stringify(datos));
    renderizarMisiones();
  }
}

function reclamarMision(tipo, id) {
  const datos = obtenerEstadoMisiones();
  const obj = datos[tipo][id];
  const def = (tipo === "unicas" ? MISIONES_UNICAS_DEF : MISIONES_3DIAS_DEF).find(m => m.id === id);

  if (!obj || obj.ok || obj.prog < def.meta) return;

  obj.ok = true;
  localStorage.setItem("carlutusMisiones", JSON.stringify(datos));

  if (typeof starrEstado !== "undefined" && typeof guardarProgresoStarr === "function") {
    if (def.premio.drops) starrEstado.drops = (starrEstado.drops || 0) + def.premio.drops;
    if (def.premio.monedas) starrEstado.monedas = (starrEstado.monedas || 0) + def.premio.monedas;
    if (def.premio.creditos) starrEstado.creditos = (starrEstado.creditos || 0) + def.premio.creditos;
    guardarProgresoStarr();
  }

  if (def.premio.legendario && typeof lanzarPantallaStarr === "function") {
    lanzarPantallaStarr(4);
  } else {
    const pantalla = document.getElementById("pantallaStarr");
    if (pantalla) {
      if (typeof starrAbierto !== "undefined") starrAbierto = true;
      pantalla.style.display = "flex";
      document.getElementById("estrellaGigante").style.display = "none";
      document.getElementById("instruccionToques").style.display = "none";
      document.getElementById("tituloRarezaStarr").innerText = "¡MISIÓN COMPLETADA!";
      document.getElementById("tituloRarezaStarr").style.color = "#68fd58";

      const cajaFull = document.getElementById("cajaPremioFull");
      cajaFull.style.display = "block";
      cajaFull.style.borderColor = "#68fd58";

      let icono = "🎁";
      if (def.premio.monedas && def.premio.creditos) icono = "🎟️🪙";
      else if (def.premio.monedas) icono = "🪙";
      else if (def.premio.creditos) icono = "🎟️";

      document.getElementById("iconoPremioFull").innerText = icono;
      document.getElementById("textoPremioFull").innerHTML = `<span style="font-size:1.2rem; color:#ccc;">¡RECOMPENSA DE MISIÓN!</span><br><span style="color:#ffcc00; font-size:2.1rem;">+${def.descPremio}</span>`;
    }
    if (typeof tocarSonido === "function") tocarSonido("ganar");
  }

  renderizarMisiones();
}


function revelarCartaMision(tipo, id) {
  const datos = obtenerEstadoMisiones();
  if (!datos[tipo] || !datos[tipo][id]) return;
  if (datos[tipo][id].revelada) return;

  const cartaEl = document.getElementById(`carta-${tipo}-${id}`);
  if (cartaEl) cartaEl.classList.add("revelada");
  if (typeof tocarSonido === "function") tocarSonido("ganar");

  datos[tipo][id].revelada = true;
  localStorage.setItem("carlutusMisiones", JSON.stringify(datos));
  setTimeout(renderizarMisiones, 650);
}

function renderizarMisiones() {
  const contUnicas = document.getElementById("listaMisionesUnicas");
  const contCiclo = document.getElementById("listaMisiones3Dias");
  const tiempoEl = document.getElementById("tiempoReinicioMisiones");
  if (!contUnicas || !contCiclo) return;

  const datos = obtenerEstadoMisiones();
  const restanteMs = Math.max(0, TRES_DIAS_MS - (Date.now() - datos.cicloInicio));
  const dias = Math.floor(restanteMs / (1000 * 60 * 60 * 24));
  const horas = Math.floor((restanteMs / (1000 * 60 * 60)) % 24);
  if (tiempoEl) tiempoEl.innerText = `⏳ Se reinician en: ${dias}d ${horas}h`;

  const pintarFila = (def, estado, tipo) => {
    const listo = estado.prog >= def.meta;
    const estaRevelada = Boolean(estado.revelada || estado.prog > 0 || estado.ok);

    let botonHtml = `<span style="color:#8fa1d1; font-size:0.85rem;">${estado.prog} / ${def.meta}</span>`;
    if (estado.ok) {
      botonHtml = `<span style="color:#68fd58; font-weight:bold;">✅ RECLAMADO</span>`;
    } else if (listo) {
      botonHtml = `<button onclick="reclamarMision('${tipo}', '${def.id}')" style="background:#68fd58; color:#000; border:2px solid #000; border-radius:8px; padding:5px 10px; font-weight:bold; cursor:pointer; box-shadow:0 2px 0 #000;">🎁 RECLAMAR</button>`;
    }

    const colorBordeDorso = estado.ok ? "#333" : (listo ? "#68fd58" : "#2a3559");

    return `
      <div id="carta-${tipo}-${def.id}" class="mision-flip-wrap ${estaRevelada ? 'revelada' : ''}">
        <div class="mision-flip-inner">
          <div class="mision-cara-frente" onclick="revelarCartaMision('${tipo}', '${def.id}')">
            🎁 ¡NUEVA MISIÓN! — TOCA PARA REVELAR ❓
          </div>
          <div class="mision-cara-dorso" style="border-color:${colorBordeDorso}; opacity:${estado.ok ? '0.6' : '1'};">
            <div>
              <div style="font-size:0.95rem; color:#fff;">${def.texto}</div>
              <div style="font-size:0.8rem; color:#ffcc00; margin-top:3px;">Recompensa: <b>${def.descPremio}</b></div>
            </div>
            <div style="flex-shrink:0;">${botonHtml}</div>
          </div>
        </div>
      </div>
    `;
  };

  contUnicas.innerHTML = MISIONES_UNICAS_DEF.map(d => pintarFila(d, datos.unicas[d.id], "unicas")).join("");
  contCiclo.innerHTML = MISIONES_3DIAS_DEF.map(d => pintarFila(d, datos.ciclo[d.id], "ciclo")).join("");
}

function devResetMisiones() {
  localStorage.removeItem("carlutusMisiones");
  renderizarMisiones();
  alert("✅ Todas las misiones se han reiniciado y vuelto a envolver como regalos.");
}

setTimeout(renderizarMisiones, 400);

window.addEventListener("load", () => {
  if (typeof mostrarPerfil === "function") {
    const orig = mostrarPerfil;
    mostrarPerfil = function(j) { registrarProgresoMision("u_tag", 1); return orig.apply(this, arguments); };
  }
  if (typeof descargarFotoPerfil === "function") {
    const orig = descargarFotoPerfil;
    descargarFotoPerfil = function() { registrarProgresoMision("u_foto", 1); return orig.apply(this, arguments); };
  }
  if (typeof intentarAbrirStarrDrop === "function") {
    const orig = intentarAbrirStarrDrop;
    intentarAbrirStarrDrop = function() {
      const a = (typeof starrEstado !== "undefined") ? (starrEstado.drops || 0) : 0;
      const r = orig.apply(this, arguments);
      const d = (typeof starrEstado !== "undefined") ? (starrEstado.drops || 0) : 0;
      if (d < a) registrarProgresoMision("c_abrir5", 1);
      return r;
    };
  }
  if (typeof comprarStarrNormal === "function") {
    const orig = comprarStarrNormal;
    comprarStarrNormal = function() {
      const a = (typeof starrEstado !== "undefined") ? (starrEstado.monedas || 0) : 0;
      const r = orig.apply(this, arguments);
      const d = (typeof starrEstado !== "undefined") ? (starrEstado.monedas || 0) : 0;
      if (d < a) registrarProgresoMision("c_comprar4", 1);
      return r;
    };
  }
  if (typeof comprarLegendario === "function") {
    const orig = comprarLegendario;
    comprarLegendario = function() {
      const a = (typeof starrEstado !== "undefined") ? (starrEstado.monedas || 0) : 0;
      const r = orig.apply(this, arguments);
      const d = (typeof starrEstado !== "undefined") ? (starrEstado.monedas || 0) : 0;
      if (d < a) registrarProgresoMision("u_leg", 1);
      return r;
    };
  }
  if (typeof probarIntentoBrawldle === "function") {
    const orig = probarIntentoBrawldle;
    probarIntentoBrawldle = function() {
      const rAntes = (typeof brawldleRacha !== "undefined") ? brawldleRacha : 0;
      const r = orig.apply(this, arguments);
      const rDespues = (typeof brawldleRacha !== "undefined") ? brawldleRacha : 0;
      if (rDespues > rAntes && typeof brawldleIntentos !== "undefined" && brawldleIntentos <= 3) {
        registrarProgresoMision("c_brawldle", 1);
      }
      return r;
    };
  }
  if (typeof responderHoL === "function") {
    const orig = responderHoL;
    responderHoL = function() {
      const r = orig.apply(this, arguments);
      if (typeof holPuntos !== "undefined" && holPuntos > 0) registrarProgresoMision("c_racha7", holPuntos, true);
      return r;
    };
  }
  if (typeof ganarXpMaestria === "function") {
    const origXp = ganarXpMaestria;
    ganarXpMaestria = function(cantidad, motivo) {
      const res = origXp.apply(this, arguments);
      const est = (typeof obtenerDatosMaestria === "function") ? obtenerDatosMaestria() : null;
      if (est) {
        registrarProgresoMision("u_oro1", est.xp, true);
        registrarProgresoMision("u_mitico2", est.xp, true);
        registrarProgresoMision("c_xp300", cantidad, false);
      }
      return res;
    };
  }
});

function avanzarMision(tipo, id, cantidad) {
  const cant = Number(cantidad) || 1;
  const datos = obtenerEstadoMisiones();
  let huboCambio = false;

  if (datos.unicas && datos.unicas[id] && !datos.unicas[id].ok) {
    datos.unicas[id].prog = (datos.unicas[id].prog || 0) + cant;
    huboCambio = true;
  }
  if (datos.ciclo && datos.ciclo[id] && !datos.ciclo[id].ok) {
    datos.ciclo[id].prog = (datos.ciclo[id].prog || 0) + cant;
    huboCambio = true;
  }

  if (huboCambio) {
    localStorage.setItem("carlutusMisiones", JSON.stringify(datos));
    if (typeof renderizarMisiones === "function") renderizarMisiones();
  }
}
