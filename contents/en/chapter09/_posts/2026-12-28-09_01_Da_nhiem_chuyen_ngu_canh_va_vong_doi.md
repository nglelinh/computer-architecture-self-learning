---
layout: post
title: "Context Switching and Process Life Cycle"
chapter: "09"
order: 1
lang: en
categories:
- chapter09
lesson_type: required
excerpt: "Synthesized from Think OS (Ch. 8): hardware state, context switching, Ready/Running/Blocked transitions, and CPU-bound vs I/O-bound scheduling."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- list the hardware state saved and restored during a **context switch**;
- trace transitions between `Ready`, `Running`, and `Blocked` states;
- contrast CPU-bound and I/O-bound heuristics in an OS scheduler.

</div>

![Process life cycle, context switching and POSIX threads]({{ site.baseurl }}/public/images/thinkos-process-lifecycle-threads.svg)

## 1. Hardware State and Context Switching (Think OS Ch. 8.1–8.2)

On a timer interrupt or blocking I/O request, the kernel saves the current process's **hardware state** (general-purpose registers, program counter, stack pointer, status flags) and restores the state of the next runnable process.

## 2. Process Life Cycle and Scheduling (Think OS Ch. 8.3–8.4)

- **Ready**: Runnable and waiting in the scheduler queue for CPU time.
- **Running**: Actively executing instructions on a CPU core.
- **Blocked**: Suspended waiting for disk I/O, network data, or a synchronization lock.

Schedulers balance low **response time** (interactive apps) against high **throughput** (servers), giving prompt CPU access to newly unblocked interactive/I/O-bound tasks while throttling long-running CPU-bound loops.

## 3. Reference

- Allen B. Downey, *Think OS: A Brief Introduction to Operating Systems*, Chapter 8 (Multitasking), CC BY-NC 3.0.
