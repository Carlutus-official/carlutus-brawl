const RANGOS_MAESTRIA = [
  { nombre: "BRONCE I", minXp: 0, color: "#cd7f32", icono: "🥉", premio: null },
  { nombre: "BRONCE II", minXp: 150, color: "#cd7f32", icono: "🥉", premio: { monedas: 50 }, desc: "50 Monedas 🪙" },
  { nombre: "BRONCE III", minXp: 300, color: "#cd7f32", icono: "🥉", premio: { monedas: 80 }, desc: "80 Monedas 🪙" },

  { nombre: "PLATA I", minXp: 500, color: "#c0c0c0", icono: "🥈", premio: { drops: 1 }, desc: "1 Starr Drop 🎁" },
  { nombre: "PLATA II", minXp: 700, color: "#c0c0c0", icono: "🥈", premio: { monedas: 120 }, desc: "120 Monedas 🪙" },
  { nombre: "PLATA III", minXp: 950, color: "#c0c0c0", icono: "🥈", premio: { drops: 1, creditos: 20 }, desc: "1 Starr Drop 🎁 y 20 Tickets 🎟️" },

  { nombre: "ORO I", minXp: 1250, color: "#ffcc00", icono: "🥇", premio: { drops: 1, monedas: 100 }, desc: "1 Starr Drop 🎁 y 100 Monedas 🪙" },
  { nombre: "ORO II", minXp: 1550, color: "#ffcc00", icono: "🥇", premio: { creditos: 35 }, desc: "35 Tickets 🎟️" },
  { nombre: "ORO III", minXp: 1900, color: "#ffcc00", icono: "🥇", premio: { drops: 2 }, desc: "2 Starr Drops 🎁" },

  { nombre: "DIAMANTE I", minXp: 2300, color: "#00d2ff", icono: "💎", premio: { monedas: 180 }, desc: "180 Monedas 🪙" },
  { nombre: "DIAMANTE II", minXp: 2700, color: "#00d2ff", icono: "💎", premio: { drops: 2 }, desc: "2 Starr Drops 🎁" },
  { nombre: "DIAMANTE III", minXp: 3150, color: "#00d2ff", icono: "💎", premio: { drops: 2, creditos: 50 }, desc: "2 Starr Drops 🎁 y 50 Tickets 🎟️" },

  { nombre: "MÍTICO I", minXp: 3650, color: "#fe5e72", icono: "🔮", premio: { monedas: 250 }, desc: "250 Monedas 🪙" },
  { nombre: "MÍTICO II", minXp: 4150, color: "#fe5e72", icono: "🔮", premio: { drops: 2, creditos: 60 }, desc: "2 Starr Drops 🎁 y 60 Tickets 🎟️" },
  { nombre: "MÍTICO III", minXp: 4700, color: "#fe5e72", icono: "🔮", premio: { drops: 3 }, desc: "3 Starr Drops 🎁" },

  { nombre: "LEGENDARIO I", minXp: 5350, color: "#fff11e", icono: "🌟", premio: { creditos: 90, monedas: 300 }, desc: "90 Tickets 🎟️ y 300 Monedas 🪙" },
  { nombre: "LEGENDARIO II", minXp: 6000, color: "#fff11e", icono: "🌟", premio: { drops: 3, creditos: 100 }, desc: "3 Starr Drops 🎁 y 100 Tickets 🎟️" },
  { nombre: "LEGENDARIO III", minXp: 6700, color: "#fff11e", icono: "🌟", premio: { legendario: 1 }, desc: "1 Starr Drop Legendario 🌟" },

  { nombre: "MAESTRO", minXp: 7500, color: "#d850ff", icono: "👑", premio: { legendario: 2, creditos: 200 }, desc: "2 Starr Drops Legendarios 🌟 y 200 Tickets 🎟️" }
];

const XP_POR_RAREZA_DROP = new Array(10, 15, 25, 35, 50, 80);

function obtenerDatosMaestria() {
  return JSON.parse(localStorage.getItem("carlutusMaestria") || "null") || { xp: 0, nivelIdx: 0 };
}

function ganarXpMaestria(cantidad, motivo = "") {
  if (!cantidad || cantidad <= 0) return;
  const estado = obtenerDatosMaestria();
  estado.xp += cantidad;

  let nuevoIdx = estado.nivelIdx;
  const rangosDesbloqueados = [];

  while (nuevoIdx + 1 < RANGOS_MAESTRIA.length && estado.xp >= RANGOS_MAESTRIA[nuevoIdx + 1].minXp) {
    nuevoIdx++;
    rangosDesbloqueados.push(RANGOS_MAESTRIA[nuevoIdx]);
  }

  estado.nivelIdx = nuevoIdx;
  localStorage.setItem("carlutusMaestria", JSON.stringify(estado));
  renderizarBarraMaestria(motivo ? `+${cantidad} XP (${motivo})` : `+${cantidad} XP`);

  if (rangosDesbloqueados.length > 0) {
    entregarPremiosRangos(rangosDesbloqueados);
  }
}

function entregarPremiosRangos(listaRangos) {
  let totalDrops = 0;
  let totalMonedas = 0;
  let totalTickets = 0;
  let totalLegendarios = 0;

  listaRangos.forEach(r => {
    if (!r.premio) return;
    if (r.premio.drops) totalDrops += r.premio.drops;
    if (r.premio.monedas) totalMonedas += r.premio.monedas;
    if (r.premio.creditos) totalTickets += r.premio.creditos;
    if (r.premio.legendario) totalLegendarios += r.premio.legendario;
  });

  if (totalLegendarios > 1) {
    totalMonedas += (totalLegendarios - 1) * 1000;
  }

  if (typeof starrEstado !== "undefined") {
    starrEstado.drops = (starrEstado.drops || 0) + totalDrops;
    starrEstado.monedas = (starrEstado.monedas || 0) + totalMonedas;
    starrEstado.creditos = (starrEstado.creditos || 0) + totalTickets;
    localStorage.setItem("carlutusStarr", JSON.stringify(starrEstado));
    if (typeof actualizarVistaStarr === "function") actualizarVistaStarr();
  }

  if (totalLegendarios > 0 && typeof lanzarPantallaStarr === "function") {
    setTimeout(() => lanzarPantallaStarr(4), 350);
    return;
  }

  const ultimoRango = listaRangos[listaRangos.length - 1];
  const resumenPremios = [];
  if (totalDrops > 0) resumenPremios.push(`${totalDrops} Starr Drop${totalDrops > 1 ? 's' : ''} 🎁`);
  if (totalMonedas > 0) resumenPremios.push(`${totalMonedas} Monedas 🪙`);
  if (totalTickets > 0) resumenPremios.push(`${totalTickets} Tickets 🎟️`);

  const pantalla = document.getElementById("pantallaStarr");
  if (pantalla && resumenPremios.length > 0) {
    if (typeof starrAbierto !== "undefined") starrAbierto = true;
    pantalla.style.display = "flex";
    document.getElementById("estrellaGigante").style.display = "none";
    document.getElementById("instruccionToques").style.display = "none";
    document.getElementById("tituloRarezaStarr").innerText = `¡RANGO ${ultimoRango.nombre}!`;
    document.getElementById("tituloRarezaStarr").style.color = ultimoRango.color;

    const cajaFull = document.getElementById("cajaPremioFull");
    cajaFull.style.display = "block";
    cajaFull.style.borderColor = ultimoRango.color;
    document.getElementById("iconoPremioFull").innerText = ultimoRango.icono;
    document.getElementById("textoPremioFull").innerHTML = `<span style="font-size:1.2rem; color:#ccc;">¡SUBISTE DE LIGA!</span><br><span style="color:#ffcc00; font-size:1.9rem;">+${resumenPremios.join(" + ")}</span>`;
  }

  if (typeof tocarSonido === "function") tocarSonido("ganar");
}


function renderizarBarraMaestria(avisoXp = "") {
  const caja = document.getElementById("barraMaestriaGlobal");
  if (!caja) return;

  const estado = obtenerDatosMaestria();
  const actual = RANGOS_MAESTRIA[estado.nivelIdx] || RANGOS_MAESTRIA[0];
  const siguiente = RANGOS_MAESTRIA[estado.nivelIdx + 1];

  let porcentaje = 100;
  let textoProgreso = `${estado.xp} XP (RANGO MÁXIMO)`;

  if (siguiente) {
    const tramoTotal = siguiente.minXp - actual.minXp;
    const tramoHecho = estado.xp - actual.minXp;
    porcentaje = Math.min(100, Math.max(0, Math.round((tramoHecho / tramoTotal) * 100)));
    textoProgreso = `${estado.xp} / ${siguiente.minXp} XP`;
  }

  const esMaestro = estado.nivelIdx === RANGOS_MAESTRIA.length - 1;
  caja.style.borderColor = actual.color;
  caja.style.boxShadow = esMaestro ? "0 0 18px rgba(216, 80, 255, 0.7)" : "0 4px 12px rgba(0,0,0,0.6)";

  caja.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
      <div style="display:flex; align-items:center; gap:8px;">
        <span style="font-size:1.5rem;">${actual.icono}</span>
        <span style="color:${actual.color}; font-weight:bold; font-size:1.05rem; letter-spacing:0.5px;">${actual.nombre}</span>
        ${avisoXp ? `<span style="background:#68fd58; color:#000; font-size:0.75rem; font-weight:bold; padding:2px 7px; border-radius:6px;">${avisoXp}</span>` : ""}
      </div>
      <span style="color:#ccc; font-size:0.85rem; font-weight:bold;">${textoProgreso}</span>
    </div>
    <div style="width:100%; height:10px; background:#0b0f1d; border-radius:6px; overflow:hidden; border:1.5px solid #000;">
      <div style="width:${porcentaje}%; height:100%; background:${esMaestro ? 'linear-gradient(90deg, #ff2a5f, #ffcc00, #68fd58, #00d2ff)' : actual.color}; transition:width 0.4s ease;"></div>
    </div>
  `;
}

function devDarXpMaestria(cantidad = 500) {
  ganarXpMaestria(cantidad, "Panel Dev");
}

function devResetMaestria() {
  localStorage.removeItem("carlutusMaestria");
  renderizarBarraMaestria();
  alert("✅ Rango de Maestría reiniciado a Bronce I (0 XP).");
}

setTimeout(renderizarBarraMaestria, 350);

window.addEventListener("load", () => {
  if (typeof probarIntentoBrawldle === "function") {
    const origBrawldle = probarIntentoBrawldle;
    probarIntentoBrawldle = function() {
      const rAntes = (typeof brawldleRacha !== "undefined") ? brawldleRacha : 0;
      const res = origBrawldle.apply(this, arguments);
      const rDespues = (typeof brawldleRacha !== "undefined") ? brawldleRacha : 0;
      if (rDespues > rAntes) {
        const rapido = (typeof brawldleIntentos !== "undefined" && brawldleIntentos <= 3);
        ganarXpMaestria(rapido ? 50 : 30, rapido ? "Brawldle Rápido" : "Brawldle");
      }
      return res;
    };
  }

  if (typeof responderHoL === "function") {
    const origHoL = responderHoL;
    responderHoL = function() {
      const pAntes = (typeof holPuntos !== "undefined") ? holPuntos : 0;
      const res = origHoL.apply(this, arguments);
      const pDespues = (typeof holPuntos !== "undefined") ? holPuntos : 0;
      if (pDespues > pAntes) {
        ganarXpMaestria(10, "Acierto Copas");
      }
      return res;
    };
  }

  if (typeof abrirStarrDropFinal === "function") {
    const origFinal = abrirStarrDropFinal;
    abrirStarrDropFinal = function(nivelRareza) {
      const bAntes = (typeof starrEstado !== "undefined" && starrEstado.desbloqueados) ? starrEstado.desbloqueados.length : 0;
      const res = origFinal.apply(this, arguments);
      const bDespues = (typeof starrEstado !== "undefined" && starrEstado.desbloqueados) ? starrEstado.desbloqueados.length : 0;

      const xpDrop = XP_POR_RAREZA_DROP[nivelRareza] || 10;
      const nombreRareza = (typeof rarezasStarr !== "undefined" && rarezasStarr[nivelRareza]) ? rarezasStarr[nivelRareza].nombre : "Drop";
      const extraNuevo = (bDespues > bAntes) ? 60 : 0;

      ganarXpMaestria(xpDrop + extraNuevo, extraNuevo > 0 ? `${nombreRareza} + Brawler` : nombreRareza);
      return res;
    };
  }

  if (typeof reclamarMision === "function") {
    const origReclamar = reclamarMision;
    reclamarMision = function(tipo, id) {
      const datos = (typeof obtenerEstadoMisiones === "function") ? obtenerEstadoMisiones() : null;
      const yaEstaba = datos && datos[tipo] && datos[tipo][id] && datos[tipo][id].ok;
      const res = origReclamar.apply(this, arguments);
      const datosDespues = (typeof obtenerEstadoMisiones === "function") ? obtenerEstadoMisiones() : null;
      const ahoraSi = datosDespues && datosDespues[tipo] && datosDespues[tipo][id] && datosDespues[tipo][id].ok;
      if (!yaEstaba && ahoraSi) {
        ganarXpMaestria(40, "Misión");
      }
      return res;
    };
  }
});
