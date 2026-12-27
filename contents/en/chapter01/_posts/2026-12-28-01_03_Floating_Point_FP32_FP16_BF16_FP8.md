---
layout: post
title: "Floating Point — FP32, FP16, BF16, and FP8: Range, Precision, Overflow, and Underflow"
chapter: "01"
order: 3
lang: en
categories:
- chapter01
lesson_type: required
excerpt: "IEEE 754 layout (sign, biased exponent, significand), normalized vs. subnormal numbers, rounding error, FP32/FP16/BF16/FP8 comparison, and accumulation underflow."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- encode and decode IEEE 754 floating-point bit patterns (sign, biased exponent, implicit leading 1);
- compare dynamic range and precision across FP64, FP32, FP16, BF16, and FP8 (E4M3, E5M2);
- explain why summing many small terms loses digits (or stalls completely) and how BF16, FP32 accumulation, and loss scaling mitigate these issues in mixed-precision training.

</div>

## Opening Problem

Switching a deep learning training loop from FP32 to FP16 to halve memory bandwidth often causes the loss to jump to `NaN` or `Inf` within a few steps, while in other layers gradients below $$10^{-5}$$ round straight to `0` and freeze weight updates. Even in FP32, summing `0.001f` $$10^6$$ times drifts noticeably from `1000.0`. All of these effects follow directly from how floating-point formats allocate bits.

## IEEE 754 Layout and the Range–Precision Trade-Off

A $$k$$-bit binary floating-point number splits into 1 sign bit $$s$$, $$E$$ exponent bits $$e$$ (with $$\text{bias} = 2^{E-1} - 1$$), and $$M$$ fraction bits $$f$$:

- **Normalized numbers ($$0 < e < 2^E - 1$$):** carry an implicit leading 1,
  $$x = (-1)^s \cdot (1 + f \cdot 2^{-M}) \cdot 2^{e - \text{bias}}.$$
- **Subnormal numbers ($$e = 0, f \neq 0$$):** drop the implicit leading 1 to fill the gap near zero (gradual underflow),
  $$x = (-1)^s \cdot (f \cdot 2^{-M}) \cdot 2^{1 - \text{bias}}.$$
- **Special values:** $$e = 0, f = 0$$ represents $$\pm 0$$; $$e = 2^E - 1, f = 0$$ represents $$\pm \infty$$; $$e = 2^E - 1, f \neq 0$$ represents `NaN`.

**Worked example (FP32).** Encode $$-13.625$$:

$$13.625 = 13 + \frac{5}{8} = (1101.101)_2 = 1.101101_2 \times 2^3.$$

Thus $$s = 1$$, biased exponent $$e = 3 + 127 = 130 = \texttt{10000010}_2$$, and fraction $$f = \texttt{10110100000000000000000}_2$$. Combining all 32 bits gives `0xC15A0000`.

**Design trade-offs.** For a fixed bit budget (16 or 8 bits), giving more bits to the exponent $$E$$ widens dynamic range (fewer overflows to `Inf` and underflows to `0`), but leaves fewer fraction bits $$M$$, increasing spacing between consecutive representable values ($$\varepsilon_{\text{mach}} = 2^{-M}$$).

- **FP16** allocates $$E = 5, M = 10$$: decent precision, but maximum normal value is only $$65\,504$$ — easy to overflow in large matrix products.
- **BF16 (bfloat16)** allocates $$E = 8, M = 7$$: preserves the full FP32 exponent range (max $$\approx 3.39 \times 10^{38}$$); converting FP32 to BF16 simply rounds/truncates the lower 16 bits, eliminating most FP16 overflows.
- **FP8** splits into **E4M3** (higher precision, max $$448$$, used for weights and activations) and **E5M2** (FP16 exponent range, max $$57\,344$$, used for gradients).

## Back-of-the-Envelope Numbers: Floating-Point Format Comparison

| Format | Bits (S / E / M) | Bias | Max normal | Min positive normal | Machine epsilon ($$2^{-M}$$) |
|---|---|---|---|---|---|
| FP64 | 1 / 11 / 52 | $$1023$$ | $$1.80 \times 10^{308}$$ | $$2.23 \times 10^{-308}$$ | $$2.22 \times 10^{-16}$$ |
| FP32 | 1 / 8 / 23 | $$127$$ | $$3.40 \times 10^{38}$$ | $$1.18 \times 10^{-38}$$ | $$1.19 \times 10^{-7}$$ |
| FP16 | 1 / 5 / 10 | $$15$$ | $$65\,504$$ | $$6.10 \times 10^{-5}$$ | $$9.77 \times 10^{-4}$$ |
| BF16 | 1 / 8 / 7 | $$127$$ | $$3.39 \times 10^{38}$$ | $$1.18 \times 10^{-38}$$ | $$7.81 \times 10^{-3}$$ |
| FP8 E4M3 | 1 / 4 / 3 | $$7$$ | $$448$$ | $$1.56 \times 10^{-2}$$ | $$1.25 \times 10^{-1}$$ |
| FP8 E5M2 | 1 / 5 / 2 | $$15$$ | $$57\,344$$ | $$6.10 \times 10^{-5}$$ | $$2.50 \times 10^{-1}$$ |

*Note:* OCP FP8 E4M3 omits `Inf` (reserving only `S 1111 111` for `NaN`) to extend its maximum finite value to $$448$$.

## Experiment: Inspect IEEE 754 Bits and Measure Accumulation Drift

Create `fp_lab.c` to print raw `float` bits and sum $$10^6$$ copies of `0.001` using naive FP32, Kahan compensated summation, and simulated BF16 (rounding back to 7 fraction bits after every addition):

```c
#include <stdio.h>
#include <stdint.h>
#include <string.h>

static void print_f32_bits(float x) {
    uint32_t u;
    memcpy(&u, &x, sizeof(u));
    printf("x = %g -> 0x%08x (s=%u, e=%u, f=0x%06x)\n",
           x, u, u >> 31, (u >> 23) & 0xFF, u & 0x7FFFFF);
}

static float round_to_bf16(float x) {
    uint32_t u;
    memcpy(&u, &x, sizeof(u));
    /* Round-to-nearest-even to the upper 16 bits */
    uint32_t lsb = (u >> 16) & 1u;
    u += 0x7FFFu + lsb;
    u &= 0xFFFF0000u;
    memcpy(&x, &u, sizeof(x));
    return x;
}

int main(void) {
    print_f32_bits(-13.625f);

    const int N = 1000000;
    float s_f32 = 0.0f, s_bf16 = 0.0f;
    float s_kahan = 0.0f, c = 0.0f;
    for (int i = 0; i < N; i++) {
        s_f32 += 0.001f;
        s_bf16 = round_to_bf16(s_bf16 + round_to_bf16(0.001f));
        float y = 0.001f - c;
        float t = s_kahan + y;
        c = (t - s_kahan) - y;
        s_kahan = t;
    }
    printf("Exact = 1000.0000\n");
    printf("FP32  = %.4f\n", s_f32);
    printf("Kahan = %.4f\n", s_kahan);
    printf("BF16  = %.4f  (stopped growing once ulp > 0.002)\n", s_bf16);
    return 0;
}
```

Compile and run:

```bash
gcc -O2 -Wall -Wextra fp_lab.c -o fp_lab
./fp_lab
```

Sample output:

```text
x = -13.625 -> 0xC15A0000 (s=1, e=130, f=0x5a0000)
Exact = 1000.0000
FP32  = 991.1415
Kahan = 1000.0000
BF16  = 0.2500  (stopped growing once ulp > 0.002)
```

Once the BF16 sum reaches $$0.25 = 2^{-2}$$, the unit in the last place (ULP) becomes $$2^{-2} \cdot 2^{-7} = 2^{-9} \approx 0.001953$$. Adding $$0.001$$ (less than half an ULP) rounds back to $$0.25$$ every iteration, stalling the sum completely.

## Common Pitfalls

1. **Assuming floating-point addition is associative:** `(a + b) + c` does not necessarily equal `a + (b + c)`. Reordering reductions across GPU threads changes the last bits of the sum.
2. **Testing exact equality `a == b` after arithmetic:** `0.1f + 0.2f == 0.3f` can fail because $$0.1$$ is a repeating binary fraction. Compare against a relative/absolute tolerance unless checking exact bit patterns.
3. **Accumulating long reductions in 16-bit precision:** Always accumulate partial sums in FP32 registers instead of FP16/BF16 so small addends are not swallowed by rounding.

<div class="textbook-block" markdown="1">

**In ML Systems.** Mixed-precision training executes matrix multiplications in FP16/BF16 on [Tensor Cores (/explore/?lang=en#tensor-cores)]({{ site.baseurl }}/explore/?lang=en#tensor-cores) and [FMA pipelines (/explore/?lang=en#fma)]({{ site.baseurl }}/explore/?lang=en#fma), while **accumulating partial products and keeping master weights in FP32**. For FP16 specifically, because its minimum normal is $$6.1 \times 10^{-5}$$, frameworks apply dynamic **loss scaling** (multiplying the loss by $$2^{10}\text{–}2^{16}$$ before backpropagation, then unscaling before the optimizer step) to keep small gradients out of underflow.

</div>

## Summary

IEEE 754 formats trade exponent bits (range) directly against fraction bits (precision). FP16 offers higher precision than BF16 but overflows and underflows easily; BF16 retains FP32's range while requiring FP32 accumulators for long sums.
