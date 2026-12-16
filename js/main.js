/* ===== Textos en euskera =====
   El español está escrito directamente en index.html (atributo data-i18n).
   Aquí va la traducción al euskera de cada clave. */
const EU = {
  "nav-inicio":"Hasiera","nav-eventos":"Ekintzak","nav-calendario":"Egutegia","nav-contacto":"Harremana",
  "lead":"Ongi etorri! Bilboko Zorrotza auzoko komunikabide eta elkartea gara.",
  "cta-ev":"Ekintzak ikusi","cta-ct":"Jarri harremanetan",
  "about-h":"Nortzuk gara?",
  "about-p":"Bilboko Zorrotza auzoko komunikabide, elkarte eta talde bat gara. Gure auzoko elkarte eta talde guztiei laguntzen diegu ahal dugun guztian, eta hiru gauza sustatzen ditugu:",
  "where-h":"Non gaude?",
  "where-p":"Gure elkartea Bilboko Zorrotza auzoan dago, Bizkaian, Euskal Autonomia Erkidegoan.",
  "addr":"Zorrotza auzoa, Bilbo. 48013",
  "p1":"Auzoari eta bertako elkarteei laguntzen diegu, eta Zorrotza sustatu eta berari buruz informatzen dugu.",
  "p2":"Euskararen erabilera egunerokoan sustatu eta indartzen dugu.",
  "p3":"Kirola eta harekin lotutako guztia sustatzen dugu.",
  "dj-zone":"DJ eta diskomobila Bilbo Handian, Enkarterrin eta Bizkaian.",
  "dj-p1":"2 urteko esperientziaren ondoren, bezero bakoitzaren eskaeretara egokitzen gara. Talde gaztea gara, txikienetatik zaharrenetara animatzeko gai, denek gau ahaztezina bizi dezaten.",
  "dj-p2":"Gaztetxe batean, eszenatoki batean, aire zabalean edo karropoteoan jotzen dugu: edozein ekitalditarako aukerarik onena.",
  "dj-p3":"Egungo eta betiko musikarik onena, mikrofonoa, animazioa, opariak eta argazkilaria dituen show-a, gauaren oroitzapenak eramateko; horrez gain, argiak, kea, bengalak, konfetia eta puxikak.",
  "ev-h":"Ekintzak","ev-sub":"Sakatu «Argazkiak ikusi» ekintza bakoitzeko irudiak ikusteko.",
  "none":"Emaitzarik ez.","more":"Gehiago ikusi","count-l":"egindako ekintza",
  "cal-h":"Egutegia","cal-sub":"Erreserbatutako datak eta egindako ekintzak.","leg-res":"Erreserbatutako data","leg-ev":"Egindako ekintza",
  "ct-h":"Jarri harremanetan gurekin","tel":"Telefonoa","sport":"Kiroletako berriak",
  // Textos generados desde JS
  "all":"Guztiak","photos":"Argazkiak ikusi","search":"Bilatu ekintza…","reserved":"Erreserbatuta","nomonth":"Ez dago ekintzarik hilabete honetan."
};
const ES = {reserved:"Reservado",all:"Todos",photos:"Ver fotos",search:"Buscar evento…",nomonth:"Sin eventos este mes."};

const COLORS = ["#F2C230","#27B5C8","#3FAE5E","#D63F8E","#E5483A","#2D4FD6"];
const PAGE = 12; // eventos que se muestran por tanda
const $ = (s) => document.querySelector(s);

// Eventos ordenados del más reciente al más antiguo
const EV = EVENTS
  .map(([iso, title, es, eu, link, img]) => ({ iso, title, es, eu, link, img, date: new Date(iso + "T12:00:00") }))
  .sort((a, b) => b.date - a.date)
  .map((e, i) => ({ ...e, color: COLORS[i % COLORS.length] }));

const state = { lang: "es", year: "all", q: "", shown: PAGE, cal: null };
try { state.lang = localStorage.getItem("lang") || (navigator.language.startsWith("eu") ? "eu" : "es"); } catch {}

const RES = new Set(RESERVED);

// El calendario arranca en la próxima fecha reservada o evento; si no hay ninguna, en el último evento
const today = new Date(); today.setHours(0, 0, 0, 0);
const future = [...EV.map((e) => e.date), ...RESERVED.map((d) => new Date(d + "T12:00:00"))]
  .filter((d) => d >= today).sort((a, b) => a - b);
const start = future[0] || EV[0].date;
state.cal = new Date(start.getFullYear(), start.getMonth(), 1);

const t = (k) => (state.lang === "eu" ? EU : ES)[k];

function applyLang() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.dataset.es ??= el.innerHTML;
    el.innerHTML = state.lang === "eu" ? EU[el.dataset.i18n] : el.dataset.es;
  });
  $("#q").placeholder = t("search");
  $("#lang").textContent = state.lang === "eu" ? "ES" : "EU";
  renderEvents();
  renderCalendar();
}

// Miniatura del evento (campo 6 de events.js). Si la foto no existe, la tarjeta se ve sin imagen.
function thumb(e) {
  if (!e.img) return "";
  const img = `<img src="${e.img}" alt="${e.title}" loading="lazy" onerror="this.closest('li').classList.remove('has-img');this.closest('.th').remove()">`;
  return e.link ? `<a class="th" href="${e.link}" target="_blank" rel="noopener">${img}</a>` : `<div class="th">${img}</div>`;
}

function renderEvents() {
  const q = state.q.trim().toLowerCase();
  const years = [...new Set(EV.map((e) => e.date.getFullYear()))];

  $("#filters").replaceChildren(...["all", ...years].map((y) => {
    const b = document.createElement("button");
    b.className = "chip";
    b.textContent = y === "all" ? t("all") : y;
    b.setAttribute("aria-pressed", String(y === state.year));
    b.onclick = () => { state.year = y; state.shown = PAGE; renderEvents(); };
    return b;
  }));

  const list = EV.filter((e) =>
    (state.year === "all" || e.date.getFullYear() === state.year) &&
    (e.title + " " + e[state.lang]).toLowerCase().includes(q));
  const monthYear = new Intl.DateTimeFormat(state.lang, { month: "short", year: "numeric" });

  $("#events").replaceChildren(...list.slice(0, state.shown).map((e) => {
    const li = document.createElement("li");
    li.className = "ev" + (e.img ? " has-img" : "");
    li.style.setProperty("--c", e.color);
    li.innerHTML = `<time datetime="${e.iso}"><b>${e.date.getDate()}</b>${monthYear.format(e.date)}</time>
      <div><h3>${e.title}</h3><p>${e[state.lang]}</p>
      ${e.link ? `<a href="${e.link}" target="_blank" rel="noopener">${t("photos")}</a>` : ""}</div>${thumb(e)}`;
    return li;
  }));
  $("#none").hidden = list.length > 0;
  $("#more").hidden = list.length <= state.shown;
}

function renderCalendar() {
  const y = state.cal.getFullYear(), m = state.cal.getMonth();
  const weekday = new Intl.DateTimeFormat(state.lang, { weekday: "short" });
  $("#cal-title").textContent = new Intl.DateTimeFormat(state.lang, { month: "long", year: "numeric" }).format(state.cal);

  const cells = [];
  for (let i = 0; i < 7; i++) cells.push(`<span class="wd">${weekday.format(new Date(2024, 0, 1 + i))}</span>`); // 1-ene-2024 fue lunes
  for (let i = 0; i < (new Date(y, m, 1).getDay() + 6) % 7; i++) cells.push("<span></span>");

  const pad = (n) => String(n).padStart(2, "0");
  const month = EV.filter((e) => e.date.getFullYear() === y && e.date.getMonth() === m);
  const items = [];
  for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
    const es = month.filter((x) => x.date.getDate() === d);
    const r = RES.has(`${y}-${pad(m + 1)}-${pad(d)}`);
    const title = [r && t("reserved"), ...es.map((x) => x.title)].filter(Boolean).join(" / ");
    cells.push(`<span class="d${es.length ? " has" : ""}${r ? " res" : ""}"${es.length ? ` style="--c:${es[0].color}"` : ""}${title ? ` title="${title}"` : ""}>${d}</span>`);
    if (r) items.push(`<li class="rs"><strong>${d}</strong> ${t("reserved")}</li>`);
    es.forEach((x) => items.push(`<li style="--c:${x.color}"><strong>${d}</strong> ${x.title}. ${x[state.lang]}</li>`));
  }
  $("#cal").innerHTML = cells.join("");
  $("#cal-list").innerHTML = items.length ? items.join("") : `<li>${t("nomonth")}</li>`;
}

function moveMonth(n) {
  state.cal = new Date(state.cal.getFullYear(), state.cal.getMonth() + n, 1);
  renderCalendar();
}

$("#prev").onclick = () => moveMonth(-1);
$("#next").onclick = () => moveMonth(1);
$("#more").onclick = () => { state.shown += PAGE; renderEvents(); };
$("#q").oninput = (e) => { state.q = e.target.value; state.shown = PAGE; renderEvents(); };
$("#lang").onclick = () => {
  state.lang = state.lang === "eu" ? "es" : "eu";
  try { localStorage.setItem("lang", state.lang); } catch {}
  applyLang();
};
$("#burger").onclick = () => {
  const open = $("#menu").classList.toggle("open");
  $("#burger").setAttribute("aria-expanded", String(open));
};
$("#menu").onclick = (e) => {
  if (e.target.tagName === "A") { $("#menu").classList.remove("open"); $("#burger").setAttribute("aria-expanded", "false"); }
};

// Contador de eventos realizados (se calcula solo a partir de events.js)
function countUp() {
  const total = EV.filter((e) => e.date <= new Date()).length, el = $("#count");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = total; return; }
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min((now - t0) / 1200, 1);
    el.textContent = Math.round(total * (1 - (1 - p) ** 3));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { countUp(); o.disconnect(); } }).observe($(".counter"));

applyLang();