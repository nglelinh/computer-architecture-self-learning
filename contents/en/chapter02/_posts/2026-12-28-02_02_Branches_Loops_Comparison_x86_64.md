---
layout: post
title: "Branches, Loops, and Comparison with x86-64"
chapter: "02"
order: 2
lang: en
categories:
- chapter02
lesson_type: required
excerpt: "Lowering if/else and loops to RISC-V and x86-64 assembly, status flags (ZF, SF, CF, OF), branchless conditional moves (cmov), and RISC vs. CISC trade-offs."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- read and translate `if/else`, `while`, and `for` statements in both RISC-V and x86-64 (Intel syntax) assembly;
- contrast **compare-and-branch** instructions (RISC-V) with **condition-code flags** (`ZF, SF, CF, OF` on x86-64);
- explain how compilers use `cmov` to eliminate branches and summarize RISC vs. CISC design trade-offs.

</div>

## Opening Problem

Compiling the same C loop for RISC-V and x86-64 yields noticeably different assembly: x86-64 uses variable-length instructions (1–15 bytes), allows memory operands inside arithmetic instructions, and splits comparisons (`cmp`) from jumps (`jge`) via status flags, whereas RISC-V loads explicitly with `ld` and folds compare-and-branch into a single `bge` instruction. Understanding both lets you read disassembly on x86-64 servers as fluently as on RISC-V or ARM64.

## Branching Mechanisms: RISC-V vs. x86-64

### Conditional Branches

- **RISC-V (no condition flags):** each branch instruction compares two registers directly and jumps if true: `beq`, `bne`, `blt`/`bge` (signed), and `bltu`/`bgeu` (unsigned). Omitting a global flags register avoids implicit dependencies in out-of-order pipelines.
- **x86-64 (uses `RFLAGS`):** `cmp a, b` (computes `a - b`) or `test a, b` (computes `a & b`) updates four status flags:
  - `ZF` (Zero Flag): result is zero.
  - `SF` (Sign Flag): sign bit of result is 1.
  - `CF` (Carry Flag): unsigned carry/borrow.
  - `OF` (Overflow Flag): signed overflow.
  A subsequent jump (`je`, `jne`, signed `jl`/`jge`, unsigned `jb`/`jae`) tests those flags. You can watch x86 flags update step by step in the [Intel 8086 Emulator (/explore/?lang=en#i8086)]({{ site.baseurl }}/explore/?lang=en#i8086), [Physical 8086 Chip (/explore/?lang=en#ic-8086)]({{ site.baseurl }}/explore/?lang=en#ic-8086), and [4-bit Comparator (/explore/?lang=en#comparator)]({{ site.baseurl }}/explore/?lang=en#comparator).

### Loop Lowering and Branch Elimination (`cmov`)

Under `-O2`, compilers lower `for (i = 0; i < n; i++)` into a **guarded do-while**: check `n <= 0` once before entering, leaving only **one** conditional branch at the bottom of the loop body instead of two jumps per iteration.

For `if (x > best) best = x;`, x86-64 compilers frequently emit `cmovg` (conditional move): compute both outcomes and select via `RFLAGS` without branching, avoiding branch-misprediction penalties (covered in Chapter 03).

| Feature | RISC-V (RV64I) | x86-64 (System V ABI) |
|---|---|---|
| Instruction width | Fixed 4 bytes (2 bytes with RVC) | Variable, 1 to 15 bytes |
| General-purpose registers | 32 (`x0`–`x31`) | 16 (`rax, rbx, rcx, rdx, rsi, rdi, rbp, rsp, r8–r15`) |
| Memory operands in ALU ops | No (pure load-store) | Yes (e.g., `add rax, [rdi + rcx*8]`) |
| First integer argument registers | `a0, a1, a2, a3, a4, a5, a6, a7` | `rdi, rsi, rdx, rcx, r8, r9` |
| Comparison state | Direct inside branch instruction | `RFLAGS` register (`ZF, SF, CF, OF`) |

## Back-of-the-Envelope Numbers

| Metric | Typical value |
|---|---|
| Machine code size of a simple array-sum loop on x86-64 | $$20\text{–}35\text{ bytes}$$ |
| Machine code size of the same loop on RV64I | $$28\text{–}40\text{ bytes}$$ |
| Correctly predicted vs. mispredicted branch cost on modern CPUs | $$1\text{ cycle}$$ vs. $$12\text{–}20\text{ cycles}$$ |

## Experiment: Compare RISC-V and x86-64 Disassembly Side by Side

Create `sum_pos.c` to sum positive elements of an array:

```c
#include <stddef.h>
#include <stdint.h>

int64_t sum_positive(const int64_t *a, size_t n) {
    int64_t s = 0;
    for (size_t i = 0; i < n; i++) {
        if (a[i] > 0) s += a[i];
    }
    return s;
}
```

Compile for both x86-64 (Intel syntax) and RV64:

```bash
gcc -O2 -c sum_pos.c -o sum_pos_x86.o
objdump -d -M intel sum_pos_x86.o

riscv64-linux-gnu-gcc -O2 -c sum_pos.c -o sum_pos_rv64.o
riscv64-linux-gnu-objdump -d sum_pos_rv64.o
```

Sample output — **x86-64 (Intel syntax, `rdi = a`, `rsi = n`):**

```text
0000000000000000 <sum_positive>:
   xor    eax, eax              # s = 0
   test   rsi, rsi              # n == 0?
   je     .done
   lea    rdx, [rdi + rsi*8]    # rdx = a + n (end pointer)
.loop:
   mov    rcx, QWORD PTR [rdi]  # rcx = *a
   lea    r8, [rax + rcx]       # r8 = s + *a
   test   rcx, rcx
   cmovg  rax, r8               # if *a > 0 then s = s + *a (branchless)
   add    rdi, 8
   cmp    rdi, rdx
   jne    .loop
.done:
   ret
```

Sample output — **RISC-V RV64 (`a0 = a`, `a1 = n`):**

```text
0000000000000000 <sum_positive>:
   beq    a1, zero, .done       # if n == 0, return 0
   slli   a1, a1, 3
   add    a1, a0, a1            # a1 = a + n (end pointer)
   li     a5, 0                 # s = 0
.loop:
   ld     a4, 0(a0)             # a4 = *a
   ble    a4, zero, .skip       # if *a <= 0, skip add
   add    a5, a5, a4            # s += *a
.skip:
   addi   a0, a0, 8
   bne    a0, a1, .loop
   mv     a0, a5
   ret
.done:
   li     a0, 0
   ret
```

Notice how `gcc -O2` on x86-64 computes `s + *a` speculatively with `lea` and selects it with `cmovg`, eliminating the inner `if` branch entirely. Base RV64I lacks a conditional-move instruction and uses `ble` instead.

## Common Pitfalls

1. **Confusing AT&T and Intel syntax on x86-64:** `objdump -d` defaults to AT&T syntax (`mov %rdi, %rax` — source first, destination last), opposite to Intel syntax (`mov rax, rdi` — destination first, matching RISC-V). Pass `-M intel` for consistency.
2. **Mixing signed and unsigned branches:** Using `jl`/`blt` on unsigned `size_t` treats values $$\ge 2^{63}$$ as negative; unsigned comparisons require `jb`/`jae` (x86-64) or `bltu`/`bgeu` (RISC-V).

## Summary

RISC-V folds comparison and branching into one fixed-width instruction, while x86-64 separates flag updates (`cmp`/`test`) from conditional jumps (`jcc`) or branchless selection (`cmov`). Reading both side by side reveals how compilers lower control flow to real hardware.
