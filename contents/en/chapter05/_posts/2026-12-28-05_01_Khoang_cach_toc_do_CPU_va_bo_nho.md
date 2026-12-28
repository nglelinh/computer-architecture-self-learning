---
layout: post
title: "The Speed Gap Between CPU and Memory"
chapter: "05"
order: 1
lang: en
categories:
- chapter05
lesson_type: required
excerpt: "Synthesized from Think OS (Ch. 7): temporal and spatial locality, the memory hierarchy (Register, Cache, DRAM, SSD, HDD, Tape), replacement policies and paging."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- explain why systems use a memory hierarchy instead of one giant ultra-fast cache;
- distinguish temporal locality from spatial locality when traversing memory;
- compare typical access time, capacity, and cost across Registers, Cache, DRAM, SSD, HDD, and Tape (from *Think OS*, Chapter 7).

</div>

## 1. Why Not Build One Giant Cache?

As *Think OS* (Allen B. Downey, CC BY-NC 3.0, Chapter 7) explains, two constraints force a **memory hierarchy**:

- **Electronics**: Caches are fast because they are physically small and close to the CPU, minimizing capacitance and signal propagation delay. Making a cache huge makes it slow.
- **Economics**: On-die SRAM occupies expensive silicon area, whereas DRAM uses one transistor and one capacitor per bit, allowing much higher density on external DIMMs.

| Device | Access time | Typical size | Reference cost (Think OS) |
| :--- | :--- | :--- | :--- |
| Register | ~0.5 ns | ~256 B (32 × 64-bit words) | On CPU die |
| Cache (SRAM) | ~1 ns | ~2 MiB | On CPU die |
| DRAM | ~100 ns | ~4 GiB | ~\$10 / GiB |
| SSD | ~10–25 µs | ~100 GiB | ~\$1 / GiB |
| HDD | ~5–25 ms | ~500 GiB | ~\$0.25 / GiB |
| Tape | minutes | 1–2 TiB | ~\$0.02 / GiB |

*Note: capacities and prices reflect the Think OS draft snapshot (2014) and are shown to illustrate order-of-magnitude gaps across tiers.*

## 2. Two Forms of Locality

Caching works because real programs exhibit strong access patterns:

- **Temporal locality**: Data accessed once is likely to be accessed again soon (e.g., loop counters and hot instructions).
- **Spatial locality**: Addresses near a recently accessed address are likely to be accessed soon (e.g., row-major array traversal `a[i][j]`).

Because of spatial locality, memory subsystems fetch entire **cache lines** rather than single bytes.

## 3. Caching Policy and Paging

- **Eviction policy**: When a cache fills up, systems typically approximate **LRU** (*Least Recently Used*) to evict the entry idle longest.
- **Connection to paging**: Virtual memory applies the same caching principle at the OS level, using **DRAM as a cache for persistent storage** in fixed-size pages (commonly 4 KiB).

## 4. Reference

- Allen B. Downey, *Think OS: A Brief Introduction to Operating Systems*, Chapter 7 (Caching), CC BY-NC 3.0.
