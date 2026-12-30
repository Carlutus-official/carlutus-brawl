// --- CONTROL DE LÍMITE DIARIO ---
const LIMITE_DIARIO = 3;

function obtenerUsoDiario() {
  const hoy = new Date().toLocaleDateString("es-ES");
  const guardado = JSON.parse(localStorage.getItem("carlutusLimites") || "null");
  if (!guardado || guardado.fecha !== hoy) {
    const nuevo = { fecha: hoy, brawldle: 0, hol: 0 };
    localStorage.setItem("carlutusLimites", JSON.stringify(nuevo));
    return nuevo;
  }
  return guardado;
}

function sumarUsoDiario(juego) {
  const datos = obtenerUsoDiario();
  datos[juego] = (datos[juego] || 0) + 1;
  localStorage.setItem("carlutusLimites", JSON.stringify(datos));
  return datos[juego];
}

// --- CONTROL DE VOLUMEN Y SIGUIENTE CANCIÓN ---
function cambiarVolumenMusica(val) {
  const audio = document.getElementById("reproductorBrawl");
  if (audio) audio.volume = parseFloat(val);
}

function siguienteCancion() {
  const sel = document.getElementById("selectMusica");
  if (!sel) return;
  const totalOpciones = sel.options.length - 1;
  let siguienteIdx = sel.selectedIndex + 1;
  if (siguienteIdx >= totalOpciones) siguienteIdx = 0;
  sel.selectedIndex = siguienteIdx;
  if (typeof cambiarEstiloMusica === "function") cambiarEstiloMusica();
}

// --- MINIJUEGO 1: BRAWLDLE (ADIVINA EL BRAWLER) ---
let brawldleSecreto = null;
let brawldleIntentos = 0;
let brawldleRacha = Number(localStorage.getItem("brawldleRacha") || 0);

function obtenerListaCompletaBrawlers() {
  const todos = [];
  if (typeof brawlersDB === "undefined") return todos;
  Object.keys(brawlersDB).forEach(calidad => {
    (brawlersDB[calidad] || []).forEach(b => {
      todos.push({ nombre: b.n, calidad: calidad, tieneHiper: b.h && b.h !== "Sin Hipercarga" ? "Sí" : "No", gadgets: b.g.length });
    });
  });
  return todos;
}

function iniciarBrawldle(esManual = false) {
  const uso = obtenerUsoDiario();
  const restantes = Math.max(0, LIMITE_DIARIO - uso.brawldle);
  const input = document.getElementById("inputBrawldle");
  const msg = document.getElementById("brawldleMensaje");

  if (restantes <= 0 && !brawldleSecreto) {
    msg.innerHTML = `⏳ <b>Has agotado tus ${LIMITE_DIARIO} partidas de Brawldle por hoy.</b> ¡Vuelve mañana!`;
    if (input) input.disabled = true;
    return;
  }

  if (esManual && brawldleSecreto) {
    // Si pulsa "Nuevo" teniendo una partida a medias o terminada, comprobamos si le quedan partidas
    if (restantes <= 0) {
      msg.innerHTML = `⏳ <b>Has agotado tus ${LIMITE_DIARIO} partidas de hoy.</b> ¡Vuelve mañana!`;
      if (input) input.disabled = true;
      return;
    }
  }

  const lista = obtenerListaCompletaBrawlers();
  if (lista.length === 0) return;
  brawldleSecreto = lista[Math.floor(Math.random() * lista.length)];
  brawldleIntentos = 0;
  document.getElementById("brawldleFilas").innerHTML = "";
  msg.innerText = `Adivina el Brawler secreto (Partidas hoy: ${uso.brawldle}/${LIMITE_DIARIO})`;
  input.value = "";
  input.disabled = false;
  document.getElementById("rachaBrawldle").innerText = brawldleRacha;

  const datalist = document.getElementById("listaBrawlersSugerencias");
  if (datalist && datalist.options.length === 0) {
    datalist.innerHTML = lista.map(b => `<option value="${b.nombre}">`).join("");
  }
}

function probarIntentoBrawldle() {
  const uso = obtenerUsoDiario();
  if (uso.brawldle >= LIMITE_DIARIO && brawldleIntentos === 0) {
    document.getElementById("brawldleMensaje").innerHTML = `⏳ <b>Límite diario alcanzado (${LIMITE_DIARIO}/${LIMITE_DIARIO}).</b> Vuelve mañana.`;
    return;
  }

  if (!brawldleSecreto) iniciarBrawldle();
  const input = document.getElementById("inputBrawldle");
  const escrito = input.value.trim();
  if (!escrito) return;

  const lista = obtenerListaCompletaBrawlers();
  const candidato = lista.find(b => b.nombre.toLowerCase() === escrito.toLowerCase());
  if (!candidato) {
    document.getElementById("brawldleMensaje").innerText = "⚠️ Ese Brawler no está en la lista. Elige uno de las sugerencias.";
    return;
  }

  // Contar partida diaria en el primer intento válido
  if (brawldleIntentos === 0) {
    sumarUsoDiario("brawldle");
  }

  brawldleIntentos++;
  input.value = "";

  const esNombre = candidato.nombre === brawldleSecreto.nombre;
  const esCalidad = candidato.calidad === brawldleSecreto.calidad;
  const esHiper = candidato.tieneHiper === brawldleSecreto.tieneHiper;
  const esLetra = candidato.nombre[0] === brawldleSecreto.nombre[0];
  const pistaLargo = candidato.nombre.length === brawldleSecreto.nombre.length ? "Igual" : (candidato.nombre.length < brawldleSecreto.nombre.length ? "Más largo ⬆️" : "Más corto ⬇️");

  const fila = `
    <div class="brawldle-fila">
      <div class="celda-dle ${esNombre ? 'dle-ok' : 'dle-no'}">${candidato.nombre}</div>
      <div class="celda-dle ${esCalidad ? 'dle-ok' : 'dle-no'}">${candidato.calidad}</div>
      <div class="celda-dle ${esHiper ? 'dle-ok' : 'dle-no'}">Hiper: ${candidato.tieneHiper}</div>
      <div class="celda-dle ${esLetra ? 'dle-ok' : 'dle-no'}">Inicial: ${candidato.nombre[0]}</div>
      <div class="celda-dle ${candidato.nombre.length === brawldleSecreto.nombre.length ? 'dle-ok' : 'dle-warn'}">${pistaLargo}</div>
    </div>
  `;
  document.getElementById("brawldleFilas").insertAdjacentHTML("afterbegin", fila);

  const jugadasAhora = obtenerUsoDiario().brawldle;

  if (esNombre) {
    brawldleRacha++;
    localStorage.setItem("brawldleRacha", brawldleRacha);
    if (typeof avanzarMision === "function" && brawldleIntentos <= 3) avanzarMision("ciclo", "c_brawldle", 1);
    if (typeof darRecompensaJuego === "function") {
      const bonusMonedas = brawldleIntentos <= 3 ? 50 : 0;
      darRecompensaJuego(1, bonusMonedas, "¡Brawldle acertado!");
    }
    document.getElementById("rachaBrawldle").innerText = brawldleRacha;
    document.getElementById("brawldleMensaje").innerHTML = `🎉 <b>¡ACERTASTE!</b> Era <b>${brawldleSecreto.nombre}</b> en ${brawldleIntentos} intentos. (Partidas hoy: ${jugadasAhora}/${LIMITE_DIARIO})`;
    input.disabled = true;
    brawldleSecreto = null;
    if (typeof tocarSonido === "function") tocarSonido("ganar");
  } else {
    document.getElementById("brawldleMensaje").innerText = `Sigue probando... (Intentos: ${brawldleIntentos} | Partidas hoy: ${jugadasAhora}/${LIMITE_DIARIO})`;
    if (typeof tocarSonido === "function") tocarSonido("tic");
  }
}

// --- MINIJUEGO 2: HIGHER OR LOWER (¿QUIÉN TIENE MÁS COPAS?) ---
let holBrawlers = [];
let holActual = null;
let holRetador = null;
let holPuntos = 0;
let holRecord = Number(localStorage.getItem("holRecord") || 0);

async function cargarCuentaHigherLower() {
  const uso = obtenerUsoDiario();
  const estado = document.getElementById("holEstado");

  if (uso.hol >= LIMITE_DIARIO) {
    estado.innerHTML = `⏳ <b>Has agotado tus ${LIMITE_DIARIO} partidas de hoy en este modo.</b> ¡Vuelve mañana!`;
    document.getElementById("holArena").style.display = "none";
    return;
  }

  const tagInput = document.getElementById("tagHigherLower").value.trim().toUpperCase().replace("#", "");
  if (!tagInput) { estado.innerText = "⚠️ Escribe un #Tag primero."; return; }

  estado.innerText = "⏳ Cargando Brawlers de la cuenta...";
  try {
    const resp = await fetch(`/api/jugador/${encodeURIComponent(tagInput)}`);
    if (!resp.ok) { estado.innerText = "❌ No se pudo cargar ese #Tag."; return; }
    const datos = await resp.json();
    if (!datos.brawlers || datos.brawlers.length < 2) {
      estado.innerText = "⚠️ Esa cuenta necesita tener al menos 2 Brawlers.";
      return;
    }

    const jugadasAhora = sumarUsoDiario("hol");
    holBrawlers = datos.brawlers;
    holPuntos = 0;
    document.getElementById("holPuntos").innerText = "0";
    document.getElementById("holRecord").innerText = holRecord;
    estado.innerText = `Jugando con ${datos.name} (Partida ${jugadasAhora}/${LIMITE_DIARIO} de hoy)`;
    document.getElementById("holArena").style.display = "flex";
    siguienteRondaHoL(true);
  } catch (e) {
    estado.innerText = "🔌 Error de conexión.";
  }
}

function siguienteRondaHoL(primera = false) {
  if (primera) {
    holActual = holBrawlers[Math.floor(Math.random() * holBrawlers.length)];
  } else {
    holActual = holRetador;
  }
  do {
    holRetador = holBrawlers[Math.floor(Math.random() * holBrawlers.length)];
  } while (holRetador.name === holActual.name && holBrawlers.length > 1);

  document.getElementById("holNom1").innerText = holActual.name;
  document.getElementById("holCopas1").innerText = `🏆 ${holActual.trophies} copas`;
  document.getElementById("holNom2").innerText = holRetador.name;
  document.getElementById("holCopas2").innerText = "❓ ¿Más o menos?";
  document.getElementById("holBotones").style.display = "flex";
}

function responderHoL(eleccion) {
  const c1 = holActual.trophies;
  const c2 = holRetador.trophies;
  const acierto = (eleccion === "mas" && c2 >= c1) || (eleccion === "menos" && c2 <= c1);

  document.getElementById("holCopas2").innerText = `🏆 ${c2} copas`;
  document.getElementById("holBotones").style.display = "none";

  if (acierto) {
    holPuntos++;
    if (typeof avanzarMision === "function") avanzarMision("ciclo", "c_racha7", 1);
    if (typeof darRecompensaJuego === "function") {
      const dropBonus = (holPuntos % 3 === 0) ? 1 : 0;
      darRecompensaJuego(dropBonus, 30, dropBonus ? "¡Racha de 3 en Copas!" : "");
    }
    if (holPuntos > holRecord) {
      holRecord = holPuntos;
      localStorage.setItem("holRecord", holRecord);
    }
    document.getElementById("holPuntos").innerText = holPuntos;
    document.getElementById("holRecord").innerText = holRecord;
    if (typeof tocarSonido === "function") tocarSonido("ganar");
    setTimeout(() => siguienteRondaHoL(false), 1200);
  } else {
    const uso = obtenerUsoDiario();
    document.getElementById("holEstado").innerHTML = `💥 <b>¡FALLASTE!</b> ${holRetador.name} tenía <b>${c2} 🏆</b>. Racha: <b>${holPuntos}</b> (Partidas hoy: ${uso.hol}/${LIMITE_DIARIO})`;
    if (typeof tocarSonido === "function") tocarSonido("dado");
  }
}
