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
    await p.getByText("Available for Internship · May 1 – Nov 1, 2027").waitFor();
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
    const names = p.locator(".tool strong");
    assert.deepEqual(await names.allTextContents(), ["React","Next.js","TypeScript","FastAPI"]);
    const categories = new Set();
    for (const filter of await p.locator(".filters button").all()) {
      await filter.click();
      const visible = await names.allTextContents();
      assert(visible.length > 0);
      assert.equal(visible.length, Number(await filter.locator("small").innerText()));
      if ((await filter.innerText()).includes("All skills")) {
        assert.deepEqual(visible, [...categories]);
      } else if (!(await filter.innerText()).includes("Core Skills")) {
        visible.forEach(name => categories.add(name));
      }
    }
    assert.equal(categories.size, 18);
    for (const name of ["HTML", "CSS"]) {
      await p.locator(".tool").filter({has:p.getByText(name,{exact:true})}).click();
      await p.locator("#skill-title").filter({hasText:name}).waitFor();
      await p.keyboard.press("Escape");
    }
    await p.locator(".tool").filter({hasText:/FastAPI/}).click();
    await p.locator("#skills dialog a").click();
    await p.waitForURL("**/#door");
    await p.getByRole("button",{name:/^Tools/}).click();
    assert((await names.allTextContents()).includes("Vercel"));
    for (const link of await p.locator('.project-links a').all()) {
      assert.equal(new URL(await link.getAttribute("href")).protocol, "https:");
      assert.equal(await link.getAttribute("target"), "_blank");
      assert.match(await link.getAttribute("rel"), /\bnoopener\b/);
    }
    const project = p.locator("#vocabeng");
    assert.equal(await project.getByRole("link",{name:/Live Demo/}).getAttribute("href"),
      "https://vocabeng-eight.vercel.app/");
    const opener = project.getByText("View Case Study");
    await opener.click();
    const study = p.getByRole("dialog",{name:"VocabEng case study"});
    await study.getByText(/Select .*Demo Login/).waitFor();
    const expand = study.getByText(/View Screenshots/);
    await expand.click();
    const viewer = p.locator("dialog.viewer");
    for (const [key,file] of [["ArrowRight","map"],["ArrowRight","listening"],["ArrowLeft","map"]]) {
      await p.keyboard.press(key);
      await viewer.locator(`.shot img[src$="/${file}.webp"]`).evaluate(img => img.decode());
    }
    await p.keyboard.press("Escape");
    await viewer.waitFor({state:"hidden"});
    assert(await expand.evaluate(el => el === document.activeElement));
    await study.locator(".close-modal").click();
    await study.waitFor({state:"hidden"});
    assert(await opener.evaluate(el => el === document.activeElement));
    assert.equal(await p.locator("#projects article").count(), 4);
    const [resume] = await Promise.all([
      p.waitForEvent("download"),
      p.locator("#resume a[download]").click(),
    ]);
    assert.equal(resume.suggestedFilename(), "Aniwat-Yakham-Full-Stack-Resume.pdf");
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
