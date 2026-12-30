---
title: "Crimson Year-End Update: SeaStore Takes the Lead on Random Writes"
date: 2026-12-22
author: "Matan Breizman (IBM), Josh Durgin"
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

Earlier this month we published a comparison of [SeaStore and BlueStore on
random IO](/en/news/blog/2026/seastore-vs-bluestore-random-io/). In those runs,
SeaStore was already well ahead on reads and median write latency, but trailed
BlueStore by a few percent on write throughput across all queue depths and was
bottlenecked on reactor CPU.

Since then we've landed several changes aimed at reducing CPU overhead per
operation on the hot path. We re-ran the same benchmark sweep on the same
cluster before the end of the year to see where things stand.

**Compared to BlueStore, SeaStore now delivers over 2x the read IOPS, higher
write throughput at every queue depth, and ~13x lower worst-case write
latency.**

Each chart below compares the previous BlueStore and SeaStore runs against the
new SeaStore results.

## What this update measures

This build includes four main changes:

- **Compiler optimizations**: building the OSD binary with profile-guided
  optimization (PGO) and link-time optimization (LTO).
- **Cheaper SeaStore transactions**: removing unnecessary checksum work and
  batching transactions sent to the store instead of submitting them one at a
  time.
- **Less per-request overhead in the OSD**: removing redundant cache updates,
  stats updates, and allocations from the common write path.
- **Fast path PG log**: PG log improvements, including more efficient data
  structures.

## 4 KiB random writes

![4 KiB random write IOPS versus queue depth](images/write_iops_vs_qd.svg)

Previously SeaStore trailed BlueStore at every queue depth (QD), by 11.3% at QD 1
and 2.4–5.1% from QD 4 onward. It now leads across the board, by 21.5% at QD 4
and 8.7% at QD 64.

Compared to our previous run, SeaStore improved by 30.4% at QD 1, 24.5% at QD 4,
and 14.5% at QD 64, reaching 96,208 IOPS versus 84,051 before.

![4 KiB random write median and tail latency versus queue depth](images/write_latency_vs_qd.svg)

Median write latency also improved further. At QD 32 it dropped to 2.28 ms
versus BlueStore's 9.77 ms, and SeaStore now has the lower median at QD 1 as
well. The p99.9 curves overlap closely, staying around 207 ms at QD 64 (still
well below BlueStore's 1,317 ms). Worst-case latency shows an even larger gap:
at QD 64 BlueStore's slowest write took 5.37 s compared to 393 ms on SeaStore
(~13x lower), even with SeaStore pushing higher throughput.

Notably, higher throughput at a fixed queue depth lowers mean latency, so a flat
p99.9 means the tail didn't shrink proportionally. Cutting CPU overhead on the
common path didn't change whatever causes those write outliers, which is
something we still want to investigate.

## 4 KiB random reads

![4 KiB random read IOPS versus queue depth](images/read_iops_vs_qd.svg)

Reads were already 83.9% ahead of BlueStore at QD 32, and now reach 2.25x
BlueStore's throughput: 549,324 IOPS versus 244,513 (a 22.2% gain over the
previous SeaStore run). While BlueStore levels off at QD 4, SeaStore is still
scaling at QD 32.

![4 KiB random read p99.9 latency versus queue depth](images/read_p999_vs_qd.svg)

Read tail latency dropped at every queue depth. At QD 32, p99.9 fell from
12.8 ms to 6.85 ms, compared to 522 ms for BlueStore.

## Where the CPU went

Since these changes targeted CPU overhead, reactor utilization (measured across
all 24 reactors: 4 OSDs x 6 cores) shows the direct effect:

| Workload                  | Previously       | Today            | IOPS per busy core         |
| ------------------------- | ---------------- | ---------------- | -------------------------- |
| 4 KiB random read, QD 32  | 449,558 at 96.7% | 549,324 at 82.7% | 19,378 → **27,673** (+43%) |
| 4 KiB random read, QD 8   | 300,571 at 82.4% | 347,471 at 61.1% | 15,201 → **23,703** (+56%) |
| 4 KiB random write, QD 64 | 84,051 at 95.8%  | 96,208 at 90.2%  | 3,655 → **4,444** (+22%)   |

On random reads at QD 32, SeaStore previously topped out at 449k IOPS with the
reactors 96.7% busy. It now handles 22% more IOPS at 82.7% utilization, leaving
CPU headroom to spare and confirming that our earlier read limit was CPU-bound.

## What's next

Next we plan to benchmark RGW and erasure coding. Both this post and the
previous one only cover replicated RBD, which exercises a simpler path than
object workloads and EC, so we'll cover those in a separate post.

We also have more CPU optimizations in progress that didn't make it into this
build, including a SeaStore overwrite fast path that we pulled out before
running these tests.

## Methodology and caveats

These runs used the same hardware, configuration, and fio job as the previous
post: three nodes, 4 OSDs across 2 hosts with six cores each, one NVMe per OSD,
a single 25GbE port, and the third node as the fio client. We used 32 RBD images
of 32 GiB (1 TiB logical, ~32% drive fill) preconditioned with large sequential
writes, 512 PGs, pool size 2, with RBD cache, scrub, deep scrub, and the PG
autoscaler disabled. Each sweep point ran for 120 s after a 20 s ramp.

Both stores were given generous memory limits so memory wouldn't be a
bottleneck: an 8 GiB whole-process target (`osd_memory_target`, autotuning off)
for BlueStore, and a 1 GiB per-reactor extent pinboard for SeaStore. Because
these knobs control different things, they shouldn't be treated as equivalent
memory budgets.

We also re-ran 64 KiB random IO as a sanity check. Since 64 KiB reads are
network-bound on this setup, they came out essentially identical to before:
44,650 IOPS (2,791 MiB/s) versus 44,668 IOPS (2,792 MiB/s), within 0.04%. 64 KiB
writes increased from 1,910 MiB/s to 2,016 MiB/s, compared to BlueStore's
2,410 MiB/s, all close to the 25GbE limit.

A few caveats to keep in mind:

- **Only the new SeaStore build was re-run.** The BlueStore and earlier SeaStore
  curves come from our runs a few weeks ago, with the 64 KiB control confirming
  the cluster is behaving consistently.
- **One run per point.** Run-to-run variance on this rig is up to 5.8%, though
  all of the gains highlighted above are well outside that range.
- **Combined changes.** We measured all four changes together, including
  PGO/LTO, rather than isolating each commit.

Thanks for reading, and see you in 2027!
