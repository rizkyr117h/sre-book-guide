/* Labs for chapters 18 to 34 */
{
const{h,shuffle,rng,fmt,dur,slider,choice,kpis,fb,bars,legend,chart,sort,order,story}=KIT,G='var(--good)',B='var(--bad)';
const pct=(v,d=0)=>v.toFixed(d)+'%';

LABS[18]={t:'The ladder of intent',k:'Order game',d:'Four ways to ask for the same capacity. Put them in order, from a fixed order to a pure intent.',f(r){order(r,{first:'Tap the least flexible request.',items:[
  ['“I want 50 cores in clusters X, Y and Z”','Why 50, and why there? Nobody can change anything.'],
  ['“I want 50 cores in any 3 clusters of one region”','Now a planner can choose the place.'],
  ['“I want to meet demand in each region with N + 2”','The planner can also choose how much. If demand changes, so does the plan.'],
  ['“I want this service at five nines”','Now it can weigh everything. If the goal is not met, you see what it costs.']],end:'The book finds the greatest gains at the third step. It is the same idea as in Kubernetes: declare the state you want, and let a controller find a way.'})}};

LABS[19]={t:'Lose one backend',k:'Simulator',d:'2,000 connections go to your backends. Remove one and count how many connections break.',f(r){
  let n=8,m='mod',dead=false;const o=h('div'),hash=s=>{let x=2166136261;for(const c of String(s)){x^=c.charCodeAt(0);x=Math.imul(x,16777619)}x^=x>>>15;x=Math.imul(x,2246822507);x^=x>>>13;x=Math.imul(x,3266489909);return(x^x>>>16)>>>0};
  choice(r,'Method',[['mod','hash mod N'],['ring','Consistent hashing']],m,v=>{m=v;go()});slider(r,'Backends',3,16,1,n,v=>v,v=>{n=v;go()});
  const bt=h('button',{class:'b p',type:'button',onclick(){dead=!dead;go()}});r.append(bt,o);
  const go=()=>{bt.textContent=dead?'Bring backend 2 back':'Take backend 2 away';const names=[...Array(n).keys()],live=names.filter(i=>!dead||i!==1);
    const ring=a=>a.flatMap(i=>[...Array(100)].map((_,k)=>[hash('b'+i+'#'+k),i])).sort((x,y)=>x[0]-y[0]);
    const pick=a=>{if(m==='mod')return k=>a[hash('c'+k)%a.length];const R=ring(a);return k=>{const x=hash('c'+k);let lo=0,hi=R.length;while(lo<hi){const q=lo+hi>>1;R[q][0]<x?lo=q+1:hi=q}return R[lo%R.length][1]}};
    const p0=pick(names),p1=pick(live),ct=Array(n).fill(0),nw=Array(n).fill(0);let moved=0;for(let k=0;k<2000;k++){const a=p0(k),b=p1(k);ct[b]++;if(a!==b){moved++;nw[b]++}}
    const mx=Math.max(...ct);o.replaceChildren(legend([[G,'Stayed on its backend'],[B,'Moved here, so the connection broke']]),bars(names.map(i=>['Backend '+(i+1),[[(ct[i]-nw[i])/mx*100],[nw[i]/mx*100,'bad']],dead&&i===1?'gone':fmt(ct[i])])),
      fb(!dead?null:m==='ring',!dead?'All backends are healthy':`${fmt(moved)} of 2,000 connections moved (${pct(moved/20)})`,!dead?'Take one away to see the difference.':m==='mod'?'N changed, so almost every result of the hash changed with it. Nearly everyone must reconnect.':'Only the connections of the lost backend moved. The others did not notice. This is why load balancers use it when they cannot keep a table of connections.'))};go()}};

LABS[20]={t:'Spread the load',k:'Simulator',d:'Two experiments. First, three ways to choose a backend. Then, two ways to choose a subset.',f(r){
  let pol='rr',mix=8;const o=h('div'),N=10,sp=[1,1,1,.6,1,1.3,1,.6,1.3,1];
  r.append(h('h3',{},'Which backend gets the next request?'));
  choice(r,'Policy',[['rr','Round robin'],['ll','Least loaded'],['w','Weighted']],pol,v=>{pol=v;go()});slider(r,'Cost of the heaviest request, compared with the lightest',1,40,1,mix,v=>v+'x',v=>{mix=v;go()});r.append(o);
  const go=()=>{const z=rng(5),work=Array(N).fill(0),act=Array.from({length:N},()=>[]),used=Array(N).fill(0),wt=Array(N).fill(1),cur=Array(N).fill(0),cnt=Array(N).fill(0),T=1500;let t0=0;
    for(let t=0;t<T;t++){for(let a=0;a<3;a++){const c=1+(mix-1)*z()**4;let b;
        if(pol==='rr')b=t0++%N;else if(pol==='ll'){let m=1e9;for(let k=0;k<N;k++){const i=(k+t0)%N;if(act[i].length<m){m=act[i].length;b=i}}t0++}
        else{let s=0;for(let i=0;i<N;i++){cur[i]+=wt[i];s+=wt[i];if(b==null||cur[i]>cur[b])b=i}cur[b]-=s}
        act[b].push(c);cnt[b]++;work[b]+=c/sp[b]}
      for(let i=0;i<N;i++){let cap=sp[i]*(.62+mix*.085);const q=act[i];while(q.length&&cap>0){const d=Math.min(cap,q[0]);q[0]-=d;cap-=d;if(q[0]<=1e-9)q.shift()}}
      if(pol==='w'&&t%40===39){for(let i=0;i<N;i++){const u=work[i]-used[i];used[i]=work[i];if(u>0&&cnt[i])wt[i]=.5*wt[i]+.5*(cnt[i]/u)*3;cnt[i]=0}}}
    const avg=work.reduce((a,b)=>a+b)/N,rel=work.map(x=>x/avg*100),mx=Math.max(...rel),mn=Math.min(...rel);
    o.replaceChildren(bars(rel.map((x,i)=>['Task '+(i+1)+(sp[i]<1?' (slow)':sp[i]>1?' (fast)':''),[[x/2.2,x>125?'bad':'']],pct(x)])),
      fb(mx/mn<1.35,`The busiest task works ${(mx/mn).toFixed(1)}x as hard as the least busy`,pol==='rr'?'Each gets the same number of requests. But machines and requests are not the same.':pol==='ll'?'It sends less to tasks that are still busy. It does not know how busy their machines are with other clients.':'Tasks report how hard they work, and clients send in proportion. The book says this works very well in practice.'),h('p',{class:'small soft'},'Simulated. 100% is the average CPU load. Red is more than 25% above it.'))};go();
  let sz=30,how='rnd',seed=1;const o2=h('div');r.append(h('h3',{style:'margin-top:28px'},'Who connects to whom?'),h('p',{class:'small soft'},'300 clients and 300 backends. Each client connects to a subset only.'));
  choice(r,'Subset method',[['rnd','Random'],['det','Deterministic']],how,v=>{how=v;g2()});slider(r,'Size of the subset',5,75,5,sz,v=>v+'%',v=>{sz=v;g2()});
  const c=chart(r,{label:'Connections for each backend, sorted',xf:i=>'backend '+i,height:190});r.append(o2);
  const g2=()=>{const k=Math.round(300*sz/100),ct=Array(300).fill(0),all=[...Array(300).keys()];
    if(how==='rnd'){const z=rng(seed);for(let i=0;i<300;i++)shuffle(all,z).slice(0,k).forEach(b=>ct[b]++)}
    else{const sc=Math.floor(300/k);for(let id=0;id<300;id++){const a=shuffle(all,rng(1000+Math.floor(id/sc))),s=id%sc;a.slice(s*k,s*k+k).forEach(b=>ct[b]++)}}
    ct.sort((a,b)=>a-b);const a=ct.reduce((x,y)=>x+y)/300,spr=ct[299]-ct[0];c.set([{name:'connections',color:G,vals:ct}],all.map(i=>i+1),[{v:a,t:'average '+a.toFixed(0)}]);
    o2.replaceChildren(fb(spr<=Math.max(2,a*.3),`From ${ct[0]} to ${ct[299]} connections`,how==='rnd'?`The least loaded backend has ${pct(ct[0]/a*100)} of the average and the busiest ${pct(ct[299]/a*100)}. In the book's run at 30%, it was 63% and 121%.`:300%k?'300 does not divide evenly by this size, so a few backends are left out of each round. Yet the spread stays small.':'Flat. Each round uses every backend exactly once.'))};g2()}};

LABS[21]={t:'Throttle yourself',k:'Simulator',d:'The client counts its requests and how many were accepted. When too many are refused, it begins to refuse some itself, before they cost the backend anything.',f(r){
  let K=2,cap=40,on=true;const o=h('div');choice(r,'Client-side throttling',[[true,'On'],[false,'Off']],true,v=>{on=v;go()});slider(r,'What the backend can handle',0,100,5,cap,v=>v+'% of demand',v=>{cap=v;go()});slider(r,'K, the multiplier',1.1,4,.1,K,v=>v.toFixed(1),v=>{K=v;go()});r.append(o);
  const go=()=>{const acc=cap,sent=on?Math.min(100,Math.max(K*cap,cap===0?1:0)):100,rej=sent-acc,loc=100-sent;
    o.replaceChildren(legend([[G,'Served'],[B,'Refused by the backend'],['light-dark(#8a93a0,#6c7684)','Refused by the client, for free']]),bars([['Out of 100',[[acc],[rej,'bad'],[loc,'n']],''] ]),kpis([[pct(acc),'served'],[pct(rej),'refused by the backend'],[pct(loc),'refused by the client']]),
      h('pre',{},`p = max(0, (requests - K * accepts) / (requests + 1))\n  = max(0, (1000 - ${K.toFixed(1)} * ${acc*10}) / 1001)\n  = ${Math.max(0,(1000-K*acc*10)/1001).toFixed(2)}`),
      fb(!on&&cap<60?false:null,!on&&cap<60?'The backend spends its energy on saying no':rej>acc&&cap?'The backend refuses more than it serves':'The client helps',!on?'If refusing costs as much as serving, the backend can be overloaded by refusals alone.':`With K = ${K.toFixed(1)}, the backend refuses about ${Math.max(0,Math.min(K-1,cap?(100-cap)/cap:K-1)).toFixed(1)} requests for each one it accepts. Google generally prefers K = 2. A lower K saves more, but the client notices later that the backend is well again.`))};go();
  r.append(h('h3',{style:'margin-top:28px'},'What do you drop first?'));let c2=60;const o2=h('div'),L=[['CRITICAL_PLUS',10],['CRITICAL',40],['SHEDDABLE_PLUS',30],['SHEDDABLE',20]];slider(r,'Capacity left',0,100,5,c2,v=>v+'%',v=>{c2=v;g2()});r.append(o2);
  const g2=()=>{let left=c2;o2.replaceChildren(bars(L.map(([n,s])=>{const k=Math.min(left,s);left-=k;return[n.replace('_',' '),[[k/40*100],[(s-k)/40*100,'bad']],`${k} of ${s}`]})),h('p',{class:'small soft'},'Example mix of traffic. Red is dropped. The lowest level goes first, and the top level is the last to suffer.'))};g2()}};

LABS[22]={t:'Cause a cascading failure, then stop it',k:'Simulator',d:'Ten servers handle 1,000 requests a second each. Push the load above 10,000 and watch. Then try to bring the service back.',f(r){
  let load=8000,retry='none',shed=false,drop=1,extra=0,run=true,tick=0,S=[],q=[0,0,0,0,0,0],hist=[],peak=0,fell=false,won=false,hold=0;const z=Math.random;
  const mk=n=>({up:n,heat:0,lim:1.2+z()*1.6,age:0});const reset=()=>{S=Array.from({length:10},()=>mk(0));q=[0,0,0,0,0,0];hist=[];tick=0;fell=won=false;hold=0;drop=1};reset();
  const sl=slider(r,'User requests a second',2000,16000,250,load,fmt,v=>{load=v});
  choice(r,'When a request fails, clients',[['none','give up'],['naive','retry at once'],['back','back off, with a limit']],retry,v=>retry=v);
  choice(r,'When a server is too busy, it',[[false,'tries to serve all'],[true,'sheds the excess']],shed,v=>shed=v);
  const say=h('div'),tiles=h('div',{class:'srv'}),k=h('div');
  const pb=h('button',{class:'b p',type:'button',onclick(){run=!run;pb.textContent=run?'Pause':'Play'}},'Pause'),db=h('button',{class:'b',type:'button','aria-pressed':'false',onclick(){drop=drop===1?.1:1;db.setAttribute('aria-pressed',drop<1);db.textContent=drop<1?'Let all traffic in':'Let in only 10% of users'}},'Let in only 10% of users');
  r.append(say,tiles,k,legend([[B,'Requests arriving, with retries'],[G,'Requests served']]));
  const c=chart(r,{label:'Requests arriving and requests served',yf:v=>v>=1000?(v/1000).toFixed(v%1000?1:0)+'k':fmt(v),xf:s=>'second '+s,height:210});
  r.append(h('div',{class:'row'},pb,db,h('button',{class:'b',type:'button',onclick(){if(S.length<20)S.push(...Array.from({length:5},()=>mk(3)))}},'Add 5 servers'),h('button',{class:'b',type:'button',onclick(){S.forEach(s=>Object.assign(s,mk(3)))}},'Restart all'),h('button',{class:'b',type:'button',onclick(){const d=drop;reset();if(d<1){db.setAttribute('aria-pressed','false');db.textContent='Let in only 10% of users'}fill();paint(load,load)}},'Start over')));
  r.append(h('details',{class:'c'},h('summary',{},'Things to try'),h('ul',{html:'<li>Set 11,000 and wait for the collapse. Go back to 9,000. Does it recover?</li><li>While it is down, let in only 10% of users. Wait until all servers are healthy, then open again.</li><li>Press “Restart all” without reducing the load.</li><li>Start over, turn shedding on, and go to 14,000.</li><li>With shedding off, set 9,750 and compare “give up” with “retry at once” after a restart.</li>'})));
  r.append(h('p',{class:'small soft'},'Simplified model. A server above its limit gets slower, and after a few seconds it runs out of memory and restarts.'));
  const step=()=>{tick++;const base=load*drop,re=q.shift();q.push(0);const arr=base+re,live=S.filter(s=>!s.up);let served=0;
    const per=live.length?arr/live.length:0;
    for(const s of S){if(s.up){s.up--;s.load=0;if(!s.up)Object.assign(s,mk(0));continue}
      s.load=per;const x=per/1000;if(x<=1){served+=per;s.heat=Math.max(0,s.heat-.3)}
      else if(shed){served+=Math.max(600,1000-.03*(per-1000));s.heat=0}
      else{served+=1000*Math.max(.25,1-(x-1)*.8);s.heat+=Math.min(1.5,(x-1)*2+.12);if(s.heat>s.lim){s.up=6;s.load=0}}}
    const fail=Math.max(0,arr-served);
    if(retry==='naive'){q[0]+=Math.min(fail*.85,base*2)}
    else if(retry==='back'){const a=Math.min(fail,base*.1);for(let i=1;i<6;i++)q[i]+=a/5}
    hist.push([tick,arr,served]);if(hist.length>60)hist.shift();paint(arr,served)};
  const paint=(arr,served)=>{const up=S.filter(s=>!s.up).length,good=arr?served/arr*100:100;
    if(up<=S.length*.4&&tick)fell=true;hold=up===S.length&&good>98&&drop===1?hold+1:0;if(fell&&hold>5)won=true;
    tiles.replaceChildren(...S.map((s,i)=>{const d=s.up,hot=!d&&s.load>1000;return h('div',{class:d?'x':hot&&!shed?'x':''},h('b',{},'Server '+(i+1)),d?`down, ${s.up} s`:hot?(shed?'full, sheds':'overloaded'):`${fmt(s.load||0)} a second`)}));
    k.replaceChildren(kpis([[pct(good),'of requests served'],[`${up} of ${S.length}`,'servers up'],[fmt(arr),'arriving each second']]));
    say.replaceChildren(won&&up===S.length&&arr<=S.length*1000?fb(true,'You brought it back','The servers got a pause that was long enough to start together and warm up. The surest way is the book\'s: drop most of the traffic, wait until all are healthy, then open slowly.'):up<=S.length*.4&&tick?fb(false,'Cascading failure',`Each server that comes back gets the load of all the missing ones, and falls again. ${load*drop<=10000&&load*drop>1500?'The load is now under the old limit, and it is still not enough.':load*drop<=1500?'With so little traffic, the servers have time to come back.':'Reduce the traffic a lot.'}`):fell&&drop<1?fb(null,'Healthy again, with few users','Now open the doors. If the load is still above 10,000, it will fall again.'):arr>S.length*1000?fb(shed?null:false,shed?'Overloaded, and still useful':'Overloaded',shed?'The extra users get a quick error. The others are served as usual.':'Servers use more memory and time for each request. One of them will fall first.'):fb(null,'Healthy','There is room for every request.'));
    if(hist.length>1)c.set([{name:'arriving',color:B,vals:hist.map(x=>x[1])},{name:'served',color:G,vals:hist.map(x=>x[2])}],hist.map(x=>x[0]))};
  const fill=()=>{S.forEach(s=>s.load=load/10);hist=[...Array(6)].map((_,i)=>[i-5,load,load])};fill();paint(load,load);r.sim={step,S:()=>S,get on(){return run}};
  const t=setInterval(()=>{if(!r.isConnected)return clearInterval(t);if(run&&!document.hidden)step()},700)}};

LABS[23]={t:'Keep the quorum',k:'Tap game',d:'A consensus group works while a majority of its replicas can talk to each other. Tap replicas to break them.',f(r){
  let n=5,dead=new Set();const o=h('div'),t=h('div',{class:'srv'});choice(r,'Replicas',[[3,'3'],[4,'4'],[5,'5'],[6,'6'],[7,'7']],n,v=>{n=v;dead.clear();go()});r.append(t,o);
  const go=()=>{const need=Math.floor(n/2)+1,live=n-dead.size,lead=[...Array(n).keys()].find(i=>!dead.has(i));
    t.replaceChildren(...[...Array(n).keys()].map(i=>h('button',{type:'button',class:dead.has(i)?'x':'','aria-pressed':String(dead.has(i)),onclick(){dead.has(i)?dead.delete(i):dead.add(i);go();t.children[i].focus()}},h('b',{},'Replica '+(i+1)),dead.has(i)?'down':i===lead&&live>=need?'leader':'follower')));
    o.replaceChildren(kpis([[need,'votes needed'],[n-need,n-need===1?'failure survived':'failures survived'],[pct((n-need)/n*100),'of replicas may fail']]),
      fb(live>=need,live>=need?(dead.size?'Still working':'Healthy'):'No quorum: the system stops',live>=need?`${live} replicas can agree. ${n%2?'':`An even number gives you nothing extra: ${n} replicas survive no more failures than ${n-1}.`}`:'It refuses to answer, so that it never gives two different truths. If the lost replicas do not come back, you may lose data. This is what happens to etcd when two of three control plane nodes are gone.'))};go()}};

LABS[24]={t:'Everyone at midnight',k:'Simulator',d:'Many teams write a daily cron job. See how many jobs start in the same minute.',f(r){
  let n=120,q=false;const o=h('div');slider(r,'Daily jobs in the datacenter',10,400,10,n,v=>v,v=>{n=v;go()});choice(r,'What teams write',[[false,'0 0 * * *'],[true,'? ? * * *']],q,v=>{q=v;go()});
  const c=chart(r,{label:'Job starts over the day',xf:b=>{const m=b*10;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')},height:190});r.append(o);
  const go=()=>{const z=rng(3),b=Array(144).fill(0);for(let i=0;i<n;i++)b[q?Math.floor(z()*144):z()<.8?0:Math.floor(z()*24)*6]++;const m=Math.max(...b);c.set([{name:'starts',color:q?G:B,vals:b}],b.map((_,i)=>i));
    o.replaceChildren(fb(q,`At the peak, ${m} jobs start within ten minutes`,q?'The “?” lets the system choose. It hashes the configuration of the job, so each job always gets the same time, and the jobs spread over the day.':'People like round numbers. If each job starts thousands of workers, the datacenter gets a thundering herd.'),h('p',{class:'small soft'},'Simulated. In Kubernetes there is no “?”. You can hash the job name to choose a minute yourself. Jenkins has H for this.'))};go()}};

LABS[25]={t:'When pipelines line up',k:'Simulator',d:'Three pipelines share one cluster. Each looks fine alone. Change how often they run.',f(r){
  const P=[[20,6,30],[30,8,30],[45,10,30]];const o=h('div');P.forEach((p,i)=>slider(r,`Pipeline ${i+1} runs every`,10,120,5,p[0],v=>v+' min',v=>{p[0]=v;go()}));
  const c=chart(r,{label:'Shared cluster load over eight hours',yf:v=>v.toFixed(0)+'%',xf:m=>dur(m*60),max:()=>120,height:200});r.append(o);
  const go=()=>{const y=[];for(let t=0;t<480;t++)y.push(10+P.reduce((s,[e,d,w])=>s+(t%e<d?w:0),0));c.set([{name:'load',color:G,vals:y}],y.map((_,i)=>i),[{v:90,t:'danger'}]);
    const hi=y.filter(v=>v>=90).length,x=y.filter((v,i)=>v>=90&&!(y[i-1]>=90)).length;o.replaceChildren(fb(!x,x?`All three run together ${x} ${x===1?'time':'times'} in eight hours`:'They never all run together here',x?`For ${hi} minutes the cluster is at 100%. Look at any single pipeline and you see nothing unusual.`:'Only for these numbers. A late start or a longer run changes the pattern.'),h('p',{class:'small soft'},'Simulated. The way out in the book is continuous processing, such as Google Workflow.'))};go()}};

LABS[26]={t:'Which layer saves you?',k:'Sorting game',d:'Something is lost. Choose the first layer that can help.',f(r){sort(r,{groups:['Soft delete','Backup and restore','Early detection by validators','Replication'],items:[
  ['A user deletes an album and wants it back an hour later.',0,'It is only hidden. Give it back with one action.'],
  ['A disk dies in one of three storage nodes.',3,'Replication is made for hardware faults.'],
  ['A bug overwrites rows with wrong values. You notice the next day.',1,'All replicas copied the wrong values at once. You need a point in time before the bug.'],
  ['A bug damages a few records each day, and nobody complains.',2,'Creeping loss. The sooner you see it, the less you must restore.'],
  ['A hijacked account deletes all its mail.',0,'Soft delete for 15 to 60 days covers most of these cases.'],
  ['An engineer runs DROP TABLE in production.',1,'The soft-delete flag was inside the table. Restore from a backup.'],
  ['Two datastores slowly disagree about who owns a file.',2,'An out-of-band check across both stores finds it.']],end:'Defence in depth: each layer catches what the one before it missed. And a backup counts only if you have restored it.'})}};

LABS[27]={t:'Roll out without fear',k:'Simulator',d:'Your new version may have a bug. At each stage, look at the numbers and decide.',f(r){
  const ST=[1,10,50,100],z=Math.random;const box=h('div');r.append(box);let wins=0,games=0;
  const start=()=>{const bug=z()<.55?[.6,1.5,4,12][Math.floor(z()*4)]:0;let i=-1,hurt=0;
    const go=()=>{i++;const p=ST[i],n=[2000,20000,100000,200000][i],old=.5+.12*(z()-.5),sig=100/Math.sqrt(n)*.07,nw=Math.max(.2,old+bug+sig*(z()-.5)*2);hurt+=n*bug/100;
      box.replaceChildren(h('p',{class:'big'},`${p}% of traffic has the new version`),bars([['Old version',[[old*7]],pct(old,2)],['New version',[[nw*7,nw>old+.4?'bad':'']],pct(nw,2)]]),h('p',{class:'small soft'},`Error ratio, simulated. ${fmt(n)} requests reached the new version in this stage.`),
        h('div',{class:'row'},h('button',{class:'b p',type:'button',onclick(){i<3?go():end(true)}},i<3?`Continue to ${ST[i+1]}%`:'Keep it'),h('button',{class:'b',type:'button',onclick(){end(false)}},'Roll back')))};
    const end=keep=>{games++;const ok=keep===!bug;wins+=ok;box.replaceChildren(fb(ok,keep?(bug?'You shipped a bug':'Shipped, and it is fine'):(bug?'Good catch':'The version was fine'),bug?`The bug added ${bug}% errors. About ${fmt(hurt)} users saw it. ${keep?'':`At 100% from the start, it would have been about ${fmt(200000*bug/100)} or more.`}`:keep?'Slow and steady.':'A careful rollback is cheap. That is why a rollback must be easy.'),h('p',{},`Right decisions: ${wins} of ${games}`),h('button',{class:'b',type:'button',onclick:start},'Next release'))};go()};start()}};

LABS[28]={t:'How to train, and how not to',k:'Sorting game',d:'Sort the ways to train a new SRE.',f(r){sort(r,{groups:['Good pattern','Anti-pattern'],items:[
  ['A series of learning steps in a clear order, one building on the other.',0,'People know where they are, and they see progress.'],
  ['“Here are 20 tickets. Learn on the way.”',1,'Menial work teaches habits, not systems.'],
  ['Teach with real failures, from the postmortem archive.',0,'Past outages are the best teaching material you have.'],
  ['Strict playbooks and checklists, to be followed to the letter.',1,'They fail on the first new problem. Teach people to reason.'],
  ['Break real things in a safe place and let the new person fix them.',0,'It builds confidence before the first pager shift.'],
  ['Let them carry the pager only when they are experts in all areas.',1,'They should go on-call once they know enough, with support.'],
  ['Role play of a disaster, with the whole team at the table.',0,'The “wheel of misfortune” helps the veterans too.'],
  ['Hide outages from the newcomer, so as not to scare them.',1,'They meet failure first on their own night shift.']],end:'You can build most of this with a staging cluster and your old incidents.'})}};

LABS[29]={t:'What an interruption costs',k:'Calculator',d:'Fill an eight-hour project day with interruptions, and compare it with a protected day.',f(r){
  let n=5,len=10,ref=25;const o=h('div');slider(r,'Interruptions in the day',0,14,1,n,v=>v,v=>{n=v;go()});slider(r,'Length of each one',2,40,1,len,v=>v+' min',v=>{len=v;go()});slider(r,'Time to find your focus again',5,60,5,ref,v=>v+' min',v=>{ref=v;go()});r.append(o);
  const go=()=>{const a=Math.min(480,n*len),b=Math.min(480-a,n*ref),f=480-a-b;o.replaceChildren(legend([[G,'Focused work'],['light-dark(#8a93a0,#6c7684)','Interruptions'],[B,'Finding focus again']]),bars([['Your day',[[f/4.8],[a/4.8,'n'],[b/4.8,'bad']],''],['Protected day',[[100]],'']]),kpis([[dur(f*60),'of focused work'],[dur(b*60),'lost to switching'],[dur(480/(n+1)*60),'longest block, at best']]),
    fb(f>300,f>300?'You can still get something done':'This is Fred\'s day','The book says that a 20-minute interruption in practice costs a couple of hours. So polarise time: on a given day or week, a person is either on project work or on interrupts, never both.'))};go()}};

LABS[30]={t:'Sort the fires',k:'Sorting game',d:'You join a team that is drowning. Help them sort their work, and explain each choice.',f(r){sort(r,{groups:['Toil: automate or remove it','Not toil: part of the job'],items:[
  ['Each week someone grows the same disk by hand.',0,'It can be automated. Start here.'],
  ['The team manages an incident when a new kind of failure appears.',1,'New failures need people. This is what on-call is for.'],
  ['On-call acknowledges 30 identical alerts a day.',0,'Fix the alert or the cause.'],
  ['Writing a postmortem after a big outage.',1,'It gives lasting value.'],
  ['New customers are added by editing five files.',0,'It grows with the number of customers.'],
  ['Reviewing the design of a new service with its developers.',1,'Engineering judgment that prevents fires.']],end:'Do not fix it all yourself. Write an SLO with the team, find one person for each piece of work, and review what they do.'})}};

LABS[31]={t:'Run a production meeting',k:'Order game',d:'You chair the weekly meeting. Put the agenda in the order that the book suggests.',f(r){order(r,{first:'Tap the first item.',items:[
  ['Upcoming production changes','So that everyone knows what will move this week.'],
  ['Metrics','Look at SLOs and trends, also when nothing is wrong.'],
  ['Outages','Talk through the big ones. This is where you learn the most.'],
  ['Paging events','Should each have been a page? What can be removed?'],
  ['Nonpaging events','Things that should have paged, tickets, and things that got no attention.'],
  ['Prior action items','Are they done? Who has them?']],end:'30 to 60 minutes, with a chair who rotates, and live notes that anyone can edit.'})}};

LABS[32]={t:'Take a service into SRE care',k:'Order game',d:'Put the phases of the Production Readiness Review in order.',f(r){order(r,{first:'Tap the first phase.',items:[
  ['Engagement: agree on goals and an SLO','SRE and developers meet, often before launch.'],
  ['Analysis: check the service against a checklist','SREs learn the service and find gaps.'],
  ['Improvements and refactoring','Sort gaps by importance, agree on them, fix them together.'],
  ['Training','Design talks, practice runs and on-call exercises for the team.'],
  ['Onboarding','Responsibility moves over step by step.'],
  ['Continuous improvement','Keep the service reliable as it changes.']],end:'With a good platform, most of these gaps never appear, since the frame already has the right defaults. That is the third model of the chapter.'})}};

LABS[33]={t:'Who does it this way?',k:'Sorting game',d:'Match each habit with the industry that the book describes.',f(r){sort(r,{groups:['Nuclear Navy','Telecommunications','Lifeguards','Trading'],items:[
  ['A “switch on wheels” rolls out to large events.',1,'Swing capacity for the Olympics or a disaster.'],
  ['A stranger pretends to drown, to test the team.',2,'The same idea as Google\'s DiRT exercises.'],
  ['Several people check each step. Automation is not trusted with it.',0,'A machine can make a mistake faster than a person can stop it.'],
  ['When in doubt, they stop and lose the income.',3,'No trades is better than wrong trades.'],
  ['If your feet go in the water, there will be paperwork.',2,'Each rescue gets a write-up, as a postmortem does.'],
  ['A small neglected task, such as oil maintenance, can lead to a disaster.',0,'Hence their extreme attention to detail.'],
  ['A celebrity\'s phone number leaks, and the network gets a wave of calls.',1,'An unexpected peak, like a viral link to your site.'],
  ['$440 million lost within hours by a software fault.',3,'Knight Capital. Automation without a safe stop.']],end:'Four themes appear everywhere: preparation, postmortems, automation and structured decisions.'})}};

LABS[34]={t:'The final exam',k:'Exam',d:'Twenty questions from all chapters, mixed anew each time. You see which chapters to read again.',f(r){r.append(h('div',{class:'row'},h('a',{class:'b p',href:'#exam'},'Start the exam')))}};
}
