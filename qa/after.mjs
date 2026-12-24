import { chromium } from "playwright-core";
import { spawn } from "child_process";
const srv = spawn("npx",["vite","preview","--port","4178","--strictPort"],{stdio:"ignore"});
await new Promise(r=>setTimeout(r,5000));
const b = await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
const mob = process.argv[2]==="m";
const pg = await b.newPage({viewport: mob?{width:390,height:844}:{width:1280,height:720}});
const errs=[]; pg.on("pageerror",e=>errs.push("PE "+e.message));
await pg.goto("http://localhost:4178/"); await pg.waitForTimeout(2000);
const H = await pg.evaluate(()=>document.documentElement.scrollHeight);
const tops = (process.argv[3]||"").split(",").filter(Boolean).map(Number);
console.log("H",H);
const ids = (process.argv[4]||"").split(",").filter(Boolean);
let n=0;
for(const id of ids){ await pg.evaluate(id=>{const e=document.getElementById(id);window.scrollTo(0,e.getBoundingClientRect().top+scrollY-20);},id); await pg.waitForTimeout(900); await pg.screenshot({path:`shots/a_${mob?"m":"d"}_${id}.png`}); }
console.log(errs);
await b.close(); srv.kill();
