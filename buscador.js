let ultimoJugadorCargado = null;

function cambiarVista(vista) {
  const secciones = ["vistaRuleta", "vistaBuscador", "vistaComparador", "vistaMinijuegos"];
  const botones = ["tabRuleta", "tabBuscador", "tabComparador", "tabMinijuegos"];
  const mapa = {
    ruleta: "vistaRuleta",
    buscador: "vistaBuscador",
    comparador: "vistaComparador",
    minijuegos: "vistaMinijuegos"
  };

  secciones.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = (id === mapa[vista]) ? "block" : "none";
  });

  botones.forEach((id, idx) => {
    const btn = document.getElementById(id);
    if (btn) btn.classList.toggle("activo", secciones[idx] === mapa[vista]);
  });

  if (vista === "minijuegos" && typeof iniciarBrawldle === "function" && typeof brawldleSecreto !== "undefined" && !brawldleSecreto) {
    iniciarBrawldle();
  }
}



document.getElementById("inputTag").addEventListener("keypress", (e) => {
  if (e.key === "Enter") buscarJugador();
});

function renderizarFavoritos() {
  const favs = JSON.parse(localStorage.getItem("brawlFavs") || "[]");
  const box = document.getElementById("favoritosBox");
  if (!box) return;
  box.innerHTML = favs.map(f => `<div class="chip-fav" onclick="buscarTagDirecto('${f.tag}')">⭐ ${f.nombre} <small>(${f.tag})</small><span class="borrar-fav" onclick="event.stopPropagation(); eliminarFavorito('${f.tag}')">✖</span></div>`).join("");
}

function buscarTagDirecto(tag) { document.getElementById("inputTag").value = tag; buscarJugador(); }

function guardarFavoritoActual() {
  if (!ultimoJugadorCargado) return;
  let favs = JSON.parse(localStorage.getItem("brawlFavs") || "[]");
  if (!favs.some(f => f.tag === ultimoJugadorCargado.tag)) {
    favs.push({ tag: ultimoJugadorCargado.tag, nombre: ultimoJugadorCargado.name });
    localStorage.setItem("brawlFavs", JSON.stringify(favs));
    renderizarFavoritos();
  }
}

function eliminarFavorito(tag) {
  let favs = JSON.parse(localStorage.getItem("brawlFavs") || "[]").filter(f => f.tag !== tag);
  localStorage.setItem("brawlFavs", JSON.stringify(favs));
  renderizarFavoritos();
}

renderizarFavoritos();

async function buscarJugador() {
  const rawTag = document.getElementById("inputTag").value.trim().toUpperCase().replace("#", "");
  const estado = document.getElementById("mensajeEstado");
  const contenedor = document.getElementById("resultadoJugador");
  if (!rawTag) { estado.innerText = "⚠️ Escribe un #Tag válido primero."; return; }
  estado.innerText = "⏳ Consultando servidores de Supercell...";
  contenedor.style.display = "none";

  try {
    const respuesta = await fetch(`/api/jugador/${encodeURIComponent(rawTag)}`);
    if (!respuesta.ok) {
      estado.innerText = respuesta.status === 404 ? "❌ No existe ningún jugador con ese #Tag." : `⚠️ Error ${respuesta.status}: Revisa Render.`;
      return;
    }
    const datos = await respuesta.json();
    ultimoJugadorCargado = datos;
    estado.innerText = "";
    mostrarPerfil(datos);
    if (typeof tocarSonido === "function") tocarSonido("ganar");
  } catch (err) {
    estado.innerText = "🔌 Error de conexión con el servidor.";
  }
}

function mostrarPerfil(j) {
  jugadorActualBuscado = j;
  document.getElementById("resultadoJugador").style.display = "block";
  document.getElementById("perfilTag").innerText = j.tag;
  document.getElementById("perfilNombre").innerText = j.name;
  document.getElementById("perfilClub").innerText = j.club && j.club.name ? `🛡️ ${j.club.name}` : "🛡️ Sin Club";
  document.getElementById("perfilTrofeos").innerText = j.trophies.toLocaleString("es-ES");
  document.getElementById("perfilMaxTrofeos").innerText = j.highestTrophies.toLocaleString("es-ES");

  const cdnIcons = ["cdn", "brawlify", "com"].join(".");
  const iconId = j.icon && j.icon.id ? j.icon.id : 28000000;
  document.getElementById("perfilIcono").src = `https://${cdnIcons}/profile-icons/regular/${iconId}.png`;

  document.getElementById("stat3v3").innerText = (j["3vs3Victories"] || 0).toLocaleString("es-ES");
  document.getElementById("statSolo").innerText = (j.soloVictories || 0).toLocaleString("es-ES");
  document.getElementById("statDuo").innerText = (j.duoVictories || 0).toLocaleString("es-ES");
  document.getElementById("statBrawlers").innerText = (j.brawlers || []).length;

  const prestigios = (j.brawlers || []).filter(b => b.highestTrophies >= 1000).length;
  document.getElementById("statPrestigio").innerText = prestigios;

  const brawlersOrdenados = [...(j.brawlers || [])].sort((a, b) => b.trophies - a.trophies);
  document.getElementById("gridBrawlersJugador").innerHTML = brawlersOrdenados.map(b => {
    const fotoUrl = b.id ? `https://${cdnIcons}/brawlers/borderless/${b.id}.png` : "";
    return `
      <div class="brawler-mini" style="${b.highestTrophies >= 1000 ? 'border-color:#d850ff; box-shadow: 0 0 10px rgba(216,80,255,0.4);' : ''}">
        ${fotoUrl ? `<img src="${fotoUrl}" alt="${b.name}" style="width:52px; height:52px; border-radius:10px; border:2px solid #000; margin-bottom:4px;" onerror="this.style.display='none'">` : ""}
        <div class="brawler-mini-nom">${b.name}</div>
        <div class="brawler-mini-copas">🏆 ${b.trophies} <span style="font-size:0.7rem;color:#888;">(Máx ${b.highestTrophies})</span></div>
        <div class="brawler-mini-fuerza">⚡ Fuerza ${b.power}</div>
      </div>
    `;
  }).join("");
}


function enviarCuentaARuleta() {
  if (!ultimoJugadorCargado) return;
  if (typeof activarModoCuenta === "function") {
    activarModoCuenta(ultimoJugadorCargado);
    cambiarVista("ruleta");
  }
}

function descargarFotoPerfil() {
  const tarjeta = document.querySelector(".perfil-card");
  const btn = document.getElementById("btnCopiarPerfil");
  const nombre = document.getElementById("perfilNombre").innerText || "jugador";
  if (!tarjeta || typeof html2canvas === "undefined") return;

  btn.style.display = "none";
  html2canvas(tarjeta, {
    backgroundColor: "#161d33",
    scale: 2,
    useCORS: true, allowTaint: true
  }).then(canvas => {
    btn.style.display = "block";
    const enlace = document.createElement("a");
    enlace.download = `perfil-${nombre.toLowerCase().replace(/\s+/g, "-")}-carlutus.png`;
    enlace.href = canvas.toDataURL("image/png");
    enlace.click();
  }).catch(() => {
    btn.style.display = "block";
    alert("⚠️ No se pudo generar la imagen en este navegador.");
  });
}

// --- HISTORIAL DE ÚLTIMAS 24 PARTIDAS (BATTLE LOG) ---
const nombresModosEs = {
  gemGrab: "💎 Atrapagemas",
  showdown: "💀 Supervivencia (Solo)",
  duoShowdown: "👥 Supervivencia (Dúo)",
  brawlBall: "⚽ Balón Brawl",
  heist: "💰 Atraco",
  bounty: "⭐ Caza Estelar",
  knockout: "❌ Noqueo",
  hotZone: "🚩 Zona Restringida",
  arena: "🏟️ Arena",
  hockeyBrawl: "🏒 Hockey Brawl",
  brawlHockey: "🏒 Hockey Brawl",
  wipeout: "💥 Destrucción",
  brawlBall5V5: "🖐️ Modos 5vs5",
  gemGrab5V5: "🖐️ Modos 5vs5",
  knockout5V5: "🖐️ Modos 5vs5",
  wipeout5V5: "🖐️ Modos 5vs5",
  duels: "⚔️ Duelos"
};

const nombresMapasEs = {
  "Out in the Open": "A la intemperie",
  "Belle's Rock": "Roca de Belle",
  "Flaring Phoenix": "Fénix en llamas",
  "Goldarm Gulch": "Barranco del Brazo de Oro",
  "New Horizons": "Nuevos horizontes",
  "Between the Rivers": "Entre ríos",
  "Deep End": "Zona profunda",
  "Pinhole Punt": "Tiros al palo",
  "Backyard Bowl": "Estadio del patio",
  "Sneaky Fields": "Campos furtivos",
  "Center Stage": "Escenario central",
  "Super Beach": "Superplaya",
  "Triple Dribble": "Triple regate",
  "Pinball Dreams": "Sueños de pinball",
  "Hard Rock Mine": "Mina de roca dura",
  "Crystal Arcade": "Salón recreativo",
  "Double Swoosh": "Doble curva",
  "Gem Fort": "Fuerte de gemas",
  "Undermine": "Mina subterránea",
  "Deathcap Trap": "Trampa mortal",
  "Safe Zone": "Zona segura",
  "Kaboom Canyon": "Cañón explosivo",
  "Bridge Too Far": "Un puente lejano",
  "Hot Potato": "Patata caliente",
  "Pit Stop": "Parada en boxes",
  "Shooting Star": "Estrella fugaz",
  "Layer Cake": "Pastel de capas",
  "Canal Grande": "Gran Canal",
  "Dry Season": "Temporada seca",
  "Hideout": "Escondite",
  "Open Business": "Negocio abierto",
  "Dueling Beetles": "Escarabajos en duelo",
  "Ring of Fire": "Anillo de fuego",
  "Parallel Plays": "Jugadas paralelas",
  "Split": "División",
  "Skull Creek": "Arroyo Calavera",
  "Scorched Stone": "Piedra quemada",
  "Rockwall Brawl": "Pelea en el muro",
  "Feast or Famine": "Todo o nada",
  "Cavern Churn": "Cueva profunda",
  "Acid Lakes": "Lagos ácidos",
  "Dark Passage": "Pasaje oscuro",
  "Island Invasion": "Invasión en la isla",
  "Bustling Business": "Negocio bullicioso",
  "Search & Destroy": "Buscar y destruir",
  "Crimson Divide": "División carmesí",
  "On the Lookout": "Al acecho"
};

async function cargarBattleLogJugador(tagLimpio) {
  const cont = document.getElementById("listaBattleLog");
  const tit = document.getElementById("tituloBattleLog");
  const resJugador = document.getElementById("resultadoJugador");
  if (!cont) return;

  // Asegurar que tanto el título como las partidas viven dentro de resultadoJugador
  if (resJugador && tit && tit.parentElement !== resJugador) {
    resJugador.appendChild(tit);
    resJugador.appendChild(cont);
  }

  if (tit) tit.style.display = "block";
  cont.innerHTML = `<div style="color:#8fa1d1; font-size:0.9rem;">⏳ Cargando últimas 24 partidas...</div>`;


  try {
    const resp = await fetch(`/api/battlelog/${encodeURIComponent(tagLimpio)}`);
    if (!resp.ok) {
      cont.innerHTML = `<div style="color:#ff5e5e; font-size:0.9rem;">⚠️ No se pudo cargar el historial de partidas.</div>`;
      return;
    }

    const data = await resp.json();
    const partidas = (data.items || []).slice(0, 24);
    if (partidas.length === 0) {
      cont.innerHTML = `<div style="color:#8fa1d1; font-size:0.9rem;">Sin partidas recientes registradas.</div>`;
      return;
    }

    cont.innerHTML = partidas.map(item => {
      const b = item.battle || {};
      const ev = item.event || {};
      const modoRaw = ev.mode || b.mode || "unknown";
      const modoTexto = nombresModosEs[modoRaw] || "✨ Especiales";
      const mapaRaw = ev.map || "Mapa de evento";
      const mapaTexto = nombresMapasEs[mapaRaw] || mapaRaw;


      let resTexto = "PARTIDA";
      let colorBorde = "#3b425c";
      let colorTexto = "#fff";

      if (b.result === "victory") {
        resTexto = "VICTORIA";
        colorBorde = "#68fd58";
        colorTexto = "#68fd58";
      } else if (b.result === "defeat") {
        resTexto = "DERROTA";
        colorBorde = "#ff3b3b";
        colorTexto = "#ff3b3b";
      } else if (b.result === "draw") {
        resTexto = "EMPATE";
        colorBorde = "#ffcc00";
        colorTexto = "#ffcc00";
      } else if (typeof b.rank === "number") {
        resTexto = `PUESTO #${b.rank}`;
        colorBorde = b.rank <= 4 ? "#68fd58" : "#ff3b3b";
        colorTexto = b.rank <= 4 ? "#68fd58" : "#ff3b3b";
      }

      let copasHtml = "";
      if (typeof b.trophyChange === "number" && b.trophyChange !== 0) {
        const signo = b.trophyChange > 0 ? "+" : "";
        const colCopas = b.trophyChange > 0 ? "#ffcc00" : "#ff5e5e";
        copasHtml = `<span style="color:${colCopas}; font-weight:bold; font-size:0.85rem;">${signo}${b.trophyChange} 🏆</span>`;
      }

      const esMvp = b.starPlayer && b.starPlayer.tag && b.starPlayer.tag.replace("#", "") === tagLimpio;
      const mvpHtml = esMvp ? `<span style="background:#ffcc00; color:#000; font-size:0.7rem; font-weight:bold; padding:2px 6px; border-radius:6px; margin-left:6px;">👑 MVP</span>` : "";

      return `
        <div style="background:#0f1322; border-left:5px solid ${colorBorde}; border-top:1px solid #222b45; border-right:1px solid #222b45; border-bottom:1px solid #222b45; border-radius:10px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; text-align:left; gap:10px;">
          <div>
            <div style="font-size:0.95rem; font-weight:bold; color:#fff;">${modoTexto} ${mvpHtml}</div>
            <div style="font-size:0.8rem; color:#8fa1d1; margin-top:2px;">🗺️ ${mapaTexto}</div>
            ${(() => {
              const todosJug = [...(b.teams ? b.teams.flat() : []), ...(b.players || [])];
              const yo = todosJug.find(p => p.tag && p.tag.replace("#", "") === tagLimpio);
              return yo && yo.brawler ? `<div style="font-size:0.78rem; color:#ffcc00; margin-top:3px;">🥊 ${yo.brawler.name} (Fuerza ${yo.brawler.power})</div>` : "";
            })()}

          </div>
          <div style="text-align:right; flex-shrink:0;">
            <div style="font-size:0.9rem; font-weight:bold; color:${colorTexto};">${resTexto}</div>
            <div style="margin-top:2px;">${copasHtml}</div>
          </div>
        </div>
      `;
    }).join("");
  } catch (e) {
    cont.innerHTML = `<div style="color:#ff5e5e; font-size:0.9rem;">⚠️ Error de conexión al cargar el historial.</div>`;
  }
}

if (typeof mostrarPerfil === "function") {
  const origMostrarPerfilLog = mostrarPerfil;
  mostrarPerfil = function(j) {
    origMostrarPerfilLog.apply(this, arguments);
    if (j && j.tag) {
      cargarBattleLogJugador(j.tag.replace("#", "").trim().toUpperCase());
    }
  };
}
