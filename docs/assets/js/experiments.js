/* Prediction prompts, comparisons and focused views use the course simulations' own results. */
window.Experiments = (() => {
  const prompts = [
    ['With 23 people, is a shared birthday more likely than not?','Yes','No',0,'There are 253 pairs. With independent, equally likely birthdays the chance of a match is about 51%.'],
    ['For this rare condition, will most positive tests be true positives?','Yes','No',1,'There are many more healthy people, so even a small false positive rate matters.'],
    ['What happens to the average number of right turns if a bounce to the right becomes more likely?','It rises','It falls',0,'Each extra right turn adds one. The expected total is the number of rows times the chance of turning right.'],
    ['When you flip a fair coin 1,000 times, must exactly 500 be heads?','Yes','No',1,'The share tends to settle near one half, but the exact count varies.'],
    ['When a sample grows from 2 to 30, how does the spread of the averages change?','It widens','It narrows',1,'For independent draws, the standard error is the population standard deviation divided by the square root of the sample size.'],
    ['Which score is further above its own average in standard deviations?','ACT 28','SAT 1300',0,'Compare the standardised scores after subtracting each mean and dividing by its standard deviation.'],
    ['Over many polls, which intervals will catch the true share more often?','90% intervals','95% intervals',1,'Higher confidence requires wider intervals for the same sample.'],
    ['If a gap this large is common after shuffling, how strong is the evidence against the null?','Weak','Strong',0,'Shuffling shows how large a gap we could see by chance under the null.'],
    ['Can the same house price appear twice in a bootstrap sample?','Yes','No',0,'Drawing with replacement lets an observation appear more than once.'],
    ['After seven successes in ten independent shots, which probability maximises the likelihood?','0.50','0.70',1,'The Bernoulli maximum likelihood estimate is the observed fraction of successes.'],
    ['How does a positive review change the posterior mean satisfaction rate?','It rises','It falls',0,'A positive review adds one to the success count in the Beta update.'],
    ['Which line minimises the sum of squared vertical gaps?','The horizontal line','The least-squares fit',1,'The fitted line uses flipper length to predict mass. Compare its error with the mean-only prediction.'],
    ['Which distant point changes the fitted slope more?','One off the trend','One on the trend',0,'Influence depends on both leverage and how far the point falls from the fitted line.'],
    ['Will a more flexible model always do better on new data?','Yes','No',1,'Flexibility can reduce bias while increasing variation between samples.'],
    ['Can training R² fall when you add a predictor to the same least-squares fit?','Yes','No',1,'The old fit is still available by setting the new coefficient to zero. Watch the validation error instead.'],
    ['Which penalty can push a coefficient exactly to zero as the budget tightens?','Lasso','Ridge',0,'The corners of the lasso constraint make exact zeros possible.'],
    ['Can pulling early batting averages toward the league average improve predictions?','Yes','No',0,'Early estimates are noisy. Partial pooling can reduce the error across players.'],
    ['Does each extra hour multiply the odds or add a fixed amount to the probability?','Add probability','Multiply odds',1,'A one-unit increase in a predictor multiplies the odds by the exponential of its coefficient.'],
    ['What happens to sensitivity as you lower the decision threshold?','Stays level or rises','Falls',0,'More cases can be classified as positive, including some that were missed.'],
    ['Can a single straight line separate the inner points from the outer ring?','Yes','No',1,'Hidden units can combine linear boundaries into a nonlinear one.']
  ];
  function predict(n){
    const p=prompts[n-1];
    return `<section class="forecast"><div><small>Make a prediction</small><strong>${p[0]}</strong></div>
      <div>${p.slice(1,3).map((s,i)=>`<button type="button" aria-pressed="false" data-choice="${i}">${s}</button>`).join('')}</div><p role="status" hidden></p></section>`;
  }
  function bindPrediction(root,n){
    const p=prompts[n-1],box=root.querySelector('.forecast'),msg=box.querySelector('p');
    box.onclick=e=>{
      const b=e.target.closest('button');
      if(!b)return;
      box.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));
      msg.hidden=false;msg.textContent=(+b.dataset.choice===p[3]?'Exactly. ':'Try it and compare. ')+p[4];
    };
  }
  let focused, anchor, prevFocus, returnY;
  const body=document.body;
  function leave(){
    if(!focused)return;
    const node=focused;
    focused=null;
    const btn=node.querySelector('.expand');
    btn.textContent='Full screen';btn.setAttribute('aria-pressed','false');
    body.classList.remove('lab-open');
    body.querySelectorAll('[data-inert-lab]').forEach(x=>{x.inert=false;delete x.dataset.inertLab;});
    if(anchor.isConnected){
      anchor.replaceWith(node);
      window.scrollTo({top:returnY,behavior:'instant'});
      prevFocus?.focus({preventScroll:true});
      window.dispatchEvent(new Event('resize'));
    } else node.remove();
  }
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&focused)leave();});
  function expand(node,bar){
    const b=document.createElement('button');
    b.className='expand';b.type='button';b.textContent='Full screen';b.setAttribute('aria-pressed','false');
    bar.append(b);
    b.onclick=()=>{
      if(focused)return leave();
      prevFocus=b;returnY=scrollY;focused=node;anchor=document.createComment('experiment');
      node.replaceWith(anchor);body.append(node);
      body.classList.add('lab-open');
      for(const x of body.children)if(x!==node&&!x.inert&&x.tagName!=='SCRIPT'){
        x.inert=true;x.dataset.inertLab='1';
      }
      b.textContent='Exit full screen';b.setAttribute('aria-pressed','true');
      node.scrollTop=0;b.focus({preventScroll:true});window.dispatchEvent(new Event('resize'));
    };
  }
  // The shared Ask widget owns submission. Draft only a question containing public course values.
  function askLink(container,label,prompt){
    const b=document.createElement('button');
    b.type='button';b.className='ask-context';b.textContent=label;b.title='Prepare a question in Ask';
    b.onclick=()=>{
      const fab=document.querySelector('.ask-fab'),input=document.querySelector('.ask-in');
      const draft=prompt().replace(/\s+/g,' ').slice(0,300);
      if(!input||!fab){
        let hint=container.querySelector('.draft');
        if(!hint){hint=document.createElement('p');hint.className='draft';container.append(hint);}
        hint.textContent='Ask is offline. Suggested question — '+draft;
        return;
      }
      if(focused)leave();
      if(!document.querySelector('.ask-open')) fab.click();
      input.value=draft;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();
    };
    container.append(b);
  }
  function context(bar,title,values){
    askLink(bar,'Explain this graph',()=>`Explain the graph in plain language. ${title}. ${values()}`);
    askLink(bar,'Why did it change?',()=>`What explains the change in this experiment? ${title}. ${values(true)}`);
    askLink(bar,'Derive the formula',()=>`Show the formula step by step for this experiment. ${title}. ${values()}`);
    askLink(bar,'Quiz me',()=>`Give me a short question using these results and wait for my answer. ${title}. ${values()}`);
  }
  // Interpret readouts directly, without rerunning any estimators.
  function explain(n,x,s) {
    const value=i=>String(x[i]??'–').replace(/,/g,'');
    if(n===1&&s.rooms)return x[3]+' of '+s.rooms.toLocaleString()+' rooms had a shared birthday. Compare this with the theoretical 50.7%.';
    if(n===2&&value(1)==='0')return 'No positive tests yet. Run more tests to estimate the share of true positives.';
    if(n===9&&value(1)==='1')return 'One bootstrap sample gives one median. Draw more samples to estimate the spread.';
    if(x.includes('–') && (!+value(0)||n===6))return 'Run the experiment to see how the measurements change.';
    switch(n){
      case 1:return `With ${x[0]} people there are ${x[1]} possible pairs. The chance of a match is ${x[2]}.`;
      case 2:return `Of ${x[1]} positive tests, ${x[2]} are true positives. Compare that share with the prediction from Bayes’ rule.`;
      case 3:return `Compare the observed average with the predicted one (${x[1]}). The fraction with at most four right turns is ${x[3]}.`;
      case 4:return `Heads came up ${x[1]} times in ${x[0]} flips. The observed share is ${x[3]} away from one half.`;
      case 5:return `For ${x[1]}, the predicted spread of the averages is ${x[4]}. Compare it with the observed spread as you collect more samples.`;
      case 6:return `The scores are now on a common scale. The higher standardised score is ${x[3]}.`;
      case 7:return `${x[1]} of these intervals include the true share. Over many polls, compare that fraction with the chosen confidence level.`;
      case 8:return `${x[2]} of ${x[1]} shuffles produced a gap at least as extreme as the observed one. This fraction estimates the two-sided p-value.`;
      case 9:return `The median is ${x[0]}. Across ${x[1]} resamples the spread of the medians estimates its standard error (${x[2]}).`;
      case 10:return `The observed success rate is ${x[1]}. This is the value that makes the shots you observed most likely.`;
      case 11:return `After ${x[0]} reviews, the updated distribution is ${x[1]}. Its mean is ${x[2]}.`;
      case 12:{
        const r=1-s.x.reduce((a,x,i)=>a+(s.y[i]-s.a-s.bb*(x-s.xb))**2,0)/s.y.reduce((a,y)=>a+(y-s.yb)**2,0);
        const fit=Math.abs(s.B-s.bb)<.001&&Math.abs(s.A-s.a)<.01;
        return `Predicted mass = ${x[1]} ${+value(0)<0?'−':'+'} ${Math.abs(+value(0))} × flipper length. ${Math.abs(r)<.0005?'This line has the same squared error as predicting the mean.':`Squared error is ${Math.abs(100*r).toFixed(1)}% ${r>0?'lower':'higher'} than predicting the mean.`} ${fit?`The fit explains ${(100*r).toFixed(1)}% of the variation in body mass.`:''}`;
      }
      case 13:return `The slope is ${x[0]}, a change of ${x[1]} from the original fit. Compare the effect of points near the centre and far away.`;
      case 14:return `For ${x[0]}, expected test error is ${x[4]}. It includes squared bias, variance and noise.`;
      case 15:return `With ${x[0]} predictors, training R² is ${x[1]} and cross-validation error is ${x[5]}. Compare the latter before and after adding a variable.`;
      case 16:return `Under ${x[0]} with budget ${x[1]}, the coefficients are ${x[2]} and ${x[3]}. Watch which one approaches zero first.`;
      case 17:return `With this shrinkage the error is ${x[2]}. The raw averages have error ${x[1]}. Lower is better.`;
      case 18:return `Each extra hour multiplies the fitted odds of passing by ${x[3]}. At a 0.5 cutoff, accuracy is ${x[4]}.`;
      case 19:return `At threshold ${x[0]}, the model detects ${x[1]} of positives and correctly excludes ${x[2]} of negatives.`;
      case 20:return `With ${x[3]} hidden neurons, training accuracy is ${x[2]}. This measures performance on the examples shown.`;
      default:return '';
    }
  }
  function comparison(box){
    const bar=document.createElement('div'),diff=document.createElement('div');
    bar.className='lab-tools';diff.className='compare';diff.hidden=true;
    bar.innerHTML='<button class="pin" type="button">Save for comparison</button>';
    const pin=bar.firstElementChild;
    let base,prior,current=[];
    const capture=()=>{prior=current;};
    box.addEventListener('click',e=>{if(e.target.closest('.simctl button,.controls button'))capture();},true);
    box.addEventListener('input',capture,true);
    function draw(rows){
      current=rows;
      if(!base)return;
      diff.replaceChildren();
      const add=(str,tag='span')=>{const node=document.createElement(tag);node.textContent=str;diff.append(node);};
      add('Measure','strong');add('Before','strong');add('Now','strong');
      for(const [k,v] of current){
        const prior=base.find(q=>q[0]===k);
        add(k);add(prior?.[1]??'–');add(v,prior?.[1]!==v?'b':'span');
      }
    }
    pin.onclick=()=>{
      base=base?null:current;
      diff.hidden=!base;
      pin.textContent=base?'Clear comparison':'Save for comparison';
      draw(current);
    };
    function summary(before){
      const list=a=>a.map(([k,v])=>`${k} ${v}`).join(', ');
      const prev=base||prior;
      return before&&prev?`Before ${list(prev).slice(0,82)}. Now ${list(current)}`:list(current);
    }
    return {bar,diff,draw,summary};
  }
  function sim(box,n,title){
    const scope=box.querySelector('.sim'),head=box.querySelector('.simhead'),read=box.querySelector('.readout');
    const info=document.createElement('p');info.className='interpretation';
    const {bar,diff,draw,summary}=comparison(scope);
    expand(scope,head);read.after(info,bar,diff);
    context(bar,title,summary);
    const zoom=document.createElement('button');zoom.className='magnify';zoom.textContent='Enlarge chart';zoom.type='button';
    zoom.onclick=()=>{const large=scope.classList.toggle('large');zoom.textContent=large?'Fit chart':'Enlarge chart';window.dispatchEvent(new Event('resize'));};
    bar.prepend(zoom);
    return (entries,state)=>{
      draw(entries.map(e=>[e[1],e[0]]));
      info.textContent=explain(n,entries.map(e=>e[0]),state);
    };
  }
  function labTools(L){
    return `<div class="lab-guide"><div role="group" aria-label="Choose a mission">${L.tries.map((_,i)=>`<button type="button" aria-pressed="${i===0}">Mission ${i+1}</button>`).join('')}</div>
      <p aria-live="polite">${L.tries[0]}</p></div>`;
  }
  const saved=new WeakMap();
  function lab(node,lab,L,state){
    const guide=node.querySelector('.lab-guide');
    const buttons=guide.querySelectorAll('button');
    buttons.forEach((b,i)=>b.onclick=()=>{
      buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      guide.querySelector('p').innerHTML=L.tries[i];
    });
    expand(node,node.querySelector('h3'));
    const panel=comparison(node),out=node.querySelector('.out');
    saved.set(out,panel);
    const params=()=>lab.controls.filter(c=>c.key).map(c=>`${c.label} ${state[c.key]}`).join(', ');
    context(panel.bar,lab.title,before=>params()+'. '+panel.summary(before));
    out.before(panel.bar,panel.diff);
  }
  function labUpdate(out){
    const panel=saved.get(out);
    if(!panel)return;
    const rows=[...out.querySelectorAll('.tile')].map(el=>[el.querySelector('.k').textContent,el.querySelector('.v').textContent]);
    panel.bar.querySelector('.pin').disabled=!rows.length;
    panel.draw(rows);
  }
  return {predict,bindPrediction,sim,lab,labTools,labUpdate,askLink,cleanup:leave};
})();
