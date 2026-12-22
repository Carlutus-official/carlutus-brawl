// --- CALCULADORA DE PROGRESO DE CUENTA REAL (@CARLUTUS) ---
let ultimoJugadorAnalizado = null;

function analizarProgresoCuenta() {
  const caja = document.getElementById("cajaProgresoCuenta");
  if (!caja) return;

  if (!ultimoJugadorAnalizado || !ultimoJugadorAnalizado.brawlers) {
    caja.style.display = "block";
    caja.innerHTML = `<div style="color:#ff5e5e;">⚠️ Busca primero un perfil por #Tag arriba.</div>`;
    return;
  }

  const brawlersCuenta = ultimoJugadorAnalizado.brawlers;
  const totalJuego = (typeof obtenerTodosLosBrawlersStarr === "function") ? obtenerTodosLosBrawlersStarr().length : Math.max(brawlersCuenta.length, 110);
  const desbloqueados = brawlersCuenta.length;

  let fuerza11 = 0;
  let gadgetsTotal = 0;
  let estelaresTotal = 0;
  let refuerzosTotal = 0;
  let sumaFuerzas = 0;

  brawlersCuenta.forEach(b => {
    sumaFuerzas += (b.power || 1);
    if (b.power === 11) fuerza11++;
    gadgetsTotal += (b.gadgets ? b.gadgets.length : 0);
    estelaresTotal += (b.starPowers ? b.starPowers.length : 0);
    refuerzosTotal += (b.gears ? b.gears.length : 0);
  });

  // Cálculo de porcentaje global ponderado (Desbloqueados + Niveles de Fuerza + Habilidades)
  const maxPuntos = (totalJuego * 11) + (totalJuego * 4); // Fuerza 11 + 2 Gadgets + 2 Estelares por Brawler
  const puntosActuales = sumaFuerzas + gadgetsTotal + estelaresTotal;
  const porcentaje = Math.min(100, Math.round((puntosActuales / maxPuntos) * 100));

  let rangoNota = "🌱 Cuenta en Crecimiento";
  let colorNota = "#68fd58";
  if (porcentaje >= 95) { rangoNota = "👑 ¡CUENTA MAXEADA PRO!"; colorNota = "#d850ff"; }
  else if (porcentaje >= 80) { rangoNota = "🌟 Cuenta Veterana Muy Avanzada"; colorNota = "#ffcc00"; }
  else if (porcentaje >= 55) { rangoNota = "⚡ Cuenta Competitiva Sólida"; colorNota = "#00d2ff"; }

  const faltanDesbloquear = Math.max(0, totalJuego - desbloqueados);
  const faltanF11 = Math.max(0, totalJuego - fuerza11);

  caja.style.display = "block";
  caja.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
      <span style="color:${colorNota}; font-weight:bold; font-size:1.1rem;">${rangoNota}</span>
      <span style="background:${colorNota}; color:#000; font-weight:bold; padding:3px 10px; border-radius:8px; font-size:1rem;">${porcentaje}%</span>
    </div>

    <div style="width:100%; height:14px; background:#0b0f1d; border-radius:8px; overflow:hidden; border:2px solid #000; margin-bottom:14px;">
      <div style="width:${porcentaje}%; height:100%; background:${colorNota}; transition:width 0.5s ease;"></div>
    </div>

    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; text-align:left; font-size:0.88rem;">
      <div style="background:#0f1322; padding:8px; border-radius:8px; border:1px solid #2a3559;">
        🥊 <b>Desbloqueados:</b> ${desbloqueados} / ${totalJuego}<br>
        <span style="color:#8fa1d1; font-size:0.78rem;">(Faltan ${faltanDesbloquear})</span>
      </div>
      <div style="background:#0f1322; padding:8px; border-radius:8px; border:1px solid #2a3559;">
        🔥 <b>Fuerza 11 (Max):</b> ${fuerza11} / ${totalJuego}<br>
        <span style="color:#8fa1d1; font-size:0.78rem;">(Faltan ${faltanF11})</span>
      </div>
      <div style="background:#0f1322; padding:8px; border-radius:8px; border:1px solid #2a3559;">
        🟢 <b>Gadgets:</b> ${gadgetsTotal} / ${totalJuego * 2}
      </div>
      <div style="background:#0f1322; padding:8px; border-radius:8px; border:1px solid #2a3559;">
        ⭐ <b>Estelares:</b> ${estelaresTotal} / ${totalJuego * 2}
      </div>
      <div style="background:#0f1322; padding:8px; border-radius:8px; border:1px solid #2a3559; grid-column: span 2;">
        ⚙️ <b>Refuerzos comprados en total:</b> ${refuerzosTotal}
      </div>
    </div>
  `;

  if (typeof tocarSonido === "function") tocarSonido("ganar");
}

window.addEventListener("load", () => {
  if (typeof mostrarPerfil === "function") {
    const origPerfilProg = mostrarPerfil;
    mostrarPerfil = function(j) {
      ultimoJugadorAnalizado = j;
      const caja = document.getElementById("cajaProgresoCuenta");
      if (caja) caja.style.display = "none";
      return origPerfilProg.apply(this, arguments);
    };
  }
});
