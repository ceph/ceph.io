---
title: "2026 Ceph Community Engagement Survey: Results"
date: "2026-11-30"
author: "Anthony Middleton"
tags:
  - "survey"
  - "ceph foundation"
  - "documentation"
  - "ceph events"
  - "ai"
  - "governance"
---

Thank you to everyone who completed the 2026 Ceph Community Engagement Survey. It ran from October 12 to November 13, 2026, and collected 72 responses from operators, developers, vendors, 
and students in 20+ industries. This post walks through what you told us and how the Ceph Foundation plans to use it.

Five things stood out:

- **Documentation is still the biggest need.** Two-thirds of respondents (67%) picked improved documentation as the resource that would help them most, and docs are the first place half of you go for help.
- **Newcomers don't know where to start; veterans wait on reviews.** Among people who named a barrier, 6 in 10 with under three years in the community said they don't know where to start. Among 8+ year veterans, 10 of 16 named slow PR feedback.
- **Most of you haven't been to a Ceph event in the past two years.** 61% attended none. Travel, location, and cost are the main reasons. People who did attend rated the experience highly.
- **AI is already part of the workflow.** 78% use AI tools in their Ceph work, mostly for troubleshooting and debugging. 83% want the project to publish a policy on AI-generated contributions.
- **There's real interest in local organizing.** 22 people want to speak at or help organize an event in their area, and another 32 would consider it with clearer planning guidance.

Want to help? There are dozens of open documentation PRs waiting for review on [GitHub](https://github.com/ceph). Reviewing one is a quick way to start contributing.

## Who took the survey

Most respondents run Ceph day-to-day, and many wear more than one hat. 28 respondents described themselves as developers or contributors, and most of them also operate clusters.

<img src="images/respondent-roles.png" alt="Bar chart: Three in four respondents run Ceph clusters. Operator or admin 75% (54), developer or contributor 39% (28), user at an organization 14% (10), vendor or service provider 14% (10), student 3% (2), consultant 3% (2)." width="672" style="max-width:100%; height:auto;" loading="lazy">

*2026 Ceph Community Engagement Survey responses, Oct 12 – Nov 13, 2026.*

The group is experienced. 39% have been involved with Ceph for 8+ years, 19% for 4–7 years, 26% for 1–3 years, and 15% for less than a year. That's close to the 2022 User Survey, where 39% 
had used Ceph for more than five years and 9% for less than one. The newcomer share is up a little this year.

Europe accounts for 57% of responses, the Americas 26%, Asia-Pacific 15%, and the Middle East 1%. Germany, the United States, the Netherlands, France, and the UK were the top five countries 
in 2022, so Europe has stayed the center of gravity.

Cloud and hosting providers are the largest industry group (23 responses), followed by technology vendors and OEMs (13), academic and research institutions (7), government (5), and finance (4).

## What you want from the Foundation

You want the Foundation to lead on technical direction, documentation, and the project's long-term health. Those three areas were each picked by more than half of respondents.

<img src="images/foundation-leadership.png" alt="Bar chart: Roadmap, docs, and sustainability lead the list. Technical direction and roadmap 57%, documentation and onboarding 53%, long-term sustainability and funding 51%, event organization 42%, community growth and engagement 40%, governance and open-source practices 38%, collaboration with industry partners 31%, marketing and public awareness 22%, diversity, equity, and inclusion 11%." width="672" style="max-width:100%; height:auto;" loading="lazy">

*Q: In what areas should the Foundation provide leadership for the community? 72 respondents.*

The same themes came up when we asked about the Foundation's top priority for the next three years. Improving documentation and onboarding led at 51%, followed by strengthening the user and 
contributor community (44%) and supporting long-term sustainability and funding (44%). Kubernetes and cloud-native integration (29%) and enterprise adoption (28%) came next.

Asked which single type of support would help most, respondents split between more events (31%), better documentation and learning resources (28%), and clearer communication of the roadmap 
(18%). Several respondents asked for clearer communication about who works on what and how development priorities are set.

## Documentation is still the top need

Documentation came out on top in almost every question that touched it. 47% named documentation and onboarding as a barrier to adopting or supporting Ceph, and 67% said better docs would 
help them more than anything else on the list.

<img src="images/helpful-resources.png" alt="Bar chart: Two thirds want better documentation. Improved documentation 67%, test infrastructure or lab access 43%, beginner or onboarding guides 40%, video tutorials 22%, mentorship program 19%, office hours with maintainers 14%, internships 10%, translated content 3%." width="672" style="max-width:100%; height:auto;" loading="lazy">

*Q: Which resources would help you most? 72 respondents.*

This isn't new. In the 2022 User Survey, respondents rated the documentation 4.5 out of 5 as a place to look for help, and 65% called it their primary source. They also ranked documentation 
third among their priorities for the project, behind reliability and performance, and it was the most common complaint in the open comments. Four years later, people still rely on the docs 
and still want more from them.

When we asked for the one missing resource you'd use right away, the answers were specific:

- Complete reference docs, with no undocumented features or flags
- An easier way to find known issues and bugs. The tracker has them, but respondents found it hard to search.
- Hardware recommendations and reference architectures for large deployments
- A quick way to run a small test cluster on a laptop or two nodes
- Clearer guides for building Ceph and for the backport and testing process

Work on the first item is already under way: a recent pass through the docs tracker backlog produced dozens of PRs now in review.

## Contributing: what helps and what gets in the way

81% of respondents contributed to Ceph in some way in the past year. The most common contributions were answering questions on Slack and the mailing lists (44%), code (43%), talks or 
blog posts (33%), documentation (32%), and code review (24%).

What holds people back depends on how long they've been around. People in their first few years mostly don't know where to start. Long-time contributors know where to start but 
wait too long for reviews. Codebase complexity affects every group about equally. If that's you, the **#getting-started** channel on the [Ceph Slack](https://join.slack.com/t/ceph-storage/shared_invite/zt-453jwr8e9-wu~QvC0jcH4oZBug3oMgdg) is the place to ask.

<img src="images/contribution-barriers.png" alt="Grouped bar chart: Newcomers need a starting point; veterans need reviews. Less than 1 year: don't know where to start 67%, codebase complexity 33%, slow PR feedback 11%. 1–3 years: 62%, 31%, 23%. 4–7 years: 56%, 44%, 22%. 8+ years: 6%, 38%, 63%." width="672" style="max-width:100%; height:auto;" loading="lazy">

*Q: If you haven't contributed, or would like to contribute more, what's holding you back? Split by how long respondents have been involved with Ceph.*

The write-in answers point to fixes people would use:

- A maintained list of good first issues. The tracker already has a low-hanging-fruit label, but few newcomers know about it.
- A response on every PR, even if the answer is no. One respondent asked that PRs stop "dying in silence."
- Faster account approval on tracker.ceph.com
- A documented, step-by-step path through review, backports, and teuthology testing
- CI that runs on PRs from GitHub forks

Most people find the community welcoming. On a 1–5 scale, 57% rated it 4 or 5 and 11% rated it 1 or 2, for an average of 3.6. People with less than a year in the community gave 
the highest average score (4.0).

## Where people go for help

The documentation is the first stop for half of you. Slack is second, and AI assistants are now a first stop for almost as many people as Slack.

<img src="images/first-stop-for-help.png" alt="Bar chart: Half go to the docs first; AI now ties Slack. Ceph documentation 50% (36), Slack 14% (10), AI tools 13% (9), web search, forums, Reddit, and YouTube 13% (9), mailing lists 6% (4), other 6% (4)." width="672" style="max-width:100%; height:auto;" loading="lazy">

*Q: Where do you go first when you need help with Ceph? Free-text answers grouped. 72 respondents.*

This has shifted since 2022. That year, the User Survey asked people to rate each help resource from 0 to 5. The docs led at 4.5, and the ceph-users mailing list was second at 3.3. 
Slack averaged 0.2 and IRC 0.75, and one respondent said they didn't know Ceph had a Slack. In 2026, Slack is the second most common first stop; mailing lists were named first by 
only 6%, and AI tools didn't appear as an option at all in 2022.

## Events: valued by those who go, out of reach for many

44 of 72 respondents (61%) haven't attended a Ceph event in the past two years. Of those who did, 17 went to Cephalocon in person, 16 to a Ceph Day (London, Raleigh, India, Berlin, 
Zürich, and Seattle were all named), 9 to Ceph Tech Talks, and 6 to local meetups.

The events themselves land well. The 28 people who attended rated their last event 4.4 out of 5 on average, and 25 gave it a 4 or 5. The problem is getting there.

<img src="images/event-barriers.png" alt="Bar chart: Travel and location keep most people home. Travel 52% (23), location 45% (20), cost 41% (18), timing 36% (16), employer approval 14% (6), content not relevant 11% (5)." width="672" style="max-width:100%; height:auto;" loading="lazy">

*Q: If you haven't attended, why not? 44 respondents who attended no Ceph event in the past two years.*

Location came up again when we asked where to hold future Cephalocons. Most answers named Europe. Asia-Pacific respondents asked for India, Singapore, Vietnam, or elsewhere in Asia. 
Several people asked for an event outside the United States, citing travel and visa concerns, while others asked for North American cities like Toronto, Chicago, and Austin.

On content, you want depth. 72% asked for more in-depth technical talks and 68% for operator case studies, well ahead of roadmap updates (35%), hands-on workshops (31%), and beginner 
tracks (25%). Several developers asked for collaborative time instead of more presentations: birds-of-a-feather rooms, hackathons, and dev summits that work as working sessions. Others 
asked for virtual attendance, co-location with other open source events, and earlier announcements so they can plan travel.

The most encouraging number in this section: 22 people want to speak at or help organize a Ceph event in their area, and another 32 said they would, with more detail on the planning process. 
That's 75% of respondents open to local organizing.

## AI in Ceph work

AI tools are already part of how most of you work with Ceph. 44% use them regularly and 33% occasionally. Another 8% tried them and stopped, and 14% have never used them. Among developers and 
contributors, 26 of 28 use AI tools.

The main uses are practical: troubleshooting clusters (63% of all respondents), debugging (51%), learning Ceph (42%), reviewing code (39%), writing code (36%), and writing docs (29%).

Opinions on AI-assisted contributions are split, and the split follows experience with the tools.

<img src="images/ai-contribution-views.png" alt="Grouped bar chart: People who use AI are far more open to AI contributions. Among AI users (56): supportive 46%, neutral 32%, opposed 21%. Among people who never used AI or stopped (16): supportive 6%, neutral 19%, opposed 75%." width="672" style="max-width:100%; height:auto;" loading="lazy">

*Q: How do you feel about AI-assisted contributions to Ceph? (1 = supportive, 5 = opposed), split by Q: Do you use AI tools in your Ceph work? 72 respondents.*

The one thing nearly everyone agrees on: 83% want the project to publish a policy on AI-generated contributions, 14% said maybe, and 3% said no.

The concerns in the comments were consistent:

- **Review burden.** Large, low-quality AI PRs take maintainer time away from real work. One maintainer said they won't review AI-written docs the author hasn't read.
- **Quality.** Storage bugs damage trust, so untested code is a serious risk.
- **Accountability.** A human should understand, test, and stand behind every contribution, and disclose AI use.
- **Licensing.** Several people want clarity on copyright and licensing of generated code.

Some respondents also asked that any policy be practical and supportive, with useful instructions for contributors and agents, and suggested that stronger automated review and CI would 
raise quality for all contributions, AI-assisted or not.

## How 2026 compares with 2022

The [2022 Ceph User Survey](/en/news/blog/2022/ceph-user-survey-results-2022/) and this survey asked different things of different audiences, so treat these comparisons as directional. 
The 2022 survey had 127 respondents and focused on clusters: versions, hardware, services, and telemetry. This year's survey focused on the community and the Foundation.

The biggest difference is who answered. In 2022, 6% of respondents had contributed code and 12% had contributed documentation. This year, it's 43% and 32%.

<img src="images/survey-comparison-2022-2026.png" alt="Grouped bar chart: This year's respondents contribute far more than 2022's. Contributed code: 6% in 2022, 43% in 2026. Contributed documentation: 12% in 2022, 32% in 2026. Attended a Ceph event: 31% in 2022, 39% in 2026." width="672" style="max-width:100%; height:auto;" loading="lazy">

*2022: Ceph User Survey, Q6 participation (112 answered). 2026: contributions in the past year, and events attended in the past two years (72 respondents).*

That doesn't mean the Ceph community suddenly started contributing at seven times the rate. It means this survey reached more of the people who already contribute, which fits its focus. 
Event participation is closer across the two years (31% in 2022, 39% this year), though 2022 asked about participation in general and 2026 asked about the past two years.

What held steady:

- **Experience.** 39% had more than five years with Ceph in 2022. 39% have 8+ years this year.
- **Geography.** Europe was the largest region in both surveys.
- **Documentation.** It was the top help resource and a top complaint in 2022, and it's the top need in 2026.

What changed: Slack went from almost unused as a help channel to the second most common first stop, and AI tools have become a first stop for one in eight respondents.

## What comes next

Your answers point to four places to start:

1. **A maintained good-first-issue list** and faster tracker account approval, so newcomers know where to begin.
2. **A published AI contribution policy** that requires human review, testing, and disclosure, and gives contributors practical guidance.
3. **A documented path through review and backports**, and a way for outside contributors to run the full teuthology suites on their PRs, beyond the automatic checks.
4. **Event programs built for depth**: technical talks, operator case studies, and hands-on working sessions.
5. **Long-time contributors flag small issues**: one-word or one-line fixes—and the getting-started docs page links directly to a search for low-hanging fruit.
   
[Placeholder: add the Foundation and CSC commitments, owners, and timeline here before publishing.]

42 respondents said we can follow up on their feedback, and we will. If you'd like to help with any of the work above, join us on the [Ceph Slack](https://ceph.io/slack) or the mailing lists.

Thank you again to everyone who took the time to answer. This survey shapes what the Foundation works on next year.
