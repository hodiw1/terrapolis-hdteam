"use strict";
// Будує сторінку з data/projects.js. Тексти змінюйте там, а не тут.

/** Елемент із класом і вмістом; рядки вставляються як текст, а не як HTML. Потрібен і в modpack.js. */
function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children.filter((child) => child !== null && child !== undefined));
  return node;
}

(() => {
  const data = window.SITE_DATA;
  const $ = (id) => document.getElementById(id);

  function link(text, href, className) {
    const node = el("a", className, text);
    node.href = href;
    if (href.startsWith("#")) return node;
    node.target = "_blank";
    node.rel = "noopener";
    return node;
  }
  function pairs(className, rows) {
    return el("dl", className, ...rows.map(([name, value]) => el("div", "", el("dt", "", name), el("dd", "", value))));
  }
  const at = (path) => path.split(".").reduce((value, key) => value?.[key], data);

  for (const node of document.querySelectorAll("[data-text]")) node.textContent = at(node.dataset.text) ?? "";
  for (const node of document.querySelectorAll("[data-href]")) node.href = at(node.dataset.href) ?? node.href;

  $("now").replaceWith(pairs("now", data.hero.now));

  $("ways").append(...data.join.ways.map((way) => el("article", "way",
    el("h3", "", way.name),
    el("ol", "steps", ...way.steps.map((step) => el("li", "",
      el("p", "", step.text),
      step.code ? el("code", "", step.code) : null,
      step.link ? link(step.link[0], step.link[1], "link") : null))))));

  $("line").append(...data.seasons.map((season) => {
    const body = el("div", "season-body",
      el("h3", "", `${season.name}: `, el("em", "", season.edition)),
      el("p", "summary", season.summary),
      el("div", "season-cols",
        el("div", "season-text", ...season.text.map((text) => el("p", "", text))),
        pairs("world", season.world)));
    if (season.features) {
      body.append(el("h4", "", season.featuresTitle), pairs("features", season.features));
    }
    const item = el("li", season.current ? "season current" : "season",
      el("p", "season-no", `Сезон ${season.number}`, season.current ? el("span", "", "Триває") : null), body);
    item.id = `season-${season.number}`;
    return item;
  }));

  $("repos").append(...data.code.repos.map((repo) => el("article", "repo",
    el("h3", "", repo.name),
    el("p", "", repo.text),
    el("ul", "tree", ...repo.tree.map(([path, text, href]) => el("li", "", link(path, href), el("span", "", text)))),
    el("p", "repo-links", ...repo.links.map(([text, href]) => link(text, href, "btn"))))));

  // Коли готові всі розділи (і конструктор збірки): повертаємося до розділу з адреси (наприклад, #season-3).
  addEventListener("DOMContentLoaded", () => {
    if (location.hash.length > 1) $(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
  });

  /* Поточний розділ у меню */
  const links = [...document.querySelectorAll(".nav a")];
  const sections = links.map((item) => $(item.hash.slice(1)));
  let queued = false;
  function mark() {
    queued = false;
    let active = -1;
    sections.forEach((section, i) => { if (section.getBoundingClientRect().top < innerHeight * 0.4) active = i; });
    if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) active = links.length - 1;
    links.forEach((item, i) => item.toggleAttribute("aria-current", i === active));
    if (active >= 0) links[active].setAttribute("aria-current", "true");
  }
  addEventListener("scroll", () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(mark);
  }, { passive: true });
  mark();

  /* Номер останньої версії лаунчера. Без мережі або після ліміту GitHub рядок лишається без номера. */
  const KEY = "politagora.site.version";
  const show = (version) => { $("version").textContent = `, остання версія ${version}`; };
  async function loadVersion() {
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved) return show(saved);
    } catch { /* сховище недоступне: питаємо GitHub */ }
    try {
      const response = await fetch(data.launcher.api, { signal: AbortSignal.timeout(4000) });
      if (!response.ok) return;
      const { tag_name: version } = await response.json();
      if (!version) return;
      show(version);
      sessionStorage.setItem(KEY, version);
    } catch { /* необов'язкова інформація */ }
  }
  loadVersion();
})();
