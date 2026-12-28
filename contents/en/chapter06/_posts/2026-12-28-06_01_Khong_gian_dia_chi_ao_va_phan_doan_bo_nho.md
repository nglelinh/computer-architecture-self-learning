---
layout: post
title: "Why Every Process Has Its Own Address Space"
chapter: "06"
order: 1
lang: en
categories:
- chapter06
lesson_type: required
excerpt: "Synthesized from Think OS (Ch. 3): virtual address spaces, the five memory segments (Code, Static, Global, Heap, Stack), static locals and address translation."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- explain how virtual address spaces isolate running processes from each other;
- identify the five memory segments of a C process and the growth directions of the Heap and Stack;
- describe how the MMU and page table translate virtual pages to physical frames.

</div>

![Virtual address space and the five memory segments]({{ site.baseurl }}/public/images/thinkos-virtual-memory-segments.svg)

## 1. Five Memory Segments of a Process (Think OS Ch. 3.4)

A running process organizes its virtual address space into five regions:

1. **Code / Text segment**: Machine instructions, typically near the bottom of memory (read-only and executable).
2. **Static segment**: Immutable values such as string literals (e.g., `"Hello, World"`).
3. **Global segment**: Global variables and local variables declared `static`.
4. **Heap segment**: Dynamically allocated memory (typically via `malloc`), growing **upward** toward higher addresses.
5. **Stack segment**: Call stack of stack frames holding parameters and local variables, growing **downward** toward lower addresses.

## 2. Static Local Variables

Unlike ordinary local variables on the **Stack** (destroyed when a function returns), `static` local variables live in the **Global/Data segment** and preserve their value across calls.

## 3. Address Translation

Every process sees a private virtual address space. The **MMU** (*Memory Management Unit*) consults the OS-managed **page table** to map each virtual page number to a physical RAM frame, ensuring isolation even when two processes use the same virtual address.

## 4. Reference

- Allen B. Downey, *Think OS: A Brief Introduction to Operating Systems*, Chapter 3 (Virtual memory), CC BY-NC 3.0.
