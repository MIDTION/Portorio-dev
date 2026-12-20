import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { chromium } from "playwright-core";
import { preview } from "vite";
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
let browser;
try {
  const executablePath =
    process.env.CHROME_PATH ||
    [
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
      "/usr/bin/google-chrome",
      "/usr/bin/chromium",
    ].find(existsSync);
  browser = await chromium.launch({ executablePath, headless: true });
  const url = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const [width, motion] of [
    [1440, "no-preference"],
    [390, "reduce"],
    [320, "reduce"],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: motion,
    });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(url);
    await p.getByRole("heading", { name: /Aniwat\s*Yakham/i }).waitFor();
    await p.locator(".portrait img:first-of-type").evaluate((i) => i.decode());
    assert.equal(await p.locator(".theme").getAttribute("aria-pressed"), "false");
    await p.getByText("Available for Internship · May – Nov 2027").waitFor();
    await p.getByRole("heading", { name: "Frontend & Full-Stack Developer" }).waitFor();
    assert.equal(await p.locator("html").getAttribute("lang"), "en");
    assert.doesNotMatch(await p.content(), /[\u0E00-\u0E7F]/);
    assert.doesNotMatch(await p.locator("body").innerText() + await p.title(), /midtion/i);
    if (motion !== "reduce") await p.locator(".skip-intro").click();
    const portrait = p.locator(".portrait");
    await portrait.press("Enter");
    assert.equal(await portrait.getAttribute("aria-pressed"),"true");
    await portrait.click();
    assert.equal(await portrait.getAttribute("aria-pressed"),"false");
    await p.locator(".theme").click();
    await p.waitForSelector(".portfolio.light");
    await p.evaluate(()=>document.getAnimations().filter(a=>a.effect?.pseudoElement).map(a=>a.finished));
    assert.equal(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    assert.equal(await p.locator('#labs, a[href="#labs"]').count(), 0);
    for (const id of ["intro","education","projects","skills","experience","certificate","resume","contact"]) {
      if(await p.locator(".menu").isVisible()) await p.locator(".menu").click();
      await p.locator(`nav a[href="#${id}"]`).click();
      await p.waitForURL(`**/#${id}`);
      assert(await p.locator("#" + id).evaluate(el => el.getBoundingClientRect().top < innerHeight));
    }
    await p.getByRole("button",{name:/All skills/}).click();
    assert.equal(await p.locator(".tool").count(),38);
    await p.getByRole("button",{name:/Socket\.IO/}).click();
    await p.locator("#skills dialog a").click();
    await p.waitForURL("**/#security");
    await p.getByRole("button",{name:/Systems & IoT/}).click();
    assert.equal(await p.locator(".tool").count(),6);
    assert.equal(await p.locator("#projects article").count(), 3);
    const [resume] = await Promise.all([
      p.waitForEvent("download"),
      p.locator("#resume a[download]").click(),
    ]);
    assert.equal(resume.suggestedFilename(), "Aniwat-Yakham-Resume.pdf");
    assert.equal(await resume.failure(), null);
    assert.deepEqual(errors, []);
    console.log(
      `PASS ${width}px / ${motion}: portrait, bounds, keyboard, skills, navigation, no page errors`,
    );
    await p.close();
  }
} finally {
  await browser?.close();
  await new Promise((r) => server.httpServer.close(r));
}
