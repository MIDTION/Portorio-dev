import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { preview } from "vite";

const out="artifacts/phase52";
await mkdir(out,{recursive:true});
const server=await preview({preview:{host:"127.0.0.1",port:0}});
const base="http://127.0.0.1:"+server.httpServer.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||"C:/Program Files/Google/Chrome/Application/chrome.exe"});
const errors=[];
try {
  const p=await browser.newPage({hasTouch:true,reducedMotion:"reduce"});
  p.setDefaultTimeout(7000);
  p.on("pageerror",err=>errors.push(err.message));
  p.on("console",msg=>{if(msg.type()==="error")errors.push(msg.text().slice(0,180))});
  p.on("response",res=>{if(res.status()>=400)errors.push(res.url())});
  p.on("requestfailed",req=>{if(req.failure()?.errorText!=="net::ERR_ABORTED")errors.push(req.url())});
  await p.goto(base);
  await p.waitForSelector(".degree");
  const cd=await p.context().newCDPSession(p);
  const check=async()=>p.evaluate(()=>{
    const bad=[];
    const width=document.documentElement.clientWidth;
    if(document.documentElement.scrollWidth>width)bad.push("page width");
    for(const el of document.querySelectorAll("header.mast,.bar>*,nav a,main>section,.portrait,.pass,.project,.gallery,.project-links>*,.tool,.detail>*,.credentials article,.closing>*,footer,.hero h1,.actions a")){
      const r=el.getBoundingClientRect();
      if(!r.width)continue;
      if(r.left < -2 || r.right > width+2 || (el.matches("a,button,.project,.gallery,footer")&&el.scrollWidth>el.clientWidth+2))bad.push(el.className||el.tagName);
    }
    for(const a of document.querySelectorAll('a[href^="#"]'))if(!document.getElementById(a.hash.slice(1)))bad.push(a.hash);
    return bad;
  });
  for(const width of [320,375,390,430,768,1024,1280,1440,1920]){
    await p.setViewportSize({width,height:width<600?844:960});
    for(const theme of ["dark","light"]){
      if(await p.locator(".theme").getAttribute("aria-pressed")!==String(theme==="light"))await p.locator(".theme").tap();
      await p.evaluate(()=>document.fonts.ready);
      for(const id of ["intro","education","projects","skills","experience","certificate","resume","contact"]){
        if(width<=980)await p.locator(".menu").tap();
        await p.locator('nav a[href="#'+id+'"]').tap();
        await p.waitForURL("**/#"+id);
        const position=await p.evaluate(id=>{
          const r=document.getElementById(id).getBoundingClientRect();
          return r.top>=document.querySelector(".mast").getBoundingClientRect().bottom-2 && r.top<innerHeight;
        },id);
        if(!position)errors.push([width,theme,id,"anchor"]);
      }
      await p.evaluate(()=>Promise.all([...document.images].map(i=>{i.loading="eager";return i.decode()})));
      const bad=await check();
      if(bad.length)errors.push([width,theme,bad]);
      await p.evaluate(()=>window.scrollTo(0,0));
      if([390,1440].includes(width))await p.screenshot({path:out+"/"+width+"-"+theme+".jpg",fullPage:true,quality:85});
      console.log(width,theme,bad);
    }
  }
  assert.equal(await p.locator(".project .gallery").count(),3);
  for(const width of [390,1440]){
    await p.setViewportSize({width,height:844});
    for(const id of ["badminton","security","vocabeng"]){
      const card=p.locator("#"+id);
      const thumbs=card.locator(".thumbs button");
      const count=await thumbs.count();
      assert.equal(count,id==="security"?2:3);
      for(let i=0;i<count;i++){
        await thumbs.nth(i).click();
        await card.locator(".shot img").evaluate(i=>i.decode());
        assert.equal(await thumbs.nth(i).getAttribute("aria-pressed"),"true");
      }
      await card.locator('[aria-label="Next screenshot"]').click();
      assert.equal(await thumbs.first().getAttribute("aria-pressed"),"true");
      await card.locator(".shot button").focus();
      await p.keyboard.press("Enter");
      const viewer=p.locator("dialog.viewer");
      await viewer.waitFor();
      await p.keyboard.press("ArrowRight");
      assert.equal(await viewer.locator(".thumbs button").nth(1).getAttribute("aria-pressed"),"true");
      await p.keyboard.press("ArrowLeft");
      const box=await viewer.locator(".shot").boundingBox();
      const touch=(type,x)=>cd.send("Input.dispatchTouchEvent",{type,touchPoints:x?[{x,y:box.y+box.height/2}]:[]});
      await touch("touchStart",box.x+box.width*.8);
      await touch("touchMove",box.x+box.width*.25);
      await touch("touchEnd");
      await viewer.locator(".thumbs button:nth-child(2)[aria-pressed=true]").waitFor();
      for(let i=0;i<count;i++){
        await viewer.locator(".thumbs button").nth(i).tap();
        await viewer.locator(".shot img").evaluate(img=>img.decode());
      }
      await p.keyboard.press("Escape");
      await viewer.waitFor({state:"detached"});
      assert(await card.locator(".shot button").evaluate(b=>b===document.activeElement));
      await card.locator(".project-links button").click();
      await p.locator(".study .gallery-caption button").click();
      await viewer.waitFor();
      await p.keyboard.press("Escape");
      await viewer.waitFor({state:"detached"});
      await p.keyboard.press("Escape");
      await p.locator(".study").waitFor({state:"detached"});
    }
    console.log("Gallery, gestures and dialogs",width);
  }
  const original=await readFile("public/Aniwat-Yakham-Full-Stack-Resume.pdf");
  for(const link of await p.locator("a[download]").all()){
    const [download]=await Promise.all([p.waitForEvent("download"),link.click()]);
    assert((await readFile(await download.path())).equals(original));
  }
  const [popup]=await Promise.all([p.waitForEvent("popup"),p.locator('#resume a[target]').click()]);
  await popup.waitForURL(url=>url.pathname.endsWith("/Aniwat-Yakham-Full-Stack-Resume.pdf") && url.searchParams.has("v"));
  await popup.close();
  for(const url of await p.locator('a[href*=".pdf"]').evaluateAll(links=>Array.from(new Set(links.map(l=>l.href))))){
    const res=await p.request.get(url);
    assert.equal(res.status(),200);
    assert.equal((await res.body()).subarray(0,5).toString(),"%PDF-");
  }
  console.log("Errors",errors.slice(0,12),errors.length);
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
  await new Promise(resolve=>server.httpServer.close(resolve));
}
