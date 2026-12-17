---
layout: content-simple
title: Board meeting summaries
order: 6
---

# {{ title }}

The Ceph Foundation Governing Board meets regularly to discuss Foundation activities, the status of the Ceph project, and overall strategy. Since December 2026, the Board publishes a written summary of each meeting, covering the topics discussed and the resolutions adopted. Summaries are reviewed by the Governing Board before publication.

To learn more about the Board and its responsibilities, see [About the foundation](../about/). For the technical governance of the Ceph project, see the [Ceph governance documentation](https://docs.ceph.com/en/latest/governance/).

## Summaries

<ul>
{%- for item in collections.all | reverse %}
  {%- if item.url | startsWith('/' + locale + '/foundation/board-meetings/') and item.url != page.url %}
  <li><a href="{{ item.url | url }}">{{ item.data.title }}</a></li>
  {%- endif %}
{%- endfor %}
</ul>
