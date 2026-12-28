---
layout: post
title: "File Systems: Inodes, Directories and Block Allocation"
chapter: "13"
order: 3
lang: en
categories:
- chapter13
lesson_type: required
excerpt: "Synthesized from Think OS (Ch. 4): HDD/SSD latency compared to a 2 GHz CPU, inode metadata, directory entries and block allocation."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- translate RAM, SSD, and HDD latencies into equivalent CPU instruction counts on a 2 GHz core;
- trace how **directories**, **inodes**, and **data blocks** represent a file on disk;
- explain why operating systems rely on block transfers and context switching during disk I/O.

</div>

![File system structure: directories, inodes and data blocks]({{ site.baseurl }}/public/images/thinkos-filesystem-inodes.svg)

## 1. Storage Latency vs. CPU Speed (Think OS Ch. 4.1)

On a 2 GHz CPU (0.5 ns per clock cycle, ~1 instruction/cycle):

- Fetching a byte from **RAM** (~100 ns) equals ~**200 instructions**.
- Reading a 4 KiB block from **SSD** (~25 µs) equals ~**50,000 instructions** (writes ~250 µs).
- Reading from an **HDD** (5–25 ms) equals up to **40 million instructions** (at 20 ms)!

Operating systems bridge this gap via **block transfers** (loading 4–8 KiB at once) and **switching to another ready process** while waiting for disk I/O.

## 2. Directories, Inodes and Block Allocation (Think OS Ch. 4.2–4.3)

- **Directory**: Maps human-readable filenames (like `app.c`) to integer **inode numbers**.
- **Inode (Metadata)**: Stores permissions, owner, file size, timestamps, and direct/indirect pointers to data blocks.
- **Data blocks**: Fixed-size chunks (e.g., 4 KiB) holding the file's actual bytes, which may be scattered across the disk.

## 3. Reference

- Allen B. Downey, *Think OS: A Brief Introduction to Operating Systems*, Chapter 4 (Files and file systems), CC BY-NC 3.0.
