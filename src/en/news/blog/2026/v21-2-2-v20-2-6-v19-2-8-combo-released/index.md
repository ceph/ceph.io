---
title: "[GHSA-hx7p-2crw-hxhc] Squid v19.2.8, Tentacle v20.2.6 and Umbrella v21.2.2 released"
date: "2026-12-21"
author: "Yuri Weinstein"
tags:
  - "release"
  - "squid"
  - "tentacle"
  - "umbrella"
---

The Ceph project has released Squid 19.2.8, Tentacle 20.2.6 and Umbrella 21.2.2 to fix a security vulnerability in RGW.

This is the eighth minor release in the Squid series.
This is the sixth minor release in the Tentacle series.
This is the second minor release in the Umbrella series.

We recommend that all users update to one of these releases.

## Release Date

December 21, 2026

## Notable Changes

- RGW: These releases contain a fix for a vulnerability in Swift TempURLs in which a user with a write grant could read another user's objects by adding an `X-Copy-From` header. For this to work both URLs needed to be created with `radosgw-admin` and share the anonymous tenant. No admin actions are needed beyond the upgrade. See [GHSA-hx7p-2crw-hxhc](https://github.com/ceph/ceph/security/advisories/GHSA-hx7p-2crw-hxhc).

- Squid 19.2.8 and Tentacle 20.2.6 also contain RPM packaging changes: `ceph.spec.in` no longer supports RHEL 8.

## Changelog

### Squid v19.2.8

- ceph<span></span>.spec<span></span>.in: drop RHEL 8 support and use pkgconfig() when possible ([pr#75346](https://github.com/ceph/ceph/pull/75346), Kefu Chai)

- rgw: disallow temp urls to be used with x-copy-from headers ([pr#75460](https://github.com/ceph/ceph/pull/75460), J<span></span>. Eric Ivancich)

### Tentacle v20.2.6

- ceph<span></span>.spec<span></span>.in: drop RHEL 8 support and use pkgconfig() when possible ([pr#75345](https://github.com/ceph/ceph/pull/75345), Kefu Chai)

- rgw: disallow temp urls to be used with x-copy-from headers ([pr#75403](https://github.com/ceph/ceph/pull/75403), J<span></span>. Eric Ivancich)

### Umbrella v21.2.2

- rgw: disallow temp urls to be used with x-copy-from headers ([pr#75404](https://github.com/ceph/ceph/pull/75404), J<span></span>. Eric Ivancich)
