import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { runInNewContext } from "node:vm";
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
  copyFileSync,
} from "node:fs";
import { transform } from "esbuild";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL(".", import.meta.url)));
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist/assets", { recursive: true });
const read = (name) => readFileSync("public/" + name, "utf8");

// Archive only committed files from the selected public skill. Ignored caches,
// private notes and edits in the working tree must never enter downloads.
mkdirSync("dist/downloads");
const catalog = runInNewContext(read("skills.js") + "\n;skills");
for (const { id, author } of catalog) {
  execFileSync("git", [
    "-C",
    "..",
    "archive",
    "--format=zip",
    `--prefix=${id}/`,
    `--output=website/dist/downloads/${id}.zip`,
    `HEAD:skills/${author}/${id}`,
  ]);
}

// Give each immutable file its own URL so changing one skill won't evict fonts.
function asset(name, data = readFileSync("public/" + name)) {
  const hash = createHash("sha256").update(data).digest("hex").slice(0, 16);
  const path = "assets/" + hash + "-" + name.split("/").pop();
  writeFileSync("dist/" + path, data);
  return path;
}

copyFileSync("public/share.png", "dist/share.png");
copyFileSync("public/favicon.ico", "dist/favicon.ico");
let html = read("index.html")
  .replaceAll("mbappe.png", asset("mbappe.png"))
  .replaceAll("favicon.ico", asset("favicon.ico"));
let css = read("style.css");
for (const font of ["geist", "geist-mono"]) {
  const name = "fonts/" + font + ".woff2";
  const url = asset(name);
  html = html.replaceAll(name, url);
  css = css.replaceAll(name, "./" + url.slice("assets/".length));
  copyFileSync(
    "public/fonts/" + font + "-LICENSE.txt",
    "dist/" + font + "-LICENSE.txt",
  );
}
copyFileSync("public/lucide-LICENSE.txt", "dist/lucide-LICENSE.txt");
const sheet = await transform(css, { loader: "css", minify: true });
html = html.replace("style.css", asset("style.css", sheet.code));

const previews = {};
for (const name of readdirSync("public/tools").filter((name) =>
  name.endsWith(".webp"),
)) {
  previews[name] = asset("tools/" + name);
}
const scripts = [...html.matchAll(/<script defer src="([^"]+)"><\/script>/g)];
const bundle = await transform(
  scripts.map(([, file]) => read(file)).join("\n"),
  {
    minify: true,
    format: "iife",
    target: "es2022",
    charset: "utf8",
    define: { DASHBOARD_FILES: JSON.stringify(previews) },
  },
);
const src = asset("app.js", bundle.code);
for (const [tag] of scripts) {
  html = html.replace(
    tag,
    tag === scripts[0][0] ? '<script defer src="' + src + '"></script>' : "",
  );
}
writeFileSync("dist/index.html", html);
