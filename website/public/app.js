const $ = (selector) => document.querySelector(selector);
const repo = "https://github.com/wrestle-R/Mbappe-Special";
const toolsRepo = "https://github.com/wrestle-R/Agent-Tools";

const query = $("#query"),
  dialog = $("dialog"),
  panel = $("#panel"),
  results = $("#results"),
  detail = $("#detail");
const tools = skills.filter((s) => s.category === "Agent Tools");
let active = skills[0],
  section = "skills",
  category = "All skills",
  visible = skills;
const mobile = matchMedia("(max-width: 760px)");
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
  external(toolsRepo + "/tree/main/" + s.title, "Set up " + s.title);

for (const target of document.querySelectorAll("[data-icon]"))
  target.innerHTML = icon(target.dataset.icon);
function command(skill) {
  const text = installCommand(skill);
  // Keep the repository and skill flag intact when the command wraps.
  const code = text
    .replace(/(\S+\/\S+)/, "<span>$1</span>")
    .replace(/(--skill .+)$/, '<span class="option">$1</span>');
  return `<button class="command" data-copy="${text}" aria-label="Copy install command" title="Copy install command">
    ${icon("terminal")}<code>${code}</code><span class="short-label">Copy install command</span><span class="copy-symbol">${icon("copy", 16)}<span>Copy</span></span></button>`;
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
      (link ? "Copied" : feedback === button ? "" : "<span>Copied</span>");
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

const colorMode = (light) => {
  document.documentElement.classList.toggle("light", light);
  $('meta[name="theme-color"]').content = getComputedStyle(
    document.documentElement,
  )
    .getPropertyValue("--bg")
    .trim();
  if (!detail.hidden && $("#dashboard") && !$("#dashboard").hidden)
    updatePreview();
  $("#theme").innerHTML = icon(light ? "moon" : "sun", 18);
  $("#theme").setAttribute(
    "aria-label",
    light ? "Use dark theme" : "Use light theme",
  );
};
let light = document.documentElement.classList.contains("light");
colorMode(light);
$("#theme").onclick = () => {
  light = !light;
  colorMode(light);
  try {
    localStorage.setItem("theme", light ? "light" : "dark");
  } catch {}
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
$(".skip").onclick = (event) => {
  event.preventDefault();
  detail.focus({ preventScroll: true });
  window.scrollTo(0, 0);
};
const categories = ["All skills", ...new Set(skills.map((s) => s.category))];
const filter = $("#category");
const isDetail = () => location.hash === "#" + section + "/" + active?.id;
filter.innerHTML = categories.map((c) => `<option>${c}</option>`).join("");

function filteredSkills() {
  const words = query.value
    .trim()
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

function layout() {
  const reading = mobile.matches && isDetail();
  document.body.classList.toggle("reading", !!reading);
  detail.hidden = mobile.matches && !reading;
  $("#index").hidden = !!reading;
  $(".skip").hidden = mobile.matches;
  document.title =
    !detail.hidden && active
      ? active.title + " · The Mbappe Special"
      : "The Mbappe Special · " +
        (section === "tools" ? "Agent Tools" : "Skills");
}

function render(preferredId) {
  visible = filteredSkills();
  active = visible.find((s) => s.id === preferredId) || visible[0];
  const narrowed =
    (section === "skills" && category !== "All skills") || !!query.value.trim();
  $(".result-line").hidden = !narrowed;
  const label = section === "tools" ? "tools" : category.toLowerCase();
  $("#result-count").textContent =
    (category !== "All skills" && section === "skills"
      ? category + " · "
      : "") +
    visible.length +
    (visible.length === 1 ? " match" : " matches");
  $(".filter").classList.toggle("applied", category !== "All skills");
  query.placeholder =
    section === "tools"
      ? "Search tools"
      : category === "All skills"
        ? "Search skills"
        : "Search " + label;
  query.setAttribute("aria-label", query.placeholder);
  results.innerHTML =
    visible
      .map(
        (s) =>
          `<a class="entry" href="#${section}/${s.id}" data-id="${s.id}" aria-current="${s === active}">
    <span class="glyph">${icon(s.symbol, 19)}</span><span><b>${s.title}</b><small>${s.summary}</small></span>${icon("chevron-right", 16)}</a>`,
      )
      .join("") || '<p class="empty">No matches. Try another name or task.</p>';
  results.scrollTop = 0;
  layout();
  display();
}

function keepVisible() {
  if (mobile.matches) return;
  const item = results.querySelector("[aria-current=true]");
  if (!item) return;
  const rect = item.getBoundingClientRect(),
    box = results.getBoundingClientRect();
  if (rect.bottom > box.bottom)
    results.scrollTop += rect.bottom - box.bottom + 4;
  if (rect.top < box.top) results.scrollTop += rect.top - box.top - 4;
}

// Keep the search private to the current history entry. Shared URLs need only the skill ID.
history.scrollRestoration = "manual";
function savePosition(returnTo) {
  const state = {
    ...history.state,
    term: query.value,
    category,
    scroll: window.scrollY,
    list: results.scrollTop,
    returnTo,
  };
  history.replaceState(state, "");
}
function select(id) {
  const next = visible.find((s) => s.id === id);
  if (!next) return;
  const url = "#" + section + "/" + id;
  if (location.hash !== url) {
    const fromList = mobile.matches && !isDetail();
    savePosition(id);
    const state = {
      term: query.value,
      category,
      scroll: 0,
      list: results.scrollTop,
      fromList: fromList || history.state?.fromList,
    };
    if (mobile.matches && !fromList) history.replaceState(state, "", url);
    else history.pushState(state, "", url);
  }
  active = next;
  for (const entry of results.children)
    entry.setAttribute("aria-current", entry.dataset.id === id);
  layout();
  display();
  keepVisible();
  window.scrollTo(0, 0);
  if (mobile.matches) $("h1").focus({ preventScroll: true });
}
function route() {
  const [scope, id] = location.hash.slice(1).split("/");
  const state = history.state || {};
  section = scope === "tools" ? "tools" : "skills";
  category =
    section === "tools" ? "Agent Tools" : state.category || "All skills";
  filter.value = category;
  query.value = state.term || "";
  $(".filter").hidden = section === "tools";
  $("#back-label").textContent = section === "tools" ? "Agent Tools" : "Skills";
  $(".github").href = section === "tools" ? toolsRepo : repo;
  for (const link of document.querySelectorAll("[data-section]")) {
    if (link.dataset.section === section)
      link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  render(id);
  results.scrollTop = state.list || 0;
  if (!state.list) keepVisible();
  if (mobile.matches && !isDetail() && state.returnTo) {
    const previous = [...results.children].find(
      (row) => row.dataset.id === state.returnTo,
    );
    previous?.focus({ preventScroll: true });
  }
  window.scrollTo(0, state.scroll || 0);
}
function backToList() {
  if (history.state?.fromList) history.back();
  else {
    history.replaceState(null, "", "#" + section);
    route();
  }
}
$("#back").onclick = backToList;
function search() {
  render();
  const url =
    "#" + section + (!mobile.matches && active ? "/" + active.id : "");
  history.replaceState({ term: query.value, category }, "", url);
  window.scrollTo(0, 0);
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
mobile.onchange = () => {
  const wasHidden = detail.hidden;
  layout();
  if (wasHidden && !detail.hidden) display();
  keepVisible();
  if (wasHidden !== detail.hidden) window.scrollTo(0, 0);
};

// A small exploded view of the site mark. The top plate carries the current skill.
function fileArt(s) {
  const plate = `<path d="M9 40 94 2Q100 -1 106 2L191 40Q200 44 191 48L106 86Q100 89 94 86L9 48Q0 44 9 40Z"/>`;
  return `<svg class="blueprint" viewBox="0 0 200 150" aria-hidden="true">
    <defs>
      <linearGradient id="edge" x2="1" y2="0">
        <stop stop-color="#aaaaaa"/><stop offset=".12" stop-color="#656565"/><stop offset=".46" stop-color="#959595"/><stop offset=".49" stop-color="#e8e8e8"/><stop offset=".53" stop-color="#525252"/><stop offset=".96" stop-color="#373737"/><stop offset="1" stop-color="#898989"/>
      </linearGradient>
      <linearGradient id="face" x2=".4" y2="1">
        <stop stop-color="#fff"/><stop offset=".47" stop-color="#eeeeee"/><stop offset="1" stop-color="#bcbcbc"/>
      </linearGradient>
    </defs>
    ${[2, 1, 0]
      .map(
        (i) => `<g transform="translate(0 ${4 + i * 24})">
      <g transform="translate(0 7)" fill="url(#edge)">${plate}</g>
      <path fill="url(#edge)" d="M4.5 44h191v7H4.5z"/>
      <g fill="${i === 0 ? "url(#face)" : i === 1 ? "#777777" : "#414141"}" stroke="#eeeeee" stroke-opacity="${i ? 0.48 : 0.92}">${plate}</g>
      ${i === 0 ? `<g transform="matrix(2.15 1.02 -2.15 1.02 100 18)" stroke="#212121" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">${shapes[s.symbol]}</g>` : ""}
    </g>`,
      )
      .join("")}
  </svg>`;
}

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
  if (detail.hidden) return;
  const s = active;

  if (!s) {
    detail.innerHTML =
      '<div class="empty">Try a different name, task or author.</div>';
    return;
  }
  const source =
    repo + "/blob/main/skills/" + s.author + "/" + s.id + "/SKILL.md";

  detail.innerHTML = `
  <div class="intro">
    <h1 tabindex="-1">${s.title}</h1>
    <p>${s.description}</p>${fileArt(s)}
  </div>
  <div class="quick-install">${command(s)}
    ${tool(s) ? `<div class="needs">${setup(s)}<span>Requires the CLI or MCP server</span></div>` : ""}
  </div>
  <div class="switcher">
    ${tool(s) ? `<button data-tab="chat" aria-pressed="true">${icon("message-square", 16)} Example chat</button>` : "<h2>Example chat</h2>"}
    ${tool(s) ? `<button data-tab="dashboard" aria-pressed="false">${icon("monitor", 16)} Dashboard</button>` : ""}
    <button id="replay">${icon("rotate-ccw", 14)} Replay</button>
  </div>
  <div id="chat">
    <div class="prompt"><button class="copy-prompt" data-copy="$${s.id} ${escapeText(s.prompt)}" title="Copy prompt" aria-label="Copy prompt">${icon("copy", 15)}</button><div>${rich(s.prompt)}</div></div>
    <div class="response">
      <div class="agent"><span>${icon("terminal", 15)}</span> Agent</div>
      <div class="typing" hidden>•••</div>
      <div id="output"><p>${rich(s.reply)}</p>${demo(s.id)}</div>
    </div>
  </div>
  ${tool(s) ? `<div id="dashboard" hidden><button id="zoom" aria-label="Enlarge ${s.title} screenshot"><picture><source media="(max-width: 940px)"><img decoding="async" alt="${s.title} dashboard with fictional data"></picture></button><small>Dashboard preview with example data</small></div>` : ""}
  <div class="credits"><span>By ${authors[s.author]}</span><div class="references">${external(source, "Source")}<button id="permalink" aria-label="Copy link to ${s.title}" title="Copy link to ${s.title}">${icon("link-2", 16)} Copy link</button></div></div>
  <div class="pager">${visible.length > 1 ? `<button data-step="-1">${icon("arrow-left", 15)} Previous</button><button data-step="1">Next<span> · ${visible[(visible.indexOf(s) + 1) % visible.length].title}</span>${icon("arrow-right", 15)}</button>` : ""}</div>`;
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
        `<h2 id="dialog-title">${s.title} dashboard</h2><div class="zoom-scroll"><img class="enlarged" src="${mobile.matches ? $("#zoom source").srcset : $("#zoom img").src}" alt="${s.title} dashboard with fictional data"></div>`,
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

  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
    select(data.id);
  }
  if (data.section) {
    e.preventDefault();
    savePosition();
    history.pushState(null, "", "#" + data.section);
    route();
  }
  if (data.tab) showTab(data.tab);
  if (btn.id === "replay") replay();
  if (data.step) step(Number(data.step));
});
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || dialog.open || e.target === filter)
    return;
  if (e.key === "/" && e.target !== query) {
    e.preventDefault();
    if (!$("#index").hidden) query.focus();
  }
  if (e.key === "Escape") {
    if (mobile.matches && !detail.hidden) backToList();
    else if (e.target === query) {
      if (query.value) {
        query.value = "";
        search();
      } else query.blur();
    }
  }
  if (e.key === "Enter" && e.target === query && active) {
    query.blur();
    select(active.id);
  }
  if (
    ["ArrowDown", "ArrowUp"].includes(e.key) &&
    !mobile.matches &&
    (e.target === query || e.target.closest(".entry"))
  ) {
    e.preventDefault();
    step(e.key === "ArrowDown" ? 1 : -1);
    if (e.target.closest(".entry"))
      results
        .querySelector("[aria-current=true]")
        ?.focus({ preventScroll: true });
  }
});
window.addEventListener("popstate", route);
route();
