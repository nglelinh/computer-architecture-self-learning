---
layout: post
title: introduction
order: 3
chapter: home
---

# Computer Architecture and Operating Systems

When a C program runs slowly, hangs, is "Killed", or loses data after a power failure, the cause is often not a wrong algorithm. It is how the CPU executes instructions, how data moves through caches and memory, or how the operating system manages processes, memory and devices. The course explains these mechanisms through practical problems, and every lesson comes with an experiment to run and measure.

The course goes from machine code and assembly, pipelines, caches and virtual memory, through the boundary between hardware and the operating system, to processes, scheduling, the xv6 kernel on RISC-V, threads and synchronization, file systems, containers, performance profiling and systems security. Practice uses C, RISC-V and x86-64 assembly, and the tools `objdump`, `gdb`, `perf`, `strace`, `valgrind`, `/proc`, QEMU and Docker.

## Prerequisites

- C: pointers, arrays, structs.
- Basic use of a Linux terminal.
- Basic discrete mathematics.

## Structure

The course has 17 chapters, from Chapter 00 to Chapter 16, in eight parts. Each chapter has its main lessons and a closing **Chapter Practice** lesson. The hands-on track has 10 labs, from bit manipulation to profiling a training-like workload inside a container.

## Interactive Hardware Explorer

The **[Hardware Explorer]({{ site.baseurl }}/explore/)** provides a two-pane zoomable diagram (in Vietnamese) from a complete computer, a 9-step boot sequence, motherboard, CPU, GPU, RAM/Cache and SSD down to live logic gates, a full adder, a 4-bit ALU and a clocked register. Chapters 01, 03 and 05 also embed standalone interactive widgets for bit/FP16/BF16 formats, the 5-stage pipeline and cache-line traversal.
