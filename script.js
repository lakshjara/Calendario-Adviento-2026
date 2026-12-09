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

// Coordenadas y trazos de las cajas, desde la base hasta la estrella.
const giftDesigns = [
  {
    bounds: [343, 1055, 424, 159], label: [74, 66], colors: ["#969f80", "#2c3721", "#222d19"],
    box: "M1 34Q0 17 11 16C28 13 44 16 64 15L89 16Q99 16 99 34V75Q100 94 91 96C66 100 39 97 12 96Q0 96 1 75Z",
    ribbon: "M1 49Q32 43 58 48T99 51M29 17Q27 54 28 96",
    bow: "M28 47C15 44 11 26 15 14 21-7 28 13 28 47C30 14 42 4 43 25 45 42 35 47 28 47ZM28 47Q22 64 20 83M28 47Q34 57 36 72", width: 6,
    symbol: "love-heart"
  },
  {
    bounds: [151, 846, 215, 208], label: [77, 73], colors: ["#ffedd1", "#7d1d13", "#75180f"],
    box: "M1 4Q41 1 96 1L99 98 5 100Z",
    ribbon: "M50 3V99M4 51Q45 42 97 51",
    bow: "M50 46C13 27 31 13 50 46C66 11 84 29 50 46ZM50 46Q36 61 39 71M50 46Q60 56 63 68", width: 6,
    symbol: "olive-branch"
  },
  {
    bounds: [380, 830, 220, 220], label: [23, 73], colors: ["#456285", "#ccd4d9", "#fff7e9"],
    box: "M6 4Q43 1 94 4L99 93 6 96Q3 63 6 4Z",
    ribbon: "M50 4Q52 45 52 97M4 50Q52 52 96 47",
    bow: "M51 49C32 26 35 16 43 24L51 49C60 8 80 19 51 49C74 28 69 49 51 49C74 54 77 68 51 49C70 74 61 81 51 49C49 88 33 72 51 49C22 83 25 60 51 49C28 40 27 36 51 49Z", width: 6,
    symbol: "peace-dove"
  },
  {
    bounds: [614, 832, 200, 218], label: [22, 72], colors: ["#6d1b24", "#d68b6c", "#fff7e9"],
    box: "M3 3Q45 0 91 1Q98 1 98 18L100 97Q54 102 1 96L1 25Z",
    ribbon: "M67 2Q65 51 67 99M3 49Q48 46 98 48",
    bow: "M66 48C47 27 36 45 39 51 45 61 59 55 66 48C83 27 92 43 86 52 81 57 72 54 66 48ZM66 48Q57 72 43 77M66 48Q73 73 85 78", width: 4.4,
    symbol: "hope-candle"
  },
  {
    bounds: [831, 832, 169, 218], label: [76, 72], colors: ["#b24b38", "#f5e6d4", "#fff7e9"],
    box: "M1 3 97 0 100 97 5 99Z",
    dots: "23,15 47,6 66,8 88,10 21,32 46,26 71,27 88,28 19,59 40,65 87,51 71,70 18,78 43,82 92,77 24,93 69,89",
    ribbon: "M50 2Q54 41 51 99M5 48Q51 39 98 45",
    bow: "M51 43C28 42 24 29 35 31 44 31 49 38 51 43C66 20 92 27 83 33 77 38 64 42 51 43ZM51 43C40 51 37 56 36 70M51 43C67 49 58 59 66 63Q73 68 72 72", width: 4.2,
    symbol: "angel"
  },
  {
    bounds: [199, 537, 176, 295], label: [73, 76], colors: ["#14263e", "#48668a", "#fff7e9"],
    box: "M1 20 94 19 100 92Q101 99 92 100L22 100Q15 100 15 95Z",
    ribbon: "M46 21Q51 56 57 99M15 60Q52 58 92 58",
    bow: "M47 20C16 20 9 7 22 7 34 7 41 14 47 20C24-1 47-8 49 9L47 20C55 2 69 0 71 7 75 16 55 20 47 20Z", width: 8, bowWidth: 2.3,
    symbol: "bethlehem"
  },
  {
    bounds: [385, 606, 176, 226], label: [77, 27], colors: ["#d58d70", "#f7e3ce", "#53281d"],
    box: "M1 4Q35 1 95 1L98 98 6 100Z",
    ribbon: "M45 2Q53 46 54 98M6 52Q48 46 98 47",
    bow: "M50 47C19 35 27 22 40 34L50 47C61 18 86 28 50 47ZM50 47C22 60 33 67 18 73Q9 77 10 79M50 47C30 65 46 66 34 75Q22 85 29 93M50 47C68 62 51 63 66 66S61 77 81 85M50 47Q66 48 69 56T79 61T90 73", width: 3,
    symbol: "faith-cross"
  },
  {
    bounds: [577, 587, 167, 231], label: [76, 72], colors: ["#cbd2d8", "#14263c", "#14263c"],
    box: "M2 14Q0 3 13 2L84 2Q97 2 98 12L99 86Q98 100 86 100H15Q1 100 1 86Z",
    ribbon: "M43 2Q44 21 41 43T41 99M2 39Q51 41 98 40",
    bow: "M40 40C14 36 9 25 24 20 30 16 34 23 40 40C53 16 65 20 64 31 64 36 58 39 40 40ZM40 40Q31 43 27 55M40 40Q50 44 52 51", width: 3.4,
    symbol: "love-heart"
  },
  {
    bounds: [759, 585, 185, 234], label: [72, 51], colors: ["#687340", "#292b23", "#fff7e9"],
    box: "M1 32Q1 28 8 28L90 25Q95 25 96 30L99 84Q100 92 91 94L14 99Q4 100 4 93Z",
    ribbon: "M46 27L51 95M4 69Q51 63 96 59",
    bow: "M47 26C24 5 45-7 46 11L47 26C72 0 80 18 47 26ZM47 26Q41 24 32 29M47 26Q53 29 57 35", width: 4,
    symbol: "olive-branch"
  },
  {
    bounds: [342, 386, 188, 182], label: [71, 71], colors: ["#a80e0b", "#f8ecde", "#fff7e9"],
    box: "M1 1 95 0 98 97 2 100Z",
    ribbon: "M26 2Q29 32 27 98M2 49Q46 43 97 45",
    bow: "M28 45C10 32 10 19 17 23Q23 28 28 45C43 9 54 14 28 45C59 18 53 42 28 45C13 34 1 39 13 43L28 45ZM28 45Q17 53 16 66M28 45Q37 50 42 63", width: 4.6,
    symbol: "peace-dove"
  },
  {
    bounds: [542, 365, 260, 208], label: [65, 69], colors: ["#ffedd1", "#b44b39", "#791d15"],
    box: "M2 15Q47 12 98 12L98 99 4 98Z",
    ribbon: "M22 16Q20 55 25 98M2 44Q51 37 98 38",
    bow: "M22 15C0 8 12 0 22 15C42-8 38 11 22 15ZM22 15Q16 18 16 27M22 15Q30 16 30 24", width: 5.6,
    symbol: "hope-candle"
  },
  {
    bounds: [458, 208, 207, 142], label: [72, 76], colors: ["#3e513c", "#9ba283", "#fff7e9"],
    box: "M1 33Q1 21 6 22L93 20Q98 20 98 30L100 87Q100 97 94 97L9 100Q1 100 1 87Z",
    ribbon: "M40 26Q39 50 39 98M2 59Q53 63 98 59",
    bow: "M39 22C7 14 22-22 39 22C53 1 65 14 39 22ZM39 22Q34 35 24 36M39 22Q51 28 50 36", width: 5,
    symbol: "bethlehem"
  }
];
const calendar = document.getElementById("calendar");
const modal = document.getElementById("gift");

// Guarda y recupera las sorpresas abiertas.
const storageKey = "adviento-" + calendarYear + (isPreviewMode ? "-prueba" : "");
let openedSurpriseIndexes = [];
try { openedSurpriseIndexes = JSON.parse(localStorage.getItem(storageKey) || "[]"); if (!Array.isArray(openedSurpriseIndexes)) openedSurpriseIndexes = []; } catch {}
openedSurpriseIndexes = [...new Set(openedSurpriseIndexes.filter(surpriseIndex => Number.isInteger(surpriseIndex) && surpriseIndex >= 0 && surpriseIndex < surprises.length))];
function available(index) { return isPreviewMode || new Date() >= new Date(calendarYear, 11, firstDayOfDecember + index); }

// Dibuja los regalos y actualiza el progreso.
function renderCalendar() {
  calendar.replaceChildren();
  surprises.forEach((surprise, index) => {
    const button = document.createElement("button");
    const design = giftDesigns[index];
    const unlocked = available(index);
    const wasOpened = openedSurpriseIndexes.includes(index) && unlocked;
    const [left, top, width, height] = design.bounds;
    const [labelX, labelY] = design.label;
    const [paperColor, ribbonColor, numberColor] = design.colors;
    const dots = design.dots?.split(" ").map(point => {
      const [x, y] = point.split(",");
      return `<ellipse cx="${x}" cy="${y}" rx="4.2" ry="3.4"/>`;
    }).join("") ?? "";

    button.className = "door" + (unlocked ? " available" : "") + (wasOpened ? " opened" : "");
    button.setAttribute("aria-label", "Día " + (index + 1) + ", " + (firstDayOfDecember + index) + " de diciembre, " + (unlocked ? (wasOpened ? "abierto" : "disponible") : "bloqueado"));
    button.setAttribute("aria-haspopup", "dialog");
    button.type = "button";
    button.style.left = (left / 1080 * 100) + "%";
    button.style.top = (top / 1215 * 100) + "%";
    button.style.width = (width / 1080 * 100) + "%";
    button.style.height = (height / 1215 * 100) + "%";
    button.innerHTML = `
      <svg class="gift-art" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path fill="${paperColor}" d="${design.box}"/>
        <g fill="#dc9475">${dots}</g>
        <g fill="none" stroke="${ribbonColor}" stroke-linecap="round" stroke-linejoin="round">
          <path class="gift-ribbon" stroke-width="${design.width}" d="${design.ribbon}"/>
          <g class="gift-bow">
            <path stroke-width="${design.bowWidth ?? design.width}" d="${design.bow}"/>
            <path class="bow-thread" transform="translate(.45 -.55)" d="${design.bow}"/>
          </g>
        </g>
      </svg>
      <span class="number" style="left:${labelX}%;top:${labelY}%;color:${numberColor}">${index + 1}</span>
    `;
    button.addEventListener("click", () => selectGift(button, index));
    calendar.appendChild(button);
  });
  const openedCount = openedSurpriseIndexes.filter(available).length;
  document.getElementById("progressText").textContent = openedCount + " de 12 abiertas";
  document.getElementById("progressFill").style.width = (openedCount / 12 * 100) + "%";
}

// El moño se afloja antes de mostrar una sorpresa disponible.
let isUnwrapping = false;
let selectedGiftIndex;

async function selectGift(button, index) {
  if (isUnwrapping || modal.open) return;
  selectedGiftIndex = index;
  if (available(index) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    isUnwrapping = true;
    button.classList.add("unwrapping");
    const animations = button.getAnimations({ subtree: true });
    await Promise.allSettled(animations.map(animation => animation.finished));
    button.classList.remove("unwrapping");
    isUnwrapping = false;
  }
  openDoor(index);
}

// Muestra la sorpresa o su fecha de apertura.
function openDoor(index) {
  const surprise = surprises[index];
  const unlocked = available(index);
  document.getElementById("modalDay").textContent = "Día " + (index + 1) + " · " + (firstDayOfDecember + index) + " de diciembre";
  document.getElementById("modalTitle").textContent = unlocked ? surprise.title : "Aún no, mamá";
  document.getElementById("modalText").textContent = unlocked ? surprise.text : "Esta ventanita guarda algo especial para ti. Podrás abrirla el " + (firstDayOfDecember + index) + " de diciembre.";
  document.querySelector("#modalOrnament use").setAttribute("href", "#" + (unlocked ? giftDesigns[index].symbol : "bethlehem"));
  const photo = document.getElementById("modalPhoto");
  photo.hidden = !(unlocked && surprise.photo);
  if (!photo.hidden) photo.src = surprise.photo;
  else photo.removeAttribute("src");
  if (unlocked && !openedSurpriseIndexes.includes(index)) {
    openedSurpriseIndexes.push(index);
    try { localStorage.setItem(storageKey, JSON.stringify(openedSurpriseIndexes)); } catch {}
    renderCalendar();
  }
  modal.showModal();
}
document.getElementById("close").onclick = () => modal.close();
document.getElementById("done").onclick = () => modal.close();
modal.addEventListener("click", event => { if (event.target === modal) modal.close(); });
modal.addEventListener("close", () => calendar.children[selectedGiftIndex]?.focus({ preventScroll: true }));
renderCalendar();

// Copos de nieve animados.
for (let flakeIndex = 0; flakeIndex < 25; flakeIndex++) {
  const flake = document.createElementNS("http://www.w3.org/2000/svg","svg");
  flake.setAttribute("class","snow");
  flake.setAttribute("viewBox","0 0 40 40");
  flake.setAttribute("aria-hidden","true");
  flake.innerHTML = '<use href="#snowflake"/>';
  const size = 8 + Math.random() * 14;
  flake.style.width = size + "px";
  flake.style.height = size + "px";
  flake.style.left = Math.random() * 100 + "vw";
  flake.style.animationDuration = 8 + Math.random() * 11 + "s";
  flake.style.animationDelay = -Math.random() * 18 + "s";
  document.body.appendChild(flake);
}
