---
title: "RGW Storage Class Tiering in the Ceph Dashboard: Local, Cloud S3, and Cloud S3 Glacier"
date: "2026-12-30"
author: "Dnyaneshwari Talwekar"
categories: "rgw"
tags:
  - "ceph"
  - "rgw"
  - "tiering"
  - "storage class"
  - "dashboard"
---

## 1. What’s Tiering & Why Use It?

Tiering moves object data between storage levels based on access patterns, cost, or retention needs. In Ceph RADOS Gateway (RGW), administrators define **where** data can be placed using **storage classes**, and **when** it should move using **tiering** (lifecycle) rules on a bucket.

The Ceph Dashboard brings both together in a single UI workflow—no manual zone configuration or lifecycle JSON files required for common tasks.

The screenshots in this post are from the Ceph `main` branch, which becomes the release after Umbrella. The storage class pages look much the same in Tentacle and Umbrella, but there a bucket's tiering rules are on the **Tiering** tab of its row in **Object > Buckets**, not on the bucket's **Data management** page.

![Tiering tab in a bucket's expanded row under Object > Buckets](images/tieringTabTentacle.png)
*Figure: In Tentacle and Umbrella, tiering rules are on the Tiering tab of the bucket's row*

![Policy-based data archival](images/storageClass.png)
*Figure: Policy-based data archival across storage tiers*

---

## 2. Storage Classes vs Tiering: What and Why

Storage classes and tiering solve different problems. You need **both** to automate data movement.

| | **Storage class** | **Tiering** |
|---|---|---|
| **What it is** | A named destination tier that defines **where** object data is stored | A per-bucket lifecycle rule that defines **when** and **how** objects move to another storage class |
| **Where you configure it** | **Object > Storage class** | **Object > Buckets** → bucket → **Data management** → **Lifecycle** |
| **Scope** | Cluster-wide — available to any bucket in the zone | Bucket-specific — applies only to objects in that bucket |
| **Defines** | Target pool (local) or remote endpoint (cloud) | Transition period (days), destination storage class, and rule scope |
| **Analogy** | Building a shelf (the destination) | Scheduling when items move to that shelf |

**Why configure both?**

1. **Create a storage class first** — RGW needs a defined destination before objects can transition. For example, a `cloud-s3` class points to a remote Ceph cluster or cloud endpoint; a local class points to an on-premises pool.
2. **Then apply tiering** — a bucket rule references that storage class and sets the transition schedule—for example, move objects to `cloudtier` after 30 days.

Without a storage class, there is nowhere for tiered data to go. Without a tiering rule, objects remain on their current class indefinitely even if destinations exist.

---

## 3. Local vs Cloud Storage Classes

When creating a storage class, choose **Local** or **Cloud** depending on where the destination tier lives.

| | **Local storage class** | **Cloud storage class** (`cloud-s3` / `cloud-s3-glacier`) |
|---|---|---|
| **Where data lives** | RADOS pools inside your Ceph cluster | A remote S3-compatible endpoint (another Ceph cluster, public cloud, tape, or Amazon S3 Glacier) |
| **When to use** | Tier between on-premises pools—for example, from a performance pool to a capacity pool | Offload cold or archive data off-site, or tier between two Ceph clusters |
| **Target you define** | **Target data pool** | **Target Region**, **Location constraint**, **Endpoint**, **Access Key**, **Secret Key**, **Target Path**, and **Target storage class** |
| **Data movement** | Within the same cluster | Unidirectional copy to the remote tier |

- **Local** — data stays in the cluster; useful for cost or performance tiering across pools.
- **Cloud S3** (`cloud-s3`) — data moves to a standard S3-compatible remote endpoint.
- **Cloud S3 Glacier** (`cloud-s3-glacier`) — data moves to archive backends (Amazon S3 Glacier or tape) that require a restore step before reads. This is a Ceph tier type, not an AWS Glacier storage class name.

For more details, see [Cloud Transition](https://docs.ceph.com/en/latest/radosgw/cloud-transition/) and [Cloud Restore](https://docs.ceph.com/en/latest/radosgw/cloud-restore/).

For the same tasks with `radosgw-admin` and the S3 API, see [Ceph Object Storage Tiering Enhancements, Part One](/en/news/blog/2025/rgw-tiering-enhancements-part1/), which covers transition, and [Part Two](/en/news/blog/2025/rgw-tiering-enhancements-part2/), which covers restore.

---

## 4. Example: Tiering Between Two Ceph Clusters

The rest of this post follows one example end to end in the Dashboard.

**Goal:** On a **source cluster**, objects in bucket `targetbucket` start on local storage. After 1 day, they transition to a **Cloud S3** storage class that targets a **destination cluster**.

| UI step | What we do in the example |
|---|---|
| **Create a storage class** | Create a **Cloud S3** class named for the remote tier |
| **Define the target** | Set the destination cluster endpoint, credentials, and **Target Path** |
| **Create a lifecycle policy** | Create `targetbucket`, upload `test.txt`, open its **Lifecycle** tab |
| **Select a transition and apply** | Rule `testrule`: transition to the cloud storage class after **1** day |

---

## 5. Dashboard Workflow

### Step 1: Create a Storage Class

Navigate to **Object > Storage class** and click **Create**.

![Storage class list](images/storageClassLanding.png)
*Figure: Storage class list — Step 1, start here*

Select the storage class **Type** and enter **Zone Group Name**, **Zone**, and **Name**:

- **Local** — on-premises RADOS pool within the cluster.
- **Cloud S3** — S3-compatible remote endpoint (`cloud-s3` tier type).
- **Cloud S3 Glacier** — archive backends (`cloud-s3-glacier` tier type).

In our example, select **Cloud S3** to tier data to the destination cluster.

---

### Step 2: Define the Target

This step completes the storage class form by defining **where** tiered objects are stored.

**Local storage class** — select the **Target data pool**:

![Create Storage Class form for a Local class](images/localStorageCreate.png)
*Figure: Local storage class — define target data pool*

**Cloud S3 storage class** — enter the destination cluster details:

- **Target Region**, **Target Endpoint**, **Target Access Key**, **Target Secret Key**
- **Target Path** — remote bucket where tiered objects land
- **Location constraint** (optional) — region used when RGW creates the target bucket on the remote S3 endpoint. For AWS, set this only if the region is other than US East (`us-east-1`); for example, `eu-north-1`.
- **Target storage class** (optional) — storage class objects are placed into on the remote endpoint (for example, `STANDARD`, `STANDARD_IA`, or `GLACIER`). If empty, the remote endpoint default is used (typically `STANDARD`).

![Create Storage Class form for a Cloud S3 class](images/cloudS3.png)
*Figure: Cloud S3 storage class — define cloud target (our example)*

Optional settings on cloud storage classes fall into two groups:

- **Transition**: **Head Object (Stub File)** keeps each object's metadata on the source cluster after its data moves to the cloud tier. The multipart and ACL mapping settings under **Advanced**, below, also apply to transition.
- **Restore**: **Allow Read Through**, **ReadThrough Restore Days**, and **Restore Storage Class** control how objects come back from the cloud tier. Transition doesn't use them. See [Cloud Restore](https://docs.ceph.com/en/latest/radosgw/cloud-restore/).

**Cloud S3 Glacier** adds two more restore settings, **Glacier Restore Tier Type** and **Glacier Restore Days**:

![Cloud S3 - Glacier restore configuration fields](images/glacierStorageClass.png)
*Figure: Cloud S3 Glacier — archive restore settings*

Expand **Advanced** for multipart transition and ACL mapping on cloud classes:

![Advanced section of the storage class form](images/advancedSection.png)
*Figure: Advanced settings — multipart and ACL mapping*

Click **Create Storage Class**. The new class appears in the list:

![Storage class list](images/storageClassLanding.png)
![Details of the new storage class](images/StorageClassDetail.png)
*Figure: Storage class created — ready to use in tiering rules*

---

### Step 3: Create a Lifecycle Policy

Tiering rules apply to a **bucket**. Create the bucket, upload objects, then open the bucket's **Lifecycle** tab to manage its lifecycle policy.

**Create the bucket** under **Object > Buckets**:

![Create Bucket form for targetbucket](images/BucketCreate.png)
*Figure: Create bucket `targetbucket`*

**Upload objects** to the source cluster before applying tiering rules:

```
aws configure
aws s3 cp test.txt s3://targetbucket/test.txt --endpoint-url http://<source-rgw-endpoint>
aws s3 ls s3://targetbucket/ --endpoint-url http://<source-rgw-endpoint>
```

![Uploading test.txt to targetbucket](images/ObjectplacementInBucket.png)
*Figure: Upload `test.txt` to `targetbucket` on the source cluster*

Confirm the object count in the Dashboard:

![Bucket list showing one object in targetbucket](images/bucketList.png)
*Figure: Bucket list shows 1 object in `targetbucket`*

**Open the Lifecycle tab**: on the bucket's **Data management** page, select **Lifecycle**. Its **Tiering Configuration** section is where tiering rules are managed:

![Lifecycle tab of targetbucket with an empty Tiering Configuration table](images/TieringTab.png)
*Figure: Lifecycle tab — ready to add a tiering rule*

---

### Step 4: Select a Transition and Apply

Click **Create** in the **Tiering Configuration** section and define the transition rule:

- **Rule name** — for example, `testrule`
- **Storage class** — the class created in Step 1 (named `glacierstorageclass` in these screenshots)
- **Number of days** — for example, `1` (objects transition after one day)
- **Scope** — all objects in the bucket, or filtered by prefix/tags
- **Status** — **Enabled**

![Create Tiering configuration dialog](images/CreateTiering.png)
*Figure: Create tiering rule — select transition and apply*

Click **Create** to apply the rule.

The **Lifecycle** tab under **Data management** shows the applied policy—the lifecycle JSON, the **Tiering Configuration** table, and the processing status:

![Lifecycle tab showing the lifecycle JSON, the PROCESSING status, and the tiering rule](images/LifecycleTab.png)
*Figure: Lifecycle tab — tiering rule applied with PROCESSING status*

To change or remove the rule later, use **Edit** or **Delete**:

![Edit and Delete actions for a tiering rule](images/EditTiering.png)
*Figure: Edit or delete tiering configuration*

**Monitor lifecycle status** on the same tab:

| Status | Meaning |
|---|---|
| **UNINITIAL** | Rule is saved; lifecycle processing has not run yet |
| **PROCESSING** | RGW is evaluating and transitioning objects |
| **COMPLETED** | Transition finished for eligible objects |

The status badge appears on the **Lifecycle** tab alongside the tiering rule details.

**Test quickly in a lab** by setting `rgw_lc_debug_interval` to **60** under **Administration > Configuration** (each day in the rule = 60 seconds), then restart the RGW service. `ceph orch ls rgw` shows its full name:

```
ceph orch ls rgw
ceph orch restart rgw.<service_id>
```

**Important:** Use `rgw_lc_debug_interval` only for testing. Reset it when done.

![Setting rgw_lc_debug_interval under Administration > Configuration](images/debug_interval.png)
*Figure: Accelerate lifecycle for lab testing*

When status is **COMPLETED**, verify on the source cluster that the object storage class reflects the destination tier. If **Head Object (Stub File)** is enabled, the object may show size `0` while metadata remains locally.

---

## 6. Dashboard Highlights

- **Storage class + tiering**: Define destinations cluster-wide, then apply per-bucket transition rules.
- **Four-step UI flow**: Create storage class → Define target → Create lifecycle policy → Select transition and apply.
- **Local and cloud tiers**: **Local**, **Cloud S3**, and **Cloud S3 Glacier** from **Object > Storage class**.
- **Lifecycle visibility**: Track **UNINITIAL**, **PROCESSING**, and **COMPLETED** on the bucket's **Lifecycle** tab.
- **Restore and ACL options**: Read-through, restore settings, multipart transition, and ACL mapping on cloud storage classes.
- **Remote placement options**: **Location constraint** and **Target storage class** on Cloud S3 and Cloud S3 Glacier forms, for non-default AWS regions and remote storage classes.

---

## Conclusion

RGW tiering in the Dashboard uses two layers: **storage classes** define where data can go, and **tiering rules** define when objects move there. Configure the storage class and target first under **Object > Storage class**, then create a bucket, upload objects, and apply a transition rule from the bucket's **Lifecycle** tab.

In our example, objects in `targetbucket` on the source cluster transition to a cloud storage class on the destination cluster after the configured number of days—with full status visibility from **UNINITIAL** through **COMPLETED**.
