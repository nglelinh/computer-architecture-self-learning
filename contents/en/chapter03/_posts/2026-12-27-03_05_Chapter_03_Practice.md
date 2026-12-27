---
layout: post
title: "Chapter Practice: Pipelining, Branch Prediction, and Out-of-Order Execution"
chapter: "03"
order: 5
lang: en
categories:
- chapter03
lesson_type: required
excerpt: "Chapter 03 exercises on 5-stage pipeline timing, data hazards and forwarding, 2-bit branch predictor accuracy, instruction scheduling, and SIMD throughput."
---

### Tier 1: Core Concepts

**Exercise 1.1.** On a 5-stage `IF–ID–EX–MEM–WB` pipeline with full forwarding, which pair still incurs a mandatory 1-cycle stall?

- (a) `add x1, x2, x3` followed by `sub x4, x1, x5`
- (b) `ld x1, 0(x2)` followed by `add x4, x1, x5`
- (c) `ld x1, 0(x2)` followed by `add x4, x3, x5`

<details markdown="1">
<summary>Solution</summary>

Only **(b)** (load-use hazard): `x1` arrives after `MEM`, too late for `add`'s `EX` stage. Pair (a) forwards from `EX/MEM` → `EX` with 0 stalls; pair (c) has no dependency.

</details>

**Exercise 1.2.** Given:
1. `add x1, x2, x3`
2. `sub x4, x1, x5`
3. `add x2, x6, x7`
4. `mul x1, x4, x8`

List all RAW, WAR, and WAW dependencies. Which ones does register renaming eliminate?

<details markdown="1">
<summary>Solution</summary>

- **RAW (true):** (1 → 2 on `x1`), (2 → 4 on `x4`).
- **WAR (false):** (1 → 3 on `x2`), (2 → 4 on `x1`).
- **WAW (false):** (1 → 4 on `x1`).

Register renaming eliminates **WAR and WAW** completely; only true **RAW** dependencies remain.

</details>

### Tier 2: Pipeline Timing and CPI

**Exercise 2.1.** A 5-stage CPU has delays `IF = 180 ps, ID = 140 ps, EX = 220 ps, MEM = 200 ps, WB = 110 ps` and register overhead $$t_{\text{reg}} = 20\text{ ps}$$. Find: (a) max clock frequency for single-cycle vs. 5-stage pipeline; (b) cycles and total time to run $$500$$ independent instructions on the pipeline.

<details markdown="1">
<summary>Solution</summary>

- (a) Single-cycle: $$T_{\text{single}} = 850\text{ ps}$$ ($$1.18\text{ GHz}$$). Pipelined: $$T_{\text{pipe}} = 220 + 20 = 240\text{ ps}$$ ($$4.17\text{ GHz}$$).
- (b) Cycles: $$500 + 5 - 1 = 504$$. Total time: $$504 \times 240\text{ ps} = 120.96\text{ ns}$$ (vs. $$425\text{ ns}$$ single-cycle, $$3.51\times$$ faster).

</details>

**Exercise 2.2.** Branches make up $$20\%$$ of dynamic instructions. With base CPI $$= 1.0$$ and a $$15$$-cycle misprediction penalty, compute effective CPI at miss rates of (a) $$2\%$$ and (b) $$25\%$$.

<details markdown="1">
<summary>Solution</summary>

- (a) $$1.0 + 0.20 \times 0.02 \times 15 = 1.06$$.
- (b) $$1.0 + 0.20 \times 0.25 \times 15 = 1.75$$ ($$65\%$$ slower than case a).

</details>

### Tier 3: 2-Bit Branch Predictor Analysis

**Exercise 3.1.** A small loop iterates 4 times (repeating branch outcomes: `T, T, T, N, T, T, T, N, ...`). Starting from state `10` (weakly taken), compare steady-state accuracy of a 2-bit saturating counter versus a 1-bit predictor.

<details markdown="1">
<summary>Solution</summary>

- **2-bit counter:** moves to `11` on `T`; drops to `10` on `N` (still predicts taken), then returns to `11` on the next `T`. Steady-state accuracy: 3/4 = **$$75\%$$** (1 miss per loop exit).
- **1-bit predictor:** misses on `N` (flips to not-taken) and misses again on the first `T` of the next loop. Steady-state accuracy: 2/4 = **$$50\%$$**.

</details>

### Tier 4: Instruction Scheduling

**Exercise 4.1.** Count load-use stalls in this RV64 snippet on a 5-stage pipeline with forwarding, then reorder instructions to achieve 0 stalls:

```text
ld  t0, 0(a0)
ld  t1, 8(a0)
add t2, t0, t1
sd  t2, 16(a0)
ld  t3, 24(a0)
add t4, t2, t3
sd  t4, 32(a0)
```

<details markdown="1">
<summary>Solution</summary>

- **Original:** 2 load-use stalls (`ld t1` → `add t2`, and `ld t3` → `add t4`).
- **Reordered (0 stalls):** hoist `ld t3, 24(a0)` right after `ld t1, 8(a0)`:
  `ld t0, 0(a0)` → `ld t1, 8(a0)` → `ld t3, 24(a0)` → `add t2, t0, t1` → `sd t2, 16(a0)` → `add t4, t2, t3` → `sd t4, 32(a0)`.

</details>

### Tier 5: Designing a Latency-Free SIMD Kernel

**Exercise 5.1.** An x86-64 core at $$3.2\text{ GHz}$$ has 2 AVX2 FMA units (8 FP32 lanes per `ymm` register; FMA latency $$4$$ cycles, throughput $$2$$ ops/cycle). Compute: (a) peak FP32 GFLOP/s; (b) minimum independent `ymm` accumulators needed in a dot-product loop to hide FMA latency; (c) memory bandwidth (GB/s) needed to feed both FMA units streaming `a[i]` and `b[i]` from RAM with no reuse.

<details markdown="1">
<summary>Solution</summary>

- (a) Each AVX2 FMA performs $$8 \times 2 = 16\text{ FLOP}$$. Peak: $$3.2 \times 2 \times 16 = 102.4\text{ GFLOP/s}$$.
- (b) Minimum accumulators: $$L \times W = 4 \times 2 = 8$$ independent `ymm` registers (64 FP32 lanes in flight).
- (c) Each FMA consumes $$2 \times 32 = 64\text{ bytes}$$. Feeding 2 ops/cycle at $$3.2\text{ GHz}$$ demands $$3.2 \times 2 \times 64 = 409.6\text{ GB/s}$$ — far exceeding single-core DDR5 bandwidth ($$20\text{–}50\text{ GB/s}$$), showing that streaming dot products are **memory-bound** once data exceeds L1/L2 cache (Chapters 04 and 05).

</details>
