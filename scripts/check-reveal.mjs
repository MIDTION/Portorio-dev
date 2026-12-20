import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";

const server = await preview({preview:{host:"127.0.0.1",port:0}});
let browser;
try {
  browser = await chromium.launch({
    executablePath:process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args:["--enable-unsafe-swiftshader"],
  });
  const page = await browser.newPage({viewport:{width:1440,height:900}});
  await page.goto("http://127.0.0.1:"+server.httpServer.address().port);
  await page.waitForSelector("html.forming");
  const result = await page.evaluate(()=>new Promise(resolve=>{
    const samples=[];
    const tasks=[];
    new PerformanceObserver(list=>tasks.push(...list.getEntries().map(entry=>[Math.round(entry.startTime),Math.round(entry.duration)]))).observe({type:"longtask",buffered:true});
    let previous=performance.now(), reveal, ready;
    function tick(now){
      if(!ready && document.querySelector(".portrait img")?.naturalWidth) ready=now;
      if(!reveal && document.documentElement.classList.contains("revealing")) reveal=now;
      samples.push({now,ms:now-previous,holding:document.documentElement.classList.contains("holding")});
      previous=now;
      if(!reveal || now-reveal<1450) {
        requestAnimationFrame(tick);
        return;
      }
      const gaps=samples.filter(s=>s.now>=reveal-300).map(s=>s.ms).sort((a,b)=>a-b);
      resolve({tasks, loaded:performance.getEntriesByType("resource").filter(e=>e.name.includes("BadgeModel")).map(e=>Math.round(e.startTime)),slowFrames:samples.filter(s=>s.ms>75).map(s=>[Math.round(s.now),Math.round(s.ms),s.holding]),
        readyBeforeMs:ready?Math.round(reveal-ready):null,
        earlyPeakMs:Math.round(Math.max(...samples.filter(s=>!s.holding && s.now<reveal-300).map(s=>s.ms))),
        peakMs:Math.round(gaps.at(-1)),p95Ms:Math.round(gaps[Math.floor(gaps.length*.95)]),
        over50:gaps.filter(g=>g>50).length});
    }
    requestAnimationFrame(tick);
  }));
  console.log(result);
  assert(result.readyBeforeMs>0,"Portrait must be rendered before the reveal");
} finally {
  await browser?.close();
  await new Promise(resolve=>server.httpServer.close(resolve));
}
