// --- REGISTRO DE VISITANTES Y VISOR EXCLUSIVO DEV (@CARLUTUS) ---
let claveDevActual = "";
let ultimoPerfilBuscadoTelemetria = JSON.parse(localStorage.getItem("carlutusPerfilGuardadoTel") || "null") || {
  tag: "Sin #Tag",
  nombre: "Visitante"
};

function obtenerIdVisitanteUnico() {
  let vid = localStorage.getItem("carlutusVisitorId");
  if (!vid) {
    vid = "user_" + Math.random().toString(36).substring(2, 10);
    localStorage.setItem("carlutusVisitorId", vid);
  }
  return vid;
}

function enviarProgresoAlServidor() {
  const vid = obtenerIdVisitanteUnico();
  const mDatos = (typeof obtenerDatosMaestria === "function") ? obtenerDatosMaestria() : { xp: 0, nivelIdx: 0 };
  const rangoNombre = (typeof RANGOS_MAESTRIA !== "undefined" && RANGOS_MAESTRIA[mDatos.nivelIdx])
    ? RANGOS_MAESTRIA[mDatos.nivelIdx].nombre
    : "BRONCE I";

  const bDesb = (typeof starrEstado !== "undefined" && starrEstado.desbloqueados) ? starrEstado.desbloqueados.length : 0;
  const drops = (typeof starrEstado !== "undefined") ? (starrEstado.drops || 0) : 0;
  const monedas = (typeof starrEstado !== "undefined") ? (starrEstado.monedas || 0) : 0;

  fetch("/api/registrar_visita", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      vid: vid,
      tag: ultimoPerfilBuscadoTelemetria.tag,
      nombre: ultimoPerfilBuscadoTelemetria.nombre,
      xp: mDatos.xp || 0,
      rango: rangoNombre,
      brawlers: bDesb,
      drops: drops,
      monedas: monedas
    })
  }).catch(() => {});
}

async function abrirVisorCuentasDev() {
  if (!claveDevActual) {
    claveDevActual = prompt("Introduce tu clave de desarrollador:");
    if (!claveDevActual) return;
  }

  try {
    const resp = await fetch(`/api/visitantes?pass=${encodeURIComponent(claveDevActual)}`);
    if (!resp.ok) {
      alert("❌ No autorizado o clave incorrecta.");
      return;
    }
    const lista = await resp.json();

    let modal = document.getElementById("modalVisorVisitantes");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "modalVisorVisitantes";
      modal.style.cssText = "position:fixed; inset:0; background:rgba(0,0,0,0.88); z-index:10000; display:flex; align-items:center; justify-content:center; padding:15px;";
      document.body.appendChild(modal);
    }

    const filas = lista.length === 0
      ? `<div style="color:#8fa1d1; padding:20px;">Aún no hay visitantes registrados desde el último reinicio.</div>`
      : lista.map((u, idx) => `
        <div style="background:#161d33; border:1.5px solid #2a3559; border-radius:10px; padding:10px; margin-bottom:8px; text-align:left; font-size:0.85rem;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="color:#ffcc00; font-weight:bold;">#${idx + 1} ${u.nombre} <span style="color:#00d2ff;">(${u.tag})</span></span>
            <span style="color:#8fa1d1; font-size:0.75rem;">🕒 ${u.ultima_vez}</span>
          </div>
          <div style="margin-top:4px; color:#fff;">
            🎖️ <b>${u.rango}</b> (${u.xp} XP) | 🥊 <b>${u.brawlers}</b> Brawlers | 🎁 ${u.drops} | 🪙 ${u.monedas}
          </div>
          <div style="color:#66759c; font-size:0.72rem; margin-top:2px;">ID: ${u.vid}</div>
        </div>
      `).join("");

    modal.innerHTML = `
      <div style="background:#0f1322; border:3px solid #ff3b3b; border-radius:16px; max-width:520px; width:100%; max-height:80vh; display:flex; flex-direction:column; padding:16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; gap:8px; flex-wrap:wrap;">
          <h3 style="margin:0; color:#ff3b3b; font-size:1rem;">👥 VISITANTES DE LA WEB (${lista.length})</h3>
          <div style="display:flex; gap:6px;">
            <button onclick="abrirVisorCuentasDev()" style="background:#00d2ff; color:#000; border:none; border-radius:8px; padding:6px 10px; cursor:pointer; font-weight:bold;">🔄 Actualizar</button>
            <button onclick="document.getElementById('modalVisorVisitantes').remove()" style="background:#333; color:#fff; border:none; border-radius:8px; padding:6px 12px; cursor:pointer; font-weight:bold;">✖ Cerrar</button>
          </div>
        </div>
        <div style="overflow-y:auto; flex:1; padding-right:4px;">${filas}</div>
      </div>
    `;
  } catch (e) {
    alert("⚠️ Error al cargar la lista de visitantes.");
  }
}

window.addEventListener("load", async () => {
  const params = new URLSearchParams(window.location.search);
  const clave = params.get("dev");

  if (clave) {
    claveDevActual = clave;
    try {
      const resp = await fetch(`/api/dev?pass=${encodeURIComponent(clave)}`);
      if (resp.ok) {
        window.history.replaceState({}, document.title, window.location.pathname);
        if (typeof abrirPanelDesarrollador === "function") {
          abrirPanelDesarrollador();
        } else {
          abrirVisorCuentasDev();
        }
      } else {
        alert("❌ Contraseña incorrecta o DEV_PASS no coincide en Render.");
      }
    } catch (e) {
      alert("⚠️ Error de conexión con el servidor.");
    }
  }

  if (typeof mostrarPerfil === "function") {
    const origPerfilTel = mostrarPerfil;
    mostrarPerfil = function(j) {
      if (j && j.tag) {
        ultimoPerfilBuscadoTelemetria = { tag: j.tag, nombre: j.name || "Jugador" };
        localStorage.setItem("carlutusPerfilGuardadoTel", JSON.stringify(ultimoPerfilBuscadoTelemetria));
        enviarProgresoAlServidor();
      }
      return origPerfilTel.apply(this, arguments);
    };
  }

  setTimeout(enviarProgresoAlServidor, 2500);
  setInterval(enviarProgresoAlServidor, 30000);
});
