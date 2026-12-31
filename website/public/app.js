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
const tools = skills.filter((s) => s.category === "Agent Tools");
let active,
  section = "skills",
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
const setup = (s) =>
  external(
    toolsRepo + "/tree/main/" + s.title,
    `Set up the ${s.title} CLI or MCP server`,
  );

for (const target of document.querySelectorAll("[data-icon]"))
  target.innerHTML = icon(target.dataset.icon);
function command(skill) {
  const text = installCommand(skill);
  // Keep the repository and skill flag intact when the command wraps.
  const code = text
    .replace(/(\S+\/\S+)/, "<span>$1</span>")
    .replace(/(--skill .+)$/, '<span class="option">$1</span>');
  return `<button class="command" data-copy="${text}" aria-label="Copy install command" title="Copy install command">
    ${icon("terminal")}<code>${code}</code><span class="copy-symbol">${icon("copy", 16)}<span>Copy</span></span></button>`;
}
function mount(content) {
  panel.innerHTML =
    `<button id="close" aria-label="Close">${icon("x", 20)}</button>` + content;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $("#close").onclick = () => dialog.close();
}
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

async function copy(button) {
  const link = button.id === "permalink";
  const feedback = button.querySelector(".copy-symbol") || button;
  const original = feedback.innerHTML;
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    feedback.innerHTML =
      icon("check", 16) +
      (link
        ? "Copied"
        : button.matches(".command")
          ? "<span>Copied</span>"
          : "");
    const toast = document.createElement("span");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.textContent = link
      ? "Link copied"
      : button.dataset.copy.startsWith("npx")
        ? "Install command copied"
        : "Prompt copied";
    const parent = dialog.open ? dialog : document.body;
    parent.querySelector(".toast")?.remove();
    parent.append(toast);
    setTimeout(() => toast.remove(), 1600);
    button.classList.add("copied");
    button.disabled = true;
    setTimeout(() => {
      feedback.innerHTML = original;
      button.classList.remove("copied");
      button.disabled = false;
    }, 1600);
  } catch {
    window.prompt("Copy this text", button.dataset.copy);
  }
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
    points.push(`${x}px ${y}px`);
    // A detached square on alternate columns echoes the pixel art.
    if (Math.round(x / size) % 2) {
      points.push(
        `${x}px ${y - 2 * size}px`,
        `${left}px ${y - 2 * size}px`,
        `${left}px ${y - size}px`,
        `${x}px ${y - size}px`,
        `${x}px ${y}px`,
      );
    }
    points.push(`${left}px ${y}px`);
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
$("#all-count").textContent = skills.length;
$("#tool-count").textContent = tools.length;

function download(skill) {
  const label = `Download ${skill.title} ZIP from this collection`;
  return `<a class="download" href="downloads/${skill.id}.zip" download aria-label="${label}" title="${label}">${icon("download", 15)} Download ZIP</a>`;
}

function howTo() {
  const choices = section === "tools" ? tools : skills;
  const selected = active || visible[0] || choices[0];
  const options = choices
    .map(
      (s) =>
        `<option value="${s.id}" ${selected === s ? "selected" : ""}>${s.title}</option>`,
    )
    .join("");
  mount(`<h2 id="dialog-title">Install a skill</h2>
    <label for="install-skill">Choose a skill</label>
    <select id="install-skill">${options}</select>
    <div id="install-options"></div>
    <div class="credits">${external(repo, "Skills on GitHub")}${external(repo + "/blob/main/upstream-sources.json", "Credits")}</div>`);
  const picker = $("#install-skill");
  const update = () => {
    const skill = choices.find((s) => s.id === picker.value);
    $("#install-options").innerHTML = `
      <p>Run this command in your project’s terminal with Node.js and npm installed. Choose your coding agent when prompted.</p>
      ${command(skill)}
      ${tool(skill) ? `<p>${setup(skill)}.</p>` : ""}
      <div class="install-title"><h3>Manual install</h3>${download(skill)}</div>
      <p>${skill.author === "mattpocock" ? "The command installs Matt Pocock’s original. The ZIP includes this collection’s changes. " : ""}Extract the <code>${skill.id}</code> folder into your agent’s skills directory.</p>
      <p>Start a new chat and type <code>$${skill.id}</code> to use the skill.</p>`;
  };
  picker.onchange = update;
  update();
}
$("#install").onclick = howTo;
$("#tool-setup").onclick = () =>
  mount(`<h2 id="dialog-title">Set up Agent Tools</h2>
  <p>Choose a tool and follow its setup instructions to connect the CLI or MCP server to T3 Code.</p>
  <div class="tool-links">${tools.map((s) => external(toolsRepo + "/tree/main/" + s.title, `<strong>${s.title}</strong><span>${s.summary}</span>`)).join("")}</div>
  <p>Then install the matching skill so you can use the tool in a chat.</p>`);
$(".skip").onclick = (event) => {
  event.preventDefault();
  query.focus({ preventScroll: true });
  $(".finder").scrollIntoView();
};
const categories = ["All skills", ...new Set(skills.map((s) => s.category))];
const filter = $("#category");
filter.innerHTML = categories
  .map(
    (c) =>
      `<option value="${c}">${c === "All skills" ? "All categories" : c}</option>`,
  )
  .join("");

// Use the rendered catalog boundary, including its top margin and border.
function directoryTop() {
  return (
    window.scrollY +
    $(".hero").getBoundingClientRect().bottom -
    $("header").offsetHeight
  );
}

function listTop() {
  return Math.max(
    $("header").offsetHeight,
    $(".finder").getBoundingClientRect().bottom,
  );
}

function setView(view) {
  results.dataset.view = view;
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

function filteredSkills() {
  const words = query.value
    .trim()
    .replace(/^\$/, "")
    .toLowerCase()
    .split(/[\s-]+/);
  return skills.filter((s) => {
    if (category !== "All skills" && category !== s.category) return false;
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

function render(entering = false) {
  results.classList.toggle("entering", entering);
  const narrowed =
    (section === "skills" && category !== "All skills") || !!query.value.trim();
  $(".result-line").hidden = !narrowed;
  $("#result-count").textContent =
    (category !== "All skills" && section === "skills"
      ? category + " · "
      : "") +
    visible.length +
    (visible.length === 1 ? " match" : " matches");
  $(".filter").classList.toggle("applied", category !== "All skills");
  $("#category-label").textContent = filter.selectedOptions[0].text;
  results.innerHTML =
    visible
      .map(
        (s, index) =>
          `<article class="entry" style="--order:${Math.min(index, 5)}">
      <a href="#${section}/${s.id}" data-id="${s.id}" aria-expanded="false">
        <h2>${s.title}</h2>
        <p class="summary">${s.summary}</p><p class="description">${s.description}</p>
        <span class="category" data-category="${s.category}">${s.category}</span>
      </a>
      <button class="quick-copy" data-copy="${installCommand(s)}" data-hint="Copy install command" aria-label="Copy install command for ${s.title}">${icon("copy", 17)}</button>
    </article>`,
      )
      .join("") ||
    '<div class="empty"><h2>No results</h2><p>Try a different skill, task or author.</p></div>';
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
  const url = "#" + section + "/" + id;
  if (active) history.replaceState(state, "", url);
  else history.pushState(state, "", url);
  expand(id, true);
}

function collapse() {
  const open = results.querySelector("[aria-expanded=true][data-id]");
  open?.setAttribute("aria-expanded", "false");
  open?.removeAttribute("aria-controls");
  detail.remove();
  detail.replaceChildren();
  active = null;
  document.title = $("#headline").textContent + " · The Mbappe Special";
}

function expand(id, interactive = false) {
  const trigger = results.querySelector(`[data-id="${id}"]`);
  const entry = trigger.closest(".entry");
  const pager = detail.querySelector("[data-step]:focus")?.dataset.step;
  if (active) collapse();
  active = visible.find((s) => s.id === id);
  document.title = active.title + " · The Mbappe Special";
  trigger.setAttribute("aria-expanded", "true");
  trigger.setAttribute("aria-controls", detail.id);
  detail.setAttribute("aria-label", active.title + " details");
  entry.after(detail);
  display();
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
  const finder = $(".finder");
  const top =
    $("header").offsetHeight +
    (getComputedStyle(finder).position === "sticky" ? finder.offsetHeight : 0);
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
  const isTools = scope === "tools";
  const switching = isTools !== (section === "tools");
  section = isTools ? "tools" : "skills";
  category = isTools ? "Agent Tools" : state.category || "All skills";
  filter.value = category;
  query.value = state.term || "";
  query.placeholder = isTools ? "Search tools" : "Search skills";
  query.setAttribute("aria-label", query.placeholder);
  $(".filter").hidden = isTools;
  $("#headline").textContent = isTools ? "Agent Tools" : "Agent Skills";
  $("#subtitle").textContent = isTools
    ? "Local tools for T3 Code, with dashboards and example chats."
    : `${skills.length} open-source skills for coding agents. Pick one to try.`;
  $("#tool-setup").hidden = !isTools;
  $(".github").href = isTools ? toolsRepo : repo;
  for (const link of document.querySelectorAll("[data-section]")) {
    if (link.dataset.section === section)
      link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }

  if (dialog.open) dialog.close();
  if (!id && active && state.returnTo && !switching) {
    closeDetail(state.returnTo === active.id ? state.scroll : undefined);
    return;
  }
  collapse();
  visible = filteredSkills();
  render(!state.returnTo && !id);
  if (visible.some((s) => s.id === id)) {
    expand(id);
    return;
  }
  if (state.returnTo) {
    const previous = results.querySelector(`[data-id="${state.returnTo}"]`);
    previous?.focus({ preventScroll: true });
  }
  if (switching && !reducedMotion.matches && !state.returnTo) {
    $("#headline").animate(
      [
        { opacity: 0.25, transform: "translateY(6px)" },
        { opacity: 1, transform: "none" },
      ],
      {
        duration: 200,
        easing: getComputedStyle(results).getPropertyValue("--ease-out"),
      },
    );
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
    history.replaceState({ term: query.value, category }, "", "#" + section);
    closeDetail();
  }
}
function search() {
  collapse();
  visible = filteredSkills();
  history.replaceState({ term: query.value, category }, "", "#" + section);
  render();
  if (window.scrollY > directoryTop()) $(".finder").scrollIntoView();
}
query.oninput = search;
filter.onchange = () => {
  category = filter.value;
  search();
};
$("#clear").onclick = () => {
  query.value = "";
  filter.value = category = section === "tools" ? "Agent Tools" : "All skills";
  search();
  query.focus({ preventScroll: true });
};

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
function display() {
  const s = active;
  const source =
    repo + "/blob/main/skills/" + s.author + "/" + s.id + "/SKILL.md";

  detail.innerHTML = `
  <div class="detail-body">
    <section class="quick-install" aria-label="Install ${s.title}">
      <p class="detail-description">${s.description}</p>
      <div class="install-title"><h3>Install</h3>${download(s)}</div>
      ${command(s)}
      ${tool(s) ? `<div class="needs">${icon("book-open", 15)} ${setup(s)}</div>` : ""}
    </section>
    <section class="example" aria-label="Usage example">
      <div class="example-bar">
        ${
          tool(s)
            ? `<div class="switcher">
          <button data-tab="chat" aria-pressed="true">Example</button>
          <button data-tab="dashboard" aria-pressed="false">Dashboard</button>
        </div>`
            : "<h3>Example</h3>"
        }
        <button id="replay" title="Replay example" aria-label="Replay example">${icon("rotate-ccw", 15)} Replay</button>
      </div>
  <div id="chat">
    <div class="prompt">
      <span class="sr-only">You</span>
      <p><code>$${s.id}</code> ${rich(s.prompt)}</p>
      <button class="copy-prompt" data-copy="$${s.id} ${escapeText(s.prompt)}" title="Copy prompt" aria-label="Copy prompt">${icon("copy", 16)}</button>
    </div>
    <div class="response">
      <div class="speaker">${icon("terminal", 16)}<span class="sr-only">Agent</span></div>
      <div class="typing" hidden>•••</div>
      <div id="output"><p>${rich(s.reply)}</p>${demo(s.id)}</div>
    </div>
  </div>
  ${tool(s) ? `<div id="dashboard" hidden><button id="zoom" aria-label="Enlarge ${s.title} screenshot"><picture><source media="(max-width: 600px)"><img decoding="async" alt="${s.title} dashboard with fictional data"></picture></button><small>Dashboard preview with example data</small></div>` : ""}
  </section>
  </div>
  <footer class="detail-footer">
    <div class="credits">
      <span>By ${authors[s.author]}</span>
      ${external(source, "Source")}
      <button id="permalink" aria-label="Copy link to ${s.title}" title="Copy link to ${s.title}">${icon("link-2", 16)} Copy link</button>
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
  $("#collection").onclick = backToList;
  if (section === "tools") showTab("dashboard");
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
    $("#zoom").onclick = () =>
      mount(
        `<h2 id="dialog-title">${s.title} dashboard</h2><div class="zoom-scroll"><img class="enlarged" src="${$("#zoom img").currentSrc}" alt="${s.title} dashboard with fictional data"></div>`,
      );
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
  const sample = output.querySelector(".sample");
  const response = output.parentElement;
  response.style.minHeight = response.getBoundingClientRect().height + "px";
  if (sample) sample.hidden = true;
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
  if (sample) sample.hidden = false;
  response.style.minHeight = "";
  button.disabled = false;
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("a,button");
  if (!btn) return;
  const data = btn.dataset;
  if (btn.id === "permalink") {
    const scope = tool(active) && !$("#dashboard").hidden ? "tools" : "skills";
    data.copy = new URL("#" + scope + "/" + active.id, location.href).href;
  }
  if (data.copy) copy(btn);
  if (
    (data.id || data.section) &&
    (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
  )
    return;
  if (data.id) {
    e.preventDefault();
    if (data.id === active?.id) backToList();
    else select(data.id);
  }
  if (data.section) {
    e.preventDefault();
    savePosition();
    const scroll = Math.min(window.scrollY, directoryTop());
    history.pushState({ scroll }, "", "#" + data.section);
    route();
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
    query.focus();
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
    if (i < 0) query.focus();
    else if (links[i]) {
      links[i].focus({ preventScroll: true });
      const row = links[i].closest(".entry");
      const bounds = row.getBoundingClientRect();
      const top = listTop();
      if (bounds.top < top) window.scrollBy(0, bounds.top - top);
      else if (bounds.bottom > innerHeight)
        window.scrollBy(0, bounds.bottom - innerHeight);
    }
  }
});
window.addEventListener("popstate", route);
route();

const updateHeader = () =>
  document.body.classList.toggle("scrolled", window.scrollY > 12);
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();
