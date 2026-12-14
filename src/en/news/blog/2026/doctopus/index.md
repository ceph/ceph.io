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
changelogs, and SVG images, and its lines are the lines it added plus the
lines it removed there. The developer guide and design documents live
under `doc/dev/`, so the line counts are also split between `doc/dev/`
and the rest of `doc/`. Another line count leaves out diagrams: the
ditaa, Graphviz, and Mermaid blocks in the pages. Anthony's bars and
table row also count his docs PRs that were still open on December 14:
21 to `main` and 177 backports. Here are the top ten by each measure.

![Bar chart of the top docs contributors by merged PRs that changed doc/ in 2026, through December 14: Anthony D'Atri 137 (116 merged and 21 open), Emmanuel Ameh 99, Ville Ojamo 97, Patrick Donnelly 31, Matthew Heler 20, Kefu Chai 18, Shweta Bhosale 14, John Mulligan 12, MoeinTavakoli 11, and Alex Ainscow 10. Includes Anthony D'Atri's 21 docs PRs still open on December 14.](images/top-docs-prs.svg)

![Bar chart of the top docs contributors by lines added plus removed under doc/ in 2026, through December 14: Emmanuel Ameh 22,995, Anthony D'Atri 12,044 (8,915 merged and 3,129 open), Alex Ainscow 11,300, Ville Ojamo 10,788, Patrick Donnelly 1,595, Kotresh HR 1,515, Willem Jan Withagen 1,508, Matthew Heler 1,243, Yuval Lifshitz 1,098, and Shweta Bhosale 1,060. Includes the lines of Anthony D'Atri's 21 docs PRs still open on December 14.](images/top-docs-lines.svg)

![Bar chart of the top docs contributors by lines added plus removed under doc/, not counting diagrams, in 2026, through December 14: Emmanuel Ameh 21,535, Anthony D'Atri 12,029 (8,900 merged and 3,129 open), Alex Ainscow 11,014, Ville Ojamo 10,776, Patrick Donnelly 1,593, Kotresh HR 1,515, Willem Jan Withagen 1,489, Matthew Heler 1,243, Yuval Lifshitz 1,098, and Shweta Bhosale 1,060. Includes the lines of Anthony D'Atri's 21 docs PRs still open on December 14.](images/top-docs-lines-nodiag.svg)

![Bar chart of the top docs contributors by lines added plus removed under doc/, not counting doc/dev/, in 2026, through December 14: Emmanuel Ameh 22,991, Anthony D'Atri 11,629 (8,606 merged and 3,023 open), Ville Ojamo 10,556, Alex Ainscow 3,080, Kotresh HR 1,328, Willem Jan Withagen 1,308, Matthew Heler 1,240, Yuval Lifshitz 1,098, Shweta Bhosale 999, and Ondřej Kukla 888. Includes the lines of Anthony D'Atri's 21 docs PRs still open on December 14.](images/top-docs-lines-user.svg)

![Bar chart of the top docs contributors by lines added plus removed under doc/dev/, in 2026, through December 14: Alex Ainscow 8,220, Matan Breizman 1,015, Patrick Donnelly 1,000, Matty Williams 920, David Galloway 492, Anthony D'Atri 415 (309 merged and 106 open), Zhang Song 333, Venky Shankar 263, Naveen Naidu 252, and Ville Ojamo 232. Includes the lines of Anthony D'Atri's 21 docs PRs still open on December 14.](images/top-docs-lines-dev.svg)

The same numbers, for everyone in any of those top tens:

| Contributor | GitHub | PRs | All lines | Without diagrams | Outside doc/dev/ | In doc/dev/ |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Anthony D'Atri | [anthonyeleven](https://github.com/anthonyeleven) | 137 | 12,044 | 12,029 | 11,629 | 415 |
| Emmanuel Ameh | [eameh-LF](https://github.com/eameh-LF) | 99 | 22,995 | 21,535 | 22,991 | 4 |
| Ville Ojamo | [bluikko](https://github.com/bluikko) | 97 | 10,788 | 10,776 | 10,556 | 232 |
| Patrick Donnelly | [batrick](https://github.com/batrick) | 31 | 1,595 | 1,593 | 595 | 1,000 |
| Matthew Heler | [mheler](https://github.com/mheler) | 20 | 1,243 | 1,243 | 1,240 | 3 |
| Kefu Chai | [tchaikov](https://github.com/tchaikov) | 18 | 808 | 808 | 761 | 47 |
| Shweta Bhosale | [ShwetaBhosale1](https://github.com/ShwetaBhosale1) | 14 | 1,060 | 1,060 | 999 | 61 |
| John Mulligan | [phlogistonjohn](https://github.com/phlogistonjohn) | 12 | 475 | 475 | 475 | 0 |
| MoeinTavakoli | [MoeinTavakoli](https://github.com/MoeinTavakoli) | 11 | 144 | 144 | 144 | 0 |
| Alex Ainscow | [aainscow](https://github.com/aainscow) | 10 | 11,300 | 11,014 | 3,080 | 8,220 |
| Kotresh HR | [kotreshhr](https://github.com/kotreshhr) | 9 | 1,515 | 1,515 | 1,328 | 187 |
| Yuval Lifshitz | [yuvalif](https://github.com/yuvalif) | 7 | 1,098 | 1,098 | 1,098 | 0 |
| David Galloway | [djgalloway](https://github.com/djgalloway) | 7 | 519 | 519 | 27 | 492 |
| Matan Breizman | [Matan-B](https://github.com/Matan-B) | 3 | 1,027 | 1,027 | 12 | 1,015 |
| Matty Williams | [MattyWilliams22](https://github.com/MattyWilliams22) | 2 | 949 | 847 | 29 | 920 |
| Ondřej Kukla | [kuklaondrej](https://github.com/kuklaondrej) | 2 | 888 | 888 | 888 | 0 |
| Zhang Song | [zhscn](https://github.com/zhscn) | 2 | 333 | 333 | 0 | 333 |
| Willem Jan Withagen | [wjwithagen](https://github.com/wjwithagen) | 1 | 1,508 | 1,489 | 1,308 | 200 |
| Venky Shankar | [vshankar](https://github.com/vshankar) | 1 | 263 | 263 | 0 | 263 |
| Naveen Naidu | [Naveenaidu](https://github.com/Naveenaidu) | 1 | 252 | 252 | 0 | 252 |

The two measures tell different stories. Line counts favor big rewrites
and new design documents. PR counts favor the steady work of making one
page better at a time. Both matter, and neither one counts reviews,
which shape the docs as much as the words do.

Docs fixes reach the people running a release only when they're
backported to its branch. From January 1 through December 14, 184
backport PRs that changed the docs merged into the release branches,
from 48 authors: 57 into Umbrella, 68 into Tentacle, 54 into Squid, 4
into Reef, and 1 into Quincy. Anthony's bar also counts his 177 docs
backports that were still open on December 14.

![Bar chart of the top docs contributors by merged backport PRs that changed doc/ in 2026, through December 14: Anthony D'Atri 202 (25 merged and 177 open), Matthew Heler 19, Patrick Donnelly 16, Ville Ojamo 13, Sridhar Seshasayee 10, Nitzan Mordechai 8, Laura Flores 7, Ramin Najjarbashi 6, and Casey Bodley and Ilya Dryomov tied at 5. Includes Anthony D'Atri's 177 docs backport PRs still open on December 14.](images/top-docs-backports.svg)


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
