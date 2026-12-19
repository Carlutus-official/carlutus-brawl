let starrEstado = JSON.parse(localStorage.getItem("carlutusStarr") || "null") || {
  drops: 2,
  monedas: 150,
  creditos: 50,
  desbloqueados: []
};

let toquesActuales = 0;
let rarezaIdx = 0;
let starrAbierto = false;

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

function darRecompensaJuego(dropsExtra = 0, monedasExtra = 0, motivo = "") {
  starrEstado.drops = (starrEstado.drops || 0) + dropsExtra;
  starrEstado.monedas = (starrEstado.monedas || 0) + monedasExtra;
  guardarProgresoStarr();
  if (motivo) {
    const aviso = document.getElementById("starrRecompensa");
    if (aviso) aviso.innerHTML = `🎁 <b>${motivo}</b> (+${dropsExtra} Starr Drop, +${monedasExtra} 🪙)`;
  }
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

function intentarAbrirStarrDrop() {
  if ((starrEstado.drops || 0) <= 0) {
    document.getElementById("starrRecompensa").innerHTML = "🔒 <b>¡No te quedan Starr Drops!</b> Gana en <i>Brawldle</i>, <i>¿Quién tiene más copas?</i> o compra uno con Monedas.";
    return;
  }
  starrEstado.drops--;
  guardarProgresoStarr();
  lanzarPantallaStarr(0);
}

function lanzarPantallaStarr(nivelInicial = 0) {
  toquesActuales = 1;
  rarezaIdx = nivelInicial;
  starrAbierto = false;

  document.getElementById("pantallaStarr").style.display = "flex";
  document.getElementById("estrellaGigante").style.display = "block";
  document.getElementById("cajaPremioFull").style.display = "none";
  document.getElementById("instruccionToques").style.display = "block";

  actualizarVisualEstrella();
  if (typeof tocarSonido === "function") tocarSonido("tic");
}

function actualizarVisualEstrella() {
  const r = rarezasStarr[rarezaIdx];
  const titulo = document.getElementById("tituloRarezaStarr");
  titulo.innerText = r.nombre;
  titulo.style.color = r.color;

  document.getElementById("polyEstrella").setAttribute("fill", r.color);
  document.getElementById("instruccionToques").innerText = `👆 ¡TOCA LA PANTALLA! (${toquesActuales} / 4)`;

  const estrella = document.getElementById("estrellaGigante");
  estrella.classList.remove("sacudida-starr");
  void estrella.offsetWidth;
  estrella.classList.add("sacudida-starr");
}

function clicPantallaStarr() {
  if (starrAbierto) return;
  toquesActuales++;

  if (toquesActuales <= 4) {
    if (Math.random() < rarezasStarr[rarezaIdx].probSubir && rarezaIdx < 4) {
      rarezaIdx++;
      if (typeof tocarSonido === "function") tocarSonido("ganar");
    } else {
      if (typeof tocarSonido === "function") tocarSonido("tic");
    }
    actualizarVisualEstrella();
  } else {
    starrAbierto = true;
    document.getElementById("estrellaGigante").style.display = "none";
    document.getElementById("instruccionToques").style.display = "none";
    document.getElementById("cajaPremioFull").style.display = "block";
    abrirStarrDropFinal(rarezaIdx);
  }
}

function cerrarPantallaStarr() {
  document.getElementById("pantallaStarr").style.display = "none";
}

function abrirStarrDropFinal(nivelRareza) {
  const todos = obtenerTodosLosBrawlersStarr();
  const faltan = todos.filter(b => !starrEstado.desbloqueados.includes(b.nombre));
  const probBrawler = [0.08, 0.16, 0.30, 0.50, 0.85][nivelRareza] || 0.1;

  const iconoFull = document.getElementById("iconoPremioFull");
  const textoFull = document.getElementById("textoPremioFull");
  const cajaFull = document.getElementById("cajaPremioFull");
  cajaFull.style.borderColor = rarezasStarr[nivelRareza].color;

  if (faltan.length > 0 && Math.random() < probBrawler) {
    const nuevo = faltan[Math.floor(Math.random() * faltan.length)];
    starrEstado.desbloqueados.push(nuevo.nombre);
    iconoFull.innerText = "🌟";
    textoFull.innerHTML = `¡NUEVO BRAWLER!<br><span style="color:${nuevo.color}; font-size:2.6rem;">${nuevo.nombre}</span><br><span style="font-size:1.1rem; color:#ccc;">(${nuevo.calidad})</span>`;
    document.getElementById("starrRecompensa").innerHTML = `🎉 Desbloqueaste a <b style="color:${nuevo.color};">${nuevo.nombre}</b>`;
   } else {
    const mult = nivelRareza + 1;
    if (Math.random() < 0.6) {
      const ganadas = (25 + Math.floor(Math.random() * 26)) * mult;
      starrEstado.monedas += ganadas;
      iconoFull.innerText = "🪙";
      textoFull.innerHTML = `+${ganadas}<br><span style="color:#ffcc00;">MONEDAS</span>`;
      document.getElementById("starrRecompensa").innerHTML = `🪙 Ganaste <b>+${ganadas} Monedas</b>`;
    } else {
      const creds = (15 + Math.floor(Math.random() * 16)) * mult;
      starrEstado.creditos += creds;
      iconoFull.innerText = "🔵";
      textoFull.innerHTML = `+${creds}<br><span style="color:#00d2ff;">CRÉDITOS</span>`;
      document.getElementById("starrRecompensa").innerHTML = `🔵 Ganaste <b>+${creds} Créditos</b>`;
    }
  }

  if (typeof tocarSonido === "function") tocarSonido("ganar");
  guardarProgresoStarr();
}

function comprarStarrNormal() {
  if (starrEstado.monedas < 150) {
    document.getElementById("starrRecompensa").innerText = "⚠️ Necesitas 150 Monedas. ¡Juega Brawldle o ¿Quién tiene más copas? para ganar!";
    return;
  }
  starrEstado.monedas -= 150;
  guardarProgresoStarr();
  lanzarPantallaStarr(0);
}

function comprarLegendario() {
  if (starrEstado.monedas < 500) {
    document.getElementById("starrRecompensa").innerText = "⚠️ Necesitas 500 Monedas para un Starr Drop Legendario.";
    return;
  }
  starrEstado.monedas -= 500;
  guardarProgresoStarr();
  lanzarPantallaStarr(4);
}

function canjearBrawlerCreditos() {
  if (starrEstado.creditos < 300) {
    document.getElementById("starrRecompensa").innerText = "⚠️ Necesitas 300 Créditos para desbloquear un Brawler.";
    return;
  }
  const todos = obtenerTodosLosBrawlersStarr();
  const faltan = todos.filter(b => !starrEstado.desbloqueados.includes(b.nombre));
  if (faltan.length === 0) {
    document.getElementById("starrRecompensa").innerText = "🏆 ¡Ya tienes TODOS los Brawlers del álbum!";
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
  if (!confirm("¿Seguro que quieres reiniciar tu álbum y volver a 0?")) return;
  starrEstado = { drops: 2, monedas: 150, creditos: 50, desbloqueados: [] };
  document.getElementById("starrRecompensa").innerText = "Progreso reiniciado (2 Starr Drops de inicio).";
  guardarProgresoStarr();
}

function actualizarVistaStarr() {
  const mEl = document.getElementById("starrMonedas");
  if (!mEl) return;

  const drops = starrEstado.drops || 0;
  mEl.innerText = (starrEstado.monedas || 0).toLocaleString("es-ES");
  document.getElementById("starrCreditos").innerText = (starrEstado.creditos || 0).toLocaleString("es-ES");
  document.getElementById("starrDropsDisponibles").innerText = drops;

  const btnAbrir = document.getElementById("btnStarrDrop");
  if (btnAbrir) {
    btnAbrir.style.background = drops > 0 ? "#ffcc00" : "#3b425c";
    btnAbrir.style.color = drops > 0 ? "#000" : "#999";
    btnAbrir.innerHTML = drops > 0
      ? `🎁 ABRIR STARR DROP (${drops})<br><span style="font-size:0.85rem;">¡Listo para abrir a pantalla completa!</span>`
      : `🔒 SIN STARR DROPS (0)<br><span style="font-size:0.85rem;">Gana jugando arriba o compra abajo</span>`;
  }

  const todos = obtenerTodosLosBrawlersStarr();
  document.getElementById("starrContadorAlbum").innerText = `${starrEstado.desbloqueados.length} / ${todos.length}`;

  const grid = document.getElementById("gridAlbumStarr");
  grid.innerHTML = todos.map(b => {
    const loTiene = starrEstado.desbloqueados.includes(b.nombre);
    return `<div class="album-item ${loTiene ? 'album-ok' : 'album-lock'}" style="${loTiene ? 'border-color:' + b.color + '; color:' + b.color : ''}">${loTiene ? b.nombre : '🔒 ???'}</div>`;
  }).join("");
}

setTimeout(actualizarVistaStarr, 300);
