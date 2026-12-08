---
title: "Performance Testing Crimson: Ceph's Next-Generation OSD"
date: 2026-12-08
image: images/banner.png
author: "Matan Breizman (IBM), Shraddha Agrawal (IBM)"
tags:
  - ceph
  - osd
  - crimson
  - seastore
  - bluestore
  - iops
  - rbd
  - benchmarks
  - performance
  - nvme
---

Hello Ceph community!

This post shares the **latest Crimson performance numbers as we work towards
GA**. As that work has progressed the question we get asked most often has
shifted. For years it was "does it work?" Now it is "how does it actually
perform against BlueStore?"

That is a fair question and it deserves a real answer rather than a graph from a
microbenchmark. So we deployed BlueStore and Crimson SeaStore from the same
build and ran the same random I/O workloads against both. The design itself was
written up properly this year.
[SeaStore: Redesigning Ceph's Storage Backend for CPU-Efficient NVMe Performance](https://dl.acm.org/doi/10.1145/3828523.3857112),
by Myoungwon Oh, Yingxin Cheng, Matan Breizman and Josh Durgin, was accepted to
SIGOPS ATC '26, so consider this its practical companion: the same ideas,
measured on a real cluster.

The short version: on random reads SeaStore keeps scaling long after BlueStore
has stopped, ending **83.9% ahead on IOPS with a tail latency in a different
class**, 40.9x lower at p99.9. That is the shard-per-core architecture doing
exactly what it was designed to do, turning added concurrency into throughput
instead of into lock contention, right up to the point where it saturates its
own reactors. On random writes the picture is more mixed: the two stores are
level on throughput, SeaStore's median is much better at high concurrency, and
it gives up ground at low queue depth and at p99 in the middle of the range. We
wrote all of it down, including the places where our measurement came up short.

This is the first such comparison at this scale, and the scale is modest: four
OSDs across two nodes. Thread-per-core designs have more room to show what they
can do on denser nodes with more OSDs and more cores, so we expect these numbers
to improve as we repeat this on larger hardware. Those updates will follow.

<br>

# A Short Note on SeaStore

SeaStore is Crimson's native object store. Each OSD runs a fixed set of Seastar
reactors, every placement group is owned by exactly one reactor, and there is no
locking on the hot path. Metadata lives in B-trees rather than RocksDB, and the
write path is log-structured: transactions are committed to a journal and data
is written out of line to a block device.

The backend tested here is the **Random Block Manager (RBM)** for data with a
circular journal for metadata, which is the configuration we expect to
recommend on NVMe.

Readers of
[Mark Nelson's recent post on croit's FlashStore](/en/news/blog/2026/flashstore-see-you-space-cowboy/)
will recognise the shape of this: thread-per-core, no RocksDB, no cross-core
locking on the hot path. Architecturally the two are close cousins. They diverge
sharply in one place that matters a great deal for the results below. SeaStore
commits transactions in **per-shard batches**, coalescing every transaction
queued on a reactor into a single journal record. That batching is a large part
of why SeaStore's write throughput is where it is, and it carries a cost that is
visible in the write latency charts. That mechanism, along with the other recent
design changes across Crimson and SeaStore, is the subject of an upcoming post
from the team.

# Cluster Setup

| Nodes        | 3 x trial-perf00{1,2,3}                     |
| ------------ | ------------------------------------------- |
| CPU          | 12 physical cores x SMT = 24 logical CPUs   |
| Memory       | 124 GiB                                     |
| Network      | 1 x 25GbE (single port)                     |
| NVMe         | 2 x 1.7TB Micron MTFDKCC1T9TGP per OSD host |
| Ceph Version | 22.0.0-2155-gafc7e541 (vampire dev)         |

<br>

Two nodes each ran **2 OSDs** (one per NVMe), for 4 OSDs in total. The third node
was a dedicated FIO client.

BlueStore and SeaStore were deployed from the same container image, so both arms
are the same build of the same tree. Each OSD got six cores.

# Testing Setup

- **300 second measurement windows** for the steady-state points, 120 s for the
  queue-depth sweeps, each after a ramp.
- **32 RBD images of 32 GiB** (1 TiB logical, ~32% drive fill), preconditioned
  with large sequential writes before any random test.
- **512 PGs**, pool size 2.
- **An 8 GiB memory envelope on both stores**, deliberately generous so that it
  never binds: BlueStore via `osd_memory_target`, SeaStore via a 1 GiB
  per-reactor extent pinboard. Memory was measured rather than tuned.
- **RBD cache disabled**; scrub, deep scrub and the PG autoscaler disabled.
- **4 KiB random read and random write**, swept from QD 1 upward.
- Both arms ran in **identical order** on identically prepared clusters: a
  steady-state point, then the sweep, then 64 KiB. 66 minutes per arm.

We also ran large-block tests and then dropped them. On a single 25GbE port both
stores saturate the wire well before either reaches its own limit, so those
points measure the network and nothing else. The 64 KiB numbers are reported at
the end with that caveat attached.

<br>

# 4 KiB Random Reads

![](images/read_iops_vs_qd.svg)

This is the clearest result in the set. BlueStore reaches about 245k IOPS at
queue depth 4 and then stops. The curve is flat from QD 4 to QD 32 while the
in-flight count grows eightfold. SeaStore keeps scaling, reaching **449,558 IOPS
at QD 32, 83.9% above BlueStore**.

Note that at QD 1 and QD 2, BlueStore is _faster_, by 7.9% and 5.3%. The two are
level at QD 4 and SeaStore only pulls ahead from QD 8. Thread-per-core does not
buy you anything until there is enough concurrency to keep the reactors fed,
which is exactly what you would expect and worth remembering when people quote
peak numbers.

![](images/read_tail_latency_vs_qd.svg)

The latency picture is more dramatic than the throughput one. BlueStore's p50
stays pinned at 0.51 ms across QD 8 through QD 32, so the median request is
served quickly the whole way, but everything else piles into the tail. Its p99.9 goes
from 3.98 ms at QD 4 to **522 ms at QD 32**, and its worst observed read took
1.95 seconds.

SeaStore's distribution stays tight: **12.8 ms p99.9 at QD 32, 40.9x lower**,
with a maximum of 93 ms. On p99 the gap is 4.8 ms against 33.4 ms, or 6.9x.

As a rough scale marker, that is about 112k read IOPS per NVMe drive. Per-drive
figures only mean something against the same drives, the same replication factor
and the same client capacity, so we offer it to help size the result on this
hardware rather than to compare against anyone else's.

# 4 KiB Random Writes

![](images/write_iops_vs_qd.svg)

Writes are a tie. From QD 4 onward SeaStore runs 2.4% to 5.1% below BlueStore,
and that is the same size as the run-to-run drift we measured: repeating the
QD 32 point moved BlueStore by +0.4% and SeaStore by -3.2%. With n=1 per point,
the honest statement is that both stores saturate at 84-88k IOPS on four OSDs and
we cannot separate them. At QD 1 and QD 2 the gap is wider, 11.3% and 6.3%, the
same low-concurrency penalty visible on the read curve.

The interesting part is underneath the throughput number.

![](images/write_latency_vs_qd.svg)

Two things are happening here.

**SeaStore's median write is substantially faster at high concurrency**: 3.85 ms
vs 9.77 ms at QD 32, 5.01 ms vs 11.60 ms at QD 64. At equal throughput and equal
in-flight count, mean latency is fixed by Little's law, so a better median has to
be paid for somewhere. It is paid for in the p99.

**And the extreme tail crosses over.** Look at the dashed lines: up to about
QD 16 BlueStore's p99.9 is lower, and past that it goes vertical while SeaStore's
stays controlled. At QD 64, BlueStore's p99.9 is **1,317 ms against SeaStore's
215 ms**, and its worst observed write took **5.37 seconds** against SeaStore's
430 ms.

So "SeaStore has a worse write tail" is true only in a narrow sense. Its p99 is
worse at QD 8 through 32 (18.0 ms vs 9.8 ms at QD 8), but its p99.9 is better at
six of eight points and its maximum at seven of eight.

The p99 bulge is, we believe, the cost of the per-shard batching described
earlier: every transaction in a batch waits for the slowest I/O in that batch, so
a batch that catches one slow write drags its neighbours with it. That is a
hypothesis consistent with the data, not a measurement. We did not instrument
the enqueue-to-commit wait in this run, and the histogram that would settle it
does not exist yet.

# CPU Efficiency

SeaStore's reactors export their own busy time, so we can measure utilisation
directly from `dump_metrics` rather than inferring it. Summed across all 24
reactors (4 OSDs x 6):

| Workload                  | IOPS    | Reactor utilisation | IOPS per busy core |
| ------------------------- | ------- | ------------------- | ------------------ |
| 4 KiB random read, QD 32  | 449,558 | **96.7%**           | **19,378**         |
| 4 KiB random read, QD 8   | 300,571 | 82.4%               | 15,201             |
| 4 KiB random write, QD 64 | 84,051  | **95.8%**           | 3,655              |

This reframes the read chart. **SeaStore's 449k is a CPU ceiling, not a
saturation plateau**. It was running at 96.7% reactor utilisation and still
converting cores into throughput when it ran out of cores. SeaStore hit its limit
with six reactors per OSD on a two-OSD host, so the number that travels to a
denser deployment is the 19,378 IOPS per busy core, not the 449k.

It also says the write path on this rig is **CPU-bound at 95.8%**, not journal- or
device-bound.

**A gap we have to flag:** there is no equivalent measurement for BlueStore.
`perf dump` exposes no CPU counters, so the obvious question, whether
BlueStore's 245k read ceiling is CPU exhaustion or lock contention, is still
open. Both arms had 24 logical CPUs. If BlueStore's 245k is also CPU-saturated,
that works out to about 10.2k IOPS per core; if it is not saturated, the ceiling
is contention and the efficiency picture looks different. We are adding host-level
CPU sampling to the next run and will update this post with the answer.

# What This Does Not Show

- **n = 1 per point.** The only repeated point is QD 32 random write. Treat any
  write difference under about 5% as noise; the read differences are far outside
  it.
- **The warm-up was too short for SeaStore.** Its cache and dirty set are still
  growing minutes into a run, so repeated points move by a few percent. A longer
  warm-up would tighten this, and the next run will use one.
- **The cluster is small.** Four OSDs, two hosts, six reactors per OSD, size 2.
  As noted above we expect SeaStore to do better on denser nodes, but that is an
  expectation, not a measurement.
- **SMT is not isolated.** The OSD cores share physical cores with mon, mgr and
  system work. That is how Ceph is normally deployed with the classic OSD, so it
  is representative rather than a mistake, but a tuned core placement that
  avoided SMT pairing would likely lift both arms.
- **64 KiB random reads are wire-limited.** Both stores delivered exactly 44,668
  IOPS at 2,792 MiB/s, which is 94% of the 25GbE line rate. The identical result
  is the network, not the stores. The one difference visible through the wire cap
  is SeaStore's 36% lower maximum latency. 64 KiB random _writes_ are 2,410 MiB/s
  for BlueStore against 1,910 MiB/s for SeaStore, but BlueStore is at 81% of the
  wire cap there, so that gap should not be quoted as a clean number either.
- **This is a single run on a single cluster.** One cluster is not variance.

# Conclusion and What Is Next

On this hardware, SeaStore turns additional concurrency into random read
throughput where BlueStore cannot, with a tail latency distribution in a
different class (40.9x lower p99.9 at QD 32), and it does so while saturating
its reactors, which means the headline figure is as much a property of the rig as
of the design. On random writes the two stores are indistinguishable on
throughput, SeaStore's median is roughly 2.5x better at high concurrency, and the
two disagree about the tail in a way that depends entirely on which percentile
you look at.

For a project approaching a GA candidate, that is a reasonable place to be: the
read path is ahead, the write path is level on throughput, and the one clear
weakness, the p99 bulge at moderate queue depth, is understood well enough to
have work aimed at it.

That work is already in flight.
[PR #74057](https://github.com/ceph/ceph/pull/74057) reworks SeaStore's write
path so that a shard's transactions are serialised under a single writer rather
than committed through an optimistic-concurrency retry loop. It is a promising
lead for exactly the two things this data points at, the p99 bulge at QD 8 to 32
and the median write latency, and it is the next thing we will put through this
harness.

Alongside that run we will add the host-level CPU sampling needed to close the
BlueStore question above, and lengthen the warm-up to reduce the drift. We will
update this post, or follow it up, as those numbers arrive.

And as mentioned earlier, a separate post from the team is on the way covering
the recent design changes and improvements across Crimson and SeaStore in more
detail, including the per-shard batching behind the write results here.

Finally, a thank you to Mark Nelson. His recent post is what gave us the idea to
go and measure this, and his fifteen years leading Ceph performance set the
standard we have tried to hold ourselves to in reporting it.

For more on Crimson and SeaStore, see
[ceph.io/en/developers/crimson](https://ceph.io/en/developers/crimson/).
