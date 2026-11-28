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
plenty of company: this year 142 people changed the docs. This post is
about what they did, and about how we've been working through a
documentation backlog that dates back to 2014.


## What the docs team does

Ceph's documentation lives with the code, under `doc/` in the
[ceph/ceph](https://github.com/ceph/ceph) repository. It is written in
reStructuredText, built with Sphinx, and published at
[docs.ceph.com](https://docs.ceph.com/). The man pages come from the
same tree, and so do the descriptions of Ceph's configuration options,
which are defined in `src/common/options/` and rendered into the docs.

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
* **The build.** Two open PRs will make the Read the Docs build fail on
  new warnings and add a link check to the docs build.

In May, [Emmanuel Ameh joined the Ceph Foundation](../from-laminated-pages-to-petabytes/)
as our Technical Writer. Since then he has rebuilt the Start Here
landing page, the Architecture section, the install hubs, and the
manual deployment procedure, and corrected page after page of the
cephadm, RADOS, RBD, and Manager module docs. Ville Ojamo merged more
docs PRs than anyone else this year, a steady stream of fixes and
improvements across RADOS, RGW, cephadm, and the man pages.

Docs are not only the docs team's job, and the developers who build
Ceph write a great deal of them. Alex Ainscow documented the design of
erasure-coded stretch clusters. Yuval Lifshitz documented S3 Vectors
support in RGW. Jamie Pryde documented pool migration. Willem Jan
Withagen updated the FreeBSD and ceph-volume ZFS docs. Patrick Donnelly
kept the governance and release process pages current.


## The year in numbers

From January 1 through November 27, 612 pull requests that changed the
docs merged into `main`, from 142 authors. A PR counts when its merge
changed at least one line under `doc/`, not counting release notes,
changelogs, and SVG images, and its lines are the lines it added plus the
lines it removed there. Here are the top ten by each measure.

![Bar chart of the top docs contributors by merged PRs that changed doc/ in 2026, through November 27: Ville Ojamo 96, Emmanuel Ameh 79, Anthony D'Atri 52, Patrick Donnelly 29, Matthew Heler 19, Kefu Chai 17, Shweta Bhosale 14, John Mulligan 12, Kotresh HR 9, and Alex Ainscow and Gabriel Benhanokh tied at 8.](images/top-docs-prs.svg)

![Bar chart of the top docs contributors by lines added plus removed under doc/ in 2026, through November 27: Emmanuel Ameh 19,262, Alex Ainscow 10,884, Ville Ojamo 10,784, Anthony D'Atri 4,419, Kotresh HR 1,515, Willem Jan Withagen 1,508, Patrick Donnelly 1,251, Matthew Heler 1,218, Yuval Lifshitz 1,098, and Shweta Bhosale 1,060.](images/top-docs-lines.svg)

The same numbers, for everyone in either top ten:

| Contributor | GitHub | PRs merged | Lines changed |
| --- | --- | ---: | ---: |
| Ville Ojamo | [bluikko](https://github.com/bluikko) | 96 | 10,784 |
| Emmanuel Ameh | [eameh-LF](https://github.com/eameh-LF) | 79 | 19,262 |
| Anthony D'Atri | [anthonyeleven](https://github.com/anthonyeleven) | 52 | 4,419 |
| Patrick Donnelly | [batrick](https://github.com/batrick) | 29 | 1,251 |
| Matthew Heler | [mheler](https://github.com/mheler) | 19 | 1,218 |
| Kefu Chai | [tchaikov](https://github.com/tchaikov) | 17 | 798 |
| Shweta Bhosale | [ShwetaBhosale1](https://github.com/ShwetaBhosale1) | 14 | 1,060 |
| John Mulligan | [phlogistonjohn](https://github.com/phlogistonjohn) | 12 | 475 |
| Kotresh HR | [kotreshhr](https://github.com/kotreshhr) | 9 | 1,515 |
| Alex Ainscow | [aainscow](https://github.com/aainscow) | 8 | 10,884 |
| Gabriel Benhanokh | [benhanokh](https://github.com/benhanokh) | 8 | 381 |
| Yuval Lifshitz | [yuvalif](https://github.com/yuvalif) | 7 | 1,098 |
| Willem Jan Withagen | [wjwithagen](https://github.com/wjwithagen) | 1 | 1,508 |

The two measures tell different stories. Line counts favor big rewrites
and new design documents. PR counts favor the steady work of making one
page better at a time. Both matter, and neither one counts reviews,
which shape the docs as much as the words do.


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

In [Many Arms Make Light Work](../inkwell/), I introduced Inkwell, an AI
skill that handles the mechanics of the Ceph contribution loop: tracker
statuses, pull request conventions, the CI bots, and backports. Its
triage procedure gives each open issue a verdict with evidence: already
done on `main`, about something since removed, a duplicate, still valid
and small, still valid and larger, owned by someone active, or in need
of a developer's input. Then I decide what to do one issue at a time,
with the evidence in front of me.

In October I started walking the Documentation tracker. The walk began
with 215 open issues, the oldest filed in March 2014. As of November 28,
109 of those 215 are closed, and fixes for 66 more are in review. Many of
the rest belong to someone else already working on them or need a
developer's input. Some answers were a long time coming: a 2015 request
to document `include/xlist.h` is now answered by a merged PR.

Across the year, counting both my standalone docs work and the PRs that
came out of the walk:

* I opened 140 PRs against `main`. 62 have merged, 74 are open, and 4
  were closed without merging.
* I opened 88 backport PRs to carry those changes to Umbrella (41),
  Tentacle (36), and Squid (11). 26 have merged, 60 are open, and 2
  were closed.
* Those PRs and the triage addressed 188 tracker issues. 115 are
  closed, including 66 that I closed because `main` showed the work was
  already done, the issue no longer applied, or it duplicated another.
  73 more have a fix merged or in review.

Those open PRs need reviewers. If one touches a part of Ceph you know,
please take a look.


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
