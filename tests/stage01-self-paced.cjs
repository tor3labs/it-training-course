// Run against the MkDocs build. All data are fictional and remain in the test browser.
const assert=require('node:assert/strict');
const path=require('node:path');
const http=require('node:http');
const fs=require('node:fs/promises');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]||'public');
const type={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
 if(!f.startsWith(root+path.sep)&&f!==root){res.writeHead(403);return res.end();}
 if((await fs.stat(f)).isDirectory())f=path.join(f,'index.html');
 const bytes=await fs.readFile(f);res.setHeader('content-type',type[path.extname(f)]||'application/octet-stream');res.end(bytes);
}catch(_){res.writeHead(404);res.end('Not found');}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/interactive/stage-01/';
 const browser=await chromium.launch({headless:true});
 const ctx=await browser.newContext({acceptDownloads:true});
 const p=await ctx.newPage();const errors=[];p.on('pageerror',err=>errors.push(err.message));
 const failed=[];p.on('requestfailed',r=>failed.push(r.url()+' '+r.failure()?.errorText));
 const go=async(n,l='ru')=>{const response=await p.goto(base+(n?'lesson-0'+n+'.html':'index.html')+'?lang='+l);assert.equal(response.status(),200);await p.waitForLoadState('load');};
 const select=(sel)=>p.locator(sel);
 const click=async(sel)=>select(sel).click();
 const state=async(n)=>p.evaluate(n=>window.ITLAB_SP.read(n),n);
 const status=async(n)=>p.evaluate(n=>window.ITLAB_SP.status(n),n);
 const answerAll=async(n,correct)=>{
  const choices=await p.evaluate(n=>n===1?window.COURSE_CONFIG.ui.quiz_questions.map(q=>q.answer):JSON.parse(document.querySelector('#course-data').textContent).lesson[document.documentElement.lang].quiz.map(q=>q.answer),n);
  for(let i=0;i<6;i++)await select('input[name="sp-question-'+i+'"][value="'+(correct?choices[i]:(choices[i]+1)%4)+'"]').check();
  await click(n===1?'#check-quiz':'#check-answers');
 };
 async function reportAndOpen(n){
   assert.equal((await status(n))[2],false);
   for(let i=0;i<2;i++){
    await select('#open-'+i).fill('Fictional practice answer '+i);
    await click('[data-example="'+i+'"]');
    for(let j=0;j<3;j++)await select('[data-opencheck="'+i+'-'+j+'"]').check();
   }
   assert.equal((await status(n))[2],true);
   await select('#open-0').fill('Revised answer');
   assert.equal((await status(n))[2],false);
   await click('[data-example="0"]');
   for(let j=0;j<3;j++)await select('[data-opencheck="0-'+j+'"]').check();
   assert.equal((await status(n))[2],true);
   await click('#sp-save-report');
   assert.equal((await status(n))[3],false,'empty report must fail');
   const [download]=await Promise.all([p.waitForEvent('download'),click(n===1?'#download-report':'#export')]);
   assert.match(download.suggestedFilename(),/report\.txt$/);
   assert.equal((await status(n))[3],false,'export must not count as completion');
   const fields=select('[id^="sp-report-"]');for(let i=0;i<await fields.count();i++)await fields.nth(i).fill('Fictional checked evidence '+i);
   for(let j=0;j<3;j++)await select('[data-report-check="'+j+'"]').check();
   if(n===8){
    for(let i=0;i<14;i++)if(i!==5&&i!==11)await select('[data-rubric="'+i+'"]').check();
    await click('#sp-save-report');assert.equal((await status(n))[3],false,'critical gates cannot be skipped');
    await select('[data-rubric="5"]').check();await select('[data-rubric="11"]').check();
   }
   await click('#sp-save-report');assert.equal((await status(n))[3],true);
   assert.equal((await status(n))[2],true);
 }
 async function sim(n){
  if(n===1){
   for(const k of ['cpu','ram','ssd','gpu','board','cool'])await click('[data-part="'+k+'"]');
   for(let i=0;i<4;i++)await click('#journey-next');
   await click('[data-ram="8"]');
   await select('#ram-demand').evaluate(el=>{el.value='16';el.dispatchEvent(new Event('input',{bubbles:true}));});
   await click('[data-ram="32"]');
   for(const [k,v] of [['office','B'],['code','B'],['3d','C']]){await select('#work-scenario').selectOption(k);await click('[data-choice="'+v+'"]');}
  }else if(n===2){
   await click('[data-app="0"]');await click('[data-app="0"]');await click('[data-app="0"]');
   await click('[data-decision="1"]');assert.equal((await status(n))[0],false,'one app cannot pass');
   await click('[data-app="1"]');await click('[data-app="2"]');
  }else if(n===3){
   await click('[data-operation="1"]');assert.equal((await state(n)).sim.step,0);
   assert.equal(await select('#simulation .feedback.bad').count(),1);
   for(let i=0;i<3;i++)await click('[data-operation="'+i+'"]');
  }else if(n===4){
   await click('[data-wizard="1"]');assert.equal((await state(n)).sim.step,0);
   for(const i of [0,1,0,1])await click('[data-wizard="'+i+'"]');
  }else if(n===5){
   await click('[data-check-rights]');assert.equal((await status(n))[0],false);
   for(const k of ['0-0','1-0','1-1','2-0','2-1'])await select('[data-rights="'+k+'"]').check();
   await click('[data-check-rights]');
  }else if(n===6){
   for(let i=0;i<3;i++){
    await click('[data-case="'+i+'"]');await click('[data-evidence]');
    await click('[data-hypothesis="'+((i+1)%3)+'"]');
    await click('[data-hypothesis="'+i+'"]');
   }
  }else if(n===7){
   await click('[data-backup="2"]');assert.equal((await state(n)).sim.step,0);
   for(let i=0;i<5;i++)await click('[data-backup="'+i+'"]');
   await click('[data-verify-backup="0"]');assert.equal((await state(n)).sim.step,4);
   await click('[data-verify-backup="1"]');assert.equal((await state(n)).sim.verified,true);
  }else if(n===8){
   for(let i=0;i<8;i++)await select('[data-acceptance="'+i+'"]').check();
   await select('[data-acceptance="0"]').uncheck();
   assert.equal((await status(n))[0],false);await select('[data-acceptance="0"]').check();
  }
  if(n>1)await click('[data-decision="'+(n===3?2:1)+'"]');
  assert.equal((await status(n))[0],true,'simulation lesson '+n);
 }
 try{
  for(const lang of ['ru','hy','en']){
   for(let n=1;n<=8;n++){
    await go(n,lang);
    assert.equal(await select('html').getAttribute('lang'),lang);
    assert.equal(await select('#self-paced-route .sp-task').count(),3);
    assert.equal(await select('#sidebar .lessonlink').count(),8);
    assert.equal(await select('#sidebar .sectionnav a').count(),4);
    assert.equal(await select('.topic-outline').count(),0);
    assert.equal(await select('input[name^="sp-question-"]').count(),24);
    assert.equal(await select('.sp-open textarea').count(),2);
    assert.ok(await select('[id^="sp-report-"]').count()>=5);
    assert.equal(await select('#sidebar .lessonlink.current').count(),1);
    const images=await p.evaluate(async()=>{const imgs=Array.from(document.querySelectorAll('#reading img'));for(const x of imgs)x.loading='eager';return Promise.all(imgs.map(async x=>{try{await x.decode();}catch(_){}return {ok:x.complete&&x.naturalWidth>0,src:x.getAttribute('src')?.slice(0,40)};}));});
    assert.ok(images.length>0&&images.every(x=>x.ok),JSON.stringify(images));
    assert.equal(errors.length,0,errors.join('\n'));
   }
   console.log('PASS 8 lessons in '+lang);
  }
  for(let n=1;n<=8;n++){
   await go(n,'ru');await answerAll(n,false);assert.equal((await status(n))[1],false,'0/6 cannot pass');
   await answerAll(n,true);assert.equal((await status(n))[1],true);assert.equal((await state(n)).best,6);
   await sim(n);await reportAndOpen(n);
   assert.deepEqual(await status(n),[true,true,true,true]);
   await go(n,'hy');assert.deepEqual(await status(n),[true,true,true,true],'same progress across languages');
   console.log('PASS lesson '+n+' positive, negative, progress and locale persistence');
  }
  await go(0);assert.equal(await select('#stage-count').textContent(),'8 / 8');assert.equal(await select('#stage-results tbody tr').count(),8);
  const [backup]=await Promise.all([p.waitForEvent('download'),click('#sp-export')]);const bp=await backup.path();const raw=await fs.readFile(bp,'utf8');const json=JSON.parse(raw);
  assert.equal(json.format,'itlab-stage01-progress-v1');assert.equal(Object.keys(json.lessons).length,8);
  await p.evaluate(()=>localStorage.removeItem(window.ITLAB_SP.key(2)));await go(0);
  assert.equal(await select('#stage-count').textContent(),'7 / 8');
  p.once('dialog',d=>d.accept());await select('#sp-import').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(raw)});
  await p.waitForFunction(()=>document.querySelector('#stage-count')?.textContent==='8 / 8');
  await select('#sp-import').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"format":"wrong"}')});
  await p.waitForFunction(()=>document.querySelector('#sp-transfer-status')?.textContent?.length>0);assert.equal(await select('#stage-count').textContent(),'8 / 8');
  console.log('PASS export/import and invalid backup rejection');
  // Preserve previous-edition notes and tested answers; old flags alone must not pass.
  const legacy=await browser.newContext();const lp=await legacy.newPage();
  await lp.goto(base+'lesson-01.html?lang=ru');
  await lp.evaluate(()=>localStorage.setItem('it-lab-s1-l1-progress-v1',JSON.stringify({flags:{explore:true,journey:true,memory:true,compare:true,quiz:true,report:true},best:0,answers:[0,0,0,0,0,0],visited:['cpu','ram','ssd'],journey:4,ram:8,demand:6,scenario:'office',choice:'A',open:['legacy answer',''],report:['legacy CPU','','','','','']})));
  await lp.reload();assert.equal(await lp.locator('.sp-old').count(),1);assert.equal(await lp.locator('#open-0').inputValue(),'legacy answer');
  assert.deepEqual(await lp.evaluate(()=>ITLAB_SP.status(1)),[false,false,false,false]);await legacy.close();
  // Reset only the practice, not quiz, open answers or report.
  await go(2,'en');p.once('dialog',d=>d.accept());await click('#sp-reset-sim');await p.waitForFunction(()=>window.ITLAB_SP&&ITLAB_SP.status(2)[0]===false);
  assert.deepEqual(await status(2),[false,true,true,true]);
  await go(1,'en');p.once('dialog',d=>d.accept());await click('#sp-reset-sim');await p.waitForFunction(()=>window.ITLAB_SP&&ITLAB_SP.status(1)[0]===false);
  assert.deepEqual(await status(1),[false,true,true,true]);
  console.log('PASS legacy notes and simulation-only reset');
  await p.setViewportSize({width:390,height:844});await go(1,'en');assert.equal(await select('#sidebar .lessonlink').count(),8);
  const sizes=await p.evaluate(()=>({window:innerWidth,scroll:document.documentElement.scrollWidth}));assert.ok(sizes.scroll<=sizes.window+2,JSON.stringify(sizes));
  assert.equal(errors.length,0,errors.join('\n'));console.log('PASS mobile viewport; no page errors');
  console.log('STAGE01 SELF-PACED ACCEPTANCE PASS');
 }finally{await browser.close();server.close();}
})().catch(err=>{console.error(err);server.close();process.exitCode=1;});
