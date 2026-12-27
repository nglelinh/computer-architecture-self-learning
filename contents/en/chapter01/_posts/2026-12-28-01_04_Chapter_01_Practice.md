---
layout: post
title: "Chapter Practice: Data Representation"
chapter: "01"
order: 4
lang: en
categories:
- chapter01
lesson_type: required
excerpt: "Chapter 01 exercises covering endianness, two's complement, integer overflow, bit manipulation, and FP32/FP16/BF16/FP8 encoding."
---

### Tier 1: Recall and Basic Conversions

**Exercise 1.1.** The 32-bit integer `0x0A1B2C3D` is stored starting at address `0x2000`. List the four byte values at addresses `0x2000`–`0x2003` under both little-endian and big-endian conventions.

<details markdown="1">
<summary>Solution</summary>

- **Little-endian:** `0x2000: 3D`, `0x2001: 2C`, `0x2002: 1B`, `0x2003: 0A`.
- **Big-endian:** `0x2000: 0A`, `0x2001: 1B`, `0x2002: 2C`, `0x2003: 3D`.

</details>

**Exercise 1.2.** For the 8-bit pattern `11010110`, find its decimal value as: (a) unsigned `uint8_t`, (b) two's complement `int8_t`.

<details markdown="1">
<summary>Solution</summary>

- (a) Unsigned: $$128 + 64 + 16 + 4 + 2 = 214$$.
- (b) Two's complement: $$-128 + 64 + 16 + 4 + 2 = -42$$ (or $$214 - 256 = -42$$).

</details>

### Tier 2: IEEE 754 Encoding and Decoding

**Exercise 2.1.** Encode $$6.75$$ into: (a) FP32 (8 hex digits), (b) FP16 (4 hex digits), and (c) BF16 (4 hex digits).

<details markdown="1">
<summary>Solution</summary>

$$6.75 = 6 + \frac{3}{4} = (110.11)_2 = 1.1011_2 \times 2^2.$$

- (a) **FP32:** $$s = 0$$, $$e = 2 + 127 = 129 = \texttt{10000001}_2$$, $$f = \texttt{101100...0}_2$$ $$\Rightarrow$$ `0x40D80000`.
- (b) **FP16:** $$s = 0$$, $$e = 2 + 15 = 17 = \texttt{10001}_2$$, $$f = \texttt{1011000000}_2$$ $$\Rightarrow$$ `0 10001 1011000000` = `0x46C0`.
- (c) **BF16:** upper 16 bits of FP32 `0x40D80000` $$\Rightarrow$$ `0x40D8`.

</details>

**Exercise 2.2.** Decode the FP16 bit pattern `0xBC00` to decimal.

<details markdown="1">
<summary>Solution</summary>

`0xBC00` = `1 01111 0000000000`: $$s = 1$$, $$e = 15$$ ($$e - 15 = 0$$), $$f = 0$$.
Value: $$(-1)^1 \cdot 1.0 \cdot 2^0 = -1.0$$.

</details>

### Tier 3: Bit Manipulation

**Exercise 3.1.** Using only bitwise operators `& | ^ ~ << >>` and addition/subtraction (no branches, loops, or multiply/divide), write `int32_t abs_no_branch(int32_t x)` computing the absolute value of `x` (assuming $$x \neq \texttt{INT32\_MIN}$$).

<details markdown="1">
<summary>Solution</summary>

```c
int32_t abs_no_branch(int32_t x) {
    int32_t mask = x >> 31; /* 0 if x >= 0, -1 (0xFFFFFFFF) if x < 0 */
    return (x ^ mask) - mask;
}
```

When $$x \ge 0$$: `mask = 0`, yielding `x`. When $$x < 0$$: `mask = -1`, yielding `(~x) + 1 = -x`.

</details>

### Tier 4: Overflow and Precision Debugging

**Exercise 4.1.** Identify two potential bugs in this matrix allocator and rewrite it safely:

```c
void *alloc_matrix(int rows, int cols) {
    if (rows <= 0 || cols <= 0) return NULL;
    return malloc(rows * cols * sizeof(double));
}
```

<details markdown="1">
<summary>Solution</summary>

- Bug 1: `rows * cols` executes in 32-bit signed `int` before multiplying by `sizeof(double)`; if $$rows \times cols \ge 2^{31}$$, signed overflow (UB) occurs.
- Bug 2: even in `size_t`, untrusted dimensions can still overflow when multiplied by `sizeof(double)`.

Safe version:

```c
void *alloc_matrix(size_t rows, size_t cols) {
    if (rows == 0 || cols == 0) return NULL;
    size_t elems, bytes;
    if (__builtin_mul_overflow(rows, cols, &elems)) return NULL;
    if (__builtin_mul_overflow(elems, sizeof(double), &bytes)) return NULL;
    return malloc(bytes);
}
```

</details>

### Tier 5: Model Weight Storage Analysis

**Exercise 5.1.** A 7B-parameter LLM has $$7 \times 10^9$$ weights. Compute the minimum memory required for weights alone in FP32, BF16, FP8, and INT4 (2 weights per byte). On a 16 GB VRAM GPU, explain how tightly BF16 fits compared to INT4 when accounting for KV cache.

<details markdown="1">
<summary>Solution</summary>

- **FP32 (4 bytes):** $$28 \times 10^9\text{ bytes} \approx 26.1\text{ GiB}$$.
- **BF16 (2 bytes):** $$14 \times 10^9\text{ bytes} \approx 13.0\text{ GiB}$$.
- **FP8 (1 byte):** $$7 \times 10^9\text{ bytes} \approx 6.5\text{ GiB}$$.
- **INT4 (0.5 bytes):** $$3.5 \times 10^9\text{ bytes} \approx 3.26\text{ GiB}$$ (roughly $$3.6\text{ GiB}$$ including per-group quantization scales).

On a 16 GB GPU, BF16 leaves only $$2\text{–}3\text{ GiB}$$ for CUDA context and KV cache (limiting sequence length), whereas INT4 leaves over $$11\text{ GiB}$$ for KV cache and larger batch sizes.

</details>
