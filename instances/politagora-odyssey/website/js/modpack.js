"use strict";
// Конструктор архіву збірки: перелік файлів, вибір папок, завантаження з GitHub і пакування в .zip у браузері.
// Тексти й адреси — у data/projects.js (modpack), резервний перелік — у data/modpack-manifest.js.
(() => {
  const cfg = window.SITE_DATA.modpack;
  const $ = (id) => document.getElementById(id);
  const PARALLEL = 4;
  const ATTEMPTS = 3;
  /** Скільки чекати, коли дані перестали надходити: далі нова спроба. */
  const STALL_MS = 15_000;

  /** Файли за папками: { mods: [{ path, size, sha1?, sha256? }], … }; null, доки перелік не отримано. */
  let files = null;
  /** AbortController поточного завантаження або null. */
  let job = null;

  const plural = new Intl.PluralRules("uk");
  const filesText = (n) => `${n} ${{ one: "файл", few: "файли" }[plural.select(n)] ?? "файлів"}`;
  function sizeText(bytes) {
    const mb = bytes / 1048576;
    const digits = mb >= 100 ? 0 : 1;
    return mb >= 0.1 ? `${mb.toLocaleString("uk", { minimumFractionDigits: digits, maximumFractionDigits: digits })} МБ` : `${Math.max(1, Math.round(bytes / 1024))} КБ`;
  }
  const total = (list) => list.reduce((sum, file) => sum + file.size, 0);

  /* ═════════════ Перелік файлів ═════════════ */

  /** Розкладає файли за папками з конфігу; кидає помилку, якщо обов'язкова папка порожня. */
  function group(list) {
    const result = {};
    for (const folder of cfg.folders) {
      result[folder.id] = list.filter((file) => file.path.startsWith(`${folder.id}/`)).sort((a, b) => a.path.localeCompare(b.path));
      if (folder.required && !result[folder.id].length) throw new Error(`Порожня папка ${folder.id}`);
    }
    return result;
  }
  async function json(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }
  /** Від найсвіжішого до резервного. Лише останнє джерело може бути застарілим. */
  const SOURCES = [
    async () => {
      const { tree, truncated } = await json(cfg.api);
      if (truncated) throw new Error("Неповний перелік");
      return tree.filter((item) => item.type === "blob").map(({ path, size, sha }) => ({ path, size, sha1: sha }));
    },
    async () => (await json(cfg.manifest)).files.map(({ path, size, sha256 }) => ({ path, size, sha256 })),
    async () => Object.entries(window.MODPACK_MANIFEST.folders).flatMap(([folder, list]) => list.map(([name, size]) => ({ path: `${folder}/${name}`, size })))
  ];
  async function loadList() {
    for (const [i, source] of SOURCES.entries()) {
      try {
        files = group(await source());
        const [y, m, d] = window.MODPACK_MANIFEST.date.split("-");
        $("packSource").textContent = i < SOURCES.length - 1 ? "" : `GitHub зараз недоступний, тому показано збережений перелік від ${d}.${m}.${y}. Він може бути неактуальним.`;
        return;
      } catch (error) {
        console.info(`Перелік збірки, джерело ${i + 1}: ${error.message}`);
      }
    }
  }

  /* ═════════════ Папки та підсумок ═════════════ */

  const rows = cfg.folders.map((folder) => {
    const input = el("input", "switch");
    input.type = "checkbox";
    input.setAttribute("role", "switch");
    input.id = `pack-${folder.id}`;
    input.checked = true;
    input.disabled = Boolean(folder.required);
    input.setAttribute("aria-describedby", `${input.id}-note`);
    const name = el("label", "folder-name", el("span", "", folder.name), el("code", "", `${folder.id}/`));
    name.htmlFor = input.id;
    const note = el("p", folder.required ? "folder-note must" : "folder-note", folder.note);
    note.id = `${input.id}-note`;
    const size = el("p", "folder-size", "…");
    const list = el("ul", "files");
    const summary = el("summary", "", "Показати файли");
    const details = el("details", "", summary, list);
    details.addEventListener("toggle", () => { summary.textContent = details.open ? "Сховати файли" : "Показати файли"; });
    input.addEventListener("change", renderTotal);
    $("folders").append(el("li", "folder", input, el("div", "", name, note), size, details));
    return { folder, input, size, list };
  });

  /** Обов'язкова папка входить до архіву завжди, хай що робить тумблер. */
  const chosen = () => rows.filter(({ folder, input }) => folder.required || input.checked).map(({ folder }) => folder.id);

  function renderList() {
    for (const { folder, size, list } of rows) {
      const own = files[folder.id];
      size.replaceChildren(filesText(own.length), el("span", "", sizeText(total(own))));
      list.replaceChildren(...own.map((file) => el("li", "", el("span", "", file.path.slice(folder.id.length + 1)), el("small", "", sizeText(file.size)))));
    }
  }
  function renderTotal() {
    const list = files ? chosen().flatMap((id) => files[id]) : [];
    $("packTotal").textContent = files ? `${filesText(list.length)}, ${sizeText(total(list))}` : "Отримую перелік файлів…";
    $("packGo").disabled = !files || Boolean(job);
  }

  /* ═════════════ Завантаження ═════════════ */

  const hex = (buffer) => [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  /** Чи збігається вміст із переліком. SHA-1 у GitHub рахується разом із заголовком git-об'єкта. */
  async function matches(file, bytes) {
    if (!file.sha1 && !file.sha256) return true; // резервний перелік: файл могли оновити
    if (bytes.length !== file.size) return false;
    if (!globalThis.crypto?.subtle) return true; // сторінку відкрито без HTTPS
    if (file.sha256) return hex(await crypto.subtle.digest("SHA-256", bytes)) === file.sha256;
    const head = new TextEncoder().encode(`blob ${bytes.length}\0`);
    const object = new Uint8Array(head.length + bytes.length);
    object.set(head);
    object.set(bytes, head.length);
    return hex(await crypto.subtle.digest("SHA-1", object)) === file.sha1;
  }

  /** @param {(bytes: number) => void} onBytes скільки ще байтів отримано (від'ємне число — спроба зірвалася) */
  async function download(file, signal, onBytes) {
    const url = cfg.raw + file.path.split("/").map(encodeURIComponent).join("/");
    let reason = "";
    for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
      let got = 0;
      const stall = new AbortController();
      let timer = 0;
      const alive = () => {
        clearTimeout(timer);
        timer = setTimeout(() => stall.abort(), STALL_MS);
      };
      try {
        alive();
        // Повторна спроба минає кеш браузера: у ньому могла лишитися попередня версія файла.
        const response = await fetch(url, { signal: AbortSignal.any([signal, stall.signal]), cache: attempt === 1 ? "default" : "reload" });
        if (!response.ok) throw new Error(`GitHub відповів ${response.status}`);
        const parts = [];
        for (const reader = response.body.getReader(); ;) {
          const { done, value } = await reader.read();
          if (done) break;
          alive();
          parts.push(value);
          got += value.length;
          onBytes(value.length);
        }
        clearTimeout(timer);
        const bytes = new Uint8Array(got);
        let offset = 0;
        for (const part of parts) {
          bytes.set(part, offset);
          offset += part.length;
        }
        if (await matches(file, bytes)) return bytes;
        throw new Error("вміст не збігається з контрольною сумою");
      } catch (error) {
        clearTimeout(timer);
        if (signal.aborted) throw error;
        reason = stall.signal.aborted ? "з'єднання зависло" : error instanceof TypeError ? "немає зв'язку" : error.message;
        onBytes(-got);
        if (attempt < ATTEMPTS) await new Promise((resolve) => setTimeout(resolve, 800 * attempt));
      }
    }
    throw new Error(`Не вдалося завантажити ${file.path}: ${reason}. Спробуйте ще раз за кілька хвилин.`);
  }

  /** JSZip потрібен лише тим, хто натиснув кнопку, тому вантажиться тоді ж. */
  function loadZip() {
    if (window.JSZip) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const fail = () => { script.remove(); reject(new Error("Не вдалося завантажити JSZip. Перевірте з'єднання й спробуйте ще раз.")); };
      const timer = setTimeout(fail, STALL_MS);
      script.src = cfg.jszip;
      script.onload = () => { clearTimeout(timer); resolve(); };
      script.onerror = () => { clearTimeout(timer); fail(); };
      document.head.append(script);
    });
  }

  function progress(share, text) {
    $("packBar").value = share;
    $("packStep").textContent = text;
  }
  function say(text, bad = false) {
    $("packStatus").textContent = text;
    $("packStatus").classList.toggle("bad", bad);
  }

  async function build() {
    if (job || !files) return;
    const abort = job = new AbortController();
    const folders = chosen();
    const list = folders.flatMap((id) => files[id]);
    const size = total(list);
    for (const { input } of rows) input.disabled = true;
    $("packWork").hidden = false;
    say("Завантажую файли.");
    progress(0, "Починаю…");
    renderTotal();
    $("packStop").focus();
    try {
      await loadZip();
      const zip = new window.JSZip();
      // BOM і CRLF: щоб українські літери правильно показав навіть старий «Блокнот».
      const date = new Date().toLocaleDateString("uk", { day: "2-digit", month: "2-digit", year: "numeric" });
      zip.file("README.txt", `\uFEFF${cfg.readme.join("\n").replaceAll("{date}", date).replaceAll("\n", "\r\n")}\r\n`);
      for (const id of folders) zip.folder(id);

      let got = 0;
      let ready = 0;
      const show = () => progress(size ? Math.min(1, got / size) * 0.95 : 0, `${ready} з ${list.length} файлів, ${sizeText(got)} з ${sizeText(size)}`);
      const queue = [...list].sort((a, b) => b.size - a.size);
      const worker = async () => {
        for (let file; (file = queue.shift());) {
          const bytes = await download(file, abort.signal, (n) => { got += n; show(); });
          zip.file(file.path, bytes);
          ready++;
          show();
        }
      };
      await Promise.all(Array.from({ length: PARALLEL }, worker));

      say("Пакую архів.");
      // .jar і .zip уже стиснуті, тож повторне стиснення лише забрало б час.
      const blob = await zip.generateAsync({ type: "blob", compression: "STORE", streamFiles: true }, ({ percent }) => progress(0.95 + percent / 2000, "Пакую архів…"));
      if (abort.signal.aborted) throw new DOMException("", "AbortError");
      const link = el("a");
      link.href = URL.createObjectURL(blob);
      link.download = cfg.file;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
      say(`Готово: ${cfg.file}, ${sizeText(blob.size)}. Далі відкрийте README.txt в архіві.`);
    } catch (error) {
      const stopped = abort.signal.aborted;
      abort.abort(); // зупиняє решту паралельних завантажень
      console.info(error);
      say(stopped ? "Завантаження скасовано." : error instanceof RangeError ? "Браузеру забракло пам'яті. Спробуйте на комп'ютері." : error.message, !stopped);
    } finally {
      job = null;
      for (const { folder, input } of rows) input.disabled = Boolean(folder.required);
      const focused = document.activeElement === $("packStop");
      $("packWork").hidden = true;
      renderTotal();
      if (focused) $("packGo").focus();
    }
  }
  $("packGo").addEventListener("click", build);
  $("packStop").addEventListener("click", () => job?.abort());

  renderTotal();
  loadList().then(() => {
    if (files) renderList();
    else say("Не вдалося отримати перелік файлів. Оновіть сторінку.", true);
    renderTotal();
  });
})();
