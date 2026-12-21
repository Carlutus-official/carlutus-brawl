async function obtenerDatosJugador(tag) {
  const limpio = tag.trim().toUpperCase().replace("#", "");
  const resp = await fetch(`/api/jugador/${encodeURIComponent(limpio)}`);
  if (!resp.ok) throw new Error(resp.status === 404 ? `El tag #${limpio} no existe` : `Error ${resp.status}`);
  return await resp.json();
}

async function compararJugadores() {
  const t1 = document.getElementById("tagJugador1").value;
  const t2 = document.getElementById("tagJugador2").value;
  const estado = document.getElementById("estadoComparador");
  const caja = document.getElementById("resultadoComparador");

  if (!t1.trim() || !t2.trim()) {
    estado.innerText = "⚠️ Escribe los dos #Tags para iniciar el duelo.";
    return;
  }

  estado.innerText = "⏳ Cargando perfiles de ambos jugadores...";
  caja.style.display = "none";

  try {
    const [j1, j2] = await Promise.all([obtenerDatosJugador(t1), obtenerDatosJugador(t2)]);
    estado.innerText = "";
    renderizarDuelo(j1, j2);
    if (typeof tocarSonido === "function") tocarSonido("ganar");
  } catch (err) {
    estado.innerText = "❌ " + err.message;
  }
}

function renderizarDuelo(j1, j2) {
  document.getElementById("resultadoComparador").style.display = "block";
  const baseIcon = "https://" + ["cdn", "brawlify", "com"].join(".") + "/profile-icons/regular/";

  const id1 = (j1.icon && j1.icon.id) ? j1.icon.id : 28000000;
  const id2 = (j2.icon && j2.icon.id) ? j2.icon.id : 28000000;
  document.getElementById("imgJ1").src = baseIcon + id1 + ".png";
  document.getElementById("imgJ2").src = baseIcon + id2 + ".png";

  const n1 = document.getElementById("nomJ1"), n2 = document.getElementById("nomJ2");
  n1.innerText = j1.name;
  n2.innerText = j2.name;
  n1.style.color = j1.nameColor ? "#" + j1.nameColor.slice(4) : "#fff";
  n2.style.color = j2.nameColor ? "#" + j2.nameColor.slice(4) : "#fff";

  const contarF11 = (j) => (j.brawlers || []).filter(b => b.power >= 11).length;
  const contarPres = (j) => (j.brawlers || []).filter(b => (b.highestTrophies || 0) >= 1000).length;

  const categorias = [
    { nombre: "🏆 Trofeos Actuales", v1: j1.trophies, v2: j2.trophies },
    { nombre: "👑 Récord Máximo", v1: j1.highestTrophies, v2: j2.highestTrophies },
    { nombre: "⚔️ Victorias 3v3", v1: j1["3vs3Victories"] || 0, v2: j2["3vs3Victories"] || 0 },
    { nombre: "💀 Supervivencia Solo", v1: j1.soloVictories || 0, v2: j2.soloVictories || 0 },
    { nombre: "👥 Supervivencia Dúo", v1: j1.duoVictories || 0, v2: j2.duoVictories || 0 },
    { nombre: "⭐ Brawlers Desbloqueados", v1: (j1.brawlers || []).length, v2: (j2.brawlers || []).length },
    { nombre: "⚡ Brawlers Fuerza 11", v1: contarF11(j1), v2: contarF11(j2) },
    { nombre: "✨ Prestigios (+1000 🏆)", v1: contarPres(j1), v2: contarPres(j2) }
  ];

  let pts1 = 0, pts2 = 0;
  const filasHtml = categorias.map(c => {
    if (c.v1 > c.v2) pts1++;
    else if (c.v2 > c.v1) pts2++;

    const cl1 = c.v1 > c.v2 ? "gana-stat" : (c.v1 < c.v2 ? "pierde-stat" : "");
    const cl2 = c.v2 > c.v1 ? "gana-stat" : (c.v2 < c.v1 ? "pierde-stat" : "");

    return `
      <div class="fila-stat">
        <div class="val-izq ${cl1}">${c.v1.toLocaleString("es-ES")} ${c.v1 > c.v2 ? "✅" : ""}</div>
        <div class="cat-centro">${c.nombre}</div>
        <div class="val-der ${cl2}">${c.v2 > c.v1 ? "✅ " : ""}${c.v2.toLocaleString("es-ES")}</div>
      </div>
    `;
  }).join("");

  document.getElementById("filasComparacion").innerHTML = filasHtml;
  document.getElementById("ptsJ1").innerText = `${pts1} pts`;
  document.getElementById("ptsJ2").innerText = `${pts2} pts`;

  const ganadorEl = document.getElementById("textoGanador1v1");
  if (pts1 > pts2) ganadorEl.innerText = `🏆 GANA ${j1.name.toUpperCase()}`;
  else if (pts2 > pts1) ganadorEl.innerText = `🏆 GANA ${j2.name.toUpperCase()}`;
  else ganadorEl.innerText = "🤝 EMPATE TÉCNICO";
}

function descargarFoto1v1() {
  const caja = document.getElementById("resultadoComparador");
  const btn = document.getElementById("btnCopiar1v1");
  if (!caja || typeof html2canvas === "undefined") return;

  btn.style.display = "none";
  html2canvas(caja, {
    backgroundColor: "#0f1322",
    scale: 2,
    useCORS: true, allowTaint: true
  }).then(canvas => {
    btn.style.display = "block";
    const enlace = document.createElement("a");
    enlace.download = "duelo-1v1-carlutus-brawl.png";
    enlace.href = canvas.toDataURL("image/png");
    enlace.click();
  }).catch(() => {
    btn.style.display = "block";
    alert("⚠️ No se pudo generar la imagen en este navegador.");
  });
}
