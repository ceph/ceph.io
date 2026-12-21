---
title: "Ceph Q4 2026 Newsletter"
date: "2026-12-22"
author: "Anthony Middleton"
image: "images/newsletter-header.png"
tags:
  - "community"
  - "governance"
  - "ceph events"
---

Q4 brought a new Foundation Chair, a new Platinum member, two well-attended Ceph Days, and the results of our first Community 
Engagement Survey. Below you'll find the highlights, a summary of the latest CSC and Board meeting, and what to expect from 
the Foundation in 2027. If you have an idea for a Ceph event or project that needs funding, submit a request. We want to hear 
from you.

## In This Issue

- [Steven Umbehocker Named Ceph Foundation Chair](#new-chair)
- [CSC and Foundation Board Meeting Summary](#board-meeting)
- [The First Ceph AI Summit](#ai-summit)
- [Community Calendar Moves to LFX in 2027](#lfx-calendar)
- [Ceph Events: Chicago and Zürich](#ceph-days)
- [Community Engagement Survey Results](#survey-results)
- [What to Expect in 2027](#looking-ahead)
- [Happy Holidays from the Ceph Foundation](#happy-holidays)

---

<a id="new-chair"></a>

## Steven Umbehocker Named Ceph Foundation Chair

Steven Umbehocker, CEO of OSNEXUS, is the new Chair of the Ceph Foundation Governing Board.

Many of you already know Steven. OSNEXUS has built Ceph into its QuantaStor platform since 2014 and joined the Ceph Foundation 
in 2021. Steven has been part of the community for years and most recently spoke at Ceph Days Chicago 2026 on choosing the right 
durability settings when designing Ceph clusters.

As Chair, Steven will lead the Governing Board as it works with the CSC on funding, events, and the long-term health of the project. 
Steven said, "We're entering a new period of innovation and collaboration in the Ceph community that's going to make 2027 an exciting 
year. Thank you to all of our users, developers and community members for your participation and contributions; you are what makes 
Ceph special. On behalf of the Board, I'd also like to share a special thanks to Matt Leonard for his leadership as Chair over the 
last two years."

---

<a id="board-meeting"></a>

## CSC and Foundation Board Meeting Summary

The CSC and Foundation Board met on Monday, Dec. 14. Most of the discussion covered how AI tools fit into Ceph development.

**AI tools in code review.** CSC and Board members supported using AI tools to help with code reviews and testing. One CSC member 
raised concerns about cost and accuracy: in their experience, about a third of AI-generated review feedback was wrong, and the 
tools lack Ceph-specific knowledge. The groups agreed that AI can help reviewers, but people must remain responsible for code 
quality and understand the system's constraints.

**AI policy.** The CSC has been working on AI policies for the project and scheduled an AI summit later that week to work through 
open questions; see the [next section](#ai-summit) for details. The group also noted the need to settle differing views within the 
project and improve how new ideas move forward, so Ceph stays competitive in storage. This matches what we heard in the [Community Engagement Survey](#survey-results), 
where 83% of respondents asked for a published AI contribution policy.

### Key Takeaways

- AI tools can support code review, but human reviewers remain responsible for what gets merged.
- The CSC is shaping the project's AI contribution policy, with input from this month's AI summit.

---

<a id="ai-summit"></a>

## The First Ceph AI Summit

Ceph held its first AI Summit this month. Contributors shared how they use AI tools in their Ceph work today, then started setting 
ground rules for using those tools on the project.

### How contributors use AI tools today

- Claude Code to catch his own mistakes, triage issues, and write test coverage
- Claude to check RFEs and bug reports against the codebase, automate documentation tasks, and run cluster tests
- Claude Code and GitHub Agentic Workflows for automated code review in Rook
- Formal models in P for RGW, plus OctoStrange, a tool that finds defects in PRs
- Claude to build specifications and executable model checkers, one step at a time
- A Rust development setup where a manager agent coordinates sub-agents
- Claude CLI for debugging, research, and checking formal proofs
- QA Triage, a Claude plugin for to-do lists, a job queuing tool for faster test cycles, and vstart chaos testing to find bugs

### Ground rules for working together

The group agreed that a PR's size matters less than whether reviewers can follow it. AI-generated PRs should read as a clear story, 
with well-organized commits.

Some questions are still open:

- Should the project keep one shared agents.md file, or should each developer tune their own agents?
- How should contributors handle token limits? Better developer documentation would help both people and agents.
- Should maintainers rework PRs from newer contributors?
- Should AI agents reply directly to human reviewers? Some participants strongly opposed this.

### Next steps

- Participants will send PRs to the developer guide to improve instructions for both people and AI agents.
- Topics for the next AI Summit are being collected on the [meeting pad](https://pad.ceph.com/p/ai-summit). Have a question or practice to share? Add it there.

[Watch the full summit here](https://youtu.be/LelYC0EOoQU).

---

<a id="lfx-calendar"></a>

## Community Calendar Moves to LFX in 2027

Starting in 2027, the Ceph Community calendar will move from Google Calendar to the LFX calendar. We will no longer point the community 
to the Google calendar.

The LFX calendar gives us better data on meetings and attendance, helping us understand how the community participates and where to 
allocate resources. All recurring Ceph meetings will be listed there.

Bookmark the new calendar: [Ceph Foundation LFX Calendar](https://zoom-lfx.platform.linuxfoundation.org/meetings/cephfoundation?view=week&depth=1).

---

<a id="ceph-days"></a>

## Ceph Events: Chicago and Zürich

Ceph Days continued to bring operators, developers, and users together this quarter.

- [Ceph Days Chicago](/en/community/events/2026/ceph-days-chicago/): 70 attendees. [View the recordings](https://www.youtube.com/playlist?list=PLJcNheMsQh3E).
- [Ceph Days Zürich](/en/community/events/2026/ceph-days-zurich/): 105 attendees. [View the recordings](https://www.youtube.com/playlist?list=PLMUuMXyWMy4k).

Thank you to the speakers, sponsors, and local organizers who made both events happen. Slides and recordings are posted on each event's 
page on the [ceph.io events page](/en/community/events/) as they become available. Want to bring a Ceph Day to your city? See the [Ceph Days Planning Guide](/assets/pdfs/ceph-events-planning-guide.pdf) 
or reach out to the Foundation.

---

<a id="survey-results"></a>

## Community Engagement Survey Results

The 2026 Ceph Community Engagement Survey ran from October 12 to November 13 and drew 72 responses from operators, developers, vendors, 
and students across more than 20 industries.

What we learned:

- **Documentation is the top need.** 67% said better docs would help them most.
- **Newcomers and veterans hit different walls.** Newer members often don't know where to start. Long-time contributors pointed to slow PR feedback.
- **Most people haven't attended a Ceph event recently.** 61% had not attended in the past two years, mainly because of travel and cost. Those who did rated their events 4.4 out of 5.
- **AI tools are common.** 78% use AI tools in their Ceph work, and 83% want the project to publish a policy on AI-assisted contributions.
- **The community is active.** 81% contributed in the past year, and 22 people want to speak at or organize a local event.

These results will shape our 2027 plans, from documentation work to a clearer path for new contributors. Read the full results on 
the [Ceph blog](/en/news/blog/2026/Ceph-Engagement-Survey/).

---

<a id="looking-ahead"></a>

## What to Expect in 2027

- **Ceph Fundamentals video series:** A short video series covering Ceph's core components, built for newcomers and anyone who wants a refresher.
- **Quarterly Docubetter meetings:** Documentation was the top request in the survey. Docubetter meetings will now run every quarter. Bring your ideas, questions, and fixes.
- **New ceph.io layout:** A refreshed ceph.io that makes it easier to find what you need, whether you're a user, a developer, or new to the community.

---

<a id="happy-holidays"></a>

## Happy Holidays from the Ceph Foundation

Thank you for everything you gave to Ceph this year.

In 2026, Ceph developers shipped the Ceph v21.2.0 Umbrella release; the Foundation moved the Ceph trademark to the Linux Foundation; 
the community held Ceph Days in Seattle, Korea, Chicago, and Zürich; we ran a productive Ceph Developer Summit; and the Foundation 
began posting Board meeting [recordings](https://www.youtube.com/playlist?list=PLRSaZR21yGac) on YouTube and later switched to [notes](/en/foundation/board-meetings/) 
shared on ceph.io. Behind all of that are the people who write code, review PRs, answer questions on Slack and the mailing lists, 
improve the docs, give talks, and organize events. Ceph runs on that work, and we could not have done this much without you.

We wish you and your families a safe and happy holiday season. The Ceph Foundation is excited for what's coming in 2027. Stay 
involved with us by joining a meeting on the new LFX calendar, coming to a Docubetter session, proposing a talk at a Ceph Day, or 
picking up a first issue.

We look forward to working with you next year.
