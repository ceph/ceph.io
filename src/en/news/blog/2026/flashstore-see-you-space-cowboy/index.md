---
title: "Performance Testing of croit FlashStore"
date: 2026-12-07
image: images/banner.png
author: Mark Nelson (nhm)
tags:
  - ceph
  - osd
  - bluestore
  - flashstore
  - iops
  - rbd
  - benchmarks
  - performance
  - nvme
---

Hello Ceph community!

It has been a long time since my last post on ceph.io and a lot has changed. 
LLMs have taken the world by storm, and they have influenced everything from 
mathematics, to security, to how we write and test code. Across the board, open 
source projects are struggling to adapt to the huge influx of AI generated bug 
reports and pull requests. The Ceph project is not immune, and we've spent 
considerable time over the past year exploring how to balance the usage of AI 
with the need for human review and sign-off.

Every once in a while, something so unique happens that it requires an entirely 
new conversation. This is one of those times. At the beginning of November 
2026, croit unveiled FlashStore, an open source, Rust based, Ceph OSD that is 
written entirely from the ground up using AI. Even ignoring how something like 
this could integrate into Ceph, I would normally consider an effort like this 
folly. Ceph is an incredibly complex piece of software and the OSD is one of 
the most complicated and performance critical parts. In this case, the three 
architects behind this work are Martin Verges, Igor Fedotov, and Md Mahamudur 
Rahaman Sajib. Igor Fedotov in particular is one of the original authors of 
BlueStore itself and wrote a significant portion of its code. Using AI, these 
three individuals have written in months something that previously would have 
taken years. Martin has indicated they aren't stopping at the OSD. They are 
working on RDMA support across the board, a new version of the MDS, and a 
variety of other improvements. Martin shared an early preview of their new MDS' 
IO500 results with me, and they look very encouraging. I think they've got a 
very good shot at being the first team using Ceph to beat my
[IO500 10 Node Challenge](https://io500.org/submissions/view/82) score of 57.17
from ISC20 6 years ago.

Just as AI is changing the world, so must we all change with it. I've spent the 
last fifteen years as the performance lead for the Ceph project. A friend last 
year spoke about how important it is for those of us in leadership positions to 
share responsibility and eventually pass the torch to the next generation. 
Lin-Manuel Miranda offered the same example in Hamilton: "*Let's take a break 
tonight, And then we'll teach them how to say goodbye*". Sage himself lived by 
this when he gave the rest of us the chance to lead the project when it was his 
time to move on.

So on that note, it is now my time to step back. This will be the last article 
I write as the Ceph Performance Lead and my good friend Lee Sanders at IBM will 
fill the role going forward. Over the last couple of years, Lee has taken on 
everything from performance analysis of 
[FastEC](https://ceph.io/en/news/blog/2025/tentacle-fastec-performance-updates/)
 and Crimson to integrating CBT into Teuthology for performance regression 
testing. I'm excited to see what new ideas he'll bring to the table! I will 
still be a part of the community and you may still see me posting here from 
time to time, though I am also extremely excited to be working on what is 
coming next. Stay Tuned.

# Acknowledgements

First, thank you to [IBM](https://ibm.com)/[Red Hat](https://redhat.com), and 
[Samsung](https://samsung.com) for providing the upstream Ceph community with 
the hardware used for this testing. Thank you as well to 
[croit](https://croit.io) for developing FlashStore and releasing it as open 
source.

Finally, thank you to all of the Ceph contributors over the years and 
especially to my friend Sage Weil for building all of this. Sage brought me on 
to this project when I was working for peanuts in Academia with a young and 
growing family. I never imagined how far we would take it and what kind of 
success we would see. Thank you, Sage, for including me in on such an amazing 
journey.

With that out of the way, let's move forward and take a look at croit's new 
FlashStore OSD...

<br>

# Introduction to FlashStore

As mentioned above, FlashStore is croit's Rust implementation of the Ceph OSD, 
developed entirely with AI. Unlike the classic OSD, it combines the OSD and 
ObjectStore code into something closer to a single component. It targets Ceph 
v21.2.0 (Umbrella) and existing Monitors, Managers and clients are all 
compatible. FlashStore OSDs can also share pools and placement groups with 
classic OSDs. It supports only NVMe drives that utilize power-loss protection, 
and each OSD takes a whole NVMe namespace. Writes are acknowledged once their 
records are durable in the store's write-ahead log. croit released FlashStore 
as a public preview on November 10th, 2026 and plans general availability in 
2027.

The main differences from the classic BlueStore OSD are in the metadata layer 
and the threading model. BlueStore stores metadata in RocksDB, and the classic 
OSD is structured as a sequence of thread pools for the stages of the op 
pipeline, with a cross-core hand-off at each stage. FlashStore instead uses a 
thread-per-core design. Each placement group is owned by exactly one core, 
cores communicate only through lock-free ring buffers, and there are no locks 
on the hot path. The store is split into shards that each have their own 
write-ahead log ring and NVMe queue pair, and each core owns a share of those 
shards. Its OMAP data uses built-in engines (an LSM by default), with RocksDB 
as an optional alternative. Networking uses kernel TCP over io_uring, with 
optional RDMA.

The thread-per-core model is similar to the one in Crimson, Ceph's own OSD 
rewrite. Crimson runs one thread per core with no cross-core locking, and 
SeaStore, its native object store, uses B-tree based metadata structures. Thus, 
FlashStore and Crimson are both new designs that avoid RocksDB and the classic 
thread pool design.

Because each FlashStore core is a pinned thread that polls while it has work, 
the location of where those threads run is very important. By default the OSD 
reads the host topology at startup and chooses its own CPUs from those it is 
allowed to use. It prefers an L3 domain close to the NIC and takes one thread 
per physical core first, then that domain's SMT siblings, before moving on to 
the next domain. OSDs on the same host never share a CPU, and they avoid 
sharing a physical core only as long as there are enough free ones. Within a 
domain, CPUs that service the NIC's queue interrupts are taken last, but never 
at the cost of leaving the domain. This keeps an OSD's cores close to each 
other and to a shared cache. On our EPYC 7742 hosts, an L3 domain has only 4 
physical cores (8 threads), so any OSD with more than 4 cores gets SMT pairs 
inside its own set. Two polling threads on one physical core compete for it, 
and the results below show how much that costs versus avoiding SMT pairing.

# Cluster Setup 

Nodes | 8 x Dell PowerEdge R6515
-- | --
CPU | 1 x AMD EPYC 7742 64C/128T
Memory | 128GiB DDR4
Network | 1 x 100GbE Mellanox ConnectX-6
NVMe | 6 x 4TB Samsung PM983
OS Version | Rocky Linux release 9.4 (Blue Onyx) 
Ceph Version | Umbrella v21.3.0 (built from source)
<br>

Four of the nodes were configured to host OSDs and four of the nodes were 
configured as dedicated client nodes. All nodes are located on the same Juniper 
QFX5200 switch and connected with a single 100GbE QSFP28 link. Ceph and 
FlashStore were both deployed and FIO tests were launched using 
[CBT](https://github.com/ceph/cbt/). An important OS level optimization is 
setting the TuneD profile to either "latency-performance" or "network-latency". 
The TuneD profile was set to "network-latency" for these tests.

Initial testing of FlashStore focused on the original [preview 
release](https://github.com/croit/ceph-rust/commit/0b67832372917236690deea7f1bc4
97cc85d93c5)
from November 10th, 2026. After performance testing and reports by myself and 
others, croit released an 
[updated](https://github.com/croit/ceph-rust/commit/77f3aec62ac16022ab5d08ff2fa5
939838d902db) version on December 1st with a number of performance improvements.

The updated FlashStore build (77f3aec) crashed or corrupted memory at startup 
on these hosts. The cause was a heap overflow in its hardware check, which read 
the wrong ethtool string set (ETH_SS_TEST instead of ETH_SS_STATS). All 77f3aec 
results here include a one-line local 
[fix](https://github.com/croit/ceph-rust/pull/9). No other code was changed, 
and no other crashes were observed across any of the tests.

<br>

# Testing Setup

A modified version of CBT was configured to deploy Ceph along with either 
Classic/BlueStore or FlashStore OSDs. A single OSD was placed on each NVMe 
drive, however each OSD was assigned an 8 GiB memory target and RBD cache was 
disabled. Across all tests, the RBD pool was configured with 3X replication. 
Initially, 2048 PGs were used. For later tests, a larger pool with 8192 PGs was 
configured. In 
[prior testing](https://ceph.io/en/news/blog/2024/ceph-a-journey-to-1tibps/#a-note-pg-counts), 
BlueStore performed significantly faster in small random read tests 
with higher PG counts and the initial version of FlashStore had a write 
bottleneck that a higher PG count was hypothesized to improve.

BlueStore was configured with the default 8 shards and 2 threads per shard 
configuration, resulting in 16 worker threads per OSD. FlashStore by contrast 
requires considering the physical topology of the nodes. Each host has 64 
physical cores and 128 hardware threads, with CPU n and CPU n+64 as SMT 
siblings. The 64 physical cores sit in 16 L3 domains of 4 cores each. Initially 
I tested 10 cores per OSD (60 per host) as that was the maximum number of cores 
we could use while avoiding NIC interrupt CPUs. Later, I discovered that to 
also avoid SMT pairs (with custom placement via a wrapper), I needed to drop to 
9 cores per OSD (54 per host).

Because FlashStore is so sensitive to core placement, I tested two strategies:

- **Built-in placement:** the daemon picks its own CPUs. It fills one L3 domain 
with one thread per physical core, then that domain's SMT siblings, before 
moving to the next domain. Any OSD with more than 4 cores therefore ends up 
with SMT pairs of its own.
- **Wrapper:** a small [script](flashstore-osd-wrap) restricts each OSD with 
taskset to a set of CPUs that it claims host-wide. It avoids NIC interrupt CPUs 
entirely and uses whole physical cores that no other OSD holds, sharing a core 
only as a last resort.

FIO first pre-filled 8 256 GiB RBD volumes per client with large writes, then 
ran random IO tests using librbd for 300 seconds each at queue depths from 16 
to 96 per client. Scrub, deep scrub, PG autoscaling and PG balancing were 
disabled to avoid any impact on the tests.

<br>

# Initial Queue Depth Tests

![](images/flashstore_initial_4m_throughput_vs_qd.png)

Initial tests with large streaming IOs look fairly good for both FlashStore and 
BlueStore. BlueStore achieves line rate on large reads, while FlashStore comes 
in slightly lower. With 3X replication factored in, neither achieve line rate 
for 4 MiB writes, though FlashStore maintains roughly a 10% advantage at all 
queue depths relative to BlueStore. Both show very stable performance across 
all queue depths.

![](images/flashstore_initial_4k_iops_vs_qd.png)

Small random IO is where things got interesting. FlashStore showed an ability 
to achieve significantly higher performance vs BlueStore (sometimes even higher 
than croit's [50% higher throughput](https://www.croit.io/solutions/flashstore-osd) 
claims), but it was highly variable across tests, and often degraded as the
per-client queue depth increased.

After running many tests and diagnosing the code, it was discovered that one 
store shard on one OSD core would often hit a transient refusal and switch into 
"queue mode", where every new transaction is parked behind the head of that 
shard's queue. This was especially prevalent in 4 KiB random write tests. 
Because the load is closed-loop, with roughly one outstanding write per 
placement group, the queue never drained. That shard stayed in queue mode for 
the entire 300 second test. In the run I traced in detail, that was 1 of about 
162 shards. The analysis suggested that each pass of the shard's loop ended by 
waking every gated PG on that core, and the cost of scanning them grew until a 
pass took about a millisecond. The affected core committed the same 
transactions per second as its peers, but it lost 30% or more of its capacity. 
Since every client write lands on each of its replicas, the whole cluster 
slowed to the pace of the slowest core (i.e. the one in queue mode).

The problem was reported to croit, but due to the SC26 conference and 
subsequent Thanksgiving Holiday, little progress was made until the end of 
November. Just as I started working with my own AI agents to resolve the issue, 
croit released an updated version of FlashStore with these fixes and more.

# The New Release

While waiting for the new release, I had run through a variety of mitigation 
strategies including increasing the PG count from 2048 to 8192, tweaking the 
number of cores being used, and perfecting the behavior of the core placement 
wrapper. I knew that the tests most likely to be impacted were small random IO 
at high queue depths, so I ran a set of new tests at high queue depths to see 
which tunings made sense to keep with the new code.

![](images/flashstore_cores_placement.png)

At high queue depth, 4 KiB random read IOPS consistently performed higher with 
FlashStore, though the wrapper is necessary to achieve the highest gains. On 
this setup, FlashStore doubled BlueStore's performance (even higher than 
croit's reported results). It achieved over 3.3M IOPS across just 24 NVMe 
drives on 4 nodes. That's roughly 140K IOPS per drive, and these drives are 
roughly 7 years old! 

4 KiB random writes however, were a different story. Without the wrapper, 
FlashStore performed worse than BlueStore. Once core placement was fixed using 
the wrapper, and especially once the core count was reduced to avoid SMT pairs, 
FlashStore showed consistently higher 4k random write performance across 
multiple runs.

Equally as impressive, FlashStore achieved this despite tighter restrictions on 
how many cores it could use (9 dedicated cores per OSD vs 16 worker threads for 
BlueStore). That doesn't mean that BlueStore consumed all 16 threads, but it 
does mean that FlashStore was able to achieve higher performance with lower 
theoretical headroom. I'll discuss the actual CPU usage in the next section.

![](images/flashstore_latency_placement.png)

The average latency looks exactly as you would expect based on 
[Little's law](https://en.wikipedia.org/wiki/Little%27s_law) and corresponds to 
the IOPS numbers we saw in the previous charts. Where things get interesting are 
in the P99 tail latency results. Once cores are placed properly and SMT pairs are 
eliminated, FlashStore showed over 15X lower tail latency than BlueStore on 
random reads, with a P99 latency of less than 2ms. This is a phenomenal result 
given that it simultaneously is doubling IOPS versus BlueStore. On the write 
path however, the story is very different. Once core placement is accounted 
for, average latency is lower than BlueStore as you would expect. P99 tail 
latency is significantly worse, however, even in the fastest configuration. 
While the updated release does seem to improve the per-PG queuing behavior that 
was previously holding back writes, it appears there may still be significant 
opportunities to improve the behavior further.

# Actual CPU and Memory Usage

In the previous section, we looked at IOPS relative to allocated threads/cores. 
CBT also provides the ability to periodically track the CPU and memory usage of 
every process on each node via collectl. Using this, we can compare BlueStore 
and FlashStore resource consumption across the same tests.

![](images/flashstore_cpu_memory.png)

FlashStore showed slightly higher aggregate CPU usage during small random 
reads, despite BlueStore having more threads available to do work. For random 
writes, however, FlashStore actually used significantly fewer aggregate cores 
versus BlueStore. An 8 GiB memory target was set for both BlueStore and 
FlashStore, and neither used the entire budget for this set of tests. 
FlashStore used less average memory for both the read and the write tests 
despite performing better than BlueStore in the tuned configuration.

![](images/flashstore_iops_per_core_used.png)

When plotting IOPS relative to actual cores used, FlashStore achieves nearly 
double the efficiency of BlueStore in the tuned configuration for both small 
random reads and small random writes. Keep in mind that these results are on 
systems with early generation AMD Rome processors at fairly low clock speeds. 
Results on modern processors are likely to be significantly higher due to both 
higher clock speeds and much higher IPC.

# Tuned Queue Depth Tests

With the new tuning configuration in place (8192 PGs, wrapped FlashStore, and 9 
cores per OSD), it was time to run a new set of small random IO tests across 
the different client queue depths.

![](images/flashstore_qd_scaling.png)

In the tuned configuration, FlashStore showcases its excellent 4 KiB random 
read performance across all queue depths. On the random write side, the results 
clearly show exactly how the initial version of FlashStore collapses as the 
queue depth increases. Surprisingly, the initial version of FlashStore actually 
showed the highest peak random write IOPS at queue depth 48 before collapsing. 
The new version of FlashStore achieves higher random write performance than 
BlueStore at all queue depths, but never reaches the same peak as the initial 
version. More testing will be needed as the FlashStore write results still 
appear to be more variable than BlueStore's.

![](images/flashstore_latency_combined_linear.png)

The average latency results remain consistent with IOPS. The P99 results are 
again the interesting ones. In the read tests, BlueStore's tail latency jumps 
significantly at queue depth 32 and continues to grow beyond. In the write 
tests, the tail latency of the initial FlashStore code is consistently similar 
or lower than BlueStore's despite the large performance swing at high queue 
depths. The updated FlashStore code shows higher performance than BlueStore 
across all queue depths, but shows a huge tail latency spike at queue depths 
above 64. That lines up with the earlier hypothesis that the per-PG queuing 
behavior is still having an impact once the queue depth gets high enough (even 
if the performance cliff has been eliminated).

# Conclusion

FlashStore didn't surpass BlueStore in every metric in these tests. The default 
core selection behavior doesn't appear to be optimal on this platform. Large 
reads are slightly slower. Small random write performance is still somewhat 
chaotic and shows significant tail latency at higher queue depths. This, 
however, shouldn't take away from the fact that this code is a monumental 
triumph. With only a small fix, it was stable across all of the tests and 
didn't crash. It doubled small random read IOPS with significantly lower tail 
latency. It is twice as efficient per core as BlueStore when tuned and uses 
less memory in these tests. It already has RDMA support, experimental FastEC 
support, is written in Rust, and was developed in a matter of months. That is, 
quite simply, extraordinary.

Regardless of how you feel about AI and Ceph's policies around AI 
contributions, these results can not be ignored. I suspect this is only the 
beginning of what is to come. If Ceph does not adapt, it will be left behind. 
Having said that, FlashStore is still in its infancy. It's not yet clear how 
well the AI driven development model can work when transitioned into a real 
open source project. The code looks very different from the handwritten code in 
the rest of the Ceph project. As impressive as croit's work is so far, I think 
the real work to turn this into a production ready storage system is still in 
front of them.

One question remains: How do we integrate a codebase with thousands of AI 
generated commits into a project that has a strict policy where every commit 
must be reviewed and signed-off by a human? I don't know the answer. I think it 
is imperative, however, that we make room for this project under the umbrella 
of the Ceph organization, give it its own repo to experiment, and work with 
croit to find answers to those questions.

With that, I will sign off. Thank you for reading and stay tuned for what comes 
next. As always, if you have any questions or would like to talk more about 
Ceph performance, please feel free to [reach out](mailto:mark.a.nelson@gmail.com).
