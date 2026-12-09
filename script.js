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

// siluetas originales inspiradas en adornos de tarjetas navideñas
const shapes = [
  { path:"M12 104V50a48 48 0 0 1 96 0v54q0 9-9 9H21q-9 0-9-9Z", color:"cream", adorn:"bow", transform:"translate(80 9) scale(.72)" },
  { path:"M24 12H96Q109 12 109 25V95Q109 108 96 108H24Q11 108 11 95V25Q11 12 24 12Z", color:"amber", adorn:"flower", transform:"translate(75 75) scale(.9)" },
  { path:"M60 3Q64 3 67 13Q76 34 84 42Q94 49 111 55Q119 60 111 65Q94 71 84 78Q76 86 67 107Q60 124 53 107Q44 86 36 78Q26 71 9 65Q1 60 9 55Q26 49 36 42Q44 34 53 13Q56 3 60 3Z", color:"cream" },
  { path:"M60 5C65 0 72 7 77 10S89 5 94 13S92 25 103 30S117 35 112 44S109 55 116 60S113 71 108 76S115 88 105 93S94 96 91 106S77 109 70 112S58 121 51 113S40 111 32 111S24 101 20 96S5 97 7 87S12 76 4 69S5 55 9 50S3 37 13 32S23 30 26 20S39 14 45 10S54 2 60 5Z", color:"amber", adorn:"sprig", transform:"translate(1 65) scale(.48)" },
  { path:"M60 7Q65 7 70 17L111 98Q116 109 104 109H16Q4 109 9 98L50 17Q55 7 60 7Z", color:"cream" },
  { path:"M60 7A53 53 0 1 1 59.9 7Z", color:"amber", adorn:"snowflake", transform:"translate(72 71) scale(.93)" },
  { path:"M60 4Q64 4 66 14L77 42 108 44Q119 45 110 54L87 76 94 105Q96 116 86 110L60 94 34 110Q24 116 26 105L33 76 10 54Q1 45 12 44L43 42 54 14Q56 4 60 4Z", color:"cream" },
  { path:"M15 22Q15 9 28 9H92Q105 9 105 22V98Q105 111 92 111H28Q15 111 15 98Z", color:"amber", adorn:"bow", transform:"translate(72 13) scale(.75)" },
  { path:"M19 16Q60 5 101 16Q112 18 107 29L96 52Q93 60 96 68L107 91Q112 102 101 104Q60 115 19 104Q8 102 13 91L24 68Q27 60 24 52L13 29Q8 18 19 16Z", color:"cream", adorn:"sprig", transform:"translate(76 70) rotate(8) scale(.45)" },
  { path:"M60 4Q65 4 70 14L109 52Q117 60 109 68L70 106Q60 117 50 106L11 68Q3 60 11 52L50 14Q55 4 60 4Z", color:"amber" },
  { path:"M13 30Q13 12 31 12H89Q107 12 107 30V90Q107 108 89 108H31Q13 108 13 90Z", color:"cream", adorn:"flower", transform:"translate(1 76) scale(.92)" },
  { path:"M60 108C44 95 3 65 3 38 3 9 40 1 60 26 80 1 117 9 117 38 117 65 76 95 60 108Z", color:"amber", adorn:"flower", transform:"translate(81 12) scale(.8)" }
];
const calendar = document.getElementById("calendar");
const modal = document.getElementById("gift");

// Guarda y recupera las sorpresas abiertas.
const storageKey = "adviento-" + calendarYear + (isPreviewMode ? "-prueba" : "");
let openedSurpriseIndexes = [];
try { openedSurpriseIndexes = JSON.parse(localStorage.getItem(storageKey) || "[]"); if (!Array.isArray(openedSurpriseIndexes)) openedSurpriseIndexes = []; } catch {}
openedSurpriseIndexes = [...new Set(openedSurpriseIndexes.filter(surpriseIndex => Number.isInteger(surpriseIndex) && surpriseIndex >= 0 && surpriseIndex < surprises.length))];
function available(index) { return isPreviewMode || new Date() >= new Date(calendarYear, 11, firstDayOfDecember + index); }

// Dibuja las ventanitas y actualiza el progreso.
function renderCalendar() {
  calendar.replaceChildren();
  surprises.forEach((surprise, index) => {
    const button = document.createElement("button");
    const shape = shapes[index];
    const unlocked = available(index);
    const wasOpened = openedSurpriseIndexes.includes(index) && unlocked;
    button.className = "door " + shape.color + (unlocked ? " available" : "") + (wasOpened ? " opened" : "");
    button.setAttribute("aria-label", "Día " + (index + 1) + ", " + (firstDayOfDecember + index) + " de diciembre, " + (unlocked ? (wasOpened ? "abierto" : "disponible") : "bloqueado"));
    const fill = shape.color === "cream" ? "#efd1bf" : "#c17c32";
    const ornament = shape.adorn ? '<g color="'+(shape.color==="cream"?"#bc7734":"#ffdfb3")+'" opacity=".82" transform="'+shape.transform+'"><use href="#'+shape.adorn+'"/></g>' : "";
    button.innerHTML = '<svg class="shape" viewBox="0 0 120 120" aria-hidden="true"><path d="'+shape.path+'" fill="'+fill+'"/>'+ornament+'</svg><span class="number">'+(index+1)+'</span>'+(unlocked?'<span class="day-state">'+(wasOpened?'Abierto':'Abrir')+'</span>':'');
    button.addEventListener("click", () => openDoor(index));
    calendar.appendChild(button);
  });
  const openedCount = openedSurpriseIndexes.filter(available).length;
  document.getElementById("progressText").textContent = openedCount + " de 12 abiertas";
  document.getElementById("progressFill").style.width = (openedCount / 12 * 100) + "%";
}

// Muestra la sorpresa o su fecha de apertura.
function openDoor(index) {
  const surprise = surprises[index];
  const unlocked = available(index);
  document.getElementById("modalDay").textContent = "Día " + (index + 1) + " · " + (firstDayOfDecember + index) + " de diciembre";
  document.getElementById("modalTitle").textContent = unlocked ? surprise.title : "Aún no, mamá";
  document.getElementById("modalText").textContent = unlocked ? surprise.text : "Esta ventanita guarda algo especial para ti. Podrás abrirla el " + (firstDayOfDecember + index) + " de diciembre.";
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
