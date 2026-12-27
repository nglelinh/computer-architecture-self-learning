---
layout: post
title: "Out-of-Order, Superscalar, and SIMD Execution"
chapter: "03"
order: 4
lang: en
categories:
- chapter03
lesson_type: required
excerpt: "Exploiting instruction-level parallelism (ILP) with superscalar out-of-order cores (register renaming, reservation stations, ROB) and data-level parallelism with SIMD (AVX2/AVX-512/NEON)."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- explain how **superscalar** and **out-of-order (OoO)** CPUs exceed IPC $$= 1$$ using register renaming, reservation stations, and a Reorder Buffer (ROB);
- distinguish true data dependencies (RAW) from false name dependencies (WAR, WAW);
- explain **SIMD** vector instructions (AVX2, AVX-512, ARM NEON), break FMA latency bottlenecks with multiple accumulators, and inspect vectorized output from `gcc -O3`.

</div>

## Opening Problem

A simple float reduction `for (i = 0; i < n; i++) s += a[i];` reaches only a fraction of a CPU core's peak throughput. Splitting the loop into four independent accumulators `s0..s3` and enabling SIMD vectorization cuts runtime by $$8\text{–}16\times$$. The gain comes from two parallelism engines inside each [CPU (/explore/?lang=en#cpu)]({{ site.baseurl }}/explore/?lang=en#cpu) core: **instruction-level parallelism (ILP)** and **data-level parallelism (DLP / SIMD)**.

## Superscalar and Out-of-Order Execution

A basic scalar pipeline retires at most 1 instruction per cycle (IPC $$\le 1$$). Modern cores surpass this via two mechanisms:

1. **Superscalar issue:** replicate decoders and execution units (multiple [ALUs (/explore/?lang=en#alu)]({{ site.baseurl }}/explore/?lang=en#alu), two [FMA (/explore/?lang=en#fma)]({{ site.baseurl }}/explore/?lang=en#fma) units, 2–3 load/store ports) to fetch, decode, and issue $$4\text{–}8$$ instructions per cycle.
2. **Out-of-Order (OoO) execution:** when instruction `I_1` stalls on a cache miss, the core executes independent younger instructions `I_2, I_3, \dots` ahead of it using three structures:
   - **Register Renaming:** maps 16–32 architectural registers onto 200–500 physical registers, eliminating false **WAR** (Write-After-Read) and **WAW** (Write-After-Write) dependencies.
   - **Reservation Station (Issue Queue):** holds waiting instructions and dispatches any instruction as soon as its source operands are ready.
   - **Reorder Buffer (ROB):** records out-of-order results but **retires (commits) strictly in program order**, preserving precise exceptions and clean branch-misprediction recovery.

**Design trade-off.** OoO hardware (ROB, rename tables, wake-up logic) consumes substantial die area and power with diminishing returns as window sizes grow. CPUs excel at irregular, branch-heavy code, whereas regular dense matrix math shifts to SIMD and GPUs.

## Data-Level Parallelism: SIMD

Instead of issuing 8 separate instructions to add 8 `float` pairs, one **SIMD** (Single Instruction, Multiple Data) instruction operates across an entire vector register:

| SIMD ISA | Architecture | Vector width | FP32 lanes / instruction |
|---|---|---|---|
| SSE / NEON | x86-64 / ARM64 | $$128\text{ bits}$$ | $$4$$ |
| AVX2 + FMA | x86-64 | $$256\text{ bits}$$ | $$8$$ ($$16\text{ FLOP/FMA}$$) |
| AVX-512 | x86-64 server | $$512\text{ bits}$$ | $$16$$ ($$32\text{ FLOP/FMA}$$) |
| RVV (Vector) | RISC-V | Vector-length agnostic | Hardware-dependent |

**Breaking FMA latency chains.** A floating-point add/FMA has latency $$L \approx 4\text{ cycles}$$ while the core can issue $$W = 2$$ FMAs per cycle. A single accumulator `s` serializes every iteration by 4 cycles, using only $$1/8$$ of peak FMA throughput. Saturating both pipes requires at least $$L \times W = 8$$ independent accumulators.

## Back-of-the-Envelope Numbers

| Modern x86-64 AVX2 core parameter | Typical value |
|---|---|
| Issue width | $$4\text{–}6\text{ micro-ops / cycle}$$ |
| ROB window size | $$256\text{–}600\text{ instructions}$$ |
| `vfmadd231ps` (AVX2) latency / throughput | $$4\text{ cycles}$$ latency, $$2\text{ ops/cycle}$$ throughput |
| Peak FP32 throughput (1 AVX2 core at $$3.5\text{ GHz}$$) | $$3.5 \times 2 \times 16 = 112\text{ GFLOP/s}$$ |

## Experiment: Compare 1 vs. 4 Accumulators and SIMD Vectorization

Create `ilp_simd.c`:

```c
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

static double now_ms(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return ts.tv_sec * 1e3 + ts.tv_nsec * 1e-6;
}

__attribute__((noinline))
float sum1(const float *a, size_t n) {
    float s = 0.0f;
    for (size_t i = 0; i < n; i++) s += a[i];
    return s;
}

__attribute__((noinline))
float sum4(const float *a, size_t n) {
    float s0 = 0, s1 = 0, s2 = 0, s3 = 0;
    for (size_t i = 0; i < n; i += 4) {
        s0 += a[i]; s1 += a[i+1]; s2 += a[i+2]; s3 += a[i+3];
    }
    return (s0 + s1) + (s2 + s3);
}

int main(void) {
    const size_t N = 1 << 22; /* 4M floats = 16 MB */
    const int REPS = 50;
    float *a = aligned_alloc(64, N * sizeof(float));
    for (size_t i = 0; i < N; i++) a[i] = 1.0f;

    double t0 = now_ms();
    volatile float r1 = 0;
    for (int r = 0; r < REPS; r++) r1 = sum1(a, N);
    double t1 = now_ms();

    volatile float r4 = 0;
    for (int r = 0; r < REPS; r++) r4 = sum4(a, N);
    double t2 = now_ms();

    printf("sum1 = %.0f (%.2f ms)\n", r1, t1 - t0);
    printf("sum4 = %.0f (%.2f ms)\n", r4, t2 - t1);
    free(a);
    return 0;
}
```

Compile without reordering floats (`-O2`) and with SIMD/fast-math (`-O3 -march=native -ffast-math`), then inspect `vaddps`:

```bash
gcc -O2 -Wall ilp_simd.c -o ilp_o2 && ./ilp_o2
gcc -O3 -march=native -ffast-math -Wall ilp_simd.c -o ilp_simd && ./ilp_simd
objdump -d -M intel ilp_simd | grep -A 12 '<sum4>:'
```

Sample output (x86-64 AVX2):

```text
# -O2 (strict IEEE 754 order, no reduction vectorization)
sum1 = 4194304 (195.40 ms)
sum4 = 4194304 ( 58.10 ms)   # 3.4x faster by breaking the 4-cycle latency chain

# -O3 -march=native -ffast-math (AVX2 vaddps ymm)
sum1 = 4194304 ( 28.50 ms)
sum4 = 4194304 ( 24.90 ms)   # hits cache/RAM bandwidth limit
```

## Common Pitfalls

1. **Expecting `-O3` to auto-vectorize floating-point reductions:** Because floating-point addition is non-associative (Lesson 01-03), `gcc -O3` refuses to reorder sums into SIMD lanes unless `-ffast-math` is enabled or multiple accumulators/intrinsics are written explicitly.
2. **Unresolved pointer aliasing:** Omitting `restrict` forces runtime overlap checks or prevents auto-vectorization altogether.

<div class="textbook-block" markdown="1">

**In ML Systems.** CPU inference engines such as `llama.cpp` implement quantized matrix-vector kernels (INT4/INT8) directly with AVX2/AVX-512 or ARM NEON intrinsics using 4–8 independent vector accumulators to keep both FMA pipes fully occupied.

</div>

## Summary

Modern CPU cores pair superscalar out-of-order execution (renaming + ROB) for ILP with wide SIMD registers for DLP. Breaking latency chains via independent accumulators directly exposes parallelism to the hardware.
