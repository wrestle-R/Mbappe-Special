import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { runInNewContext } from "node:vm";

const load = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const { skills, authors, shapes, installCommand } = runInNewContext(
  load("public/skills.js") +
    "\n" +
    load("public/icons.js") +
    "\n;({skills, authors, shapes, installCommand})",
);
test("every user-facing skill in the project has one listing under the correct author", () => {
  const root = new URL("../skills/", import.meta.url);
  const paths = readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap(({ name }) =>
      readdirSync(new URL(name + "/", root))
        .filter((id) =>
          existsSync(new URL(name + "/" + id + "/SKILL.md", root)),
        )
        .map((id) => name + "/" + id),
    );
  assert.deepEqual(
    Array.from(skills, (s) => s.author + "/" + s.id).sort(),
    paths
      .filter((path) => path !== "mattpocock/setup-matt-pocock-skills")
      .sort(),
  );
  assert.equal(new Set(skills.map((s) => s.id)).size, skills.length);
});
test("each example includes a prompt, a reply and an installable skill", () => {
  for (const entry of skills) {
    const { id, title, author, description, prompt, reply } = entry;
    assert.ok(title && authors[author] && description && prompt && reply, id);
    const metadata = load(`../skills/${author}/${id}/SKILL.md`).split("---")[1];
    assert.equal(metadata.match(/^name: (.+)$/m)?.[1], id);
    assert.ok(shapes[entry.symbol], id);
    if (entry.category === "Agent Tools")
      for (const variant of ["", "-light", "-mobile", "-light-mobile"]) {
        const file = "public/tools/" + id + variant + ".webp";
        assert.ok(existsSync(new URL(file, import.meta.url)), file);
      }
  }
});

test("only Matt Pocock's skills install from mattpocock/skills", () => {
  const readme = load("../README.md").split("\n");
  const bundle = "npx skills add wrestle-R/Mbappe-Special";
  assert.deepEqual(
    Array.from(
      skills.filter((s) => s.author === "mattpocock"),
      (s) => s.id,
    ).sort(),
    ["diagnosing-bugs", "grilling", "to-spec", "to-tickets"],
  );
  for (const skill of skills) {
    const upstream = skill.author === "mattpocock";
    const base = upstream ? "npx skills add mattpocock/skills" : bundle;
    const expected = `${base} --skill ${skill.id}`;
    assert.equal(installCommand(skill), expected);
    assert.ok(readme.includes(expected), skill.id);
  }
});
