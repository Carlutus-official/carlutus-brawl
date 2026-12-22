// --- SISTEMA DE RANGO / MAESTRÍA DE @CARLUTUS ---
const RANGOS_MAESTRIA = [
  { nombre: "BRONCE I", minXp: 0, color: "#cd7f32", icono: "🥉", premio: null },
  { nombre: "BRONCE II", minXp: 150, color: "#cd7f32", icono: "🥉", premio: { monedas: 100 }, desc: "100 Monedas 🪙" },
  { nombre: "PLATA I", minXp: 350, color: "#c0c0c0", icono: "🥈", premio: { drops: 1, monedas: 100 }, desc: "1 Starr Drop 🎁 y 100 Monedas 🪙" },
  { nombre: "PLATA II", minXp: 600, color: "#c0c0c0", icono: "🥈", premio: { drops: 1, creditos: 30 }, desc: "1 Starr Drop 🎁 y 30 Tickets 🎟️" },
  { nombre: "ORO I", minXp: 950, color: "#ffcc00", icono: "🥇", premio: { drops: 2 }, desc: "2 Starr Drops 🎁" },
  { nombre: "ORO II", minXp: 1350, color: "#ffcc00", icono: "🥇", premio: { drops: 2, monedas: 200 }, desc: "2 Starr Drops 🎁 y 200 Monedas 🪙" },
  { nombre: "DIAMANTE", minXp: 1850, color: "#00d2ff", icono: "💎", premio: { drops: 2, creditos: 60 }, desc: "2 Starr Drops 🎁 y 60 Tickets 🎟️" },
  { nombre: "MÍTICO", minXp: 2500, color: "#fe5e72", icono: "🔮", premio: { drops: 3, creditos: 80 }, desc: "3 Starr Drops 🎁 y 80 Tickets 🎟️" },
  { nombre: "LEGENDARIO", minXp: 3300, color: "#fff11e", icono: "🌟", premio: { legendario: 1 }, desc: "1 Starr Drop Legendario 🌟" },
  { nombre: "MAESTRO", minXp: 4300, color: "#d850ff", icono: "👑", premio: { legendario: 2, creditos: 150 }, desc: "2 Starr Drops Legendarios 🌟 y 150 Tickets 🎟️" }
];

function obtenerDatosMaestria() {
  return JSON.parse(localStorage.getItem("carlutusMaestria") || "null") || { xp: 0, nivelIdx: 0 };
}

function ganarXpMaestria(cantidad, motivo = "") {
  if (!cantidad || cantidad <= 0) return;
  const estado = obtenerDatosMaestria();
  estado.xp += cantidad;

  // Comprobar si sube de rango
  let nuevoIdx = estado.nivelIdx;
  while (nuevoIdx + 1 < RANGOS_MAESTRIA.length && estado.xp >= RANGOS_MAESTRIA[nuevoIdx + 1].minXp) {
    nuevoIdx++;
  }

  const subioRango = nuevoIdx > estado.nivelIdx;
  estado.nivelIdx = nuevoIdx;
  localStorage.setItem("carlutusMaestria", JSON.stringify(estado));
  renderizarBarraMaestria(motivo ? `+${cantidad} XP (${motivo})` : `+${cantidad} XP`);

  if (subioRango) {
    const rangoAlcanzado = RANGOS_MAESTRIA[nuevoIdx];
    entregarPremioRango(rangoAlcanzado);
  }
}

function entregarPremioRango(rango) {
  if (!rango || !rango.premio) return;

  if (typeof starrEstado !== "undefined" && typeof guardarProgresoStarr === "function") {
    if (rango.premio.drops) starrEstado.drops = (starrEstado.drops || 0) + rango.premio.drops;
    if (rango.premio.monedas) starrEstado.monedas = (starrEstado.monedas || 0) + rango.premio.monedas;
    if (rango.premio.creditos) starrEstado.creditos = (starrEstado.creditos || 0) + rango.premio.creditos;
    guardarProgresoStarr();
  }

  // Si el premio incluye Starr Drop Legendario directo, lo abrimos o sumamos 1000 monedas por cada uno si ya hay otra pantalla abierta
  if (rango.premio.legendario) {
    if (typeof starrEstado !== "undefined" && typeof guardarProgresoStarr === "function") {
      starrEstado.monedas = (starrEstado.monedas || 0) + (rango.premio.legendario * 1000);
      guardarProgresoStarr();
    }
  }

  setTimeout(() => {
    const pantalla = document.getElementById("pantallaStarr");
    if (pantalla && pantalla.style.display !== "flex") {
      if (typeof starrAbierto !== "undefined") starrAbierto = true;
      pantalla.style.display = "flex";
      document.getElementById("estrellaGigante").style.display = "none";
      document.getElementById("instruccionToques").style.display = "none";
      document.getElementById("tituloRarezaStarr").innerText = `¡RANGO ${rango.nombre}!`;
      document.getElementById("tituloRarezaStarr").style.color = rango.color;

      const cajaFull = document.getElementById("cajaPremioFull");
      cajaFull.style.display = "block";
      cajaFull.style.borderColor = rango.color;
      document.getElementById("iconoPremioFull").innerText = rango.icono;
      document.getElementById("textoPremioFull").innerHTML = `<span style="font-size:1.2rem; color:#ccc;">¡SUBISTE DE LIGA!</span><br><span style="color:#ffcc00; font-size:2rem;">+${rango.desc}</span>`;
    }
    if (typeof tocarSonido === "function") tocarSonido("ganar");
  }, 500);
}

function renderizarBarraMaestria(avisoXp = "") {
  const caja = document.getElementById("barraMaestriaGlobal");
  if (!caja) return;

  const estado = obtenerDatosMaestria();
  const actual = RANGOS_MAESTRIA[estado.nivelIdx];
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

// --- CONEXIÓN ÚNICA CON LAS 4 ACCIONES ELEGIDAS ---
window.addEventListener("load", () => {
  // 1. Ganar en Brawldle (+50 XP, o +80 XP en 3 intentos o menos)
  if (typeof probarIntentoBrawldle === "function") {
    const origBrawldle = probarIntentoBrawldle;
    probarIntentoBrawldle = function() {
      const rAntes = (typeof brawldleRacha !== "undefined") ? brawldleRacha : 0;
      const res = origBrawldle.apply(this, arguments);
      const rDespues = (typeof brawldleRacha !== "undefined") ? brawldleRacha : 0;
      if (rDespues > rAntes) {
        const rapido = (typeof brawldleIntentos !== "undefined" && brawldleIntentos <= 3);
        ganarXpMaestria(rapido ? 80 : 50, rapido ? "Brawldle Rápido" : "Brawldle");
      }
      return res;
    };
  }

  // 2. Acertar en ¿Quién tiene más copas? (+15 XP por cada acierto)
  if (typeof responderHoL === "function") {
    const origHoL = responderHoL;
    responderHoL = function() {
      const pAntes = (typeof holPuntos !== "undefined") ? holPuntos : 0;
      const res = origHoL.apply(this, arguments);
      const pDespues = (typeof holPuntos !== "undefined") ? holPuntos : 0;
      if (pDespues > pAntes) {
        ganarXpMaestria(15, "Acierto Copas");
      }
      return res;
    };
  }

  // 3. Abrir un Starr Drop (+25 XP) y +100 XP extra si sale Brawler nuevo
  if (typeof intentarAbrirStarrDrop === "function") {
    const origAbrir = intentarAbrirStarrDrop;
    intentarAbrirStarrDrop = function() {
      const dAntes = (typeof starrEstado !== "undefined") ? (starrEstado.drops || 0) : 0;
      const res = origAbrir.apply(this, arguments);
      const dDespues = (typeof starrEstado !== "undefined") ? (starrEstado.drops || 0) : 0;
      if (dDespues < dAntes) {
        ganarXpMaestria(25, "Starr Drop");
      }
      return res;
    };
  }

  if (typeof abrirStarrDropFinal === "function") {
    const origFinal = abrirStarrDropFinal;
    abrirStarrDropFinal = function() {
      const bAntes = (typeof starrEstado !== "undefined" && starrEstado.desbloqueados) ? starrEstado.desbloqueados.length : 0;
      const res = origFinal.apply(this, arguments);
      const bDespues = (typeof starrEstado !== "undefined" && starrEstado.desbloqueados) ? starrEstado.desbloqueados.length : 0;
      if (bDespues > bAntes) {
        ganarXpMaestria(100, "¡Brawler Nuevo!");
      }
      return res;
    };
  }

  // 4. Reclamar una misión (+60 XP)
  if (typeof reclamarMision === "function") {
    const origReclamar = reclamarMision;
    reclamarMision = function(tipo, id) {
      const datos = (typeof obtenerEstadoMisiones === "function") ? obtenerEstadoMisiones() : null;
      const yaEstaba = datos && datos[tipo] && datos[tipo][id] && datos[tipo][id].ok;
      const res = origReclamar.apply(this, arguments);
      const datosDespues = (typeof obtenerEstadoMisiones === "function") ? obtenerEstadoMisiones() : null;
      const ahoraSi = datosDespues && datosDespues[tipo] && datosDespues[tipo][id] && datosDespues[tipo][id].ok;
      if (!yaEstaba && ahoraSi) {
        ganarXpMaestria(60, "Misión");
      }
      return res;
    };
  }
});
