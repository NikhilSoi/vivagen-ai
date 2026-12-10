'use strict';const $=id=>document.getElementById(id);let qs=[],caseData={},marks=[],remaining=600,deadline=null,interval=null;function el(tag,txt,cls){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e}function stop(){clearInterval(interval);interval=null;deadline=null;$('timer').textContent='Start timer'}function tick(){if(deadline!==null)remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));$('clock').textContent=`${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`;if(!remaining){stop();$('timer').textContent='Time ended';$('timer').disabled=true}}function resetTimer(){stop();remaining=Math.round(Math.min(60,Math.max(1,Number($('duration').value)||10))*60);$('timer').disabled=false;tick()}function update(){let total=marks.reduce((a,b)=>a+(b??0),0);$('total').textContent=total+' / 100';$('marked').textContent=marks.filter(x=>x!==null).length+' of 5 marked · provisional equal weighting'}function render(){const area=$('questions');area.replaceChildren();qs.forEach((q,i)=>{let a=el('article');a.append(el('div',`QUESTION ${i+1} / 5 · ${q.category}`, 'meta'),el('h3',q.question));let panel=el('div',undefined,'examiner');let b=el('button','Reveal examiner guidance','secondary');let solution=el('div',q.answer,'solution');solution.hidden=true;b.onclick=()=>{solution.hidden=!solution.hidden;b.textContent=solution.hidden?'Reveal examiner guidance':'Hide examiner guidance'};panel.append(b,solution);let label=el('label','Marks (0–20)');let inp=el('input');inp.type='number';inp.min=0;inp.max=20;inp.step=1;inp.className='score';inp.setAttribute('aria-label',`Marks for question ${i+1}`);inp.oninput=()=>{if(inp.value===''){marks[i]=null}else{let v=Math.max(0,Math.min(20,Math.round(Number(inp.value))));inp.value=v;marks[i]=v}update()};label.append(inp);panel.append(label);a.append(panel);area.append(a)});update()}
$('generate').onclick=()=>{if(qs.length&&!confirm('Replace the current question set and clear marks and feedback? Download any record you need first.'))return;caseData={student:$('student').value.trim(),acquirer:$('acquirer').value.trim()||'Acquirer',target:$('target').value.trim()||'Target startup',level:$('level').value};qs=VivaEngine.generate(caseData.level);marks=Array(5).fill(null);$('case').textContent=caseData.acquirer+' / '+caseData.target;$('feedback').value='';$('toolbar').hidden=false;$('assessment').hidden=false;resetTimer();render()};$('reset').onclick=()=>{if(qs.length&&!confirm('Clear this assessment? Download any record you need first.'))return;qs=[];marks=[];['student','acquirer','target','feedback'].forEach(id=>$(id).value='');$('questions').replaceChildren();$('toolbar').hidden=true;$('assessment').hidden=true;document.body.classList.remove('student');$('view').textContent='Student view';resetTimer()};$('timer').onclick=()=>{if(interval){tick();if(remaining)stop()}else{deadline=Date.now()+remaining*1000;interval=setInterval(tick,250);$('timer').textContent='Pause timer'}};$('view').onclick=()=>{$('view').textContent=document.body.classList.toggle('student')?'Examiner view':'Student view'};$('print').onclick=()=>window.print();function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));let a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}function csv(s){s=String(s??'');if(/^[\s]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}function rows(){return [['Student reference',caseData.student],['Acquirer',caseData.acquirer],['Target',caseData.target],['Difficulty',caseData.level],['Question','Category','Question text','Examiner guidance','Marks (out of 20)'],...qs.map((q,i)=>[i+1,q.category,q.question,q.answer,marks[i]??'Unmarked']),['Total awarded',marks.reduce((a,b)=>a+(b??0),0)],['Questions marked',marks.filter(x=>x!==null).length],['Feedback',$('feedback').value]]}$('export').onclick=()=>download('vivagen-assessment.csv','\ufeff'+rows().map(r=>r.map(csv).join(',')).join('\r\n'),'text/csv;charset=utf-8');$('exportText').onclick=()=>download('vivagen-assessment.txt',rows().map(r=>r.join(' | ')).join('\n'),'text/plain;charset=utf-8');

// Cloudflare AI connection. Credentials stay in page memory and are never exported.
const apiEndpoint = 'https://vivagen-api.nikhil-soi1989.workers.dev/api/generate';
let researchSummary = '', researchSources = [];
const aiBox = el('fieldset', undefined, 'examiner');
aiBox.append(el('legend', 'AI deal research'));
const modeLabel = el('label', 'Use AI to research the deal (OpenAI API charges apply)');
const mode = el('input'); mode.type = 'checkbox'; mode.id = 'aiMode'; mode.checked = true;
modeLabel.prepend(mode);
const tokenLabel = el('label', 'Lecturer access token');
const token = el('input'); token.type = 'password'; token.id = 'accessToken'; token.autocomplete = 'off'; token.placeholder = 'Private VIVA_ACCESS_TOKEN — not your OpenAI key';
tokenLabel.append(token);
const status = el('p', 'AI mode sends only the two company names and difficulty to Cloudflare and OpenAI. Student references, marks and feedback stay in this page.');
status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
aiBox.append(modeLabel, tokenLabel, status);
$('generate').parentElement.before(aiBox);
const contextBox = el('article', undefined, 'examiner'); contextBox.hidden = true;
$('questions').before(contextBox);
const oldRows = rows;
rows = function() {
 const out = oldRows();
 if(researchSummary) out.push(['Researched deal context', researchSummary], ...researchSources.map(s=>['Source',s.title,s.url]));
 return out;
};
const demoGenerate = $('generate').onclick;
const oldReset = $('reset').onclick;
$('reset').onclick = function() {
 oldReset();
 if(!qs.length){ contextBox.replaceChildren(); contextBox.hidden=true; researchSummary=''; researchSources=[]; }
};
$('generate').onclick = async function() {
 if(!mode.checked) {
  const previous=qs; demoGenerate();
  if(qs!==previous){researchSummary='';researchSources=[];contextBox.hidden=true;status.textContent='Offline question bank used. Company-specific facts were not researched.';}
  return;
 }
 const acquirer=$('acquirer').value.trim(), target=$('target').value.trim();
 if(!acquirer || !target){status.textContent='Enter both the acquirer and target startup.';return;}
 if(!token.value.trim()){status.textContent='Enter your private lecturer access token. The OpenAI key stays in Cloudflare.';token.focus();return;}
 if(qs.length && !confirm('Replace the current question set and clear marks and feedback? Download any record you need first.'))return;
 const nextCase={student:$('student').value.trim(),acquirer,target,level:$('level').value};
 $('generate').disabled=true;$('reset').disabled=true;mode.disabled=true;
 status.textContent='Researching the deal and preparing questions. This can take up to 90 seconds…';
 try {
  const response=await fetch(apiEndpoint,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token.value.trim()},body:JSON.stringify({acquirer,target,level:({basic:'easy',mixed:'medium',intermediate:'hard'})[nextCase.level]||'medium'}),signal:AbortSignal.timeout(100000)});
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||'AI service unavailable');
  if(!Array.isArray(data.questions)||data.questions.length!==5)throw new Error('Unexpected question format');
  caseData=nextCase; qs=data.questions; marks=Array(5).fill(null);
  researchSummary=data.summary; researchSources=(data.sources||[]).filter(s=>{try{return new URL(s.url).protocol==='https:'}catch{return false}});
  contextBox.replaceChildren(el('h3','Researched deal context — review before the viva'),el('p',researchSummary));
  researchSources.forEach(s=>{const p=el('p'),a=el('a',s.title||s.url);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';p.append(a);contextBox.append(p)});
  contextBox.hidden=false;$('case').textContent=acquirer+' / '+target;
  $('feedback').value='';$('toolbar').hidden=false;$('assessment').hidden=false;
  resetTimer();render();status.textContent='AI question set ready. Review the deal context, sources and examiner guidance. Numerical questions use hypothetical figures.';
 } catch(error) {status.textContent=error.name==='TimeoutError'?'Research timed out. Please retry.':error.message;}
 finally {$('generate').disabled=false;$('reset').disabled=false;mode.disabled=false;}
};
for(const p of document.querySelectorAll('p')) {
 if(p.textContent==='Three assignment-aligned questions and two numerical challenges. All numerical scenarios are hypothetical. No data is sent to a server.')
 p.textContent='Three deal-based questions and two numerical challenges. AI mode researches public sources; offline mode uses the question bank. All numerical scenarios are hypothetical.';
}

// Public class deal catalogue: company pairs only.
const classDeals = [["SAP","Qualtrics"],["Intuit","Credit Karma"],["PayPal","iZettle"],["PepsiCo","Poppi"],["L’Oréal","Aesop"],["Walmart","Vizio"],["Zijin Mining Group","Continental Gold"],["Facebook","Oculus VR"],["Facebook","Instagram"],["Uber","Careem"],["Google","Nest"],["Uber","Postmates"],["Google","YouTube"],["e.l.f. Beauty","Rhode"],["Stora Enso","De Jong Packaging"],["Cisco","AppDynamics"],["Coca-Cola","BodyArmor"],["Apple","Beats Electronics"],["Microsoft","Mojang"],["Salesforce","MuleSoft"],["Walmart","Jet.com"],["Amazon","Twitch"],["Google","Fitbit"],["Nvidia",""],["DoorDash","Wolt"],["eBay","Skype"],["Callaway","Topgolf"],["Amazon","Zappos"],["Unilever","Dollar Shave Club"],["VF Corporation","Supreme"],["Amazon","Zoox"],["Shopify","Deliverr"],["PayPal","Honey"],["Workday","Adaptive Insights"],["LinkedIn","Lynda.com"],["Estée Lauder","Deciem"],["Diageo","Casamigos"],["Adobe","Frame.io"],["Adobe","Marketo"],["Amazon","Ring"],["Microsoft","GitHub"],["Etsy","Depop"],["Tencent","Supercell"]];
const dealPanel = el('div'); dealPanel.style.gridColumn='1 / -1';
const dealLabel=el('label','Find a class deal');
const dealPicker=el('input');dealPicker.id='classDeal';dealPicker.setAttribute('list','classDealOptions');dealPicker.placeholder='Search acquirer or target…';dealPicker.autocomplete='off';dealPicker.setAttribute('aria-describedby','dealHelp');
const dealOptions=el('datalist');dealOptions.id='classDealOptions';
const dealEntries=classDeals.map(([acquirer,target])=>({acquirer,target,label:acquirer+' → '+(target||'Target to confirm')}));
dealEntries.sort((a,b)=>a.label.localeCompare(b.label)).forEach(d=>{const option=el('option');option.value=d.label;dealOptions.append(option)});
const dealHelp=el('p','42 ready-to-select deals · Nvidia target pending. You can also enter any company pair below.','muted');dealHelp.id='dealHelp';dealHelp.style.margin='7px 0 2px';
dealLabel.append(dealPicker);dealPanel.append(dealLabel,dealOptions,dealHelp);$('student').parentElement.before(dealPanel);
dealPicker.oninput=()=>{
 const match=dealEntries.find(d=>d.label===dealPicker.value);
 if(!match)return;
 $('acquirer').value=match.acquirer;$('target').value=match.target;
 dealHelp.textContent=match.target?'Selected: '+match.acquirer+' acquires '+match.target+'. AI mode researches the deal; offline mode uses generic questions.':'Nvidia selected. Enter the acquisition target below when confirmed.';
 if(!match.target)$('target').focus();
};
const resetWithDeals=$('reset').onclick;
$('reset').onclick=()=>{resetWithDeals();if(!qs.length){dealPicker.value='';dealHelp.textContent='42 ready-to-select deals · Nvidia target pending. You can also enter any company pair below.';}};
