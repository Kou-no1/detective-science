"use strict";
// Real Chromium checks, run locally after npm install --no-save --package-lock=false playwright@1.56.1
// and npx playwright install chromium. No production or external site is contacted by the test.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http"),{chromium}=require("playwright");
const root=path.resolve(__dirname,".."),mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".webmanifest":"application/manifest+json",".png":"image/png",".webp":"image/webp",".svg":"image/svg+xml"};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,"http://localhost"),f=path.resolve(root,"."+decodeURIComponent(u.pathname==="/"?"/index.html":u.pathname));if(!f.startsWith(root+path.sep)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return;}res.writeHead(200,{"Content-Type":mime[path.extname(f)]||"application/octet-stream","Cache-Control":"no-cache"});fs.createReadStream(f).pipe(res);}catch{res.writeHead(404);res.end();}});
const ids=["pendulum","lever","dissolve","magnet","lens","circuit"];
const paths=["virtual-labs.html",...ids.map(id=>id+"-lab.html"),"virtual-lab-worksheets.html","virtual-lab-records.html"];
(async()=>{
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));const origin="http://127.0.0.1:"+server.address().port;
 let browser;try{
  browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
  let layouts=0;const errors=[];
  for(const width of [320,390,768,1440]){
   const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1,hasTouch:width<=390,reducedMotion:"reduce"}),page=await context.newPage();page.on("pageerror",e=>errors.push(String(e)));
   for(const file of paths){const response=await page.goto(origin+"/docs/"+file);assert.equal(response.status(),200,file);await page.locator("h1").waitFor({state:"visible"});
    const metrics=await page.evaluate(()=>({inner:innerWidth,scroll:document.documentElement.scrollWidth}));
    assert.ok(metrics.scroll<=metrics.inner+2,file+" @"+width+" overflow "+JSON.stringify(metrics));layouts++;
    if(file.endsWith("-lab.html")){await page.locator("#quickStart summary").click();assert.equal(await page.locator("#quickStart").getAttribute("open"),"");await page.locator("#projection").click();assert.equal(await page.locator("#labMain").getAttribute("data-projection"),"true");await page.locator("#projection").click();}
   }await context.close();
  }
  console.log("Browser layout checks:",layouts);
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:"reduce"}),page=await context.newPage();page.on("pageerror",e=>errors.push(String(e)));
  const go=async file=>{const response=await page.goto(origin+"/docs/"+file);assert.equal(response.status(),200,file);};
  const click=selector=>page.locator(selector).click();
  const text=selector=>page.locator(selector).textContent();
  await page.goto(origin+"/index.html");assert.equal(await page.locator(".home-lab-tile").count(),6);await click(".hero-lab-primary");assert.equal(await text("h1"),"バーチャル理科室");
  await click('[data-grade="5"]');assert.equal(await page.locator(".lab-card:visible").count(),3);await page.locator("#search").fill("みょうばん");assert.equal(await page.locator(".lab-card:visible").count(),1);await click("#reset");
  await go("pendulum-lab.html");await click('[data-mode="step"]');for(let i=0;i<10;i++)await click("#step");assert.equal(await text("#count"),"10 / 10 往復");await click("#record");
  await go("lever-lab.html");await click('[data-predict="balance"]');await click("#release");assert.equal(await text("#resultTitle"),"つり合う");await click("#record");
  await go("dissolve-lab.html");await click("#addFive");await click('[data-predict="all"]');await click("#mix");await click("#reveal");assert.equal(await text("#dissolved"),"5g");await click("#record");
  await go("magnet-lab.html");await click('[data-predict="N"]');await click("#observe");assert.equal(await text("#leftPole"),"N");await click("#record");
  await go("lens-lab.html");await click('[data-predict="real"]');await click("#observe");await page.locator("#screenRange").evaluate(el=>{el.value="80";el.dispatchEvent(new Event("input",{bubbles:true}));});assert.match(await text("#previewStatus"),/はっきり/);await click("#record");
  await go("circuit-lab.html");await click('[data-preset="parallel"]');await click('[data-predict="both"]');await click("#run");assert.equal(await text("#sourceCurrent"),"300 mA");await click("#record");
  await go("virtual-lab-records.html");assert.equal(await text("#recordTotal"),"6件");assert.equal(await text("#recordStarted"),"6 / 6");
  console.log("Browser experiment checks: six saved model observations, shared records verified");
  await go("virtual-lab-worksheets.html?lab=pendulum");assert.equal(await page.locator(".sheet:visible").count(),1);assert.equal(await page.locator('.sheet[data-role="teacher"]:visible').count(),0);
  const pdfPages=buf=>(buf.toString("latin1").match(/\/Type\s*\/Page\b/g)||[]).length;
  const student=await page.pdf({preferCSSPageSize:true,printBackground:true});assert.equal(pdfPages(student),1,"student worksheet A4 page count");
  await click('[data-select-role="teacher"]');const teacher=await page.pdf({preferCSSPageSize:true,printBackground:true});assert.equal(pdfPages(teacher),1,"teacher guide A4 page count");
  console.log("Browser print checks: student/teacher A4 single-page PDF");
  // Install the real service worker and verify a query-bearing offline navigation.
  await page.goto(origin+"/index.html");await page.evaluate(async()=>{await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error("service worker ready timeout")),20000))]);});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:20000});
  await context.setOffline(true);await go("virtual-labs.html?grade=5");assert.equal(await page.locator(".lab-card:visible").count(),3);await go("virtual-lab-worksheets.html?lab=lever");assert.equal(await page.locator('.sheet[data-lab="lever"][data-role="student"]:visible').count(),1);
  await context.setOffline(false);await context.close();assert.deepEqual(errors,[],"uncaught browser errors");
  console.log("Browser offline checks: grade and worksheet query navigation; no uncaught page errors");
 }finally{if(browser)await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
