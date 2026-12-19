let starrEstado = JSON.parse(localStorage.getItem("carlutusStarr") || "null") || {
  monedas: 250,
  creditos: 100,
  desbloqueados: []
};

let toquesActuales = 0;
let rarezaIdx = 0;

const rarezasStarr = [
  { nombre: "ESPECIAL", color: "#68fd58", probSubir: 0.55 },
  { nombre: "SUPERESPECIAL", color: "#5ab3ff", probSubir: 0.45 },
  { nombre: "ÉPICO", color: "#d850ff", probSubir: 0.35 },
  { nombre: "MÍTICO", color: "#fe5e72", probSubir: 0.25 },
  { nombre: "LEGENDARIO", color: "#fff11e", probSubir: 0 }
];

function guardarProgresoStarr() {
  localStorage.setItem("carlutusStarr", JSON.stringify(starrEstado));
  actualizarVistaStarr();
}

function obtenerTodosLosBrawlersStarr() {
  const lista = [];
  if (typeof brawlersDB === "undefined") return lista;
  const colores = { Especial: "#68fd58", Superespecial: "#5ab3ff", Épico: "#d850ff", Mítico: "#fe5e72", Legendario: "#fff11e", Ultra: "#ff7b00" };
  Object.keys(brawlersDB).forEach(calidad => {
    (brawlersDB[calidad] || []).forEach(b => {
      lista.push({ nombre: b.n, calidad: calidad, color: colores[calidad] || "#fff" });
    });
  });
  return lista;
}

function tocarStarrDrop() {
  const btn = document.getElementById("btnStarrDrop");
  const info = document.getElementById("starrRecompensa");

  if (toquesActuales === 0) {
    rarezaIdx = 0;
    info.innerText = "✨ ¡Sigue tocando para mejorar!";
  }

  toquesActuales++;

  if (toquesActuales < 4) {
    if (Math.random() < rarezasStarr[rarezaIdx].probSubir && rarezaIdx < 4) {
      rarezaIdx++;
      if (typeof tocarSonido === "function") tocarSonido("ganar");
    } else {
      if (typeof tocarSonido === "function") tocarSonido("tic");
    }
    const r = rarezasStarr[rarezaIdx];
    btn.style.background = r.color;
    btn.innerHTML = `⭐ ${r.nombre}<br><span style="font-size:0.85rem;">Toque ${toquesActuales} / 4</span>`;
  } else {
    abrirStarrDropFinal(rarezaIdx);
    toquesActuales = 0;
    btn.style.background = "#ffcc00";
    btn.innerHTML = `🎁 ABRIR STARR DROP<br><span style="font-size:0.85rem;">¡Gratis! (Toca 4 veces)</span>`;
  }
}

function abrirStarrDropFinal(nivelRareza) {
  const info = document.getElementById("starrRecompensa");
  const todos = obtenerTodosLosBrawlersStarr();
  const faltan = todos.filter(b => !starrEstado.desbloqueados.includes(b.nombre));

  // Probabilidad de Brawler según rareza
  const probBrawler = [0.05, 0.12, 0.25, 0.45, 0.80][nivelRareza] || 0.1;

  if (faltan.length > 0 && Math.random() < probBrawler) {
    const nuevo = faltan[Math.floor(Math.random() * faltan.length)];
    starrEstado.desbloqueados.push(nuevo.nombre);
    info.innerHTML = `🎉 <b>¡NUEVO BRAWLER!</b> Desbloqueaste a <span style="color:${nuevo.color};">${nuevo.nombre} (${nuevo.calidad})</span>`;
    if (typeof tocarSonido === "function") tocarSonido("ganar");
  } else {
    const mult = nivelRareza + 1;
    if (Math.random() < 0.6) {
      const ganadas = (50 + Math.floor(Math.random() * 60)) * mult;
      starrEstado.monedas += ganadas;
      info.innerHTML = `🪙 ¡Te tocaron <b>+${ganadas} Monedas</b>!`;
    } else {
      const creds = (30 + Math.floor(Math.random() * 40)) * mult;
      starrEstado.creditos += creds;
      info.innerHTML = `🔵 ¡Te tocaron <b>+${creds} Créditos</b>!`;
    }
    if (typeof tocarSonido === "function") tocarSonido("dado");
  }
  guardarProgresoStarr();
}

function comprarLegendario() {
  if (starrEstado.monedas < 500) {
    document.getElementById("starrRecompensa").innerText = "⚠️ Necesitas 500 Monedas para un Starr Drop Legendario.";
    return;
  }
  starrEstado.monedas -= 500;
  abrirStarrDropFinal(4);
}

function canjearBrawlerCreditos() {
  if (starrEstado.creditos < 300) {
    document.getElementById("starrRecompensa").innerText = "⚠️ Necesitas 300 Créditos para desbloquear un Brawler.";
    return;
  }
  const todos = obtenerTodosLosBrawlersStarr();
  const faltan = todos.filter(b => !starrEstado.desbloqueados.includes(b.nombre));
  if (faltan.length === 0) {
    document.getElementById("starrRecompensa").innerText = "🏆 ¡Ya tienes TODOS los Brawlers del álbum desbloqueados!";
    return;
  }
  starrEstado.creditos -= 300;
  const nuevo = faltan[Math.floor(Math.random() * faltan.length)];
  starrEstado.desbloqueados.push(nuevo.nombre);
  document.getElementById("starrRecompensa").innerHTML = `🔵 ¡Canjeado! Desbloqueaste a <span style="color:${nuevo.color};">${nuevo.nombre}</span>`;
  if (typeof tocarSonido === "function") tocarSonido("ganar");
  guardarProgresoStarr();
}

function reiniciarAlbumStarr() {
  if (!confirm("¿Seguro que quieres reiniciar tu álbum y volver a 0 Brawlers?")) return;
  starrEstado = { monedas: 250, creditos: 100, desbloqueados: [] };
  document.getElementById("starrRecompensa").innerText = "Álbum reiniciado.";
  guardarProgresoStarr();
}

function actualizarVistaStarr() {
  const mEl = document.getElementById("starrMonedas");
  if (!mEl) return;
  mEl.innerText = starrEstado.monedas.toLocaleString("es-ES");
  document.getElementById("starrCreditos").innerText = starrEstado.creditos.toLocaleString("es-ES");

  const todos = obtenerTodosLosBrawlersStarr();
  document.getElementById("starrContadorAlbum").innerText = `${starrEstado.desbloqueados.length} / ${todos.length}`;

  const grid = document.getElementById("gridAlbumStarr");
  grid.innerHTML = todos.map(b => {
    const loTiene = starrEstado.desbloqueados.includes(b.nombre);
    return `<div class="album-item ${loTiene ? 'album-ok' : 'album-lock'}" style="${loTiene ? 'border-color:' + b.color + '; color:' + b.color : ''}">${loTiene ? b.nombre : '🔒 ???'}</div>`;
  }).join("");
}

setTimeout(actualizarVistaStarr, 300);
