---
title: "RBD on Erasure Coding: One Pool, Half the Space"
date: 2027-01-01
author: "Afreen Misbah"
image: "images/ceph-dashboard-rbd-one-erasure-coded-pool.png"
meta:
  description: "Run Ceph RBD images on a single erasure-coded pool. See what changed, how much space you save, when to choose it, and how to set it up in the Ceph Dashboard."
tags:
  - "ceph"
  - "dashboard"
  - "erasure coding"
  - "rbd"
  - "vampire"
---

Virtual machine disks usually sit on three full copies. Erasure coding protects them from the same number of failures in about half the space, but it used to need a second, replicated pool on the side.

Not anymore. In Vampire, you can create one erasure-coded pool in the Ceph Dashboard and put your RBD images straight on it.

## Why it took two pools

Erasure coding splits data into chunks and adds coding chunks that can rebuild lost ones. That suits data you write once and rarely change. A block device asks for more:

| RBD needs to…                   | What makes it possible                                                                  | In the Dashboard           |
| ------------------------------- | --------------------------------------------------------------------------------------- | -------------------------- |
| Change data in place            | **EC overwrites**                                                                       | Always on for new EC pools |
| Store metadata next to the data | **EC optimizations**, also called Fast EC, which can hold metadata from Umbrella onward | One checkbox               |

With both in place, the replicated pool is no longer needed.

## What you save

| Layout             | Raw space for 1 TiB of data | Host failures survived | Hosts needed |
| ------------------ | --------------------------- | ---------------------- | ------------ |
| Three replicas     | 3 TiB                       | 2                      | 3            |
| Erasure coding 4+2 | About 1.5 TiB               | 2                      | 6            |
| Erasure coding 6+2 | About 1.33 TiB              | 2                      | 8            |

This assumes one copy or chunk per host. Add one more host than you need, so Ceph has somewhere to rebuild when a host fails.

## Is it fast enough?

Often, yes. In [published tests](/en/news/blog/2025/tentacle-fastec-performance-updates/) on a single server, a 6+2 pool with Fast EC in Tentacle was compared with erasure coding in Squid:

- **Small reads:** 2 to 3 times faster
- **Small writes:** about 2 times faster
- **Mixed reads and writes:** at least 2 times faster

Three replicas are still quicker: in the mixed test, the 6+2 pool reached about half their speed, with less than half the raw space.

**Choose erasure coding** for general virtual machines, large volumes, and anything where capacity costs more than speed. **Stay with replicas** for write-heavy databases and small clusters.

## Set it up in two steps

### 1. Create the pool

Go to **Cluster > Pools** and select **Create**.

1. Enter a name and choose **Erasure**.
2. Select **EC optimizations**.
3. Under **Applications**, choose **Block (RBD)**.
4. Choose an erasure code profile, or select **+** to add one.
5. Create the pool.

![Create Pool form in the Ceph Dashboard, with the Erasure pool type and EC optimizations selected.](images/ceph-dashboard-create-erasure-coded-pool.png)

The Dashboard keeps you on a working setup. If a profile doesn't support EC optimizations, the checkbox is locked and tells you why. With the checkbox selected, new profiles offer only the plugins that work.

### 2. Create the image

Go to **Block > Images** and select **Create**. Your erasure-coded pool is right there in the **Pool** list. Leave **Use a dedicated data pool** clear, and you're done.

![Create Image form in the Ceph Dashboard, with an erasure-coded pool selected as the main pool.](images/ceph-dashboard-create-rbd-image-erasure-coded-pool.png)

Open the pool at any time to check its protection, capacity, and whether EC optimizations are on.

![Overview of an erasure-coded pool in the Ceph Dashboard, showing EC optimizations enabled, capacity, 4 plus 2 data protection, and performance.](images/ceph-dashboard-erasure-coded-pool-overview.png)

## Before you start

- **It's permanent.** EC optimizations can't be turned off for a pool once they're on.
- **New pools gain the most.** You can turn it on for an existing pool, but its stripe unit stays the same. New pools get the recommended 16K automatically, unless your profile or cluster settings say otherwise.
- **Profiles matter.** Use the ISA plugin, or Jerasure with the `reed_sol_van` technique.
- **Want it everywhere?** Set `osd_pool_default_flag_ec_optimizations` to `true` under **Administration > Configuration**, and new erasure-coded pools with a supported profile get it by default.
- **Using CephFS?** Its data can go on an erasure-coded pool too, but its metadata still needs a replicated one.

## Tell us how it goes

Try it on a test cluster first, then share what you find in the [Ceph Dashboard channel](https://ceph-storage.slack.com/archives/C04LJ78F5JT) on Slack. New to Ceph Slack? [Join here](/en/community/connect/).
