---
title: "What's New in the Ceph Dashboard in Umbrella"
date: 2026-12-31
author: "Afreen Misbah"
image: "images/ceph-dashboard-umbrella-hero.png"
meta:
  description: "What's new in the Ceph Dashboard in Umbrella, with screenshots: a new Overview page, an NVMe/TCP wizard, certificate status, SMB rate limits, and more."
tags:
  - "ceph"
  - "dashboard"
  - "umbrella"
---

The Ceph Dashboard in Umbrella has a new front page, a step-by-step wizard for NVMe/TCP, and a warning before your certificates expire. Here is the short version:

| You want to                               | What is new                                                  |
| ----------------------------------------- | ------------------------------------------------------------ |
| See what is behind the green              | An Overview with health, data resiliency, trends, and alerts |
| Set up block storage over NVMe/TCP        | A subsystem wizard, gateway groups, and detail pages         |
| Catch a certificate before it expires     | Certificate status, details, and alerts                      |
| Stop one share from slowing the others    | Rate limits for SMB shares                                   |
| Check on your object storage              | A redesigned Object overview with multisite sync status      |
| Give people only the access they need     | Better built-in roles and OAuth2 options                     |
| Send metrics and logs where you need them | Prometheus remote write and Grafana Alloy                    |

## More than a green light

Green is good news. The new Overview also shows you what is behind it, and what may need you next:

- **What needs attention?** Active alerts, every failing health check, and a separate status for Monitors, Managers, OSDs, and nodes.
- **Is my data safe?** Data resiliency in plain language, with the reasons whenever it is below 100%.
- **Will I run out of space?** A seven-day consumption trend and an estimated time until full.
- **Is it slowing down?** IOPS, latency, and throughput, from the last five minutes to the last 30 days.

![The Ceph Dashboard Overview page on a healthy cluster, with a green Healthy headline, system alerts, storage usage, and a consumption trend.](images/ceph-dashboard-overview-healthy.png)

Take the full tour in [Ceph Dashboard Overview: Your Cluster at a Glance](/en/news/blog/2026/ceph-dashboard-overview/).

## NVMe/TCP, step by step

One wizard now takes you through a new subsystem: its details, host access, and authentication, with a review before anything is created.

![The host access step of the Ceph Dashboard wizard for creating an NVMe/TCP subsystem, with options to allow all hosts or restrict access to specific hosts.](images/ceph-dashboard-nvme-tcp-subsystem-wizard.png)

- **Gateway groups:** create them in the Dashboard and see the gateways and subsystems in each one.
- **Subsystem pages:** initiators, listeners, namespaces, and performance are together in one place.
- **Hosts:** add them by hand or upload a CSV file, and change a host's key later. The form tells you if you forgot to add one.
- **Namespaces:** pick the subsystem first when you create one, and expand it when you need more space.

Most of this also reached Tentacle in 20.2.2. For a full walkthrough, see [NVMe/TCP Configuration and Management](/en/news/blog/2026/nvmeof/).

## No more surprise certificate expiry

The **Services** page now shows which certificates are valid, expiring soon, or expired. Expand a service to see the issuer and the days remaining.

![The Ceph Dashboard Services page with a Certificate Status column. The NFS certificate has expired, and the expanded Object Gateway service shows a certificate with 12 days remaining.](images/ceph-dashboard-certificates.png)

- **Choose who signs:** let cephadm create and renew the certificate, or upload your own.
- **Cover every bucket address:** add a wildcard entry for Object Gateway buckets served as subdomains.
- **Get told early:** new Prometheus alerts fire when a certificate is about to expire or has expired.

## Rate limits for SMB shares

One large copy job no longer has to slow everyone down. Cap read and write IOPS and bandwidth for each share, or leave a limit at 0 to keep it off.

<img src="images/ceph-dashboard-smb-rate-limiting.png" alt="The Rate limiting section of the Ceph Dashboard SMB share form, with read and write limits for IOPS, bandwidth, and delay." style="width:560px;max-width:100%;border:1px solid #d3dce4">

## Object storage at a glance

The redesigned Object **Overview** starts with your gateways, buckets, users, and capacity, then charts requests, latency, and bandwidth.

Running more than one site? The **Multi-Site Sync Status** card shows whether metadata and data are caught up for each source zone, and when they last synced.

![The Ceph Dashboard Object overview page, with gateway, bucket, and capacity totals, charts for requests, latency, and bandwidth, and a Multi-Site Sync Status card showing metadata and data up to date.](images/ceph-dashboard-object-overview.png)

You can also choose which zones the master zone syncs from, see why a sync status can't be fetched, and manage account roles with simpler forms.

## Access that fits the job

**Built-in roles** now cover the pages each job needs. Pool managers can edit and delete pools, block managers can open the NVMe/TCP page, SMB managers can create SMB clusters, cluster managers can view the CRUSH map, and read-only users can view alert silences.

![The Ceph Dashboard Roles page listing the built-in roles, with the block-manager role expanded to show its permissions, including full access to NVMe/TCP.](images/ceph-dashboard-roles.png)

**OAuth2 single sign-on** has more options. Set the scopes and the allowed email domains right in the service form. The Dashboard also checks that `oauth2-proxy` is running before it turns single sign-on on.

<img src="images/ceph-dashboard-oauth2-sso.png" alt="The Ceph Dashboard form for the oauth2-proxy service, with fields for the OIDC issuer URL, redirect URL, scope, and email domains." style="width:640px;max-width:100%;border:1px solid #d3dce4">

## Monitoring that fits your setup

**Host metrics in Grafana.** A new dashboard, _Ceph - Node Exporter_, shows CPU, memory, disk, and network use for each host in detail.

![The Ceph - Node Exporter dashboard in Grafana, with gauges for CPU, load, memory, and disk above charts for CPU, memory, network traffic, and disk space on one host.](images/ceph-dashboard-node-exporter-grafana.png)

**Easier to find.** Grafana dashboard names now follow one pattern.

**Logs with Grafana Alloy.** Alloy replaces Promtail for centralized logging, and upgrades switch you over.

**Prometheus remote write.** Forward the metrics you choose to another system:

```bash
ceph orch prometheus set-remote-write \
  https://metrics.example.com/api/v1/write \
  ceph_health_status ceph_osd_up
```

## And the smaller things

- **A more consistent look:** notifications, the upgrade page, log viewer, multi-cluster forms, and icons now use the [Carbon Design System](https://carbondesignsystem.com/). So do table filters, on pages such as Upgrade, Configuration, and Alerts.
- **New clusters:** a refreshed welcome page lists what you need before you add storage.
- **NFS:** "exports" are now called "shares", the same word used for SMB.
- **REST API:** set `schedule_level` to schedule RBD snapshots for an image, pool, or cluster, and `clone_by_snap_id` to clone from a group snapshot (21.2.1 or later).

![Small Ceph Dashboard updates: the notification panel, the upgrade page, the welcome page with storage requirements, an error notification, table filters on the upgrade page, and the logs page.](images/ceph-dashboard-umbrella-small-updates.png)

## Step-by-step guides

Want to try something today? Pick a task and follow along:

- [Read your cluster at a glance](/en/news/blog/2026/ceph-dashboard-overview/)
- [Set up NVMe/TCP storage](/en/news/blog/2026/nvmeof/)
- [Move data to cheaper storage with storage class tiering](/en/news/blog/2026/rgw-storage-class-tiering/)
- [Send S3 bucket notifications](/en/news/blog/2026/s3bucket-notification/)
- [Replicate buckets across sites](/en/news/blog/2025/rgw-multisite-sync-policy-dashboard/)
- [Organize users with accounts](/en/news/blog/2025/user-accounts-dashboard/)

## Try it

Already on Umbrella? You have all of this in 21.2.1 and later. Planning an upgrade? Start with the [release announcement](/en/news/blog/2026/v21-2-0-umbrella-released/).

## The people behind it

One release, one team. These are the people who designed, built, reviewed, and tested the Dashboard in Umbrella, together:

<ul style="list-style:none;margin:0 0 1.5rem;padding:0;display:flex;flex-wrap:wrap;gap:.6rem">
<li style="margin:0;padding:0"><a href="https://github.com/aaSharma14" style="display:inline-block;padding:.3rem .9rem;border:1px solid #d3dce4;border-radius:999px;background:#f4f7fa;line-height:1.5">Aashish Sharma</a></li>
<li style="margin:0;padding:0"><a href="https://github.com/abhidesai6" style="display:inline-block;padding:.3rem .9rem;border:1px solid #d3dce4;border-radius:999px;background:#f4f7fa;line-height:1.5">Abhishek Desai</a></li>
<li style="margin:0;padding:0"><a href="https://github.com/afreen23" style="display:inline-block;padding:.3rem .9rem;border:1px solid #d3dce4;border-radius:999px;background:#f4f7fa;line-height:1.5">Afreen Misbah</a></li>
<li style="margin:0;padding:0"><a href="https://github.com/webalexeu" style="display:inline-block;padding:.3rem .9rem;border:1px solid #d3dce4;border-radius:999px;background:#f4f7fa;line-height:1.5">Alexandre Jardon</a></li>
<li style="margin:0;padding:0"><a href="https://github.com/cloudbehl" style="display:inline-block;padding:.3rem .9rem;border:1px solid #d3dce4;border-radius:999px;background:#f4f7fa;line-height:1.5">Ankush Behl</a></li>
<li style="margin:0;padding:0"><a href="https://github.com/Annmool" style="display:inline-block;padding:.3rem .9rem;border:1px solid #d3dce4;border-radius:999px;background:#f4f7fa;line-height:1.5">Annmool</a></li>
<li style="margin:0;padding:0"><a style="display:inline-block;padding:.3rem .9rem;border:1px solid #d3dce4;border-radius:999px;background:#f4f7fa;line-height:1.5;color:inherit">Chandan Kumar</a></li>
<li style="margin:0;padding:0"><a href="https://github.com/devikab25" style="display:inline-block;padding:.3rem .9rem;border:1px solid #d3dce4;border-radius:999px;background:#f4f7fa;line-height:1.5">Devika Babrekar</a></li>
<li style="margin:0;padding:0"><a href="https://github.com/dnyanee1997" style="display:inline-block;padding:.3rem .9rem;border:1px solid #d3dce4;border-radius:999px;background:#f4f7fa;line-height:1.5">Dnyaneshwari Talwekar</a></li>
<li style="margin:0;padding:0"><a href="https://github.com/imran-imtiaz" style="display:inline-block;padding:.3rem .9rem;border:1px solid #d3dce4;border-radius:999px;background:#f4f7fa;line-height:1.5">Imran Imtiaz</a></li>
<li style="margin:0;padding:0"><a href="https://github.com/nizamial09" style="display:inline-block;padding:.3rem .9rem;border:1px solid #d3dce4;border-radius:999px;background:#f4f7fa;line-height:1.5">Nizamudeen A</a></li>
<li style="margin:0;padding:0"><a href="https://github.com/Pegonzal" style="display:inline-block;padding:.3rem .9rem;border:1px solid #d3dce4;border-radius:999px;background:#f4f7fa;line-height:1.5">Pedro Gonzalez Gomez</a></li>
<li style="margin:0;padding:0"><a href="https://github.com/prgoel-code" style="display:inline-block;padding:.3rem .9rem;border:1px solid #d3dce4;border-radius:999px;background:#f4f7fa;line-height:1.5">Prachi Goel</a></li>
<li style="margin:0;padding:0"><a href="https://github.com/pujaoshahu" style="display:inline-block;padding:.3rem .9rem;border:1px solid #d3dce4;border-radius:999px;background:#f4f7fa;line-height:1.5">Puja Shahu</a></li>
<li style="margin:0;padding:0"><a href="https://github.com/sagargopale2233" style="display:inline-block;padding:.3rem .9rem;border:1px solid #d3dce4;border-radius:999px;background:#f4f7fa;line-height:1.5">Sagar Gopale</a></li>
<li style="margin:0;padding:0"><a href="https://github.com/syedali237" style="display:inline-block;padding:.3rem .9rem;border:1px solid #d3dce4;border-radius:999px;background:#f4f7fa;line-height:1.5">Syed Ali Ul Hasan</a></li>
</ul>

Thank you to each of them, and to everyone in the community who reported a bug, tried a build, or shared an idea. The next name here could be yours.

## Come and talk to us

What should we build next? Join the [Ceph Dashboard channel on Slack](https://ceph-storage.slack.com/archives/C04LJ78F5JT) to ask questions and share ideas, or [open a ticket on the tracker](https://tracker.ceph.com/projects/dashboard/issues/new).

New to the Ceph Slack? [Get your invite here](/en/community/connect/) first.
