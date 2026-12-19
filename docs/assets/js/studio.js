/* Course navigation, local learning history and the first experiment. */
window.Studio = (() => {
  const $ = q => document.querySelector(q);
  const items = COURSE.modules.flatMap(m => m.items);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'asda-study-v1';
  const series = (n, f) => Array.from({length:n}, (_,i)=>f(i)).join('');
  const num = n => String(n).padStart(2,'0');
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
  const save = (k, data) => {try { localStorage.setItem(k, data); } catch {}};
  function load() {
    let p;
    try {p = JSON.parse(localStorage.getItem(key));} catch {}
    if (!p || typeof p !== 'object' || !p.checks || typeof p.checks !== 'object') return {checks:{}};
    return p;
  }
  const progress = load();
  function record(changes) {
    Object.assign(progress, changes);
    save(key, JSON.stringify(progress));
  }

  const top = $('.top'), mobile = $('#nav-toggle'), theme = $('#theme');
  function closeMenus(except) {
    top.querySelectorAll('details').forEach(d=>{if(d!==except) d.open=false;});
    if(!except) mobile.setAttribute('aria-expanded','false');
  }
  mobile.onclick = () => {
    const show = mobile.getAttribute('aria-expanded')!=='true';
    closeMenus();
    mobile.setAttribute('aria-expanded', String(show));
  };
  document.addEventListener('click', e=>{
    if(e.target.closest('#nav-toggle')) return;
    const d = e.target.closest('.dropdown');
    if(d && e.target.closest('summary')) {
      closeMenus(d);
      if(d.classList.contains('settings')) mobile.setAttribute('aria-expanded','false');
    } else if(!e.target.closest('.sections') || e.target.closest('a')) closeMenus();
  });
  document.addEventListener('keydown', e=>{
    if(e.key==='Escape') {
      if(mobile.getAttribute('aria-expanded')==='true') mobile.focus();
      else top.querySelector('details[open] summary')?.focus();
      closeMenus();
    }
  });
  top.addEventListener('focusout', e=>{if(e.relatedTarget && !top.contains(e.relatedTarget)) closeMenus();});
  function syncTheme() {
    const dark = document.documentElement.dataset.theme==='dark';
    theme.setAttribute('aria-pressed', String(dark));
    theme.title = dark?'Switch to light mode':'Switch to dark mode';
    theme.firstElementChild.innerHTML = dark?'<circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/>':'<path d="M21 13a9 9 0 0 1-10-10 9 9 0 1 0 10 10Z"/>';
    $('meta[name="theme-color"]').content = dark?'#191817':'#fbfaf7';
  }
  theme.onclick = () => {
    const root=document.documentElement;
    root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
    save('asda-theme',root.dataset.theme);
    syncTheme();
  };
  syncTheme();

  const names = ['Probability & counting','Conditional probability','Binomial distributions','Law of large numbers','Central limit theorem','Standardisation','Confidence intervals','Hypothesis tests','The bootstrap','Maximum likelihood','Bayesian updating','Linear regression','Regression diagnostics','Bias and variance','Model selection','Ridge and lasso','Regularisation','Logistic regression','Classification metrics','Neural networks'];
  const times=[7,9,9,7,8,7,10,10,9,10,8,8,8,11,10,10,9,11,11,12];
  const level = n => n<=6?'Foundations':n<=13?'Intermediate':'Advanced';
  const status = n => progress.checks[n]===true?'✓ Completed':progress.checks[n]===false?'Review':progress.last===n?'In progress':level(n);

  /* Small, topic-specific illustrations. Only the hovered or focused tile moves. */
  function drawing(n) {
    const line=(x,y,X,Y,cls='')=>`<path class="${cls}" d="M${x} ${y} L${X} ${Y}"/>`;
    const dot=(x,y,r=3,cls='')=>`<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
    const path=(d,c='')=>`<path d="${d}" class="${c}"/>`;
    const curve=(fn,c='')=>path('M'+series(81,i=>`${i*2+10} ${fn(i*2+10).toFixed(1)} `),c);
    const bell=(mu,sd,h,c)=>curve(x=>79-h*Math.exp(-.5*((x-mu)/sd)**2),c);
    const bars=(f,l=19)=>series(l,i=>`<rect x="${14+i*(156/l)}" y="${79-f(i)}" width="${120/l}" height="${f(i)}" rx="1.6" style="--i:${i}"/>`);
    const baseline=line(6,80,174,80,'axis');
    const rand = S.rng(n+300);
    const scatter=()=>series(37,i=>{let x=12+rand.u()*155;return dot(x,81-.36*x+rand.normal(0,9),2+rand.u(),'point');});
    const layers=[[20,53,83],[10,36,65,90],[29,70]];
    let shapes;
    switch(n){
      case 1: shapes=series(3,i=>`<g transform="translate(${43+47*i},${[57,36,57][i]})"><circle r="22" class="coin"/><circle r="17" class="rim"/><text y="6">${i===1?'T':'H'}</text></g>`); break;
      case 2: shapes=dot(72,49,33,'venn')+dot(108,49,33,'venn alt')+'<text x="58" y="55">A</text><text x="122" y="55">B</text>'; break;
      case 3: shapes=bars(i=>2+63*Math.exp(-.5*((i-6)/3.1)**2))+baseline;break;
      case 4: shapes=curve(x=>49+Math.sin(x*.72)*400/x+Math.cos(x*.18)*140/x)+line(8,49,174,49,'dash');break;
      case 5: shapes=series(27,i=>series(Math.round(11*Math.exp(-.5*((i-13)/4.7)**2)),j=>dot(12+6*i,76-j*5.3,2.1,'point')))+bell(90,29,62,'accent')+baseline;break;
      case 6: shapes=bell(56,16,57)+bell(110,27,38,'accent')+baseline;break;
      case 7: shapes=series(8,i=>line(19+i*20,49-Math.sin(i*3)*24,19+i*20,75-Math.sin(i*3)*24)+dot(19+i*20,62-Math.sin(i*3)*24))+line(10,60,172,60,'dash');break;
      case 8: shapes=bell(90,30,60)+line(130,25,130,80,'dash')+series(10,i=>line(130+i*4,79,130+i*4,79-60*Math.exp(-.5*((40+i*4)/30)**2),'accent'))+baseline;break;
      case 9: shapes=series(30,i=>dot((i%10)*15+22,26+Math.floor(i/10)*24,5,(i*7)%4===1?'alt':''));break;
      case 10: shapes=bell(79,31,61)+line(79,18,79,80,'dash')+dot(79,18,5,'alt')+baseline; break;
      case 11: shapes=bell(64,34,31,'dash')+bell(108,18,63)+baseline;break;
      case 12: shapes=scatter()+line(8,78,172,19,'accent');break;
      case 13: shapes=scatter()+line(8,78,172,19,'dash')+line(8,75,172,36)+dot(163,85,5,'alt');break;
      case 14: shapes=curve(x=>17+65*Math.exp(-x/50))+curve(x=>82-x*x/480,'accent')+curve(x=>26+(x-88)**2/134,'dash');break;
      case 15: shapes=bars(i=>18+40*Math.exp(-.5*((i-5)/2)**2),9)+baseline+dot(107,11,4,'alt');break;
      case 16: shapes=dot(49,49,31,'venn')+path('M98 49l34-34 34 34-34 34Z','accent')+line(9,49,172,49,'axis');break;
      case 17: shapes=series(8,i=>line(15,i*10+10,165,47+(i-4)*3,i%2?'accent':''));break;
      case 18: shapes=curve(x=>80-62/(1+Math.exp((90-x)/12)))+series(15,i=>dot(14+11*i,i<7?79:18,2.8,'alt'));break;
      case 19: shapes=curve(x=>82-65*Math.sqrt(1-((170-x)/160)**2))+line(10,82,170,17,'dash')+dot(50,39,4,'alt');break;
      case 20: shapes=series(2,l=>layers[l].map(y=>layers[l+1].map(z=>line(27+l*63,y,90+l*63,z,'network')).join('')).join(''))+layers.map((a,i)=>a.map(y=>dot(27+i*63,y,6,i===1?'alt':'')).join('')).join('');
    }
    return `<svg class="sketch" aria-hidden="true" viewBox="0 0 180 100">${shapes}</svg>`;
  }
  const tile = (n,full=false) => `<a href="#topics/${n}" class="lesson tint-${(n-1)%4}">
    <span class="illustration"><small>${num(n)}</small>${drawing(n)}</span>
    <span class="lesson-body"><small>${status(n)} · ~${times[n-1]} min</small>
    <strong>${full?items[n-1].title:names[n-1]}</strong><span>${SIMS.SIM[n].title}.</span></span>
    <span class="lesson-go">Open topic ${arrow}</span></a>`;
  function daily(){
    const d=new Date();
    const day=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
    return [1+day%6,7+day%7,14+day%7];
  }
  function journey(){
    const done = items.filter(t=>progress.checks[t.n]===true).length;
    const last = items.find(t=>t.n===progress.last), retry=items.find(t=>progress.checks[t.n]===false);
    const next = last && progress.checks[last.n]!==true?last:items.find(t=>t.n>(last?.n||0)&&progress.checks[t.n]!==true)||items.find(t=>progress.checks[t.n]!==true);
    const lab=LABS.find(l=>l.id===progress.lab);
    const chapter=START.find((c,i)=>i===progress.chapter);
    if(!last && !lab && !chapter) return '';
    const resume = progress.view==='labs' && lab?['#labs/'+lab.id,lab.title]:
      progress.view==='start' && chapter?['#start/ch'+progress.chapter,chapter.q]:next?['#topics/'+next.n,names[next.n-1]]:['#exams/mock','Mock final'];
    const suggestion = LABS.find(l=>(next||last||items[0]).labs.includes(l.id)) || LABS[0];
    return `<section class="journey"><div><small>Welcome back</small><a href="${resume[0]}">Continue · ${resume[1]} ${arrow}</a></div>
      <div><small>${done} of 20 topic checks passed</small><progress max="20" value="${done}">${done}/20</progress></div>
      <div><small>${retry?'Review this topic':'Suggested lab'}</small><a href="${retry?'#topics/'+retry.n:'#labs/'+suggestion.id}">${retry?names[retry.n-1]:suggestion.title} ${arrow}</a></div>
      <div><small>Daily practice</small><a href="#topics/${daily()[0]}/check">3 questions ${arrow}</a></div></section>`;
  }
  const symbols=[
    '<path d="M12 5C8 2 5 3 2 4v15c3-1 6-2 10 1 4-3 7-2 10-1V4c-3-1-6-2-10 1v15"/>',
    '<path d="M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10"/>',
    '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14a8 3 0 0 0 16 0V5M4 12a8 3 0 0 0 16 0"/>',
    '<path d="m9 6-6 6 6 6M15 6l6 6-6 6M14 3l-4 18"/>'
  ];
  function home(){
    return `<div class="front">
      <section class="welcome">
        <div class="intro">
          <div class="eyebrow">Applied statistics &amp; data science</div>
          <h1>Learn statistics<br>by <em>running it.</em></h1>
          <p>Run an experiment, change the numbers and see why the maths works. Start with a coin flip and work your way up to neural networks.</p>
          <div class="opening"><a class="primary" href="#start">Start from zero ${arrow}</a>
            <button type="button" data-film="home"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path fill="currentColor" stroke="none" d="M10 7.5v9l7-4.5z"/></svg>Watch tour <small>${FILMS.home}</small></button></div>
        </div>
        <figure class="first-lab">
          <figcaption><span><i></i>Live experiment</span><a href="#topics/5">Central limit theorem ${arrow}</a></figcaption>
          <div class="distribution"><canvas role="img" aria-label="Distribution of 10,000 sample means"></canvas></div>
          <div class="parameters"><b>Sample size</b><div role="group" aria-label="Sample size">${[1,2,5,10,30].map(n=>`<button type="button" data-size="${n}" aria-pressed="${n===5}">${n}</button>`).join('')}</div><button type="button" class="reroll" title="Run again" aria-label="Run experiment again"><svg viewBox="0 0 24 24"><path d="M3 5v6h6M4 10a8.5 8.5 0 1 1 1 7"/></svg></button></div>
          <p aria-live="polite" id="reading"></p><p class="hint">Try 1, then 30. See how averaging more draws from 0 to 10 narrows the spread.</p>
        </figure>
      </section>
      ${journey()}
      <nav class="counts" aria-label="Course overview">${[['topics','20','topics'],['labs',LABS.length,'interactive labs'],['datasets',DATASETS.length,'dataset stories'],['code','Python','in your browser']].map(([url,value,label],i)=>`<a href="#${url}"><svg viewBox="0 0 24 24">${symbols[i]}</svg><b>${value}</b> ${label}</a>`).join('')}</nav>
      <section class="showcase"><div class="shelf"><div><div class="eyebrow">Interactive lessons</div><h2>Explore the topics</h2></div><a href="#topics">All 20 topics ${arrow}</a></div>
        <div class="lessons">${[1,5,12,20].map(n=>tile(n)).join('')}</div>
      </section></div>`;
  }
  function catalogue() {
    return `<div class="wrap study"><div class="page-head"><p class="kicker">20 topics · 8 modules</p><h1>Learn by topic</h1><p>Choose a question to explore, then try the simulation and check your understanding. Time estimates cover the main lesson.</p>
      <button class="primary" data-search>Find a topic ${arrow}</button></div>${journey()}
      <nav class="module-links" aria-label="Jump to module">${COURSE.modules.map((m,i)=>`<a href="#topics/${m.id}">${num(i+1)} · ${m.title}</a>`).join('')}</nav>
      ${COURSE.modules.map((m,i)=>`<section id="${m.id}" class="unit"><div class="eyebrow">Module ${num(i+1)}</div><h2>${m.title}</h2>
        <div class="lessons">${m.items.map(it=>tile(it.n,true)).join('')}</div></section>`).join('')}</div>`;
  }

  /* Equal-width bins over the same 0–10 range for every sample size.
     The line is the matching normal density, scaled to expected bin counts. */
  function plot(root) {
    const canvas=root.querySelector('.distribution canvas'), ctx=canvas.getContext('2d');
    const group=root.querySelector('.first-lab'), bins=61, trials=10000;
    let n=5, seed=187, current, frame, change;
    function paint({heights,reference}){
      const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(2,devicePixelRatio||1);
      if(!w || !h) return;
      if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
        canvas.width=Math.round(w*ratio); canvas.height=Math.round(h*ratio);
      }
      ctx.setTransform(ratio,0,0,ratio,0,0);
      ctx.clearRect(0,0,w,h);
      const styles=getComputedStyle(group), color=k=>styles.getPropertyValue('--'+k).trim();
      const width=w-26, step=width/bins, floor=h-27, max=floor-35, mid=w/2;
      const dark=document.documentElement.dataset.theme==='dark';
      const line=(x,y,x2,y2,stroke,weight=1)=>{
        ctx.lineWidth=weight;ctx.strokeStyle=stroke;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();
      };
      ctx.font=`600 ${w<400?11:13}px Barlow,sans-serif`;
      ctx.textAlign='center';ctx.fillStyle=color('dim');
      for(let k=0;k<=10;k++){
        const x=13+width*k/10;
        line(x,22,x,floor,color('gb'),.65);
        if(w>425||k%2===0)ctx.fillText(k,x,floor+19);
      }
      for(let j=0;j<4;j++)line(13,floor-j*max/4,w-13,floor-j*max/4,color('gb'),.55);
      const palette=ctx.createLinearGradient(12,0,w-12,0);
      [dark?'#f2c58a':'#dfa746',dark?'#ff8f70':'#d05c31',dark?'#ff8392':'#961837',dark?'#ff9c88':'#b52b39',dark?'#ffcb89':'#de9742'].forEach((c,i)=>palette.addColorStop(i*.25,c));
      const gap=Math.min(step,max/21),radius=.385*gap;
      ctx.fillStyle=palette;
      ctx.beginPath();
      heights.forEach((v,i)=>{
        const x=13+step*(i+.5), rows=Math.round(max*v/gap);
        for(let j=0;j<rows;j++){
          const y=floor-(j+.58)*gap;
          ctx.moveTo(x+radius,y);ctx.arc(x,y,radius,0,2*Math.PI);
        }
      });
      ctx.fill();
      ctx.beginPath();
      reference.forEach((v,k)=>ctx.lineTo(13+k*width/(reference.length-1),floor-max*v));
      ctx.lineWidth=2;ctx.strokeStyle=color('ink');ctx.stroke();
      ctx.setLineDash([3,4]);line(mid,21,mid,floor,color('ink'),.9);ctx.setLineDash([]);
      ctx.fillStyle=color('ink');ctx.fillText('μ = 5',mid,14);
      line(13,floor,w-13,floor,color('gb2'));
    }
    const hint=group.querySelector('.hint');
    const readout=group.querySelector('#reading');
    function simulate(animate){
      const random=S.rng(seed++), counts=Array(bins).fill(0);
      for(let i=0;i<trials;i++){
        let total=0;
        for(let j=0;j<n;j++)total+=random.u();
        counts[Math.floor(total/n*bins)]++;
      }
      const sd=10/Math.sqrt(12*n);
      const normal=Array.from({length:181},(_,i)=>trials*10/bins*S.normPdf(i/18,5,sd));
      const peak=Math.max(...counts,...normal);
      const next={heights:counts.map(x=>x/peak),reference:normal.map(x=>x/peak)};
      cancelAnimationFrame(frame);
      const prev=current;
      if(!animate||!prev||motion.matches){current=next;paint(current);}
      else {
        const t0=performance.now();
        function tick(now){
          const t=1-Math.pow(1-Math.min(1,(now-t0)/480),3);
          const blend=k=>prev[k].map((x,i)=>x+(next[k][i]-x)*t);
          current={heights:blend('heights'),reference:blend('reference')};paint(current);
          if(t<1)frame=requestAnimationFrame(tick);
        }
        frame=requestAnimationFrame(tick);
      }
      const text=`10,000 samples of ${n} ${n===1?'draw':'draws'} from a uniform distribution on 0–10. The curve shows a normal approximation. Standard error ${sd.toFixed(2)}.`;
      canvas.setAttribute('aria-label',text);canvas.title=text;
      if(animate)hint.textContent=n===1?'A single draw is equally likely anywhere from 0 to 10. Try averaging 30 draws.':
        'Each sample averages '+n+' independent draws. The standard error is 10 ÷ √(12 × '+n+') ≈ '+sd.toFixed(2)+'.';
      readout.innerHTML=`<span>10,000 sample means</span><span>Normal curve</span><b>SE = ${sd.toFixed(2)}</b>`;
    }
    group.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{
      n=+b.dataset.size;
      group.querySelectorAll('[data-size]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      simulate(true);
    });
    group.querySelector('.reroll').onclick=()=>simulate(true);
    simulate(false);
    const observer=new ResizeObserver(()=>paint(current));observer.observe(canvas);
    change=new MutationObserver(()=>paint(current));change.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    return ()=>{observer.disconnect();change.disconnect();cancelAnimationFrame(frame);};
  }
  function topicActions(n){
    return `<div class="topicActions"><button type="button" data-to="watch" class="primary">Try the experiment ${arrow}</button>
      <button type="button" data-to="check">Check yourself</button>
      <label><select aria-label="Choose another topic">${items.map(t=>`<option value="${t.n}" ${n===t.n?'selected':''}>${num(t.n)} · ${names[t.n-1]}</option>`).join('')}</select></label>
      <small>${status(n)} · ~${times[n-1]} min</small></div>`;
  }
  const projects = ['04','09','04','05','06','02','06','04','05','04','04','07','03','01','01','02','01','08','09','08'];
  function application(n){
    const id='p'+projects[n-1],ds=DATASETS.find(x=>x.id===id);
    return `<aside class="apply"><div><small>Explore a related dataset · ${ds.code}</small><h3>${ds.title}</h3><p>${ds.q}</p></div><a href="#datasets/${id}">Explore the data ${arrow}</a></aside>`;
  }
  function jump(id){
    const node=document.getElementById(id);
    if(node)node.scrollIntoView({behavior:motion.matches?'instant':'smooth',block:'start'});
  }
  function visit(root,view,arg){
    closeMenus();
    root.dataset.view=view;
    const actions=root.querySelector('.topicActions');
    if(actions){
      const n=+arg;
      record({last:n,view});
      actions.querySelector('select').onchange=e=>location.hash='#topics/'+e.target.value;
      actions.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>jump(b.dataset.to));
      const quiz=root.querySelector('.quiz');
      const series=daily();
      const round=location.hash.endsWith('/check')?series.indexOf(n):-1;
      if(round>=0){
        const note=document.createElement('span');
        note.className='daily';
        note.textContent='Daily practice · '+(round+1)+' of 3';
        quiz.prepend(note);
      }
      if(location.hash.endsWith('/check'))requestAnimationFrame(()=>jump('check'));
      quiz.addEventListener('click',e=>{
        const b=e.target.closest('button[data-i]');
        if(!b||quiz.dataset.scored)return;
        const ok=b.classList.contains('right');
        progress.checks[n]=ok;record({});
        actions.querySelector('small').textContent=status(n)+' · ~'+times[n-1]+' min';
        quiz.dataset.scored='1';
        const again=document.createElement('button');
        again.className='retry';
        again.textContent=ok?'Review the experiment':'Try again';
        again.onclick=()=>{
          if(ok) return jump('watch');
          quiz.querySelectorAll('.opts button').forEach(x=>{x.disabled=false;x.classList.remove('right','wrong');});
          quiz.querySelector('.why').hidden=true;
          delete quiz.dataset.scored;quiz.querySelector('.ask-context')?.remove();quiz.querySelector('.draft')?.remove();again.remove();quiz.querySelector('.opts button').focus();
        };
        if(round>=0&&!quiz.querySelector('.next-round')){
          const next=document.createElement('a');
          next.href=round<2?'#topics/'+series[round+1]+'/check':'#home';
          next.className='next-round primary';
          next.textContent=round<2?'Next question →':'Finish practice';
          quiz.append(next);
        }
        quiz.append(again);
        if(!ok)Experiments.askLink(quiz,'Explain my mistake',()=>`In ${names[n-1]}, ${quiz.querySelector('.q').innerText} I picked “${b.innerText}”. What did I miss?`);
      });
    }
    if(view==='labs')record({view,lab:root.querySelector('.labpick').value});
    if(view==='start'){
      const chapters=[...root.querySelectorAll('.chap')];
      const saved=progress.chapter;
      if(saved>0 && chapters[saved]){
        const primary=root.querySelector('.page-head [data-ch]');
        primary.dataset.ch=saved;primary.textContent='Resume chapter '+(saved+1);
      }
      const remember=i=>{if(progress.chapter!==i||progress.view!=='start')record({view,chapter:i});};
      if(!Number.isInteger(saved))remember(0);
      if(arg==='ch'+saved && chapters[saved])requestAnimationFrame(()=>jump('ch'+saved));
      let active=false;
      root.querySelector('.flow').addEventListener('click',e=>{
        const section=e.target.closest('.chap'); if(section)remember(chapters.indexOf(section));
        active=true;
      });
      const io=new IntersectionObserver(entries=>{
        for(const e of entries)if(e.isIntersecting && (active||scrollY>500))remember(chapters.indexOf(e.target));
      },{rootMargin:'-30% 0px -40%'});
      chapters.forEach(c=>io.observe(c));
      window.addEventListener('hashchange',()=>io.disconnect(),{once:true});
    }
  }
  return {visit,home,plot,catalogue,topicActions,application};
})();
