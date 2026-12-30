---
title: "v19.2.9 Squid released"
date: "2026-12-28"
author: "Yuri Weinstein"
tags:
  - "release"
  - "squid"
---

This is the ninth and final backport release in the Squid series. With this
release, Squid reaches its end of life (EOL), and no further updates are planned,
including security fixes. Squid users should plan an upgrade to a supported
release: Tentacle (20.2.z) or Umbrella (21.2.z).

## Notable Changes

- OSD: Fixed a data corruption bug in erasure-coded pools that could occur when a
  single client request contains both a write and a truncate.
- RGW: S3 Select is deprecated and now disabled by default. After the upgrade,
  S3 Select requests fail with an error. If you still use it, set
  `rgw_disable_s3select` to `false` before upgrading.
- Cephadm: Upgrades are now refused or paused if a host's CPU cannot run the target
  release. Official builds of 21.x and later require `x86-64-v3`.
- CephX: Service ticket verification is stricter.

Security
--------

- RGW: Includes the security fix released in 19.2.8 for a vulnerability in Swift TempURLs, where a user with a write grant could read another user's objects by adding an `X-Copy-From` header. See [GHSA-hx7p-2crw-hxhc](https://github.com/ceph/ceph/security/advisories/GHSA-hx7p-2crw-hxhc).
- Hardened `cephx` service ticket verification.

CephFS
------

- Fixed an MDS crash and shutdown hang when ephemeral pins are active and `max_mds` is 0.
- Fixed an MDS rejoin hang when a dirfrag object is missing on disk.
- Fixed session reclaim sometimes missing the blocklisting of an old session.
- A waiting `flock` is now taken on unlock when the owner is itself waiting.
- MDS scrub no longer pins more inodes than `mds_cache_memory_limit`.
- Prevented `CDir` from committing empty omap updates, removals and headers.
- The MDS now tolerates a stale version in `CDir::mark_dirty`.
- The MDS now handles an empty session in `MDSDaemon::handle_command()`.
- Fixed `d_reclen` for readdir and `ceph_readdirplus_r()` skipping an entry at a dirfrag hash boundary.
- Fixed the `Fb` cap ref count check during synchronous `fsync()`.
- `ceph fs perf stats` now handles the `json-pretty` output format.
- Fixed a client use-after-free when unlinking trimmed cache entries.
- The MDS now accounts for header size during omap commit.
- `mgr/snap_schedule` no longer assumes the wall clock never ticks.
- The MDS now attributes flock state from cap messages to the sending client.
- `mgr/volumes` now rejects invalid subvolume names to prevent xattr corruption.
- Fixed `client` decoding of `extra_bl` in `verify_reply_trace` based on payload size.
- `pybind/mgr/volumes` now allows setting pins on the default group.

RADOS
-----

- Fixed data corruption in `ECTransaction` with a combined write and truncate.
- Fixed `PrimaryLogPG` op ordering during the laggy state.
- `OSDMap::check_health()` no longer asserts when new OSDs are found in a subtree.
- The read balancer no longer aborts on float rounding.
- mClock: bounded the `high_priority` drain to prevent starvation and classified sub-op reads according to op priority.
- BlueStore: expanded space is no longer added to the allocator after allocmap recovery.
- Added a `trim` command to `ceph-bluestore-tool`.
- Added a warning for discard queue overflow.
- `MOSDOpReply` now encodes and decodes `errorcode32_t` with the `PGID64` feature.
- Reverted the msgr `ProtocolV2` connection speed-up and netsplit grace period changes.
- The OSD now unregisters admin socket commands during fast shutdown.
- Fixed a race that could cause a duplicated message after an OSD was marked down.
- Added an RGW cap profile for `mon`/`mgr`/`osd`.
- The `objecter_requests` admin socket command now dumps all in-flight RGW ops.
- BlueFS now reserves the log-extension sequence before releasing `dirty.lock`.
- Fixed an inconsistency in how writes blocked by scrub are checked.
- `SimpleRADOSStriper` now properly propagates failing writes to the caller.
- `mon/Monitor` now protects `fast_authentication` with `session_map_lock`.
- Fixed `mon/OSDMonitor` losing the size and bucket target for a pool created in degraded stretch mode.
- `mon` now preserves log acknowledgements and releases rejected requests correctly.
- `cls/2pc_queue` now skips `NO_ID` when the reservation id wraps.
- `common/LogClient` no longer derives the unsent range from `last_log`.

Orchestrator
------------

- `mgr/cephadm` now blocks upgrades onto hosts whose CPU cannot run the target release.
- Added an ok-to-stop check for OSD redeploy and reconfig.
- `GANESHA_REPO_BASEURL` is now used for NFS-Ganesha on all distros.
- `mgr/rook` no longer leaks a watcher thread per orchestrator call.

Manager
-------

- Fixed a segfault on non-printable characters in `PyFormatter`.
- `mgr/prometheus` now iterates over a copy of the `rbd_stats` pool ids.
- Fixed an `OpHistory` shutdown race condition.

RBD (RADOS Block Device)
------------------------

- `librbd` no longer requires the exclusive lock for image-meta set and remove.
- `rbd snap purge` command now retains a valid iterator when a protected snapshot is encountered.
- Fixed Python `Image.encryption_load2()` not working with `str` passphrases.
- Reduced repetitive INFO logs from `mgr/rbd_support` schedule handlers.
- `ceph-rbdnamer` no longer emits a name when the device is gone and is no longer run on udev remove events.

RGW (RADOS Gateway)
-------------------

- `s3select` is now disabled and deprecated.
- Added `radosgw-admin bucket suspend` and `unsuspend` commands.
- Added support for `BlockedEncryptionTypes` in the bucket encryption configuration.
- CORS rules now match like Amazon S3.
- Added Keystone scope information to ops logging.
- Added a bucket tags attribute for Lua scripts.
- Replication configuration now rejects duplicate rule priorities.
- S3 `GetUsage` now reads the user usage log, and presigned POST `bytes_received` is now accounted for in the usage log.
- `radosgw-admin bucket chown` takes `--account-id` and `radosgw-admin account rm --purge-data` deletes OIDC providers by account id.
- `radosgw-admin` warns before changing quota metadata on secondary zones.
- Fixed conditional writes on versioning-suspended buckets.
- Fixed `DeleteObjectTagging` resetting the object mtime to the epoch.
- Fixed an infinite loop in role list pagination and `ListRoles` returning "Access Denied" for a regular user with a valid allow policy.
- Fixed IAM `NotEquals` handling for multiple values.
- Fixed bucket index listing that could go backwards and loop.
- Fixed the user rate limit not being enforced when a global rate limit is set.
- Multisite: fixed a secondary zone local sync race.
- Multisite: fixed URL encoding of the bucket listing `key-marker` and the versioning check when replicating a deletion from a remote zone.
- Fixed refcount tags being left behind on shared tails.
- Fixed a memory leak in `RGWHTTPManager` thread cleanup.
- An empty `x-amz-server-side-encryption` header is now rejected.
- Fixed the init/shutdown order for `RGWIndexCompletionManager`.
- `rgw-orphan-list` can now continue past empty intermediate file(s).
- Fixed an overflow of the outstanding counter in `SimpleThrottler`.
- `rgw/notifications` no longer deletes notifications that were skipped.
- STS now returns the correct 400 error code (previously 403).
- IAM policy evaluation now correctly matches the value of a `Null` condition.
- Multisite: initialized `sync_status` in `RGWDataFullSyncSingleEntryCR`'s constructor.
- Multisite: the data sync status is now passed to the shard control coroutine.
- S3 now rejects malformed POST attribute indices.

ceph-volume
-----------

- Fixed inventory for paths without `/dev/vg/lv` (slashed paths).

## Changelog

- auth/cephx: harden service ticket verification ([pr#72128](https://github.com/ceph/ceph/pull/72128), Dan van der Ster, Matthew Heler)

- blk:Warning added for discard queue overflow ([pr#71603](https://github.com/ceph/ceph/pull/71603), Jaya Prakash)

- build-with-container: cached CI build images reused with stale or incomplete contents ([pr#72985](https://github.com/ceph/ceph/pull/72985), David Galloway, Christopher Smith, Kefu Chai, Sun Yuechi, John Mulligan, Dan Mick)

- ceph-rbdnamer: do not emit a name when the device is gone ([pr#73059](https://github.com/ceph/ceph/pull/73059), Stefan Nesiu Bedreag)

- ceph-volume: fix inventory without /dev/vg/lv (slashed paths) ([pr#68590](https://github.com/ceph/ceph/pull/68590), Guillaume Abrioux)

- cephadm/tests: pre-import tracemalloc to avoid pyfakefs setup race ([pr#71188](https://github.com/ceph/ceph/pull/71188), David Galloway)

- cephfs: session tracker accounts for killing sessions ([pr#65293](https://github.com/ceph/ceph/pull/65293), Abhishek Lekshmanan)

- client: adjust `Fb` cap ref count check during synchronous fsync() ([pr#66127](https://github.com/ceph/ceph/pull/66127), Venky Shankar)

- client: decode extra\_bl in verify\_reply\_trace based on payload size ([pr#73973](https://github.com/ceph/ceph/pull/73973), Christopher Hoffman)

- client: fix d\_reclen for readdir ([pr#60834](https://github.com/ceph/ceph/pull/60834), Xavi Hernandez)

- client: keep dentry alive while unlinking trimmed cache entries ([pr#70171](https://github.com/ceph/ceph/pull/70171), Igor Golikov)

- cls/2pc\_queue: skip NO\_ID when the reservation id wraps ([pr#73873](https://github.com/ceph/ceph/pull/73873), Matthew N. Heler)

- common/LogClient: don't derive the unsent range from last\_log ([pr#73911](https://github.com/ceph/ceph/pull/73911), Dan van der Ster)

- debian: remove stale distutils override from py3dist-overrides ([pr#68277](https://github.com/ceph/ceph/pull/68277), Thomas Lamprecht, Max R. Carrara, Kefu Chai)

- doc/cephadm: move clear-key before generate-key ([pr#72458](https://github.com/ceph/ceph/pull/72458), Zac Dover)

- doc/cephadm: note Podman release floor in services/smb<span></span>.rst ([pr#71474](https://github.com/ceph/ceph/pull/71474), Ville Ojamo)

- doc/cephadm: say that Ceph does not support downgrades ([pr#73409](https://github.com/ceph/ceph/pull/73409), Anthony D'Atri)

- doc/cephfs: explain large omap objects in the metadata pool ([pr#73406](https://github.com/ceph/ceph/pull/73406), Anthony D'Atri)

- doc/dev/cephadm: fix grammar in host maintenance design ([pr#73300](https://github.com/ceph/ceph/pull/73300), Anthony D'Atri)

- doc/install: use tentacle as the stable branch example ([pr#73308](https://github.com/ceph/ceph/pull/73308), Anthony D'Atri)

- doc/rados/configuration: document config ls and the who in config get ([pr#73265](https://github.com/ceph/ceph/pull/73265), Anthony D'Atri)

- doc/rados/configuration: Remove wpq recommendation warning for EC clusters ([pr#72784](https://github.com/ceph/ceph/pull/72784), Sridhar Seshasayee)

- doc/rados: explain where Manager module options can be set ([pr#73403](https://github.com/ceph/ceph/pull/73403), Anthony D'Atri)

- doc/rados: use confval for the PG per OSD target ([pr#73303](https://github.com/ceph/ceph/pull/73303), Anthony D'Atri)

- doc/rbd: label the OpenStack client package commands ([pr#73350](https://github.com/ceph/ceph/pull/73350), Anthony D'Atri)

- doc/rgw: document support for bucket-level PublicAccessBlock ([pr#69131](https://github.com/ceph/ceph/pull/69131), Casey Bodley)

- libcephfs/client: ceph\_readdirplus\_r() skips entry at a dirfrag hash boundary ([pr#71795](https://github.com/ceph/ceph/pull/71795), Md Mahamudur Rahaman Sajib)

- librbd: relax exclusive lock requirement for image-meta set/rm ([pr#73283](https://github.com/ceph/ceph/pull/73283), Ilya Dryomov)

- mclock\_common, mClockScheduler: Bound high\_priority drain to prevent starvation ([pr#72083](https://github.com/ceph/ceph/pull/72083), Sridhar Seshasayee)

- mds/Server: return after responding on error paths ([pr#70747](https://github.com/ceph/ceph/pull/70747), Sun Yuechi)

- mds: account for header size during omap commit ([issue#67597](http://tracker.ceph.com/issues/67597), [pr#71255](https://github.com/ceph/ceph/pull/71255), Venky Shankar)

- mds: add retry request to MDSRank wait queue rather via finisher ([issue#76031](http://tracker.ceph.com/issues/76031), [pr#68906](https://github.com/ceph/ceph/pull/68906), Venky Shankar)

- mds: attribute flock state from cap messages to the sending client ([pr#72933](https://github.com/ceph/ceph/pull/72933), Max Kellermann)

- mds: clear `batch_op_map` when the batch op is released ([pr#71792](https://github.com/ceph/ceph/pull/71792), Max Kellermann)

- mds: fix crash and shutdown hang when ephemeral pins active and max\_mds is 0 ([pr#69485](https://github.com/ceph/ceph/pull/69485), chungfengz)

- mds: fix rejoin hang when dirfrag object is missing on disk ([pr#73330](https://github.com/ceph/ceph/pull/73330), Xiubo Li)

- mds: handle empty session in MDSDaemon::handle\_command() ([pr#72921](https://github.com/ceph/ceph/pull/72921), Venky Shankar)

- mds: prevent CDir omap commit with empty updates/removals/header ([issue#76455](http://tracker.ceph.com/issues/76455), [pr#69503](https://github.com/ceph/ceph/pull/69503), Venky Shankar)

- mds: scrub pins more inodes than the mds\_cache\_memory\_limit ([pr#67818](https://github.com/ceph/ceph/pull/67818), Md Mahamudur Rahaman Sajib)

- mds: session reclaim could miss blocklisting an old session ([pr#69505](https://github.com/ceph/ceph/pull/69505), Venky Shankar)

- mds: take waiting flock on unlock if owner itself is waiting ([pr#71789](https://github.com/ceph/ceph/pull/71789), Max Kellermann)

- mds: tolerate stale version in CDir::mark\_dirty ([pr#71678](https://github.com/ceph/ceph/pull/71678), Xiubo Li)

- mds: use lower\_bound() to scan `waiting_locks` ([pr#72941](https://github.com/ceph/ceph/pull/72941), Max Kellermann)

- messages: MOSDOpReply encode and decode errorcode32\_t with PGID64 fea… ([pr#66270](https://github.com/ceph/ceph/pull/66270), Nitzan Mordechai)

- mgr/cephadm: block upgrades onto hosts whose CPU cannot run the target release ([pr#72514](https://github.com/ceph/ceph/pull/72514), David Galloway)

- mgr/dashboard: tolerate nodeenv leaving no src directory behind ([pr#72167](https://github.com/ceph/ceph/pull/72167), David Galloway)

- mgr/prometheus: iterate over a copy of the rbd\_stats pool ids ([pr#73159](https://github.com/ceph/ceph/pull/73159), Anthony D'Atri)

- mgr/PyFormatter: prevent segfault on non-printable characters ([pr#71565](https://github.com/ceph/ceph/pull/71565), Nitzan Mordechai)

- mgr/rbd\_support: Reduce repetitive INFO logs from schedule handlers ([pr#73058](https://github.com/ceph/ceph/pull/73058), Prachi Lasurkar)

- mgr/rook: don't leak a watcher thread per orchestrator call ([pr#71753](https://github.com/ceph/ceph/pull/71753), Kefu Chai)

- mgr/snap\_schedule: do not assume wall clock does not tick ([pr#71750](https://github.com/ceph/ceph/pull/71750), Kefu Chai)

- mgr/volumes: reject invalid subvolume names to prevent xattr corruption ([pr#73130](https://github.com/ceph/ceph/pull/73130), Jos Collin)

- mgr: fix OpHistory shutdown race condition ([pr#71332](https://github.com/ceph/ceph/pull/71332), stzuraski898)

- mon,mgr,osd: Add an rgw cap profile ([pr#71362](https://github.com/ceph/ceph/pull/71362), Matthew N. Heler)

- mon/Monitor: protect fast\_authentication with session\_map\_lock ([pr#72903](https://github.com/ceph/ceph/pull/72903), Vivek Maurya)

- mon/OSDMonitor: keep size and bucket target for a pool created in degraded stretch mode ([pr#73123](https://github.com/ceph/ceph/pull/73123), Alex Ainscow)

- mon: preserve log acknowledgements and release rejected requests ([pr#73629](https://github.com/ceph/ceph/pull/73629), yulong shi)

- objecter\_requests does not dump all the inflight op's from rgw admin socket ([pr#71555](https://github.com/ceph/ceph/pull/71555), Krunal Chheda)

- Ok to stop check for osd redeploy or reconfig ([pr#72034](https://github.com/ceph/ceph/pull/72034), Dan van der Ster, Shweta Bhosale)

- os/bluestore/BlueFS: reserve the log-extension seq before releasing dirty<span></span>.lock ([pr#71592](https://github.com/ceph/ceph/pull/71592), Igor Fedotov, Igro Fedotov, Ming Lei, Adam Kupczyk)

- os/bluestore: do not add expanded space to allocator after allocmap recovery ([pr#70382](https://github.com/ceph/ceph/pull/70382), Igor Fedotov)

- os/bluestore: kill duplicate definition for yes-i-really-really-meant-it ([pr#72991](https://github.com/ceph/ceph/pull/72991), Igor Fedotov)

- osd/OSDMap: don't abort on float rounding in read balancer ([pr#72025](https://github.com/ceph/ceph/pull/72025), Lumir Sliva)

- osd/scheduler: Classify subOp reads according to op priority for mClock ([pr#69806](https://github.com/ceph/ceph/pull/69806), Sridhar Seshasayee)

- osd: Fix data corruption in ECTransaction with write+truncate ([pr#74185](https://github.com/ceph/ceph/pull/74185), Matty Williams)

- osd: Fix inconsistency in how we check if writes are blocked by scrub ([pr#72194](https://github.com/ceph/ceph/pull/72194), Jon Bailey)

- osd: fix PrimaryLogPG op ordering during laggy state ([pr#72689](https://github.com/ceph/ceph/pull/72689), Dror Guy)

- osd: Fix race hazard that caused duplicated message after OSD marked down ([pr#70713](https://github.com/ceph/ceph/pull/70713), Bill Scales)

- osd: prevent OSDMap::check\_health() from asserting due to new OSDs found in subtree ([pr#71046](https://github.com/ceph/ceph/pull/71046), Radoslaw Zarzynski)

- osd: unregister admin socket commands in fast shutdown ([pr#69342](https://github.com/ceph/ceph/pull/69342), Jane Zhu)

- pybind/mgr/volumes: allow setting pins on the default group ([pr#74248](https://github.com/ceph/ceph/pull/74248), Neeraj Pratap Singh)

- pybind/rbd: make encryption\_load2() work for str passphrases- #71829 ([pr#73056](https://github.com/ceph/ceph/pull/73056), Ilya Dryomov)

- qa,src: replace deprecated egrep/fgrep with grep -E/grep -F ([pr#71918](https://github.com/ceph/ceph/pull/71918), Nitzan Mordechai, Samuel Just, Lumir Sliva)

- qa/cephfs: iogen: fix compilation errors on modern distros (Rocky 10, CentOS 9, Ubuntu Noble) ([issue#76501](http://tracker.ceph.com/issues/76501), [pr#72940](https://github.com/ceph/ceph/pull/72940), Venky Shankar)

- qa/cephfs: sync before snapshotting in test\_dir\_merge\_with\_snap\_items ([issue#71060](http://tracker.ceph.com/issues/71060), [pr#72927](https://github.com/ceph/ceph/pull/72927), Venky Shankar)

- qa/rgw: point the java s3tests at a Maven Central mirror ([pr#73592](https://github.com/ceph/ceph/pull/73592), Adam C. Emerson)

- qa/smoke/basic: add log-ignorelist entries for expected smoke test warnings ([pr#74139](https://github.com/ceph/ceph/pull/74139), Adarsha Dinda, Yuri Weinstein)

- qa/suites/smoke/basic: ignore expected filesystem teardown warnings ([pr#72851](https://github.com/ceph/ceph/pull/72851), Laura Flores)

- qa/suites/smoke: rbd\_workunit\_suites\_iozone: reject ubuntu ([pr#74267](https://github.com/ceph/ceph/pull/74267), Yuri Weinstein)

- qa/tasks/keystone: use --http instead --http-socket ([pr#72792](https://github.com/ceph/ceph/pull/72792), Kyr Shatskyy)

- qa/tasks/util/chacra: prefer newest ready build ([pr#72300](https://github.com/ceph/ceph/pull/72300), David Galloway)

- qa/tasks: change collectl source to download<span></span>.ceph<span></span>.com ([pr#71914](https://github.com/ceph/ceph/pull/71914), Laura Flores)

- qa/workunits/rados/test<span></span>.sh: add timeout mechanism and more info to workloads with parallel tests ([pr#65060](https://github.com/ceph/ceph/pull/65060), Kamoltat Sirivadhna, Laura Flores)

- qa: avoid admin socket timeouts after OSD restart ([pr#73545](https://github.com/ceph/ceph/pull/73545), Kamoltat (Junior) Sirivadhna)

- qa: fix flaky client eviction check in test\_client\_eviction ([issue#69100](http://tracker.ceph.com/issues/69100), [pr#72930](https://github.com/ceph/ceph/pull/72930), Venky Shankar)

- qa: ignore evicted client warnings for singletone bluestore ([pr#71423](https://github.com/ceph/ceph/pull/71423), Nitzan Mordechai)

- qa: ignore muted health checks in wait\_for\_health\_clear() ([pr#72924](https://github.com/ceph/ceph/pull/72924), Venky Shankar)

- qa: stringify arguments to setfattr ([pr#71733](https://github.com/ceph/ceph/pull/71733), Patrick Donnelly)

- qa: suppress reachable dlopen leak in libceph-common ([pr#69695](https://github.com/ceph/ceph/pull/69695), Nitzan Mordechai)

- radosgw-admin: 'account rm --purge-data' deletes oidc by account id ([pr#71531](https://github.com/ceph/ceph/pull/71531), Casey Bodley)

- radosgw-admin: bucket chown takes --account-id ([pr#71131](https://github.com/ceph/ceph/pull/71131), Casey Bodley)

- radosgw-admin: warn before changing quota metadata on secondary zones ([pr#71353](https://github.com/ceph/ceph/pull/71353), Casey Bodley)

- rbd: retain valid iterator when purging snapshots ([pr#73057](https://github.com/ceph/ceph/pull/73057), popododo0720)

- Revert: "only msgr commits in msg/async/ProtocolV2: Speed up connection logic when peer restarts & Added Netsplit Grace Period" ([pr#71956](https://github.com/ceph/ceph/pull/71956), Kamoltat (Junior) Sirivadhna)

- rgw/admin: fix infinite loop in role list pagination ([pr#71311](https://github.com/ceph/ceph/pull/71311), Ashish Singh)

- rgw/admin: radosgw-admin sync status returns error if --bucket used ([pr#70876](https://github.com/ceph/ceph/pull/70876), Aarti Dhikale)

- rgw/amqp: check the iterator before dereferencing it ([pr#71749](https://github.com/ceph/ceph/pull/71749), Kefu Chai)

- rgw/http: look up requests by id when applying state changes ([pr#71491](https://github.com/ceph/ceph/pull/71491), Matthew N. Heler)

- rgw/iam: fix NotEquals handling for multiple values ([pr#67213](https://github.com/ceph/ceph/pull/67213), liubingrun)

- rgw/iam: match value of Null condition ([pr#68445](https://github.com/ceph/ceph/pull/68445), Casey Bodley)

- rgw/jcksum: attach trust-all HTTP client to S3Client in PutObjects ([pr#72624](https://github.com/ceph/ceph/pull/72624), Christopher Smith)

- rgw/lc: Do not delete DM if its at end of pagination list ([pr#67574](https://github.com/ceph/ceph/pull/67574), kchheda3)

- rgw/multisite: check the local bucket's versioning status when replicating deletion from remote ([pr#66169](https://github.com/ceph/ceph/pull/66169), Jane Zhu)

- rgw/multisite: drain children before collect() returns error in RGWInitDataSyncStatusCoroutine() ([pr#71701](https://github.com/ceph/ceph/pull/71701), Shilpa Jagannath)

- RGW/Multisite: fix uninitialized LatencyMonitor causing spurious "OSD cluster is overloaded" warning ([pr#68804](https://github.com/ceph/ceph/pull/68804), Oguzhan Ozmen)

- rgw/multisite: initialize sync\_status in RGWDataFullSyncSingleEntryCR ctor ([pr#73826](https://github.com/ceph/ceph/pull/73826), Shilpa Jagannath)

- rgw/multisite: pass the data sync status to the shard control coroutine ([pr#73827](https://github.com/ceph/ceph/pull/73827), Lumir Sliva)

- rgw/multisite: url-encode query param 'key-marker' in the bucket listing request ([pr#65272](https://github.com/ceph/ceph/pull/65272), Shilpa Jagannath, Adam C. Emerson)

- rgw/multisite:multisite secondary local sync race ([pr#72531](https://github.com/ceph/ceph/pull/72531), Saravanan Palanisamy)

- rgw/notifications: prevent deletion of skipped notifications ([pr#67980](https://github.com/ceph/ceph/pull/67980), Yuval Lifshitz)

- rgw/notify: fix reading the entries in a loop ([pr#66345](https://github.com/ceph/ceph/pull/66345), Yuval Lifshitz, N Balachandran)

- rgw/rados: fix DeleteObjectTagging resetting object mtime to epoch ([pr#73393](https://github.com/ceph/ceph/pull/73393), Matthew N. Heler)

- rgw/rados: fix init/shutdown order for RGWIndexCompletionManager ([pr#66521](https://github.com/ceph/ceph/pull/66521), Casey Bodley)

- rgw/rados: guard against dir suggest during reshard ([pr#72254](https://github.com/ceph/ceph/pull/72254), Casey Bodley, Joshua Hoblitt)

- rgw/s3: reject an empty x-amz-server-side-encryption header ([pr#71534](https://github.com/ceph/ceph/pull/71534), Matthew N. Heler)

- rgw/s3: reject malformed POST attribute indices ([pr#74975](https://github.com/ceph/ceph/pull/74975), Matthew N. Heler)

- rgw/s3: support BlockedEncryptionTypes in bucket encryption configuration ([pr#72634](https://github.com/ceph/ceph/pull/72634), Matthew N. Heler)

- rgw/sts: correct error code to 400 (from 403) ([pr#68102](https://github.com/ceph/ceph/pull/68102), Pritha Srivastava)

- rgw/testing: allow maven and gradle repos to be specified ([pr#73000](https://github.com/ceph/ceph/pull/73000), J. Eric Ivancich)

- rgw/testing: update cpanm command to be more robust ([pr#72303](https://github.com/ceph/ceph/pull/72303), J. Eric Ivancich)

- rgw: account presigned POST bytes\_received in usage log ([pr#68960](https://github.com/ceph/ceph/pull/68960), Lumir Sliva)

- rgw: Add Bucket tags attribute for Lua scripts ([pr#68565](https://github.com/ceph/ceph/pull/68565), Emin Sunacoglu, Emin Mert Sunacoglu)

- rgw: Add Keystone scope information to ops logging ([pr#68627](https://github.com/ceph/ceph/pull/68627), Filipp Akinfiev)

- rgw: add radosgw-admin bucket suspend/unsuspend commands ([pr#71104](https://github.com/ceph/ceph/pull/71104), ramin.najarbashi)

- rgw: bucket index list can go backwards and may loop ([pr#73217](https://github.com/ceph/ceph/pull/73217), J. Eric Ivancich, Jesse F. Williamson)

- rgw: check for duplicate rule priorities in replication configuration ([pr#71501](https://github.com/ceph/ceph/pull/71501), Seena Fallah)

- rgw: disable and deprecate s3select ([pr#73110](https://github.com/ceph/ceph/pull/73110), Matthew N. Heler)

- rgw: false assumption on vault bucket key deletion ([pr#73115](https://github.com/ceph/ceph/pull/73115), Seena Fallah)

- rgw: fix conditional writes on versioning-suspended buckets ([pr#72049](https://github.com/ceph/ceph/pull/72049), Matthew N. Heler)

- rgw: fix memory leak in RGWHTTPManager thread cleanup ([pr#71746](https://github.com/ceph/ceph/pull/71746), Kefu Chai)

- rgw: fix overflow of outstanding counter in SimpleThrottler ([pr#67691](https://github.com/ceph/ceph/pull/67691), Xinying Song)

- rgw: fix user rate limit is not enforced w/ global rate limit set ([pr#72547](https://github.com/ceph/ceph/pull/72547), Mark Kogan)

- rgw: ListRoles returns "Access Denied" for a regular user with valid allow policy ([pr#68027](https://github.com/ceph/ceph/pull/68027), Theofilos Mouratidis)

- rgw: make incomplete multipart upload part of bucket check efficient ([pr#64421](https://github.com/ceph/ceph/pull/64421), J. Eric Ivancich, Adam C. Emerson)

- rgw: match CORS rules like Amazon S3 ([pr#69648](https://github.com/ceph/ceph/pull/69648), ramin.najarbashi)

- rgw: radoslist skips the head stat of delete markers ([pr#72628](https://github.com/ceph/ceph/pull/72628), Matthew N. Heler)

- rgw: radoslist stats the olh of a versioned key starting with '\_' ([pr#72693](https://github.com/ceph/ceph/pull/72693), Matthew N. Heler)

- rgw: read user usage log in S3 GetUsage ([pr#71101](https://github.com/ceph/ceph/pull/71101), ramin.najarbashi)

- rgw: redirect to the endpoint of the bucket's zonegroup ([issue#64983](http://tracker.ceph.com/issues/64983), [pr#71523](https://github.com/ceph/ceph/pull/71523), ramin.najarbashi)

- rgw: reject metadata puts where bucket info's layout logs are empty ([pr#73509](https://github.com/ceph/ceph/pull/73509), Yuval Lifshitz, Adam C. Emerson, J. Eric Ivancich)

- rgw: rgw-orphan-list can continue with empty intermediate file(s) ([pr#67050](https://github.com/ceph/ceph/pull/67050), J. Eric Ivancich)

- rgw: skip writing ObjectCache when incoming obj\_version is stale ([pr#71059](https://github.com/ceph/ceph/pull/71059), Saravanan Palanisamy)

- rgw: stop leaving refcount tags behind on shared tails ([pr#72825](https://github.com/ceph/ceph/pull/72825), Matthew N. Heler)

- rgw:remove redundant ls in log message ([pr#73397](https://github.com/ceph/ceph/pull/73397), qiuxinyidian)

- rgw\_file: Return actual error code for extended attribute methods ([pr#72679](https://github.com/ceph/ceph/pull/72679), Vinit Agnihotri)

- SimpleRADOSStriper: ensure all AIO completions are awaited in shrink\_alloc error path ([pr#71906](https://github.com/ceph/ceph/pull/71906), Patrick Donnelly)

- SimpleRADOSStriper: fix incorrect variable usage in allocation growth calculation ([pr#71904](https://github.com/ceph/ceph/pull/71904), Patrick Donnelly)

- SimpleRADOSStriper: properly propagate failing writes to the caller ([pr#72597](https://github.com/ceph/ceph/pull/72597), Patrick Donnelly)

- SimpleRADOSStriper: retrieve AIO return values with get\_return\_value() ([pr#71909](https://github.com/ceph/ceph/pull/71909), Patrick Donnelly)

- src/common/options: add descriptions to mgr messenger throttle options ([pr#73294](https://github.com/ceph/ceph/pull/73294), Anthony D'Atri)

- src/pybind/mgr: handle json-pretty output format for `ceph fs perf stats` command ([pr#69350](https://github.com/ceph/ceph/pull/69350), Neeraj Pratap Singh)

- test/rgw/lua: ignore hours for zero mtime ([pr#67469](https://github.com/ceph/ceph/pull/67469), Kyr Shatskyy)

- test/rgw/multisite: test\_object\_lock\_sync() from secondary zones too ([pr#71065](https://github.com/ceph/ceph/pull/71065), Casey Bodley)

- test/rgw/multisite: use boto3 in test\_suspended\_delete\_marker\_incremental\_sync ([pr#73701](https://github.com/ceph/ceph/pull/73701), Abraham Pérez)

- tools/bluestore: Add command 'trim' to ceph-bluestore-tool ([pr#71850](https://github.com/ceph/ceph/pull/71850), Igor Fedotov, Yite Gu)

- udev: do not run ceph-rbdnamer on remove events ([pr#73060](https://github.com/ceph/ceph/pull/73060), Stefan Nesiu Bedreag)

- Use GANESHA\_REPO\_BASEURL for NFS-Ganesha on all distros ([pr#73247](https://github.com/ceph/ceph/pull/73247), Shweta Bhosale)

- vstart<span></span>.sh: only skip fs volume create when there's no mgr to run it ([pr#70021](https://github.com/ceph/ceph/pull/70021), Kefu Chai)
