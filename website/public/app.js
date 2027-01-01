const $ = (selector) => document.querySelector(selector);
const repo = "https://github.com/wrestle-R/Mbappe-Special";
const toolsRepo = "https://github.com/wrestle-R/Agent-Tools";

const query = $("#query"),
  dialog = $("#guide"),
  reducedMotion = matchMedia("(prefers-reduced-motion: reduce)"),
  panel = $("#panel"),
  results = $("#results"),
  detail = document.createElement("section");
detail.id = "detail";
let active,
  category = "All skills",
  visible = skills;
const escapeText = (text) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const external = (url, label) =>
  `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;
const tool = (s) => s.category === "Agent Tools";
const versionNote = (skill) =>
  skill.author === "mattpocock"
    ? "The command installs Matt Pocock’s original. The ZIP includes this collection’s edits."
    : "";
const setup = (s, label = `Set up the ${s.title} CLI or MCP server`) =>
  external(toolsRepo + "/tree/main/" + s.title, label);

for (const target of document.querySelectorAll("[data-icon]"))
  target.innerHTML = icon(target.dataset.icon);
function formatCommand(text) {
  // Keep each slug intact when its flag needs a separate line.
  return escapeText(text)
    .replace(/(\S+\/\S+)/, "<span>$1</span>")
    .replace(/--skill (.+)$/, "<span>--skill <span>$1</span></span>");
}
// Reserve the larger label so copy feedback never shifts nearby controls.
const copyLabel = (text) =>
  `<span class="copy-label" aria-hidden="true"><span>${text}</span><span>Copied</span></span>`;
function command(skill) {
  const text = installCommand(skill);
  return `<button class="command" data-copy="${text}" aria-label="Copy install command" title="Copy install command">
    ${icon("terminal")}<code>${formatCommand(text)}</code><span class="copy-symbol">${icon("copy", 16)}${copyLabel("Copy")}</span></button>`;
}
function mount(title, content) {
  panel.innerHTML = `
    <div class="dialog-heading">
      <h2 id="dialog-title">${title}</h2>
      <button id="close" aria-label="Close">${icon("x", 20)}</button>
    </div>
    ${content}`;
  if (!dialog.open) dialog.showModal();
  $("#close").onclick = () => dialog.close();
}
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

async function copy(button) {
  // Keep keyboard focus on the control while it shows confirmation.
  if (button.hasAttribute("aria-disabled")) return;
  button.setAttribute("aria-disabled", "true");
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
  } catch {
    button.removeAttribute("aria-disabled");
    window.prompt("Copy this text", button.dataset.copy);
    return;
  }
  const symbol =
    button.querySelector(".copy-symbol svg") || button.querySelector("svg");
  const original = symbol.innerHTML;
  symbol.innerHTML = shapes.check;
  button.classList.add("copied");

  // Only the live region inside the dialog is available while it is modal.
  const status = dialog.open ? $("#guide-status") : $("#copy-status");
  const announcement = document.createTextNode(
    button.id === "permalink"
      ? "Link copied"
      : button.dataset.copy.startsWith("npx")
        ? "Install command copied"
        : "Prompt copied",
  );
  status.replaceChildren(announcement);
  setTimeout(() => {
    announcement.remove();
    symbol.innerHTML = original;
    button.classList.remove("copied");
    button.removeAttribute("aria-disabled");
  }, 1600);
}
function demo(id) {
  if (id === "varte")
    return `<div class="sample">
    <div class="sample-head">Saved files <span>example/store</span></div>
    ${[
      ["api/.env.production", "v3", "Latest version · DATABASE_URL"],
      ["worker/.env", "v2", "Earlier version · DATABASE_URL"],
    ]
      .map(
        ([path, v, note]) =>
          `<details><summary>${icon("chevron-down", 15)} ${path} <span>${v}</span></summary><p>${note}</p></details>`,
      )
      .join("")}
    </div>`;
  if (id === "limits")
    return `<div class="sample">
    <div class="sample-head">Session quota <button id="threshold" aria-expanded="false">Show all</button></div>
    ${[
      ["Studio", 7, "4:30 PM"],
      ["Personal", 72, "6:00 PM"],
      ["Build", 48, "7:15 PM"],
    ]
      .map(
        ([name, n, time]) =>
          `<div class="quota${n <= 10 ? " low" : ""}" ${n > 10 ? "hidden" : ""}>${name}<span class="bar-track" aria-hidden="true"><span style="width:${n}%"></span></span><b>${n}%</b><span>Resets ${time}</span></div>`,
      )
      .join("")}
    </div>`;
  if (id === "keyring")
    return `<div class="sample">
    <div class="sample-head">Saved tokens <span>GitHub</span></div>
    <details><summary>${icon("chevron-down", 15)} Release token <span class="mismatch">Label mismatch</span></summary><p>Label · @example-team<br>Verified owner · @example-build</p></details>
    <details><summary>${icon("chevron-down", 15)} Docs preview <span>Verified</span></summary><p>Label and owner · @example-docs</p></details>
    </div>`;
  return "";
}

function syncThemeButton(button) {
  button.innerHTML = icon(light ? "moon" : "sun", 18);
  button.title = light ? "Use dark theme" : "Use light theme";
  button.setAttribute("aria-label", button.title);
}

const colorMode = (light) => {
  document.documentElement.classList.toggle("light", light);
  $('meta[name="theme-color"]').content = getComputedStyle(
    document.documentElement,
  )
    .getPropertyValue("--bg")
    .trim();
  if (active && $("#dashboard") && !$("#dashboard").hidden) updatePreview();
  syncThemeButton($("#theme"));
  $("#sun").title = light ? "Switch to sunset" : "Switch to sunrise";
  $("#sun").setAttribute("aria-label", $("#sun").title);
};
let light = document.documentElement.classList.contains("light");
colorMode(light);
function switchTheme() {
  light = !light;
  colorMode(light);
  try {
    localStorage.setItem("theme", light ? "light" : "dark");
  } catch {}
}

// Trace the same pixel ridge at both ends so the browser can interpolate
// the two clip paths without moving or reflowing any of the content.
function horizon(offset, size, amplitude) {
  const points = ["0 100%", "100% 100%"];
  for (let x = innerWidth; x > 0; x -= size) {
    const t = x / innerWidth;
    const wave = 0.75 * Math.cos(Math.PI * t) + 0.25 * Math.sin(9 * t);
    const y = offset + size * Math.round((amplitude * wave) / size);
    const left = x - size;
    // Keep the stepped silhouette continuous as it passes over text.
    points.push(`${x}px ${y}px`, `${left}px ${y}px`);
  }
  return `polygon(evenodd,${points.join(",")})`;
}

let themeTransition;
$("#sun").onclick = $("#theme").onclick = (event) => {
  if (!event.detail || !document.startViewTransition || reducedMotion.matches) {
    themeTransition?.skipTransition();
    switchTheme();
    return;
  }
  const root = document.documentElement;
  const size = Math.max(6, Math.ceil(innerWidth / 160));
  const amplitude = Math.min(innerWidth * 0.14, innerHeight * 0.16);
  const margin = Math.ceil(amplitude) + 3 * size;
  root.style.setProperty(
    "--dusk",
    horizon(innerHeight + margin, size, amplitude),
  );
  root.style.setProperty("--dawn", horizon(-margin, size, amplitude));
  const transition = document.startViewTransition(() => {
    root.classList.add("changing-theme");
    switchTheme();
  });
  themeTransition = transition;
  transition.finished.finally(() => {
    if (transition !== themeTransition) return;
    themeTransition = null;
    root.classList.remove("changing-theme");
    root.style.removeProperty("--dusk");
    root.style.removeProperty("--dawn");
  });
};
$("#subtitle").textContent =
  `${skills.length} open-source skills for\u00a0coding\u00a0agents. Pick one to try.`;

function download(skill) {
  const label = `Download ${skill.title} ZIP from this collection`;
  return `<a class="download" href="downloads/${skill.id}.zip" download aria-label="${label}" title="${label}">${icon("download", 15)} Download ZIP</a>`;
}

function howTo() {
  const selected = active || visible[0] || skills[0];
  const options = skills
    .map(
      (s) =>
        `<option value="${s.id}" ${selected === s ? "selected" : ""}>${s.title}</option>`,
    )
    .join("");
  mount(
    "Install a skill",
    `<div class="dialog-body">
    <label for="install-skill">Choose a skill</label>
    <div class="skill-picker">
      <select id="install-skill">${options}</select>
      ${icon("chevron-down", 16)}
    </div>
    <div id="install-options"></div>
    <div class="credits">${external(repo, "Skills on GitHub")}${external(repo + "/blob/main/upstream-sources.json", "Credits")}</div>
  </div>`,
  );
  const picker = $("#install-skill");
  const update = () => {
    const skill = skills.find((s) => s.id === picker.value);
    $("#install-options").innerHTML = `
      <p>Run this command in your project’s terminal with Node.js and npm installed. Choose your coding agent when prompted.</p>
      ${command(skill)}
      ${tool(skill) ? `<p>${setup(skill)}</p>` : ""}
      <div class="install-title"><h3>Manual install</h3>${download(skill)}</div>
      <p>${versionNote(skill)} Extract the <code>${skill.id}</code> folder into your agent’s skills directory.</p>
      <p>Start a new chat and type <code>$${skill.id}</code> to use the skill.</p>`;
  };
  picker.onchange = update;
  update();
}
$("#install").onclick = howTo;
$(".skip").onclick = (event) => {
  event.preventDefault();
  query.focus({ preventScroll: true });
  window.scrollTo(0, directoryTop());
};
const categories = ["All skills", ...new Set(skills.map((s) => s.category))];
const filter = $("#category");
filter.innerHTML = categories
  .map(
    (c) =>
      `<option value="${c}">${c === "All skills" ? "All categories" : c}</option>`,
  )
  .join("");

function stickyHeight(element) {
  return getComputedStyle(element).position === "sticky"
    ? element.offsetHeight
    : 0;
}

// Use the rendered catalog boundary, including its top margin and border.
function directoryTop() {
  return (
    window.scrollY +
    $(".hero").getBoundingClientRect().bottom -
    stickyHeight($("header"))
  );
}

function listTop() {
  return stickyHeight($("header")) + stickyHeight($(".finder"));
}

// Keep the same controls beside the list title or above the full-width grid preview.
function positionInstall() {
  const actions = $(".skill-actions");
  if (results.dataset.view === "list")
    detail.previousElementSibling.append(actions);
  else detail.prepend(actions);
}
function setView(view) {
  results.dataset.view = view;
  if (active) positionInstall();
  for (const button of document.querySelectorAll("button[data-view]"))
    button.setAttribute("aria-pressed", button.dataset.view === view);
}
setView("list");
try {
  if (localStorage.getItem("view") === "grid") setView("grid");
} catch {}
$(".views").onclick = (e) => {
  const view = e.target.closest("button")?.dataset.view;
  if (!view || results.dataset.view === view) return;
  const top = listTop();
  const anchor = [...results.querySelectorAll(".entry")].find(
    (el) => el.getBoundingClientRect().bottom > top,
  );
  const before = anchor?.getBoundingClientRect().top;
  const preserve = window.scrollY > directoryTop();
  setView(view);
  if (active && detailInView) revealDetail(false);
  else if (anchor && preserve)
    window.scrollBy(0, anchor.getBoundingClientRect().top - before);
  if (e.detail && !reducedMotion.matches) {
    results.animate(
      [
        { opacity: 0.6, transform: "translateY(6px)" },
        { opacity: 1, transform: "none" },
      ],
      {
        duration: 200,
        easing: getComputedStyle(results).getPropertyValue("--ease-out"),
      },
    );
  }
  try {
    localStorage.setItem("view", view);
  } catch {}
};

function filteredSkills(scope = category) {
  const words = query.value
    .trim()
    .replace(/^\$/, "")
    .toLowerCase()
    .split(/[\s-]+/);
  return skills.filter((s) => {
    if (scope !== "All skills" && scope !== s.category) return false;
    const text = [
      s.id,
      s.title,
      authors[s.author],
      s.summary,
      s.description,
      s.prompt,
      s.category,
    ]
      .join(" ")
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

// Keep the disclosure arrow attached to the final word of wrapped titles.
function skillHeading(skill) {
  const label = skill.title.replace(
    /\S+$/,
    '<span class="title-end">$&</span>',
  );
  return `<h2>${icon(skill.symbol, 21)}<span>${label}</span></h2>`;
}

function noResults() {
  const elsewhere =
    category !== "All skills" && filteredSkills("All skills").length;
  const action = elsewhere
    ? `<button id="all-categories">Search all categories ${icon("arrow-right", 16)}</button>`
    : "<p>Try a different skill, task or author.</p>";
  return `<div class="empty">${icon("search", 26)}<h2>No matching skills</h2>${action}</div>`;
}

function render(entering = false) {
  results.classList.toggle("entering", entering);
  const narrowed = category !== "All skills" || !!query.value.trim();
  $(".result-line").hidden = !narrowed;
  $("#result-count").textContent =
    (category !== "All skills" ? category + " · " : "") +
    visible.length +
    (visible.length === 1 ? " match" : " matches");
  $(".filter").dataset.category = category;
  $("#category-label").textContent = filter.selectedOptions[0].text;
  results.innerHTML =
    visible
      .map(
        (s, index) =>
          `<article class="entry" data-category="${s.category}" style="--order:${Math.min(index, 5)}">
      <a href="#skills/${s.id}" data-id="${s.id}" aria-expanded="false">
        ${skillHeading(s)}
        <p class="summary">${s.summary}</p><p class="description">${s.description}</p>
        <span class="category">${s.category}</span>
      </a>
      <button class="quick-copy" data-copy="${installCommand(s)}" data-hint="Copy install command" aria-label="Copy install command for ${s.title}">${icon("copy", 18)}</button>
    </article>`,
      )
      .join("") || noResults();
}

history.scrollRestoration = "manual";
function savePosition(returnTo) {
  history.replaceState(
    {
      ...history.state,
      term: query.value,
      category,
      scroll: window.scrollY,
      returnTo,
    },
    "",
  );
}
function select(id) {
  if (!visible.some((s) => s.id === id)) return;
  if (!active) savePosition(id);
  const state = {
    term: query.value,
    category,
    fromList: !active || history.state?.fromList,
  };
  const url = "#skills/" + id;
  if (active) history.replaceState(state, "", url);
  else history.pushState(state, "", url);
  expand(id, true);
}

function collapse() {
  const open = results.querySelector("[aria-expanded=true][data-id]");
  open?.setAttribute("aria-expanded", "false");
  open?.removeAttribute("aria-controls");
  $(".skill-actions")?.remove();
  detail.remove();
  detail.replaceChildren();
  active = null;
  document.title = $("#headline").textContent + " · The Mbappe Special";
}

function expand(id, interactive = false, dashboard = false) {
  const trigger = results.querySelector(`[data-id="${id}"]`);
  const entry = trigger.closest(".entry");
  const pager = detail.querySelector("[data-step]:focus")?.dataset.step;
  if (active) collapse();
  active = visible.find((s) => s.id === id);
  document.title = active.title + " · The Mbappe Special";
  trigger.setAttribute("aria-expanded", "true");
  trigger.setAttribute("aria-controls", "skill-actions detail");
  detail.setAttribute("aria-label", active.title + " details");
  entry.after(detail);
  display(dashboard);
  const focus = pager && detail.querySelector(`[data-step="${pager}"]`);
  if (interactive) (focus || trigger).focus({ preventScroll: true });

  revealDetail(interactive, !interactive || !!pager);
}

// Follow a visible example when a phone rotates or the grid changes columns.
let detailInView = false;
let viewportWidth = innerWidth;
new IntersectionObserver(([entry]) => {
  detailInView = entry.isIntersecting;
}).observe(detail);
window.addEventListener("resize", () => {
  if (viewportWidth === innerWidth) return;
  viewportWidth = innerWidth;
  if (active && detailInView) revealDetail(false);
});

function revealDetail(interactive, alignTop = false) {
  const entry = detail.previousElementSibling;
  const top = listTop();
  const offset = entry.getBoundingClientRect().top - top;
  const margin = 24;
  const clipped = detail.getBoundingClientRect().bottom + margin - innerHeight;
  const dy = alignTop ? offset : Math.min(offset, Math.max(0, clipped));
  if (dy)
    window.scrollBy({
      top: dy,
      behavior:
        interactive && !reducedMotion.matches && dy > 0 && dy < innerHeight
          ? "smooth"
          : "instant",
    });
}

function route() {
  const [scope, id] = location.hash.slice(1).split("/");
  const state = history.state || {};
  // Old tool links open the category or a dashboard inside the shared catalog.
  category =
    state.category || (scope === "tools" && !id ? "Agent Tools" : "All skills");
  filter.value = category;
  query.value = state.term || "";

  if (dialog.open) dialog.close();
  if (!id && active && state.returnTo) {
    closeDetail(state.returnTo === active.id ? state.scroll : undefined);
    return;
  }
  collapse();
  visible = filteredSkills();
  render(!state.returnTo && !id);
  if (visible.some((s) => s.id === id)) {
    expand(id, false, scope === "tools");
    return;
  }
  if (state.returnTo) {
    const previous = results.querySelector(`[data-id="${state.returnTo}"]`);
    previous?.focus({ preventScroll: true });
  }
  window.scrollTo(0, state.scroll || 0);
}
function closeDetail(scroll) {
  const entry = detail.previousElementSibling;
  collapse();
  entry.querySelector("[data-id]").focus({ preventScroll: true });
  if (scroll !== undefined) window.scrollTo(0, scroll);
  const rect = entry.getBoundingClientRect();
  if (rect.top < listTop() - 1 || rect.bottom > innerHeight + 1)
    entry.scrollIntoView({ block: "center" });
}

function backToList() {
  if (history.state?.fromList) history.back();
  else {
    history.replaceState({ term: query.value, category }, "", "#skills");
    closeDetail();
  }
}
function search() {
  collapse();
  visible = filteredSkills();
  history.replaceState({ term: query.value, category }, "", "#skills");
  render();
  // The sticky finder may already be pinned while the first results are above it.
  const top = directoryTop();
  const fits =
    results.getBoundingClientRect().bottom + window.scrollY <= innerHeight;
  if (fits) window.scrollTo(0, 0);
  else if (window.scrollY > top) window.scrollTo(0, top);
}
query.oninput = search;
filter.onchange = () => {
  category = filter.value;
  search();
};
function focusSearch() {
  query.focus({ preventScroll: true });
  const bar = $(".finder").getBoundingClientRect();
  if (bar.top < stickyHeight($("header")) || bar.bottom > innerHeight)
    window.scrollTo(0, directoryTop());
}
function resetCategory() {
  filter.value = category = "All skills";
  search();
  focusSearch();
}
$("#clear").onclick = () => {
  query.value = "";
  resetCategory();
};

// Native Tab navigation does not account for the sticky toolbar.
results.addEventListener("focusin", ({ target }) => {
  if (!target.matches(":focus-visible")) return;
  const top = listTop();
  const hint =
    target.matches(".quick-copy") && matchMedia("(min-width: 1051px)").matches;
  const control = target.getBoundingClientRect();
  const card = target.closest(".entry")?.getBoundingClientRect();
  // Keep the context of a focused skill in view. Short windows only have
  // room for the control itself, or the title of a long card.
  const available = innerHeight - top;
  const bounds =
    card && card.height <= available
      ? card
      : (target.querySelector("h2") || target).getBoundingClientRect();
  const inset = Math.min(8, Math.max(0, (available - bounds.height) / 2));
  const gap = bounds.top - top;
  if (hint && control.top - top < 40)
    window.scrollBy(0, control.top - top - 40);
  else if (gap < -1) window.scrollBy(0, gap - inset);
  else if (bounds.bottom > innerHeight && bounds.height <= available)
    window.scrollBy(0, bounds.bottom - innerHeight + inset);
});

// Reserve space before loading the selected dashboard, including on direct links.
const previewHeights = {
  varte: [408, 516],
  limits: [459, 665],
  keyring: [442, 479],
};
function updatePreview() {
  const image = $("#zoom img");
  if (!image) return;
  const name = active.id + (light ? "-light" : "");
  const preview = (file) =>
    typeof DASHBOARD_FILES === "undefined"
      ? "tools/" + file
      : DASHBOARD_FILES[file];
  const [wide, narrow] = previewHeights[active.id];
  image.width = 800;
  image.height = wide;
  $("#zoom source").width = 375;
  $("#zoom source").height = narrow;
  $("#zoom source").srcset = preview(name + "-mobile.webp");
  image.src = preview(name + ".webp");
}

function rich(text) {
  return escapeText(text).replace(
    /(DATABASE_URL|@example-[a-z]+|\$[a-z-]+)/g,
    "<code>$1</code>",
  );
}
function display(dashboard) {
  const s = active;
  const install = installCommand(s);
  const note = versionNote(s);
  const source =
    repo + "/blob/main/skills/" + s.author + "/" + s.id + "/SKILL.md";

  detail.innerHTML = `
  <div class="skill-actions" id="skill-actions" role="group" aria-label="Install ${s.title}"${note ? ' aria-describedby="version-note"' : ""}>
    <button class="install-copy" data-copy="${install}" title="${install}" aria-label="Copy command to install ${s.title}">
      <span class="install-icon">${icon("terminal", 17)}</span>${copyLabel('Copy<span class="command-word"> command</span>')}
    </button>
    <button class="command-toggle" aria-label="Preview install command" title="Preview install command" aria-expanded="false" aria-controls="command-preview">${icon("chevron-down", 16)}</button>
    ${download(s)}
  </div>
  ${note ? `<p id="version-note">${note}</p>` : ""}
  <code id="command-preview" hidden>${formatCommand(install)}</code>
  <section class="example" aria-label="Usage example">
    <div class="example-bar">
      ${
        tool(s)
          ? `<div class="switcher" role="group" aria-label="Preview">
        <button data-tab="chat" aria-controls="chat" aria-pressed="true">Example</button>
        <button data-tab="dashboard" aria-controls="dashboard" aria-pressed="false">Dashboard</button>
      </div>`
          : "<h3>Example</h3>"
      }
      <button id="replay" aria-label="Replay example">${icon("rotate-ccw", 15)} Replay</button>
    </div>
    <div id="chat">
      <div class="conversation">
        <div class="prompt">
          <div class="speaker">You
            <button class="copy-prompt" data-copy="$${s.id} ${escapeText(s.prompt)}" title="Copy prompt" aria-label="Copy prompt">${icon("copy", 15)}</button>
          </div>
          <p><code>$${s.id}</code> ${rich(s.prompt)}</p>
        </div>
        <div class="response">
          <div class="speaker">Agent</div>
          <div class="typing" hidden>•••</div>
          <div id="output"><p>${rich(s.reply)}</p></div>
        </div>
      </div>
      ${demo(s.id)}
    </div>
    ${tool(s) ? `<div id="dashboard" hidden><button id="zoom" aria-label="Enlarge ${s.title} screenshot"><picture><source media="(max-width: 600px)"><img decoding="async" alt="${s.title} dashboard with fictional data"></picture></button><small>Dashboard preview with example data</small></div>` : ""}
  </section>
  <footer class="detail-footer">
    <div class="credits">
      <span>By ${authors[s.author]}</span>
      ${external(source, "Source")}
      ${tool(s) ? setup(s, "Setup") : ""}
      <button id="permalink" aria-label="Copy link to ${s.title}" title="Copy link to ${s.title}">${icon("link-2", 16)}${copyLabel("Copy link")}</button>
    </div>
  <div class="detail-nav">
    <button id="collection">${icon("chevron-down", 16)} Collapse</button>
    <div class="pager">
      ${
        visible.length > 1
          ? `<button data-step="-1" title="Previous skill" aria-label="Previous skill">${icon("chevron-left", 18)}</button>
      <span>${visible.indexOf(s) + 1} / ${visible.length}</span>
      <button data-step="1" title="Next skill" aria-label="Next skill">${icon("chevron-right", 18)}</button>`
          : ""
      }
    </div>
  </div>
  </footer>
`;
  positionInstall();
  $(".command-toggle").onclick = (event) => {
    const preview = $("#command-preview");
    preview.hidden = !preview.hidden;
    event.currentTarget.setAttribute("aria-expanded", !preview.hidden);
  };
  $("#collection").onclick = backToList;
  if (dashboard && tool(s)) showTab("dashboard");
  if ($("#threshold"))
    $("#threshold").onclick = (event) => {
      const expand = event.target.getAttribute("aria-expanded") === "false";
      event.target.setAttribute("aria-expanded", expand);
      event.target.textContent = expand ? "10% or less" : "Show all";
      document.querySelectorAll(".quota").forEach((row, i) => {
        if (i) row.hidden = !expand;
      });
    };
  if ($("#zoom"))
    $("#zoom").onclick = () => {
      mount(
        `${s.title}<span class="dashboard-label"> dashboard</span>`,
        `<div class="zoom-scroll" tabindex="0" role="region" aria-labelledby="dialog-title">
          <img class="enlarged" src="${$("#zoom img").currentSrc}" alt="${s.title} dashboard with fictional data">
        </div>
        <p class="pan-hint">Scroll up, down or sideways</p>`,
      );
      const image = $(".enlarged");
      const viewport = $(".zoom-scroll");
      const revealRecord = () => {
        // All three mobile screenshots start their first record at y=162.
        if (image.naturalWidth !== 375) return;
        const firstRecord = (162 * image.offsetWidth) / image.naturalWidth;
        if (viewport.clientHeight < firstRecord) viewport.scrollTop = firstRecord;
      };
      if (image.complete) revealRecord();
      else image.addEventListener("load", revealRecord, { once: true });
    };
}
function showTab(name) {
  const chat = name === "chat";
  if (!chat) updatePreview();
  document
    .querySelectorAll("[data-tab]")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.tab === name));
  $("#chat").hidden = !chat;
  $("#replay").hidden = !chat;
  if ($("#dashboard")) $("#dashboard").hidden = chat;
}
function step(n) {
  if (!active || visible.length <= 1) return;
  select(
    visible[(visible.indexOf(active) + n + visible.length) % visible.length].id,
  );
}
async function replay() {
  const button = $("#replay"),
    output = $("#output"),
    dots = $(".typing"),
    answer = output.querySelector("p");
  const words = active.reply.split(" ");
  const text = answer.innerHTML;
  const sample = $("#chat .sample");
  const response = output.parentElement;
  response.style.minHeight = response.getBoundingClientRect().height + "px";
  if (sample) sample.inert = true;
  output.hidden = true;
  dots.hidden = false;
  button.disabled = true;
  await new Promise((resolve) => setTimeout(resolve, 420));
  dots.hidden = true;
  output.hidden = false;

  if (!reducedMotion.matches) {
    answer.textContent = "";
    for (const word of words) {
      if (!output.isConnected) return;
      answer.textContent += word + " ";
      await new Promise((resolve) => setTimeout(resolve, 42));
    }
  }
  answer.innerHTML = text;
  if (sample) sample.inert = false;
  response.style.minHeight = "";
  button.disabled = false;
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("a,button");
  if (!btn) return;
  const data = btn.dataset;
  if (btn.id === "all-categories") resetCategory();
  if (btn.id === "permalink") {
    const scope = tool(active) && !$("#dashboard").hidden ? "tools" : "skills";
    data.copy = new URL("#" + scope + "/" + active.id, location.href).href;
  }
  if (data.copy) copy(btn);
  if (data.id && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
  if (data.id) {
    e.preventDefault();
    if (data.id === active?.id) backToList();
    else select(data.id);
  }
  if (data.tab) {
    showTab(data.tab);
    revealDetail(true);
  }
  if (btn.id === "replay") replay();
  if (data.step) step(Number(data.step));
});
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || dialog.open || e.target === filter)
    return;
  if (
    active &&
    (detail.contains(e.target) ||
      e.target.closest(".skill-actions") ||
      e.target.closest("[aria-expanded=true]") ||
      e.target === document.body) &&
    ["ArrowRight", "ArrowLeft"].includes(e.key)
  ) {
    e.preventDefault();
    return step(e.key === "ArrowRight" ? 1 : -1);
  }
  if (e.key === " " && e.target.matches("[data-id]")) {
    e.preventDefault();
    if (!e.repeat) e.target.click();
    return;
  }
  if (e.key === "/" && e.target !== query) {
    e.preventDefault();
    focusSearch();
  }
  if (e.key === "Escape") {
    if (active && e.target !== query) return backToList();
    if (e.target === query) {
      if (query.value) {
        query.value = "";
        search();
      } else query.blur();
    }
  }
  if (e.key === "Enter" && e.target === query && visible.length) {
    // Firefox can otherwise activate the newly focused link a second time.
    e.preventDefault();
    query.blur();
    select(visible[0].id);
  }
  if (e.key.startsWith("Arrow")) {
    const item = e.target.closest("[data-id]");
    if (!item && !(e.target === query && e.key === "ArrowDown")) return;
    const links = [...results.querySelectorAll("[data-id]")];
    const columns =
      getComputedStyle(results).gridTemplateColumns.split(" ").length;
    const delta = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: columns,
      ArrowUp: -columns,
    };
    const i = item ? links.indexOf(item) + delta[e.key] : 0;
    e.preventDefault();
    if (i < 0) focusSearch();
    else links[i]?.focus({ preventScroll: true });
  }
});
window.addEventListener("popstate", route);
route();

const updateHeader = () =>
  document.body.classList.toggle("scrolled", window.scrollY > 12);
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();
