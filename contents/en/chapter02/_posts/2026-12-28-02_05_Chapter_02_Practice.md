---
layout: post
title: "Chapter Practice: Machine Code and Assembly"
chapter: "02"
order: 5
lang: en
categories:
- chapter02
lesson_type: required
excerpt: "Chapter 02 exercises on reading RISC-V and x86-64 assembly, calling conventions, stack frame analysis, struct padding, and compiler optimization."
---

### Tier 1: Register Roles and Core Instructions

**Exercise 1.1.** In RV64I, state the ABI role and preservation group (caller-saved vs. callee-saved) of each register: `zero`, `ra`, `sp`, `a0`, `t0`, `s1`.

<details markdown="1">
<summary>Solution</summary>

- `zero` (`x0`): hardwired 0.
- `ra` (`x1`): return address (caller-saved).
- `sp` (`x2`): stack pointer (callee-saved).
- `a0` (`x10`): first argument / return value (caller-saved).
- `t0` (`x5`): temporary (caller-saved).
- `s1` (`x9`): saved register (callee-saved).

</details>

**Exercise 1.2.** Explain the difference between `lw a0, 0(a1)` and `lwu a0, 0(a1)` on RV64I when the 4-byte word at address `a1` is `0x80000001`.

<details markdown="1">
<summary>Solution</summary>

- `lw` sign-extends 32 bits to 64 bits: `a0 = 0xFFFFFFFF80000001` ($$-2\,147\,483\,647$$).
- `lwu` zero-extends to 64 bits: `a0 = 0x0000000080000001` ($$2\,147\,483\,649$$).

</details>

### Tier 2: Translating Between C and Assembly

**Exercise 2.1.** Translate the following RV64 function back to C (`a0 = x`, `a1 = y`, both `int64_t`):

```text
mystery:
    bge  a0, a1, .L1
    mv   a0, a1
.L1:
    ret
```

<details markdown="1">
<summary>Solution</summary>

```c
int64_t mystery(int64_t x, int64_t y) {
    return (x >= y) ? x : y; /* returns max(x, y) */
}
```

</details>

**Exercise 2.2.** Compute `sizeof` and every field's `offsetof` for `struct S` on 64-bit Linux, then reorder the fields to minimize size:

```c
struct S {
    char a;
    int b;
    char c;
    void *p;
    short d;
};
```

<details markdown="1">
<summary>Solution</summary>

- **Original:** `a`@0, pad(3), `b`@4..7, `c`@8, pad(7), `p`@16..23, `d`@24..25, pad(6) $$\Rightarrow$$ `sizeof(struct S) = 32` bytes.
- **Reordered (`p, b, d, a, c`):** `p`@0..7, `b`@8..11, `d`@12..13, `a`@14, `c`@15 $$\Rightarrow$$ `sizeof = 16` bytes (zero padding, 50% smaller).

</details>

### Tier 3: Calling Convention and Stack Frames

**Exercise 3.1.** Function `f(x)` calls `g(x)` and returns `x + g(x)`. On RISC-V, why cannot `f` leave `x` in `a0` or `t0` across `call g`? Give two valid ways to preserve `x` and compare them.

<details markdown="1">
<summary>Solution</summary>

Both `a0` and `t0` are **caller-saved**, so `g` may overwrite them. Two valid approaches:

1. **Move `x` into a callee-saved register (`s0`):** save old `s0` in the prologue, `mv s0, a0`, `call g`, `add a0, a0, s0`, restore `s0` in the epilogue.
2. **Spill `x` to `f`'s stack frame (`sd a0, 0(sp)`):** reload with `ld t0, 0(sp)` after `call g`. For a single use after one call, spilling avoids saving/restoring `s0`; if `x` is reused across several calls, keeping it in `s0` is cleaner and faster.

</details>

### Tier 4: Comparing `-O0` vs. `-O2` with `objdump`

**Exercise 4.1.** Compile this tail-recursive function for x86-64 at `-O0` and `-O2` and inspect both with `objdump -d -M intel`:

```c
uint64_t fact_tail(uint64_t n, uint64_t acc) {
    if (n <= 1) return acc;
    return fact_tail(n - 1, n * acc);
}
```

Contrast the `call` instruction emitted at `-O0` with the loop emitted at `-O2`.

<details markdown="1">
<summary>Solution</summary>

- At `-O0`: each step executes `call fact_tail`, allocating a new 32-byte stack frame per decrement of `n`.
- At `-O2`: tail-call elimination converts recursion into a tight loop (`imul rsi, rdi`, `sub rdi, 1`, `cmp rdi, 1`, `jne .loop`) with zero `call` instructions and $$O(1)$$ stack usage.

</details>

### Tier 5: Data Layout Design at Scale

**Exercise 5.1.** A graph engine stores $$5 \times 10^7$$ nodes, each holding `uint64_t id`, `double weight`, `uint32_t degree`, and `uint8_t visited`. Compute total RAM for an optimally ordered AoS (array of structs) versus SoA (four separate arrays). When a pass scans only `visited` across all $$5 \times 10^7$$ nodes to count visited vertices, how many MB must be read from RAM under each layout?

<details markdown="1">
<summary>Solution</summary>

- **AoS (ordered `id`@0, `weight`@8, `degree`@16, `visited`@20, pad(3)):** `sizeof = 24` bytes/node, totaling $$1.2\text{ GB}$$. Scanning `visited` pulls every 24-byte struct into cache lines, transferring the full $$1.2\text{ GB}$$ from RAM.
- **SoA (four arrays):** total RAM is $$5 \times 10^7 \times (8 + 8 + 4 + 1) = 1.05\text{ GB}$$ (zero padding). Scanning `visited[]` reads only $$5 \times 10^7 \times 1\text{ byte} = 50\text{ MB}$$ — a $$24\times$$ reduction in memory traffic.

</details>
