import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  works,
  profile,
  careers,
  achievements,
  certifications,
  skillGroups,
} from "../src/data/portfolio.ts";
import { command, modes } from "../src/core.ts";
test("published content, images and links remain available", () => {
  assert.ok(
    works.length >= 12 &&
      careers.length >= 5 &&
      achievements.length >= 2 &&
      certifications.length >= 2
  );
  assert.ok(skillGroups.flatMap((g) => g.items).length >= 40);
  const shots = works.flatMap((w) => w.shots ?? []);
  assert.ok(shots.length >= 11);
  for (const src of [profile.image, ...shots.map((s) => s.src)])
    assert.ok(existsSync("public" + src), src);
  for (const w of works) {
    assert.ok(command("ls").includes(w.title));
    for (const url of [w.repo, w.url].filter(Boolean)) assert.ok(command("links").includes(url));
  }
});
test("terminal changes only recognized modes and gravity settings", () => {
  let mode, gravity;
  const run = (s) =>
    command(
      s,
      (m) => (mode = m),
      (g) => (gravity = g)
    );
  for (const m of modes) {
    run("MODE  " + m);
    assert.equal(mode, m);
  }
  run("gravity off");
  assert.equal(gravity, false);
  run("gravity on");
  assert.equal(gravity, true);
  assert.equal(run("clear"), null);
  assert.match(run("mode unknown"), /Unknown/);
  assert.equal(mode, "blueprint");
  assert.ok(!run("help").includes("gravity"));
});
