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

function copiarPerfilAlPortapapeles() {
  const nombre = document.getElementById("perfilNombre").innerText;
  const tag = document.getElementById("perfilTag").innerText;
  const club = document.getElementById("perfilClub").innerText;
  const copas = document.getElementById("perfilTrofeos").innerText;
  const maxCopas = document.getElementById("perfilMaxTrofeos").innerText;
  const v3 = document.getElementById("stat3v3").innerText;
  const solo = document.getElementById("statSolo").innerText;
  const duo = document.getElementById("statDuo").innerText;
  const brawlers = document.getElementById("statBrawlers").innerText;
  const prestigio = document.getElementById("statPrestigio").innerText;

  const texto = `🔍 PERFIL BRAWL STARS - CARLUTUS BRAWL (@Carlutus)\n` +
    `👤 ${nombre} (${tag})\n${club}\n` +
    `🏆 Trofeos: ${copas} (Máx: ${maxCopas})\n` +
    `⚔️ 3v3: ${v3} | 💀 Solo: ${solo} | 👥 Dúo: ${duo}\n` +
    `⭐ Brawlers: ${brawlers} | ✨ Prestigios (+1000): ${prestigio}\n` +
    `🌐 https://onrender.com`;

  compartirResultadoBrawl("Perfil de " + nombre, texto);
}

function compartirResultadoBrawl(titulo, texto) {
  if (navigator.share) {
    navigator.share({ title: titulo, text: texto }).catch(() => {});
    return;
  }

  let modal = document.getElementById("modalCompartirBrawl");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "modalCompartirBrawl";
    modal.style.cssText = "position:fixed; inset:0; background:rgba(0,0,0,0.85); display:flex; align-items:center; justify-content:center; z-index:9999; padding:15px;";
    modal.innerHTML = `
      <div style="background:#161d33; border:3px solid #00d2ff; border-radius:18px; padding:20px; max-width:420px; width:100%; text-align:center; box-shadow:0 10px 30px #000;">
        <h3 style="color:#ffcc00; margin-top:0;">📤 COMPARTIR RESULTADO</h3>
        <textarea id="textoModalCompartir" readonly rows="7" style="width:100%; box-sizing:border-box; background:#0b0f1d; color:#fff; border:2px solid #3b425c; border-radius:10px; padding:10px; font-family:inherit; font-size:0.9rem; resize:none;"></textarea>
        <div style="display:flex; gap:10px; margin-top:12px;">
          <a id="btnWhatsAppShare" target="_blank" style="flex:1; background:#25D366; color:#000; text-decoration:none; font-weight:bold; padding:10px; border-radius:10px; border:2px solid #000;">💬 WhatsApp</a>
          <button onclick="document.getElementById('modalCompartirBrawl').style.display='none'" style="flex:1; background:#ff3b3b; color:#fff; font-weight:bold; padding:10px; border-radius:10px; border:2px solid #000; cursor:pointer;">✖ Cerrar</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  document.getElementById("textoModalCompartir").value = texto;
  document.getElementById("btnWhatsAppShare").href = `https://whatsapp.com{encodeURIComponent(texto)}`;
  modal.style.display = "flex";
  document.getElementById("textoModalCompartir").select();
}
