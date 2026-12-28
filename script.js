const get = id => document.getElementById(id);

// MENU: open and close on phones
const menu = get("menu"), nav = get("nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.textContent = open ? "Close" : "Menu";
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", event => { if (event.target.tagName === "A") setMenu(false); });

// PUBLICATIONS: written like the CV, with a number, the authors, the title and the journal
const ME = "Abdinasir Hirsi", FIRST = 5;
const groups = [["journal", "Journal articles"], ["preprint", "Preprints"], ["conference", "Conference proceedings"]];
let showAll = false, kind = "all";

// SECURITY: textContent always shows plain text, so it can never run as code
function make(tag, text) { const e = document.createElement(tag); e.textContent = text; return e; }

function onePaper(p) {
  const item = document.createElement("li"), link = make("a", p.title), [before, after] = p.authors.split(ME);
  link.href = p.link;
  item.append(before, make("b", ME), after + ", “", link, "”, ", make("i", p.venue), (p.details ? ", " + p.details : "") + ", " + p.year + ".");
  return item;
}
function drawPapers() {
  const word = get("search").value.trim().toLowerCase();
  const found = papers.filter(p => (kind === "all" || p.type === kind || (kind === "first" && p.authors.startsWith(ME)))
    && `${p.year} ${p.authors} ${p.title} ${p.venue}`.toLowerCase().includes(word));
  let left = showAll || word ? found.length : FIRST;
  const parts = [];
  for (const [type, name] of groups) {
    const list = found.filter(p => p.type === type).slice(0, left);
    if (!list.length) continue;
    left -= list.length;
    const ol = document.createElement("ol"); ol.className = "numbers";
    ol.append(...list.map(onePaper));
    parts.push(make("h3", name), ol);
  }
  get("list").replaceChildren(...parts);
  const shown = get("list").querySelectorAll("li").length;
  get("count").textContent = found.length ? `Showing ${shown} of ${found.length}` : "No papers match. Try a shorter word.";
  get("more").hidden = shown === found.length;
  get("more").textContent = `Show all ${found.length}`;
}
document.querySelectorAll(".filters button").forEach((button, _, all) => button.addEventListener("click", () => {
  kind = button.dataset.show; showAll = false;
  all.forEach(b => b.setAttribute("aria-pressed", b === button));
  drawPapers();
}));
get("search").addEventListener("input", drawPapers);
get("more").addEventListener("click", () => { showAll = true; drawPapers(); });
drawPapers();

// COPY EMAIL: the address is joined here so simple spam robots do not find it
get("copy").addEventListener("click", async event => {
  const email = ["abdinasir", "ainetsec.org"].join("@");
  try { await navigator.clipboard.writeText(email); event.target.textContent = "Copied"; }
  catch { event.target.textContent = email; }
});
