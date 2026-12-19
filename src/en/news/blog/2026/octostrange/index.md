---
title: "OctoStrange: An Automated Goalkeeper for Ceph Pull Requests"
image: "images/octostrange-banner.jpg"
date: 2026-12-18
author: Kyle Bader
tags:
  - ceph
  - formal-methods
  - testing
  - rgw
  - rbd
  - osd
  - crimson
---

Open-source distributed storage projects are running into an asymmetric scaling problem. Coding agents have driven the marginal cost of writing a clean, well-formatted, unit-test-passing pull request toward zero. Meanwhile, the attention of senior maintainers who carry decades of Ceph RGW, CephFS, RBD, OSD, and Crimson invariants in their heads does not scale with token throughput.

Mark Nelson touched on this [on this blog just last week](https://ceph.io/en/news/blog/2026/flashstore-see-you-space-cowboy/): across open source, projects are trying to figure out how to harness AI tooling without burying maintainers under speculative bug reports and plausible-looking patches. Left unchecked, high code contribution velocity forces an ugly choice — either let review queues starve while good fixes rot, or rubber-stamp diffs that look fine in GitHub's diff viewer and pass independently through CI.

What follows is a **vision** and an early working prototype — *not* something wired into `github.com/ceph/ceph` with webhooks. Step one was building the tool and formal models; step two was driving it by hand to see whether it actually catches real defects in existing `main` code, open PRs, and colliding patches; step three is a community conversation about whether any piece of it belongs in Ceph's upstream workflow.

## All bugs are not shallow

*The Cathedral and the Bazaar* coined the phrase: *"given enough eyeballs, all bugs are shallow."* In distributed storage protocols, that maxim breaks down empirically.

Correctness in Ceph depends on multi-object and cross-daemon state machines: RGW coordinating head objects, tails, sharded bucket indices, object logical head (OLH) logs, and garbage collection queues; identity access management coordinating entity info and account omaps; CephFS coordinating client caches and metadata service capabilities/leases; RBD coordinating layered clone chains, snapshots, object maps, and exclusive-lock watches; and OSDs coordinating multi-interval peering, read leases, and recovery reservations. Human eyeballs are great at local control flow and null checks, but terrible at mentally enumerating three-way concurrent interleavings, mid-transaction `SIGKILL` crashes, or two individually sound PRs that corrupt data when stacked together.

To quantify that gap across Ceph rather than singling out any one subsystem, I audited **307 time-stratified closed Redmine Bug fixes (2022–2026)** across **OSD/RADOS/Messenger, CephFS, RBD, and RGW** (**276 production C++ defects** after excluding 31 build, perf, or cleanup chores — 150 ordinary C++ bugs and 126 multi-step protocol/state-machine bugs) alongside our live-confirmed P-model trackers on `main`:

![All bugs are not shallow: horizontal bar chart comparing median and maximum hidden lifetimes on Ceph main across closed 2022-2026 Redmine Bug fixes in RGW, CephFS, RBD, and OSD/RADOS/Messenger and newly discovered live-confirmed P-model trackers across Objecter, RGW and Classic OSD peering, Messenger v2, and RBD](images/bug-age-chart.svg)

This is not an RGW-specific quirk — it is a universal property of distributed storage protocols. Across all four mature subsystems, closed protocol bugs hid on `main` for a **4.2–5.2 year median** (**OSD/RADOS/Msg 5.15y**, **2.8×** ordinary C++'s **1.86y**, max **15.9y**; **RBD 4.53y**, max **9.6y**; **CephFS 4.43y**, max **19.1y**; **RGW 4.18y**, **2.1×** ordinary C++'s **2.00y**, reaching **5.47y** all-protocol / **7.25y** modeled-domain in a deeper 135-bug RGW census). Newly discovered live-confirmed P-model trackers on `main` show the exact same long tail across every mature subsystem we modeled — **Objecter (6.57y median, 15.4y max)**, **RGW & Classic OSD peering (6.69y median, 14.6y max; 16.97y w/ AWS Smithy)**, **Messenger v2 (7.50y median, 8.4y max — back to msgr2's 2019 introduction)**, and **RBD (7.95y median, 14.3y max)**.

## Fighting fire with fire: the goalkeeper vision

The instinctive reaction to an AI PR flood is to point another LLM at incoming diffs and ask for review comments. In practice, standalone LLM reviewers make maintainer fatigue *worse*: they hallucinate non-existent issues humans still have to triage, while missing the multi-step races that survive for seven years.

My argument is that we instead need an automated **goalkeeper** standing *in front* of scarce human review time — one that channels cheap agentic reasoning through **sound, deterministic verification oracles**. One that peers through 14,000,605 alternate futures to rule out timelines that result in catastrophe. That is the idea behind **[OctoStrange](https://github.com/octostrange/octostrange)**: subjecting high-risk code contributions to tens of thousands of adversarial concurrency schedules, crash points, and fault injections, and bouncing broken or colliding patches *with machine-checked counterexamples and live cluster reproducers* before a human ever opens the diff.

**Only code contributions that weather the storm consume human review attention** — arriving with a concise proof summary so maintainers can focus on architecture, readability, and long-term maintainability. It pairs nicely with what Alex Ainscow wrote about [here last month](https://ceph.io/en/news/blog/2026/claude-code-test-and-fix-loop/): `vstart_chaos` hammers a live cluster with randomized faults, while OctoStrange systematically explores protocol *schedules* in executable formal models.

### Exploiting the asymmetry of confirmation

Why does a goalkeeper work so much better than asking an AI whether a patch "looks safe"? It comes down to a thought experiment explored by David Hume, Karl Popper, and popularized by Nassim Taleb in *The Black Swan*:

> *No number of sightings of white swans can prove the theory that all swans are white. The sighting of just one black one may disprove it.*

This is **asymmetry of confirmation**: a thousand confirming observations never prove a rule universally true, yet a single counterexample disproves it on the spot.

The same asymmetry governs code contributions. We can't prove a Ceph patch is completely safe — even 20,000 clean model schedules only shrink risk. What we *can* prove is that a contribution has a defect: one model-checker counterexample backed by a live deterministic reproducer settles the question immediately. That same asymmetry drives today's security landscape, too. Proving a codebase has no exploitable flaws is practically impossible, whereas proving one vulnerability exists is crisp and binary — creating a verifiable **reinforcement-learning (RL) loop** where post-trained models get steadily better at finding defects. Offense gets that flywheel almost for free; defenders keep pace by putting the same verifiable defect-hunting loop to work *before* code merges.

To be blunt about what OctoStrange is *not*:

- **Not a silver bullet:** roughly half of production bugs across Ceph (150/276 in our 4-subsystem census) aren't protocol bugs at all, and bounded model checking finds low-depth races rather than giving unbounded proofs.
- **Not a replacement for Teuthology, unit tests, or human review:** the coding agent is never trusted as an oracle, and OctoStrange never auto-pushes commits or posts GitHub comments.
- **Not immune to false alarms on its own:** abstract models *do* cry wolf whenever they omit a real C++ lock or atomic RADOS op — which is why live verification against real C++ is baked into the loop.

## How a goalkeeper pipeline could work

In the full vision, OctoStrange chains five mechanical stages that stay completely out of the way on routine changes while bearing down hard on high-risk protocol code (full technical walkthrough in [`docs/methodology.md`](https://github.com/octostrange/octostrange/blob/main/docs/methodology.md)):

![OctoStrange Goalkeeper Pipeline: routine PRs take a zero-cost fast path while high-risk PRs pass through open-PR clustering, witness-gated Agentic CEGAR over 16 P models, a domain-partitioned FIFO merge queue, scarce human review, and post-merge model sync across 921 anchors](images/goalkeeper-pipeline.svg)

1. **Fast-path 92–93% of routine changes, cluster collisions, and sweep siblings.** A goalkeeper that slows down docs or routine cleanup gets switched off on day one. [`classifier.yaml`](https://github.com/octostrange/octostrange/blob/main/classifier.yaml) maps **20 risk domains** and fast-pathed **92–93% of live `main` commits** at zero LLM or model-checker cost (`0/27` false routes). For the ~7–8% touching protocol code, triage clusters overlapping open code contributions to test together (one 30-PR snapshot had 14 PRs editing `rgw_rados.cc`, yielding **7 compositional collisions**) and sweeps 11 static rules (`strange/siblings.py`) for unpatched sibling callers and C++ lifetime bugs.
2. **Executable P models ("code as it is") + unscripted chaos.** Models are written in **[P](https://p-org.github.io/P/)**, encoding Ceph's real implementation behind `tCfg` toggles with paired `violated`/`holds` witnesses, AWS Smithy S3/IAM/STS specs, a header-generated `PeeringState` statechart (**41 states, 231 reactions**), and unscripted `choose(...)` chaos drivers across **all 16 models** (**1,268,000+ schedules** across four `PChecker` schedulers). Pluggable agent harnesses (Antigravity, Claude Code, Codex, Bob Shell, custom, or manual) sit behind hard compile, prefix-collision, and `expect.txt` gates.
3. **Witness-gated CEGAR and deterministic `SyncPoint`s (solving the `sleep()` trap).** Counterexamples are tested against live Ceph via **CEGAR** — never weakening safety specs (`PSpec/`), only tightening protocol transitions (`PSrc/`) when C++ proves a trace impossible. Because `sleep()` delays can miss microsecond race windows and falsely "clear" a real bug, OctoStrange uses two tiny RocksDB-inspired latch headers ([RGW/Classic OSD](https://github.com/octostrange/octostrange/blob/main/injectors/octostrange_sync_point.h) and [Seastar/Crimson](https://github.com/octostrange/octostrange/blob/main/injectors/octostrange_seastar_sync_point.h)) that flush a `witness.jsonl` log graded mechanically before CEGAR may refine the model:

![Deterministic SyncPoint latches and mechanical CEGAR soundness gate: Request B parks cooperatively until Request A signals the dependency edge, flushing witness.jsonl into a three-way soundness gate that approves MODEL_REFINE only on ENFORCED or LOCK_BLOCKED witnesses and blocks refinement when latches go UNREACHED](images/syncpoint-gate.svg)

4. **Risk-gated FIFO merge queue and post-merge model sync.** A domain-partitioned FIFO queue (`./octostrange queue`) serializes only overlapping high-risk PRs so clean reviews don't go stale behind another merge, while `./octostrange sync` tracks watermarks across **921 `// @ceph-anchor`** code bindings with an anti-weakening gate that stops model rot.

## Driving it by hand: what the prototype actually found

Before talking about CI automation, step two was driving OctoStrange **by hand** against upstream `ceph/ceph` `main`, open PRs, and mined open Redmine crash reports to see whether it catches real bugs — and stays honest when real C++ proves a model wrong.

Across Ceph's core subsystems, manual runs surfaced **107 newly filed, live-confirmed `tracker.ceph.com` issues** under `octostrange` (plus 2 updated trackers, deterministic reproducers cross-linked onto stalled multi-year crashes including live `ceph-csi` crash `#81663`, 3.7-year stalled `#59224`, and 4.5-year stalled `#56417`, earlier RGW/OSD trackers, and **15/15 live pre-merge reproducers** across 6 open Objecter/Messenger v2 PRs). Every tracker and reproducer is cataloged in [`docs/found-issues.md`](https://github.com/octostrange/octostrange/blob/main/docs/found-issues.md); here is the breadth at a glance:

| Subsystem | Models | Live-Confirmed & Audited Scope | Highlights |
|---|---:|---|---|
| **RGW & IAM** | 4 | 29 mainline + 21 PR-review findings *(+8 unfiled P-chaos finds)* | 7 active-PR collisions; 11 missed sibling callsites; 16.97-year-old S3 spec gaps; 4 suspended-bucket multisite OLH bugs (2 matching `#82572`/`#82573`) |
| **Classic OSD** | 3 | **15 newly filed live trackers** (`#84704`, `#84826`–`#84829`, `#84880`–`#84889`) + 8 prior | 11.5y peering race (`#80927`); 5 PG read-lease bugs; silent `#44248` regression (`#84880`) + 7 pool-migration bugs; Fast EC `MTrim` `SIGABRT` (`#84888`) & `pg_committed_to` regression (`#84889`) |
| **Crimson OSD & SeaStore** | 2 | **18 live trackers** (`#84638`–`#84648`, `#76233`, `#75367`, `#84825`, `#84890`–`#84893`) *(+9 power-loss P-witnesses)* | **4/16 OSD candidates CEGAR-falsified** before filing; default-config CBJ silent data loss (`#84825`), default `OP_CLONERANGE` silent zero corruption (`#84890`), `LogNode` Release `SIGABRT` (`#84891`), `PROMOTE`/`DEMOTE` tiering data loss & double-free (`#84892`–`#84893`) |
| **Messenger v2 & Objecter** | 2 | **45 live trackers** (`#84652`–`#84669`, `#84672`–`#84698`) + **15/15 open-PR repros** | `num_in_flight` `UINT_MAX` underflow (`#84652`); **2 Crimson msgr2 chaos finds**; `SIGSEGV`, TSan race, ASan UAF & MDS deadlock across 6 open PRs |
| **RBD** | 2 | **31 live trackers** (`#84711`–`#84738`, `#84894`–`#84896`) | Cross-matched stalled real crashes `#81663`, `#59224`, `#56417`; ASan `Journal` UAF (`#84895`), zero-close reopen (`#84894`), `DisableFeatures` deadlocks (`#84896`), mock-test blind spot (`#84711`) |
| **CephFS** | 2 | 11 PR `#70356` review findings + 14 modeled MDS crashes *(+6 new MDS P-witnesses)* | `ObjectCacher`/cap flush durability; multi-rank `Migrator`/`MDCache`/`Locker`/`up:rejoin` crash cluster incl. `IMPORT_LOGGINGSTART` abort & null `CInode*` `SIGSEGV` |

Four concrete traces show why this complements human review:

- **Colliding approved PRs:** Two *already-approved* IAM PRs (`#72511` × `#72501` × `#75001`) left a remove-before-insert window during user renames where a concurrent `DeleteGroup` permanently bricked `DeleteUser` with `409 DeleteConflict`. In RGW multipart uploads (`#74065` × `#75026`/`#72103`), a post-head index error cleared the completion tag so retries could overwrite a live head and garbage-collect committed parts. Neither defect was visible in either diff alone.
- **Predicting crashes from statechart generation:** On Classic OSD peering ([#70670](https://tracker.ceph.com/issues/70670)), the generated `pg_statechart` model predicted that registering a dead handler as written would route an unhandled event straight to `ceph_abort` — confirmed in 0.85 s on a live cluster. Regenerating `pg_statechart` against current `main` (`41` states, `231` reactions) for Ceph's new pool-migration states immediately caught a silent regression of `#44248` ([#84880](https://tracker.ceph.com/issues/84880)) plus 7 live-confirmed pool-migration crashes and reservation leaks ([#84881](https://tracker.ceph.com/issues/84881)–[#84887](https://tracker.ceph.com/issues/84887)).
- **Falsifying our own model on Crimson:** Out of 16 Crimson OSD candidates, 12 reproduced live (plus 1 bonus whiteout bug, `#84648`), while **4 were stopped by real C++ invariants** (such as `Transaction::write` lacking an rvalue overload, turning `std::move` into a safe refcount copy). Zero trackers were filed for those four; the guards went back into the model.
- **Unscripted chaos, crash mining, and mock blind spots across Ceph:** Across **1,268,000+ unscripted chaos schedules** spanning all 16 models, `PChecker` found brand-new bugs nobody had scripted — including default-config Crimson SeaStore CBJ silently dropping all replayed records on cold mount ([#84825](https://tracker.ceph.com/issues/84825), confirmed on file-backed `NVMeBlockDevice` with `io_uring` `O_DSYNC`), **4 Classic OSD PG read-lease linearizability bugs** ([#84826](https://tracker.ceph.com/issues/84826)–[#84829](https://tracker.ceph.com/issues/84829)), concurrent RBD write + discard hiding committed writes ([#84722](https://tracker.ceph.com/issues/84722)), and Crimson msgr2 leaving `out_seq > 0` after partial reset ([#84695](https://tracker.ceph.com/issues/84695)). Mining open Redmine crash reports showed our models independently live-reproduced multi-year stalled crashes (`#81663`, `#59224`, `#56417`) — and extending models around those crash clusters uncovered default-config SeaStore `OP_CLONERANGE` silent zero-fill corruption ([#84890](https://tracker.ceph.com/issues/84890)), a Fast EC `ReplicaActive::react(MTrim)` dead-clamp `SIGABRT` ([#84888](https://tracker.ceph.com/issues/84888)), a deeper RBD `~PreReleaseRequest()` reopen race ([#84894](https://tracker.ceph.com/issues/84894)), and an ASan `Journal` use-after-free ([#84895](https://tracker.ceph.com/issues/84895)). Live runs even caught an RBD snapshot-ordering bug ([#84711](https://tracker.ceph.com/issues/84711)) rejected with `-EINVAL` by real `librados.so.2` but silently hidden in Ceph's mock `TestIoCtxImpl`.

## Measuring it honestly: replay and zero-leakage blinded evaluation

Once you know the bug in an old commit, modeling it only proves expressiveness. I evaluated OctoStrange both retrospectively and prospectively across **48 isolated, zero-leakage blinded sandboxes** (`.git/` deleted, Redmine IDs stripped, exposing *only* `pr_diff.patch`, source at `M`, and the baseline model; `0/48` leaks, 100% `PChecker`-verified):

- **65-case historical replay (`replay_cases.yaml`):** 50 bug-introducing merges across 10 models + 15 clean-fix controls; **65/65** route cleanly with zero false alarms.
- **RGW blinded study (26 sandboxes):** Caught **11/24 (45.8%)** target trackers (**55.0%** of introducing PRs) with **0/6 false positives** on merged fixes (3 clean; 3 exposing real unpatched `main` C++ bugs).
- **Cross-subsystem "genetic memory" blinded study (22 sandboxes across all 7 non-RGW subsystems):** Caught **14/16 (87.5%)** multi-year historical bugs blindly (**6/6** on RBD) with **0/22 false positives** (4/6 fix controls clean; 2/6 flagging real incomplete fixes still live on `main`). Blindly modeling 7-year-old commits also uncovered **2 brand-new unpatched bugs still live on `main`**, both live-confirmed and filed: Classic OSD PG read-lease clock-delta staleness across primary restart ([#84704](https://tracker.ceph.com/issues/84704)) and RBD `CopyupRequest::remove_from_list()` evicting an active replacement copy-up ([#84726](https://tracker.ceph.com/issues/84726)).

Those numbers tell an honest story: **45.8%** on broad RGW diffs where glue code and unmodeled APIs still slip past, rising to **87.5%** where deep state-machine models exist — with **0% false positives** across 48 blinded runs.

I also dogfooded the same CEGAR loop to *design* rather than audit: [`rados_percolator`](https://github.com/octostrange/octostrange/tree/main/rados_percolator) adapts TiKV's Percolator + Async Commit + 1PC invariants onto a `cls_percolator` prototype ([PR #75316](https://github.com/ceph/ceph/pull/75316), [#75344](https://github.com/ceph/ceph/pull/75344), [#75465](https://github.com/ceph/ceph/pull/75465)–[#75469](https://github.com/ceph/ceph/pull/75469)). Live 3-OSD failover tests (`M1`–`M5`) broke our initial prototype 5/5 times; feeding them back through CEGAR fixed the protocol, held with **0 bugs across 100,000 chaos schedules**, and flipped **17/17** multi-RADOS RGW SyncPoint reproducers from `REPRODUCED` to `FIXED`.

## Try it locally — and a conversation for the community

Today **[github.com/octostrange/octostrange](https://github.com/octostrange/octostrange)** ships **16 formal P models** (**87,812 P LOC**, **1,302 verified scenarios**, **921 `@ceph-anchor`s**, **65 replay cases**, and **1,268,000+ unscripted chaos schedules**) — full catalog in [`docs/models.md`](https://github.com/octostrange/octostrange/blob/main/docs/models.md) and CLI guide in [`docs/quickstart.md`](https://github.com/octostrange/octostrange/blob/main/docs/quickstart.md). Running models locally needs only **.NET 8** and **P** (no Ceph build):

```bash
git clone https://github.com/octostrange/octostrange.git && cd octostrange
dotnet tool install --global P
./run.sh rgw_olh 20000 16
./run.sh rbd_layering_snap 5000 4
./octostrange trace rgw_olh --test-case tcOlhTransVsVerPutMain --no-replies
./octostrange check-names
```

*Status note: `docs/found-issues.md` explicitly separates live-confirmed trackers (**107 filed** under `octostrange`, `#76233`/`#75367` updates, 4 cross-linked real-world crashes, and earlier RGW/OSD trackers) from P-witnessed candidates still awaiting live cluster/`dm-flakey` confirmation (9 SeaStore power-loss candidates, 8 unfiled RGW chaos finds, 6 multi-rank CephFS MDS candidates, 3 Fast EC `PrimaryLogPG`/`ECBackend` candidates, and 2 CephFS PR `#70356` chaos finds).*

---

OctoStrange builds on the P language team, decades of CEGAR and controlled-concurrency research, RocksDB's `SyncPoint` pattern, PingCAP's TLA+ specs, AWS's Smithy models, and most of all the Ceph community.

I want to be explicit about where this sits: **this is a prototype and a vision, not a finished upstream CI mandate.** Step one was building the tool; step two was proving by hand that it surfaces real multi-year races and colliding PRs without flooding maintainers with noise. Whether the Ceph community wants to implement any part of this in upstream CI — as an opt-in developer tool, an advisory pre-review signal on high-risk domains, or something tighter down the road — is a conversation we should have together. I'm sharing these ideas and early results as one voice in a vibrant community that has kept distributed data safe for two decades.

If you work on Ceph, distributed storage, or formal methods — or if you're healthy-skeptical and want to show where an abstraction misses a subtle C++ guard — take a look at **[github.com/octostrange/octostrange](https://github.com/octostrange/octostrange)**. Pick a model in your subsystem, inspect a trace, and show me where it gets Ceph wrong. Reach out on GitHub, `kbader@ibm.com`, or `@kbader` on Ceph Slack.
