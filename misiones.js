// --- SISTEMA DE MISIONES DE @CARLUTUS ---
const MISIONES_UNICAS_DEF = [
  { id: "u_tag", texto: "🔍 Consulta tu perfil en el buscador #Tag", meta: 1, premio: { drops: 1 }, descPremio: "1 Starr Drop 🎁" },
  { id: "u_foto", texto: "📸 Descarga una foto de tu perfil", meta: 1, premio: { drops: 1 }, descPremio: "1 Starr Drop 🎁" },
  { id: "u_leg", texto: "🌟 Compra 1 Starr Drop Legendario", meta: 1, premio: { creditos: 25, monedas: 100 }, descPremio: "25 Tickets 🎟️ y 100 Monedas 🪙" }
];

const MISIONES_3DIAS_DEF = [
  { id: "c_brawldle", texto: "🧩 Acierta en 3 intentos o menos en Brawldle", meta: 1, premio: { monedas: 100 }, descPremio: "100 Monedas 🪙" },
  { id: "c_abrir5", texto: "🎁 Abre 5 Starr Drops", meta: 5, premio: { creditos: 25 }, descPremio: "25 Tickets 🎟️" },
  { id: "c_racha7", texto: "📈 Consigue una racha de 7 en ¿Quién tiene más copas?", meta: 7, premio: { drops: 1 }, descPremio: "1 Starr Drop 🎁" },
  { id: "c_comprar4", texto: "🛒 Compra 4 Starr Drops normales", meta: 4, premio: { monedas: 75 }, descPremio: "75 Monedas 🪙" }
];

const TRES_DIAS_MS = 3 * 24 * 60 * 60 * 1000;

function obtenerEstadoMisiones() {
  const ahora = Date.now();
  let datos = JSON.parse(localStorage.getItem("carlutusMisiones") || "null");

  if (!datos) {
    datos = {
      unicas: { u_tag: { prog: 0, ok: false }, u_foto: { prog: 0, ok: false }, u_leg: { prog: 0, ok: false } },
      cicloInicio: ahora,
      ciclo: { c_brawldle: { prog: 0, ok: false }, c_abrir5: { prog: 0, ok: false }, c_racha7: { prog: 0, ok: false }, c_comprar4: { prog: 0, ok: false } }
    };
    localStorage.setItem("carlutusMisiones", JSON.stringify(datos));
  } else if (ahora - datos.cicloInicio >= TRES_DIAS_MS) {
    // Reiniciar misiones de 3 días
    datos.cicloInicio = ahora;
    datos.ciclo = { c_brawldle: { prog: 0, ok: false }, c_abrir5: { prog: 0, ok: false }, c_racha7: { prog: 0, ok: false }, c_comprar4: { prog: 0, ok: false } };
    localStorage.setItem("carlutusMisiones", JSON.stringify(datos));
  }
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

  if (typeof tocarSonido === "function") tocarSonido("ganar");
  renderizarMisiones();
}

function renderizarMisiones() {
  const contUnicas = document.getElementById("listaMisionesUnicas");
  const contCiclo = document.getElementById("listaMisiones3Dias");
  const tiempoEl = document.getElementById("tiempoReinicioMisiones");
  if (!contUnicas || !contCiclo) return;

  const datos = obtenerEstadoMisiones();

  // Calcular tiempo restante para los 3 días
  const restanteMs = Math.max(0, TRES_DIAS_MS - (Date.now() - datos.cicloInicio));
  const dias = Math.floor(restanteMs / (1000 * 60 * 60 * 24));
  const horas = Math.floor((restanteMs / (1000 * 60 * 60)) % 24);
  if (tiempoEl) tiempoEl.innerText = `⏳ Se reinician en: ${dias}d ${horas}h`;

  const pintarFila = (def, estado, tipo) => {
    const listo = estado.prog >= def.meta;
    let botonHtml = `<span style="color:#8fa1d1; font-size:0.85rem;">${estado.prog} / ${def.meta}</span>`;
    if (estado.ok) {
      botonHtml = `<span style="color:#68fd58; font-weight:bold;">✅ RECLAMADO</span>`;
    } else if (listo) {
      botonHtml = `<button onclick="reclamarMision('${tipo}', '${def.id}')" style="background:#68fd58; color:#000; border:2px solid #000; border-radius:8px; padding:5px 10px; font-weight:bold; cursor:pointer; box-shadow:0 2px 0 #000;">🎁 RECLAMAR</button>`;
    }

    return `
      <div style="background:#0f1322; border:2px solid ${estado.ok ? '#333' : (listo ? '#68fd58' : '#2a3559')}; border-radius:10px; padding:10px; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center; gap:10px; text-align:left; opacity:${estado.ok ? '0.6' : '1'};">
        <div>
          <div style="font-size:0.95rem; color:#fff;">${def.texto}</div>
          <div style="font-size:0.8rem; color:#ffcc00; margin-top:3px;">Recompensa: <b>${def.descPremio}</b></div>
        </div>
        <div style="flex-shrink:0;">${botonHtml}</div>
      </div>
    `;
  };

  contUnicas.innerHTML = MISIONES_UNICAS_DEF.map(d => pintarFila(d, datos.unicas[d.id], "unicas")).join("");
  contCiclo.innerHTML = MISIONES_3DIAS_DEF.map(d => pintarFila(d, datos.ciclo[d.id], "ciclo")).join("");
}

function devResetMisiones() {
  localStorage.removeItem("carlutusMisiones");
  renderizarMisiones();
  alert("✅ Todas las misiones (únicas y de 3 días) se han reiniciado a 0.");
}

setTimeout(renderizarMisiones, 400);

// --- CONEXIÓN AUTOMÁTICA CON EL RESTO DE ARCHIVOS ---
window.addEventListener("load", () => {
  // 1. Consultar perfil #Tag
  if (typeof mostrarPerfil === "function") {
    const origMostrarPerfil = mostrarPerfil;
    mostrarPerfil = function(j) {
      registrarProgresoMision("u_tag", 1);
      return origMostrarPerfil.apply(this, arguments);
    };
  }

  // 2. Descargar foto del perfil
  if (typeof descargarFotoPerfil === "function") {
    const origDescargarFoto = descargarFotoPerfil;
    descargarFotoPerfil = function() {
      registrarProgresoMision("u_foto", 1);
      return origDescargarFoto.apply(this, arguments);
    };
  }

  // 3. Abrir Starr Drop
  if (typeof intentarAbrirStarrDrop === "function") {
    const origAbrirStarr = intentarAbrirStarrDrop;
    intentarAbrirStarrDrop = function() {
      const antes = (typeof starrEstado !== "undefined") ? (starrEstado.drops || 0) : 0;
      const res = origAbrirStarr.apply(this, arguments);
      const despues = (typeof starrEstado !== "undefined") ? (starrEstado.drops || 0) : 0;
      if (despues < antes) registrarProgresoMision("c_abrir5", 1);
      return res;
    };
  }

  // 4. Comprar Starr Drop normal
  if (typeof comprarStarrNormal === "function") {
    const origComprarNormal = comprarStarrNormal;
    comprarStarrNormal = function() {
      const antes = (typeof starrEstado !== "undefined") ? (starrEstado.monedas || 0) : 0;
      const res = origComprarNormal.apply(this, arguments);
      const despues = (typeof starrEstado !== "undefined") ? (starrEstado.monedas || 0) : 0;
      if (despues < antes) registrarProgresoMision("c_comprar4", 1);
      return res;
    };
  }

  // 5. Comprar Starr Drop Legendario
  if (typeof comprarLegendario === "function") {
    const origComprarLeg = comprarLegendario;
    comprarLegendario = function() {
      const antes = (typeof starrEstado !== "undefined") ? (starrEstado.monedas || 0) : 0;
      const res = origComprarLeg.apply(this, arguments);
      const despues = (typeof starrEstado !== "undefined") ? (starrEstado.monedas || 0) : 0;
      if (despues < antes) registrarProgresoMision("u_leg", 1);
      return res;
    };
  }

  // 6. Brawldle en 3 intentos o menos
  if (typeof probarIntentoBrawldle === "function") {
    const origBrawldle = probarIntentoBrawldle;
    probarIntentoBrawldle = function() {
      const rachaAntes = (typeof brawldleRacha !== "undefined") ? brawldleRacha : 0;
      const res = origBrawldle.apply(this, arguments);
      const rachaDespues = (typeof brawldleRacha !== "undefined") ? brawldleRacha : 0;
      if (rachaDespues > rachaAntes && typeof brawldleIntentos !== "undefined" && brawldleIntentos <= 3) {
        registrarProgresoMision("c_brawldle", 1);
      }
      return res;
    };
  }

  // 7. Racha en ¿Quién tiene más copas?
  if (typeof responderHoL === "function") {
    const origHoL = responderHoL;
    responderHoL = function(eleccion) {
      const res = origHoL.apply(this, arguments);
      if (typeof holPuntos !== "undefined" && holPuntos > 0) {
        registrarProgresoMision("c_racha7", holPuntos, true);
      }
      return res;
    };
  }
});
