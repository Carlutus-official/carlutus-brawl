const TEMAS_CARLUTUS = {
  azul: {
    fondo: "radial-gradient(circle at top, #182854 0%, #0a0f1d 100%)",
    caja: "#161d33",
    borde: "#00d2ff",
    titulo: "#00d2ff",
    sombra: "rgba(0, 210, 255, 0.25)"
  },
  starr: {
    fondo: "radial-gradient(circle at top, #4a1278 0%, #120424 100%)",
    caja: "#220b3d",
    borde: "#ff2a85",
    titulo: "#ff5ec4",
    sombra: "rgba(255, 42, 133, 0.35)"
  },
  dorado: {
    fondo: "radial-gradient(circle at top, #3d2b05 0%, #0f0b03 100%)",
    caja: "#1f1707",
    borde: "#ffcc00",
    titulo: "#ffcc00",
    sombra: "rgba(255, 204, 0, 0.35)"
  },
  oscuro: {
    fondo: "#050507",
    caja: "#111217",
    borde: "#68fd58",
    titulo: "#68fd58",
    sombra: "rgba(104, 253, 88, 0.25)"
  }
};

function aplicarTemaWeb(clave) {
  const t = TEMAS_CARLUTUS[clave] || TEMAS_CARLUTUS.azul;
  localStorage.setItem("carlutusTemaWeb", clave);

  document.body.style.background = t.fondo;
  document.body.style.backgroundAttachment = "fixed";

  let estiloDinamico = document.getElementById("estiloTemaDinamico");
  if (!estiloDinamico) {
    estiloDinamico = document.createElement("style");
    estiloDinamico.id = "estiloTemaDinamico";
    document.head.appendChild(estiloDinamico);
  }

  estiloDinamico.innerHTML = `
    .panel, .tarjeta, .buscador-caja, .perfil-card, .comp-card, .tarjeta-minijuego, .tienda-starr-box, .dado-caja {
      background-color: ${t.caja} !important;
      border-color: ${t.borde} !important;
      box-shadow: 0 8px 25px ${t.sombra} !important;
    }
    .panel h2, .buscador-caja h2, .tarjeta-minijuego h2, .dado-caja h2 {
      color: ${t.titulo} !important;
    }
    .tab-btn.active {
      background: ${t.borde} !important;
      color: #000 !important;
      box-shadow: 0 0 15px ${t.sombra} !important;
    }
  `;

  const sel = document.getElementById("selectTemaWeb");
  if (sel) sel.value = clave;
}

function cambiarTemaWeb() {
  const sel = document.getElementById("selectTemaWeb");
  if (!sel) return;
  aplicarTemaWeb(sel.value);
  if (typeof tocarSonido === "function") tocarSonido("tic");
}

window.addEventListener("load", () => {
  const guardado = localStorage.getItem("carlutusTemaWeb") || "azul";
  aplicarTemaWeb(guardado);
});
