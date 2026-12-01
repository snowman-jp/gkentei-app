// Browser acceptance test. Uses a temporary local server and blocks all external requests.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),KEY='gkentei-trainer-v3-exam-original';
(async()=>{
 const server=http.createServer((req,res)=>{
  const route=new URL(req.url,'http://localhost').pathname;
  if(route==='/_vercel/insights/script.js'){res.writeHead(200,{'Content-Type':'text/javascript'});return res.end('');}
  const file=route==='/'?'index.html':route.slice(1);
  if(!/^[a-zA-Z0-9_-]+\.(html|js)$/.test(file)||!fs.existsSync(path.join(root,file))){res.writeHead(404);return res.end('');}
  res.writeHead(200,{'Content-Type':file.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8'});
  res.end(fs.readFileSync(path.join(root,file)));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  const origin='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
  const page=await browser.newPage({viewport:{width:390,height:844},timezoneId:'Asia/Tokyo'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
  await page.goto(origin);assert.equal(await page.evaluate(()=>QUESTIONS.length),450);
  const legacy={history:[{id:1,ok:true,at:'2026-11-01T00:00:00Z'},{id:300,ok:false,at:'2026-11-02T00:00:00Z'}],wrong:[300],sets:29};
  await page.evaluate(({KEY,legacy})=>localStorage.setItem(KEY,JSON.stringify(legacy)),{KEY,legacy});
  await page.reload();assert.equal(await page.textContent('#attempts'),'2');
  for(const id of [314,359,386,400]){
   await page.evaluate(id=>start('review',[id]),id);
   assert.equal(await page.locator('#questionTable table').isVisible(),true);
   for(const width of [320,390,768]){
    await page.setViewportSize({width,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'table overflow Q'+id+' width '+width);
   }
  }
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>start('review',[302]));
  assert.equal(await page.locator('#questionTable').isVisible(),false);
  let correct=await page.evaluate(()=>displayedChoices.findIndex(c=>c.originalIndex===queue[i].a));
  await page.locator('#choices button').nth((correct+1)%4).click();
  assert.match(await page.textContent('.feedback-title'),/不正解/);
  assert.match(await page.textContent('.feedback-answer'),/不適切な記述/);
  await page.locator('.lesson-section summary').nth(3).click();
  assert.match(await page.locator('.lesson-section summary').nth(3).textContent(),/他の選択肢が適切な理由/);
  await page.locator('.lesson-section summary').nth(4).click();
  assert.equal(await page.locator('.source-note a').first().isVisible(),true);
  await page.click('#next');await page.click('#retryWrong');
  correct=await page.evaluate(()=>displayedChoices.findIndex(c=>c.originalIndex===queue[i].a));
  await page.locator('#choices button').nth(correct).click();await page.click('#next');
  assert.match(await page.textContent('#resultScore'),/1 \/ 1/);
  const results=await page.evaluate(()=>{
   const failed=[];
   for(let id=301;id<=450;id++){
    start('review',[id]);const n=displayedChoices.findIndex(c=>c.originalIndex===queue[i].a);document.querySelectorAll('#choices button')[n].click();
    if(!session[0]?.ok||document.querySelectorAll('.lesson-section').length!==5||document.querySelectorAll('.lesson-section li').length!==3)failed.push(id);
   }
   return {failed,seen:data.history.filter(r=>r.id>=301).length};
  });
  assert.deepEqual(results.failed,[]);assert.equal(results.seen,152);
  await page.reload();const restored=await page.evaluate(()=>({history:data.history,sets:data.sets,wrong:data.wrong}));
  assert.deepEqual(restored.history.slice(0,2),legacy.history);assert.equal(restored.history.length,154);assert.equal(restored.sets,29);assert.deepEqual(restored.wrong,[300]);
  await page.click('#start');for(let n=0;n<5;n++){await page.locator('#choices button').nth(await page.evaluate(()=>displayedChoices.findIndex(c=>c.originalIndex===queue[i].a))).click();await page.click('#next')}
  assert.match(await page.textContent('#resultScore'),/5 \/ 5/);
  await page.click('#returnHome');assert.equal(await page.textContent('#sets'),'30');
  assert.deepEqual(errors,[]);console.log('PASS 450 bank, 150 new answers, four responsive tables, negative explanation, source links, reload, old records, retry, five-question session and no browser errors');
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
