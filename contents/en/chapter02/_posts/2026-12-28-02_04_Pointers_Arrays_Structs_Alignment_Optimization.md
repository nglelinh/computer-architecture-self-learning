---
layout: post
title: "Pointers, Arrays, Structs, Alignment, and Compiler Optimization"
chapter: "02"
order: 4
lang: en
categories:
- chapter02
lesson_type: required
excerpt: "Row-major 2D array layout, struct alignment and padding rules with offsetof, and the effect of -O0, -O2, -O3, and restrict on generated code."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- compute exact `sizeof` and `offsetof` for any C `struct` under natural alignment rules and reorder fields to eliminate excess padding;
- compute row-major addresses for 2D arrays and contrast contiguous arrays with pointer-to-pointer tables;
- explain the main `-O2`/`-O3` optimizations (register allocation, dead-code elimination, loop-invariant code motion, inlining, aliasing, and `restrict`).

</div>

## Opening Problem

Two C `struct` definitions containing the exact same three fields (`char`, `double`, `int`) in different orders occupy **24 bytes** versus **16 bytes** — a 33% RAM reduction across tens of millions of records. Likewise, compiling the same dot-product loop at `-O0` runs $$5\text{–}10\times$$ slower than `-O2` without changing a single line of C.

## Memory Layout: Arrays, Pointers, and Struct Alignment

### Pointers and 2D Arrays

Adding an integer `k` to a pointer `T *p` advances the byte address by $$k \cdot \texttt{sizeof}(T)$$. A 2D array `T a[R][C]` is laid out contiguously in **row-major** order:

$$\text{addr}(a[r][c]) = \text{addr}(a) + (r \cdot C + c) \cdot \texttt{sizeof}(T).$$

Unlike `T a[R][C]` (one flat block), `T **p` is an array of pointers to separate row allocations, requiring two dependent memory loads per `p[r][c]` access (see [RAM (/explore/?lang=en#ram)]({{ site.baseurl }}/explore/?lang=en#ram)).

### Alignment and Padding Rules

CPUs access memory fastest when a $$k$$-byte datum starts at an address divisible by $$k$$ (natural alignment), avoiding split loads across word or cache-line boundaries. Compilers therefore enforce two rules for `struct` types:

1. Each field with alignment $$a_i$$ must start at an offset divisible by $$a_i$$ (inserting **padding** bytes as needed).
2. Total `sizeof(struct)` must be a multiple of the largest member alignment $$\max_i a_i$$ so that consecutive elements in an array remain aligned.

Comparing two field orders on 64-bit Linux:

| Declaration | Byte layout (offsets) | Total `sizeof` |
|---|---|---|
| `struct Bad { char c; double d; int i; };` | `c`@0, pad(7), `d`@8..15, `i`@16..19, pad(4) | $$24\text{ bytes}$$ (11 padding bytes) |
| `struct Good { double d; int i; char c; };` | `d`@0..7, `i`@8..11, `c`@12, pad(3) | $$16\text{ bytes}$$ (3 padding bytes) |

**Rule of thumb:** order `struct` fields from largest alignment/size to smallest (`double`/pointer $$\to$$ `int` $$\to$$ `short` $$\to$$ `char`).

### Compiler Optimization Levels (`-O0`, `-O2`, `-O3`)

| Flag | Main compiler behavior |
|---|---|
| `-O0` | Spills every variable to the stack on every statement; faithful for `gdb`, very slow |
| `-O2` | Register allocation, loop-invariant code motion (LICM), small-function inlining, dead-code elimination (DCE), branchless `cmov` |
| `-O3` | Adds auto-vectorization (`-ftree-vectorize`), loop unrolling, and more aggressive inlining |

**The aliasing barrier.** In `void add(double *a, double *b, double *c, size_t n)`, the compiler must assume `a` and `b` might overlap in memory (pointer aliasing), limiting vectorization unless it emits runtime overlap checks or the programmer promises non-overlap with `restrict`.

## Back-of-the-Envelope Numbers

| Metric | Typical value |
|---|---|
| Speedup of `-O2` over `-O0` on numeric loops | $$4\text{–}10\times$$ |
| Speedup of `-O3` (SIMD) over `-O2` on vector kernels | $$2\text{–}4\times$$ |
| Memory saved reordering `Bad` $$\to$$ `Good` across $$10^7$$ records | $$80\text{ MB}$$ RAM |

## Experiment: Inspect `offsetof` and Time `-O0` / `-O2` / `-O3`

Create `layout_opt.c`:

```c
#include <stdio.h>
#include <stddef.h>
#include <stdint.h>
#include <stdlib.h>
#include <time.h>

struct Bad  { char c; double d; int i; };
struct Good { double d; int i; char c; };

static double dot(const double * restrict a, const double * restrict b, size_t n) {
    double s = 0.0;
    for (size_t i = 0; i < n; i++) s += a[i] * b[i];
    return s;
}

int main(void) {
    printf("Bad : sizeof=%zu (c=%zu, d=%zu, i=%zu)\n",
           sizeof(struct Bad), offsetof(struct Bad, c),
           offsetof(struct Bad, d), offsetof(struct Bad, i));
    printf("Good: sizeof=%zu (d=%zu, i=%zu, c=%zu)\n",
           sizeof(struct Good), offsetof(struct Good, d),
           offsetof(struct Good, i), offsetof(struct Good, c));

    const size_t N = 40000000;
    double *a = malloc(N * sizeof(double));
    double *b = malloc(N * sizeof(double));
    for (size_t i = 0; i < N; i++) { a[i] = 1.0; b[i] = 2.0; }

    struct timespec t0, t1;
    clock_gettime(CLOCK_MONOTONIC, &t0);
    volatile double res = dot(a, b, N);
    clock_gettime(CLOCK_MONOTONIC, &t1);
    double ms = (t1.tv_sec - t0.tv_sec) * 1e3 + (t1.tv_nsec - t0.tv_nsec) * 1e-6;
    printf("dot = %.1f, time = %.2f ms\n", res, ms);
    free(a); free(b);
    return 0;
}
```

Compile and run at all three optimization levels:

```bash
for opt in -O0 -O2 -O3; do
    gcc $opt -Wall -Wextra layout_opt.c -o layout_opt
    echo "=== $opt ==="
    ./layout_opt
done
```

Sample output (x86-64 Linux; absolute timings depend on CPU and RAM bandwidth):

```text
=== -O0 ===
Bad : sizeof=24 (c=0, d=8, i=16)
Good: sizeof=16 (d=0, i=8, c=12)
dot = 80000000.0, time = 148.20 ms
=== -O2 ===
dot = 80000000.0, time = 34.10 ms
=== -O3 ===
dot = 80000000.0, time = 26.80 ms
```

## Common Pitfalls

1. **Using `__attribute__((packed))` indiscriminately:** Stripping alignment forces split loads or unaligned-access penalties; reserve `packed` strictly for wire/hardware protocols.
2. **Benchmarking at `-O0` or letting `-O2` eliminate dead loops:** If a benchmark result is unused (neither printed nor stored to a `volatile` sink), `-O2` can delete the entire loop and report near-zero runtime.
3. **Passing overlapping pointers to `restrict` parameters:** Violating the `restrict` contract invokes Undefined Behavior and can silently produce wrong results at `-O3`.

<div class="textbook-block" markdown="1">

**In ML Systems.** Frameworks such as PyTorch and ONNX Runtime align tensor buffers to 64-byte boundaries (matching cache lines and AVX-512 SIMD registers on the [CPU (/explore/?lang=en#cpu)]({{ site.baseurl }}/explore/?lang=en#cpu)) and store numeric features in **Structure of Arrays (SoA)** layout rather than Array of Structures (AoS) so vector loads stream contiguous elements of the same type.

</div>

## Summary

Ordering `struct` fields by decreasing alignment removes wasted padding without hurting memory-access speed. At `-O2`/`-O3`, the compiler eliminates redundant stack traffic and vectorizes loops once aliasing constraints are clear.
