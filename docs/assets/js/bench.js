/* Homepage experiments share a compact space. Keep each experiment's state on tab changes. */
window.Bench=(()=>{
  const experiments=[['Sampling',5],['Fit a line',12],['Bayes’ rule',2]];
  const seq=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const svg=(label,body)=>`<svg role="img" aria-label="${label}" viewBox="0 0 520 245">${body}</svg>`;
  function regression(box){
    const {flipper:x,mass:y}=DATA.penguins;
    const xc=S.mean(x), yc=S.mean(y), best=S.cov(x,y)/S.variance(x);
    const total=y.reduce((sum,v)=>sum+(v-yc)**2,0);
    const X=v=>52+(v-170)*7.36,Y=v=>206-(v-2000)*.042;
    const grid=seq(7,i=>`<path d="M${X(170+i*10)} 14V206"/><text x="${X(170+i*10)}" y="224">${170+10*i}</text>`)+
      seq(5,i=>`<path d="M42 ${Y(2000+i*1000)}H512"/><text text-anchor="end" x="36" y="${Y(2000+i*1000)+4}">${2+i}k</text>`);
    box.innerHTML=`<div class="distribution">${svg('Body mass by flipper length for 342 Palmer penguins',`
        <g class="gridlines">${grid}<text x="280" y="244">Flipper length (mm)</text><text x="76" y="13">Mass (g)</text></g>
        <g fill="var(--acc)" opacity=".8">${seq(x.length,i=>`<circle cx="${X(x[i])}" cy="${Y(y[i])}" r="2.75" opacity=".65"/>`)}</g>
        <path stroke="var(--ink)" stroke-width="2.8" class="fit-line"/>
        <circle cx="${X(xc)}" cy="${Y(yc)}" r="4" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>`)}</div>
      <div class="slope-line"><label for="demo-slope">Slope <output></output></label>
      <input type="range" id="demo-slope" min="0" max="65" step="0.01" value="18">
      <button type="button" class="secondary">Best fit</button></div>
      <div class="measure"><span>342 Palmer penguins</span><b></b></div><p aria-live="polite" class="hint"></p>`;
    const input=box.querySelector('input');
    function update(){
      const b=+input.value;
      const pred=v=>yc+(v-xc)*b;
      const rss=y.reduce((sum,v,i)=>sum+(v-pred(x[i]))**2,0), r2=1-rss/total;
      box.querySelector('output').textContent=b.toFixed(2);
      box.querySelector('.fit-line').setAttribute('d',`M${X(170)} ${Y(pred(170))}L${X(230)} ${Y(pred(230))}`);
      box.querySelector('.measure b').textContent='R² = '+r2.toFixed(3);
      box.querySelector('.hint').textContent=Math.abs(best-b)<.01?
        `The best fit explains ${(r2*100).toFixed(1)}% of the variation in mass. Each extra millimetre predicts ${b.toFixed(2)} g more.`:
        'Move the slope to raise R². The line pivots around the average flipper length and mass.';
      FX.fill(input);
    }
    input.oninput=update;
    box.querySelector('button').onclick=()=>{input.value=best.toFixed(2);update();};
    update();
  }
  function bayes(box){
    box.innerHTML=`<div class="distribution">${svg('A filter flags 90% of spam and 10% of ordinary email',`
      <g class="gridlines"><text x="260" y="22">1,000 emails · 90% of spam caught · 10% false alarm rate</text></g>
      ${seq(1000,i=>`<circle cx="${15+10*(i%50)}" cy="${41+10*Math.floor(i/50)}" r="3.8"/>`)}`)}</div>
      <div class="parameters"><b>Spam rate</b><div role="group" aria-label="Spam rate">${[1,5,10,25,50].map(n=>`<button type="button" data-rate="${n}">${n}%</button>`).join('')}</div></div>
      <div class="measure"><span></span><span></span><b></b></div><p class="hint" aria-live="polite"></p>`;
    const dots=box.querySelectorAll('circle'),buttons=box.querySelectorAll('button');
    function update(n){
      const hit=9*n, error=100-n, flagged=hit+error;
      dots.forEach((dot,i)=>dot.setAttribute('fill',i<hit?'var(--green)':i<flagged?'var(--acc)':'var(--gb)'));
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.rate===n)));
      const pct=(100*hit/flagged).toFixed(1);
      box.querySelector('.measure').innerHTML=`<span>${hit} spam caught</span><span>${error} false flags</span><b>${flagged} flagged</b>`;
      box.querySelector('.hint').textContent=`${hit} of ${flagged} flagged emails are spam (${pct}%). Try a different spam rate with the same filter.`;
    }
    buttons.forEach(b=>b.onclick=()=>update(+b.dataset.rate));
    update(1);
  }
  function mount(root){
    const figure=root.querySelector('.first-lab'),cap=figure.querySelector('figcaption'),link=cap.querySelector('a');
    const panels=experiments.map((_,i)=>{
      const panel=document.createElement('div');
      if(i===0)panel.append(...[...figure.children].filter(node=>node!==cap));
      else panel.hidden=true;
      panel.className='demo demo-'+i;
      figure.append(panel);
      return panel;
    });
    cap.insertAdjacentHTML('afterend',`<div class="bench-tabs" role="group" aria-label="Choose a live experiment">${experiments.map(([label],i)=>`<button type="button" aria-pressed="${i===0}">${label}</button>`).join('')}</div>`);
    const tabs=figure.querySelectorAll('.bench-tabs button');
    tabs.forEach((tab,i)=>tab.onclick=()=>{
      const n=experiments[i][1];
      link.href='#topics/'+n;
      link.firstChild.textContent=Studio.names[n-1]+' ';
      tabs.forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===i));panels[j].hidden=i!==j;});
      if(!panels[i].children.length)(i===1?regression:bayes)(panels[i]);
    });
    return Studio.plot(root);
  }
  return {mount};
})();
