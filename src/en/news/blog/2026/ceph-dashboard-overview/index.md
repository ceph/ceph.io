---
title: "Ceph Dashboard Overview: Your Cluster at a Glance"
date: 2026-12-31
author: "Afreen Misbah"
image: "images/ceph-dashboard-hero.png"
meta:
  description: "A tour of the Ceph Dashboard Overview page in Umbrella, with screenshots: cluster health, data resiliency, storage capacity, alerts, and performance at a glance."
tags:
  - "ceph"
  - "dashboard"
  - "umbrella"
  - "monitoring"
---

It is 3 AM and your phone buzzes. Something is up with the storage cluster.

You open your laptop and log in to the Dashboard. You don't want forty charts. You want one answer: **can this wait until morning?**

That question shaped the **Overview**, the landing page of the **Ceph Dashboard** in Umbrella and the first thing you see when you log in. Here is how that night goes:

![Animated tour of the Ceph Dashboard Overview page: a healthy cluster turns to Warning, then the health incidents, the Systems tab, the Data resiliency tab, and the placement group states are opened in turn.](images/ceph-dashboard-tour.gif)
_From "something is wrong" to "Ceph is already repairing it" in a few clicks._

Two OSDs are down, the Monitors still have quorum, and Ceph is already restoring the missing replicas. You know what happened, and you know what to look at next.

## Every card answers a question

We started with the questions people ask when they open a storage dashboard, then gave each one a place on the page.

| You ask                          | Look at                            |
| -------------------------------- | ---------------------------------- |
| Is it working?                   | The health headline                |
| What is wrong?                   | Health incidents and system alerts |
| Is my data safe?                 | Data resiliency                    |
| Is it full? When do I need more? | Storage overview                   |
| Is it fast?                      | Performance                        |

On a good day, the page stays calm and tells you so:

![The Ceph Dashboard Overview page on a healthy cluster, with a green Healthy headline, zero system alerts, storage usage, and a seven-day consumption trend.](images/ceph-dashboard-overview-healthy.png)

## Is it working?

The largest word on the page is the one you came for: **Healthy**, **Warning**, or **Critical**.

When something needs attention, a count of health incidents appears right below it. Click it and a side panel lists every active health check with its message. These are the same checks you know from `ceph health`, one click from the headline.

![The Ceph Dashboard Health incidents side panel listing OSD_DOWN, PG_DEGRADED, and BLUESTORE_SLOW_OP_ALERT, each with its message.](images/ceph-dashboard-health-incidents.png)

The **Systems** tab then narrows it down. Monitors, Managers, OSDs, and nodes each get their own status, so you can see which part of the cluster to visit first.

![The Ceph Dashboard Systems tab: Monitors, Managers, and nodes are healthy, while OSDs show 48 in and 46 up.](images/ceph-dashboard-systems.png)

## Is my data safe?

Placement group states are precise and powerful. They also take time to learn, and `active+undersized+degraded` is a lot to decode at 3 AM. The **Data resiliency** tab says it in plain language first:

![The Ceph Dashboard Data resiliency tab reads Restoring data redundancy, with a gauge at 93.46 percent and the degraded and backfilling percentages that are lowering it.](images/ceph-dashboard-resiliency.png)

You get a sentence that says what is going on, a gauge showing the share of placement groups that are active and clean, and the reasons that number is below 100%.

A routine scrub gets its own calm message too: _"Data integrity checks in progress"_, with a note that your data remains safe and accessible.

If you speak fluent PG, nothing is hidden. **See all PGs states** opens the full breakdown, along with client and recovery throughput:

![The Ceph Dashboard Placement groups side panel showing client write, client read, and recovery throughput above a table of every placement group state.](images/ceph-dashboard-pg-states.png)

## Is it full? When do I need more?

Running out of space rarely happens overnight. It creeps up over weeks, which makes it one of the most preventable emergencies in storage, as long as you can see it coming.

![The Ceph Dashboard Storage overview card: 58.3 TiB of 419.1 TiB used, split into block, file system, object, and system metadata, with a seven-day consumption trend.](images/ceph-dashboard-storage.png)

The **Storage overview** card shows:

- **What is using the space**, split into block, file system, object, and system metadata
- **Where it is heading**, with a seven-day consumption trend
- **How fast it is growing**, with average daily consumption and an estimated time until full

Cross the cluster's nearfull ratio and the card tells you. Cross the full ratio and the tag turns red.

![The Ceph Dashboard Storage overview card on a cluster that has crossed its nearfull ratio, with a yellow High storage usage tag.](images/ceph-dashboard-nearfull.png)

## Is anything asking for me?

The **System alerts** card is small on purpose. It shows a total, split into critical and warning. Click either one and you land on the active alerts, already filtered to that severity.

<img src="images/ceph-dashboard-alerts.png" alt="The Ceph Dashboard System alerts card showing five alerts that need attention: two critical and three warning." style="width:360px;max-width:100%;border:1px solid #d3dce4">

## Is it fast?

IOPS, latency, and throughput sit side by side, with reads and writes on the same chart. Zoom from the last five minutes out to the last 30 days.

![The Ceph Dashboard Performance card with IOPS, latency, and throughput charts, each showing reads and writes over the last hour.](images/ceph-dashboard-performance.png)

## A new cluster gets a warm welcome

Empty charts are a strange way to say hello. A cluster with no storage yet now gets a clear next step instead:

![The Ceph Dashboard Overview page on a new cluster: Storage is not configured yet, with an Add storage button.](images/ceph-dashboard-fresh.png)

## Part of a bigger change

The Overview leads with the answer and keeps the detail one click behind it. Umbrella also moves most Dashboard pages to the [Carbon Design System](https://carbondesignsystem.com/), so the experience feels consistent well beyond this first screen.

## Try it tonight

The Overview is the default landing page in Umbrella, so there is nothing to switch on. Already running Umbrella? Ask your cluster where its Dashboard lives:

```bash
ceph mgr services
```

Then log in, and there it is.

Consumption trends, performance charts, and alerts come from Prometheus and Alertmanager, so keep the [monitoring stack](https://docs.ceph.com/en/umbrella/cephadm/services/monitoring/) running to see everything. Health and data resiliency work without it.

Not on Umbrella yet? Start with the [release announcement](/en/news/blog/2026/v21-2-0-umbrella-released/).

## Thank you, and tell us what you think

This page is the work of many hands. Thank you to everyone who built, reviewed, and tested it, and to everyone who told us what they needed to see.

The next version starts with your feedback. What do you check first when something goes wrong? If it isn't on this page, [tell us on the tracker](https://tracker.ceph.com/projects/dashboard/issues/new).

Until then, we hope you see a lot of green. 💚
