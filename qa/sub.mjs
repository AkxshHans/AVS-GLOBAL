import { chromium } from "playwright-core";
const b = await chromium.launch({executablePath:"/usr/bin/google-chrome-stable",args:["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
const pg = await b.newPage({viewport:{width:1280,height:720}});
const errs=[]; const bad=[]; pg.on("console",m=>m.type()==="error"&&errs.push(m.text())); pg.on("pageerror",e=>errs.push(e.message)); pg.on("response",r=>{if(r.status()>=400)bad.push(r.status()+" "+r.url())});
await pg.goto("http://localhost:4190/flexpress/"); await pg.waitForTimeout(3500);
await pg.evaluate(()=>window.__fx.set(0.2)); await pg.waitForTimeout(600);
await pg.screenshot({path:"shots/sub.png"}); console.log("errors",errs,"bad",bad); await b.close();
