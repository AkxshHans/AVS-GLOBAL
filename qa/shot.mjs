import { chromium } from "playwright-core";
import { spawn } from "child_process";
const srv = spawn("npx",["vite","preview","--port","4177","--strictPort"],{stdio:"ignore"});
await new Promise(r=>setTimeout(r,2500));
const b = await chromium.launch({executablePath:"/usr/bin/google-chrome-stable",args:["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
const mob = process.argv[2]==="m";
const pg = await b.newPage({viewport: mob?{width:390,height:844}:{width:1280,height:720}});
const errs=[]; pg.on("console",m=>m.type()==="error"&&errs.push(m.text())); pg.on("pageerror",e=>errs.push("PE "+e.message));
await pg.goto("http://localhost:4177/"); await pg.waitForTimeout(2500);
const ps=(process.argv[3]||"0,0.1,0.2,0.28,0.4,0.5,0.6,0.7,0.8,0.88,0.96,1").split(",").map(Number);
for(const p of ps){ await pg.evaluate(p=>window.__fx.set(p),p); await pg.waitForTimeout(700); await pg.screenshot({path:`shots/${mob?"m":"d"}_${p}.png`}); }
console.log("errors:",errs.slice(0,6));
await b.close(); srv.kill();
