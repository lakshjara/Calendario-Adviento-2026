// Año y primer día del calendario.
const calendarYear = 2026;
const firstDayOfDecember = 13;
// Solo archivos locales, localhost y direcciones de la red privada de desarrollo.
function isLocalDevelopment() {
  const host = location.hostname;
  if (location.protocol === "file:") return true;
  if (host === "localhost" || host === "[::1]" || host.endsWith(".local")) return true;
  if (/^\[(?:f[cd][0-9a-f]{2}|fe[89ab][0-9a-f]):/.test(host)) return true;
  if (!/^\d+\.\d+\.\d+\.\d+$/.test(host)) return false;
  const [first, second] = host.split(".").map(Number);
  return first === 127 || first === 10 || (first === 192 && second === 168) ||
    (first === 172 && second >= 16 && second <= 31);
}

const isPreviewMode = isLocalDevelopment() && new URLSearchParams(location.search).get("preview") === "1";

// Compara la fecha civil de Ciudad de México, independientemente de la zona del dispositivo.
const mexicoClock = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Mexico_City", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
});
function mexicoTime() {
  const parts = {};
  for (const { type, value } of mexicoClock.formatToParts(new Date())) {
    if (type !== "literal") parts[type] = Number(value);
  }
  return parts;
}

function available(index) {
  if (isPreviewMode) return true;
  const { year, month, day } = mexicoTime();
  return year > calendarYear || (year === calendarYear && month === 12 && day >= firstDayOfDecember + index);
}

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
  { title: "Todo lo que has sembrado en mí", garden: true },
  { title: "Raspa y descubre", scratch: true },
  { title: "Rompecabezas", puzzle: true },
  { title: "Feliz Navidad, mamita", video: "assets/day-24/navidad.mp4" }
];
// para agregar fotos: photo: "fotos/recuerdo.jpg" dentro de una sorpresa

const xlinkNamespace = "http://www.w3.org/1999/xlink";
const controls = [...document.querySelectorAll("#calendar .opening")];
const modal = document.getElementById("gift");
const modalTitle = document.getElementById("modalTitle");

// WebKit puede mantener :focus-visible tras un cambio de foco por JavaScript.
function setPointerMode() {
  document.documentElement.classList.add("pointer-mode");
}
document.addEventListener("pointerdown", setPointerMode, true);
document.addEventListener("keydown", event => {
  if (!event.metaKey && !event.ctrlKey && !event.altKey) {
    document.documentElement.classList.remove("pointer-mode");
  }
}, true);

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

function videoPlaying() {
  return !giftVideo.paused && !giftVideo.ended && !giftVideo.error;
}

function playMusic() {
  // Evita que un cambio de pista coincida con el inicio del video.
  if (videoPlaying()) {
    resumeAfterVideo = true;
    return;
  }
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

// Cierre del 24 de diciembre. El marco permanece visible aunque falte el archivo.
const finale = document.getElementById("finale");
const videoPending = document.getElementById("videoPending");
const giftVideo = document.getElementById("modalVideo");
function showFinalVideo(ready) {
  giftVideo.hidden = !ready;
  videoPending.hidden = ready;
}
giftVideo.addEventListener("loadedmetadata", () => {
  showFinalVideo(giftVideo.videoWidth > 0 && giftVideo.videoHeight > 0);
});
giftVideo.addEventListener("error", () => showFinalVideo(false));

let resumeAfterVideo = false;
giftVideo.addEventListener("play", () => {
  if (!music.paused) {
    resumeAfterVideo = true;
    music.pause();
  }
});

function restoreMusic() {
  // Una pausa puede llegar después de que el usuario ya reanudó el video.
  if (!resumeAfterVideo || videoPlaying()) return;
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

controls.forEach((control, index) => {
  control.addEventListener("click", () => selectOpening(control, index));
  control.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (!event.repeat) selectOpening(control, index);
  });
});

let midnightTimer;
function updateCalendar() {
  // Actualiza las ventanitas incluso si la página sigue abierta al cambiar de día.
  if (!isPreviewMode) {
    clearTimeout(midnightTimer);
    const { hour, minute, second } = mexicoTime();
    const remaining = 86400 - (hour * 3600 + minute * 60 + second);
    midnightTimer = setTimeout(updateCalendar, remaining * 1000);
  }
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
  const unlocked = available(index);
  if (unlocked && !reducedMotion.matches) {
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
  modalTitle.hidden = false;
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
let snowFrame, lastAcceleration, motionTimeout;
let motionSession = 0;
let motionStarted = false;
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

// iOS exige solicitar el permiso al tocar directamente la esfera.
async function requestGlobeMotion() {
  const motion = window.DeviceMotionEvent;
  if (!motion || !window.isSecureContext) return false;
  if (typeof motion.requestPermission !== "function") return true;
  try {
    return await motion.requestPermission() === "granted";
  } catch {
    return false;
  }
}

async function activateGlobe() {
  if (globe.classList.contains("revealed")) return shakeGlobe();
  if (motionStarted) return;
  motionStarted = true;
  const session = motionSession;
  lastAcceleration = null;
  lastShake = -Infinity;
  const allowed = await requestGlobeMotion();
  if (session !== motionSession || !modal.open || globe.hidden) return;
  if (!allowed) return shakeGlobe();

  window.addEventListener("devicemotion", detectShake);
  // Si el navegador no entrega muestras, basta con el toque inicial.
  motionTimeout = setTimeout(() => {
    window.removeEventListener("devicemotion", detectShake);
    shakeGlobe();
  }, 1800);
}

function detectShake(event) {
  const a = [event.accelerationIncludingGravity, event.acceleration].find(sample =>
    sample && [sample.x, sample.y, sample.z].every(Number.isFinite)
  );
  if (!a) return;
  const now = performance.now();
  if (!lastAcceleration) {
    clearTimeout(motionTimeout);
  } else {
    // Compara una ventana breve para detectar el vaivén incluso a alta frecuencia.
    const prev = lastAcceleration;
    if (now - prev.time < 350 && now - lastShake > 1100 &&
        Math.hypot(a.x - prev.x, a.y - prev.y, a.z - prev.z) > 12) shakeGlobe();
    if (now - prev.time < 70) return;
  }
  lastAcceleration = { x: a.x, y: a.y, z: a.z, time: now };
}

globeButton.addEventListener("click", activateGlobe);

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

// Jardín del 21 de diciembre. Cada variedad tiene su propio pétalo y capullo.
const garden = document.getElementById("garden");
const flowerBed = document.getElementById("flowerBed");
const gardenEnding = document.getElementById("gardenEnding");
const gardenKey = storageKey + "-flores";
const flowers = [
  {
    name: "Anémona azul", message: "A tener un corazón noble y ayudar a los demás.",
    light: "#b7daee", dark: "#5b97b8", count: 7, petal: "M0 3C-26-18-13-40 0-35C13-40 26-18 0 3Z"
  },
  {
    name: "Cosmos rosa", message: "A encontrar la felicidad en las pequeñas cosas, disfrutar la vida y conocer el mundo.",
    light: "#f4c4c6", dark: "#d88088", count: 8, petal: "M0 4Q-17-21-12-34L-6-32 0-37 6-32 12-34Q17-21 0 4Z"
  },
  {
    name: "Margarita amarilla", message: "A tener fe y confiar en Dios.",
    light: "#ffe5a1", dark: "#e5ad48", count: 14, petal: "M0 1C-11-13-8-36 0-38C8-36 11-13 0 1Z"
  },
  {
    name: "Flor de cerezo", message: "A esforzarme por lo que quiero.",
    light: "#f9d7d3", dark: "#df9198", count: 5, petal: "M0 4C-21-3-26-37-7-37L0-30 7-37C26-37 21-3 0 4Z"
  },
  {
    name: "Aciano azul", message: "A trabajar en mí y no perder mi esencia.",
    light: "#a4c9df", dark: "#5489ab", count: 10, petal: "M0 3Q-4-17-12-32L-5-29 0-39 5-29 12-32Q4-17 0 3Z"
  },
  {
    name: "Dalia dorada", message: "A ser muy muy compasiva.",
    light: "#f9d59a", dark: "#d79055", count: 11, petal: "M0 2Q-18-15 0-39Q18-15 0 2Z"
  }
];

function drawFlower(flower, index) {
  const { light, dark, count, petal } = flower;
  const petals = Array.from({ length: count }, (_, i) => `
    <g transform="rotate(${360 * i / count})">
      <path d="${petal}" fill="${light}" stroke="${dark}" stroke-width=".85"/>
      <path d="M0-4Q-4-16 0-27Q3-15 0-4" fill="${dark}" opacity=".55"/>
      <path d="M3-12Q5-17 4-23" fill="none" stroke="#fff" opacity=".65"/>
    </g>`).join("");
  const bend = index % 2 ? -1 : 1;
  return `<svg viewBox="0 0 120 132" aria-hidden="true">
    <g transform="translate(60 44) scale(${bend} 1)" stroke-linecap="round" stroke-linejoin="round">
      <path d="M0 3C-13 35 14 60 0 82" stroke="#658568" stroke-width="3" fill="none"/>
      <path d="M4 63Q-31 67-42 32Q-8 31 4 63" fill="#91b397"/>
      <path d="M2 51Q4 24 39 20Q34 49 2 51" fill="#aec6a0"/>
      <path d="M3 63Q-12 48-33 39M2 51Q15 35 32 26M-15 49l-4-10M-9 53l-13-1M16 37l10-1" stroke="#658568" stroke-width="1.4" fill="none"/>
      <g class="bud" transform="scale(${.87 + index % 3 * .07} ${1.04 - index % 3 * .09})">
        <path d="M0 21C-33 12-21-19 0-31C21-19 33 12 0 21Z" fill="${light}" stroke="${dark}"/>
        <path d="M0 21Q-24 10-18-18Q-3-9 1 8Q4-10 18-18Q23 9 0 21" fill="${dark}" opacity=".8"/>
        <path d="M-4 12Q-15 2-14-10M5 10Q14 3 14-7M-7-14L-2-23" stroke="#fff6e7" stroke-width="1.6" fill="none"/>
        <path d="M0 24Q-18 19-23 3Q-8 7-2 15L0 6 4 16Q11 7 22 5Q17 21 0 24" fill="#799e79"/>
      </g>
      <g class="bloom">
        ${petals}
        ${index === 5 ? '<g transform="rotate(16) scale(.67)">' + petals + '</g>' : ''}
        <circle r="10" fill="#e7b65d" stroke="#bc784f"/>
        <path d="M-5 0h.1M0-5h.1M5-1h.1M1 5h.1" stroke="#fff2c5" stroke-width="3"/>
        <circle r="2.5" fill="#bc784f"/>
      </g>
    </g>
  </svg>`;
}

function updateGarden() {
  const count = flowerBed.querySelectorAll("button:disabled").length;
  document.getElementById("flowerCount").textContent = count + " de " + flowers.length + " flores descubiertas";
  gardenEnding.hidden = count !== flowers.length;
}

function buildGarden() {
  if (flowerBed.childElementCount) return;
  let saved = [];
  try {
    const data = JSON.parse(localStorage.getItem(gardenKey));
    if (Array.isArray(data)) saved = data;
  } catch {}
  flowers.forEach((flower, index) => {
    const plant = document.createElement("div");
    const button = document.createElement("button");
    const message = document.createElement("p");
    button.type = "button";
    button.innerHTML = drawFlower(flower, index);
    button.disabled = saved.includes(index);
    button.setAttribute("aria-label", flower.name);
    message.textContent = flower.message;
    message.hidden = !button.disabled;
    message.setAttribute("aria-live", "polite");
    plant.append(button, message);
    flowerBed.append(plant);
    button.onclick = () => {
      if (button.disabled) return;
      button.disabled = true;
      message.hidden = false;
      message.classList.add("screen-entering");
      saved.push(index);
      try { localStorage.setItem(gardenKey, JSON.stringify(saved)); } catch {}
      updateGarden();
      if (!gardenEnding.hidden) {
        gardenEnding.classList.add("garden-complete");
        gardenEnding.scrollIntoView({ block: "nearest", behavior: reducedMotion.matches ? "instant" : "smooth" });
      } else {
        message.scrollIntoView({ block: "nearest", behavior: reducedMotion.matches ? "instant" : "smooth" });
      }
    };
  });
  updateGarden();
}

// Tarjeta del 22 de diciembre. El lienzo mantiene la misma resolución al girar el teléfono.
const scratchCard = document.getElementById("scratchCard");
const scratchCanvas = document.getElementById("scratchCanvas");
const scratchContext = scratchCanvas.getContext("2d", { willReadFrequently: true });
const scratchSecret = document.getElementById("scratchSecret");
const scratchReset = document.getElementById("scratchReset");
let scratchPointer = null;
let scratchCheck;

// Conserva la textura original al reajustar solo los copos tras un cambio de tamaño.
const scratchBase = document.createElement("canvas");
function drawScratchFlakes() {
  const { width, height } = scratchCanvas.getBoundingClientRect();
  if (!width || !height) return;
  const sx = width / scratchCanvas.width;
  const sy = height / scratchCanvas.height;
  const unit = Math.min(sx, sy);
  const ctx = scratchContext;
  ctx.save();
  // Pinta únicamente sobre la capa que sigue sin raspar.
  ctx.globalCompositeOperation = "source-atop";
  ctx.drawImage(scratchBase, 0, 0);
  ctx.strokeStyle = "#ffffffdc";
  ctx.lineWidth = 2.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const [x, y, size, angle] of [[83, 79, 1, -9], [475, 66, .68, 15], [517, 335, .94, 8], [150, 355, .72, -17]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size * unit / sx, size * unit / sy);
    ctx.rotate(angle * Math.PI / 180);
    ctx.beginPath();
    for (let arm = 0; arm < 6; arm++) {
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -44);
      ctx.moveTo(-10, -34);
      ctx.lineTo(0, -24);
      ctx.lineTo(10, -34);
      ctx.moveTo(-7, -21);
      ctx.lineTo(0, -14);
      ctx.lineTo(7, -21);
      ctx.rotate(Math.PI / 3);
    }
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
new ResizeObserver(drawScratchFlakes).observe(scratchCanvas);

function resetScratch() {
  clearTimeout(scratchCheck);
  scratchCheck = null;
  scratchPointer = null;
  scratchCard.classList.remove("scratched");
  scratchSecret.setAttribute("aria-hidden", "true");
  scratchCanvas.tabIndex = 0;
  const ctx = scratchContext;
  const { width, height } = scratchCanvas;
  ctx.globalCompositeOperation = "source-over";
  const satin = ctx.createLinearGradient(0, 0, width, height);
  ["#97bed2", "#d5e8ed", "#a8cadb", "#e6f2f5", "#97bed2"].forEach((color, i) => satin.addColorStop(i / 4, color));
  ctx.fillStyle = satin;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#ffffff75";
  for (let i = 0; i < 2300; i++) {
    const size = 1 + Math.random() * 2;
    ctx.fillRect(Math.random() * width, Math.random() * height, size, size);
  }
  ctx.save();
  ctx.textAlign = "center";
  ctx.fillStyle = "#2b5268";
  ctx.font = '600 60px "Dancing Script", Georgia, serif';
  ctx.fillText("Raspa aquí", width / 2, height / 2 + 16);
  ctx.restore();
  scratchBase.width = width;
  scratchBase.height = height;
  scratchBase.getContext("2d").drawImage(scratchCanvas, 0, 0);
  drawScratchFlakes();
  ctx.globalCompositeOperation = "destination-out";
  ctx.lineWidth = 82;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#000";
}

function revealScratch() {
  scratchCard.classList.add("scratched");
  scratchSecret.removeAttribute("aria-hidden");
  scratchCanvas.tabIndex = -1;
  scratchPointer = null;
}

function checkScratch() {
  scratchCheck = null;
  const { width, height } = scratchCanvas;
  const pixels = scratchContext.getImageData(0, 0, width, height).data;
  let cleared = 0;
  // Muestrea una cuadrícula para no contar dos veces los trazos superpuestos.
  for (let y = 4; y < height; y += 8) {
    for (let x = 4; x < width; x += 8) {
      if (pixels[(y * width + x) * 4 + 3] < 128) cleared++;
    }
  }
  if (cleared * 64 >= width * height * .5) revealScratch();
}

function scratch(event) {
  if (event.pointerId !== scratchPointer) return;
  const rect = scratchCanvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * scratchCanvas.width / rect.width;
  const y = (event.clientY - rect.top) * scratchCanvas.height / rect.height;
  if (event.type === "pointerdown") scratchContext.moveTo(x - .01, y);
  scratchContext.lineTo(x, y);
  scratchContext.stroke();
  scratchContext.beginPath();
  scratchContext.moveTo(x, y);
  if (scratchCheck == null) scratchCheck = setTimeout(checkScratch, 100);
}

scratchCanvas.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  scratchPointer = event.pointerId;
  scratchCanvas.setPointerCapture(scratchPointer);
  scratchContext.beginPath();
  scratch(event);
});
scratchCanvas.addEventListener("pointermove", scratch);
scratchCanvas.addEventListener("lostpointercapture", event => {
  if (event.pointerId === scratchPointer) scratchPointer = null;
});
scratchCanvas.addEventListener("keydown", event => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    revealScratch();
    scratchReset.focus({ preventScroll: true });
  }
});
scratchReset.onclick = resetScratch;

// Rompecabezas del 23 de diciembre.
const puzzle = document.getElementById("puzzle");
const puzzleBoard = document.getElementById("puzzleBoard");
const puzzlePhoto = document.getElementById("puzzlePhoto");
const puzzleHelp = document.getElementById("puzzleHelp");
const puzzleMessage = document.getElementById("puzzleMessage");
const puzzleCount = document.getElementById("puzzleCount");
const puzzlePieces = Array.from({ length: 12 }, (_, position) => {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", "Fila " + (Math.floor(position / 3) + 1) + ", columna " + (position % 3 + 1));
  button.onclick = () => selectPiece(position);
  puzzleBoard.append(button);
  return button;
});
let layout = [];
let selectedPiece = null;

function drawPuzzle() {
  const correct = layout.filter((piece, position) => piece === position).length;
  const solved = correct === layout.length;
  puzzleCount.textContent = correct + " de " + layout.length + " piezas en su lugar";
  puzzlePieces.forEach((button, position) => {
    const piece = layout[position];
    button.style.backgroundPosition = (piece % 3) * 50 + "% " + Math.floor(piece / 3) * 100 / 3 + "%";
    button.setAttribute("aria-pressed", String(selectedPiece === position));
  });
  puzzleBoard.hidden = solved;
  puzzlePhoto.hidden = !solved;
  puzzleHelp.hidden = solved;
  puzzleMessage.hidden = !solved;
  document.getElementById("puzzleHint").hidden = solved;
  if (solved) {
    puzzleHelp.open = false;
    puzzleMessage.scrollIntoView({ block: "nearest", behavior: reducedMotion.matches ? "instant" : "smooth" });
  }
}

function selectPiece(position) {
  if (selectedPiece === null) {
    selectedPiece = position;
  } else {
    [layout[selectedPiece], layout[position]] = [layout[position], layout[selectedPiece]];
    selectedPiece = null;
  }
  drawPuzzle();
}

function shufflePuzzle() {
  if (!puzzlePhoto.hasAttribute("src")) {
    puzzlePhoto.src = "assets/day-23/puzzle.jpeg";
    puzzleHelp.querySelector("img").src = puzzlePhoto.src;
    puzzleBoard.style.setProperty("--puzzle-image", 'url("' + puzzlePhoto.src + '")');
  }
  puzzleHelp.open = false;
  selectedPiece = null;
  // Empieza con las doce piezas fuera de su posición.
  do {
    layout = puzzlePieces.map((_, i) => i);
    for (let i = layout.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [layout[i], layout[j]] = [layout[j], layout[i]];
    }
  } while (layout.some((piece, position) => piece === position));
  drawPuzzle();
  modal.scrollTop = 0;
}
document.getElementById("puzzleReplay").onclick = shufflePuzzle;

// Muestra la sorpresa o su fecha de apertura.
function openDoor(index) {
  const surprise = surprises[index];
  const unlocked = available(index);
  document.getElementById("modalDay").textContent = "Día " + (index + 1) + " · " + (firstDayOfDecember + index) + " de diciembre";
  modalTitle.textContent = unlocked ? surprise.title : "Aún no, mamá";
  const hasFinale = unlocked && surprise.video;
  finale.hidden = !hasFinale;
  if (hasFinale) {
    showFinalVideo(false);
    giftVideo.src = surprise.video;
  }
  const hasPuzzle = unlocked && surprise.puzzle;
  puzzle.hidden = !hasPuzzle;
  if (hasPuzzle) shufflePuzzle();
  const hasScratch = unlocked && surprise.scratch;
  scratchCard.hidden = !hasScratch;
  const hasGarden = unlocked && surprise.garden;
  garden.hidden = !hasGarden;
  if (hasGarden) buildGarden();
  const hasJourney = unlocked && surprise.journey;
  journey.hidden = !hasJourney;
  document.getElementById("modalDay").hidden = Boolean(hasJourney);
  // Evita que showModal enfoque el botón situado después de la última postal.
  modalTitle.toggleAttribute("autofocus", Boolean(hasJourney));
  if (hasJourney) {
    modalTitle.tabIndex = -1;
    buildTravelDiary();
  } else {
    modalTitle.removeAttribute("tabindex");
  }
  const hasGlobe = unlocked && surprise.globe;
  globe.hidden = !hasGlobe;
  if (hasGlobe) {
    modalTitle.textContent = "Un poquito de magia navideña";
  }
  const hasLetter = unlocked && surprise.letter;
  const hasAlbum = unlocked && surprise.album;
  const hasVoucher = unlocked && surprise.voucher;
  const hasQuiz = unlocked && surprise.quiz;
  const hasHearts = unlocked && surprise.hearts;
  reasons.hidden = !hasHearts;
  const customGift = Boolean(hasLetter || hasAlbum || hasVoucher || hasQuiz || hasHearts || hasGlobe || hasJourney || hasGarden || hasScratch || hasPuzzle || hasFinale);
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
  modalTitle.hidden = Boolean(hasAlbum || hasVoucher);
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
  if (unlocked && !openedSurpriseIndexes.includes(index)) {
    openedSurpriseIndexes.push(index);
    try { localStorage.setItem(storageKey, JSON.stringify(openedSurpriseIndexes)); } catch {}
    updateCalendar();
  }
  modal.showModal();
  if (hasJourney) {
    modalTitle.focus({ preventScroll: true });
    requestAnimationFrame(() => {
      if (modal.open && !journey.hidden && document.activeElement === modalTitle) modal.scrollTop = 0;
    });
  }
  if (hasScratch) resetScratch();
  if (customGift) modal.scrollTop = 0;
}
document.getElementById("done").onclick = () => modal.close();
modal.addEventListener("click", event => { if (event.target === modal) modal.close(); });
modal.addEventListener("close", () => {
  if (!globe.hidden) {
    globe.classList.remove("revealed");
    globeMessage.classList.remove("screen-entering");
    globeMessage.textContent = globeHint;
    motionSession++;
    motionStarted = false;
    clearTimeout(motionTimeout);
    window.removeEventListener("devicemotion", detectShake);
    cancelAnimationFrame(snowFrame);
    flakes.replaceChildren();
  }
  clearTimeout(letterTimeout);
  letterEnvelope.classList.remove("gift-opening");
  letter.hidden = true;
  if (giftVideo.hasAttribute("src")) {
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
