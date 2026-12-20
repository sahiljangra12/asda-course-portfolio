/* Practice sessions use stable question IDs. Only the presentation order is random. */
window.Practice = (() => {
  const {names, arrow, progress, record, num} = Studio;
  const bank = new Map();
  names.forEach((title,i) => {
    const n=i+1, info={title,n,link:'#topics/'+n};
    bank.set('t'+n, {...info,...TOPICS[n].quiz});
    APPLICATIONS[i].forEach(([q,a,b,c,d,why],j) => {
      bank.set('a'+n+'-'+j,{...info,q,options:[a,b,c,d],answer:0,why});
    });
  });
  for(const l of LABS) bank.set('l'+l.id,{title:l.title,link:'#labs/'+l.id,...LEARN[l.id].quiz});
  const ids=[...bank.keys()], topics=ids.filter(id=>bank.get(id).n);
  const app=topics.filter(id=>id.startsWith('a'));
  const rounds=progress.rounds ||= {};
  const results=progress.results ||= {};
  const result=id=>id.startsWith('t')?progress.checks[id.slice(1)]:results[id];
  const count=keys=>keys.filter(k=>result(k)===true).length;
  const misses=()=>ids.filter(id=>result(id)===false);
  const byTopic=n=>topics.filter(id=>bank.get(id).n===n);
  const score=s=>s.picks.filter((a,i)=>a===bank.get(s.keys[i]).answer).length;
  const done=s=>s && s.pos===s.keys.length;
  const modes={daily:'Daily practice',mixed:'Mixed practice',review:'Review mistakes'};
  const modeName=id=>Object.hasOwn(modes,id)?modes[id]:names[Number(id.slice(1))-1];
  const valid=id=>Object.hasOwn(modes,id)||(/^t\d+$/.test(id)&&bank.has(id));
  function date(){
    const d=new Date();
    return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
  }
  function daily(){
    const day=date();
    return [app[day%12],app[12+(day%14)],app[26+((day+5)%14)]];
  }
  function shuffle(a){
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function grade(id,ok){
    if(id.startsWith('t')) progress.checks[id.slice(1)]=ok;
    else results[id]=ok;
    record({});
  }
  function current(mode){
    const s=rounds[mode];
    if(!s || !s.keys?.length || !s.keys.every(id=>bank.has(id)))return;
    if(mode==='daily'&&s.day!==date())return;
    if(mode==='review'){
      const pending=misses();
      if(done(s)&&pending.length)return;
      if(!done(s)&&pending.some(id=>!s.keys.includes(id)))return;
      if(!done(s)&&s.keys.slice(s.picks.length).some(id=>result(id)===true))return;
    }
    return s;
  }
  function make(mode){
    let keys;
    if(mode==='daily')keys=daily();
    else if(mode==='review')keys=misses();
    else if(mode==='mixed'){
      const prefer=id=>result(id)===false?0:result(id)===true?2:1;
      const ranked=shuffle([...topics]).sort((a,b)=>prefer(a)-prefer(b));
      const seen=new Set();
      keys=ranked.filter(id=>{
        const n=bank.get(id).n;
        if(seen.has(n))return false;
        seen.add(n);return true;
      }).slice(0,5);
    } else keys=byTopic(+mode.slice(1));
    const s={keys,picks:[],day:date(),pos:0,orders:keys.map(k=>shuffle(bank.get(k).options.map((_,i)=>i)))};
    rounds[mode]=s;record({});
    return s;
  }
  function dailyLabel(){
    const s=current('daily');
    return done(s)?'Daily results · '+score(s)+'/3 correct':s?'Resume daily practice':'Daily practice';
  }
  function overview(){
    const m=misses().length, s=current('mixed'), day=current('daily');
    const labs=ids.filter(id=>id.startsWith('l'));
    return `<div class="page-head practice-head">
      <div><div class="eyebrow">Quick practice · 20 topics</div><h1>Practice</h1>
        <p>Start with three questions for today, or mix five topics. Each answer comes with a worked explanation.</p>
        <div class="act-row"><a class="primary" href="#practice/daily">${dailyLabel()} ${arrow}</a>
        <a class="secondary" href="#practice/mixed">${s&&!done(s)?'Resume mixed set':done(s)?'Mixed results':'Mix 5 topics'}</a></div>
        ${day&&done(day)?'<small>Today’s set is complete. Three new questions arrive tomorrow.</small>':''}
      </div>
      <aside class="practice-map"><div class="map-title"><h2>Practice by topic</h2><strong>${count(topics)}/${topics.length} correct</strong></div>
        <div class="map-grid">${names.map((name,i)=>{
          const n=i+1,ks=byTopic(n),c=count(ks),retry=ks.some(k=>result(k)===false);
          const label='Topic '+n+' · '+name+' · '+c+' of 3 correct'+(retry?' · review':'');
          return `<a href="#practice/t${n}" aria-label="${label}" title="${label}" class="${retry?'todo':c===3?'passed':c?'partial':''}">${num(n)}<span>${ks.map(id=>`<i class="${result(id)===true?'hit':result(id)===false?'miss':''}"></i>`).join('')}</span></a>`;
        }).join('')}</div>
        <div class="map-legend"><span>${count(labs)}/${labs.length} lab checks passed</span>${m?`<a href="#practice/review">Review ${m} missed →</a>`:'<span>No mistakes to review</span>'}</div>
      </aside></div>
      <nav class="quick-links" aria-label="Study resources">
      <label>Topic <select aria-label="Practice a topic"><option value="">Choose a set of 3</option>${names.map((name,i)=>`<option value="t${i+1}">${num(i+1)} · ${name}</option>`).join('')}</select></label>
      <a href="#notebook">Formula notebook ${arrow}</a><a href="#exams/reading">Read plots &amp; tables ${arrow}</a>
      <a href="sheets/asda-formulas-and-tables.pdf" target="_blank" rel="noopener">Formula sheet (PDF) ${arrow}</a>
      </nav>`;
  }
  function session(root,mode,typeset){
    if(!valid(mode)){location.replace('#exams');return;}
    let s=current(mode)||make(mode);
    root.innerHTML='<div class="round-wrap"><div class="round-head"><a href="#exams">← All practice</a><span></span></div><section class="round-box"></section><div class="round-note"></div></div>';
    const card=root.querySelector('.round-box');
    const title=modeName(mode);
    function paint(focus=false){
      const {keys,pos,picks}=s, total=keys.length;
      root.querySelector('.round-head span').textContent=title;
      root.querySelector('.round-note').textContent=Studio.persistent()?'Progress is saved in this browser.':'Storage is unavailable. Keep this tab open to retain progress.';
      if(done(s)){
        const missed=keys.filter((k,i)=>picks[i]!==bank.get(k).answer);
        const again=mode==='review'?'Review again':mode==='mixed'?'New mixed set':'Try again';
        card.innerHTML=`<div class="eyebrow">${total?'Set complete':'Review'}</div>
          <h1 tabindex="-1">${total?score(s)+' of '+total+' correct':'You’re all caught up.'}</h1>
          <p>${missed.length?(misses().length?'Open a question below to review the reasoning, or try the missed questions again.':'You have since corrected your mistakes. Open a question below to revisit the reasoning.'):total?'You answered every question in this set correctly.':'Missed topic, practice and lab questions will appear here.'}</p>
          <div class="act-row">${mode==='review'?(misses().length?`<button class="primary" data-new>${again} ${arrow}</button>`:''):(misses().length?'<a class="primary" href="#practice/review">Review mistakes →</a>':'')}
          ${!misses().length&&mode!=='mixed'?'<a class="primary" href="#practice/mixed">Mixed practice →</a>':''}
          ${!['daily','review'].includes(mode)?`<button data-new class="${misses().length?'secondary':'primary'}">${again} ${arrow}</button>`:''}
          <a class="secondary" href="#exams">All practice</a></div>
          <div class="review-list">${keys.map((k,i)=>{
            const q=bank.get(k),ok=picks[i]===q.answer;
            return `<details><summary><span class="${ok?'hit':'miss'}">${ok?'✓ Correct':'× Missed'}</span>${q.title}</summary>
              <p><b>${q.q}</b></p>${ok?'':`<p>Your answer was <em>${q.options[picks[i]]}</em>.</p>`}
              <p><strong>${q.options[q.answer]}</strong></p><p>${q.why}</p><a href="${q.link}">Open ${q.title} →</a></details>`;
          }).join('')}</div>`;
      } else {
        const q=bank.get(keys[pos]), pick=picks[pos], locked=pick!==undefined;
        const letters='ABCDEFGH', ok=pick===q.answer;
        card.innerHTML=`<div class="round-progress" aria-hidden="true">${keys.map((k,i)=>`<i class="${i<picks.length?picks[i]===bank.get(k).answer?'hit':'miss':i===pos?'now':''}"></i>`).join('')}</div>
        <div class="round-tag"><span>Question ${pos+1} of ${total}</span><span>${q.title}</span></div>
        <h1 tabindex="-1">${q.q}</h1>
        <div class="choices">${s.orders[pos].map((i,j)=>`<button type="button" data-answer="${i}" ${locked?'disabled':''} class="${locked?i===q.answer?'correct':i===pick?'incorrect':'':''}"><b>${letters[j]}</b><span>${q.options[i]}</span><strong>${locked&&i===q.answer?'✓':locked&&i===pick?'×':''}</strong></button>`).join('')}</div>
        ${locked?`<div class="reason ${ok?'correct':'incorrect'}" tabindex="-1"><strong>${ok?'Correct.':'The answer is '+letters[s.orders[pos].indexOf(q.answer)]+'.'}</strong> ${q.why}</div>
          <div class="act-row"><button type="button" class="primary" data-next>${pos+1===total?'See results':'Next question'} ${arrow}</button><a class="lesson-link" href="${q.link}">Review ${q.n?'topic '+num(q.n):'lab'} →</a></div>`:''}`;
      }
      typeset(card);
      if(focus){
        const target=card.querySelector('.reason')||card.querySelector('h1');
        target.focus({preventScroll:true});
        if(target.matches('h1'))window.scrollTo({top:0,behavior:'instant'});
        else if(card.getBoundingClientRect().bottom>innerHeight-68)card.querySelector('.act-row').scrollIntoView({block:'nearest',behavior:'instant'});
      }
    }
    card.onclick=e=>{
      const b=e.target.closest('button');
      if(!b||b.disabled)return;
      if(b.hasAttribute('data-new'))s=make(mode);
      else if(b.hasAttribute('data-next')&&s.picks.length>s.pos){s.pos++;record({});}
      else if(b.hasAttribute('data-answer')&&s.picks.length===s.pos){
        const choice=+b.dataset.answer, key=s.keys[s.pos];
        s.picks.push(choice);grade(key,choice===bank.get(key).answer);
      } else return;
      paint(true);
    };
    paint();
  }
  return {overview,session,grade,dailyLabel,misses};
})();
