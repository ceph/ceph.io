---
title: "Remove an OSD and Wipe (Zap) Its Disk in One Step"
date: 2027-01-01
author: "Afreen Misbah"
image: "images/ceph-dashboard-wipe-osd-disks-option.png"
meta:
  description: "Delete a Ceph OSD or drain a host and wipe (zap) the disks in the same step. How to free, reuse, or replace an OSD disk from the Ceph Dashboard in Vampire."
tags:
  - "ceph"
  - "dashboard"
  - "osd"
  - "vampire"
---

You delete an OSD, and its disk is free to use again. Except it isn't. The disk still carries the old OSD's layout, so Ceph won't use it until somebody wipes it, or _zaps_ it, as Ceph users say.

In Vampire, that extra step is a checkbox. Select **Wipe OSD disks** when you delete an OSD or drain a host, and the Ceph Dashboard does the rest.

## Free up a disk in three steps

### 1. Select the OSD

Go to **Cluster > OSDs**, select the OSD, and choose **Delete**.

![OSDs page in the Ceph Dashboard with one OSD selected and the Delete action in the toolbar.](images/ceph-dashboard-select-osd-to-delete.png)

### 2. Select "Wipe OSD disks"

Read the warning, type the OSD's ID to confirm, and choose **Delete OSD**.

![Delete OSD dialog open over the OSDs page in the Ceph Dashboard, with Wipe OSD disks selected and a warning that the disks will be wiped.](images/ceph-dashboard-delete-osd-wipe-disks.png)

Your data comes first. Ceph moves it to other OSDs, checks that the OSD is safe to remove, and only then removes it and wipes the disk. This can take a while, and the OSDs page shows the OSD as deleting until it's done.

### 3. Check that the disk is available

Go to **Cluster > Physical disks**. The wiped disk has a check mark under **Available** and no OSD next to it. It's ready for its next job.

![Physical Disks page in the Ceph Dashboard, where the wiped disk is marked as available and the other disks still list their OSDs.](images/ceph-dashboard-physical-disks-available.png)

## Which boxes should I select?

The dialog can also keep the OSD's ID, so that a replacement OSD takes the old one's place.

| You want to…                               | Preserve OSD ID | Wipe OSD disks |
| ------------------------------------------ | --------------- | -------------- |
| Free a healthy disk for something else     | No              | Yes            |
| Rebuild the OSD on the same disk           | Yes             | Yes            |
| Swap a failed disk for a new one           | Yes             | No             |
| Remove the OSD and leave the disk as it is | No              | No             |

## Empty a whole host

Retiring a server? Go to **Cluster > Hosts**, open the host's actions menu, and choose **Start Drain**. Select **Wipe OSD disks** to wipe every OSD disk on it as well.

![Drain Host dialog open over the Hosts page in the Ceph Dashboard, with Wipe OSD disks selected.](images/ceph-dashboard-drain-host-wipe-disks.png)

**Check for failed OSDs first.** A drain removes OSDs that have already failed without waiting for their data to be safe elsewhere. If one of them might hold the last copy of something, don't wipe.

## Good to know

- **The disk may come straight back.** If an OSD service matches the wiped disk, Ceph creates a new OSD on it. That's ideal for a rebuild. If you don't want it, set that service to unmanaged first.
- **It isn't secure erasure.** Wiping clears what Ceph needs to reuse the disk, but it doesn't overwrite every block. Before a disk leaves your data center, use the drive's own secure erase.
- **A removal that never finishes** usually has nowhere to put the data. With three copies on three hosts, draining one leaves no room for the third copy. Add a host first.
- **It's off by default.** Nothing is wiped unless you select the box. You need a cluster managed by cephadm.

## Tell us how it goes

Try it on a test cluster first, then tell us what you think in the [Ceph Dashboard channel](https://ceph-storage.slack.com/archives/C04LJ78F5JT) on Slack. New to Ceph Slack? [Join here](/en/community/connect/).
