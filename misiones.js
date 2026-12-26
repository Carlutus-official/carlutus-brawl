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
  renderizarMisiones();
  if (typeof tocarSonido === "function") tocarSonido("tic");
  alert(`✅ Misiones cambiadas a TANDA ${devForzarTandaMisiones}`);
}

function obtenerEstadoMisiones() {
  const { numCiclo, tanda } = obtenerCicloActual3Dias();
  let datos = JSON.parse(localStorage.getItem("carlutusMisiones") || "null");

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

    if (String(datos.numCiclo) !== String(numCiclo) || !datos.ciclo) {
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
    renderizarMisiones();
  }
}

function registrarProgresoMision(id, cantidad) {
  avanzarMision("auto", id, cantidad);
}

function actualizarMision(id, cantidad) {
  avanzarMision("auto", id, cantidad);
}

function reclamarMision(tipo, id) {
  const datos = obtenerEstadoMisiones();
  const listaDef = (tipo === "unicas") ? MISIONES_UNICAS_DEF : obtenerCicloActual3Dias().tanda;
  const def = listaDef.find(m => m.id === id);
  const est = datos[tipo] && datos[tipo][id];

  if (!def || !est || est.ok) return;

  // Sincronizar el XP actual de Maestría antes de comprobar si se puede reclamar
  if ((id === "u_oro1" || id === "u_mitico2") && typeof obtenerDatosMaestria === "function") {
    est.prog = obtenerDatosMaestria().xp || 0;
  }

  if (est.prog < def.meta) return;

  est.ok = true;
  localStorage.setItem("carlutusMisiones", JSON.stringify(datos));

  if (typeof starrEstado !== "undefined") {
    if (def.premio.drops) starrEstado.drops = (starrEstado.drops || 0) + def.premio.drops;
    if (def.premio.monedas) starrEstado.monedas = (starrEstado.monedas || 0) + def.premio.monedas;
    if (def.premio.creditos) starrEstado.creditos = (starrEstado.creditos || 0) + def.premio.creditos;
    if (typeof guardarProgresoStarr === "function") guardarProgresoStarr();
  }

    if (def.premio.legendario) {
    // 1. Intentar llamar a las funciones habituales de starrdrops.js con calidad Legendaria (4)
    if (typeof abrirStarrDrop === "function") {
      abrirStarrDrop(4);
    } else if (typeof iniciarAperturaStarr === "function") {
      iniciarAperturaStarr(4);
    } else if (typeof abrirDropConRareza === "function") {
      abrirDropConRareza(4);
    } else {
      // 2. Respaldo garantizado: abrir el modal de apertura y forzar rareza Legendaria (índice 4)
      const overlay = document.getElementById("overlayStarr") || document.getElementById("modalStarrDrop") || document.getElementById("pantallaAperturaStarr");
      if (overlay) {
        overlay.style.display = "flex";
        if (typeof rarezaActualStarr !== "undefined") rarezaActualStarr = 4;
        if (typeof toquesStarr !== "undefined") toquesStarr = 4;
        if (typeof actualizarVisualEstrella === "function") actualizarVisualEstrella();
        if (typeof abrirStarrDropFinal === "function") abrirStarrDropFinal();
      } else if (typeof starrEstado !== "undefined") {
        starrEstado.drops = (starrEstado.drops || 0) + 1;
        if (typeof guardarProgresoStarr === "function") guardarProgresoStarr();
        alert("🌟 ¡Has recibido 1 Starr Drop Legendario en tu contador!");
      }
    }
  }



  if (typeof tocarSonido === "function") tocarSonido("ganar");
  renderizarMisiones();
}


function crearHtmlTarjetaMision(tipo, def, est) {
  const prog = Math.min(def.meta, est.prog || 0);
  const porc = Math.round((prog / def.meta) * 100);
  const listaParaReclamar = !est.ok && prog >= def.meta;

  let botonHtml = `<div style="font-size:0.8rem; color:#8fa1d1; margin-top:6px;">Progreso: <b>${prog} / ${def.meta}</b></div>`;
  if (est.ok) {
    botonHtml = `<div style="margin-top:8px; color:#68fd58; font-weight:bold; font-size:0.85rem;">✅ ¡RECLAMADA!</div>`;
  } else if (listaParaReclamar) {
    botonHtml = `<button onclick="reclamarMision('${tipo}', '${def.id}')" style="margin-top:8px; width:100%; background:#68fd58; color:#000; border:2px solid #000; border-radius:8px; padding:6px; font-family:inherit; font-weight:bold; cursor:pointer;">🎁 RECLAMAR (${def.descPremio})</button>`;
  }

  return `
    <div style="background:#0f1322; border:2px solid ${est.ok ? '#68fd58' : (listaParaReclamar ? '#ffcc00' : '#2a3559')}; border-radius:12px; padding:12px; text-align:left;">
      <div style="font-weight:bold; color:#fff; font-size:0.9rem;">${def.texto}</div>
      <div style="color:#ffcc00; font-size:0.8rem; margin-top:4px;">🎁 Premio: ${def.descPremio}</div>
      <div style="background:#1b233d; height:8px; border-radius:6px; overflow:hidden; margin-top:8px;">
        <div style="background:${est.ok ? '#68fd58' : '#00d2ff'}; width:${porc}%; height:100%; transition:width 0.3s;"></div>
      </div>
      ${botonHtml}
    </div>
  `;
}

function renderizarMisiones() {
  const datos = obtenerEstadoMisiones();

  // Sincronizar misiones únicas de Maestría si ya tienen el XP
  if (typeof obtenerDatosMaestria === "function") {
    const xpAct = obtenerDatosMaestria().xp || 0;
    if (datos.unicas.u_oro1 && !datos.unicas.u_oro1.ok) datos.unicas.u_oro1.prog = xpAct;
    if (datos.unicas.u_mitico2 && !datos.unicas.u_mitico2.ok) datos.unicas.u_mitico2.prog = xpAct;
  }

  const contUnicas = document.getElementById("listaMisionesUnicas") || document.getElementById("misionesUnicas");
  if (contUnicas) {
    contUnicas.innerHTML = MISIONES_UNICAS_DEF.map(m => crearHtmlTarjetaMision("unicas", m, datos.unicas[m.id] || { prog: 0, ok: false })).join("");
  }

  const tandaHoy = obtenerCicloActual3Dias().tanda;
  const contCiclo = document.getElementById("listaMisionesCiclo") || document.getElementById("misionesCiclo") || document.getElementById("listaMisiones3Dias");
  if (contCiclo) {
    contCiclo.innerHTML = tandaHoy.map(m => crearHtmlTarjetaMision("ciclo", m, datos.ciclo[m.id] || { prog: 0, ok: false })).join("");
  }
}

function actualizarRelojMisiones() {
  const el = document.getElementById("tiempoRestanteMisiones") || document.getElementById("contadorCicloMisiones");
  if (!el) return;
  const siguiente = (Math.floor(Date.now() / TRES_DIAS_MS) + 1) * TRES_DIAS_MS;
  const diff = Math.max(0, siguiente - Date.now());
  const dias = Math.floor(diff / (24 * 60 * 60 * 1000));
  const horas = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  el.innerText = `${dias}d ${horas}h`;
}

window.addEventListener("load", () => {
  renderizarMisiones();
  actualizarRelojMisiones();
  setInterval(actualizarRelojMisiones, 60000);

  // 1. Detectar compras en la tienda Starr y apertura de Starr Drops
  if (typeof guardarProgresoStarr === "function") {
    let dropsPrev = (typeof starrEstado !== "undefined") ? (starrEstado.drops || 0) : 0;
    let monedasPrev = (typeof starrEstado !== "undefined") ? (starrEstado.monedas || 0) : 0;
    let creditosPrev = (typeof starrEstado !== "undefined") ? (starrEstado.creditos || 0) : 0;

    const origGuardarStarr = guardarProgresoStarr;
    guardarProgresoStarr = function() {
      const res = origGuardarStarr.apply(this, arguments);
      if (typeof starrEstado !== "undefined") {
        const dropsAct = starrEstado.drops || 0;
        const monedasAct = starrEstado.monedas || 0;
        const creditosAct = starrEstado.creditos || 0;

        // Si bajaron monedas o tickets pero subieron drops/brawlers -> es una compra en tienda
        if (monedasAct < monedasPrev || creditosAct < creditosPrev) {
          avanzarMision("ciclo", "b_comprar2", 1);
          if (dropsAct > dropsPrev) {
            avanzarMision("ciclo", "c_comprar4", dropsAct - dropsPrev);
          }
          if ((monedasPrev - monedasAct) >= 500 || (creditosPrev - creditosAct) >= 150) {
            avanzarMision("unicas", "u_leg", 1);
          }
        }
        dropsPrev = dropsAct;
        monedasPrev = monedasAct;
        creditosPrev = creditosAct;
      }
      return res;
    };
  }

  // 2. Detectar cada vez que se abre un Starr Drop
  if (typeof abrirStarrDropFinal === "function") {
    const origAbrirStarr = abrirStarrDropFinal;
    abrirStarrDropFinal = function() {
      avanzarMision("ciclo", "c_abrir5", 1);
      avanzarMision("ciclo", "b_abrir8", 1);
      return origAbrirStarr.apply(this, arguments);
    };
  }

  // 3. Detectar ganancia de XP de Maestría
  if (typeof ganarXpMaestria === "function") {
    const origXp = ganarXpMaestria;
    ganarXpMaestria = function(cant) {
      if (Number(cant) > 0) {
        avanzarMision("ciclo", "b_xp250", Number(cant));
      }
      return origXp.apply(this, arguments);
    };
  }

  // 4. Detectar búsqueda de perfil #Tag
  if (typeof mostrarPerfil === "function") {
    const origPerfilM = mostrarPerfil;
    mostrarPerfil = function(j) {
      if (j && j.tag) avanzarMision("unicas", "u_tag", 1);
      return origPerfilM.apply(this, arguments);
    };
  }
});

function devResetearMisiones() {
  localStorage.removeItem("carlutusMisiones");
  obtenerEstadoMisiones();
  renderizarMisiones();
  if (typeof tocarSonido === "function") tocarSonido("tic");
  alert("✅ Todas las misiones (únicas y de 3 días) se han reseteado a 0.");
}
