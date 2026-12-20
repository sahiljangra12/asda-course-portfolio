/* Formula names index the same expressions and descriptions used in the lessons. */
window.Notebook = (() => {
  const {names, num, arrow} = Studio;
  const titles=[
    ['Equally likely outcomes','Combinations','Complement rule'],
    ['Conditional probability','Bayes’ rule','Expected value'],
    ['Cumulative distribution function','Poisson probability','Upper tail'],
    ['Variance of the sample mean','Chebyshev’s inequality','Law of large numbers'],
    ['Central limit theorem','Normal approximation for the mean'],
    ['Standard score','Normal cumulative probability','Changing units'],
    ['95% interval for a proportion','One-proportion z-test'],
    ['Welch’s t-statistic','Two-sided p-value'],
    ['Bootstrap standard error','Maximum likelihood estimator'],
    ['Cramér–Rao bound','Large-sample MLE distribution','Bernoulli information'],
    ['Bayesian posterior','Beta–binomial update','Posterior mean'],
    ['Simple linear regression','Least-squares coefficients','Residual sum of squares'],
    ['Coefficient of determination','Variance inflation factor'],
    ['K-fold cross-validation','Ridge coefficients','Bias–variance decomposition'],
    ['Akaike information criterion','Bayesian information criterion'],
    ['Ridge penalty','Lasso penalty'],
    ['Penalty and prior variance','Shrinkage toward the mean'],
    ['Logistic function','Log odds','Binary cross-entropy loss'],
    ['Logistic score equations','Sensitivity, specificity and precision','Poisson regression','Generalised linear model'],
    ['Forward pass','Logical gates','Linear layers without activation']
  ];
  const formulas=titles.flatMap((labels,i)=>TOPICS[i+1].formulas.map(([tex,words],j)=>({
    id:(i+1)+'-'+j,n:i+1,tex,words,title:labels[j]
  })));
  const key='asda-notebook-v1';
  let book;
  try{book=JSON.parse(localStorage.getItem(key));}catch{}
  if(!book?.notes || !book?.pins)book={notes:{},pins:{}};
  const pinned=()=>formulas.filter(f=>book.pins[f.id]);
  const annotated=()=>names.map((_,i)=>i+1).filter(n=>book.notes[n]?.trim());
  // Another tab may save a different topic while a lesson is open here.
  window.addEventListener('storage',event=>{
    if(event.key!==key)return;
    try{
      const next=JSON.parse(event.newValue);
      if(next?.notes&&next?.pins)book=next;
      else if(!next)book={notes:{},pins:{}};
    }catch{}
  });
  const savedText=()=>'Saved in this browser';
  const warning='Storage unavailable. Download your notes before leaving.';
  function store(){
    try{localStorage.setItem(key,JSON.stringify(book));return true;}catch{return false;}
  }
  const bookmark='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4Z"/></svg>';
  function mark(f){
    const selected=!!book.pins[f.id];
    return `<button class="mark" type="button" data-mark="${f.id}" aria-label="Save ${f.title}" aria-pressed="${selected}">${bookmark}${selected?'Saved':'Save'}</button>`;
  }
  // Each independent equality can wrap onto its own line while keeping fractions intact.
  function equation(tex){
    const parts=tex.split(/,\\q{1,2}uad\s*/);
    return '<div class="formula formula-parts">'+parts.map(t=>`<div>$$${t}$$</div>`).join('')+'</div>';
  }
  function card(f,link){
    return `<article class="fcard" data-formula="${f.id}">
      <header><h3>${f.title}</h3>${mark(f)}</header>
      ${equation(f.tex)}<p>${f.words}</p>
      ${link?`<a class="topic-ref" href="#topics/${f.n}/maths">${num(f.n)} · ${names[f.n-1]} ${arrow}</a>`:''}</article>`;
  }
  function note(n,open){
    return `<details class="note-entry" ${open?'open':''} data-note="${n}">
      <summary>${open?num(n)+' · '+names[n-1]:'My notes'}<span aria-live="polite"></span></summary>
      <textarea rows="4" maxlength="10000" aria-label="Notes for ${names[n-1]}" placeholder="What clicked? Try explaining it in your own words."></textarea>
      <footer><span>Stored in this browser</span>${open?`<a href="#topics/${n}">Open lesson →</a>`:'<a href="#notebook/notes">All notes →</a>'}</footer>
      </details>`;
  }
  function lesson(n){
    return `<div class="fgrid">${formulas.filter(f=>f.n===n).map(f=>card(f,false)).join('')}</div>
      <div class="notes-row"><a href="#notebook">${bookmark} Formula notebook ${arrow}</a><span role="status"></span></div>${note(n,false)}`;
  }
  function bind(root,refresh=()=>{}){
    for(const el of root.querySelectorAll('[data-note]')){
      const n=el.dataset.note, txt=el.querySelector('textarea'), status=el.querySelector('summary span');
      txt.value=book.notes[n]||'';
      if(txt.value)status.textContent='Has notes';
      txt.oninput=()=>{
        book.notes[n]=txt.value;
        const saved=store();
        status.textContent=saved?(txt.value?savedText():'Cleared'):warning;
        refresh('note',saved);
      };
    }
    for(const b of root.querySelectorAll('[data-mark]'))b.onclick=()=>{
      const id=b.dataset.mark;
      const on=b.getAttribute('aria-pressed')!=='true';
      book.pins[id]=on;
      b.setAttribute('aria-pressed',String(on));
      b.lastChild.textContent=on?'Saved':'Save';
      const saved=store();
      const notice=root.querySelector('.notes-row span');
      if(notice)notice.textContent=saved?(on?'Saved to notebook':'Removed from notebook'):warning;
      refresh('pin',saved);
    };
  }
  function download(){
    let out='# ASDA Lab · My notebook\n';
    names.forEach((name,i)=>{
      const n=i+1, text=book.notes[n]?.trim(), pins=pinned().filter(f=>f.n===n);
      if(!pins.length&&!text)return;
      out+='\n## '+num(n)+' · '+name+'\n\n';
      if(text)out+=text.split('\n').map(line=>'    '+line).join('\n')+'\n\n';
      pins.forEach(f=>{out+='### '+f.title+'\n\n$$\n'+f.tex+'\n$$\n\n'+f.words+'\n\n';});
    });
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([out],{type:'text/markdown;charset=utf-8'}));
    a.download='ASDA-notebook.md';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  function page(root,arg,typeset){
    const mode=['notes','saved'].includes(arg)?arg:'all';
    root.innerHTML=`<div class="wrap notebook"><div class="page-head"><div class="eyebrow">Personal study space</div>
      <h1>Formula notebook</h1><p>Find a formula, save it for revision or write a note in any lesson. Notes stay in this browser. Download them with your saved formulas as Markdown.</p>
      <div class="book-tools"><nav aria-label="Notebook">
        <a href="#notebook" data-mode="all">All ${formulas.length}</a>
        <a href="#notebook/saved" data-mode="saved"></a><a href="#notebook/notes" data-mode="notes"></a></nav>
        <button class="secondary" type="button" data-download>Download notebook ↓</button></div></div>
      <div class="book-filters"><input type="search" placeholder="${mode==='notes'?'Search notes':'Search formulas or topics'}" aria-label="Search the notebook">
      <select aria-label="Filter by topic"><option value="">All topics</option>${names.map((a,i)=>`<option value="${i+1}">${num(i+1)} · ${a}</option>`).join('')}</select>
      <span role="status"></span></div><div class="book-items"></div><div class="book-empty" hidden></div></div>`;
    const $=sel=>root.querySelector(sel), list=$('.book-items'), empty=$('.book-empty');
    const query=$('input'),select=$('select'),status=$('[role=status]'),dl=$('[data-download]');
    $('[data-mode='+mode+']').setAttribute('aria-current','page');
    function update(kind,saved=true){
      $('[data-mode=saved]').textContent='Saved ('+pinned().length+')';
      $('[data-mode=notes]').textContent='Notes ('+annotated().length+')';
      dl.disabled=!pinned().length&&!annotated().length;
      if(kind==='pin'&&mode==='saved')filter();
      if(!saved)status.textContent=warning;
    }
    const notes=mode==='notes';
    if(notes) list.innerHTML=names.map((_,i)=>note(i+1,true)).join('');
    else {
      list.classList.add('fgrid');
      list.innerHTML=formulas.map(f=>card(f,true)).join('');
      typeset(list);
    }
    function filter(){
      const normal=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').replace(/[-–]/g,' ');
      const words=normal(query.value).trim().split(/\s+/);
      let total=0;
      [...list.children].forEach((el,i)=>{
        const f=formulas[i], n=notes?i+1:f.n;
        const text=(names[n-1]+' '+(notes?(book.notes[n]||''):f.title+' '+f.words+' '+f.tex)).toLowerCase();
        const eligible=notes?(select.value||book.notes[n]?.trim()):(mode==='all'||book.pins[f.id]);
        el.hidden=!eligible||!!select.value&&n!==+select.value||!words.every(w=>normal(text).includes(w));
        if(!el.hidden)total++;
      });
      status.textContent=total+' '+(notes?'note':'formula')+(total===1?'':'s');
      empty.hidden=!!total;
      if(!total)empty.innerHTML=notes&&!annotated().length&&!select.value?
        '<h2>Start your first note</h2><p>Choose a topic above to open a blank page, or add notes below the formulas in a lesson.</p>':
        mode==='saved'&&!pinned().length?'<h2>Build a revision sheet</h2><p>Use Save on any formula to collect it here.</p><a class="secondary" href="#notebook">Browse formulas →</a>':
        '<p>No matches. Try fewer words or select another topic.</p><button class="secondary" type="button">Clear filters</button>';
      const reset=empty.querySelector('button');
      if(reset)reset.onclick=()=>{query.value='';select.value='';filter();query.focus();};
    }
    query.oninput=filter;select.onchange=filter;dl.onclick=download;
    bind(list,update);update();filter();
  }
  return {page,lesson,bind,equation};
})();
