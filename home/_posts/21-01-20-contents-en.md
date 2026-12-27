---
layout: post
title: contents
chapter: home
order: 4
---

## Overview of 17 chapters in eight parts

Each chapter has its main lessons and a closing **Chapter Practice** lesson.

## Part I — From C Programs to Machine Instructions · Chapters 00–02

### [Chapter 00: Tools and Observing a System]({{ site.baseurl }}/contents/en/chapter00/)

Linux and Docker environment, from C source to a running process, observing processes with /proc, strace and gdb.

- 00-01 Practice environment: Linux, Docker, RISC-V toolchain
- 00-02 From C source to a running process
- 00-03 Observing processes with /proc, strace and gdb
- 00-04 Chapter Practice

### [Chapter 01: Data Representation]({{ site.baseurl }}/contents/en/chapter01/)

Bits, bytes, endianness, two's complement, overflow, and FP32, FP16, BF16 and FP8 floating point.

- 01-01 Bits, bytes, endianness and reading binary files
- 01-02 Two's complement, overflow and cast bugs
- 01-03 FP32, FP16, BF16, FP8: range, precision, overflow and underflow
- 01-04 Chapter Practice

### [Chapter 02: Machine Code and Assembly]({{ site.baseurl }}/contents/en/chapter02/)

RISC-V and x86-64 ISAs, branches, the stack and function calls, pointers, structs and compiler optimization.

- 02-01 RISC-V ISA: registers, arithmetic, load/store
- 02-02 Branches, loops and comparison with x86-64
- 02-03 Stack, function calls and recursion
- 02-04 Pointers, arrays, structs, alignment and compiler optimization
- 02-05 Chapter Practice

## Part II — The Processor · Chapters 03–04

### [Chapter 03: Pipelining, Branch Prediction and Out-of-Order Execution]({{ site.baseurl }}/contents/en/chapter03/)

Datapath, the 5-stage pipeline, hazards, branch prediction, out-of-order execution and SIMD.

- 03-01 Why an instruction takes several steps: datapath and the 5-stage pipeline
- 03-02 Data and control hazards
- 03-03 Branch prediction
- 03-04 Out-of-order, superscalar and SIMD execution
- 03-05 Chapter Practice

### [Chapter 04: GPUs and Accelerators]({{ site.baseurl }}/contents/en/chapter04/)

SIMT and GPU architecture, the Roofline model, Tensor Cores, systolic arrays and low precision.

- 04-01 Throughput over latency: SIMT and GPU architecture
- 04-02 Roofline model: compute-bound and memory-bound
- 04-03 Tensor Cores, systolic arrays and low precision
- 04-04 Chapter Practice

## Part III — Memory · Chapters 05–06

### [Chapter 05: Caches and the Memory Hierarchy]({{ site.baseurl }}/contents/en/chapter05/)

The CPU–memory speed gap, cache lines, cache organization, tiling, prefetching and false sharing.

- 05-01 The CPU–memory speed gap
- 05-02 Cache lines, locality and traversal order
- 05-03 Cache organization and the three miss types
- 05-04 Tiling, prefetching and false sharing
- 05-05 Chapter Practice

### [Chapter 06: Virtual Memory from the Hardware Side]({{ site.baseurl }}/contents/en/chapter06/)

Per-process address spaces, multi-level page tables and the TLB.

- 06-01 Why each process has its own address space
- 06-02 Multi-level page tables and the TLB
- 06-03 Chapter Practice

## Part IV — The Hardware/OS Boundary · Chapters 07–08

### [Chapter 07: Exceptions, Interrupts and System Calls]({{ site.baseurl }}/contents/en/chapter07/)

Traps and system calls, timer interrupts, signals.

- 07-01 Traps and system calls
- 07-02 Interrupts, timers and transferring control
- 07-03 Signals
- 07-04 Chapter Practice

### [Chapter 08: Processes]({{ site.baseurl }}/contents/en/chapter08/)

fork, exec, wait, pipes, redirection, file descriptors and building a small shell.

- 08-01 fork, exec, wait
- 08-02 Pipes, redirection and file descriptors
- 08-03 Building a small shell
- 08-04 Chapter Practice

## Part V — The OS Kernel and Virtualization · Chapters 09–11

### [Chapter 09: CPU Scheduling]({{ site.baseurl }}/contents/en/chapter09/)

Context switches, scheduling policies, affinity, NUMA and worker processes.

- 09-01 Context switches
- 09-02 Scheduling policies and trade-offs
- 09-03 Affinity, NUMA and worker processes
- 09-04 Chapter Practice

### [Chapter 10: Virtual Memory from the OS Side]({{ site.baseurl }}/contents/en/chapter10/)

malloc, mmap and the page cache, copy-on-write, demand paging, the OOM killer and pinned memory.

- 10-01 Dynamic allocation: malloc, fragmentation, leaks
- 10-02 mmap, page cache and loading large files
- 10-03 Copy-on-write and fork
- 10-04 Demand paging, swap, thrashing and the OOM killer
- 10-05 Pinned memory and device transfers
- 10-06 Chapter Practice

### [Chapter 11: Inside the Kernel with xv6 on RISC-V]({{ site.baseurl }}/contents/en/chapter11/)

Booting xv6 on QEMU, the path of a system call, page tables, context switches and scheduling in xv6.

- 11-01 Booting xv6 on QEMU and the path of a system call
- 11-02 Page tables in xv6
- 11-03 Context switch and scheduling in xv6
- 11-04 Chapter Practice

## Part VI — Concurrency · Chapter 12

### [Chapter 12: Threads, Race Conditions and Synchronization]({{ site.baseurl }}/contents/en/chapter12/)

Threads, race conditions, locks, futexes, condition variables, deadlocks and memory ordering.

- 12-01 Threads and race conditions
- 12-02 Locks, atomic instructions and futexes
- 12-03 Condition variables and producer–consumer queues
- 12-04 Deadlock and lock ordering
- 12-05 Memory models and memory ordering
- 12-06 Chapter Practice

## Part VII — Storage and I/O · Chapter 13

### [Chapter 13: Storage Devices, File Systems and Crash Consistency]({{ site.baseurl }}/contents/en/chapter13/)

HDDs and SSDs, buffering and fsync, inodes and directories, journaling and crash consistency.

- 13-01 HDD, SSD and I/O cost
- 13-02 File descriptors, buffering and fsync
- 13-03 File systems: inodes, directories and the buffer cache
- 13-04 Crash consistency and journaling
- 13-05 Chapter Practice

## Part VIII — Modern Systems · Chapters 14–16

### [Chapter 14: Virtualization and Containers]({{ site.baseurl }}/contents/en/chapter14/)

Virtual machines and hypervisors, namespaces, cgroups, container images and filesystem layers.

- 14-01 Virtual machines and hypervisors
- 14-02 Namespaces
- 14-03 Cgroups: CPU and memory limits
- 14-04 Container images and filesystem layers
- 14-05 Chapter Practice

### [Chapter 15: Performance Measurement and Profiling]({{ site.baseurl }}/contents/en/chapter15/)

Measuring correctly, perf, flame graphs, hardware counters and finding the bottleneck.

- 15-01 Measuring correctly
- 15-02 perf, flame graphs and hardware counters
- 15-03 Finding the bottleneck: CPU, cache, locks, syscalls or I/O
- 15-04 Chapter Practice

### [Chapter 16: Systems Security]({{ site.baseurl }}/contents/en/chapter16/)

Buffer overflows and protections, cache side channels, Spectre, Meltdown and RowHammer.

- 16-01 Buffer overflows and protections
- 16-02 Cache side channels and speculative execution (Spectre, Meltdown)
- 16-03 RowHammer and DRAM reliability
- 16-04 Chapter Practice
