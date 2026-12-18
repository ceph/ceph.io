---
title: "OctoStrange: An Automated Goalkeeper for Ceph Pull Requests"
image: "images/octostrange-banner.jpg"
date: 2026-12-17
author: Kyle Bader
tags:
  - ceph
  - formal-methods
  - testing
  - rgw
  - osd
  - crimson
---

Open-source distributed storage projects are running into an asymmetric scaling problem. Coding agents have driven the marginal cost of writing a clean, well-formatted, unit-test-passing pull request toward zero. Meanwhile, the attention of senior maintainers who carry decades of Ceph RGW, CephFS, OSD, and Crimson invariants in their heads does not scale with token throughput.

Mark Nelson touched on this [on this blog just last week](https://ceph.io/en/news/blog/2026/flashstore-see-you-space-cowboy/): across open source, projects are trying to figure out how to harness AI tooling without burying maintainers under speculative bug reports and plausible-looking patches. Left unchecked, high PR velocity forces an ugly choice — either let review queues starve while good fixes rot, or rubber-stamp diffs that look fine in GitHub's diff viewer and pass sequential CI.

## All bugs are not shallow

For twenty-five years, open source leaned on Linus's Law: *"given enough eyeballs, all bugs are shallow."* In distributed storage protocols, that maxim breaks down empirically.

Correctness in Ceph depends on fragile multi-object and cross-daemon state machines: RGW overwrites and multipart uploads coordinating head objects, tails, sharded bucket indices, OLH logs, reference counts, and GC queues; IAM coordinating entity info, name objects, and account omaps; CephFS coordinating `ObjectCacher`, MDS caps, and OSD xattrs; and OSDs coordinating multi-interval peering and recovery reservations. Human eyeballs are great at spotting local control-flow bugs and null checks, but we are terrible at mentally enumerating three-way concurrent interleavings, mid-transaction `SIGKILL` crashes, or two open PRs that both look sound in isolation and corrupt data when stacked together.

To quantify how wide that gap actually is, I audited a census of 135 closed Ceph Redmine RGW bugs (108 production C++ defects after excluding 27 non-production items). They split right down the middle: 54 non-protocol C++ bugs (parsing, codecs, CLI, logging) and 54 multi-step protocol/state-machine bugs. Yet their hidden lifetimes on `main` looked nothing alike:

![All bugs are not shallow: horizontal bar chart comparing median and maximum hidden lifetimes on Ceph main across non-protocol C++ bugs, all RGW protocol census bugs, mature P-model trackers, and modeled-domain census bugs](images/bug-age-chart.svg)

Even before coding agents multiplied PR volume, protocol races inside our modeled RGW domains hid on `main` **2.6× longer** than ordinary C++ bugs (**median 7.25 years** vs. **2.76 years**; **5.47 years** across all 54 protocol bugs, max **15.07 years**). Newly discovered defects in mature subsystems showed the same long tail — a **median of 6.69 years** and up to **14.59 years** (and **16.97 years** when paired with AWS's published Smithy S3 spec).

## Fighting fire with fire: the goalkeeper vision

The instinctive reaction to an AI PR flood is to point another LLM at incoming diffs and ask it to leave code-review comments. In practice, standalone LLM reviewers make maintainer fatigue *worse*: they hallucinate non-existent issues that humans still have to triage, while missing the exact multi-step races that survive for seven years.

What we need instead is an automated **goalkeeper** standing *in front* of scarce human review time — one that channels cheap agentic reasoning through **sound, deterministic verification oracles**.

That is the idea behind **[OctoStrange](https://github.com/octostrange/octostrange)** (a nod to Ceph's octopus mascot and Doctor Strange peering through 14,000,605 alternate futures to find the one timeline that avoids catastrophe). Rather than asking a maintainer to mentally simulate concurrent futures on every incoming diff, the goalkeeper subjects high-risk PRs to tens of thousands of adversarial concurrency schedules, crash points, and fault injections — bouncing broken, incomplete, or compositionally colliding patches *with machine-checked counterexamples and live cluster reproducers* before a human ever opens the diff.

**Only PRs that weather the storm consume human review time** — and when a PR does reach a maintainer, it arrives with a concise proof summary rather than unverified prose, letting humans focus on architecture, readability, and long-term maintainability.

It pairs nicely with what Alex Ainscow wrote about [here last month](https://ceph.io/en/news/blog/2026/claude-code-test-and-fix-loop/): `vstart_chaos` hammers a live cluster with randomized faults, while OctoStrange explores protocol *schedules* systematically in executable formal models and gates PRs across the merge lifecycle.

### Exploiting the asymmetry of confirmation

Why does a goalkeeper work so much better than asking an AI whether a patch "looks safe"? It comes down to what Nassim Taleb calls the **asymmetry of confirmation**: a thousand confirming observations never prove a rule universally true, yet a single counterexample disproves it on the spot.

The same asymmetry governs pull requests. We can't prove a Ceph PR is completely safe — even 20,000 clean schedules in a P model only shrink the risk, never eliminate it. What we *can* prove is that a PR has a defect. One `PChecker` counterexample backed by an `ENFORCED` live `SyncPoint` witness settles the question immediately. OctoStrange exploits that asymmetry on purpose to guard human time: instead of trusting an agent to stamp a patch "LGTM," it puts cheap compute to work hunting for undeniable counterexamples so broken patches bounce back before a maintainer ever opens the diff.

That same principle explains much of the challenge in today's security landscape. Proving a sprawling codebase has no exploitable flaws is practically impossible, whereas proving a single vulnerability exists is crisp and binary — either the crash, corruption, or bypass fires, or it doesn't. Crucially, a crisp, automatically verifiable failure signal also creates a **reinforcement-learning (RL) loop** that can be exploited in post-training: models can be rewarded directly whenever they uncover and reproduce real defects, making them steadily better and better at finding security issues over time. Offense gets that flywheel almost for free; the only way defenders keep pace is by putting the same verifiable defect-hunting loop to work *before* code merges.

Before going any further, let me be blunt about what OctoStrange is *not*:

- It is **not** a silver bullet, and it does **not** prove Ceph bug-free. Half of production RGW bugs in our census aren't protocol bugs at all, and bounded concurrency exploration finds low-depth races rather than giving unbounded mathematical proofs.
- It is **not** a replacement for Teuthology, unit tests, or human review. The coding agent is *never* trusted as an oracle, and OctoStrange never auto-pushes commits or posts GitHub comments — every output stays local for human sign-off.
- Abstract models **do** emit false alarms whenever they leave out a real C++ lock or an atomic RADOS operation boundary. A huge share of OctoStrange's design exists specifically to catch our own model's mistakes against real Ceph C++ so maintainers never waste time triaging spurious alerts.

## How the goalkeeper pipeline works

OctoStrange chains five mechanical stages designed to stay completely out of the way on routine changes while bearing down hard on high-risk protocol code:

![OctoStrange Goalkeeper Pipeline: routine PRs take a zero-cost fast path while high-risk PRs pass through open-PR clustering, witness-gated Agentic CEGAR over 12 P models, a domain-partitioned FIFO merge queue, scarce human review, and post-merge model sync across 263 anchors](images/goalkeeper-pipeline.svg)

### 1. Fast-path 92–93% of routine PRs, cluster collisions, and sweep siblings

A goalkeeper that slows down docs, QA, or routine cleanup PRs gets switched off on day one. [`classifier.yaml`](https://github.com/octostrange/octostrange/blob/main/classifier.yaml) maps file paths (including pre-Zipper legacy RGW paths) and C++ symbols across **16 risk domains**. Tested across live `ceph/ceph` `main` merges, `classifier.py` + `sync.py` fast-pathed **92–93% of routine commits** at zero LLM or model-checker cost (`0/27` false routes on non-production commits).

For the ~7–8% of PRs touching high- or critical-risk protocol domains, triage does two things human reviewers rarely have time to do systematically:

- **Open-PR collision clustering:** It queries open `ceph/ceph` PRs touching the same risk domains and functions to build a *test-together cluster*. In one 30-PR snapshot of active Ceph work, 14 PRs were modifying `rgw_rados.cc` at the same time (8 touching `_do_write_meta()`, 6 touching `delete_obj()`, 5 touching `RadosMultipartUpload::complete()`), yielding **7 distinct compositional collisions** across PRs that looked fine on their own.
- **Static sibling-site and lifetime sweeps (`strange/siblings.py`):** 11 structural rules catch repeated invariants across sibling callers (multiplying single-callsite fixes **3–4×** — across PRs `#74094`, `#74758`, and `#72117`, sibling sweeps surfaced 11 additional unpatched callsites) and catch C++ memory-safety hazards that protocol models cannot see, such as returning `std::optional<RadosObject>` by value (shallow-copying `rados_ctx` with `rados_ctx_owned = false` into a heap use-after-free in PR `#75026`).

### 2. Executable P models ("code as it is") behind mechanical gates

OctoStrange's verification oracle is built in **[P](https://p-org.github.io/P/)** (Desai et al., PLDI 2013), where distributed protocols are written as concurrent state machines passing asynchronous events and checked by `PChecker`'s PCT-3 / PCT-5 / POS schedulers across 20,000+ schedules in seconds.

Three modeling habits keep the suite honest:

- **Model the code as it exists, not the whiteboard design.** Mainline behavior and proposed fixes live behind boolean toggles (`tCfg`). Every bug comes as a **paired witness** in `expect.txt`: a negative (`violated`) test proving the model can actually *see* the failure, and a positive (`holds`) test verifying the fix (and stacked fixes under faults).
- **Three specification layers (`PSpec/*.p`):** Storage safety (`HeadIntact`, `AckedWritesDurable`, `SnapshotIsolation`, `CrimsonOsdSafety`, `SeastoreRbmSafety`), liveness (`PgGoesActive`, `PgGoesClean`, `ReservationsReleased`), and external API contracts (`S3Answers`, `IamAnswers`) derived directly from AWS's published Smithy models ([`aws/api-models-aws`](https://github.com/aws/api-models-aws)) and the S3 User Guide.
- **Machine-generated statechart fidelity:** For Classic OSD peering, [`pg_statechart/chartgen.py`](https://github.com/octostrange/octostrange/blob/main/pg_statechart/chartgen.py) parses `src/osd/PeeringState.h` and `src/osd/PGPeeringEvent.h` directly to generate all **35 states and 184 reactions** of `boost::statechart`. Unhandled events route straight to `Crashed` (`ceph_abort`) identically to production OSDs.

In agent mode (`./octostrange agent`, supporting `agy`, `claude`, `codex`, `bobshell`, custom `--agent-cmd`, or `--backend manual`), the coding agent is never trusted directly: every model edit must pass a **Prefix-Collision Gate** (`check-names`, since P's `-tc` matches by prefix), a **100% `expect.txt` Bijection Gate**, and a **Compile Gate** before `PChecker` ever runs.

### 3. Witness-gated CEGAR and deterministic `SyncPoint`s (solving the `sleep()` trap)

When `PChecker` hands you a counterexample, there are two possibilities: Ceph has a real bug, or the P model omitted a C++ lock or compound `ObjectWriteOperation` boundary. OctoStrange adapts **Counterexample-Guided Abstraction Refinement (CEGAR)** (Clarke et al., CAV 2000) to test every counterexample against a live Ceph `vstart` cluster — with one non-negotiable rule in [`AGENT_PLAYBOOK.md`](https://github.com/octostrange/octostrange/blob/main/AGENT_PLAYBOOK.md): **never weaken a safety spec (`PSpec/*.p`)** to hide a violation; only tighten protocol transitions (`PSrc/*.p`) when real C++ proves the trace impossible.

Early on I hit a subtle soundness trap: **wall-clock `sleep()` delays cannot justify refining a formal model.** If you drop a `sleep(2)` into `radosgw`, run two requests concurrently, and the invariant holds, did real Ceph prevent the race — or did your sleep just miss the microsecond window? Refining a P model after a missed timing window silently erases real bugs forever.

Inspired by RocksDB's `SyncPoint`, OctoStrange solves this with two small, zero-dependency headers installed into a persistent Ceph git worktree (zero `rgw.yaml.in` / `osd.yaml.in` edits, keeping incremental `ninja radosgw` or `ninja crimson-osd` rebuilds around 10–20 seconds):

- [`injectors/octostrange_sync_point.h`](https://github.com/octostrange/octostrange/blob/main/injectors/octostrange_sync_point.h) — Boost.Asio (`optional_yield`-safe) and `std::thread` latches for **RGW** and **Classic OSD**.
- [`injectors/octostrange_seastar_sync_point.h`](https://github.com/octostrange/octostrange/blob/main/injectors/octostrange_seastar_sync_point.h) — cooperative `seastar::future<>` latches for **Crimson OSD** and **SeaStore** that yield without ever stalling a Seastar reactor thread.

A declarative `.plan` file maps a PChecker trace onto exact ordering edges, barriers, injected errnos, or mid-transaction crashes (`_exit(137)`), with `#N` hit ordinals and `@key` selectors to disambiguate concurrent requests:

```text
timeout_ms 8000

# Park hit #1 of write_meta_before_head until set_olh finishes:
dep rgw_olh_after_set -> rgw_write_meta_before_head#1

# Inject -ETIMEDOUT (-110) on the first bucket index completion:
fail rgw_index_complete#1 -110
```

At runtime, every hook hit flushes a JSONL record (including exact per-edge hold time `waited_ms`) to `witness.jsonl`, which `./octostrange witness` grades mechanically before CEGAR is allowed to touch the P model:

![Deterministic SyncPoint latches and mechanical CEGAR soundness gate: Request B parks cooperatively until Request A signals the dependency edge, flushing witness.jsonl into a three-way soundness gate that approves MODEL_REFINE only on ENFORCED or LOCK_BLOCKED witnesses and blocks refinement when latches go UNREACHED](images/syncpoint-gate.svg)

If planned hooks or faults never execute (`UNREACHED` / `NO_WITNESS`), the soundness gate mechanically **blocks** `MODEL_REFINE` and routes back to injector tuning so a missed schedule can never silently weaken a model.

### 4. Risk-gated FIFO merge queue with head-of-line oracle validation

Even a clean pre-merge review goes stale if an overlapping PR merges first. [`strange/queue.py`](https://github.com/octostrange/octostrange/blob/main/strange/queue.py) adds a domain-partitioned FIFO merge queue (`./octostrange queue`): low- and medium-risk PRs bypass serialization; high- and critical-risk PRs in disjoint domains verify in parallel, while PRs sharing a risk domain or P model serialize FIFO. `queue check` returns `READY_TO_MERGE` only when a six-condition **head-of-line freshness invariant** holds (no conflicting predecessors ahead, `baseline.yaml` synced to `current_main_sha`, PR verified `CLEAN` at queue head against that exact base and PR tip). Merging the head automatically invalidates overlapping queued PRs so the next one re-verifies against fresh `main`.

### 5. Post-merge model co-evolution (stopping model rot)

Formal models rot quickly if they drift behind `main`. `./octostrange sync` tracks per-model `synced_commit` watermarks in [`baseline.yaml`](https://github.com/octostrange/octostrange/blob/main/baseline.yaml) and scans first-parent merges against `classifier.yaml` and **263 `// @ceph-anchor <path>:<symbol>`** annotations embedded in `PSrc/*.p`. Irrelevant merges fast-forward at zero cost. Relevant merges must pass an **Anti-Weakening Regression Gate** that mechanically refuses to silently flip an existing `holds` invariant to `violated` or delete assertions from `expect.txt`.

## Four real futures the goalkeeper caught — and where real C++ proved it wrong

The best way to judge a verification tool is to look at concrete traces — including the ones where the tool got checked by reality.

### 1. Compositional collisions across individually "clean" PRs

Three real Ceph PR clusters show why reviewing diffs in isolation fails:

- **Multipart tag clearing ([PR #74065](https://github.com/ceph/ceph/pull/74065) × [#72103](https://github.com/ceph/ceph/pull/72103)/[#75026](https://github.com/ceph/ceph/pull/75026)):** To stop data loss when bucket-index completion fails *after* writing the head object, `#74065` sets `head_written = true` and returns `-ERR_INTERNAL_ERROR` instead of deleting tails. Independently, `#75026`/`#72103` stamps `RGW_ATTR_MP_COMPLETION_TAG` before `write_meta()` and clears it on any error other than `-ETIMEDOUT`. Composed together, a post-head index error returns `-ERR_INTERNAL_ERROR` (`!= -ETIMEDOUT`), clearing the completion tag while the head is live so a retry overwrites the head and GCs committed parts.
- **Three-way IAM entity bricking ([PR #72511](https://github.com/ceph/ceph/pull/72511) × [#72501](https://github.com/ceph/ceph/pull/72501) × [#75001](https://github.com/ceph/ceph/pull/75001)):** Two *already-approved* PRs collided. `#72511` updated `UpdateUser` renames to remove `old_name` from `users.<G>` *before* inserting `new_name`; `#72501` updated `DeleteUser` to return `409 DeleteConflict` if `user.group_ids` is non-empty. In the window between remove and insert, a concurrent `DeleteGroup(G)` sees an empty group and deletes `G`, leaving deleted `G.id` permanently stranded in `user.group_ids` — bricking `DeleteUser` with `409` forever while `RemoveUserFromGroup` returns `404` and `ListGroupsForUser` prints `[]`. PChecker found it in 1–30 schedules.
- **Back-to-back merge stale-tag clobbering ([PR #70051](https://github.com/ceph/ceph/pull/70051) × [#72101](https://github.com/ceph/ceph/pull/72101)):** Merging `#70051` (pre-copying `RGW_ATTR_TAGS`) alongside `#72101` (self-copy retry loop) caused retries to replay stale tags over concurrent `PutObjectTagging` (addressed in follow-up [PR #75156](https://github.com/ceph/ceph/pull/75156)) — the exact regression that motivated head-of-line FIFO queue validation.

### 2. Decade-old peering bugs — and catching a broken fix before it crashes OSDs

In Classic OSD peering ([tracker #80927](https://tracker.ceph.com/issues/80927), [PR #72113](https://github.com/ceph/ceph/pull/72113), 11.5 years latent), `GetInfo::react(MNotifyRec)` erases the sender from `peer_info_requested` *before* `proc_replica_notify()` checks `up_from` and discards a stale notify from a flapped OSD (a guard added for [#12990](https://tracker.ceph.com/issues/12990)). When a lagging primary applies a batch of maps, `affected_by_map` updates `last_peering_reset` just enough for the queued notify to slip past `old_peering_msg`, get discarded, *and still count as the peer's reply* — letting `choose_acting` activate without an acknowledged write. We confirmed it directly against real `PeeringState` in `unittest_peeringstate` (`StaleNotifyCompletesGetInfo`).

Even more satisfying was watching `pg_statechart` **catch a broken fix**: on [#70670](https://tracker.ceph.com/issues/70670), the generated statechart not only explained why `Wait{Local,Remote}RecoveryReserved::react(AdvMap)` were unregistered dead code (leaving a PG stuck in `active+recovery_wait` across 8 OSDMap epochs / 21.2 s on `main`), it predicted that registering `custom_reaction<AdvMap>` as written would route an unhandled `LocalRecoveryReserved` event in `NotRecovering` straight to `Crashed`. On a live cluster, that naive one-line fix transitioned in 0.85 s and immediately crashed `osd.0` with `SIGABRT`.

### 3. Crimson OSD pipeline: 13 live-confirmed trackers, and 4 honest CEGAR falsifications

Modeling Crimson OSD's Seastar pipeline (`crimson_osd_pipeline`) against upstream `main` (`270313dc217`) initially produced **16 candidate defects**. Rather than dumping 16 speculative trackers into Redmine, every candidate ran through a live 3-OSD Crimson SeaStore (RBM) cluster:

- **12 of the 16 reproduced live** — 4 with zero modifications to `crimson-osd` (including an infinite multi-chunk OMAP recovery livelock firing 64,675 pushes in 5 seconds, [#84638](https://tracker.ceph.com/issues/84638), and silently dropping the empty-string OMAP key `""` during recovery, [#84639](https://tracker.ceph.com/issues/84639)) and 8 using cooperative Seastar SyncPoint latches. Live validation also surfaced 1 bonus zero-mod bug where `PGBackend::stat` ignores the whiteout flag on deleted snapshotted heads ([#84648](https://tracker.ceph.com/issues/84648)), yielding **13 live-confirmed trackers** ([#84638](https://tracker.ceph.com/issues/84638)–[#84648](https://tracker.ceph.com/issues/84648), plus updates to [#76233](https://tracker.ceph.com/issues/76233) and [#75367](https://tracker.ceph.com/issues/75367)).
- One particularly nasty live find ([tracker #84641](https://tracker.ceph.com/issues/84641)): `PG::handle_rep_op` took no OBC lock and called `clear_repop_obc` *before* `with_store_do_transaction` committed. A concurrent `BALANCE_READ` landing in that gap permanently poisoned `obc_registry` with stale `v1` metadata, causing stale `stat` sizes and permanent `-84 (-EILSEQ)` CRC read errors.

Just as important: **4 of the 16 candidates did not hold up in real C++**, and zero trackers were filed for them. For example, `PGBackend::append` passes `std::move(osd_op.indata)` into a transaction, which looked like a requeue corruption hazard in the abstract model — until live execution and checking `src/os/Transaction.h` proved `Transaction::write` only accepts `const ceph::buffer::list&` (no `&&` overload), so `std::move` silently refcount-copies. Three other candidates were similarly protected by real C++ invariants (`loading_started=true` set synchronously on clone insertion, `local_missing` blocking readers across recovery chunks, and `obc_registry.invalidate_on_interval_change()` on acting transitions). Each guard went back into `PSrc/` so the model won't cry wolf again.

### 4. Generalizing across subsystems (`cephfs_rados_fsync`)

With zero changes to the orchestrator, building a compact 1,225-LOC P model for CephFS [PR #70356](https://github.com/ceph/ceph/pull/70356) (*"RADOS fsync"*, fsync without MDS participation) surfaced **9 pre-merge defects** — including `change_attr` off-by-one rollback on crash, `ObjectCacher::Object::merge_left()` and `split()` dropping `change_attr`, `AUTH_EXCL` dirty-cap races losing `chmod`/`chown`, and `handle_conf_change()` calling `mds_sessions.at(0)` and crashing when rank 0 is absent.

## Measuring it honestly: replay and zero-leakage blinded evaluation

Retrospective benchmarks are easy to fool yourself with: once you know the bug in an old commit, writing a model that catches it only tests expressiveness. So I evaluated OctoStrange both ways:

- **Historical replay (`replay_cases.yaml`).** `./octostrange replay` replays **53 real upstream merges (`M^1 -> M`, 2013–2026)** — 41 bug-introducing merges across RGW and OSD peering plus 12 clean-fix controls. All 53 real diffs route cleanly to their domains and models with zero false alarms when fixes are promoted.
- **Zero-leakage blinded predictive evaluation (26 isolated sandboxes).** To test prospective bug-finding on unseen diffs, 20 bug-introducing PRs (24 ground-truth Redmine trackers, 17 fixed in 2026 post-cutoff) and 6 merged 2026 clean-fix negative controls were run in isolated non-git sandboxes exposing *only* a stripped `pr_diff.patch`, the source tree at `M` (`.git/` deleted), and the pre-existing baseline P model (`0/26` leak violations; 100% of reported findings independently verified in `PChecker`):
  - **Caught 11/24 (45.8%)** target Redmine trackers (**9/24 = 37.5%** via brand-new blind model extensions + 2/24 out of the box; **11/20 = 55.0%** of introducing PRs; **6/17 = 35.3%** strictly 2026 post-cutoff, or **7/17 = 41.2%** counting `#75534` caught on PR `#40594`).
  - **0/6 spurious alarms** on merged 2026 clean-fix controls: 3/6 returned `CLEAN`, while the other 3/6 surfaced **real unpatched C++ defects still live on `main`** (PR `#67696` missing `cls_lock` cookie verification + raw-`[this]` Boost.Asio `stop_renewal` UAF; PR `#66553` missing `try_refresh_bucket_info` on `-ENOENT`; PR `#73916` missing a `transition_to_cloud` sibling 90 lines away).

A 45.8% blind catch rate is a healthy, sobering number. More than half of defects still get past — non-protocol bugs, C++ subtleties outside current model boundaries, or invariants we haven't written yet. At the same time, catching nearly half of multi-year concurrency bugs *before merge* with a 0% false-alarm rate on clean controls is a practical net win for maintainer time.

## Eating our own CEGAR dogfood: `rados_percolator`

After chasing dozens of multi-object RGW races — crashes between `role_names` and `roles`, `AddUserToGroup` vs `DeleteGroup`, OLH heads drifting from bucket indices — I wanted to see whether the same P + CEGAR discipline could help *design away* an entire class of races up front.

[`rados_percolator`](https://github.com/octostrange/octostrange/tree/main/rados_percolator) adapts PingCAP/TiKV's Percolator + Async Commit + 1PC TLA+ invariants (`SnapshotIsolation`, `Atomicity`, `ExternalConsistency`, `NoLostCommittedWrite`) onto a native RADOS object class (`cls_percolator`) + Mon/Mgr Timestamp Oracle, paired with an opt-in prototype PR stack ([PR #75316](https://github.com/ceph/ceph/pull/75316), [PR #75344](https://github.com/ceph/ceph/pull/75344), and RGW prototypes [#75465](https://github.com/ceph/ceph/pull/75465)–[#75469](https://github.com/ceph/ceph/pull/75469)).

Validating our own thesis that idealized models miss live failure modes, directed 3-OSD failover tests (`M1`–`M5`) against our initial prototype broke 5/5 times on replicated pools (and 3/5 on 2+1 EC) — exposing stale-reader `max_ts` poisoning after OSD restart, `A -> B -> A` primary failover retaining stale RAM `max_ts` on `osd.A`, in-flight 2PC commit poisoning, RADOS `-ENOENT` bypassing `cls_percolator::get`, and a partial Async Commit fallback split-brain. Feeding all five back through CEGAR into `rados_percolator` (`26/26` at 20,000 PCT-3 schedules) even caught an *atomicity bug in our first naive fix for `M5`* before we wrote the C++. In paired live SyncPoint runs (`OCTOSTRANGE_PERCOLATOR=0` vs `=1`), enabling Percolator flipped **17/17** multi-RADOS RGW reproducers from `REPRODUCED` to `FIXED` under `ENFORCED` witnesses.

## Lessons so far

1. **Exploit the asymmetry of confirmation — never trust an LLM as an oracle.** We can't prove a patch safe, so put agents to work hunting for verifiable counterexamples and let deterministic compilers, model checkers, and witness verifiers deliver the verdict.
2. **Deterministic latches beat `sleep()`.** Mechanically separating *"the exact interleaving ran and Ceph held"* (`ENFORCED`) from *"we missed the window"* (`UNREACHED`) is what makes CEGAR sound on live storage clusters.
3. **Falsifications earn maintainer trust.** Dropping 4 out of 16 Crimson candidates *before* filing Redmine trackers — and fast-pathing 92–93% of routine PRs — is the difference between a goalkeeper and noise.
4. **Protocol models and static checks cover each other's blind spots.** P catches five-step cross-daemon interleavings; static sibling and lifetime rules catch `std::optional<RadosObject>` UAFs and the three sibling callers 90 lines down the file.

## What's in the repository today (and how to try it)

Today OctoStrange includes **12 formal P models** totaling **49,592 P LOC**, **1,022 verified scenarios** (`677` holds / `345` violated), and **263 `@ceph-anchor`s**:

| Model | Subsystem | Scenarios | Scope |
|---|---|---:|---|
| [`rgw_overwrite`](https://github.com/octostrange/octostrange/tree/main/rgw_overwrite) | RGW | 604 | Put/Delete/Copy/MPU/dedup/reshard/listing/GC, conditional writes, S3 Smithy contract |
| [`rgw_olh`](https://github.com/octostrange/octostrange/tree/main/rgw_olh) | RGW | 55 | Versioned & suspended OLH / null-version head duality, LC/cloud/restore/rewrite siblings |
| [`rgw_iam_sts`](https://github.com/octostrange/octostrange/tree/main/rgw_iam_sts) | RGW | 111 | IAM roles/users/keys/groups/policies, STS, IAM/STS Smithy contract |
| [`rgw_multisite_sync`](https://github.com/octostrange/octostrange/tree/main/rgw_multisite_sync) | RGW | 18 | Active-active 2-zone OLH convergence, suspended delete-marker sync, OIDC `mdlog`, forwarded IAM/STS |
| [`cephfs_rados_fsync`](https://github.com/octostrange/octostrange/tree/main/cephfs_rados_fsync) | CephFS | 20 | "RADOS fsync" ([PR #70356](https://github.com/ceph/ceph/pull/70356)): `ObjectCacher`, `Filer::probe`, MDS `Locker`, cap flush ordering |
| [`pg_peering`](https://github.com/octostrange/octostrange/tree/main/pg_peering) | Classic OSD | 15 | Replicated PG peering (`GetInfo`/`GetLog`/`GetMissing`, `up_thru`, `maybe_went_rw`, `osd_lost`) |
| [`pg_statechart`](https://github.com/octostrange/octostrange/tree/main/pg_statechart) | Classic OSD | 55 | Machine-generated `boost::statechart` `PeeringState` (35 states, 184 reactions), recovery/backfill/delete |
| [`rados_percolator`](https://github.com/octostrange/octostrange/tree/main/rados_percolator) | RADOS Txn | 26 | Multi-RADOS Percolator + Async Commit / 1PC / `max_ts` failover safety (`cls_percolator`) |
| [`crimson_seastore_rbm`](https://github.com/octostrange/octostrange/tree/main/crimson_seastore_rbm) | Crimson | 19 | SeaStore RBM & CBJ power-loss durability, journal headers, NVMe/SPDK VWC, inplace rewrites |
| [`crimson_osd_pipeline`](https://github.com/octostrange/octostrange/tree/main/crimson_osd_pipeline) | Crimson | 33 | Crimson OSD Seastar pipeline, OBC locking, replica reads, `pg_committed_to`, OMAP recovery, requeue |
| [`objecter_client`](https://github.com/octostrange/octostrange/tree/main/objecter_client) | RADOS Client | 29 | Objecter op/linger/command lifecycles, `SplitOp`, multi-epoch OSDMap, pool EIO/migration, backoffs |
| [`msgr_v2`](https://github.com/octostrange/octostrange/tree/main/msgr_v2) | Messenger v2 | 37 | Classic `AsyncMessenger` + Crimson `crimson::net` msgr2, cross-worker/cross-core handoffs, Classic↔Crimson interop |

Running the models locally needs only the **.NET 8 SDK** and the **P** tool — no Ceph C++ build required:

```bash
git clone https://github.com/octostrange/octostrange.git
cd octostrange
dotnet tool install --global P

# Run a model against its paired expect.txt (20,000 PCT-3 schedules per scenario)
./run.sh rgw_olh 20000 16

# Print a compact counterexample timeline for a buggy scenario
./octostrange trace rgw_olh --test-case tcOlhTransVsVerPutMain --no-replies

# Verify zero P -tc prefix collisions and 100% expect.txt coverage across all 12 models
./octostrange check-names
```

With a local `ceph/ceph` checkout and `gh` CLI, `./octostrange triage <PR> --ceph /path/to/ceph --run-p` runs risk classification, open-PR clustering, sibling sweeps, and targeted P models, and `./octostrange vstart` manages persistent worktrees and SyncPoint plans. See [`docs/quickstart.md`](https://github.com/octostrange/octostrange/blob/main/docs/quickstart.md) and [`docs/found-issues.md`](https://github.com/octostrange/octostrange/blob/main/docs/found-issues.md) for the full CLI reference and upstream tracker catalog.

*A note on current status: `docs/found-issues.md` explicitly separates live-confirmed trackers and merged fixes from P-witnessed candidates still undergoing live verification. The newest models (`crimson_seastore_rbm`, `objecter_client`, and `msgr_v2`) have already produced deterministic trackers (`#84652`–`#84669`), while several of their multi-actor race candidates still need live SyncPoint confirmation and upstream PRs.*

---

OctoStrange stands on the shoulders of the P language team, decades of CEGAR and controlled-concurrency research, RocksDB's `SyncPoint` pattern, PingCAP's TLA+ specifications, AWS's Smithy models, and most of all the Ceph community. There is plenty of work left — turning the newest model candidates into live reproducers and fixes, expanding protocol coverage without drowning maintainers in overhead, and keeping the models readable enough that subsystem experts actually enjoy poking at them.

If you work on Ceph, distributed storage, or formal methods — or if you're healthy-skeptical and want to show where an abstraction misses a subtle C++ guard — take a look at **[github.com/octostrange/octostrange](https://github.com/octostrange/octostrange)**. Pick a model in your subsystem, inspect a trace, and tell me where it gets Ceph wrong. Reach out on GitHub, `kbader@ibm.com`, or `@kbader` on Ceph Slack.
