/* Small building blocks shared by every lab: elements, sliders, charts, and three kinds of game. */
{
const h=(tag,a={},...kids)=>{const e=document.createElement(tag);
  for(const[k,v]of Object.entries(a||{})){if(k==='html')e.innerHTML=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v===true)e.setAttribute(k,'');else if(v!==false&&v!=null)e.setAttribute(k,v)}
  e.append(...kids.flat().filter(x=>x!=null&&x!==false));return e};
const shuffle=(a,r=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* repeatable random numbers, so a lab gives the same picture for the same settings */
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const fmt=n=>Math.round(n).toLocaleString('en-US');
const dur=s=>s<1?(s*1000).toFixed(0)+' ms':s<60?(+s.toFixed(1))+' s':s<3600?(+(s/60).toFixed(1))+' min':s<172800?(+(s/3600).toFixed(1))+' h':(+(s/86400).toFixed(1))+' days';
let uid=0;
const slider=(root,label,min,max,step,val,show,on)=>{const id='r'+(++uid),out=h('output',{for:id},show(val)),inp=h('input',{type:'range',id,min,max,step});inp.value=val;
  inp.addEventListener('input',()=>{out.textContent=show(+inp.value);on(+inp.value)});
  root.append(h('label',{class:'sl',for:id},h('span',{},label,out),inp));
  return{get v(){return +inp.value},set v(x){inp.value=x;out.textContent=show(+inp.value)}}};
/* one-of-many buttons */
const choice=(root,label,opts,val,on)=>{const bs=opts.map(([v,t])=>h('button',{class:'b',type:'button','aria-pressed':String(v===val),onclick:()=>{bs.forEach((b,i)=>b.setAttribute('aria-pressed',String(opts[i][0]===v)));on(v)}},t));
  root.append(h('div',{class:'row',role:'group','aria-label':label},h('b',{style:'width:100%'},label),bs))};
const kpis=list=>h('div',{class:'kp'},list.map(([v,t])=>h('div',{},h('b',{},v),t)));
const fb=(ok,title,text)=>h('div',{class:'fb '+(ok===null?'':ok?'ok':'no'),role:'status'},h('b',{},title),text||'');
const bars=rows=>h('div',{class:'bars'},rows.map(([name,parts,val])=>h('div',{},h('span',{},name),h('u',{},parts.map(([p,c])=>h('i',{class:c||'',style:`width:${Math.max(0,Math.min(100,p))}%`}))),h('em',{},val))));
const legend=items=>h('div',{class:'lg'},items.map(([c,t])=>h('span',{style:'--c:'+c},t)));

/* line chart: series [{name,color,vals}], one axis, tooltip on move or tap */
const ros=new Set();
const chart=(root,{height=210,label,xs,yf=fmt,xf=String,max})=>{
  const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg'),tip=h('div',{class:'tip',hidden:true}),box=h('div',{class:'ch'},svg,tip);
  svg.setAttribute('role','img');svg.setAttribute('aria-label',label);svg.style.height=height+'px';root.append(box);
  let S=[],X=xs||[],mark=[];
  const L=46,R=10,T=14,B=28,W=()=>box.clientWidth||320,px=i=>L+(W()-L-R)*(X.length>1?i/(X.length-1):0);
  const top=()=>{const m=max?max():Math.max(1e-9,...S.flatMap(s=>s.vals));const p=10**Math.floor(Math.log10(m));return[1,1.5,2,3,4,5,8,10].map(k=>k*p).find(k=>k>=m*.999)||m};
  const draw=()=>{if(!X.length)return;const w=W(),m=top(),y=v=>T+(height-T-B)*(1-Math.min(v,m)/m);svg.setAttribute('viewBox',`0 0 ${w} ${height}`);
    let o='';for(const k of[0,.5,1])o+=`<line x1="${L}" x2="${w-R}" y1="${y(m*k)}" y2="${y(m*k)}" stroke="var(--line)"/><text x="${L-6}" y="${y(m*k)+4}" text-anchor="end">${yf(m*k)}</text>`;
    const n=X.length;for(const i of[0,Math.round((n-1)/2),n-1])o+=`<text x="${px(i)}" y="${height-8}" text-anchor="${i===0?'start':i===n-1?'end':'middle'}">${xf(X[i])}</text>`;
    for(const k of mark)o+=`<line x1="${L}" x2="${w-R}" y1="${y(k.v)}" y2="${y(k.v)}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 4"/><text class="l" x="${w-R}" y="${y(k.v)-6}" text-anchor="end">${k.t}</text>`;
    for(const s of S)o+=`<polyline fill="none" stroke="${s.color}" stroke-width="2.25" stroke-linejoin="round" points="${s.vals.map((v,i)=>px(i).toFixed(1)+','+y(v).toFixed(1)).join(' ')}"/>`;
    svg.innerHTML=o};
  const move=e=>{const n=X.length;if(!n)return;const r=box.getBoundingClientRect(),i=Math.max(0,Math.min(n-1,Math.round((e.clientX-r.left-L)/(W()-L-R)*(n-1))));
    tip.hidden=false;tip.textContent=xf(X[i])+': '+S.map(s=>s.vals[i]==null?'':s.name+' '+yf(s.vals[i])).filter(Boolean).join(', ');tip.style.left=Math.max(0,Math.min(px(i)-tip.offsetWidth/2,W()-tip.offsetWidth))+'px'};
  box.addEventListener('pointermove',move);box.addEventListener('pointerdown',move);box.addEventListener('pointerleave',()=>tip.hidden=true);
  const ro=new ResizeObserver(draw);ro.observe(box);ros.add(ro);
  return{set(series,x,marks){S=series;if(x)X=x;if(marks)mark=marks;draw()}}};

/* Game 1: one item at a time, tap the group it belongs to */
const sort=(root,{groups,items,end})=>{
  const box=h('div');root.append(box);
  const start=()=>{const q=shuffle(items);let i=0,ok=0;
    const ask=()=>{const[t,g,why]=q[i];box.replaceChildren(h('p',{class:'small soft'},`${i+1} of ${q.length}`),h('p',{class:'big'},t));
      const bs=groups.map((n,k)=>h('button',{class:'o',type:'button',onclick:()=>{const good=k===g;ok+=good;bs.forEach((b,j)=>{b.disabled=true;if(j===g)b.classList.add('ok');else if(j===k)b.classList.add('no')});
        const nx=h('button',{class:'b p',type:'button',onclick:()=>{i++;i<q.length?ask():done()}},i+1<q.length?'Next':'See result');
        box.append(fb(good,good?'Correct':'It belongs in: '+groups[g],why),nx);nx.focus({preventScroll:true})}},n));
      box.append(h('div',{class:'opts g2'},bs))};
    const done=()=>box.replaceChildren(h('p',{class:'big'},`${ok} of ${q.length} correct`),h('p',{},end||''),h('button',{class:'b',type:'button',onclick:start},'Play again'));
    ask()};start()};

/* Game 2: tap the steps in the right order */
const order=(root,{items,end,first='Tap what comes first.'})=>{
  const box=h('div');root.append(box);
  const start=()=>{let at=0,miss=0;const list=h('ol',{class:'picked'}),msg=h('div',{},h('p',{class:'big'},first)),pool=h('div',{class:'opts g2'});
    shuffle(items.map((x,i)=>i)).forEach(i=>pool.append(h('button',{class:'o',type:'button',onclick(e){
      if(i===at){at++;list.append(h('li',{},`${at}. ${items[i][0]}`));e.currentTarget.remove();
        if(at===items.length){msg.replaceChildren(h('p',{class:'big'},miss?`Done, with ${miss} wrong ${miss===1?'tap':'taps'}`:'Perfect, no wrong taps'),h('p',{},end||''),h('button',{class:'b',type:'button',onclick:start},'Play again'))}
        else msg.replaceChildren(fb(true,'Yes. What is next?',items[i][1]))}
      else{miss++;msg.replaceChildren(fb(false,'Not yet','Something else has to happen before “'+items[i][0]+'”.'))}}},items[i][0])));
    box.replaceChildren(msg,pool,list)};start()};

/* Game 3: a story with choices. Each choice: [text, points 0-2, what happens] */
const story=(root,{steps,end})=>{
  const box=h('div');root.append(box);
  const start=()=>{let i=0,pts=0;const ask=()=>{const s=steps[i];box.replaceChildren(h('p',{class:'small soft'},`Step ${i+1} of ${steps.length}`),h('p',{class:'big'},s.t));
      const bs=shuffle(s.o).map(o=>h('button',{class:'o',type:'button',onclick(e){pts+=o[1];bs.forEach(b=>b.disabled=true);e.currentTarget.classList.add(o[1]===2?'ok':'no');
        const nx=h('button',{class:'b p',type:'button',onclick:()=>{i++;i<steps.length?ask():done()}},i+1<steps.length?'Next':'See result');
        const best=s.o.find(x=>x[1]===2);
        box.append(fb(o[1]===2,['That makes it worse','Works, but there is a better move','Good call'][o[1]],o[2]),...(o[1]===2?[]:[h('p',{},h('b',{},'Better: '),best[0]+'. '+best[2])]),nx);nx.focus({preventScroll:true})}},o[0]));
      box.append(h('div',{class:'opts'},bs))};
    const done=()=>box.replaceChildren(h('p',{class:'big'},`${pts} of ${steps.length*2} points`),h('p',{},end||''),h('button',{class:'b',type:'button',onclick:start},'Play again'));
    ask()};start()};

window.KIT={h,shuffle,rng,fmt,dur,slider,choice,kpis,fb,bars,legend,chart,sort,order,story,clean(){ros.forEach(r=>r.disconnect());ros.clear()}};
window.LABS={};
}
