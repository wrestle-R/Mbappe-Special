import { createHash } from "node:crypto";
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

// Give each immutable file its own URL so changing one skill won't evict fonts.
function asset(name, data = readFileSync("public/" + name)) {
  const hash = createHash("sha256").update(data).digest("hex").slice(0, 16);
  const path = "assets/" + hash + "-" + name.split("/").pop();
  writeFileSync("dist/" + path, data);
  return path;
}

copyFileSync("public/share.png", "dist/share.png");
let html = read("index.html").replaceAll("mark.svg", asset("mark.svg"));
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
