---
title: "v21.2.1 Umbrella released"
date: "2026-12-16"
author: "Yuri Weinstein"
tags:
  - "release"
  - "umbrella"
---

This is the first backport release in the Umbrella series.
We recommend all users update to this release.

## Notable Changes

cephadm / Orchestrator
----------------------

- v21.2.0 shipped with `ceph_release` set to `dev` and `cephadm` defaulting to the `ceph-ci` main image. This is fixed.
- `cephadm` now applies OSD spec config to newly created OSDs.
- Fixed an error during image inference when a legacy service is detected.
- `cephadm` now keeps Manager ports in sync when modules are enabled or disabled.
- `mgr/cephadm` no longer forces a zap on `osd rm --replace`.
- `mgr/cephadm` now requires a node-proxy keyring on agent GET endpoints.
- `mgr/cephadm` now reschedules SMB daemons from offline hosts.
- `mgr/cephadm` now removes `spec.config` options when a service is removed.
- `mgr/orchestrator` now accepts device paths that contain colons.
- `mgr/cephadm` now only adds dependencies for NFS spec fields that are set and skips upgrade reconfig for defaults.
- `mgr/cephadm` now passes `svc_spec` when persisting mgmt-gateway dependencies.
- Worked around socket path length limits for the grpc library in the SMB `python-common` code.
- `mgr/rook` no longer leaks a watcher thread per orchestrator call.
- `mgr/nfs` now defaults to `none` access type when parsing NFS export JSON.

RADOS / OSD / Erasure Coding
----------------------------

- `mon` no longer acknowledges `osd new` until `cephx` can authenticate as `osd.N`.
- A pool created in degraded stretch mode now keeps its size and bucket target.
- Fixed `_check_offlines_pgs` skipping PGs whose last acting OSD is not in the set.
- The PG autoscaler now allows autoscaling for overlapped roots.
- Fixed a race in `mgr/crash` `do_post()`.
- Fixed a leak of erased `MgrMapCache` Python objects.
- `ceph config show` output now includes mgr module options.
- Active Manager details are now included in the structured status output.
- `mgr/MgrClient` now sends keepalives on the Manager session.
- The read balancer no longer aborts on float rounding.
- Fixed `PrimaryLogPG` not marking omap dirty when `copy_from` replaces an object.
- Fixed `append_delete` not being called before `add_entry` in `generate_transactions`.
- Fixed a coroutine self-destruction and use-after-free on interval change.
- Fixed an `Objecter` lock being held across a callback in `op_post_split_op_complete`.
- BlueStore: reserved the BlueFS log-extension sequence before releasing `dirty.lock`, re-introduced truncation in `BlueRocksWritableFile.Close()` and skipped unconfigured allocators in free-score.
- Fixed `SimpleRADOSStriper` AIO completion handling in `shrink_alloc` and the allocation growth calculation.

NVMe-oF
-------

- Disabled the cross-namespaces-copy (`cnc`) commands.
- The gateway no longer proposes a new epoch for healthy locations.

RBD (RADOS Block Device)
------------------------

- Fixed a race between `dispatch_deferred_writes()` and `~AbstractWriteLog()` in the SSD PWL cache.
- Fixed Python `Image.encryption_load2()` not working with `str` passphrases.
- All Python APIs now reset the element count on iterator errors and follow the same pattern.
- `rbd snap purge` command now retains a valid iterator when a protected snapshot is encountered.
- Fixed `mgr/rbd_support` perf iostat pool-spec filtering by data pool.
- `mgr/prometheus` now iterates over a copy of the `rbd_stats` pool ids.
- `ceph-rbdnamer` no longer emits a name when the device is gone and is no longer run on udev remove events.

RGW (RADOS Gateway)
-------------------

- S3 Select (`s3select`) is now disabled and deprecated.
- Added an `rgw` cap profile for `mon`, `mgr` and `osd`.
- Added `radosgw-admin bucket suspend` and `unsuspend` commands.
- Added support for `BlockedEncryptionTypes` in the bucket encryption configuration.
- `radosgw-admin` warns before changing quota metadata on secondary zones.
- Multisite: the period ID is now kept when pulling a period from the master.
- Multisite: fixed the period `sync_status` during failover and failback.
- Skipped OLH updates are now applied after a multi-object delete.
- The OLH head is now reread after replaying its log.
- Fixed a crash in the AMQP notification code by checking an iterator before dereferencing it.
- Fixed refcount tags being left behind on shared tails.
- `rgw-gap-list` no longer includes the locator in `rados ls` output.
- Metadata puts where the bucket info's layout logs are empty are now rejected.
- `rgw_file` now returns the actual error code for extended attribute methods.

Dashboard
---------

- Updated Angular to 21.2.23.
- Pattern validation errors are now displayed for bad numeric inputs.
- Fixed `osd_removal` status dict serialization.
- Number spinners are now hidden for fixed priority values.
- Added support for the `clone_by_snap_id` flag in the clone API for group snapshots.

CephFS / MDS
------------

- Fixed an MDS rejoin hang when a dirfrag object is missing on disk.
- The MDS now resets its heartbeat during cache-wide walks in resolve and rejoin, including `open_undef_inodes_dirfrags`.
- The MDS no longer continues processing after responding on error paths in `Server`.
- `mgr/snap_schedule` now allows for the wall clock advancing between operations.

Build / Packaging / QA Infrastructure
-------------------------------------

- The container build now selects the EPEL branch matching the base image's minor version, and cached CI build images are no longer reused with stale or incomplete contents.
- Fixed a Debian `ceph-common`/`radosgw` upgrade conflict on 21.x by widening the package's `Breaks`/`Replaces` version bounds.

## Changelog

- 21<span></span>.2<span></span>.0 shipped with ceph\_release set to dev and cephadm defaulting to the ceph-ci main image ([pr#73398](https://github.com/ceph/ceph/pull/73398), Patrick Donnelly)

- build-with-container: cached CI build images reused with stale or incomplete contents ([pr#72987](https://github.com/ceph/ceph/pull/72987), David Galloway, Christopher Smith, Kefu Chai, Sun Yuechi)

- ceph-rbdnamer: do not emit a name when the device is gone ([pr#73622](https://github.com/ceph/ceph/pull/73622), Stefan Nesiu Bedreag)

- cephadm: apply OSD spec config to newly created OSDs ([pr#72573](https://github.com/ceph/ceph/pull/72573), Kushal Deb)

- cephadm: fix error during image inference with legacy service detected ([pr#72843](https://github.com/ceph/ceph/pull/72843), John Mulligan)

- cephadm: keep mgr ports in sync when modules are enabled/disabled ([pr#71866](https://github.com/ceph/ceph/pull/71866), Yael Azulay)

- common/web\_cache: switch from std::shared\_mutex to ceph::shared\_mutex ([pr#73221](https://github.com/ceph/ceph/pull/73221), Kefu Chai)

- container: select the EPEL branch matching the base image's minor ([pr#73825](https://github.com/ceph/ceph/pull/73825), David Galloway)

- core: Handle OP\_TOUCH\_TEMP in BlueStore without any guard(WITH\_CRIMSON) ([pr#70823](https://github.com/ceph/ceph/pull/70823), Mohit Agrawal)

- crimson/osd: fix watch/notify connection-lifecycle handling ([pr#71775](https://github.com/ceph/ceph/pull/71775), Ronen Friedman)

- debian: fix ceph-common upgrades from radosgw 21.x ([pr#75125](https://github.com/ceph/ceph/pull/75125), Kefu Chai)

- doc/cephadm/services: add a Slack receiver example for Alertmanager ([pr#73307](https://github.com/ceph/ceph/pull/73307), Anthony D'Atri)

- doc/cephadm: say that Ceph does not support downgrades ([pr#73407](https://github.com/ceph/ceph/pull/73407), Anthony D'Atri)

- doc/cephfs: cephfs-mirror failover documentation ([pr#73353](https://github.com/ceph/ceph/pull/73353), Anthony D'Atri, Kotresh HR)

- doc/cephfs: describe pinning the subvolume trash folder ([pr#73614](https://github.com/ceph/ceph/pull/73614), Anthony D'Atri)

- doc/cephfs: describe the MDS daemon commands ([pr#73503](https://github.com/ceph/ceph/pull/73503), Anthony D'Atri)

- doc/cephfs: explain large omap objects in the metadata pool ([pr#73404](https://github.com/ceph/ceph/pull/73404), Anthony D'Atri)

- doc/dev/cephadm: fix grammar in host maintenance design ([pr#73302](https://github.com/ceph/ceph/pull/73302), Anthony D'Atri)

- doc/rados/configuration: document config ls and the who in config get ([pr#73267](https://github.com/ceph/ceph/pull/73267), Anthony D'Atri)

- doc/rados: add object size, I/O rate, and omap guidance ([pr#73566](https://github.com/ceph/ceph/pull/73566), Anthony D'Atri)

- doc/rados: explain where Manager module options can be set ([pr#73401](https://github.com/ceph/ceph/pull/73401), Anthony D'Atri)

- doc/rados: explain which daemons use the cluster network ([pr#73319](https://github.com/ceph/ceph/pull/73319), Anthony D'Atri)

- doc/rados: modernize PG Calc and add FD Calc ([pr#73613](https://github.com/ceph/ceph/pull/73613), Anthony D'Atri)

- doc/rados: use confval for the PG per OSD target ([pr#73305](https://github.com/ceph/ceph/pull/73305), Anthony D'Atri)

- doc/radosgw: document lifecycle scheduling and multisite behavior ([pr#73331](https://github.com/ceph/ceph/pull/73331), Anthony D'Atri)

- doc/rbd: label the OpenStack client package commands ([pr#73352](https://github.com/ceph/ceph/pull/73352), Anthony D'Atri)

- librbd/cache/pwl/ssd: avoid dispatch\_deferred\_writes() vs ~AbstractWriteLog() race ([pr#73617](https://github.com/ceph/ceph/pull/73617), Ilya Dryomov)

- mds/Server: return after responding on error paths ([pr#70746](https://github.com/ceph/ceph/pull/70746), Sun Yuechi)

- mds: add heartbeat\_reset in open\_undef\_inodes\_dirfrags ([pr#73026](https://github.com/ceph/ceph/pull/73026), Xiubo Li)

- mds: do not replicate an xlocked dentry whose linkage is projected ([pr#73625](https://github.com/ceph/ceph/pull/73625), Xiubo Li, Anthony D'Atri)

- mds: fix rejoin hang when dirfrag object is missing on disk ([pr#73028](https://github.com/ceph/ceph/pull/73028), Xiubo Li)

- mds: reset heartbeat in cache-wide walks during resolve and rejoin ([pr#73075](https://github.com/ceph/ceph/pull/73075), Venky Shankar)

- mgr/cephadm: do not force zap on osd rm --replace ([pr#72588](https://github.com/ceph/ceph/pull/72588), Guillaume Abrioux)

- mgr/cephadm: don't mute auth health warnings on clusters with auth\_allowed\_ciphers if already aes256k-only ([pr#73464](https://github.com/ceph/ceph/pull/73464), Shweta Bhosale)

- mgr/cephadm: only add deps for set NFS spec fields, skip upgrade reconfig for defaults ([pr#70811](https://github.com/ceph/ceph/pull/70811), Shweta Bhosale)

- mgr/cephadm: pass svc\_spec when persisting mgmt-gateway deps ([pr#72063](https://github.com/ceph/ceph/pull/72063), Yael Azulay)

- mgr/cephadm: remove spec<span></span>.config options when a service is removed ([pr#70076](https://github.com/ceph/ceph/pull/70076), Shweta Bhosale)

- mgr/cephadm: require a node-proxy keyring on agent GET endpoints ([pr#73100](https://github.com/ceph/ceph/pull/73100), Guillaume Abrioux)

- mgr/cephadm: reschedule smb daemons from offline hosts ([pr#72273](https://github.com/ceph/ceph/pull/72273), Avan Thakkar)

- mgr/crash: fix race in do\_post() ([pr#72276](https://github.com/ceph/ceph/pull/72276), Nitzan Mordechai)

- mgr/DaemonServer: \_check\_offlines\_pgs must not skip PGs whose last acting OSD is not in the set ([pr#73231](https://github.com/ceph/ceph/pull/73231), Frédéric Nass)

- mgr/DaemonServer: include mgr module options in config show output ([pr#72277](https://github.com/ceph/ceph/pull/72277), Nitzan Mordechai)

- mgr/dashboard: bootstrap the cephadm e2e cluster from the umbrella image ([pr#73102](https://github.com/ceph/ceph/pull/73102), David Galloway)

- mgr/dashboard: bump angular 21<span></span>.2<span></span>.23 ([pr#72638](https://github.com/ceph/ceph/pull/72638), Nizamudeen A)

- mgr/dashboard: Display pattern validation error for bad numeric inputs ([pr#70934](https://github.com/ceph/ceph/pull/70934), Sagar Gopale)

- mgr/dashboard: fix osd\_removal status dict serialization ([pr#71325](https://github.com/ceph/ceph/pull/71325), Nizamudeen A)

- mgr/dashboard: hide number spinners for fixed priority values ([pr#70773](https://github.com/ceph/ceph/pull/70773), Sagar Gopale)

- mgr/dashboard: NVMeoF CLI Backports- #72909 ([pr#72913](https://github.com/ceph/ceph/pull/72913), Tomer Haskalovitch)

- mgr/dashboard: support clone\_by\_snap\_id flag in clone API for group snapshots ([pr#72842](https://github.com/ceph/ceph/pull/72842), Imran Imtiaz)

- mgr/MgrClient: send keepalives on the mgr session ([pr#73344](https://github.com/ceph/ceph/pull/73344), Anthony D'Atri)

- mgr/nfs: default to "none" access type when parsing export json ([pr#75127](https://github.com/ceph/ceph/pull/75127), Venky Shankar)

- mgr/orchestrator: accept device paths that contain colons ([pr#73097](https://github.com/ceph/ceph/pull/73097), Guillaume Abrioux)

- mgr/prometheus: iterate over a copy of the rbd\_stats pool ids ([pr#73157](https://github.com/ceph/ceph/pull/73157), Anthony D'Atri)

- mgr/rbd\_support: fix perf iostat pool-spec to filter by data pool ([pr#73619](https://github.com/ceph/ceph/pull/73619), Dongdong Tao)

- mgr/rook: don't leak a watcher thread per orchestrator call ([pr#71755](https://github.com/ceph/ceph/pull/71755), Kefu Chai)

- mgr/snap\_schedule: do not assume wall clock does not tick ([pr#71751](https://github.com/ceph/ceph/pull/71751), Kefu Chai)

- Mgr: Allow autoscaling for overlapped roots ([pr#70726](https://github.com/ceph/ceph/pull/70726), Eric Zhang)

- mgr: free erased MgrMapCache python objects ([pr#73338](https://github.com/ceph/ceph/pull/73338), Nitzan Mordechai)

- mon,mgr,osd: Add an rgw cap profile ([pr#71318](https://github.com/ceph/ceph/pull/71318), Matthew N. Heler)

- mon/MgrMap: Add active MGR details to structured status output ([pr#72949](https://github.com/ceph/ceph/pull/72949), Prachi Lasurkar)

- mon/OSDMonitor: keep size and bucket target for a pool created in degraded stretch mode ([pr#73121](https://github.com/ceph/ceph/pull/73121), Alex Ainscow)

- mon: do not ack osd new until cephx can auth as osd<span></span>.N ([pr#71969](https://github.com/ceph/ceph/pull/71969), Alexander Indenbaum)

- monitoring/ceph-mixin: scope test queries per dashboard ([pr#73329](https://github.com/ceph/ceph/pull/73329), Kefu Chai)

- nvmeofgw: disable the cross-namespaces-copy(cnc) commands ([pr#71995](https://github.com/ceph/ceph/pull/71995), Leonid Chernin)

- nvmeofgw: stop proposing a new epoch for healthy locations ([pr#72005](https://github.com/ceph/ceph/pull/72005), Leonid Chernin)

- os/bluestore/BlueFS: reserve the log-extension seq before releasing dirty<span></span>.lock ([pr#71594](https://github.com/ceph/ceph/pull/71594), Igor Fedotov, Igro Fedotov, Ming Lei)

- os/bluestore: Re-introduce truncation in `BlueRocksWritableFile.Close()` ([pr#71925](https://github.com/ceph/ceph/pull/71925), Igor Fedotov, Viliam Durina)

- os/bluestore: Skip unconfigured allocators in free-score ([pr#71216](https://github.com/ceph/ceph/pull/71216), Manya Dogra)

- osd/OSDMap: don't abort on float rounding in read balancer ([pr#72027](https://github.com/ceph/ceph/pull/72027), Lumir Sliva)

- osd/PeeringState: stamp last\_clean in pg\_stat\_t, not pg\_history\_t ([pr#72967](https://github.com/ceph/ceph/pull/72967), Shraddha Agrawal)

- osd/PrimaryLogPG: mark omap dirty when copy\_from replaces an object ([pr#73155](https://github.com/ceph/ceph/pull/73155), Alex Ainscow, Matty Williams)

- osd: Ensure append\_delete is called before add\_entry in generate\_transactions ([pr#71894](https://github.com/ceph/ceph/pull/71894), Matty Williams)

- osd: Fix coroutine self-destruction and use-after-free on interval change ([pr#71980](https://github.com/ceph/ceph/pull/71980), Matty Williams)

- osdc: Unlock rwlock before callback in Objecter::op\_post\_split\_op\_complete ([pr#71983](https://github.com/ceph/ceph/pull/71983), Matty Williams)

- pg\_autoscaler: Fix divide by zero edge cases ([pr#72345](https://github.com/ceph/ceph/pull/72345), Eric Zhang)

- pybind/rbd: make encryption\_load2() work for str passphrases ([pr#73620](https://github.com/ceph/ceph/pull/73620), Ilya Dryomov)

- pybind/rbd: reset element count on iterator errors ([pr#71337](https://github.com/ceph/ceph/pull/71337), Ramana Raja)

- python-common/smb: work around socket path length limits for grpc lib ([pr#70854](https://github.com/ceph/ceph/pull/70854), John Mulligan)

- qa/cephadm: fix hardcoded 'sshd' unit name in setup\_ca\_signed\_keys ([pr#71548](https://github.com/ceph/ceph/pull/71548), Redouane Kachach)

- qa/suites/orch/cephadm/osds: filter osd selection by daemon type ([pr#72226](https://github.com/ceph/ceph/pull/72226), Yonatan Zaken)

- qa/suites/orch/cephadm/smb: retry CTDB deleted-node check via workunit ([pr#71862](https://github.com/ceph/ceph/pull/71862), Yael Azulay)

- qa/suites/smoke/basic: ignore expected filesystem teardown warnings ([pr#72847](https://github.com/ceph/ceph/pull/72847), Laura Flores)

- qa/suites/smoke: rbd\_workunit\_suites\_iozone: use the HWE kernel on ubuntu ([pr#74280](https://github.com/ceph/ceph/pull/74280), Yuri Weinstein)

- qa/suites: serialize mgr key rotation in rotate-keys task ([pr#72606](https://github.com/ceph/ceph/pull/72606), Yonatan Zaken)

- qa/tasks/util/chacra: prefer newest ready build ([pr#72298](https://github.com/ceph/ceph/pull/72298), David Galloway)

- qa: fix TEST\_mon\_features persistent feature checks in mon/misc<span></span>.sh ([pr#71695](https://github.com/ceph/ceph/pull/71695), Jaya Prakash)

- qa: stop watchdog/thrashers on teardown ([pr#73453](https://github.com/ceph/ceph/pull/73453), Patrick Donnelly)

- qa: Use mount class in test\_fscrypt to read/write and to compare trees ([pr#70845](https://github.com/ceph/ceph/pull/70845), Christopher Hoffman)

- radosgw-admin: warn before changing quota metadata on secondary zones ([pr#71350](https://github.com/ceph/ceph/pull/71350), Casey Bodley)

- rbd: retain valid iterator when purging snapshots ([pr#73621](https://github.com/ceph/ceph/pull/73621), popododo0720)

- rgw/amqp: check the iterator before dereferencing it ([pr#71747](https://github.com/ceph/ceph/pull/71747), Kefu Chai)

- rgw/lc: don't report a canceled transition as transitioned ([pr#73259](https://github.com/ceph/ceph/pull/73259), Oguzhan Ozmen)

- rgw/multisite: keep the period id when pulling a period from the master ([pr#73447](https://github.com/ceph/ceph/pull/73447), Lumir Sliva)

- rgw/rgw-gap-list: drop the locator from rados ls output ([pr#72631](https://github.com/ceph/ceph/pull/72631), Matthew N. Heler)

- rgw/s3: support BlockedEncryptionTypes in bucket encryption configuration ([pr#72635](https://github.com/ceph/ceph/pull/72635), Matthew N. Heler)

- rgw/testing: allow maven and gradle repos to be specified ([pr#73002](https://github.com/ceph/ceph/pull/73002), J. Eric Ivancich)

- rgw: add radosgw-admin bucket suspend/unsuspend commands ([pr#71105](https://github.com/ceph/ceph/pull/71105), ramin.najarbashi)

- rgw: apply skipped olh updates after multi-object delete ([pr#72632](https://github.com/ceph/ceph/pull/72632), Matthew N. Heler)

- rgw: disable and deprecate s3select ([pr#73108](https://github.com/ceph/ceph/pull/73108), Matthew N. Heler)

- rgw: fix period's sync\_status during failover/failback ([pr#73448](https://github.com/ceph/ceph/pull/73448), Shilpa Jagannath)

- rgw: preserve head mtime in olh\_cancel\_modification() ([pr#73261](https://github.com/ceph/ceph/pull/73261), Oguzhan Ozmen)

- rgw: radoslist stats the olh of a versioned key starting with '\_' ([pr#72691](https://github.com/ceph/ceph/pull/72691), Matthew N. Heler)

- rgw: reject metadata puts where bucket info's layout logs are empty ([pr#73549](https://github.com/ceph/ceph/pull/73549), Yuval Lifshitz, Adam C. Emerson, J. Eric Ivancich)

- rgw: reread the olh head after replaying its log ([pr#72819](https://github.com/ceph/ceph/pull/72819), Matthew N. Heler)

- rgw: stop leaving refcount tags behind on shared tails ([pr#72821](https://github.com/ceph/ceph/pull/72821), Matthew N. Heler)

- rgw: Unbreak Java Tests ([pr#73834](https://github.com/ceph/ceph/pull/73834), Adam C. Emerson)

- rgw: update rpm and debian builds ([pr#70640](https://github.com/ceph/ceph/pull/70640), Kefu Chai, J. Eric Ivancich)

- rgw:remove redundant ls in log message ([pr#73395](https://github.com/ceph/ceph/pull/73395), qiuxinyidian)

- rgw\_file: Return actual error code for extended attribute methods ([pr#72681](https://github.com/ceph/ceph/pull/72681), Vinit Agnihotri)

- SimpleRADOSStriper: ensure all AIO completions are awaited in shrink\_alloc error path ([pr#73250](https://github.com/ceph/ceph/pull/73250), Patrick Donnelly)

- SimpleRADOSStriper: fix incorrect variable usage in allocation growth calculation ([pr#73251](https://github.com/ceph/ceph/pull/73251), Patrick Donnelly)

- src/common/options: add descriptions to mgr messenger throttle options ([pr#73269](https://github.com/ceph/ceph/pull/73269), Anthony D'Atri)

- test/mgr: start the messenger so teardown can drain it ([pr#71781](https://github.com/ceph/ceph/pull/71781), Kefu Chai)

- test/rgw/multisite: replace removed ConfigParser<span></span>.readfp() ([pr#73244](https://github.com/ceph/ceph/pull/73244), Oguzhan Ozmen)

- udev: do not run ceph-rbdnamer on remove events ([pr#73623](https://github.com/ceph/ceph/pull/73623), Stefan Nesiu Bedreag)
