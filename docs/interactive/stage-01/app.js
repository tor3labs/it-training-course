/* Stage 1, lessons 2-8. Zero dependencies. Works from file:// and a static HTTPS host. */
(() => {
'use strict';
const data = JSON.parse(document.getElementById('course-data').textContent);
const params = new URLSearchParams(location.search);
let storedLang='ru'; try{storedLang=sessionStorage.getItem('itlab-lang-v3')||'ru';}catch(_){}
let lang = params.get('lang') || window.ITLAB_TEST_LANG || storedLang;
if (!['ru','hy','en'].includes(lang)) lang='ru';
const lesson = Number(document.body.dataset.lesson)||0;
const L = data.ui[lang], D = lesson?data.lesson[lang]:null, C=lesson?data.scene[lang]:null;
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
const e = x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stageBase = 'itlab-s1-l';
const key = stageBase+lesson+'-v3';
const blank = ()=>({flags:{},sim:{},decision:null,answers:[null,null,null,null,null,null],checked:false,best:null,open:['',''],report:['','','','','']});
let state=blank(),storage=true;
try {const d=localStorage.getItem(key);if(d){const p=JSON.parse(d);if(p&&typeof p==='object')state={...blank(),...p,flags:p.flags&&typeof p.flags==='object'?p.flags:{},sim:p.sim&&typeof p.sim==='object'?p.sim:{}};}}catch(_){storage=false;}
if(!Array.isArray(state.answers)||state.answers.length!==6)state.answers=blank().answers;
if(!Array.isArray(state.open)||state.open.length!==2)state.open=['',''];
if(!Array.isArray(state.report)||state.report.length!==5)state.report=blank().report;
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch(_){storage=false;}progress();};
const flag=(k)=>{state.flags[k]=true;save();};
function url(n){return n===0?`index.html?lang=${lang}`:`lesson-${String(n).padStart(2,'0')}.html?lang=${lang}`;}
function allDone(n){if(n===1){try{const s=JSON.parse(localStorage.getItem('it-lab-s1-l1-progress-v1')||'{}');return s.flags&&Object.keys(s.flags).length>=6;}catch(_){return false;}}try{const p=JSON.parse(localStorage.getItem(stageBase+n+'-v3')||'{}');return ['sim','decision','quiz','report'].every(x=>p.flags&&p.flags[x]);}catch(_){return false;}}
function progress(){if(lesson){const num=['sim','decision','quiz','report'].filter(x=>state.flags[x]).length;$('#progress-fill').style.width=(num*25)+'%';$('#progress-count').textContent=`${num} / 4`;}
  const summary=$('#stage-count');if(summary)summary.textContent=Array.from({length:8},(_,i)=>allDone(i+1)?1:0).reduce((a,b)=>a+b,0)+' / 8';}

function addDetailedOutline() {
 const article=$('#article'), sidebar=$('#sidebar .sectionnav');
 if(!article||!sidebar)return;
 const headings=$('h2',article).filter(h=>h.textContent.trim().length>0);
 if(!headings.length)return;
 const details=document.createElement('details');details.className='topic-outline';details.open=!matchMedia('(max-width:1000px)').matches;
 const summary=document.createElement('summary');summary.textContent=`${L.reading} · ${headings.length}`;
 const list=document.createElement('div');list.className='topic-list';
 headings.forEach((h,i)=>{
   if(!h.id)h.id=`topic-${String(i+1).padStart(2,'0')}`;
   const a=document.createElement('a');a.href='#'+h.id;a.textContent=`${i+1}. ${h.textContent.trim()}`;
   list.appendChild(a);
 });
 details.append(summary,list);sidebar.appendChild(details);
}

function nav(){document.documentElement.lang=lang;document.title=lesson?(D.title+' · IT/LAB'):L.stage_title;
 $('.brand').href=url(0);$('#home-link').href=url(0);$('#home-link').textContent=L.home;
 $('#lang-buttons').innerHTML=['ru','hy','en'].map(l=>`<button data-lang="${l}" class="${l===lang?'active':''}" aria-pressed="${l===lang}">${l.toUpperCase()}</button>`).join('');
 $('#lang-buttons').addEventListener('click',ev=>{const b=ev.target.closest('[data-lang]');if(!b)return;const loc=new URL(location.href);loc.searchParams.set('lang',b.dataset.lang);try{sessionStorage.setItem('itlab-lang-v3',b.dataset.lang)}catch(_){}location.href=loc.href;});
 if(lesson){$('#sidebar').innerHTML=`<div class="sidecap">${e(L.course)}</div><div class="sidelinks">${L.stages.map((s,i)=>`<a class="lessonlink ${lesson===i+1?'current':''}" href="${url(i+1)}"><span>${i+1}</span>${e(s)} ${allDone(i+1)?'✓':''}</a>`).join('')}</div><div class="sep"></div><div class="sectionnav"><a href="#reading">${e(L.reading)}</a><a href="#lab">${e(L.lab)}</a><a href="#quiz">${e(L.quiz)}</a><a href="#report">${e(L.report)}</a></div><div class="sideprogress"><b>${e(L.progress)}</b><div class="meter"><div id="progress-fill"></div></div><div class="small" id="progress-count">0 / 4</div><div class="small">${e(L.progress_note)}</div></div>`;
  $('#hero-title').textContent=D.title;$('#hero-desc').textContent=L.course;$('#hero-course').textContent=`${L.stages[lesson-1]} · ${lesson} / 8`;
  $('#hero-start').textContent=L.start;$('#hero-try').textContent=L.try;
  $('#hero-start').href='#reading';$('#hero-try').href='#lab';
  $('#label-reading').textContent=L.reading;$('#label-lab').textContent=L.lab;$('#label-quiz').textContent=L.quiz;$('#label-report').textContent=L.report;
  $('#article').innerHTML=D.article;
  addDetailedOutline();
  const lesson1=lesson<=2?url(1):url(lesson-1);
  $('#prev').href=lesson1;$('#prev').textContent=lesson===2?L.prev_lesson+' 1':'← '+L.prev_lesson;
  $('#next').href=lesson===8?url(0):url(lesson+1);$('#next').textContent=lesson===8?L.finish:L.next_lesson+' →';
  $('#privacy').textContent=L.privacy;$('#lab-model').textContent=L.lab_model;$('#assessment').textContent=L.assessment;
  $('#report-privacy').textContent=L.proof;$('#reset').textContent=L.reset;
 }else{
  $('#sidebar').innerHTML=`<div class="sidecap">IT/LAB</div><div class="sidelinks">${L.stages.map((s,i)=>`<a class="lessonlink" href="${url(i+1)}"><span>${i+1}</span>${e(s)}</a>`).join('')}</div>`;
  $('#hero-title').textContent=L.stage_title;$('#hero-desc').textContent=L.stage_desc;$('#hero-course').textContent=L.course;
  $('#hero-start').href=url(1);$('#hero-start').textContent=L.start;
  $('#hero-try').href=url(2);$('#hero-try').textContent=L.try;
  $('#privacy').textContent=L.privacy;
  $('#tiles').innerHTML=L.stages.map((s,i)=>`<a class="tile" href="${url(i+1)}"><span class="badge">${i+1} / 8 ${allDone(i+1)?'✓ '+e(L.done):''}</span><h3>${e(s)}</h3><div class="small">${e(L.resume)} →</div></a>`).join('');
  $('#progress-caption').textContent=L.progress;$('#progress-note').textContent=L.progress_note;
 }
}
function feedbackBox(text,good){return `<div class="feedback ${good?'':'bad'}" role="status">${e(text)}</div>`;}
function decision(){const box=$('#decision');box.innerHTML=`<h3>${e(L.scenario)}</h3><p>${e(C.notice)}</p><div class="menuButtons">${C.options.map((x,i)=>`<button type="button" class="button ${state.decision===i?'selected':''}" data-decision="${i}">${e(x)}</button>`).join('')}</div>${state.decision===null?'':feedbackBox(state.decision===(C.decision??C.right)?L.correct+' '+(C.decision_why||C.why):L.incorrect+' '+(C.decision_why||C.why),state.decision===(C.decision??C.right))}`;
 box.onclick=(ev)=>{const b=ev.target.closest('[data-decision]');if(!b)return;state.decision=Number(b.dataset.decision);if(state.decision===(C.decision??C.right))flag('decision');else save();decision();};}
function sim(){const box=$('#simulation');let s=state.sim;
 let html=`<h3>${e(C.title)}</h3><p>${e(C.intro)}</p>`;
 if(lesson===2){
   if(!Array.isArray(s.apps))s.apps=[];
   const levels=[[23,1.7],[32,2.5],[8,.7]];const cpu=Math.min(100,7+s.apps.reduce((a,i)=>a+levels[i][0],0));const mem=Math.min(100,Math.round((2.1+s.apps.reduce((a,i)=>a+levels[i][1],0))/12*100));
   html+=`<div class="split"><div class="stat"><span>${e(C.cpu)}</span><strong>${cpu}%</strong><div class="bar"><div style="width:${cpu}%"></div></div></div><div class="stat"><span>${e(C.ram)} · 12 GB</span><strong>${mem}%</strong><div class="bar"><div style="width:${mem}%"></div></div></div></div><div class="small">${e(C.idle)}: CPU 7%, RAM 2.1 GB</div><div class="menuButtons" style="margin-top:15px">${C.apps.map((a,i)=>`<button class="button ${s.apps.includes(i)?'selected':''}" data-app="${i}">${s.apps.includes(i)?'× '+e(C.stop):'+ '+e(C.start)}: ${e(a)}</button>`).join('')}</div><p class="notice">${e(C.explain)}</p>`;
 } else if(lesson===3){
   s.step??=0;
   const dest=[['notes.txt'],[],[]];if(s.step>=1)dest[1]=['notes.txt'];if(s.step>=2)dest[1]=[],dest[2]=['notes.txt'];if(s.step>=3)dest[2]=['notes-final.txt'];
   html+=`<div class="filetree mono">${C.folders.map((folder,i)=>`<p>📁 ${e(folder)}/ ${dest[i].map(f=>'📄 '+e(f)).join(' · ')}</p>`).join('')}</div><div class="stepdots">${C.steps.map((v,i)=>`<span class="${i<s.step?'active':''}"></span>`).join('')}</div><p><b>${e(C.steps[Math.min(s.step,2)])}</b></p><div class="menuButtons">${C.buttons.map((x,i)=>`<button class="button ${s.step===i?'selected':''}" data-operation="${i}">${e(x)}</button>`).join('')}</div>${s.step===3?feedbackBox(L.sim_complete,true):''}<p class="notice">${e(C.explain)}</p>`;
 }else if(lesson===4){
   s.step??=0;const step=Math.min(s.step,3);
   html+=`<div class="stepdots">${C.steps.map((v,i)=>`<span class="${i<s.step?'active':''}"></span>`).join('')}</div><p><b>${e(C.steps[step])}</b></p><p>${e(C.questions[step])}</p>${s.step<4?`<div class="menuButtons">${C.choices[step].map((x,i)=>`<button class="button" data-wizard="${i}">${e(x)}</button>`).join('')}</div>`:''}${s.last===undefined?'':feedbackBox(s.ok?L.correct+' '+C.why[s.lastStep??step]:L.incorrect+' '+C.why[step],!!s.ok)}${s.step===4?feedbackBox(L.sim_complete,true):''}`;
 }else if(lesson===5){
   s.rights??=[[false,false],[false,false],[false,false]];
   html+=`<p class="small">${e(C.table_help)}</p><table class="rights"><thead><tr><th></th>${C.rights.map(n=>`<th>${e(n)}</th>`).join('')}</tr></thead><tbody>${C.roles.map((r,i)=>`<tr><td>${e(r)}</td>${C.rights.map((right,j)=>`<td><input aria-label="${e(r)}: ${e(right)}" type="checkbox" data-rights="${i}-${j}" ${s.rights[i][j]?'checked':''}></td>`).join('')}</tr>`).join('')}</tbody></table><p><button class="button primary" data-check-rights="true">${e(L.check)}</button></p>${s.msg?feedbackBox(s.msg,s.ok):''}<p class="notice">${e(C.explain)}</p>`;
 }else if(lesson===6){
   s.case??=0;s.seen??=[];s.solved??=[];
   const k=s.case;
   html+=`<div class="menuButtons">${C.cases.map((x,i)=>`<button class="button ${k===i?'selected':''}" data-case="${i}">${i+1}</button>`).join('')}</div><p><b>${e(C.cases[k])}</b></p><button class="button" data-evidence="1">🔎 ${e(C.checks[k])}</button>${s.seen.includes(k)?`<div class="stat"><b>${e(C.evidence[k])}</b></div><p>${e(L.choose)}</p><div class="menuButtons">${C.hyp.map((q,i)=>`<button class="button" data-hypothesis="${i}">${e(q)}</button>`).join('')}</div>`:`<p class="notice">${e(L.sim_hint)}</p>`}${s.feedback?feedbackBox(s.feedback,s.ok):''}<p class="small">${s.solved.length} / 3 ${e(L.completed)}</p><p class="notice">${e(C.explain)}</p>`;
 }else if(lesson===7){
   s.step??=0; const copied=s.step>=1; const work=s.step===0||s.step===1?C.original:s.step===2?C.edited:s.step===3?C.lost:C.original;
   html+=`<div class="split"><div class="stat"><span>${e(C.status)}</span><div class="mono">${e(work)}</div></div><div class="stat"><span>${e(C.copy)}</span><div class="mono">${e(copied?C.original:C.none)}</div></div></div><div class="stepdots">${C.actions.map((x,i)=>`<span class="${i<s.step?'active':''}"></span>`).join('')}</div><div class="menuButtons">${C.actions.map((a,i)=>`<button class="button ${i===s.step?'selected':''}" data-backup="${i}">${e(a)}</button>`).join('')}</div>${s.step===5?feedbackBox(L.sim_complete,true):''}<p class="notice">${e(C.explain)}</p>`;
 }else if(lesson===8){
   s.checks??=[];
   html+=`<p class="small">${e(L.legend)}</p>${C.items.map((item,i)=>`<label class="checkrow"><input type="checkbox" data-acceptance="${i}" ${s.checks.includes(i)?'checked':''}><span>${e(item)}</span></label>`).join('')}<b>${s.checks.length} / 8 ${e(L.completed)}</b><p class="notice">${e(C.explain)}</p>`;
 }
 box.innerHTML=html;
 box.onclick=ev=>{
   const b=ev.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-app')){const i=Number(b.dataset.app);if(s.apps.includes(i))s.apps=s.apps.filter(x=>x!==i);else s.apps.push(i);s.actions=(s.actions||0)+1;if(s.actions>=3)flag('sim');else save();sim();}
   else if(b.hasAttribute('data-operation')){if(Number(b.dataset.operation)!==s.step){s.notice=L.sim_hint;return;}s.step++;if(s.step===3)flag('sim');else save();sim();}
   else if(b.hasAttribute('data-wizard')){const i=Number(b.dataset.wizard);const old=s.step;s.lastStep=old;s.last=i;s.ok=i===C.right[old];if(s.ok){s.step++;if(s.step===4)flag('sim');else save();}else save();sim();}
   else if(b.hasAttribute('data-check-rights')){const target=[[true,false],[true,true],[true,true]];s.ok=JSON.stringify(s.rights)===JSON.stringify(target);s.msg=s.ok?L.correct:L.incorrect+' '+C.table_help;if(s.ok)flag('sim');else save();sim();}
   else if(b.hasAttribute('data-case')){s.case=Number(b.dataset.case);s.feedback='';save();sim();}
   else if(b.hasAttribute('data-evidence')){if(!s.seen.includes(s.case))s.seen.push(s.case);save();sim();}
   else if(b.hasAttribute('data-hypothesis')){const chosen=Number(b.dataset.hypothesis);s.ok=chosen===s.case;s.feedback=s.ok?L.correct+' '+C.evidence[s.case]:L.incorrect+' '+C.evidence[s.case];if(s.ok&&!s.solved.includes(s.case))s.solved.push(s.case);if(s.solved.length===3)flag('sim');else save();sim();}
   else if(b.hasAttribute('data-backup')){const choice=Number(b.dataset.backup);if(choice!==s.step)return;s.step++;if(s.step===5)flag('sim');else save();sim();}
 };
 if(lesson===5){box.onchange=ev=>{const c=ev.target.closest('[data-rights]');if(!c)return;const [i,j]=c.dataset.rights.split('-').map(Number);s.rights[i][j]=c.checked;s.msg='';save();};}
 if(lesson===8){box.onchange=ev=>{const c=ev.target.closest('[data-acceptance]');if(!c)return;const i=Number(c.dataset.acceptance);s.checks=c.checked?[...new Set([...s.checks,i])]:s.checks.filter(x=>x!==i);if(s.checks.length===8)flag('sim');else save();sim();};}
}
function quiz(){const box=$('#quiz-body');box.innerHTML=D.quiz.map((q,i)=>`<fieldset class="question ${state.checked?(state.answers[i]===q.answer?'correct':'wrong'):''}"><legend>${i+1}. ${e(q.q)}</legend>${q.options.map((opt,j)=>`<label class="option"><input type="radio" name="question-${i}" value="${j}" ${state.answers[i]===j?'checked':''}><span><b>${'ABCD'[j]}.</b> ${e(opt)}</span></label>`).join('')}${state.checked?feedbackBox(`${'ABCD'[q.answer]}. ${q.why}`,state.answers[i]===q.answer):''}</fieldset>`).join('')+`<div class="row"><button class="button primary" id="check-answers">${e(state.checked?L.retry:L.check)}</button><strong class="score" id="score">${e(state.checked?L.graded+': '+state.answers.filter((a,i)=>a===D.quiz[i].answer).length+'/6':L.answered+': '+state.answers.filter(a=>a!==null).length+'/6')}</strong></div><p>${e(L.open_intro)}</p>${D.open.map((q,i)=>`<div class="formfield"><label for="open-${i}">${i+7}. ${e(q)}</label><textarea id="open-${i}" rows="3"></textarea></div>`).join('')}`;
 box.onchange=ev=>{let x=ev.target;if(x.type==='radio'&&x.name.startsWith('question-')){const i=Number(x.name.split('-')[1]);state.answers[i]=Number(x.value);state.checked=false;save();quiz();}};
 $('#check-answers').onclick=()=>{if(state.checked){state.checked=false;save();quiz();return;}if(state.answers.some(x=>x===null)){$('#score').textContent=L.all_answer;return;}state.checked=true;const score=state.answers.filter((a,i)=>a===D.quiz[i].answer).length;state.best=Math.max(state.best??0,score);flag('quiz');quiz();};
 D.open.forEach((q,i)=>{const f=$('#open-'+i);f.value=state.open[i]||'';f.oninput=()=>{state.open[i]=f.value;save();};});
}
function report(){const box=$('#report-body');box.innerHTML=L.fields.map((field,i)=>`<div class="formfield"><label for="report-${i}">${i+1}. ${e(field)}</label><textarea rows="${i===4?4:2}" id="report-${i}"></textarea></div>`).join('')+`<div class="row"><button class="button primary" id="export">↓ ${e(L.download)}</button><span class="small" id="report-status">${e(L.save_note)}</span></div>`;
 L.fields.forEach((f,i)=>{let x=$('#report-'+i);x.value=state.report[i]||'';x.oninput=()=>{state.report[i]=x.value;save();};});
 $('#export').onclick=()=>{const txt=[D.title,'',...L.fields.flatMap((f,i)=>[f+':',state.report[i]||'—','']),...D.open.flatMap((f,i)=>[f+':',state.open[i]||'—',''])].join('\r\n');const blob=new Blob(['\ufeff'+txt],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`stage01-lesson${String(lesson).padStart(2,'0')}-${lang}-report.txt`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);flag('report');$('#report-status').textContent=L.done;};
}
nav();if(lesson){sim();decision();quiz();report();$('#reset').onclick=()=>{if(!confirm(L.confirm))return;state=blank();save();location.reload();};}progress();
})();
