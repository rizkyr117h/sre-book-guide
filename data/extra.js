/* Chapter flows ("in one picture") and glossary */
window.FLOW={
2:[["Your job","A server or batch job"],["Borg","Finds machines and restarts tasks"],["BNS","Gives each task a name"],["Chubby","Stores the address for that name"],["Callers","Find you by name, not by IP"]],
3:[["Product sets the SLO","How reliable must it be?"],["Monitoring measures it","A neutral third party"],["The gap is the budget","100% minus the SLO"],["Budget left: ship","Budget gone: slow down"]],
4:[["Measure the SLIs","What users feel"],["Compare with the SLO","Is action needed?"],["Decide what to do","Work out how to meet it"],["Act","Then measure again"]],
6:[["Latency","How long it takes, errors apart"],["Traffic","How much is asked of you"],["Errors","How much fails"],["Saturation","How full the service is"]],
8:[["Commit","Main branch, tests on each change"],["Branch","Cut at one revision"],["Build","Hermetic and repeatable"],["Package","Hash, signature, label"],["Roll out","Canary first, then wider"]],
10:[["Service","Offers counters over HTTP"],["Borgmon or Prometheus","Scrapes and stores"],["Rules","Rate, sum, ratio"],["Alertmanager","Groups, silences, routes"],["Human","Page or ticket"]],
12:[["Problem report","Expected, actual, how to repeat"],["Triage","Stop the harm first"],["Examine","Metrics, logs, traces"],["Diagnose","Form theories"],["Test and treat","Prove or rule out"],["Cure","Fix and write it down"]],
14:[["Commander","Holds the big picture"],["Operations","Only they change the system"],["Communications","Updates everyone"],["Planning","Tickets, handoffs, food"]],
18:[["Intent","What the service needs"],["Performance data","Cost for each request"],["Auxon","Solves one large optimisation"],["Plan","What to buy and where to put it"]],
19:[["DNS","Chooses a datacenter"],["Virtual IP","One address for many machines"],["Network load balancer","Spreads packets by hash"],["Backend","Answers the user directly"]],
22:[["One server fails","Overload, bug or rollout"],["Others get its load","Each works harder"],["The next one fails","Out of memory or threads"],["Retries add more","Until all are down"]],
24:[["Leader","Launches the jobs"],["Writes: launch begins","To a majority, by Paxos"],["Starts the job","With a known name"],["Writes: launch done","So a new leader knows"]],
25:[["Task Master","Holds the state in memory"],["Workers","Take work on a lease"],["Spanner","Keeps the journal"],["Commit","Only with a valid lease"]],
26:[["Soft delete","Against user and developer mistakes"],["Backups","Against loss of the store"],["Validators","Find damage early"],["Replication","Across every layer"]],
27:[["Dark code","Shipped, and switched off"],["Canary","A few machines or users"],["Wider","Region by region"],["Everyone","The flag stays as a brake"]],
32:[["Engage","Agree on an SLO"],["Analyse","Find the gaps"],["Improve","Fix them together"],["Train","Prepare the team"],["Take over","And keep improving"]]
};
window.GLOSS=`ACID|Atomic, consistent, isolated, durable. Strong promises from a database.|23
Alertmanager|Groups, silences and routes alerts.|10
Anycast|The same address in many places. The network brings you to a near one.|19
Auxon|Google's tool that turns capacity needs into a plan.|18
Availability|The share of time, or of requests, that works.|3
B4|Google's own network between datacenters, controlled by software.|2
BASE|Basically available, soft state, eventual consistency. Weaker promises, easier scaling.|23
Bimodal latency|Most requests are fast and a few never end. The few use up all threads.|22
Black-box monitoring|Testing from outside, as a user would.|6
Blameless postmortem|A write-up of an incident that fixes systems and does not blame people.|15
Blaze|Google's build tool. Bazel is the open version.|8
Borg|Google's cluster manager, the ancestor of Kubernetes.|2
Borgmon|Google's monitoring system, a close relative of Prometheus.|10
Canary|A small part of production that gets a change first.|17
CAP theorem|When the network splits, you choose consistency or availability.|23
Capacity cache|A cache that the service cannot live without.|22
Capacity planning|Making sure there are enough resources for the future, with room for failures.|18
Cascading failure|A failure that grows by feeding itself.|22
Cherry-pick|Copying one fix from main to a release branch.|8
Chubby|Google's lock service. Compare etcd or ZooKeeper.|2
Client-side throttling|The client refuses its own requests when the backend refuses too many.|21
Cold cache|An empty cache, for example after a restart. Everything is slow until it fills.|22
Colossus|Google's cluster file system.|2
Command post|The known place where an incident is managed, such as one chat channel.|14
Consistent hashing|A hash that moves only a few connections when a backend is added or lost.|19
Counter|A number that only goes up. You look at its rate.|10
Criticality|A label on a request that says how bad it is to drop it.|21
Cron|A tool that starts jobs at set times.|24
Deadline|The moment after which the caller no longer wants the answer.|22
Deadline propagation|Passing the same deadline to every call further down.|22
Defence in depth|Several layers of protection, each catching what others miss.|26
Demand forecast|A prediction of how much load will come, both natural growth and launches.|1
Deterministic subsetting|Giving each client a fixed slice of backends, so that connections are even.|20
DiRT|Disaster Recovery Testing. Google breaks things on purpose.|28
Distributed consensus|How a group of machines agrees on one value even when some fail.|23
DSR|Direct server response. Answers do not pass the load balancer.|19
Error budget|100% minus the SLO. The amount of failure you may spend.|3
Escalator|Google's tool that passes on alerts nobody has acknowledged.|16
Executor load average|The number of active threads compared with processors. A sign of overload.|21
Exponential backoff|Waiting longer after each failed try.|22
Feature flag|A switch that turns a feature on or off without a release.|27
Flaky test|A test that fails sometimes for no good reason.|17
Flow control|A limit on active requests for each connection.|20
Four golden signals|Latency, traffic, errors and saturation.|6
Gauge|A number that goes up and down, such as free memory.|10
GCU|Google Compute Unit. One amount of CPU work on any machine.|20
GFE|Google Frontend, the reverse proxy in front of all services.|2
Graceful degradation|Giving a cheaper answer under load in place of an error.|22
GSLB|Global Software Load Balancer.|2
Handoff|Passing command clearly to the next person.|14
Health check|A test that says whether a task may get traffic.|22
Hermetic build|A build that depends only on known versions of tools and libraries.|8
Incident commander|The person who holds the big picture and gives out roles.|14
Integration test|A test of several parts together.|17
Intent-based planning|Saying what a service needs and letting a program decide how.|18
Jitter|A random part in a waiting time, so that clients do not act together.|22
Jupiter|The network inside a Google datacenter.|2
Kindling|Small problems that will become fires.|30
Lame duck|A task that still works but asks for no new requests before it stops.|20
Launch coordination engineer|An engineer who helps teams to launch safely.|27
Lease|A right to do some work for a limited time.|25
Load shedding|Refusing some requests so that others can be served.|22
Moiré load pattern|Peaks that appear when pipelines with different periods line up.|25
MPM|Google's package format.|8
MTBF|Mean time between failures.|17
MTTR|Mean time to repair. How fast you recover.|1
Multi-Paxos|Paxos with a steady leader, so that one round trip is enough.|23
N + 2|Enough to serve the peak while the two largest instances are away.|2
Operational load|Pages, tickets and ongoing tasks.|29
Outalator|Google's tool to group alerts into incidents and tag them.|16
Overhead|Work not tied to a service, such as meetings and reviews.|5
Paxos|The best known consensus algorithm.|23
Percentile|p99 is the value that 99% of requests are under.|4
Playbook|Written advice for an alert. It made repair about three times faster.|1
PRR|Production Readiness Review. The check before SRE takes a service.|32
Query of death|A request that crashes each server that gets it.|22
Queue|Waiting requests. Keep it short for steady traffic.|22
Quorum|The number of votes needed to decide. Usually a majority.|23
Rapid|Google's release system.|8
Recovery|The reason for backups. Nobody wants backups, people want restores.|26
Retry budget|A limit on how many retries a client may send.|21
Saturation|How full the most limited resource is.|6
Service level agreement (SLA)|A contract with consequences if a target is missed.|4
Service level indicator (SLI)|A measured number, such as the share of good requests.|4
Service level objective (SLO)|The target for an SLI.|4
Sinkhole|A broken backend that answers errors fast and so attracts more traffic.|20
Smoke test|A quick test of the most important behaviour.|17
Soft deletion|Hiding data for some time before it is really destroyed.|26
Spanner|Google's global database with strong consistency.|2
Split brain|Two machines both believe that they are the leader.|23
Subsetting|A client connects to only some of the backends.|20
Thundering herd|Many clients or jobs start at the same moment.|24
Tier|One level of a backup plan, with its own speed and age.|26
Toil|Manual, repetitive, automatable work that grows with the service.|5
Triage|Deciding how serious a problem is and stopping the harm first.|12
Utilisation|How much of the resources is in use.|1
Validator|A job that checks that stored data still follows the rules.|26
Viceroy|A shared system for dashboards, made by several SRE teams together.|31
Virtual IP|One address that stands for many machines.|19
Weighted round robin|Backends report their load and get traffic in proportion.|20
Wheel of misfortune|A role play of a disaster, used for training.|28
White-box monitoring|Metrics from inside the system.|6
Workflow|Google's system for continuous pipelines with exactly-once results.|25`.split('\n').map(l=>l.split('|'));
