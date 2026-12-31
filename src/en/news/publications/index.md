---
layout: content-simple
title: Publications
order: 2
---

# {{ title }}

## Publications About Ceph

Ceph began as research at the Storage Systems Research Centre at the University of California, Santa Cruz, funded by a grant from Lawrence Livermore, Sandia and Los Alamos National Laboratories.

Following the original publication on Ceph, the PhD thesis by Sage Weil, a variety of publications about scalable storage systems have been published.

### Books

- [Ceph Cookbook – Second Edition](https://www.packtpub.com/virtualization-and-cloud/ceph-cookbook-second-edition)
  - Vikhyat Umrao, Michael Hackett, Karan Singh
  - November 2017

* [Learning Ceph, Second Edition](https://www.barnesandnoble.com/w/learning-ceph-second-edition-anthony-datri/1141916233)

  - Anthony D'Atri , Vaibhav Bhembre , Karan Singh
  - Packt Publishing
  - October 2017

* [Ceph 分布式存储实战](https://www.amazon.cn/Ceph-Ceph/dp/B01N4AER2C/ref=tmm_pap_swatch_0)
  - Ceph China Community
  - December 1, 2016

- [Ceph Cookbook](https://www.packtpub.com/virtualization-and-cloud/ceph-cookbook)
  - Karan Singh
  - February 2016

---

### Papers

**The following publications are directly related to the current design of Ceph.**

- [SeaStore: Redesigning Ceph’s Storage Backend for CPU-Efficient NVMe Performance](https://dl.acm.org/doi/10.1145/3828523.3857112)
  - Myoungwon Oh, Yingxin Cheng, Matan Breizman, Josh Durgin
  - Korea Aerospace University, DDN, IBM
  - Proceedings of the 2026 ACM SIGOPS Annual Technical Conference (ATC '26)
  - 2026

- [TiDedup: A New Distributed Deduplication Architecture for Ceph](https://www.usenix.org/system/files/atc23-oh.pdf)
  - Myoungwon Oh, Sungmin Lee, Samuel Just, Young Jin Yu, Duck-Ho Bae, Sage Weil, Sangyeun Cho, Heon Y. Yeom
  - Samsung Electronics Co., IBM, Ceph Foundation, Seoul National University 
  - Proceedings of the 2023 USENIX Annual Technical Conference (ATC '23)
  - 2023

- [Design of Global Data Deduplication for A Scale-out Distributed Storage System](/assets/pdfs/ICDCS_2018_mwoh.pdf)
  - Myoungwon Oh, Sejin Park, Jungyeon Yoon, Sangjae Kim, Kang-won Lee, Sage Weil, Heon Y. Yeom, Myoungsoo Jung
  - SK Telecom, Keimyoung University, Red Hat, Seoul National University, Yonsei University
  - Proceedings of the 2018 IEEE International Conference on Distributed Computing Systems
  - 2018

* [Performance Optimization for All Flash Scale-Out Storage](/assets/pdfs/performance_optimization_for_all_flash_scale-out_storage-SK_Telecom.pdf)
  - Myoungwon Oh, Jugwan Eom, Jungyeon Yoon, Jae Yeun Yun, Seungmin Kim
  - SDS Tech Lab, Storage Tech Lab, SK Telecom
  - Proceedings of the IEEE 2016 Cluster Program
  - September 2016

- [Asynchronous Object Storage with QoS for Scientiﬁc and Commercial Big Data](/assets/pdfs/p7-pdsw13-brim.pdf)
  - Michael J. Brim, David A. Dillow, Sarp Oral, Bradley W. Settlemyer and Feiyi Wang
  - Oak Ridge National Laboratory
  - SC13
  - November, 2013

* [Ceph: Reliable, Scalable, and High-Performance Distributed Storage](/assets/pdfs/weil-thesis.pdf)
  - Sage A. Weil.
  - Ph.D. thesis, University of California, Santa Cruz
  - December, 2007

- [RADOS: A Fast, Scalable, and Reliable Storage Service for Petabyte-scale Storage Clusters](/assets/pdfs/weil-rados-pdsw07.pdf)
  - Sage A. Weil, Andrew W. Leung, Scott A. Brandt, Carlos Maltzahn.
  - Petascale Data Storage Workshop SC07
  - November, 2007

* [Ceph: A Scalable, High-Performance Distributed File System](/assets/pdfs/weil-ceph-osdi06.pdf)
  - Sage Weil, Scott A. Brandt, Ethan L. Miller, Darrell D. E. Long, Carlos Maltzahn
  - Proceedings of the 7th Conference on Operating Systems Design and Implementation (OSDI ’06)
  - November 2006

- [CRUSH: Controlled, Scalable, Decentralized Placement of Replicated Data](/assets/pdfs/weil-crush-sc06.pdf)
  - Sage Weil, Scott A. Brandt, Ethan L. Miller, Carlos Maltzahn
  - Proceedings of SC ’06
  - November 2006

* [Dynamic Metadata Management for Petabyte-Scale File Systems](/assets/pdfs/weil-mds-sc04.pdf)
  - Sage Weil, Kristal Pollack, Scott A. Brandt, Ethan L. Miller
  - Proceedings of the 2004 ACM/IEEE Conference on Supercomputing (SC ’04)
  - November 2004

**The following papers describe aspects of subsystems of Ceph that have not yet been fully designed or integrated.**

- [Scalable Security for Large, High Performance Storage Systems](http://www.ssrc.ucsc.edu/Papers/leung-storagess06.pdf)
  - Andrew Leung, Ethan L. Miller
  - Proceedings of the 2nd ACM Workshop on Storage Security and Survivability (StorageSS 2006)
  - October 2006

* [The Design and Implementation of AQuA: an Adaptive Quality of Service Aware Object-Based Storage Device](https://www.ssrc.ucsc.edu/pub/wu-msst06.html)
  - Joel C. Wu, Scott A. Brandt
  - Proceedings of the 23rd IEEE / 14th NASA Goddard Conference on Mass Storage Systems and Technologies
  - May 2006, pages 209-218

---

### Prior research

- [Secure Capabilities for a Petabyte-Scale Object-Based Distributed File System](http://www.cs.ucsc.edu/%7Eelm/Papers/storagess05.pdf)
  - Christopher Olson, Ethan L. Miller
  - Proceedings of the 2005 ACM Workshop on Storage Security and Survivability (StorageSS 2005)
  - November 2005

* [Disk Infant Mortality in Large Storage Systems](http://www.ssrc.ucsc.edu/Papers/xin-mascots05.pdf)
  - Qin Xin, Thomas Schwarz, Ethan L. Miller
  - Proceedings of the 13th International Symposium on Modeling, Analysis, and Simulation of Computer and Telecommunication Systems (MASCOTS ’05)
  - September 2005

- [Impact of Failure on Interconnection Networks in Large Storage Systems](https://web.archive.org/web/20170706071416/http://www.cse.scu.edu/~tschwarz/Papers/msst05-net.pdf)
  - Qin Xin, Ethan L. Miller, Thomas Schwarz, Darrell D. E. Long
  - Proceedings of the 22nd IEEE / 13th NASA Goddard Conference on Mass Storage Systems and Technologies
  - April 2005

* [OBFS: A File System for Object-Based Storage Devices](https://www.ssrc.ucsc.edu/pub/wang-msst04a.html)
  - Feng Wang, Scott A. Brandt, Ethan L. Miller, Darrell D. E. Long
  - Proceedings of the 21st IEEE / 12th NASA Goddard Conference on Mass Storage Systems and Technologies
  - April 2004, pages 283-300

- [File System Workload Analysis For Large Scientific Computing Applications](https://www.crss.ucsc.edu/pub/wang-msst04b.html)
  - Feng Wang, Qin Xin, Bo Hong, Scott A. Brandt, Ethan L. Miller, Darrell D. E. Long, Tyce T. Mclarty
  - NASA/IEEE Conference on Mass Storage Systems and Technologies (MSST 2004)
  - April 2004, pages 139-152

* [Interconnection Architectures for Petabyte-Scale High-Performance Storage Systems](https://www.crss.ucsc.edu/pub/hospodor-msst04.html)
  - Andy Hospodor, Ethan L. Miller
  - Proceedings of the 21st IEEE / 12th NASA Goddard Conference on Mass Storage Systems and Technologies
  - April 2004, pages 273-281

- [Replication Under Scalable Hashing: A Family of Algorithms for Scalable Decentralized Data Distribution](http://www.ssrc.ucsc.edu/Papers/honicky-ipdps04.pdf)
  - R. J. Honicky, Ethan L. Miller
  - Proceedings of the 18th International Parallel & Distributed Processing Symposium (IPDPS 2004)
  - April 2004

This is a partial selection. A complete list of publications for the project is available on the [SSRC Ceph project web site](https://web.archive.org/web/20190716132034/https://www.ssrc.ucsc.edu/proj/ceph.html).

---

### Related research

- [A Distributed Key-Value Store using Ceph](/assets/pdfs/CawthonKeyValueStore.pdf)
  - Eleanor Cawthon
  - Summer 2012

## New work?

With such academic roots, we are always on the lookout for new research on Ceph or related technology. If you have academic work that you would like to share with the community, please contact us: <community@ceph.io>
