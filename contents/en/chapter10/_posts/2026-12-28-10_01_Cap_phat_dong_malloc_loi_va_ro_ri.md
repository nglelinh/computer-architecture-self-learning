---
layout: post
title: "Dynamic Memory: malloc, Fragmentation, Errors and Leaks"
chapter: "10"
order: 1
lang: en
categories:
- chapter10
lesson_type: required
excerpt: "Synthesized from Think OS (Ch. 6): how malloc/free manage the heap, common memory errors, memory leaks and coalescing."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- explain how `malloc` and `free` organize chunks on the Heap;
- recognize classic C memory bugs: uninitialized reads, buffer overflows, use-after-free, double free, and memory leaks;
- understand fragmentation and how free-list coalescing reduces it.

</div>

## 1. Common Memory Errors in C (Think OS Ch. 6.1–6.2)

- **Uninitialized reads**: Using garbage bytes left over in newly allocated memory.
- **Buffer overflow**: Writing past the allocated boundary and corrupting allocator metadata.
- **Use-after-free**: Dereferencing a pointer after `free(p)`.
- **Double free**: Freeing the same chunk twice.
- **Memory leak**: Repeatedly allocating memory without releasing it, gradually exhausting RAM.

## 2. Allocator Implementation Principles (Think OS Ch. 6.3)

Standard allocators maintain a **free list** of available heap blocks with small metadata headers stored immediately before each returned pointer:

- `malloc(n)` locates a suitable free block (e.g., first-fit or best-fit) and optionally splits the remainder.
- `free(p)` marks the chunk available and **coalesces** adjacent free chunks to fight external fragmentation.

## 3. Reference

- Allen B. Downey, *Think OS: A Brief Introduction to Operating Systems*, Chapter 6 (Memory management), CC BY-NC 3.0.
