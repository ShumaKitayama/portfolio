import {
  works,
  careers,
  skillGroups,
  achievements,
  certifications,
  education,
  profile,
  research,
} from "../src/data/portfolio.ts";
import { chromium } from "playwright-core";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { preview } from "vite";
const server = await preview({ preview: { host: "127.0.0.1", port: 4183 } });
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
try {
  const url = server.resolvedUrls.local[0];
  const page = await browser.newPage({ viewport: { width: 1152, height: 770 } });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const click = (name) =>
    page
      .getByRole("button", { name: new RegExp(name, "i") })
      .first()
      .click();
  const esc = async () => {
    await page.keyboard.press("Escape");
    await page.locator("aside").waitFor({ state: "detached" });
  };
  const shot = (name) => page.screenshot({ path: "/tmp/lab-" + name + ".png" });
  await page.goto(url);
  await page.locator("canvas").waitFor();
  await page.waitForTimeout(1700);
  await shot("overview");
  await page.mouse.move(573, 182);
  await page.locator(".label").waitFor();
  await page.mouse.click(573, 182);
  const input = page.locator(".scene .terminal input");
  await input.waitFor();
  await page.waitForTimeout(1700);
  await shot("projects");
  await input.click();
  await page.keyboard.type("whoami");
  await page.keyboard.press("Enter");
  await page
    .locator(".terminal pre")
    .getByText(/北山秀磨/)
    .waitFor();
  await page.keyboard.press("ArrowUp");
  assert.equal(await input.inputValue(), "whoami");
  await page.locator(".chapter-menu select").selectOption("3");
  await shot("reading");
  assert.ok((await page.locator("aside article").nth(3).boundingBox()).y < 200);

  for (const cmd of [
    "help",
    "ls",
    "whoami",
    "skills",
    "links",
    "gravity off",
    "gravity on",
    "mode overclock",
  ]) {
    await input.fill(cmd);
    await input.press("Enter");
    await page.waitForTimeout(100);
  }
  assert.equal(await page.locator("main").getAttribute("data-mode"), "overclock");
  await esc();
  const track = page.locator("audio");
  assert.ok(await track.evaluate((a) => a.paused && a.loop && a.preload === "none"));
  await click("sound");
  await page.waitForFunction(() => document.querySelector("audio").currentTime > 0);
  await track.evaluate((a) => {
    a.currentTime = a.duration - 0.4;
  });
  await page.waitForFunction(() => {
    const a = document.querySelector("audio");
    return !a.paused && a.currentTime > 0 && a.currentTime < 5;
  });
  await click("sound");
  assert.ok(await track.evaluate((a) => a.paused));
  await click("sound");
  await page.waitForFunction(() => !document.querySelector("audio").paused);
  console.log("BGM start, loop, pause and resume OK");
  await click("skills");
  await click("send traffic");
  await esc();
  await click("overclock");
  await page.waitForTimeout(1300);
  await shot("blueprint");
  await click("blueprint");
  await page.waitForTimeout(1400);
  await page.mouse.click(734, 475);
  await page.locator("main[data-mode=overclock]").waitFor();
  await click("overclock");
  await click("blueprint");
  await click("creative");
  await click("enter photo");
  await page.locator("input").last().press("ArrowRight");
  await page.waitForTimeout(1600);
  const download = page.waitForEvent("download");
  await click("capture");
  const png = await download;
  assert.equal(png.suggestedFilename(), "kitayama-lab.png");
  await png.saveAs("/tmp/lab-photo.png");
  const pixels = await page.evaluate(
    async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext("2d");
      g.drawImage(img, 0, 0);
      const data = g.getImageData(0, 0, img.width, img.height).data;
      let transparent = 0,
        cyan = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] !== 255) transparent++;
        if (i > data.length * 0.63 && data[i] < 145 && data[i + 1] > 210 && data[i + 2] > 210)
          cyan++;
      }
      return { transparent, cyan };
    },
    "data:image/png;base64," + (await readFile(await png.path())).toString("base64")
  );
  assert.ok(pixels.cyan > 250, "Deck lights must return after blueprint");
  assert.equal(pixels.transparent, 0, "Photo must include the opaque studio background");
  await esc();
  await click("List view");
  assert.equal(await page.locator("#projects article").count(), works.length);
  const content = await page.locator("dialog").textContent();
  function verify(value) {
    if (typeof value === "string") assert.ok(content.includes(value), value);
    else if (value && typeof value === "object")
      for (const [k, v] of Object.entries(value)) {
        if (!["cover", "shots", "repo", "url", "kind"].includes(k)) verify(v);
      }
  }
  verify([
    works,
    careers,
    skillGroups,
    achievements,
    certifications,
    education,
    research,
    profile.description,
    profile.aside,
  ]);
  const links = await page.locator("dialog a").evaluateAll((els) => els.map((el) => el.href));
  for (const url of [
    ...works.flatMap((w) => [w.url, w.repo]),
    profile.eureka,
    ...profile.links.map((l) => l[2]),
  ].filter(Boolean)) {
    assert.ok(links.includes(new URL(url).href), url);
  }
  console.log("Published text and links OK");
  await esc();
  await page.setViewportSize({ width: 390, height: 844 });
  await click("projects");
  await input.waitFor();
  await page.waitForTimeout(1400);
  await shot("phone-terminal");
  await input.click();
  await page.keyboard.type("help");
  await page.keyboard.press("Enter");
  await page
    .locator(".terminal pre")
    .getByText(/whoami/)
    .waitFor();
  await esc();
  await click("about");
  await page.waitForTimeout(1400);
  await click("詳細を広げる");
  await page.locator(".chapter-menu select").selectOption("4");
  await page.waitForTimeout(500);
  assert.ok((await page.locator("aside").boundingBox()).height > 750);
  await page.locator("aside summary").first().click();
  await shot("mobile");
  await click("詳細を縮小");
  await esc();
  assert.deepEqual(errors, []);
  await page.evaluate(() =>
    document
      .querySelector("canvas")
      .getContext("webgl2")
      .getExtension("WEBGL_lose_context")
      .loseContext()
  );
  await page.locator("dialog[open]").waitFor();
  assert.ok(await track.evaluate((a) => a.paused));
  console.log("WebGL interactions, mobile, PNG, context loss OK");
  const disabled = await browser.newPage();
  await disabled.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind.startsWith("webgl") ? null : original.call(this, kind, ...args);
    };
  });
  await disabled.goto(url);
  await disabled.locator("dialog[open]").waitFor({ timeout: 8000 });
  console.log("WebGL disabled OK");
} finally {
  await browser.close();
  await server.close();
}
