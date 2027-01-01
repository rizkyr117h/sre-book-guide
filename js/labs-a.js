/* Labs for chapters 1 to 17. LABS[n] = {t: title, d: what to do, k: kind, f(root)} */
{
const{h,rng,fmt,dur,slider,choice,kpis,fb,bars,legend,chart,sort,order,story}=KIT,G='var(--good)',B='var(--bad)';
const pct=(v,d=0)=>v.toFixed(d)+'%';

LABS[1]={t:'What does the 50% cap do?',k:'Simulator',d:'The service grows each quarter, and so does its ops work. Engineering time builds automation that removes some of it. See what happens with and without the cap.',f(r){
  let g=25,s=70;const out=h('div');
  slider(r,'Growth of the service each quarter',5,60,5,g,v=>v+'%',v=>{g=v;go()});
  slider(r,'Share of the week spent on ops today',20,95,5,s,v=>v+'%',v=>{s=v;go()});
  r.append(legend([[G,'With the cap'],[B,'No cap']]));
  const c=chart(r,{label:'Ops share of the week over twelve quarters',yf:v=>v.toFixed(0)+'%',xf:q=>'Quarter '+q,max:()=>100});r.append(out);
  const go=()=>{const run=cap=>{let w=s;const o=[];for(let q=0;q<=12;q++){const ops=Math.min(cap?50:100,w);o.push(Math.min(w,100));w=w*(1+g/100)*(1-.55*(100-ops)/100)}return o};
    const a=run(true),b=run(false);c.set([{name:'With the cap',color:G,vals:a},{name:'No cap',color:B,vals:b}],a.map((_,i)=>i));
    out.replaceChildren(fb(b[12]<99,b[12]>=99?'Without the cap, the team drowns in ops work':'Here both paths survive',b[12]>=99?`With the cap, ops work ends at ${a[12].toFixed(0)}% of a week. Anything over 50% goes back to the developers, so engineers always have time to automate.`:`Ops work ends at ${a[12].toFixed(0)}% with the cap and ${b[12].toFixed(0)}% without. Raise the growth or the starting point to see them split.`),h('p',{class:'small soft'},'Simplified model: full-time engineering removes 55% of ops work a quarter.'))};go()}};

LABS[2]={t:'Follow one search request',k:'Order game',d:'A user searches for a word in the book\'s example service, Shakespeare. Put the trip in order.',f(r){order(r,{items:[
  ['The browser asks DNS for an address','DNS is the first chance to balance load.'],
  ['GSLB picks a good place for the user','Google\'s global load balancer feeds DNS with an address near the user that has spare capacity.'],
  ['The browser connects to the Google Frontend','The GFE is a reverse proxy. It ends the TCP connection.'],
  ['The GFE looks up the service and calls its frontend','It uses an RPC to reach the Shakespeare frontend server.'],
  ['The frontend asks GSLB for a backend','Load balancing happens again, inside Google.'],
  ['The backend reads the data from Bigtable','The index was built earlier by a MapReduce job.'],
  ['The answer travels back the same way','Backend, frontend, GFE, user. All within a few hundred milliseconds.']],end:'Load is balanced at several layers: DNS, the frontend, and each call between services.'})}};

LABS[3]={t:'Spend an error budget',k:'Calculator',d:'Choose a target and a window, then spend the budget on things that go wrong.',f(r){
  let slo=99.9,days=30,req=5e6,spent=0,log=[];const out=h('div');
  choice(r,'Availability target',[[99,'99%'],[99.5,'99.5%'],[99.9,'99.9%'],[99.95,'99.95%'],[99.99,'99.99%'],[99.999,'99.999%']],slo,v=>{slo=v;go()});
  choice(r,'Window',[[7,'7 days'],[30,'30 days'],[90,'90 days'],[365,'1 year']],days,v=>{days=v;go()});
  slider(r,'Requests per day, in millions',1,100,1,5,v=>v+' M',v=>{req=v*1e6;go()});r.append(out);
  const ev=[['Bad deploy, rolled back',240],['Database failover',45],['Expired certificate',2400],['Full regional outage',5400]];
  r.append(h('div',{class:'row',role:'group','aria-label':'Spend the budget'},h('b',{style:'width:100%'},'Something breaks'),ev.map(([t,s])=>h('button',{class:'b',type:'button',onclick(){spent+=s;log.push(t);go()}},`${t}, ${dur(s)}`)),h('button',{class:'b p',type:'button',onclick(){spent=0;log=[];go()}},'Reset')));
  r.append(h('h3',{style:'margin-top:26px'},'Is one more nine worth it?'),h('p',{class:'small soft'},'The book compares the extra cost with the extra income.'));
  let rev=1,cost=5000,from=99.9;const o2=h('div');
  slider(r,'Income of the service, in millions of dollars a year',1,100,1,1,v=>'$'+v+' M',v=>{rev=v;g2()});
  slider(r,'Cost of the improvement',500,50000,500,cost,v=>'$'+fmt(v),v=>{cost=v;g2()});r.append(o2);
  const g2=()=>{const val=rev*1e6*.0009;o2.replaceChildren(fb(val>=cost,val>=cost?'Worth it':'Not worth it',`Going from 99.9% to 99.99% adds 0.09% of availability, worth about $${fmt(val)}. It costs $${fmt(cost)}.`))};
  const go=()=>{const tot=days*86400*(1-slo/100),left=tot-spent,p=Math.min(100,spent/tot*100);
    out.replaceChildren(kpis([[dur(tot),'of full downtime allowed'],[fmt(req*days*(1-slo/100)),'failed requests allowed'],[left>0?dur(left):'0','of downtime left']]),
      bars([['Used',[[p,p>=100?'bad':'']],pct(spent/tot*100>999?999:spent/tot*100)+(spent/tot>9.99?'+':'')]]),
      fb(left>0,left>0?'Ship: there is budget left':'Freeze: the budget is gone',left>0?(log.length?'Spent on: '+log.join(', ')+'.':'Nothing spent yet. A perfect month would mean you could have taken more risk.'):'Only urgent fixes and security changes go out until the window resets or the budget recovers.'))};go();g2()}};

LABS[4]={t:'Why averages lie',k:'Simulator',d:'Here are 1,000 simulated requests. Make a few of them slow, and watch which numbers notice.',f(r){
  let share=3,slow=1500;const out=h('div');
  slider(r,'Slow requests',0,20,1,share,v=>v+'%',v=>{share=v;go()});slider(r,'How slow they are',200,5000,100,slow,v=>fmt(v)+' ms',v=>{slow=v;go()});
  const c=chart(r,{label:'Latency by percentile',yf:v=>v>=1000?(v/1000).toFixed(1)+' s':v.toFixed(0)+' ms',xf:p=>'p'+p,height:220});r.append(out);
  const go=()=>{const z=rng(7),a=[];for(let i=0;i<1000;i++)a.push(i<share*10?slow*(.8+.4*z()):50+60*z()+40*z()*z());a.sort((x,y)=>x-y);const q=p=>a[Math.min(999,Math.floor(p*10))],m=a.reduce((x,y)=>x+y)/1000;
    const X=[...Array(100).keys()].slice(1);c.set([{name:'latency',color:G,vals:X.map(q)}],X,[{v:m,t:'average '+fmt(m)+' ms'}]);
    out.replaceChildren(kpis([[fmt(m)+' ms','average'],[fmt(q(50))+' ms','p50, the typical user'],[fmt(q(95))+' ms','p95'],[fmt(q(99))+' ms','p99, the unlucky 1%']]),
      fb(null,share===0?'No slow requests':q(99)>4*q(50)?'The tail is hidden from the typical number':'Only the far tail sees it',share===0?'Average and median agree. Add some slow requests.':`The median stays near ${fmt(q(50))} ms. An SLO on p50 alone would miss this. Good SLOs name several percentiles, such as 90% under one limit and 99% under a higher one.`))};go()}};

LABS[5]={t:'Toil, overhead or engineering?',k:'Sorting game',d:'Tap the group each task belongs to. Then see how the size of the rotation sets a lower limit for toil.',f(r){sort(r,{groups:['Toil','Overhead','Engineering'],items:[
  ['You restart a stuck worker each time an alert fires.',0,'Manual, repetitive, automatable and reactive. Nothing is better afterwards.'],
  ['You write a Terraform module, so teams make their own databases.',2,'It needs judgment and makes a lasting improvement.'],
  ['You do your team\'s performance reviews.',1,'Necessary, but not tied to running a service.'],
  ['You apply quota increases from a ticket queue.',0,'Repetitive work that grows with the number of users.'],
  ['You attend the company\'s all-hands meeting.',1,'Administrative work, so it is overhead.'],
  ['You clean up the whole alert configuration, one time.',2,'It is grungy, and it adds lasting value. So it is not toil.'],
  ['You copy the same Helm values to a new namespace for each customer.',0,'It scales linearly with customers. A classic sign of toil.'],
  ['You add autoscaling and load shedding to a service.',2,'The service can now grow with no extra hands.']],end:'Grungy is not the same as toil. Ask: will I have to do this again, and is the service better afterwards?'});
  let n=6;const o=h('div');r.append(h('h3',{style:'margin-top:26px'},'The lower limit'));slider(r,'People in the rotation',3,16,1,n,v=>v,v=>{n=v;go()});r.append(o);
  const go=()=>o.replaceChildren(fb(n>=4,`At least ${pct(200/n)} toil`,`Each person has one week as primary and one as secondary in every ${n} weeks. ${n<4?'That is over 50%, so the rotation is too small.':n<8?'The book asks for at least eight people at a single site.':'This leaves room for engineering.'}`));go()}};

LABS[6]={t:'Page, ticket, log or nothing?',k:'Sorting game',d:'You design the alerts. Choose what each signal should do.',f(r){sort(r,{groups:['Page someone now','Open a ticket','Only log it','Delete it'],items:[
  ['5% of user requests have failed for 10 minutes.',0,'Users are hurt, it is urgent, and a human can act.'],
  ['The disk will be full in five days.',1,'A human must act, but not tonight.'],
  ['CPU on one pod was at 90% for a minute. Users saw nothing.',2,'This is a cause, not a symptom. Keep it for debugging.'],
  ['An alert fires each night. Everyone closes it without looking.',3,'If nobody acts, it is noise, and it hides real pages.'],
  ['The full disk of the database will stop all writes in four hours.',0,'It is about to hurt users, so it pages before they feel it.'],
  ['One of three replicas is down. The service still meets its SLO.',1,'Redundancy is reduced. Fix it in working hours.'],
  ['A dashboard metric that no alert and no panel has used for a year.',3,'Signals that are collected and never used should go.'],
  ['The p99 latency is over the SLO, and the error budget burns fast.',0,'Slow is the new down. This is a symptom that users feel.']],end:'Each page should be urgent, actionable, and need human intelligence.'})}};

LABS[7]={t:'Climb the automation ladder',k:'Order game',d:'The task: fail over a database. Put the stages in order, from least to most automated.',f(r){order(r,{first:'Tap the least automated stage.',items:[
  ['An engineer fails over the database by hand','No automation at all.'],
  ['One SRE has a failover script in a home directory','Specific to one system and kept outside it.'],
  ['The team adds the database to a shared failover script','General, and still kept outside the system.'],
  ['The database ships with its own failover script','Specific, and now maintained with the system.'],
  ['The database notices the problem and fails over alone','No human and no outside script.']],end:'The best automation is a system that needs none. In your world: compare a runbook with a Kubernetes operator.'})}};

LABS[8]={t:'Ship a release with Rapid',k:'Order game',d:'Put the release steps in the order that Google\'s system follows.',f(r){order(r,{items:[
  ['Engineers submit code to the main branch','Tests run on each submission, and failures are reported at once.'],
  ['A release branch is cut at one revision','Fixes are made in main first, then cherry-picked.'],
  ['The build runs with pinned tools','Hermetic: the result does not depend on the build machine.'],
  ['Tests run again on the release branch','This leaves a record that what you ship has passed.'],
  ['The binary is packaged and signed','MPM packages carry a hash and a label such as dev, canary or production.'],
  ['A canary gets the release','A small part of production takes it first.'],
  ['The rollout widens over hours or days','Risky or critical services go slower, region by region.']],end:'In your stack: GitLab CI builds and signs, the registry holds the digest, and Argo CD rolls it out.'})}};

LABS[9]={t:'Essential or accidental complexity?',k:'Sorting game',d:'Essential complexity belongs to the problem. Accidental complexity is added by our solution.',f(r){sort(r,{groups:['Essential','Accidental'],items:[
  ['A web server must answer users quickly.',0,'You cannot remove it without changing the problem.'],
  ['You tune Java garbage collection to keep answers fast.',1,'It comes from the choice of Java, not from the need to serve pages.'],
  ['Three feature flags that no one dares to remove.',1,'Dead switches are risk. Delete them.'],
  ['A payment must never be taken twice.',0,'A rule of the business.'],
  ['Commented-out code, “just in case”.',1,'Source control remembers it for you.'],
  ['Five teams each keep their own copy of the same Helm chart.',1,'One chart with small values would do.'],
  ['Users in different countries pay different taxes.',0,'The world is like that.']],end:'SREs should push back when accidental complexity enters a system, and keep working to remove it.'})}};

LABS[10]={t:'Tune an alert rule',k:'Simulator',d:'The chart shows the error ratio of a service over one hour (simulated). There is a short blip and one real outage. Set the rule.',f(r){
  let th=2,w=0;const z=rng(11),v=[...Array(60)].map((_,i)=>.4+.7*z()+(i>=14&&i<=15?6.5:0)+(i>=34&&i<=50?(i<37?(i-33)*2.4:7.5+2*z()):0));
  const out=h('div');slider(r,'Threshold: error ratio above',1,10,.5,th,x=>x+'%',x=>{th=x;go()});slider(r,'For: must stay true this long',0,15,1,w,x=>x+' min',x=>{w=x;go()});
  const c=chart(r,{label:'Error ratio over one hour',yf:x=>x.toFixed(0)+'%',xf:m=>'minute '+m,max:()=>12}),code=h('pre');r.append(out,code);
  const go=()=>{let since=null,st=[],fires=[];v.forEach((x,i)=>{if(x>th){since??=i;const f=i-since>=w;if(f&&st[i-1]!==2)fires.push(i);st.push(f?2:1)}else{since=null;st.push(0)}});
    c.set([{name:'errors',color:B,vals:v}],v.map((_,i)=>i),[{v:th,t:'threshold'}]);
    const noise=fires.filter(i=>i<30).length,real=st.findIndex((x,i)=>i>=34&&x===2),late=real<0?null:real-34;
    const ok=!noise&&late!=null&&late<=6&&fires.length===1;
    out.replaceChildren(kpis([[fires.length,fires.length===1?'page sent':'pages sent'],[late==null?'never':late+' min','to notice the real outage'],[st.filter(x=>x===1).length+' min','spent pending']]),
      fb(ok,ok?'A good rule':noise?'It paged for the short blip':late==null?'It missed the real outage':fires.length>2?'It flaps':'It works, and it is slow',ok?'It ignored the blip and caught the outage soon.':noise?'Ask for a longer duration or a higher threshold. The book suggests at least two rule cycles.':late==null?'The threshold is too high or the duration is too long.':'Lower the duration or the threshold a little to win time.'));
    code.textContent=`- alert: HighErrorRatio\n  expr: |\n    sum(rate(http_requests_total{code=~"5.."}[5m]))\n      / sum(rate(http_requests_total[5m])) > ${(th/100).toFixed(3)}\n  for: ${w}m\n  labels:\n    severity: page`};go()}};

LABS[11]={t:'Plan an on-call team',k:'Calculator',d:'Check your rotation against the limits of the book.',f(r){
  let sites=1,n=5,inc=1;const o=h('div');choice(r,'Sites',[[1,'One site'],[2,'Two sites, far apart']],1,v=>{sites=v;go()});
  slider(r,'Engineers at each site',2,14,1,n,v=>v,v=>{n=v;go()});slider(r,'Incidents in a 12-hour shift',0,5,.5,inc,v=>v,v=>{inc=v;go()});r.append(o);
  const go=()=>{const need=sites===1?8:6,share=200/n,sh=sites===1?share:share/2,A=n>=need,C=inc<=2;
    o.replaceChildren(kpis([[pct(sites===1?share:share),'of weeks with a shift (primary or secondary)'],[dur(inc*6*3600),'of follow-up work in each shift'],[sites===1?'Yes':'No','night shifts']]),
      fb(A,A?'Enough people':`Too few people: you need ${need} at each site`,sites===1?'With a primary and a secondary all day and night, in week-long shifts, eight people keep on-call at 25% of their time.':'Each site covers only its own day, so six people at each site are enough.'),
      fb(C,C?'The load is fine':'Operational overload',C?(inc===0?'Very quiet can also be a problem. Too little on-call makes people lose touch. The book says each person should be on-call at least once or twice a quarter.':'One incident costs about six hours, with root cause, fix and postmortem. Two fit in a 12-hour shift.'):'There is no time to follow up, so the same things break again. Fix noisy alerts, or hand pages back to the developers until it is under control.'))};go()}};

LABS[12]={t:'Solve the slow app',k:'Story',d:'This is a real case from the book. A customer\'s documentation app on App Engine became slow, and nobody had changed the code.',f(r){story(r,{steps:[
  {t:'The customer says: “Our app got much slower, and it uses more CPU.” What do you ask for first?',o:[['What should happen, what happens instead, and how to reproduce it',2,'A good report gives the expected result, the actual result and the steps.'],['Nothing. Restart the app and see',0,'You lose the evidence and you learn nothing.'],['Who made the last change',1,'Useful later, but you do not yet know what is wrong.']]},
  {t:'Graphs show that latency rises together with a certain datastore call. What now?',o:[['Look for facts that the theory cannot explain',2,'Static files were slow too, and they never touch the datastore. The theory died.'],['Done. The datastore is the cause',0,'Correlation is not causation.'],['Ask the datastore team to look into it',1,'You pass on a guess that you could test yourself.']]},
  {t:'Traces show a gap of about 250 ms in which the app makes no calls at all. The cause is still unknown, and the customer launches next week.',o:[['Give the app more CPU now, and keep looking',2,'They moved to a bigger instance type. First stop the bleeding, then find the cause.'],['Delay the launch until the cause is known',1,'Safe, but costly when a cheap workaround exists.'],['Rewrite the slow part in another language',0,'You do not know which part is slow.']]},
  {t:'Later, a new clue: the time goes to checking permissions. What do you look at?',o:[['What the permission check reads, and how that data has grown',2,'It read whitelist objects, and there were thousands of them where a few were expected.'],['The network between the app and its users',0,'The trace already showed that the time is spent inside the app.'],['Whether other customers are slow too',1,'Good for scope. But you already have a precise lead.']]},
  {t:'The cause: visiting a certain path created a whitelist object each time, and an automated security scanner visited it thousands of times. What now?',o:[['Fix the bug, delete the extra objects, write it down',2,'The app became fast again, and others can learn from the write-up.'],['Block the scanner',1,'It helps today. The next visitor triggers the bug again.'],['Keep the bigger instance and close the case',0,'The objects will keep growing.']]}],end:'The method: report, triage, examine, diagnose, test, cure. You ruled things out with evidence, one at a time.'})}};

LABS[13]={t:'Three emergencies',k:'Story',d:'These three things really happened at Google. What would you do?',f(r){story(r,{steps:[
  {t:'Your planned test blocks one database out of a hundred. Within minutes, many services report that users cannot reach them.',o:[['Stop the test at once',2,'They aborted it right away.'],['Let it finish, as the data is valuable',0,'Users are hurt. You already learned what you needed.'],['Look for the reason first',1,'Stop the harm first. The logs will wait.']]},
  {t:'You stop the test, but the rollback does not work. Nobody had ever tried it.',o:[['Ask the developers, and restore access in another way that is already tested',2,'They used a proven method, and fixed the flaw in the library. All was back within an hour.'],['Run the rollback again and again',0,'The same step gives the same result.'],['Restart all the databases',0,'That makes the outage wider.']]},
  {t:'A new configuration reached all servers, and now they crash in a loop. Internal tools fail too. You pushed it a few minutes ago.',o:[['Roll back your change now, then declare an incident',2,'The engineer did this within five minutes. Recent changes are the first suspect.'],['Wait for more alerts to be sure',0,'Each minute costs users.'],['Write a fix and push it forward',1,'A new change is another risk. Roll back first.']]},
  {t:'An automation bug sends the machines of all small sites to have their disks wiped.',o:[['Move traffic to the large sites and switch off the automation',2,'Users saw a little more latency and nothing else.'],['Cancel the wipe on each machine by hand',0,'The automation is faster than you.'],['Call every engineer in the company',1,'You will need help, but first stop the cause.']]},
  {t:'It is over. What is the most useful thing to do now?',o:[['Write an honest postmortem and test the rollbacks',2,'Each of these failures taught something that no meeting would have found.'],['Forbid all tests in production',0,'Then the next hidden dependency finds you first.'],['Ask people to be more careful',0,'People do not become more careful. Systems can be made safer.']]}],end:'Do not panic, ask for help, stop the harm, then learn. Every problem has a solution, even if you do not see it at once.'})}};

LABS[14]={t:'You are the incident commander',k:'Story',d:'It is 2 p.m. on Friday. Your service just lost its second datacenter.',f(r){story(r,{steps:[
  {t:'You are alone on-call, deep in the logs, and a third datacenter begins to fail.',o:[['Declare an incident and ask someone to take command',2,'You keep your hands on the system, and someone else keeps the big picture.'],['Keep digging, as you are near the answer',0,'This is how the unmanaged incident in the book began.'],['Write to the team chat that things look bad',1,'It is a start. But nobody has a role yet.']]},
  {t:'Managers write to you every few minutes: “When is it fixed?”',o:[['Name a communications lead who sends regular updates',2,'One voice, at set times. You can work.'],['Answer each of them yourself',0,'You become a helpdesk.'],['Ignore them',1,'You gain time now, and then they join the call.']]},
  {t:'A colleague says: “I just changed a setting in production, it may help.”',o:[['Say that only the operations team changes the system, through its lead',2,'This is freelancing. It made the outage worse in the book\'s story.'],['Thank them and wait',0,'Now nobody knows the state of the system.'],['Ask what they changed and write it down',1,'Good, and also stop the next one.']]},
  {t:'Where do you keep the current state?',o:[['In one live document that everyone can edit',2,'Messy is fine, as long as it works. Keep it for the postmortem.'],['In your head',0,'It leaves when you go to sleep.'],['In the chat history',1,'It is all there, and nobody can find it.']]},
  {t:'It is 6 p.m., you are tired, and the other site begins its day.',o:[['Call the new commander and say: “You are now the incident commander, OK?”',2,'Wait for a clear yes, and tell everyone who is in charge.'],['Send an email and log off',0,'For some time, nobody is in command.'],['Stay until it is over',1,'Tired people make mistakes. Long incidents need shifts.']]}],end:'Roles: command, operations, communications, planning. Practise them on small incidents, so they feel natural in big ones.'})}};

LABS[15]={t:'Make it blameless',k:'Story',d:'Choose the best way to write each line in a postmortem.',f(r){story(r,{steps:[
  {t:'“Andi deleted the production database because he was careless.”',o:[['The cleanup script accepted the production name and did not ask for confirmation',2,'It names something that you can fix.'],['Someone deleted the production database',1,'No blame, but no lesson either.'],['Andi deleted the database, but we forgive him',0,'It is still about the person.']]},
  {t:'“The on-call engineer took far too long to respond.”',o:[['The alert went to a list that nobody reads at night. It took 42 minutes until a person saw it',2,'Facts, a number and a cause in the system.'],['The response was slow',1,'True, and too vague to act on.'],['On-call must try harder next time',0,'That is a wish, not an action.']]},
  {t:'Choose the action item.',o:[['Add a check in the pipeline that rejects an empty list. Owner: Sari. Ticket: 482',2,'Concrete, owned and tracked.'],['Improve testing',1,'Right direction. Who does what, and when is it done?'],['Be more careful with deployments',0,'You cannot test whether this is done.']]},
  {t:'The postmortem is written. What now?',o:[['Have it reviewed, and share it widely',2,'An unreviewed postmortem might as well never have existed.'],['File it away',0,'Nobody learns from it.'],['Send it to the manager only',1,'The next team makes the same mistake.']]}],end:'You cannot fix people. You can fix systems and processes, so that people make the right choice.'})}};

LABS[16]={t:'One outage, many alerts',k:'Tap game',d:'Ten alerts came in tonight. Tap those that belong to the same outage: the database in zone A lost its disk at 02:10. Then check.',f(r){
  const A=[['02:10','Database zone A: disk error',1,'The cause itself.'],['02:11','Checkout: error ratio above 5%',1,'Checkout writes to the database.'],['02:11','Batch report: TLS certificate expires in 20 days',0,'A certificate has nothing to do with a disk.'],['02:12','Orders API: p99 latency over 2 s',1,'It waits for the same database.'],['02:13','Database zone A: replica lag',1,'The replica cannot follow a broken disk.'],['02:14','Image resizer: queue is long',0,'It does not use this database. Open a second incident if it stays.'],['02:15','Checkout: pods restart',1,'Health checks fail while the database is away.'],['02:31','VPN gateway: one tunnel down',0,'Another network path and another time.'],['02:12','Black-box probe: shop is down',1,'The same outage, as users see it.'],['01:20','CI runner: disk 80% full',0,'It began 50 minutes earlier, on another machine.']];
  const on=new Set(),bs=A.map(([t,n],i)=>h('button',{class:'o',type:'button','aria-pressed':'false',onclick(e){on.has(i)?on.delete(i):on.add(i);const p=on.has(i);e.currentTarget.setAttribute('aria-pressed',p);e.currentTarget.style.borderColor=p?'var(--ink)':''; e.currentTarget.style.boxShadow=p?'inset 0 0 0 2px var(--ink)':''}},`${t}  ${n}`)),o=h('div');
  r.append(h('div',{class:'opts g2'},bs),h('button',{class:'b p',type:'button',onclick(){let ok=0;A.forEach((a,i)=>{const good=on.has(i)===!!a[2];ok+=good;bs[i].classList.remove('ok','no');bs[i].classList.add(good?'ok':'no')});
    const miss=A.filter((a,i)=>on.has(i)!==!!a[2]);o.replaceChildren(fb(ok===10,`${ok} of 10 right`,ok===10?'Ten alerts became one incident and four other notes. Now your statistics count outages, not pages.':''),...miss.map(a=>h('p',{},h('b',{},a[1]+': '),a[3])),h('p',{},'Good tags for this incident: cause:disk, service:database, zone:a, action:failover. With tags you can ask later: how much of our budget do disks cost?'))}},'Check'),o)}};

LABS[17]={t:'The maths of flaky tests',k:'Calculator',d:'Each test fails by chance a small part of the time. See what that does to the whole pipeline.',f(r){
  let n=500,p=.1,re=0;const o=h('div');slider(r,'Tests in the pipeline',10,5000,10,n,fmt,v=>{n=v;go()});slider(r,'Chance that one test fails for no reason',.01,2,.01,p,v=>v.toFixed(2)+'%',v=>{p=v;go()});slider(r,'Automatic retries for a failed test',0,3,1,re,v=>v,v=>{re=v;go()});r.append(o);
  const go=()=>{const q=(p/100)**(re+1),g=(1-q)**n*100;o.replaceChildren(bars([['Green',[[g]],pct(g)],['False red',[[100-g,'bad']],pct(100-g)]]),
    fb(g>95,g>95?'People can trust this pipeline':g>50?'People begin to press “retry” without reading':'Most failures mean nothing',`With ${fmt(n)} tests, ${g<.5?'almost no':pct(g)+' of'} good builds come out green. ${re?'Retries hide flakiness, and they also hide real bugs that appear only sometimes.':'Even a tiny failure rate is multiplied by the number of tests.'}`),h('p',{class:'small soft'},'Assumes that tests fail independently.'))};go()}};
}
