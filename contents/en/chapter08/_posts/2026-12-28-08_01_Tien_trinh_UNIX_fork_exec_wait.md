---
layout: post
title: "UNIX Processes: Isolation, fork, exec and wait"
chapter: "08"
order: 1
lang: en
categories:
- chapter08
lesson_type: required
excerpt: "Synthesized from Think OS (Ch. 2): abstraction, virtualization, process isolation, and the core fork/exec/wait system call triad."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- explain how operating systems use abstraction and virtualization to implement processes;
- distinguish the roles of `fork()` and `exec()`;
- explain why parent processes call `wait()` to reap terminated children.

</div>

## 1. Abstraction, Virtualization and Isolation (Think OS Ch. 2.1–2.2)

A **process** is a running instance of a program encapsulating:

- Its own virtual address space (text, data, heap, stack);
- Its own execution state (program counter and registers);
- Open system resources (file descriptors, pipes, sockets).

**Isolation** ensures a memory bug in one process cannot silently corrupt another process or the kernel.

## 2. The UNIX `fork`, `exec`, `wait` Triad

| System call | Role | Return / Behavior |
| :--- | :--- | :--- |
| `fork()` | Clones the calling process into a child | Returns `0` in child, child PID in parent |
| `exec()` | Replaces current process image with a new program | Does not return on success |
| `wait()` | Suspends parent until a child exits | Reaps exit status, preventing zombie processes |

```c
pid_t pid = fork();
if (pid == 0) {
    execlp("ls", "ls", "-l", NULL);
} else if (pid > 0) {
    wait(NULL);
}
```

## 3. Reference

- Allen B. Downey, *Think OS: A Brief Introduction to Operating Systems*, Chapter 2 (Processes), CC BY-NC 3.0.
