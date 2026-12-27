---
layout: post
title: "Two's Complement, Overflow, and Cast Bugs"
chapter: "01"
order: 2
lang: en
categories:
- chapter01
lesson_type: required
excerpt: "Two's complement representation, modulo-2^w arithmetic, signed overflow as Undefined Behavior in C, signed/unsigned conversion rules, and detection with UBSan."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- represent $$w$$-bit two's complement integers and perform addition, negation, sign extension, and shifts;
- distinguish unsigned wrap-around (modulo $$2^w$$) from signed integer overflow (Undefined Behavior in C);
- identify subtle bugs when mixing `int` and `size_t` in array/tensor indexing and catch them with `-fsanitize=undefined`.

</div>

## Opening Problem

A tensor allocator computes `int n = batch * seq_len * hidden; malloc(n * sizeof(float));`. For `batch = 64`, `seq_len = 4096`, and `hidden = 8192`, the true product is $$2\,147\,483\,648 = 2^{31}$$, exceeding `INT_MAX` ($$2^{31} - 1$$). The variable `n` overflows to $$-2^{31}$$, and multiplying by unsigned `sizeof(float)` (`size_t`) converts it into a huge unsigned byte count, causing allocation failure or buffer corruption. Likewise, `-1 < sizeof(int)` evaluates to **false (0)** in C because `-1` is converted to `size_t` (`0xFFFFFFFFFFFFFFFF`).

## Two's Complement and Modulo-$$2^w$$ Arithmetic

For a $$w$$-bit pattern $$b_{w-1} b_{w-2} \dots b_0$$:

<div class="textbook-definition" markdown="1">

**Definition (Unsigned and Two's Complement Values).**
The unsigned and two's complement interpretations of the same $$w$$-bit pattern are:

$$U(b) = \sum_{i=0}^{w-1} b_i 2^i \in [0,\, 2^w - 1], \qquad T(b) = -b_{w-1} 2^{w-1} + \sum_{i=0}^{w-2} b_i 2^i \in [-2^{w-1},\, 2^{w-1} - 1].$$

</div>

**Design trade-offs.** Compared with sign-magnitude and one's complement, two's complement has two decisive hardware advantages: a single representation of zero, and **one binary adder circuit** shared between signed and unsigned arithmetic (see [ALU (/explore/?lang=en#alu)]({{ site.baseurl }}/explore/?lang=en#alu), [Full Adder (/explore/?lang=en#adder)]({{ site.baseurl }}/explore/?lang=en#adder), and [Two's Complement Subtractor (/explore/?lang=en#subtractor)]({{ site.baseurl }}/explore/?lang=en#subtractor)). The one minor asymmetry is that $$-T_{\min} = 2^{w-1}$$ does not fit in $$w$$ bits, so `-INT_MIN == INT_MIN`.

### Negation, Sign Extension, and Bit Shifts

- **Negation:** $$-x = \sim x + 1 \pmod{2^w}$$. In 8 bits: $$x = 5 = \texttt{00000101}_2$$, invert to `11111010`, add 1 to get `11111011` $$= -128 + 123 = -5$$.
- **Sign extension:** widening a signed value from $$w$$ to $$w'$$ bits replicates the sign bit $$b_{w-1}$$ to the left.
- **Bit shifts:** left shift `<<` multiplies by $$2^k \pmod{2^w}$$; right shift `>>` on unsigned integers is **logical** (fills with 0), while on signed integers it is typically **arithmetic** (fills with the sign bit) — see [8-bit Barrel Shifter (/explore/?lang=en#shifter)]({{ site.baseurl }}/explore/?lang=en#shifter) and [Logic Unit (/explore/?lang=en#logic-unit)]({{ site.baseurl }}/explore/?lang=en#logic-unit).

### Signed/Unsigned Conversions and Undefined Behavior

In standard C:

- **Unsigned overflow** is well-defined modulo $$2^w$$ wrap-around.
- **Signed overflow** is **Undefined Behavior (UB)**. Under `-O2`, the compiler may assume `x + 1 > x` is always true for `int x` and delete naive overflow checks like `if (x + 1 < x)`.
- **Usual arithmetic conversions:** when an operator mixes `int` with `unsigned int` or `size_t`, C converts the signed operand to **unsigned**. Thus `-1 < 0u` becomes `4294967295u < 0u`, yielding `0`.

## Back-of-the-Envelope Numbers

| C integer type | Bits | Minimum | Maximum |
|---|---|---|---|
| `int8_t` / `uint8_t` | $$8$$ | $$-128$$ / $$0$$ | $$127$$ / $$255$$ |
| `int32_t` / `uint32_t` | $$32$$ | $$-2\,147\,483\,648$$ / $$0$$ | $$2\,147\,483\,647$$ / $$4\,294\,967\,295$$ |
| `int64_t` / `uint64_t` | $$64$$ | $$-9.22 \times 10^{18}$$ / $$0$$ | $$9.22 \times 10^{18}$$ / $$1.84 \times 10^{19}$$ |

## Experiment: Catch Overflow with UBSan and Bit-Level Checks

Create `overflow_lab.c`:

```c
#include <stdio.h>
#include <stdint.h>
#include <limits.h>

/* Bit-level check: is x a positive power of two? */
static int is_pow2(uint32_t x) {
    return x != 0 && (x & (x - 1)) == 0;
}

/* Safe signed addition overflow check (no UB) */
static int add_overflow_i32(int32_t a, int32_t b, int32_t *out) {
    return __builtin_add_overflow(a, b, out);
}

int main(void) {
    int neg = -1;
    size_t sz = sizeof(int);
    printf("(-1 < sizeof(int)) = %d\n", neg < sz);

    int32_t sum = 0;
    int ov = add_overflow_i32(INT32_MAX, 1, &sum);
    printf("INT32_MAX + 1 overflow=%d, wrapped=%d\n", ov, sum);

    printf("is_pow2(64)=%d, is_pow2(48)=%d\n", is_pow2(64), is_pow2(48));

    /* Deliberate UB to observe UBSan */
    volatile int32_t a = INT32_MAX;
    int32_t bad = a + 1;
    printf("bad = %d\n", bad);
    return 0;
}
```

Compile with UndefinedBehaviorSanitizer (`-fsanitize=undefined`):

```bash
gcc -O1 -g -Wall -Wextra -fsanitize=undefined overflow_lab.c -o overflow_lab
./overflow_lab
```

Sample output:

```text
(-1 < sizeof(int)) = 0
INT32_MAX + 1 overflow=1, wrapped=-2147483648
is_pow2(64)=1, is_pow2(48)=0
overflow_lab.c:26:19: runtime error: signed integer overflow: 2147483647 + 1 cannot be represented in type 'int'
bad = -2147483648
```

## Common Pitfalls

1. **Counting down with an unsigned loop variable:** `for (size_t i = n - 1; i >= 0; i--)` never terminates because decrementing `0` wraps to `SIZE_MAX`, which still satisfies `i >= 0`.
2. **Using 32-bit `int` to index arrays exceeding $$2^{31}-1$$ elements:** On 64-bit Linux (LP64), `int` remains 32-bit. Use `size_t` or `int64_t`/`ptrdiff_t` for large indices and byte offsets.
3. **Testing overflow with an operation that already triggers UB:** Writing `if (a + b < a)` on `int` can be optimized away by `gcc -O2`. Use `__builtin_add_overflow` or check bounds before adding (`a > INT_MAX - b`).

<div class="textbook-block" markdown="1">

**In ML Systems.** When a tensor exceeds $$2^{31} - 1$$ elements (roughly $$8\text{ GB}$$ in FP32 or $$4\text{ GB}$$ in BF16), 32-bit `int32_t` index math in CUDA/C++ kernels wraps negative. PyTorch kernels explicitly dispatch between a fast `canUse32BitIndexMath()` path (lower register pressure) and a 64-bit `int64_t` fallback.

</div>

## Summary

Two's complement lets hardware share a single adder for signed and unsigned numbers. In C, avoid mixing `int` with `size_t`, use 64-bit types for large indices, and enable `-fsanitize=undefined` during testing to catch signed overflows early.
