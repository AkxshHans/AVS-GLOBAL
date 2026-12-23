import { chromium } from "playwright-core";
import { spawn } from "child_process";
const srv = spawn("npx",["vite","preview","--port","4178","--strictPort"],{stdio:"ignore"});
await new Promise(r=>setTimeout(r,5000));
const b = await chromium.launch({executablePath:"/usr/bin/google-chrome-stable",args:["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
const pg = await b.newPage({viewport:{width:1280,height:720}});
const errs=[]; pg.on("console",m=>m.type()==="error"&&errs.push(m.text())); pg.on("pageerror",e=>errs.push(e.message));
await pg.goto("http://localhost:4178/"); await pg.waitForTimeout(2000);
await pg.mouse.move(600,400);
for(let i=0;i<14;i++){ await pg.mouse.wheel(0,600); await pg.waitForTimeout(120); }
await pg.waitForTimeout(1500);
const y1=await pg.evaluate(()=>scrollY); console.log("scrollY after wheel",y1);
await pg.evaluate(()=>window.scrollTo(0,document.body.scrollHeight)); await pg.waitForTimeout(2500);
await pg.screenshot({path:"shots/end.png"});
await pg.click('.lang button[data-l="en"]'); await pg.waitForTimeout(500);
console.log(await pg.evaluate(()=>[document.documentElement.lang, document.querySelector("#kontakt h2").textContent, document.querySelector('a[href^="mailto"]').getAttribute("href"), document.querySelector('a[href^="tel"]').getAttribute("href")]));
console.log("errors",errs);
await b.close(); srv.kill();
