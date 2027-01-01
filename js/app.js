/* Views and routing: map, chapter, labs, exam, search, cheat sheet */
{
const{h,shuffle,fb,clean}=KIT,CH=window.CH,main=document.getElementById('main'),KEY='sre-guide-1';
const PARTS=[['Introduction',1,2,'var(--red)','light-dark(#fff,#1a0504)','#d9211b','#fff'],['Principles',3,9,'var(--blue)','','#0a5cff','#fff'],['Practices',10,27,'var(--amber)','','#ffb400','#111418'],['Management',28,32,'var(--green)','','#007d47','#fff'],['Conclusions',33,34,'var(--blk)','','#111418','#fff']];
const partOf=n=>PARTS.find(p=>n>=p[1]&&n<=p[2]),pv=n=>{const p=partOf(n);return`--pc:${p[5]};--pt:${p[6]}`};
let S={done:{},exam:null,draft:null};
const load=d=>{if(d&&typeof d==='object'){S.done=d.done&&typeof d.done==='object'?d.done:{};S.exam=d.exam??null;S.draft=d.draft??null}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({done:S.done,exam:S.exam}))}catch{}};
const nextCh=()=>(CH.find(c=>S.done[c.n]==null)||CH[0]).n,count=()=>CH.filter(c=>S.done[c.n]!=null).length;

/* map geometry: one line that snakes over four rows */
const xy=n=>n<=9?[70+(n-1)*133,70]:n<=17?[1134-(n-10)*136,212]:n<=27?[70+(n-18)*118,354]:[1132-(n-28)*150,496];
const wrap=s=>{const w=s.split(' '),o=[''];for(const x of w)(o.at(-1)+' '+x).trim().length>14&&o.at(-1)?o.push(x):o[o.length-1]=(o.at(-1)+' '+x).trim();return o};
const svgMap=()=>{let s='';const seg=(a,b)=>{const[x,y]=xy(a),[u,v]=xy(b);if(y===v)return`M${x} ${y}H${u}`;const e=(x>600?1185:18);return`M${x} ${y}H${e+(x>600?-24:24)}L${e} ${y+24}V${v-24}L${e+(x>600?-24:24)} ${v}H${u}`};
  for(let n=33;n>=1;n--)s+=`<path class="ln" d="${seg(n,n+1)}" stroke="${partOf(n+1)[3]}"/>`;s=`<path class="ln" d="${seg(1,2)}" stroke="${PARTS[0][3]}"/>`+s;
  for(const p of PARTS){const[x,y]=xy(p[1]);const L=p[1]===1||p[1]===3;s+=`<text class="pn" x="${L?x+26:x-26}" y="${y-28}" text-anchor="${L?'start':'end'}">${p[0]}</text>`}
  for(const c of CH){const[x,y]=xy(c.n),d=S.done[c.n]!=null;s+=`<a href="#ch-${c.n}" class="${d?'done':''}" aria-label="Chapter ${c.n}, ${c.s}${d?', done':''}"><rect x="${x-54}" y="${y-22}" width="108" height="98" fill="transparent"/><circle class="st" cx="${x}" cy="${y}" r="17"/><text class="num" x="${x}" y="${y+5}" text-anchor="middle">${c.n}</text>${wrap(c.s).map((l,i)=>`<text x="${x}" y="${y+41+i*18}" text-anchor="middle">${l}</text>`).join('')}</a>`}
  const[x,y]=xy(nextCh());s+=`<g id="train"><path d="M${x-17} ${y-22}v-15q0-8 8-8h18q8 0 8 8v15z" fill="var(--ink)"/><path d="M${x-12} ${y-40}h10v8h-10zM${x+2} ${y-40}h10v8h-10z" fill="var(--bg)"/></g>`;
  return`<svg id="mapd" viewBox="0 0 1200 590" role="group" aria-label="Map of the 34 chapters">${s}</svg>`};

const V={};
V.map=()=>{const n=count(),nx=nextCh(),c=CH[nx-1];return h('div',{class:'wrap'},
  h('div',{class:'hero'},h('h1',{},'Site Reliability Engineering, one stop at a time'),h('p',{},'The whole Google book as 34 stations. Each one has short cards, a lab to play with, and a quiz.'),
    h('div',{class:'row'},h('a',{class:'b p',href:'#ch-'+nx},n===34?'Ride again':n?`Continue: ${nx}. ${c.s}`:'Start at chapter 1'),h('a',{class:'b',href:'#ch-22'},'Break ten servers'),h('span',{class:'soft'},`${n} of 34 done`))),
  h('div',{html:svgMap()}),
  h('div',{id:'mapl'},PARTS.map(p=>h('section',{class:'part',style:`--c:${p[3]}`},h('h2',{},p[0]),h('ol',{class:'track'},CH.filter(c=>c.n>=p[1]&&c.n<=p[2]).map(c=>h('li',{},h('a',{href:'#ch-'+c.n,class:(S.done[c.n]!=null?'done':'')+(c.n===nx?' next':'')},h('i',{},String(c.n)),c.s,S.done[c.n]!=null?h('span',{class:'vh'},', done'):null))))))),
  h('p',{class:'soft small',style:'margin:30px 0 40px'},'Based on “Site Reliability Engineering”, edited by Betsy Beyer, Chris Jones, Jennifer Petoff and Niall Richard Murphy (O\'Reilly, 2016). This is a study guide in other words, not the text of the book. Your progress stays in this browser.'))};

/* quiz: qs = [{c, q:[question, options, why]}] */
const quiz=(qs,end)=>{const box=h('div');let i=0,ok=0;const miss=[];
  const ask=()=>{const{c,q}=qs[i],[t,o,why]=q,bs=shuffle(o.map((x,j)=>j)).map(j=>h('button',{class:'o',type:'button','data-j':j,onclick(){const g=j===0;ok+=g;if(!g)miss.push(c);bs.forEach(b=>{b.disabled=true;if(b.dataset.j==='0')b.classList.add('ok');else if(+b.dataset.j===j)b.classList.add('no')});
      const nx=h('button',{class:'b p',type:'button',onclick(){i++;i<qs.length?ask():fin()}},i+1<qs.length?'Next question':'See result');box.append(fb(g,g?'Correct':'Not quite',why),nx);nx.focus({preventScroll:true})}},o[j]));
    box.replaceChildren(h('p',{class:'small soft'},`Question ${i+1} of ${qs.length}`),h('p',{class:'big'},t),h('div',{class:'opts'},bs))};
  const fin=()=>box.replaceChildren(...end(ok,miss));ask();return box};

V.ch=n=>{const c=CH[n-1],p=partOf(n),L=LABS[n],lab=h('div',{class:'lab',id:'lab'},h('h2',{},L.t),h('p',{},L.d));
  const det=c.c.map(([t,x],i)=>h('details',{class:'c',open:i===0},h('summary',{},t),h('p',{html:x})));
  const all=h('button',{class:'b',type:'button',onclick(){const o=det.some(d=>!d.open);det.forEach(d=>d.open=o);lbl()}}),lbl=()=>all.textContent=det.every(d=>d.open)?'Close all':'Open all';det.forEach(d=>d.addEventListener('toggle',lbl));lbl();
  const half=Math.ceil(det.length/2),qb=h('div'),q=()=>qb.replaceChildren(quiz(shuffle(c.q).map(q=>({c:n,q})),ok=>{S.done[n]=Math.max(S.done[n]||0,ok);save();return[h('p',{class:'big'},`${ok} of ${c.q.length} correct. Station ${n} is done.`),h('div',{class:'row'},h('button',{class:'b',type:'button',onclick:q},'Try again'),h('a',{class:'b p',href:n<34?'#ch-'+(n+1):'#exam'},n<34?`Next: ${CH[n].s}`:'Go to the exam'))]}));q();
  const F=window.FLOW[n];
  const el=h('div',{},h('div',{class:'band',style:pv(n)},h('div',{class:'wrap'},h('div',{},`${p[0]}, chapter ${n}`),h('h1',{},c.t),h('p',{},c.idea))),
    h('div',{class:'wrap'},h('div',{class:'like'},h('b',{},'Think of it like this'),h('p',{style:'margin:0'},c.like)),
      F?h('section',{class:'s'},h('h2',{style:'margin-bottom:14px'},'In one picture'),h('ol',{class:'flow'},F.map(([a,b])=>h('li',{},h('b',{},a),h('span',{},b))))):null,
      lab,
      h('section',{class:'s'},h('div',{class:'sh'},h('h2',{},`What the chapter says`),all),h('div',{class:'cs'},h('div',{},det.slice(0,half)),h('div',{},det.slice(half))),h('p',{class:'soft small',style:'margin-top:16px'},`The full text starts on page ${c.pdf} of the PDF.`)),
      h('section',{class:'s'},h('h2',{},'In your stack'),h('p',{class:'soft'},'Our notes, not from the book.'),h('ul',{class:'stack'},c.k.map(([k,x])=>h('li',{},h('span',{html:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k][1]}"/></svg>`}),h('div',{},h('b',{},ICONS[k][0]),h('span',{html:x})))))),
      h('section',{class:'s'},h('h2',{},'Quick quiz'),qb),
      h('div',{class:'pn2'},n>1?h('a',{class:'b',href:'#ch-'+(n-1)},`Back: ${CH[n-2].s}`):h('a',{class:'b',href:'#map'},'Map'),n<34?h('a',{class:'b p',href:'#ch-'+(n+1)},`Next: ${CH[n].s}`):h('a',{class:'b p',href:'#exam'},'Exam'))));
  el.ready=()=>{const b=h('div');lab.append(b);L.f(b)};return el};

V.labs=()=>h('div',{class:'wrap page'},h('h1',{},'34 labs'),h('p',{},'Every chapter has something to play with. They all work with taps and sliders.'),h('ul',{class:'ls'},CH.map(c=>h('li',{},h('a',{href:'#lab-'+c.n},h('span',{class:'dot',style:pv(c.n)},String(c.n)),h('span',{},h('b',{},LABS[c.n].t),h('span',{class:'soft small'},LABS[c.n].k)))))));

V.exam=()=>{const box=h('div');
  const go=()=>box.replaceChildren(quiz(shuffle(CH.flatMap(c=>c.q.map(q=>({c:c.n,q})))).slice(0,20),(ok,miss)=>{S.exam=Math.max(S.exam||0,ok);save();const m=[...new Set(miss)].sort((a,b)=>a-b);return[h('p',{class:'big'},`${ok} of 20`),h('p',{},ok>=18?'You know this book.':ok>=14?'A solid pass. A few chapters are worth a second look.':'Good practice. Visit these chapters again, then retry.'),m.length?h('ul',{class:'ls'},m.map(n=>h('li',{},h('a',{href:'#ch-'+n},h('span',{class:'dot',style:pv(n)},String(n)),h('b',{},CH[n-1].s))))):null,h('button',{class:'b p',type:'button',onclick:go},'New exam')].filter(Boolean)}));
  box.append(h('div',{class:'row'},h('button',{class:'b p',type:'button',onclick:go},'Start'),S.exam!=null?h('span',{class:'soft'},`Best result: ${S.exam} of 20`):null));
  return h('div',{class:'wrap page'},h('h1',{},'Final exam'),h('p',{},'Twenty questions from a pool of 102, new each time. At the end you see which chapters to read again.'),box)};

V.search=()=>{const out=h('div',{'aria-live':'polite'}),strip=s=>s.replace(/<[^>]+>/g,''),all=CH.flatMap(c=>c.c.map(([t,x])=>[t,strip(x),c.n]));
  const item=([t,x,n])=>h('div',{},h('dt',{},t),h('dd',{},x+' ',h('a',{href:'#ch-'+n,class:'small'},`Chapter ${n}`)));
  const go=()=>{const q=inp.value.trim().toLowerCase();if(q.length<2)return out.replaceChildren(h('h2',{style:'margin-top:26px'},`Glossary, ${GLOSS.length} terms`),h('dl',{},GLOSS.map(item)));
    const f=a=>a.filter(([t,x])=>(t+' '+x).toLowerCase().includes(q)).sort((a,b)=>b[0].toLowerCase().includes(q)-a[0].toLowerCase().includes(q)),g=f(GLOSS),k=f(all);
    out.replaceChildren(h('p',{class:'soft',style:'margin-top:16px'},g.length+k.length?`${g.length} terms and ${k.length} cards`:'Nothing found. Try one word, such as retry or quorum.'),h('dl',{},[...g,...k.slice(0,60)].map(item)))};
  const inp=h('input',{type:'search',id:'q',placeholder:'retry, quorum, canary','aria-label':'Search the guide',oninput:go});go();
  return h('div',{class:'wrap page'},h('h1',{},'Search the book'),h('p',{},'Looks through the glossary and every concept card.'),inp,out)};

V.cheat=()=>{const T=[['90%','36.5 days','3 days','16.8 h','2.4 h'],['95%','18.25 days','1.5 days','8.4 h','1.2 h'],['99%','3.65 days','7.2 h','1.68 h','14.4 min'],['99.5%','1.83 days','3.6 h','50.4 min','7.2 min'],['99.9%','8.76 h','43.2 min','10.1 min','1.44 min'],['99.95%','4.38 h','21.6 min','5.04 min','43.2 s'],['99.99%','52.6 min','4.32 min','60.5 s','8.64 s'],['99.999%','5.26 min','25.9 s','6.05 s','0.87 s']];
  const d=(t,x,o)=>h('details',{class:'c',open:o},h('summary',{},t),h('div',{html:x}));
  const tpl=(t,s)=>{const b=h('button',{class:'b',type:'button',async onclick(){try{await navigator.clipboard.writeText(s);b.textContent='Copied'}catch{b.textContent='Select the text to copy'}}},'Copy');return h('details',{class:'c'},h('summary',{},t),h('div',{class:'row'},b),h('pre',{},s))};
  const ul=a=>'<ul class="t">'+a.map(x=>`<li>${x}</li>`).join('')+'</ul>';
  return h('div',{class:'wrap page'},h('h1',{},'Cheat sheet'),h('p',{},'The six appendices of the book, made short and ready to use.'),
  h('h2',{style:'margin:22px 0 8px'},'How much downtime is that?'),h('div',{class:'scroll'},h('table',{html:'<thead><tr><th class="name">Target</th><th>Year</th><th>30 days</th><th>Week</th><th>Day</th></tr></thead><tbody>'+T.map(r=>'<tr>'+r.map((c,i)=>`<td${i?'':' class="name"'}>${c}</td>`).join('')+'</tr>').join('')+'</tbody>'})),
  h('h2',{style:'margin:34px 0 4px'},'Best practices for production'),
  d('Fail sanely',ul(['Check every config. If it looks wrong, keep the old one and alert.','Look for wrong, empty, cut off and late data.','2005: an empty DNS file made all Google sites unreachable for six minutes.','2009: one “/” in a list marked the whole web as malware.']),true),
  d('Roll out in steps',ul(['Binaries and configs both go in stages, in different regions.','Someone or something must watch.','If it looks odd, roll back first and find out why later.'])),
  d('Define SLOs like a user',ul(['Measure at the client where you can.','Gmail did this and went from about 99.0% to over 99.9% in a few years.'])),
  d('Error budgets',ul(['Budget = 1 minus the SLO, often for a month.','Budget spent: freeze changes, except urgent security and bug fixes for the cause.','Above 99.99%, use a quarter, as a month allows too little.'])),
  d('Monitoring has three outputs',ul(['Page: a human must act now.','Ticket: a human must act within days.','Log: nobody needs to look now.','An alert by email, in the hope that somebody reads it, is like /dev/null.'])),
  d('Postmortems',ul(['Blameless. Assume that people did their best with what they knew.','You cannot fix people. Fix their environment.'])),
  d('Capacity planning',ul(['N + 2: serve the peak with the two largest instances away.','Check old forecasts against what really happened.','Use load tests, not tradition. Launch day is not a normal day.'])),
  d('Overload and failure',ul(['Give cheaper answers under load, then shed.','In a cascade, drop traffic upstream, retries included.','Every client needs backoff with jitter. Mobile clients take weeks to update.'])),
  d('SRE teams',ul(['At most 50% operational work. The rest goes back to the developers.','At least eight people on-call at one site, or six at each of two.','At most two events in a 12-hour shift.','If you have too little to do, practise.'])),
  h('h2',{style:'margin:34px 0 4px'},'Templates to copy'),
  tpl('Live incident document',`Incident: <title and number>
Status: active | mitigated | closed
Summary (kept up to date by communications):

Command post: #<channel>
Incident commander:
Operations lead:
Planning lead:
Communications lead:
Next incident commander:
(update at least every four hours and at each handoff)

Detailed status, last updated <time> by <name>:

Exit criteria:
- [ ] <what must be true to close>
- [ ] Within the SLO for 30 minutes or more

To do, and bugs filed:
- [ ]

Timeline (newest first, UTC):
- <time> <name>: `),
  tpl('Postmortem',`Title and incident number:
Date:
Authors:
Status: draft | in review | action items open | done

Summary:
Impact (users, requests, money):
Root causes:
Trigger:
Resolution:
Detection (what told us, and how fast):

Action items
| Action | Type (prevent, mitigate, process, other) | Owner | Ticket | State |

Lessons learned
- What went well:
- What went wrong:
- Where we got lucky:

Timeline (UTC), with the start and the end of the outage:`),
  tpl('Launch checklist',`Architecture
- [ ] Sketch, types of servers, types of requests
Machines and datacenters
- [ ] Number of machines, bandwidth, N + 2, DNS names
Load and capacity
- [ ] Estimates, launch spike, six months ahead
- [ ] Load test, capacity per datacenter at the highest latency
Failure
- [ ] What if a machine, a rack or a cluster dies?
- [ ] What if the network between two datacenters fails?
- [ ] Timeouts, retries, rate limits, backups and restore
Monitoring
- [ ] Internal state, end to end, and the monitoring itself
Security
- [ ] Design review, code audit, authentication, TLS, access before launch
Automation
- [ ] Repeatable builds, canary, staged rollout, config changes
Growth
- [ ] Spare capacity, 10x growth, bottlenecks, sharding
Dependencies
- [ ] Third parties, and what happens when they fail
Schedule
- [ ] Hard deadlines, outside events, avoid Fridays
- [ ] Standard procedures written down`),
  tpl('Production meeting agenda',`Date, chair, attendees
1. Announcements
2. Previous action items
3. Outage review: impact, cause, what changes
4. Paging events: was each one worth a page?
5. Nonpaging events
6. Monitoring changes and silences
7. Planned production changes
8. Resources: CPU, memory, disk, compared with last week
9. Key service metrics against the SLO
10. Discussion and project updates
11. New action items, each with an owner`),
  h('h2',{style:'margin:34px 0 8px'},'The example outage, minute by minute'),h('p',{},'Appendix D tells a made-up but realistic story. A new sonnet by Shakespeare is found, and everyone searches for it.'),
  h('ol',{class:'flow',style:'flex-wrap:wrap'},[['14:53','Traffic rises 88x'],['14:55','Pager storm in all clusters'],['15:01','Incident declared, commander named'],['15:18','Found: a file descriptor leak when a word is not in the corpus'],['15:23','All traffic to one sacrificial cluster, the others recover']].map(([a,b])=>h('li',{},h('b',{},a),h('span',{},b)))),
  h('p',{style:'margin-top:16px'},'66 minutes down, and 1.21 billion queries lost. The leak had always been there. It needed the peak to become an outage.'))};

const route=()=>{const k=location.hash.slice(1)||'map',m=k.match(/^(ch|lab)-(\d+)$/);clean();let v,tab=k,title='';
  if(m&&CH[m[2]-1]){v=V.ch(+m[2]);tab=m[1]==='lab'?'labs':'map'}else v=(k==='labs'?V.labs:k==='exam'?V.exam:k==='search'?V.search:k==='cheat-sheet'?V.cheat:V.map)();
  main.replaceChildren(v);v.ready?.();document.querySelectorAll('#top a').forEach(a=>{const on=a.hash==='#'+(['labs','exam','search','cheat-sheet'].includes(tab)?tab:'map');on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  if(m&&m[1]==='lab')document.getElementById('lab').scrollIntoView();else scrollTo(0,0)};
const start=d=>{try{load(JSON.parse(localStorage.getItem(KEY)))}catch{}if(d&&d.done)load(d);addEventListener('hashchange',route);route()};
window.claude?.hot?.snapshot(()=>({done:S.done,exam:S.exam}));
if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data??{});
}
