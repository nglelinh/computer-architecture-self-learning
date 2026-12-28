---
layout: post
title: "POSIX Threads, Mutexes, Condition Variables and Semaphores"
chapter: "12"
order: 1
lang: en
categories:
- chapter12
lesson_type: required
excerpt: "Synthesized from Think OS (Ch. 9–11): pthread creation/joining, race conditions, mutex locks, condition variables and semaphores in producer–consumer queues."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- distinguish **shared** state (Code, Global, Heap, FDs) from **per-thread** state (Stack, Registers);
- explain why unsynchronized shared updates cause race conditions and how `pthread_mutex_t` prevents them;
- apply **condition variables** and **semaphores** to the bounded producer–consumer problem.

</div>

## 1. POSIX Threads (Think OS Ch. 9)

- `pthread_create()` spawns a new thread inside the **same virtual address space**.
- `pthread_join()` waits for a thread to finish and collects its result.
- Because threads share globals and the heap, concurrent `counter++` statements without synchronization cause **race conditions**.

## 2. Mutual Exclusion (`mutex`)

Wrapping a critical section in `pthread_mutex_lock(&m)` / `pthread_mutex_unlock(&m)` guarantees at most one thread executes it at a time.

## 3. Condition Variables and Semaphores (Think OS Ch. 10–11)

- **Condition variables (`pthread_cond_wait` / `pthread_cond_signal`)**: Let consumers sleep without busy-waiting until a queue is non-empty, atomically releasing the mutex while waiting. Always re-check the predicate in a `while` loop.
- **POSIX Semaphores (`sem_wait` / `sem_post`)**: Atomic blocking counters ideal for tracking empty slots and available items in bounded producer–consumer queues.

## 4. Reference

- Allen B. Downey, *Think OS: A Brief Introduction to Operating Systems*, Chapters 9–11 (Threads, Condition variables, Semaphores), CC BY-NC 3.0.
