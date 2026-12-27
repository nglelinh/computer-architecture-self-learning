---
layout: post
title: "Branch Prediction"
chapter: "03"
order: 3
lang: en
categories:
- chapter03
lesson_type: required
excerpt: "Why scanning a sorted array is 3–5x faster than an unsorted one, 2-bit saturating counters, BTBs, history-based predictors (gshare/TAGE), measuring branch-misses with perf, and branchless code."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- explain why unpredictable branches severely degrade performance on deep pipelines even when instruction counts are unchanged;
- describe 1-bit predictors, **2-bit saturating counters**, Branch Target Buffers (BTB), and history-based predictors;
- measure `branch-misses` with `perf stat` and decide when a branchless rewrite improves speed.

</div>

## Opening Problem

Given an array of $$10^5$$ random integers in $$[0, 255]$$ and a loop summing all elements $$\ge 128$$, **sorting the array first** makes the summation loop itself run $$3\text{–}5\times$$ faster despite performing the exact same memory reads and comparisons. The bottleneck is not cache; it is the **branch predictor** inside the [Control Unit (/explore/?lang=en#control-unit)]({{ site.baseurl }}/explore/?lang=en#control-unit) of the [CPU (/explore/?lang=en#cpu)]({{ site.baseurl }}/explore/?lang=en#cpu).

## Branch Prediction Mechanisms and Trade-Offs

On modern CPUs (14–19 stage pipelines issuing 4–6 instructions/cycle), roughly one in every 5–7 instructions is a branch. Stalling until branch resolution would leave the pipeline empty. Instead, `IF` **predicts both direction and target immediately** and executes speculatively:

- **Branch Target Buffer (BTB):** small PC-indexed cache storing recent taken branch targets.
- **2-bit saturating counter:** four states (`00` strongly not-taken, `01` weakly not-taken, `10` weakly taken, `11` strongly taken). Unlike a 1-bit predictor (which mispredicts twice per nested-loop cycle), a 2-bit counter requires **two consecutive misses** to flip direction, exceeding $$95\%$$ accuracy on standard loops.
- **Global history predictors (gshare, TAGE):** combine `PC` with a shift register of recent branch outcomes to capture correlations across consecutive `if` statements. Modern TAGE predictors achieve $$97\text{–}99\%$$ accuracy on typical workloads.

### Misprediction Cost and Branchless Code

On a misprediction, the CPU flushes all speculative instructions and restarts from the correct path, paying $$P_{\text{miss}} \approx 12\text{–}20$$ cycles. With branch frequency $$f_b$$ and miss rate $$m$$:

$$\Delta \text{CPI}_{\text{branch}} = f_b \cdot m \cdot P_{\text{miss}}.$$

**Design trade-off:** rewriting `if (x >= 128) sum += x;` using `cmov` or a bitmask removes the branch entirely. Branchless code wins handily on unpredictable 50/50 branches, but can be **slightly slower** on 99%-predictable branches because it always executes extra arithmetic and lengthens data dependency chains.

## Back-of-the-Envelope Numbers

| Branch predictability | `branch-misses` rate | Average penalty per branch ($$P_{\text{miss}} = 16$$) |
|---|---|---|
| Sorted data (biased branch) | $$< 0.1\%$$ | $$\approx 0.01\text{ cycles}$$ |
| Uniform random data (50/50) | $$\approx 50\%$$ | $$\approx 8\text{ cycles}$$ |
| Branchless (`cmov` / bitmask) | $$0\%$$ | $$0\text{ cycles}$$ (adds 1–2 ALU ops) |

## Experiment: Measure `branch-misses` on Sorted vs. Unsorted Arrays

Create `branch_lab.c`:

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>

static int cmp_u8(const void *a, const void *b) {
    return (*(const uint8_t *)a) - (*(const uint8_t *)b);
}

__attribute__((noinline))
uint64_t sum_branchy(const uint8_t *a, size_t n, int reps) {
    uint64_t s = 0;
    for (int r = 0; r < reps; r++) {
        for (size_t i = 0; i < n; i++) {
            /* Prevent compiler from auto-emitting cmov so the real branch runs */
            if (a[i] >= 128) {
                __asm__ volatile("" : "+r"(s));
                s += a[i];
            }
        }
    }
    return s;
}

__attribute__((noinline))
uint64_t sum_branchless(const uint8_t *a, size_t n, int reps) {
    uint64_t s = 0;
    for (int r = 0; r < reps; r++) {
        for (size_t i = 0; i < n; i++) {
            uint64_t mask = -(uint64_t)(a[i] >= 128);
            s += a[i] & mask;
        }
    }
    return s;
}

int main(int argc, char **argv) {
    const size_t N = 65536;
    const int REPS = 2000;
    uint8_t *a = malloc(N);
    srand(42);
    for (size_t i = 0; i < N; i++) a[i] = (uint8_t)(rand() & 255);

    int mode = (argc > 1) ? atoi(argv[1]) : 0;
    if (mode == 1) qsort(a, N, 1, cmp_u8);
    uint64_t res = (mode == 2) ? sum_branchless(a, N, REPS) : sum_branchy(a, N, REPS);
    printf("mode=%d sum=%lu\n", mode, res);
    free(a);
    return 0;
}
```

Compile and measure with `perf stat`:

```bash
gcc -O2 branch_lab.c -o branch_lab
perf stat -e cycles,branches,branch-misses ./branch_lab 0   # random + branch
perf stat -e cycles,branches,branch-misses ./branch_lab 1   # sorted + branch
perf stat -e cycles,branches,branch-misses ./branch_lab 2   # random + branchless
```

Sample output (x86-64 Linux):

```text
# mode=0 (random, branchy)    : 1,420M cycles | 262M branches | 65.4M misses (24.9%)
# mode=1 (sorted, branchy)    :   270M cycles | 262M branches |  0.1M misses ( 0.04%)
# mode=2 (random, branchless) :   245M cycles | 131M branches |  0.02M misses ( 0.01%)
```

Either sorting the data or removing the branch cuts cycle count by more than $$5\times$$ for the same sum.

## Common Pitfalls

1. **Forcing branchless code on every `if`:** If the body is expensive (e.g., a function call or extra memory load) and rarely taken (1%), computing both sides unconditionally is slower than a well-predicted branch.
2. **Evaluating unsafe operations in branchless expressions:** `cmov` evaluates both operands before selecting; never convert a guard against division by zero or `NULL` dereference into a branchless expression.

## Summary

Branch predictors combine BTBs, 2-bit saturating counters, and global history to keep deep pipelines fed. For unpredictable 50/50 branches with cheap bodies, branchless `cmov` or bitmask code removes the $$12\text{–}20$$ cycle flush penalty completely.
