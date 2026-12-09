// Año y primer día del calendario.
const calendarYear = 2026;
const firstDayOfDecember = 13;
// agrega ?preview=1 al final de la dirección para probar las 12 sorpresas
const isPreviewMode = new URLSearchParams(location.search).get("preview") === "1";

// Mensajes de las 12 sorpresas.
const surprises = [
  { title: "Para ti, mamá", text: "Quería hacerte algo diferente esta Navidad, algo que pudieras abrir poquito a poquito. Cada sorpresa es para recordarte lo mucho que te quiero." },
  { title: "Gracias, mamá", text: "Gracias por todas esas cosas que haces por mí, incluso las que a veces no noto. Eres increíble y espero que nunca lo olvides." },
  { title: "Un ratito juntas", text: "Vale por una tarde de café o chocolate caliente, platicando de todo y de nada." },
  { title: "Mi deseo para ti", text: "Deseo que siempre encuentres tiempo para ti, que te pasen cosas bonitas y que seas muy feliz." },
  { title: "Algo dulce", text: "Hoy te mereces un antojito, un descanso y un momento solo para ti." },
  { title: "Una canción para ti", text: "Hoy quiero que escuches una de tus canciones favoritas y te acuerdes de todos los momentos bonitos que hemos vivido." },
  { title: "Un abrazo enorme", text: "Aunque no siempre estemos en el mismo lugar, quiero que sepas que siempre estás en mi corazón." },
  { title: "Nuestros recuerdos", text: "Qué suerte la mía de tener tantos recuerdos contigo. Espero que nos queden muchísimos más por vivir juntas." },
  { title: "Un vale especial", text: "Vale por un plan juntas. Tú eliges el lugar y yo pongo la compañía." },
  { title: "Un día para ti", text: "Hoy acuérdate de consentirte un poquito. Te mereces recibir todo el amor que das." },
  { title: "Ya casi es Navidad", text: "Uno de mis regalos más grandes es tenerte en mi vida. Gracias por ser mi mamá." },
  { title: "Feliz Navidad, mamá", text: "Te amo muchísimo. Gracias por ser mi hogar, por cuidarme, por escucharme y por siempre estar conmigo. Ojalá podamos seguir compartiendo muchas Navidades juntas." }
];
// para agregar fotos: photo: "fotos/recuerdo.jpg" dentro de una sorpresa

// Posiciones en el viewBox, en orden de lectura.
const openings = [
  { x: 78, y: 140, shape: "window-gable", symbol: "love-heart" },
  { x: 186, y: 109, shape: "window-gable", symbol: "olive-branch" },
  { x: 336, y: 157, shape: "window-gable", symbol: "peace-dove" },
  { x: 438, y: 158, shape: "window-gable", symbol: "hope-candle" },
  { x: 70, y: 301, shape: "window-square", symbol: "angel" },
  { x: 186, y: 299, shape: "window-square", symbol: "love-heart" },
  { x: 336, y: 313, shape: "window-square", symbol: "faith-cross" },
  { x: 433, y: 315, shape: "window-square", symbol: "love-heart" },
  { x: 68, y: 460, shape: "window-arch", symbol: "olive-branch" },
  { x: 330, y: 455, shape: "window-arch", symbol: "peace-dove" },
  { x: 422, y: 457, shape: "window-arch", symbol: "hope-candle" },
  { x: 185, y: 462, shape: "door-shape", symbol: "love-heart" }
];
const svgNamespace = "http://www.w3.org/2000/svg";
const calendar = document.getElementById("calendar");
const modal = document.getElementById("gift");

// Guarda y recupera las sorpresas abiertas.
const storageKey = "adviento-" + calendarYear + (isPreviewMode ? "-prueba" : "");
let openedSurpriseIndexes = [];
try { openedSurpriseIndexes = JSON.parse(localStorage.getItem(storageKey) || "[]"); if (!Array.isArray(openedSurpriseIndexes)) openedSurpriseIndexes = []; } catch {}
openedSurpriseIndexes = [...new Set(openedSurpriseIndexes.filter(surpriseIndex => Number.isInteger(surpriseIndex) && surpriseIndex >= 0 && surpriseIndex < surprises.length))];
function available(index) { return isPreviewMode || new Date() >= new Date(calendarYear, 11, firstDayOfDecember + index); }

const controls = openings.map(({ x, y, shape }, index) => {
  const control = document.createElementNS(svgNamespace, "g");
  const isDoor = shape === "door-shape";
  const numberX = isDoor ? 40 : 36;
  const numberY = isDoor ? 108 : 46;

  control.setAttribute("class", isDoor ? "opening entrance" : "opening window");
  control.setAttribute("transform", isDoor ? `translate(${x} ${y})` : `translate(${x - 3} ${y}) scale(1.08 1)`);
  control.setAttribute("role", "button");
  control.setAttribute("tabindex", "0");
  control.setAttribute("aria-haspopup", "dialog");
  control.innerHTML = `
    <g aria-hidden="true">
      <use class="opening-frame" href="#${shape}"/>
      <use class="opening-interior" href="#${shape}"/>
      <path class="sill-light" d="${isDoor ? "M52 144q9 1 17-1m-5-9 4-1" : "M45 99q9 1 17-1m-5-8 4-1"}"/>
      <g class="opening-leaf">
        <use class="opening-face" href="#${shape}"/>
        ${isDoor ? `
          <path class="door-panels" d="M15 124q23 3 50-1m-47 21h13l1-15m18 0v14h13"/>
          <use href="#wreath" x="40" y="55"/>
          <circle cx="64" cy="94" r="4" fill="#ffe2a0"/>
        ` : '<use href="#window-bars"/>'}
        <text class="day-number" x="${numberX}" y="${numberY}">${index + 1}</text>
      </g>
    </g>
  `;
  control.addEventListener("click", () => selectOpening(control, index));
  control.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (!event.repeat) selectOpening(control, index);
  });
  calendar.appendChild(control);
  return control;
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
    const animations = control.querySelector(".opening-leaf").getAnimations();
    await Promise.allSettled(animations.map(animation => animation.finished));
    isOpening = false;
  }
  openDoor(index);
}

// Muestra la sorpresa o su fecha de apertura.
function openDoor(index) {
  const surprise = surprises[index];
  const unlocked = available(index);
  document.getElementById("modalDay").textContent = "Día " + (index + 1) + " · " + (firstDayOfDecember + index) + " de diciembre";
  document.getElementById("modalTitle").textContent = unlocked ? surprise.title : "Aún no, mamá";
  document.getElementById("modalText").textContent = unlocked ? surprise.text : (index === openings.length - 1 ? "Esta puerta" : "Esta ventanita") + " guarda algo especial para ti. Podrás abrirla el " + (firstDayOfDecember + index) + " de diciembre.";
  document.querySelector("#modalOrnament use").setAttribute("href", "#" + (unlocked ? openings[index].symbol : "love-heart"));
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
}
document.getElementById("close").onclick = () => modal.close();
document.getElementById("done").onclick = () => modal.close();
modal.addEventListener("click", event => { if (event.target === modal) modal.close(); });
modal.addEventListener("close", () => {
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

// Copos de nieve animados.
for (let flakeIndex = 0; flakeIndex < 25; flakeIndex++) {
  const flake = document.createElementNS(svgNamespace, "svg");
  flake.setAttribute("class","snow");
  flake.setAttribute("viewBox","0 0 40 40");
  flake.setAttribute("aria-hidden","true");
  flake.innerHTML = '<use href="#snowflake"/>';
  const size = 10 + Math.random() * 15;
  flake.style.width = size + "px";
  flake.style.height = size + "px";
  flake.style.left = Math.random() * 100 + "vw";
  flake.style.animationDuration = 8 + Math.random() * 11 + "s";
  flake.style.animationDelay = -Math.random() * 18 + "s";
  document.body.appendChild(flake);
}
