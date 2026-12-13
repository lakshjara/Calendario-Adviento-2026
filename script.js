// Año y primer día del calendario.
const calendarYear = 2026;
const firstDayOfDecember = 13;
// agrega ?preview=1 al final de la dirección para probar las 12 sorpresas
const isPreviewMode = new URLSearchParams(location.search).get("preview") === "1";

// Mensajes de las 12 sorpresas.
const surprises = [
  { title: "Una carta para mami", letter: true },
  { title: "Nuestro álbum de recuerdos", album: true },
  { title: "Mommy & Me Date", voucher: "cinemaTicket" },
  { title: "Trivia", quiz: true },
  { title: "Cosas que amo de ti", hearts: true },
  { title: "Bola de nieve", globe: true },
  { title: "Mami & Laksh Photoshoot", voucher: "photoInvitation" },
  { title: "Nuestro Eurotrip", journey: true },
  { title: "Un vale especial", text: "Vale por un plan juntas. Tú eliges el lugar y yo pongo la compañía." },
  { title: "Un día para ti", text: "Hoy acuérdate de consentirte un poquito. Te mereces recibir todo el amor que das." },
  { title: "Ya casi es Navidad", text: "Uno de mis regalos más grandes es tenerte en mi vida. Gracias por ser mi mamá." },
  { title: "Feliz Navidad, mamá", text: "Te amo muchísimo. Gracias por ser mi hogar, por cuidarme, por escucharme y por siempre estar conmigo. Ojalá podamos seguir compartiendo muchas Navidades juntas." }
];
// para agregar fotos: photo: "fotos/recuerdo.jpg" dentro de una sorpresa

const xlinkNamespace = "http://www.w3.org/1999/xlink";
const controls = [...document.querySelectorAll("#calendar .opening")];
const modal = document.getElementById("gift");

// Un solo reproductor conserva la posición al abrir y cerrar sorpresas.
const playlist = ["music/01.mp3", "music/02.mp3", "music/03.mp3"];
let trackIndex = 0;
const music = new Audio();
music.preload = "none";
music.src = playlist[trackIndex];
music.volume = 0.3;
const musicToggle = document.getElementById("musicToggle");

function updateMusicButton() {
  musicToggle.setAttribute("aria-checked", String(!music.paused));
  document.getElementById("musicStatus").textContent = music.paused ? "Música desactivada" : "Música activada";
}

function playMusic() {
  music.play().catch(updateMusicButton);
}

music.addEventListener("play", updateMusicButton);
music.addEventListener("pause", updateMusicButton);
music.addEventListener("ended", () => {
  trackIndex = (trackIndex + 1) % playlist.length;
  music.src = playlist[trackIndex];
  playMusic();
});
musicToggle.addEventListener("click", () => {
  if (music.paused) playMusic();
  else music.pause();
});

// Para incluir un video, agrega video: "videos/recuerdo.mp4" a la sorpresa.
const giftVideo = document.getElementById("modalVideo");
let resumeAfterVideo = false;
giftVideo.addEventListener("play", () => {
  if (!music.paused) {
    resumeAfterVideo = true;
    music.pause();
  }
});

function restoreMusic() {
  if (!resumeAfterVideo) return;
  resumeAfterVideo = false;
  playMusic();
}

giftVideo.addEventListener("pause", restoreMusic);
giftVideo.addEventListener("ended", restoreMusic);
giftVideo.addEventListener("error", restoreMusic);

// Guarda y recupera las sorpresas abiertas.
const storageKey = "adviento-" + calendarYear + (isPreviewMode ? "-prueba" : "");
let openedSurpriseIndexes = [];
try { openedSurpriseIndexes = JSON.parse(localStorage.getItem(storageKey) || "[]"); if (!Array.isArray(openedSurpriseIndexes)) openedSurpriseIndexes = []; } catch {}
openedSurpriseIndexes = [...new Set(openedSurpriseIndexes.filter(surpriseIndex => Number.isInteger(surpriseIndex) && surpriseIndex >= 0 && surpriseIndex < surprises.length))];
function available(index) { return isPreviewMode || new Date() >= new Date(calendarYear, 11, firstDayOfDecember + index); }

controls.forEach((control, index) => {
  control.addEventListener("click", () => selectOpening(control, index));
  control.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (!event.repeat) selectOpening(control, index);
  });
});

function updateCalendar() {
  controls.forEach((control, index) => {
    const unlocked = available(index);
    const wasOpened = unlocked && openedSurpriseIndexes.includes(index);
    control.classList.toggle("locked", !unlocked);
    control.classList.toggle("opened", wasOpened);
    const status = unlocked ? (wasOpened ? "abierto" : "disponible") : "bloqueado";
    control.setAttribute("aria-label", `Día ${index + 1}, ${firstDayOfDecember + index} de diciembre, ${status}`);
  });
  const openedCount = openedSurpriseIndexes.filter(available).length;
  document.getElementById("progressText").textContent = openedCount + " de 12 abiertas";
  document.getElementById("progressFill").style.width = (openedCount / surprises.length * 100) + "%";
}

let isOpening = false;
let selectedOpeningIndex;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

async function selectOpening(control, index) {
  if (isOpening || modal.open) return;
  selectedOpeningIndex = index;
  if (available(index) && !reducedMotion.matches) {
    isOpening = true;
    control.classList.add("opening-now");
    const leaf = control.querySelector(".opening-leaf");
    await new Promise(resolve => {
      // Ignora las animaciones ambientales de los elementos dentro de la hoja.
      function finish(event) {
        if (event && event.target !== leaf) return;
        clearTimeout(timeout);
        leaf.removeEventListener("animationend", finish);
        leaf.removeEventListener("animationcancel", finish);
        resolve();
      }
      const timeout = setTimeout(finish, 650);
      leaf.addEventListener("animationend", finish);
      leaf.addEventListener("animationcancel", finish);
    });
    isOpening = false;
  }
  openDoor(index);
}

// Reutiliza la ilustración y la animación sin mover el sobre de la portada.
const letterEnvelope = document.getElementById("letterEnvelope");
const letter = document.getElementById("letter");
const drawing = document.querySelector("#openGift svg").cloneNode(true);
// El degradado debe permanecer visible aunque se oculte la portada.
drawing.querySelector("linearGradient").id = "letter-paper";
drawing.querySelectorAll('[fill="url(#envelope-paper)"]').forEach(path => {
  path.setAttribute("fill", "url(#letter-paper)");
});
drawing.querySelector("#winter-sprig").remove();
drawing.querySelector("#paper-star").remove();
const dedication = document.createElementNS("http://www.w3.org/2000/svg", "text");
dedication.setAttribute("x", "170");
dedication.setAttribute("y", "209");
dedication.textContent = "Para mi mami";
drawing.querySelector(".envelope").append(dedication);
letterEnvelope.prepend(drawing);

let letterTimeout;
function revealLetter() {
  clearTimeout(letterTimeout);
  letterEnvelope.hidden = true;
  letter.hidden = false;
  modal.scrollTop = 0;
  modal.focus({ preventScroll: true });
}

letterEnvelope.addEventListener("click", () => {
  if (letterEnvelope.classList.contains("gift-opening")) return;
  if (reducedMotion.matches) return revealLetter();
  letterEnvelope.classList.add("gift-opening");
  letterTimeout = setTimeout(revealLetter, 1900);
});
letterEnvelope.addEventListener("animationend", event => {
  if (event.target === letterEnvelope && event.animationName === "screen-leave") revealLetter();
});

// Álbum del 14 de diciembre.
const album = document.getElementById("album");
const albumCover = document.getElementById("albumCover");
const albumPage = album.querySelector(".album-page");
const albumNav = album.querySelector(".album-nav");
const [previousPage, nextPage] = albumNav.querySelectorAll("button");
const albumPhoto = document.getElementById("albumPhoto");
const photos = Array.from({ length: 10 }, (_, i) => String(i + 1).padStart(2, "0") + ".jpeg");
let pageIndex = 0;

function showPage(index) {
  if (index < 0 || index >= photos.length) return;
  const backwards = index < pageIndex;
  pageIndex = index;
  albumPhoto.src = "assets/day-14/" + photos[index];
  albumPhoto.alt = "Fotografía " + (index + 1);
  document.getElementById("albumCount").textContent = (index + 1) + " de " + photos.length;
  previousPage.disabled = index === 0;
  nextPage.disabled = index === photos.length - 1;
  document.getElementById("albumEnding").hidden = !nextPage.disabled;
  if (!albumNav.hidden && !reducedMotion.matches) {
    albumPage.animate([
      { transform: "rotateY(" + (backwards ? -55 : 55) + "deg)", opacity: .5 },
      { transform: "rotateY(0)", opacity: 1 }
    ], { duration: 380, easing: "ease-out" });
  }
}

albumCover.addEventListener("click", () => {
  document.getElementById("modalTitle").hidden = false;
  album.classList.add("album-open");
  albumCover.disabled = true;
  albumPage.removeAttribute("aria-hidden");
  albumNav.hidden = false;
  nextPage.focus({ preventScroll: true });
});
previousPage.onclick = () => showPage(pageIndex - 1);
nextPage.onclick = () => showPage(pageIndex + 1);

let swipeStart;
albumPage.addEventListener("pointerdown", event => {
  if (!event.isPrimary) return;
  swipeStart = { x: event.clientX, y: event.clientY };
  albumPage.setPointerCapture(event.pointerId);
});
albumPage.addEventListener("pointercancel", () => { swipeStart = null; });
albumPage.addEventListener("pointerup", event => {
  if (!swipeStart || !event.isPrimary) return;
  const dx = event.clientX - swipeStart.x;
  const dy = event.clientY - swipeStart.y;
  swipeStart = null;
  if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
    showPage(pageIndex + (dx < 0 ? 1 : -1));
  }
});

// Vales del 15 y 19 de diciembre. Prepara el archivo antes del toque que abre Compartir.
const voucher = document.getElementById("voucher");
const saveVoucher = document.getElementById("saveVoucher");
const voucherNotice = document.getElementById("voucherNotice");
const voucherFiles = new Map();
let activeTicket;

async function prepareVoucher(ticket) {
  voucherNotice.hidden = true;
  saveVoucher.disabled = !voucherFiles.has(ticket);
  if (!saveVoucher.disabled) return;
  try {
    const drawing = ticket.cloneNode(true);
    // Dibuja el texto aparte para usar la fuente local también desde file://.
    drawing.querySelectorAll("text").forEach(node => node.remove());
    const canvas = document.createElement("canvas");
    const scale = 4;
    canvas.width = ticket.viewBox.baseVal.width * scale;
    canvas.height = ticket.viewBox.baseVal.height * scale;
    drawing.setAttribute("width", canvas.width);
    drawing.setAttribute("height", canvas.height);
    const image = new Image();
    image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(drawing));
    await Promise.all([image.decode(), document.fonts.load('700 41px "Dancing Script"')]);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0);
    ctx.scale(scale, scale);
    ctx.textAlign = "center";
    for (const line of ticket.querySelectorAll("text")) {
      const style = getComputedStyle(line);
      ctx.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
      ctx.fillStyle = style.fill;
      ctx.fillText(line.textContent, Number(line.getAttribute("x")), Number(line.getAttribute("y")));
    }
    const png = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    if (!png) throw new Error("PNG");
    const filename = ticket.id === "photoInvitation" ? "Mami-and-Laksh-Photoshoot.png" : "Mommy-and-Me-Date.png";
    voucherFiles.set(ticket, new File([png], filename, { type: "image/png" }));
  } catch {
    if (ticket !== activeTicket) return;
    voucherNotice.textContent = "No se pudo preparar la imagen. Toca Guardar mi vale para reintentar.";
    voucherNotice.hidden = false;
  } finally {
    if (ticket === activeTicket) saveVoucher.disabled = false;
  }
}

saveVoucher.onclick = async () => {
  if (!voucherFiles.has(activeTicket)) await prepareVoucher(activeTicket);
  const voucherFile = voucherFiles.get(activeTicket);
  if (!voucherFile) return;
  const files = [voucherFile];
  try {
    if (navigator.canShare?.({ files })) {
      await navigator.share({ files });
      return;
    }
  } catch (error) {
    if (error.name === "AbortError") return;
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(voucherFile);
  link.download = voucherFile.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
};

// Juego del 16 de diciembre. La puntuación solo dura una partida.
const questions = [
  { prompt: "¿Con qué duermo en la noche?", options: ["Manti", "Elefanti", "Calentador"], correct: 1 },
  { prompt: "¿Qué es lo que más me pides cuando tienes antojo?", options: ["Pastel de zanahoria", "Cheesecake", "Papitas"], correct: 0 },
  { prompt: "¿Qué es lo primero que digo cuando tengo chisme?", options: ["¿Qué crees?", "Adivina qué", "Tengo chisme"], correct: 1 },
  { prompt: "¿A qué edad aprendí a abrir botellas?", options: ["5 años", "1 año", "11 años"], correct: 1 },
  { prompt: "¿Qué le copiaste a la abuelita?", options: ["Tener gusguera en la casa", "Bañarse un día sí y un día no", "Platicar con los vecinos"], correct: 1 },
  { prompt: "¿Cuál fue nuestro primer país europeo?", options: ["Francia", "España", "Italia"], correct: 2 },
  { prompt: "¿Qué ha sido lo más extremo que hemos hecho juntas?", options: ["Aventarnos de paracaídas", "Ir a la Pere", "Perdernos en la carretera"], correct: 1 },
  { prompt: "Si pudiera elegir a mi mami otra vez, ¿a quién elegiría?", options: ["A ti.", "A ti, en todas mis vidas.", "Todas las anteriores."], acceptAll: true }
];
const quiz = document.getElementById("quiz");
const quizStart = document.getElementById("quizStart");
const quizRound = document.getElementById("quizRound");
const quizPrompt = document.getElementById("quizPrompt");
const quizAnswers = document.getElementById("quizAnswers");
const quizFeedback = document.getElementById("quizFeedback");
const quizNext = document.getElementById("quizNext");
const quizResult = document.getElementById("quizResult");
let questionIndex, score;

function showQuestion() {
  const question = questions[questionIndex];
  quizNext.hidden = true;
  quizFeedback.hidden = true;
  quizFeedback.replaceChildren();
  document.getElementById("quizCount").textContent = "Pregunta " + (questionIndex + 1) + " de " + questions.length;
  document.getElementById("quizBar").style.width = (questionIndex + 1) / questions.length * 100 + "%";
  quizPrompt.textContent = question.prompt;
  quizAnswers.replaceChildren();
  question.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = option;
    button.onclick = () => answerQuestion(index);
    quizAnswers.append(button);
  });
  modal.scrollTop = 0;
  quizPrompt.focus({ preventScroll: true });
}

function answerQuestion(index) {
  if (!quizNext.hidden) return;
  const question = questions[questionIndex];
  const correct = question.acceptAll || index === question.correct;
  for (const button of quizAnswers.children) button.disabled = true;
  quizAnswers.children[index].className = correct ? "right" : "wrong";
  const message = document.createElement("strong");
  message.textContent = correct ? "¡Correcto!" : "¡Casi, mami!";
  quizFeedback.append(message);
  if (correct) {
    score++;
  } else {
    quizAnswers.children[question.correct].className = "right";
    quizFeedback.append("Respuesta correcta: " + question.options[question.correct]);
  }
  if (question.acceptAll) {
    quizFeedback.append("No importa cuántas vidas existan, en todas volvería a elegirte a ti, mami.");
  }
  quizFeedback.classList.toggle("celebrate", correct);
  quizFeedback.hidden = false;
  quizNext.textContent = questionIndex === questions.length - 1 ? "Ver resultado" : "Siguiente pregunta";
  quizNext.hidden = false;
  quizNext.focus({ preventScroll: true });
  if (quizNext.getBoundingClientRect().bottom > modal.getBoundingClientRect().bottom) {
    modal.scrollTop = modal.scrollHeight;
  }
}

quizStart.onclick = () => {
  score = 0;
  questionIndex = 0;
  quizStart.hidden = true;
  quizResult.hidden = true;
  quizRound.hidden = false;
  showQuestion();
};

quizNext.onclick = () => {
  if (quizNext.hidden || quizRound.hidden) return;
  questionIndex++;
  if (questionIndex < questions.length) return showQuestion();
  quizRound.hidden = true;
  quizResult.hidden = false;
  document.getElementById("quizScore").textContent = score + " de " + questions.length + " aciertos";
  quizStart.textContent = "Volver a jugar";
  quizStart.hidden = false;
  modal.scrollTop = 0;
  quizResult.focus({ preventScroll: true });
};

// Corazones del 17 de diciembre.
const reasons = document.getElementById("reasons");
const heartGrid = document.getElementById("heartGrid");
const heartEnding = document.getElementById("heartEnding");
const heartMessages = [
  "La manera en la que te preocupas por mí y haces todo lo posible porque esté bien.",
  "Que puedo contarte todo y platicar bien a gusto.",
  "Eres una mujer muy alegre y me haces reír.",
  "La manera en la que me consientes.",
  "Tu enorme enorme mega grandísimo corazón.",
  "Que siempre buscas lo mejor para mí.",
  "Cómo haces que cualquier lugar se ilumine.",
  "Que además de ser mi mami, eres mi compañera de aventuras."
];
const heartKey = storageKey + "-corazones";
const discovered = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(heartKey) || "[]");
  if (Array.isArray(saved)) {
    saved.forEach(i => {
      if (Number.isInteger(i) && heartMessages[i]) discovered.add(i);
    });
  }
} catch {}

function updateHearts() {
  document.getElementById("heartCount").textContent =
    discovered.size + " de " + heartMessages.length + " corazones descubiertos";
  heartEnding.hidden = discovered.size !== heartMessages.length;
}

heartMessages.forEach((message, index) => {
  const card = document.createElement("button");
  card.type = "button";
  card.innerHTML = `<span class="heart-front" aria-hidden="true">
    <svg viewBox="0 0 48 48"><use href="#love-heart"/></svg>
    <span>${index + 1}</span>
  </span><span class="heart-back"></span>`;
  card.querySelector(".heart-back").textContent = message;
  function turnCard(open) {
    card.setAttribute("aria-expanded", String(open));
    card.setAttribute("aria-label", "Corazón " + (index + 1) + (open ? ". " + message : ""));
  }
  turnCard(discovered.has(index));
  card.onclick = () => {
    turnCard(card.getAttribute("aria-expanded") !== "true");
    if (discovered.has(index)) return;
    discovered.add(index);
    try { localStorage.setItem(heartKey, JSON.stringify([...discovered])); } catch {}
    updateHearts();
    if (!heartEnding.hidden) {
      heartEnding.scrollIntoView({ block: "nearest", behavior: reducedMotion.matches ? "instant" : "smooth" });
    }
  };
  heartGrid.append(card);
});
updateHearts();

// Bola de nieve del 18 de diciembre.
const globe = document.getElementById("snowGlobe");
const globeButton = document.getElementById("shakeGlobe");
const globeMessage = document.getElementById("globeMessage");
const flakes = document.getElementById("globeFlakes");
let snowFrame, lastAcceleration, motionRequested = false;
let lastShake = -Infinity;

const globeHint = globeMessage.textContent;
function revealGlobeMessage() {
  if (!modal.open || !globe.classList.contains("revealed")) return;
  globeMessage.textContent = "Mi lugar favorito siempre será donde estés tú, mamita.";
  globeMessage.classList.add("screen-entering");
}
document.getElementById("globePhoto").addEventListener("animationend", revealGlobeMessage);

function shakeGlobe() {
  if (!modal.open || globe.hidden) return;
  lastShake = performance.now();
  if (!globe.classList.contains("revealed")) {
    globe.classList.add("revealed");
    if (reducedMotion.matches) revealGlobeMessage();
  }
  if (!reducedMotion.matches) {
    globeButton.getAnimations().forEach(animation => animation.cancel());
    globeButton.animate(
      [0, -5, 4, -2, 1, 0].map(angle => ({ transform: "rotate(" + angle + "deg)" })),
      { duration: 680, easing: "ease-in-out" }
    );
  }

  cancelAnimationFrame(snowFrame);
  flakes.replaceChildren();
  const particles = Array.from({ length: 92 }, () => {
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    dot.setAttribute("r", 1 + Math.random() * 2.6);
    dot.setAttribute("opacity", .53 + Math.random() * .47);
    flakes.append(dot);
    return {
      dot, x: 17 + Math.random() * 326, y: Math.random() * 340,
      speed: 38 + Math.random() * 68, drift: 7 + Math.random() * 27,
      phase: Math.random() * Math.PI * 2
    };
  });
  const start = performance.now();
  function snowfall(now) {
    const t = (now - start) / 1000;
    for (const p of particles) {
      const x = p.x + p.drift * Math.sin(p.phase + t * p.speed / 56);
      const y = (p.y + t * p.speed) % 340;
      p.dot.setAttribute("transform", "translate(" + x + " " + y + ")");
    }
    flakes.style.opacity = Math.min(1, Math.max(0, 8 - t));
    if (t < 8 && !reducedMotion.matches) snowFrame = requestAnimationFrame(snowfall);
  }
  snowFrame = requestAnimationFrame(snowfall);
}

function detectShake(event) {
  const a = event.accelerationIncludingGravity || event.acceleration;
  if (!a || a.x == null || a.y == null || a.z == null) return;
  const prev = lastAcceleration;
  lastAcceleration = a;
  if (prev && performance.now() - lastShake > 1100 &&
      Math.hypot(a.x - prev.x, a.y - prev.y, a.z - prev.z) > 16) shakeGlobe();
}

globeButton.addEventListener("click", async () => {
  shakeGlobe();
  // Safari requiere un gesto directo para solicitar acceso al movimiento.
  if (!motionRequested && typeof window.DeviceMotionEvent?.requestPermission === "function") {
    motionRequested = true;
    try {
      await window.DeviceMotionEvent.requestPermission();
    } catch {
      // El toque sigue disponible sin permiso.
    }
  }
});

// Diario del 20 de diciembre. Las postales 4 y 5 solo llevan fotografía.
const journey = document.getElementById("journey");
const travelCards = document.getElementById("travelCards");
const memories = [
  "Papitas de Bruselas.",
  "En la montaña fría donde no llevábamos chamarra.",
  "Muy felices en París.",
  "",
  "",
  "Sin comentarios.",
  "Happy con mis golden.",
  "Pose de señora.",
  "Bien bonita mi mamita.",
  "En nuestro penthouse de Santiago de Compostela.",
  "Dormida.",
  "Gelato de Venezia.",
  "Bien guapa.",
  "En el celular, y ni ves bien."
];

function buildTravelDiary() {
  if (travelCards.childElementCount) return;
  memories.forEach((caption, index) => {
    const number = String(index + 1).padStart(2, "0");
    const card = document.createElement("figure");
    const ticket = index % 3 === 1;
    card.innerHTML = `
      <img loading="lazy" decoding="async" src="assets/day-20/${number}.jpeg" alt="Fotografía ${index + 1} de Nuestro Eurotrip">
      <svg class="travel-mark" viewBox="${ticket ? "0 0 100 46" : "0 0 86 56"}" aria-hidden="true">
        <use href="${ticket ? "#trip-ticket" : "#trip-stamp"}"/>
      </svg>`;
    if (caption) {
      const label = document.createElement("figcaption");
      label.textContent = caption;
      card.append(label);
    }
    if (index % 2 === 1 && index < memories.length - 1) {
      card.insertAdjacentHTML("beforeend", '<svg class="travel-route" viewBox="0 0 300 54" aria-hidden="true"><use href="#trip-route"/></svg>');
    }
    travelCards.append(card);
  });
}

// Muestra la sorpresa o su fecha de apertura.
function openDoor(index) {
  const surprise = surprises[index];
  const unlocked = available(index);
  document.getElementById("modalDay").textContent = "Día " + (index + 1) + " · " + (firstDayOfDecember + index) + " de diciembre";
  document.getElementById("modalTitle").textContent = unlocked ? surprise.title : "Aún no, mamá";
  const hasJourney = unlocked && surprise.journey;
  journey.hidden = !hasJourney;
  document.getElementById("modalDay").hidden = Boolean(hasJourney);
  if (hasJourney) buildTravelDiary();
  const hasGlobe = unlocked && surprise.globe;
  globe.hidden = !hasGlobe;
  if (hasGlobe) {
    document.getElementById("modalTitle").textContent = "Un poquito de magia navideña";
    lastAcceleration = null;
    window.addEventListener("devicemotion", detectShake);
  }
  const hasLetter = unlocked && surprise.letter;
  const hasAlbum = unlocked && surprise.album;
  const hasVoucher = unlocked && surprise.voucher;
  const hasQuiz = unlocked && surprise.quiz;
  const hasHearts = unlocked && surprise.hearts;
  reasons.hidden = !hasHearts;
  const customGift = Boolean(hasLetter || hasAlbum || hasVoucher || hasQuiz || hasHearts || hasGlobe || hasJourney);
  quiz.hidden = !hasQuiz;
  if (hasQuiz) {
    quizRound.hidden = true;
    quizResult.hidden = true;
    quizStart.textContent = "Comenzar";
    quizStart.hidden = false;
  }
  voucher.hidden = !hasVoucher;
  if (hasVoucher) {
    activeTicket = document.getElementById(surprise.voucher);
    for (const ticket of voucher.querySelectorAll("svg")) {
      ticket.toggleAttribute("hidden", ticket !== activeTicket);
    }
    prepareVoucher(activeTicket);
  }
  document.getElementById("modalTitle").hidden = Boolean(hasAlbum || hasVoucher);
  album.hidden = !hasAlbum;
  if (hasAlbum) {
    album.classList.remove("album-open");
    albumCover.disabled = false;
    albumNav.hidden = true;
    albumPage.setAttribute("aria-hidden", "true");
    showPage(0);
  }
  letterEnvelope.hidden = !hasLetter;
  document.getElementById("modalOrnament").toggleAttribute("hidden", customGift);
  const modalText = document.getElementById("modalText");
  modalText.hidden = customGift;
  modalText.textContent = unlocked ? (surprise.text || "") : (controls[index].classList.contains("entrance") ? "Esta puerta" : "Esta ventanita") + " guarda algo especial para ti. Podrás abrirla el " + (firstDayOfDecember + index) + " de diciembre.";
  const ornament = document.querySelector("#modalOrnament use");
  const symbol = "#" + (unlocked ? controls[index].dataset.symbol : "love-heart");
  ornament.setAttribute("href", symbol);
  ornament.setAttributeNS(xlinkNamespace, "xlink:href", symbol);
  const photo = document.getElementById("modalPhoto");
  photo.hidden = !(unlocked && surprise.photo);
  if (!photo.hidden) photo.src = surprise.photo;
  else photo.removeAttribute("src");
  giftVideo.hidden = !(unlocked && surprise.video);
  if (!giftVideo.hidden) giftVideo.src = surprise.video;
  if (unlocked && !openedSurpriseIndexes.includes(index)) {
    openedSurpriseIndexes.push(index);
    try { localStorage.setItem(storageKey, JSON.stringify(openedSurpriseIndexes)); } catch {}
    updateCalendar();
  }
  modal.showModal();
  if (customGift) modal.scrollTop = 0;
}
document.getElementById("done").onclick = () => modal.close();
modal.addEventListener("click", event => { if (event.target === modal) modal.close(); });
modal.addEventListener("close", () => {
  if (!globe.hidden) {
    globe.classList.remove("revealed");
    globeMessage.classList.remove("screen-entering");
    globeMessage.textContent = globeHint;
    window.removeEventListener("devicemotion", detectShake);
    cancelAnimationFrame(snowFrame);
    flakes.replaceChildren();
  }
  clearTimeout(letterTimeout);
  letterEnvelope.classList.remove("gift-opening");
  letter.hidden = true;
  if (!giftVideo.hidden) {
    giftVideo.pause();
    giftVideo.removeAttribute("src");
    giftVideo.load();
    restoreMusic();
  }
  const control = controls[selectedOpeningIndex];
  control.classList.remove("opening-now");
  control.focus({ preventScroll: true });
  updateCalendar();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) updateCalendar();
});
window.addEventListener("focus", updateCalendar);
updateCalendar();

const welcome = document.getElementById("welcome");
const advent = document.getElementById("advent");

function showCalendar() {
  welcome.hidden = true;
  advent.hidden = false;
  advent.classList.add("screen-entering");
  window.scrollTo(0, 0);
  document.getElementById("adventTitle").focus({ preventScroll: true });
  updateCalendar();
}

function openFromWelcome() {
  if (welcome.hidden || welcome.classList.contains("gift-opening")) return;
  playMusic();
  if (reducedMotion.matches) {
    showCalendar();
    return;
  }

  function revealCalendar(event) {
    if (event && (event.target !== welcome || event.animationName !== "screen-leave")) return;
    clearTimeout(fallback);
    welcome.removeEventListener("animationend", revealCalendar);
    welcome.removeEventListener("animationcancel", revealCalendar);
    showCalendar();
  }

  // Completa la transición si el navegador omite el evento al cambiar de pestaña.
  const fallback = setTimeout(revealCalendar, 2000);
  welcome.addEventListener("animationend", revealCalendar);
  welcome.addEventListener("animationcancel", revealCalendar);
  welcome.classList.add("gift-opening");
}

document.getElementById("openGift").addEventListener("click", openFromWelcome);

// Copos de nieve animados de la vista del calendario.
const snowLayer = document.querySelector(".calendar-snow");
const svgNamespace = "http://www.w3.org/2000/svg";
for (let flakeIndex = 0; flakeIndex < 25; flakeIndex++) {
  const flake = document.createElementNS(svgNamespace, "svg");
  flake.setAttribute("class","snow");
  flake.setAttribute("viewBox","0 0 40 40");
  flake.setAttribute("aria-hidden","true");
  const flakeDrawing = document.createElementNS(svgNamespace, "use");
  flakeDrawing.setAttribute("href", "#snowflake");
  flakeDrawing.setAttributeNS(xlinkNamespace, "xlink:href", "#snowflake");
  flake.appendChild(flakeDrawing);
  const size = 14 + Math.random() * 16;
  flake.style.width = size + "px";
  flake.style.height = size + "px";
  flake.style.left = Math.random() * 100 + "vw";
  flake.style.animationDuration = 8 + Math.random() * 11 + "s";
  flake.style.animationDelay = -Math.random() * 18 + "s";
  snowLayer.appendChild(flake);
}
