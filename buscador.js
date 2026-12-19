let ultimoJugadorCargado = null;

function cambiarVista(vista) {
  document.getElementById("vistaRuleta").style.display = vista === "ruleta" ? "block" : "none";
  document.getElementById("vistaBuscador").style.display = vista === "buscador" ? "block" : "none";
  document.getElementById("vistaComparador").style.display = vista === "comparador" ? "block" : "none";
  document.getElementById("vistaMinijuegos").style.display = vista === "minijuegos" ? "block" : "none";
  document.getElementById("tabRuleta").classList.toggle("activo", vista === "ruleta");
  document.getElementById("tabBuscador").classList.toggle("activo", vista === "buscador");
  document.getElementById("tabComparador").classList.toggle("activo", vista === "comparador");
  document.getElementById("tabMinijuegos").classList.toggle("activo", vista === "minijuegos");
  if (vista === "minijuegos" && typeof iniciarBrawldle === "function" && !brawldleSecreto) iniciarBrawldle();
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
  document.getElementById("resultadoJugador").style.display = "block";
  document.getElementById("perfilTag").innerText = j.tag;

  const iconId = (j.icon && j.icon.id) ? j.icon.id : 28000000;
  const cdnHost = ["cdn", "brawlify", "com"].join(".");
  const baseIconUrl = "https://" + cdnHost + "/profile-icons/regular/";
  const imgEl = document.getElementById("perfilIcono");
  imgEl.src = baseIconUrl + iconId + ".png";
  imgEl.onerror = () => { imgEl.src = baseIconUrl + "28000000.png"; };

  const nombreEl = document.getElementById("perfilNombre");
  nombreEl.innerText = j.name;
  if (j.nameColor) nombreEl.style.color = "#" + j.nameColor.slice(4);

  document.getElementById("perfilClub").innerText = j.club && j.club.name ? `🛡️ ${j.club.name}` : "🛡️ Sin Club";
  document.getElementById("perfilTrofeos").innerText = j.trophies.toLocaleString("es-ES");
  document.getElementById("perfilMaxTrofeos").innerText = j.highestTrophies.toLocaleString("es-ES");

  document.getElementById("stat3v3").innerText = (j["3vs3Victories"] || 0).toLocaleString("es-ES");
  document.getElementById("statSolo").innerText = (j.soloVictories || 0).toLocaleString("es-ES");
  document.getElementById("statDuo").innerText = (j.duoVictories || 0).toLocaleString("es-ES");
  document.getElementById("statBrawlers").innerText = j.brawlers ? j.brawlers.length : 0;

  const totalPrestigios = (j.brawlers || []).filter(b => (b.highestTrophies || 0) >= 1000).length;
  document.getElementById("statPrestigio").innerText = totalPrestigios;

  const brawlersOrdenados = [...(j.brawlers || [])].sort((a, b) => b.trophies - a.trophies);
  document.getElementById("gridBrawlersJugador").innerHTML = brawlersOrdenados.map(b => `
    <div class="brawler-mini" style="${b.highestTrophies >= 1000 ? 'border-color:#d850ff; box-shadow: 0 0 10px rgba(216,80,255,0.4);' : ''}">
      <div class="brawler-mini-nom">${b.name}</div>
      <div class="brawler-mini-copas">🏆 ${b.trophies} <span style="font-size:0.7rem;color:#888;">(Máx ${b.highestTrophies})</span></div>
      <div class="brawler-mini-fuerza">⚡ Fuerza ${b.power}</div>
    </div>
  `).join("");
}

function enviarCuentaARuleta() {
  if (!ultimoJugadorCargado) return;
  if (typeof activarModoCuenta === "function") {
    activarModoCuenta(ultimoJugadorCargado);
    cambiarVista("ruleta");
  }
}
