/* Shared dependency-free self-paced assessment and progress engine. */
(function(){
'use strict';
const data=window.ITLAB_SP_DATA;
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key=n=>n===1?'it-lab-s1-l1-progress-v1':'itlab-s1-l'+n+'-v3';
const read=n=>{try{return JSON.parse(localStorage.getItem(key(n))||'{}')||{};}catch(_){return {};}};
const validText=v=>typeof v==='string'&&v.trim().length>0;
const arr=(v,n,def)=>Array.from({length:n},(_,i)=>v?.[i]??def);
const allTrue=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(x=>x===true);
const choiceSet=(v,allowed)=>Array.isArray(v)&&allowed.every(x=>v.includes(x));
function initialize(n,s){
 const d=data.lessons[n-1].ru;
 if(!s.sp||typeof s.sp!=='object'||Array.isArray(s.sp))s.sp={};
 s.sp.report=arr(s.sp.report,d.fields.length,'').map(x=>typeof x==='string'?x:'');
 s.sp.reportChecks=arr(s.sp.reportChecks,d.checks.length,false).map(x=>x===true);
 s.sp.openChecks=arr(s.sp.openChecks,2,null).map((x,i)=>arr(x,d.answers[i][1].length,false).map(v=>v===true));
 s.sp.rubric=arr(s.sp.rubric,14,false).map(x=>x===true);
 s.sp.reportConfirmed=s.sp.reportConfirmed===true;
 return s.sp;
}
function rubric(n,s){
 const checks=s.sp?.rubric||[], items=data.rubric.ru.flatMap(x=>x[1]);
 const score=items.reduce((sum,x,i)=>sum+(checks[i]===true?x[1]:0),0);
 const critical=items.every((x,i)=>!x[2]||checks[i]===true);
 return {score,critical,passed:score>=28&&critical};
}
function simulation(n,s){
 const t=s.sim||{};
 if(n===1)return choiceSet(s.visited,['cpu','ram','ssd','gpu','board','cool'])&&s.flags?.journey===true&&s.memorySeen?.ok===true&&s.memorySeen?.short===true&&['office','code','3d'].every(k=>['A','B','C'].includes(s.compareChoices?.[k]));
 const decisions=[null,1,2,1,1,1,1,1];
 const decision=s.decision===decisions[n-1];
 let done=false;
 if(n===2)done=choiceSet(t.launched,[0,1,2])&&t.closed===true;
 if(n===3)done=t.step===3;
 if(n===4)done=t.step===4;
 if(n===5)done=JSON.stringify(t.rights)===JSON.stringify([[true,false],[true,true],[true,true]])&&t.ok===true;
 if(n===6)done=choiceSet(t.solved,[0,1,2]);
 if(n===7)done=t.step===5&&t.verified===true;
 if(n===8)done=choiceSet(t.checks,[0,1,2,3,4,5,6,7]);
 return done&&decision;
}
function status(n,s=read(n)){
 const p=s.sp||{},d=data.lessons[n-1].ru;
 const open=Array.isArray(s.open)&&s.open.length===2&&s.open.every(validText)&&d.answers.every((a,i)=>allTrue(p.openChecks?.[i],a[1].length));
 const report=Array.isArray(p.report)&&p.report.length===d.fields.length&&p.report.every(validText)&&allTrue(p.reportChecks,d.checks.length)&&p.reportConfirmed===true&&(n!==8||rubric(n,s).passed);
 const quiz=Number.isInteger(s.best)&&s.best>=5&&s.best<=6;
 return [simulation(n,s),quiz,open,report];
}
function completed(n,s=read(n)){return status(n,s).every(Boolean);}
function updateProgress(n,s,lang){
 const L=data.common[lang],st=status(n,s),count=st.filter(Boolean).length;
 const bar=document.getElementById('progress-fill'),label=document.getElementById('progress-count');
 if(bar)bar.style.width=(count*25)+'%';
 if(label)label.textContent=count+' / 4';
 const panel=document.querySelector('.sideprogress');if(panel){let items=panel.querySelector('.sp-progress-items');if(!items){items=document.createElement('div');items.className='sp-progress-items';panel.append(items);}items.innerHTML=[L.sim,L.quiz,L.open,L.report].map((x,i)=>'<div>'+ (st[i]?'✓':'○')+' '+e(x)+'</div>').join('');}
 const link=document.querySelector('.lessonlink.current');if(link){let marker=link.querySelector('.sp-complete-marker');if(count===4&&!marker){marker=document.createElement('b');marker.className='sp-complete-marker';marker.textContent='✓';link.append(marker);}else if(count!==4&&marker)marker.remove();}
}
function download(name,text,type='text/plain;charset=utf-8'){
 const blob=new Blob([text],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);
}
function quiz({n,lang,s,save,questions,openQuestions,container,ui}){
 initialize(n,s);const L=data.common[lang],D=data.lessons[n-1][lang],p=s.sp;
 const checkId=n===1?'check-quiz':'check-answers',scoreId=n===1?'quiz-status':'score';
 container.innerHTML=questions.map((q,i)=>'<fieldset class="question"><legend>'+ (i+1)+'. '+e(q.q)+'</legend>'+q.options.map((o,j)=>'<label class="option"><input type="radio" name="sp-question-'+i+'" value="'+j+'" '+(s.answers[i]===j?'checked':'')+'><span><b>'+'ABCD'[j]+'.</b> '+e(o)+'</span></label>').join('')+'<div class="feedback" aria-live="polite"></div></fieldset>').join('')+
 '<div class="row"><button type="button" class="button primary" id="'+checkId+'">'+e(ui.check)+'</button><strong id="'+scoreId+'" aria-live="polite"></strong></div><p class="notice sp-quiz-best"></p><h3>'+e(L.open)+'</h3><p>'+e(L.openIntro)+'</p>'+
 openQuestions.map((q,i)=>'<div class="formfield sp-open"><label for="open-'+i+'">'+(i+7)+'. '+e(q)+'</label><textarea id="open-'+i+'" rows="4"></textarea><button type="button" class="button sp-show-example" data-example="'+i+'">'+e(L.compare)+'</button><div class="sp-model" id="sp-example-'+i+'" hidden><strong>'+e(L.model)+'</strong><p>'+e(D.answers[i][0])+'</p><strong>'+e(L.check)+'</strong>'+D.answers[i][1].map((v,j)=>'<label class="checkrow"><input type="checkbox" data-opencheck="'+i+'-'+j+'" '+(p.openChecks[i][j]?'checked':'')+'><span>'+e(v)+'</span></label>').join('')+'</div></div>').join('');
 const score=()=>s.answers.reduce((sum,x,i)=>sum+(x===questions[i].answer?1:0),0);
 function refresh(){
  container.querySelectorAll('fieldset.question').forEach((el,i)=>{
   const q=questions[i],right=s.answers[i]===q.answer;
   el.classList.toggle('correct',s.checked&&right);el.classList.toggle('wrong',s.checked&&!right);
   const f=el.querySelector('.feedback');f.classList.toggle('bad',s.checked&&!right);f.classList.toggle('visible',s.checked);f.textContent=s.checked?'ABCD'[q.answer]+'. '+q.why:'';
  });
  const a=container.querySelector('#'+scoreId);
  a.textContent=s.checked?((ui.score||ui.graded||L.score)+': '+score()+' / 6 · '+(score()>=5?L.quizPass:L.quizFail)):((ui.answered||L.quiz)+': '+s.answers.filter(x=>x!==null).length+' / 6');
  container.querySelector('.sp-quiz-best').textContent=L.score+': '+(Number.isInteger(s.best)?s.best+' / 6':'—');
  const btn=container.querySelector('#'+checkId);btn.textContent=s.checked?ui.retry:ui.check;
 }
 for(let i=0;i<2;i++){
  const t=container.querySelector('#open-'+i);t.value=s.open[i]||'';
  t.addEventListener('input',()=>{s.open[i]=t.value;p.openChecks[i]=p.openChecks[i].map(()=>false);container.querySelectorAll('[data-opencheck^="'+i+'-"]').forEach(x=>x.checked=false);container.querySelector('#sp-example-'+i).hidden=true;container.querySelector('[data-example="'+i+'"]').textContent=L.compare;container.querySelector('[data-example="'+i+'"]').disabled=!validText(t.value);save();});
  const b=container.querySelector('[data-example="'+i+'"]');b.disabled=!validText(t.value);
  b.addEventListener('click',()=>{const m=container.querySelector('#sp-example-'+i);m.hidden=!m.hidden;b.textContent=m.hidden?L.compare:L.hide;});
 }
 container.addEventListener('change',ev=>{
  const t=ev.target;
  if(t.matches('input[type="radio"][name^="sp-question-"]')){const i=Number(t.name.slice(12));s.answers[i]=Number(t.value);s.checked=false;save();refresh();}
  if(t.hasAttribute('data-opencheck')){const [i,j]=t.dataset.opencheck.split('-').map(Number);p.openChecks[i][j]=t.checked;save();}
 });
 container.querySelector('#'+checkId).addEventListener('click',()=>{
  if(s.checked){s.checked=false;save();refresh();return;}
  if(s.answers.some(x=>x===null)){container.querySelector('#'+scoreId).textContent=ui.unanswered||ui.all_answer;return;}
  s.checked=true;s.best=Math.max(Number.isInteger(s.best)?s.best:0,score());s.flags.quiz=s.best>=5;save();refresh();
 });
 refresh();
}
function renderRubric(host,lang,s,save){
 const L=data.common[lang],p=s.sp;
 let i=0;host.innerHTML='<h3>'+e(L.final)+' · 40</h3><p>'+e(L.rubricIntro)+'</p>'+data.rubric[lang].map(group=>'<fieldset class="question"><legend>'+e(group[0])+'</legend>'+group[1].map(item=>{const ix=i++;return '<label class="checkrow"><input type="checkbox" data-rubric="'+ix+'" '+(p.rubric[ix]?'checked':'')+'><span>'+e(item[0])+' · '+item[1]+'</span></label>';}).join('')+'</fieldset>').join('')+'<p class="sp-rubric-score" role="status"></p>';
 function show(){const r=rubric(8,s);host.querySelector('.sp-rubric-score').textContent=r.score+' / 40 · '+(r.passed?L.passed:L.notPassed);}
 host.addEventListener('change',ev=>{const t=ev.target;if(!t.hasAttribute('data-rubric'))return;p.rubric[Number(t.dataset.rubric)]=t.checked;save();show();});show();
}
function report({n,lang,s,save,container,title,openQuestions,oldFields}){
 initialize(n,s);const L=data.common[lang],D=data.lessons[n-1][lang],p=s.sp;
 const old=Array.isArray(s.report)&&s.report.some(validText)?'<details class="sp-old"><summary>'+e(L.old)+'</summary>'+s.report.map((v,i)=>'<p><b>'+e(oldFields?.[i]||String(i+1))+':</b> '+e(v)+'</p>').join('')+'</details>':'';
 container.innerHTML='<h3>'+e(L.report)+'</h3><p>'+e(L.reportIntro)+'</p>'+old+
 D.fields.map((field,i)=>'<div class="formfield"><label for="sp-report-'+i+'">'+(i+1)+'. '+e(field[0])+'</label><textarea id="sp-report-'+i+'" placeholder="'+e(field[1])+'" rows="3"></textarea></div>').join('')+
 '<h3>'+e(L.check)+'</h3>'+D.checks.map((v,i)=>'<label class="checkrow"><input type="checkbox" data-report-check="'+i+'" '+(p.reportChecks[i]?'checked':'')+'><span>'+e(v)+'</span></label>').join('')+
 (n===8?'<div id="sp-rubric"></div>':'')+'<div class="row"><button class="button primary" type="button" id="sp-save-report">'+e(L.save)+'</button><button class="button" type="button" id="'+(n===1?'download-report':'export')+'">↓ '+e(L.download)+'</button></div><p id="report-status" role="status"></p>';
 const feedback=container.querySelector('#report-status');
 function textStatus(msg){feedback.textContent=msg;}
 function savedMessage(){try{const k='itlab-storage-check';localStorage.setItem(k,'1');localStorage.removeItem(k);return L.saved;}catch(_){return L.noStorage;}}
 D.fields.forEach((v,i)=>{const a=container.querySelector('#sp-report-'+i);a.value=p.report[i];a.addEventListener('input',()=>{p.report[i]=a.value;p.reportConfirmed=false;p.reportChecks=p.reportChecks.map(()=>false);container.querySelectorAll('[data-report-check]').forEach(x=>x.checked=false);save();textStatus(savedMessage());});});
 container.addEventListener('change',ev=>{const t=ev.target;if(!t.hasAttribute('data-report-check'))return;p.reportChecks[Number(t.dataset.reportCheck)]=t.checked;p.reportConfirmed=false;save();textStatus(savedMessage());});
 if(n===8)renderRubric(container.querySelector('#sp-rubric'),lang,s,save);
 container.querySelector('#sp-save-report').onclick=()=>{p.reportConfirmed=p.report.every(validText)&&allTrue(p.reportChecks,D.checks.length)&&(n!==8||rubric(n,s).passed);save();textStatus(p.reportConfirmed?L.done+' · '+savedMessage():L.incomplete+(n===8?' '+L.rubricIntro:''));};
 container.querySelector('#'+(n===1?'download-report':'export')).onclick=()=>{
  const text=[title,L.self,'',...D.fields.flatMap((f,i)=>[f[0]+':',p.report[i]||'—','']),...openQuestions.flatMap((q,i)=>[q+':',s.open[i]||'—','']),...(n===8?[L.final+': '+rubric(n,s).score+' / 40','']:[]),L.check+':',...D.checks.map((v,i)=>(p.reportChecks[i]?'[x] ':'[ ] ')+v),...(old?[L.old,...s.report.map((v,i)=>(oldFields?.[i]||String(i+1))+': '+v)]:[])].join('\r\n');
  download('stage01-lesson'+String(n).padStart(2,'0')+'-'+lang+'-report.txt','\ufeff'+text);textStatus(savedMessage());
 };
 textStatus(status(n,s)[3]?L.done+' · '+savedMessage():savedMessage());
}
function resetSimulation(n,s,save,lang,host){
 const L=data.common[lang],b=document.createElement('button');b.type='button';b.className='button';b.id='sp-reset-sim';b.textContent=L.resetSim;
 b.addEventListener('click',()=>{if(!confirm(L.resetSimConfirm))return;
  if(n===1){s.visited=[];s.journey=0;s.ram=8;s.demand=6;s.scenario='office';s.choice=null;s.memorySeen={};s.compareChoices={};for(const k of ['explore','journey','memory','compare'])delete s.flags[k];}
  else{s.sim={};s.decision=null;delete s.flags.sim;delete s.flags.decision;}
  save();location.reload();
 });
 const row=document.createElement('div');row.className='row';row.append(b);host.append(row);
}
function overview(lang,ui){
 const L=data.common[lang],main=document.querySelector('.main');if(!main)return;
 const sec=document.createElement('section');sec.className='panel';sec.id='stage-results';main.append(sec);
 const names=[L.sim,L.quiz,L.open,L.report];
 const rows=()=>Array.from({length:8},(_,i)=>({n:i+1,s:read(i+1),status:status(i+1)}));
 const reviewHTML=()=>{const r=rows(),missing=r.filter(x=>!x.status.every(Boolean));const scored=r.filter(x=>Number.isInteger(x.s.best));return '<p><b>'+e(L.total)+': '+scored.reduce((sum,x)=>sum+x.s.best,0)+' / 48</b> · '+e(L.quizAttempted)+': '+scored.length+' / 8</p><h3>'+e(L.review)+'</h3>'+(missing.length?'<p>'+e(L.remaining)+'</p><ul>'+missing.map(x=>'<li><a href="lesson-0'+x.n+'.html?lang='+lang+'">'+e(ui.stages[x.n-1])+'</a> — '+x.status.map((ok,i)=>ok?'':names[i]).filter(Boolean).map(e).join(', ')+'</li>').join('')+'</ul>':'<p class="feedback">'+e(L.noReview)+'</p>');};
 const render=()=>{
  sec.innerHTML='<h2>'+e(L.summary)+'</h2><p>'+e(L.progressNote)+'</p><div class="sp-summary-table"><table><thead><tr><th>IT/LAB</th>'+names.map(x=>'<th>'+e(x)+'</th>').join('')+'<th>'+e(L.score)+'</th></tr></thead><tbody>'+Array.from({length:8},(_,i)=>{const n=i+1,s=read(n),st=status(n,s);return '<tr><td><a href="lesson-0'+n+'.html?lang='+lang+'">'+n+'. '+e(ui.stages[i])+'</a></td>'+st.map((x,j)=>'<td title="'+e(x?L.done:L.todo)+'" aria-label="'+e(x?L.done:L.todo)+'">'+(x?'✓':'—')+(j>=2?'<small> '+e(L.self)+'</small>':'')+'</td>').join('')+'<td>'+(Number.isInteger(s.best)?s.best+' / 6':'—')+'</td></tr>';}).join('')+'</tbody></table></div><p><strong>'+e(L.final)+': '+rubric(8,read(8)).score+' / 40 · '+e(rubric(8,read(8)).passed?L.passed:L.notPassed)+'</strong></p>'+reviewHTML()+'<p class="small">'+e(L.privacy)+'</p><div class="row"><button type="button" class="button" id="sp-export">'+e(L.exportProgress)+'</button><label class="button">'+e(L.importProgress)+'<input type="file" id="sp-import" accept="application/json,.json" style="max-width:180px"></label></div><p id="sp-transfer-status" role="status"></p>';
  sec.querySelector('#sp-export').onclick=()=>{const lessons={};for(let n=1;n<=8;n++)lessons[n]=read(n);download('itlab-stage01-progress.json',JSON.stringify({format:'itlab-stage01-progress-v1',lessons},null,2),'application/json');};
  sec.querySelector('#sp-import').onchange=async ev=>{
    const f=ev.target.files?.[0], msg=sec.querySelector('#sp-transfer-status');if(!f)return;
    try{
      if(f.size>1000000)throw Error('size');
      const p=JSON.parse(await f.text());
      if(p?.format!=='itlab-stage01-progress-v1'||!p.lessons||typeof p.lessons!=='object'||Object.keys(p.lessons).length!==8)throw Error('format');
      const clean={};for(let n=1;n<=8;n++)clean[n]=sanitize(n,p.lessons[n]);
      if(!confirm(L.importConfirm))return;
      const prev={};for(let n=1;n<=8;n++)prev[n]=localStorage.getItem(key(n));
      try{for(let n=1;n<=8;n++)localStorage.setItem(key(n),JSON.stringify(clean[n]));}catch(err){for(let n=1;n<=8;n++){if(prev[n]===null)localStorage.removeItem(key(n));else localStorage.setItem(key(n),prev[n]);}throw err;}
      location.reload();
    }catch(_){msg.textContent=L.importError;}
  };
 };render();
}
function sanitize(n,s){
 if(!s||typeof s!=='object'||Array.isArray(s))throw Error('state');
 const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
 const str=x=>typeof x==='string'?x.slice(0,20000):'';
 const int=(x,min,max,def)=>Number.isInteger(x)&&x>=min&&x<=max?x:def;
 const list=(x,allowed)=>Array.isArray(x)?[...new Set(x.filter(y=>allowed.includes(y)))]:[];
 const flags={};for(const k of ['sim','decision','quiz','report','explore','journey','memory','compare'])if(s.flags?.[k]===true)flags[k]=true;
 const a={flags,answers:arr(s.answers,6,null).map(x=>int(x,0,3,null)),checked:s.checked===true,best:int(s.best,0,6,null),open:arr(s.open,2,'').map(str),report:arr(s.report,n===1?6:5,'').map(str)};
 const sp=isObj(s.sp)?s.sp:{};
 a.sp={report:arr(sp.report,data.lessons[n-1].ru.fields.length,'').map(str),reportChecks:arr(sp.reportChecks,3,false).map(x=>x===true),openChecks:arr(sp.openChecks,2,null).map(v=>arr(v,3,false).map(x=>x===true)),rubric:arr(sp.rubric,14,false).map(x=>x===true),reportConfirmed:sp.reportConfirmed===true};
 if(n===1){a.visited=list(s.visited,['cpu','ram','ssd','gpu','board','cool']);a.journey=int(s.journey,0,4,0);a.ram=[8,16,32].includes(s.ram)?s.ram:8;a.demand=int(s.demand,2,32,6);a.scenario=['office','code','3d'].includes(s.scenario)?s.scenario:'office';a.choice=['A','B','C'].includes(s.choice)?s.choice:null;a.memorySeen={ok:s.memorySeen?.ok===true,short:s.memorySeen?.short===true};a.compareChoices={};for(const k of ['office','code','3d'])if(['A','B','C'].includes(s.compareChoices?.[k]))a.compareChoices[k]=s.compareChoices[k];}
 else{
  a.decision=int(s.decision,0,2,null);const t=isObj(s.sim)?s.sim:{};a.sim={};
  if(n===2)a.sim={apps:list(t.apps,[0,1,2]),launched:list(t.launched,[0,1,2]),closed:t.closed===true,actions:int(t.actions,0,100000,0)};
  if(n===3)a.sim={step:int(t.step,0,3,0)};
  if(n===4)a.sim={step:int(t.step,0,4,0)};
  if(n===5)a.sim={rights:arr(t.rights,3,null).map(v=>arr(v,2,false).map(x=>x===true)),ok:t.ok===true};
  if(n===6)a.sim={case:int(t.case,0,2,0),seen:list(t.seen,[0,1,2]),solved:list(t.solved,[0,1,2])};
  if(n===7)a.sim={step:int(t.step,0,5,0),verified:t.verified===true};
  if(n===8)a.sim={checks:list(t.checks,[0,1,2,3,4,5,6,7])};
 }
 return a;
}
window.ITLAB_SP={data,key,read,initialize,status,completed,updateProgress,quiz,report,overview,rubric,sanitize,resetSimulation};
})();
