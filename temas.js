// --- SELECTOR DE TEMAS VISUALES DE @CARLUTUS ---
const TEMAS_CARLUTUS = {
  azul: {
    fondo: "radial-gradient(circle at top, #182854 0%, #0a0f1d 100%)",
    caja: "#161d33",
    borde: "#00d2ff",
    acento: "#ffcc00"
  },
  starr: {
    fondo: "radial-gradient(circle at top, #3b1366 0%, #10061f 100%)",
    caja: "#1f0e38",
    borde: "#d850ff",
    acento: "#68fd58"
  },
  dorado: {
    fondo: "radial-gradient(circle at top, #4a3508 0%, #140e03 100%)",
    caja: "#241907",
    borde: "#ffcc00",
    acento: "#fff11e"
  },
  oscuro: {
    fondo: "#050507",
    caja: "#111217",
    borde: "#3b425c",
    acento: "#00d2ff"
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
    .buscador-caja, .perfil-card, .comp-card, .tarjeta-minijuego, .tienda-starr-box {
      background-color: ${t.caja} !important;
      border-color: ${t.borde} !important;
    }
    .buscador-caja h2, .tarjeta-minijuego h2 {
      color: ${t.acento} !important;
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
