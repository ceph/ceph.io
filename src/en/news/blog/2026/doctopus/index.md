---
title: "Doctopus: The Ceph Documentation Year in Review"
date: "2026-12-15"
author: "Anthony D'Atri"
categories: "community"
image: "images/doctopus.png"
tags:
  - "ceph"
  - "community"
  - "documentation"
---

Meet Dr. Doctopus. He has a lab coat, a mug of soy chai, a red pen, and
an arm for every job the Ceph documentation needs done. He also has
plenty of company: this year 153 people changed the docs. This post is
about what they did, and about how we've been working through a
documentation backlog that dates back to 2014.


## What the docs team does

Ceph's documentation lives with the code in the
[ceph/ceph](https://github.com/ceph/ceph) repository. It is written in
reStructuredText, built with Sphinx, and published at
[docs.ceph.com](https://docs.ceph.com/). Most of it, including the man
pages, is under the top-level `doc/` directory, but the build also pulls
in text from elsewhere in the tree. The descriptions of Ceph's
configuration options are defined in `src/common/options/`, and the API
references for the Python bindings, the orchestrator service specs, and
the librados C API come from comments in the code under `src/`.

Much of what the docs team does happens where you don't see it:

* **Review.** GitHub asks the `doc-writers` team to review every pull
  request that touches `doc/` or an `.rst` file. We check that a change
  is accurate, that it reads clearly to someone who didn't write the
  code, and that it builds.
* **Writing and rewriting.** New features need pages, and old pages
  drift away from what the code does.
* **Triage.** Documentation issues on
  [tracker.ceph.com](https://tracker.ceph.com/) come from users,
  developers, and the docs team itself. Each one needs someone to check
  whether it's still true on `main` and what would fix it.
* **Backports.** A fix on `main` helps people only when it reaches the
  release they run, so docs fixes go to the Umbrella, Tentacle, and
  Squid branches too.
* **The build.** Since November 30, the Read the Docs build fails on
  new warnings, and the docs build has a link check.

In May, [Emmanuel Ameh joined the Ceph Foundation](../from-laminated-pages-to-petabytes/)
as our Technical Writer. Since then he has rebuilt the Start Here
landing page, the Architecture section, the install hubs, and the
manual deployment procedure, and corrected page after page of the
cephadm, RADOS, RBD, and Manager module docs. Ville Ojamo merged 97 docs
PRs this year, a steady stream of fixes and improvements across RADOS,
RGW, cephadm, and the man pages.

Docs are not only the docs team's job, and the developers who build
Ceph write a great deal of them. Alex Ainscow documented the design of
erasure-coded stretch clusters. Yuval Lifshitz documented S3 Vectors
support in RGW. Jamie Pryde documented pool migration. Willem Jan
Withagen updated the FreeBSD and ceph-volume ZFS docs. Patrick Donnelly
kept the governance and release process pages current.


## The year in numbers

From January 1 through December 14, 745 pull requests that changed the
docs merged into `main`, from 153 authors. A PR counts when its merge
changed at least one line under `doc/`, not counting release notes,
changelogs, and SVG images. Anthony's bar also counts his 21 docs PRs
that were still open on December 14.

![Bar chart of the top docs contributors by merged PRs that changed doc/ in 2026, through December 14: Anthony D'Atri 137 (116 merged and 21 open), Emmanuel Ameh 99, Ville Ojamo 97, Patrick Donnelly 31, Matthew Heler 20, Kefu Chai 18, Shweta Bhosale 14, John Mulligan 12, MoeinTavakoli 11, and Alex Ainscow 10. Includes Anthony D'Atri's 21 docs PRs still open on December 14.](images/top-docs-prs.svg)

Writing docs is half the work; reviewing them is the other half. From
January 1 through December 14, 1,911 ceph/ceph PRs with the
`documentation` label were opened, and 169 people reviewed docs PRs
written by someone else. Each bar counts the other people's docs PRs
that person reviewed, not counting bots.

![Bar chart of the top reviewers of other people's docs PRs in 2026, through December 14: Anthony D'Atri 712, Emmanuel Ameh 199, Ville Ojamo 149, Patrick Donnelly 118, Ilya Dryomov 93, Casey Bodley 90, Adam Emerson 73, Yuval Lifshitz 68, Venky Shankar 57, and Kefu Chai 50.](images/top-docs-reviews.svg)

Many docs PRs fix a reported problem. 369 of the 745 merged docs PRs
link a tracker.ceph.com issue, from 97 authors. Counting backports and
PRs still in review too, Anthony's PRs addressed 201 tracker issues
this year.

![Bar chart of the top docs contributors by merged docs PRs into main that link a tracker issue, in 2026, through December 14: Anthony D'Atri 105, Emmanuel Ameh 40, Matthew Heler 19, Shweta Bhosale 14, Kotresh HR 8, Alex Ainscow 6, Ashwin Joshi 6, Ville Ojamo 6, Redouane Kachach 6, and Guillaume Abrioux and Sridhar Seshasayee tied at 5.](images/top-docs-tracker.svg)

Docs fixes reach the people running a release only when they're
backported to its branch. From January 1 through December 14, 184
backport PRs that changed the docs merged into the release branches,
from 48 authors: 57 into Umbrella, 68 into Tentacle, 54 into Squid, 4
into Reef, and 1 into Quincy. Anthony's bar also counts his 177 docs
backports that were still open on December 14.

![Bar chart of the top docs contributors by merged backport PRs that changed doc/ in 2026, through December 14: Anthony D'Atri 202 (25 merged and 177 open), Matthew Heler 19, Patrick Donnelly 16, Ville Ojamo 13, Sridhar Seshasayee 10, Nitzan Mordechai 8, Laura Flores 7, Ramin Najjarbashi 6, and Casey Bodley and Ilya Dryomov tied at 5. Includes Anthony D'Atri's 177 docs backport PRs still open on December 14.](images/top-docs-backports.svg)

Counting every kind of change, not only docs, 1,425 PRs merged into
the release branches from January 1 through December 14, from 129
authors: 339 into Umbrella, 672 into Tentacle, 400 into Squid, 13 into
Reef, and 1 into Quincy.

![Bar chart of the top contributors by merged PRs of any kind into the release branches in 2026, through December 14: Patrick Donnelly 87, Ilya Dryomov 81, Matthew Heler 76, Jos Collin 56, Nitzan Mordechai 55, Casey Bodley 54, Guillaume Abrioux 53, Anthony D'Atri 46, Kefu Chai 36, and Adam Emerson and David Galloway tied at 35.](images/top-release-prs.svg)

The docs aren't the only words people read. 245 PRs merged into
ceph.io, the site this post is on, from 37 authors.

![Bar chart of the top contributors by merged ceph.io PRs in 2026, through December 14: Anthony M 110, Anthony D'Atri 23, Emmanuel Ameh 13, Benjamin Sternthal 10, Jakesquelch 10, Yuri Weinstein 10, Laura Flores 9, Joseph Mundackal 5, and Dan van der Ster and Deepika Upadhyay tied at 4.](images/top-cephio-prs.svg)


## Slicing the pie

In November,
[Slicing the Pie: CRUSH Failure Domains and Your Capacity](../slicing-the-pie/)
showed how a pool's failure domains decide how much of your raw
capacity it can actually use, with a calculator right in the post for
trying your own numbers. That calculator is now part of the docs as
[FD Calc](https://docs.ceph.com/en/latest/rados/operations/fdcalc/),
alongside a rewritten
[PG Calc](https://docs.ceph.com/en/latest/rados/operations/pgcalc/).
Both merged into `main` in November, the Umbrella backport has merged,
and the Tentacle backport is in review.


## Many arms on the backlog

In [Many Arms Make Light Work](../inkwell/), Anthony introduced Inkwell,
an AI skill that handles the mechanics of the Ceph contribution loop:
tracker statuses, pull request conventions, the CI bots, and backports.
Its triage procedure gives each open issue a verdict with evidence:
already done on `main`, about something since removed, a duplicate,
still valid and small, still valid and larger, owned by someone active,
or in need of a developer's input. A person still makes each decision,
one issue at a time, with the evidence in hand.

In October, Inkwell's triage went to work on the Documentation tracker.
The walk began with 215 open issues, the oldest filed in March 2014. As
of December 14, 166 of those 215 are closed, and fixes for 13 more are
in review. Many of the rest belong to someone else already working on
them or need a developer's input. Some answers were a long time coming:
a 2015 request to document `include/xlist.h` is now answered by a merged
PR.

The walk and Anthony's other docs work this year add up to:

* 157 PRs opened against `main`: 127 merged, 26 open, and 4 closed
  without merging.
* 207 backport PRs to carry those changes to Umbrella (103), Tentacle
  (93), and Squid (11): 27 merged, 178 open, and 2 closed.
* 201 tracker issues addressed. 179 are closed, including 66 closed
  because `main` showed the work was already done, the issue no longer
  applied, or it duplicated another. 22 more have a fix merged or in
  review.

Those open PRs need reviewers, and so do many others. Here are
[all open PRs with the documentation label](https://github.com/ceph/ceph/pulls?q=is%3Apr+is%3Aopen+label%3Adocumentation),
and [the ones still waiting for an approval](https://github.com/ceph/ceph/pulls?q=is%3Apr+is%3Aopen+label%3Adocumentation+draft%3Afalse+review%3Arequired).
If one touches a part of Ceph you know, please take a look.


## Join in

Thanks to everyone who wrote, reviewed, and filed issues against the
docs this year, and to the developers who answered "what does this
option actually do?" more times than they would have liked.

If you'd like to help, start with
[Documenting Ceph](https://docs.ceph.com/en/latest/start/documenting-ceph/).
If something in the docs is wrong or missing, file a Documentation
issue on [tracker.ceph.com](https://tracker.ceph.com/), or better yet,
open a pull request. Dr. Doctopus has eight arms, and every one of them
is busy. Yours are welcome too.

Happy holidays, and see you in 2027.
