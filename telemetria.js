// --- REGISTRO DE VISITANTES CON APODO + #TAG Y VISOR EXCLUSIVO DEV (@CARLUTUS) ---
let claveDevActual = "";
let ultimoPerfilBuscadoTelemetria = JSON.parse(localStorage.getItem("carlutusPerfilGuardadoTel") || "null") || {
  tag: "Sin #Tag",
  nombre: ""
};

function obtenerApodoVisitante() {
  return localStorage.getItem("carlutusApodoUsuario") || "";
}

function pedirApodoPrimeraVez() {
  if (obtenerApodoVisitante() && ultimoPerfilBuscadoTelemetria.tag !== "Sin #Tag") return;

  const overlay = document.createElement("div");
  overlay.id = "modalPedirApodo";
  overlay.style.cssText = "position:fixed; inset:0; background:rgba(0,0,0,0.9); z-index:10005; display:flex; align-items:center; justify-content:center; padding:15px;";
  overlay.innerHTML = `
    <div style="background:#161d33; border:3px solid #ffcc00; border-radius:18px; max-width:390px; width:100%; padding:22px; text-align:center; box-shadow:0 10px 30px rgba(0,0,0,0.9);">
      <div style="font-size:2.4rem; margin-bottom:6px;">🎮</div>
      <h2 style="margin:0 0 8px 0; color:#ffcc00; font-size:1.3rem;">¡BIENVENIDO A CARLUTUS BRAWL!</h2>
      <p style="color:#ccc; font-size:0.88rem; margin:0 0 14px 0;">Introduce tu apodo y tu #Tag de Brawl Stars para registrar tu perfil:</p>
      
      <input id="inputApodoNuevo" type="text" maxlength="20" placeholder="Tu apodo (Ej: CarlutusPro)" value="${obtenerApodoVisitante()}"
             style="width:100%; box-sizing:border-box; padding:10px 12px; border-radius:10px; border:2px solid #00d2ff; background:#0f1322; color:#fff; font-size:0.95rem; font-family:inherit; text-align:center; margin-bottom:10px;">
      
      <input id="inputTagInicialNuevo" type="text" maxlength="15" placeholder="Tu #Tag (Ej: #2PP98L0)"
             onkeydown="if(event.key==='Enter') guardarApodoElegido()"
             style="width:100%; box-sizing:border-box; padding:10px 12px; border-radius:10px; border:2px solid #ffcc00; background:#0f1322; color:#ffcc00; font-weight:bold; font-size:0.95rem; font-family:inherit; text-align:center; text-transform:uppercase; margin-bottom:14px;">
      
      <button onclick="guardarApodoElegido()" style="width:100%; background:#68fd58; color:#000; border:2.5px solid #000; border-radius:12px; padding:11px; font-family:inherit; font-weight:bold; font-size:1rem; cursor:pointer; box-shadow:0 4px 0 #000;">✅ GUARDAR Y ENTRAR</button>
    </div>
  `;
  document.body.appendChild(overlay);
  setTimeout(() => {
    const inp = document.getElementById("inputApodoNuevo");
    if (inp) inp.focus();
  }, 100);
}

function guardarApodoElegido() {
  const inpApodo = document.getElementById("inputApodoNuevo");
  const inpTag = document.getElementById("inputTagInicialNuevo");

  let apodo = inpApodo ? inpApodo.value.trim() : "";
  let tagRaw = inpTag ? inpTag.value.trim().toUpperCase().replace(/\s+/g, "") : "";

  if (!apodo) {
    alert("⚠️ Por favor, escribe tu apodo o nombre.");
    if (inpApodo) inpApodo.focus();
    return;
  }

  if (!tagRaw || tagRaw.replace("#", "").length < 3) {
    alert("⚠️ Por favor, introduce tu #Tag válido de Brawl Stars (Ej: #2PP98L0).");
    if (inpTag) inpTag.focus();
    return;
  }

  const tagFormateado = tagRaw.startsWith("#") ? tagRaw : "#" + tagRaw;

  localStorage.setItem("carlutusApodoUsuario", apodo);
  ultimoPerfilBuscadoTelemetria = { tag: tagFormateado, nombre: apodo };
  localStorage.setItem("carlutusPerfilGuardadoTel", JSON.stringify(ultimoPerfilBuscadoTelemetria));

  // Rellenar también el buscador de #Tag principal si existe
  const buscadorInp = document.getElementById("inputTagJugador") || document.getElementById("tagInput");
  if (buscadorInp) {
    buscadorInp.value = tagFormateado;
  }

  const modal = document.getElementById("modalPedirApodo");
  if (modal) modal.remove();
  if (typeof tocarSonido === "function") tocarSonido("ganar");
  enviarProgresoAlServidor();
}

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
  const apodoGuardado = obtenerApodoVisitante();
  const nombreFinal = apodoGuardado || ultimoPerfilBuscadoTelemetria.nombre || "Visitante";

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
      nombre: nombreFinal,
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

function abrirModalContrasenaDev(claveUrl) {
  const overlay = document.createElement("div");
  overlay.id = "modalPinDev";
  overlay.style.cssText = "position:fixed; inset:0; background:rgba(0,0,0,0.92); z-index:10010; display:flex; align-items:center; justify-content:center; padding:15px;";
  overlay.innerHTML = `
    <div style="background:#0f1322; border:3px solid #ff3b3b; border-radius:18px; max-width:360px; width:100%; padding:22px; text-align:center; box-shadow:0 10px 30px rgba(0,0,0,0.95);">
      <div style="font-size:2.3rem; margin-bottom:6px;">🔐</div>
      <h2 style="margin:0 0 8px 0; color:#ff3b3b; font-size:1.25rem;">ACCESO DESARROLLADOR</h2>
      <p style="color:#ccc; font-size:0.88rem; margin:0 0 14px 0;">Introduce tu contraseña secreta para abrir el panel:</p>
      <input id="inputPinDevSecreto" type="password" placeholder="••••••••"
             onkeydown="if(event.key==='Enter') verificarPinDev('${claveUrl.replace(/'/g, "\\'")}')"
             style="width:100%; box-sizing:border-box; padding:11px; border-radius:10px; border:2px solid #ff3b3b; background:#161d33; color:#fff; font-size:1.1rem; text-align:center; margin-bottom:14px;">
      <div style="display:flex; gap:8px;">
        <button onclick="document.getElementById('modalPinDev').remove()" style="flex:1; background:#333; color:#fff; border:none; border-radius:10px; padding:10px; font-family:inherit; font-weight:bold; cursor:pointer;">Cancelar</button>
        <button onclick="verificarPinDev('${claveUrl.replace(/'/g, "\\'")}')" style="flex:2; background:#ff3b3b; color:#fff; border:2px solid #000; border-radius:10px; padding:10px; font-family:inherit; font-weight:bold; cursor:pointer; box-shadow:0 3px 0 #000;">🔓 ENTRAR</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  setTimeout(() => {
    const inp = document.getElementById("inputPinDevSecreto");
    if (inp) inp.focus();
  }, 100);
}

async function verificarPinDev(claveUrl) {
  const inp = document.getElementById("inputPinDevSecreto");
  const pin = inp ? inp.value.trim() : "";
  if (!pin) return;

  try {
    const resp = await fetch(`/api/dev?pass=${encodeURIComponent(claveUrl)}&pin=${encodeURIComponent(pin)}`);
    if (resp.ok) {
      claveDevActual = claveUrl;
      const modal = document.getElementById("modalPinDev");
      if (modal) modal.remove();
      if (typeof tocarSonido === "function") tocarSonido("ganar");
      if (typeof abrirPanelDesarrollador === "function") {
        abrirPanelDesarrollador();
      } else {
        abrirVisorCuentasDev();
      }
    } else {
      alert("❌ Contraseña incorrecta.");
      if (inp) {
        inp.value = "";
        inp.focus();
      }
    }
  } catch (e) {
    alert("⚠️ Error de conexión con el servidor.");
  }
}

window.addEventListener("load", () => {
  const params = new URLSearchParams(window.location.search);
  const clave = params.get("dev");

  if (clave) {
    window.history.replaceState({}, document.title, window.location.pathname);
    abrirModalContrasenaDev(clave);
  } else {
    pedirApodoPrimeraVez();
  }

  if (typeof mostrarPerfil === "function") {
    const origPerfilTel = mostrarPerfil;
    mostrarPerfil = function(j) {
      if (j && j.tag) {
        const apodoAct = obtenerApodoVisitante();
        ultimoPerfilBuscadoTelemetria = { tag: j.tag, nombre: apodoAct || j.name || "Jugador" };
        localStorage.setItem("carlutusPerfilGuardadoTel", JSON.stringify(ultimoPerfilBuscadoTelemetria));
        enviarProgresoAlServidor();
      }
      return origPerfilTel.apply(this, arguments);
    };
  }

  setTimeout(enviarProgresoAlServidor, 2500);
  setInterval(enviarProgresoAlServidor, 30000);
});
