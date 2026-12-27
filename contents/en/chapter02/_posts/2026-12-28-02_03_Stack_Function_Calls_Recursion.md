---
layout: post
title: "Stack, Function Calls, and Recursion"
chapter: "02"
order: 3
lang: en
categories:
- chapter02
lesson_type: required
excerpt: "Stack frame layout, caller-saved vs. callee-saved calling conventions, 16-byte stack alignment, stack overflow from deep recursion, and inspecting frames in gdb."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- sketch a call stack frame for nested and recursive calls, showing how `sp`/`rsp` moves downward;
- distinguish **caller-saved** and **callee-saved** registers under RISC-V and x86-64 System V ABIs;
- use `gdb` (`bt`, `info registers`, `x/16gx $sp`) to inspect frames and diagnose stack-overflow `Segmentation fault` crashes.

</div>

## Opening Problem

A recursive function works on small inputs yet crashes with `Segmentation fault` at a depth of a few hundred thousand calls even when gigabytes of RAM remain free. Similarly, when a program crashes deep inside a library, the primary clue is a stack trace of return addresses. Both require understanding how the call stack stores return addresses and local state.

## Stack Frames and Calling Conventions

On both RISC-V and x86-64 Linux, **the stack grows downward from high to low addresses**. When function `A` calls function `B`:

1. **Argument passing:** the first arguments live in registers (`a0`–`a7` on RISC-V; `rdi, rsi, rdx, rcx, r8, r9` on x86-64). Only excess arguments spill onto the stack.
2. **Saving the return address:**
   - On RISC-V: `call B` stores the next instruction address in register `ra` (`x1`). A leaf function (making no further calls) never needs to touch RAM for `ra`.
   - On x86-64: `call B` decrements `rsp` by 8 and pushes the return address (`rip`) directly onto the stack; `ret` pops it back.
3. **Frame allocation (prologue):** decrement `sp`/`rsp` by a multiple of **16 bytes** (ABI alignment requirement for SIMD instructions), save `ra` (for non-leaf functions), the frame pointer `s0`/`rbp`, and any callee-saved registers the function modifies.
4. **Frame teardown (epilogue):** restore saved registers, add back to `sp`/`rsp`, and execute `ret`.

### Caller-Saved vs. Callee-Saved Registers

All functions share one finite register file (see [Registers (/explore/?lang=en#registers)]({{ site.baseurl }}/explore/?lang=en#registers) and [Intel 8086 (/explore/?lang=en#i8086)]({{ site.baseurl }}/explore/?lang=en#i8086)). The ABI splits responsibility to avoid unnecessary memory traffic:

| Register group | RISC-V | x86-64 System V | Rule |
|---|---|---|---|
| **Caller-saved** (volatile) | `t0`–`t6`, `a0`–`a7`, `ra` | `rax, rcx, rdx, rsi, rdi, r8–r11` | Callee may freely overwrite; caller must save if needed across `call` |
| **Callee-saved** (preserved) | `s0`–`s11`, `sp` | `rbx, rbp, r12–r15, rsp` | Callee must restore original values before `ret` |

**Design trade-offs.** Splitting registers lets leaf functions run purely in volatile registers with zero stack traffic, while values live across calls stay in callee-saved registers. For tail recursion (where the recursive call is the final action before `return`), `-O2` replaces `call` with a jump (`jmp`/`j`), reusing a single frame in $$O(1)$$ stack space.

## Back-of-the-Envelope Numbers

| Metric | Typical Linux value |
|---|---|
| Default process stack limit (`ulimit -s`) | $$8\text{ MiB}$$ |
| Typical small recursive stack frame | $$16\text{–}64\text{ bytes}$$ |
| Max recursion depth before overflowing 8 MiB (32-byte frame) | $$\approx 260\,000\text{ calls}$$ |
| Cost of a small non-inlined function call | $$2\text{–}5\text{ cycles}$$ |

## Experiment: Inspect Stack Frames and Stack Overflow with `gdb`

Create `stack_lab.c`:

```c
#include <stdio.h>
#include <stdint.h>

__attribute__((noinline))
uint64_t sum_rec(uint64_t n) {
    if (n == 0) return 0;
    return n + sum_rec(n - 1);
}

int main(void) {
    printf("sum(5) = %lu\n", sum_rec(5));
    return 0;
}
```

Compile without optimization (`-O0 -g`) to preserve explicit frames, and stop inside `sum_rec` when `n == 2`:

```bash
gcc -O0 -g stack_lab.c -o stack_lab
gdb -batch \
    -ex "break sum_rec if n == 2" \
    -ex "run" \
    -ex "bt" \
    -ex "info registers rsp rbp rip rdi" \
    -ex "x/8gx \$rsp" \
    ./stack_lab
```

Sample output:

```text
#0  sum_rec (n=2) at stack_lab.c:6
#1  0x000055555555517a in sum_rec (n=3) at stack_lab.c:7
#2  0x000055555555517a in sum_rec (n=4) at stack_lab.c:7
#3  0x000055555555517a in sum_rec (n=5) at stack_lab.c:7
#4  0x000055555555519e in main () at stack_lab.c:11
rsp            0x7fffffffdc50
rbp            0x7fffffffdc70
rip            0x555555555159 <sum_rec+16>
rdi            0x2
```

Each recursion level moves `rsp` down by 32 bytes (`0x7fffffffdc90` $$\to$$ `0x7fffffffdc70` $$\to$$ `0x7fffffffdc50`), saving the previous `rbp` and the return address `0x55555555517a`. Changing `sum_rec(5)` to `sum_rec(500000)` under `-O0` drives `rsp` past the 8 MiB stack limit into the guard page, raising `SIGSEGV`.

## Common Pitfalls

1. **Allocating multi-megabyte local arrays on the stack:** `double tmp[2000000];` requests $$16\text{ MB}$$ from the stack and crashes immediately on function entry. Allocate large buffers on the heap (`malloc`) or as `static`.
2. **Returning a pointer to a local variable:** Once the function executes `ret`, its stack frame is reclaimed and overwritten by the next function call.
3. **Assuming tail-call optimization runs under `-O0`:** Tail-call elimination requires `-O2` (or `-foptimize-sibling-calls`); under `-O0` every recursive call allocates a fresh frame.

## Summary

The stack grows downward in 16-byte-aligned frames holding return addresses, callee-saved registers, and locals. Knowing the calling convention makes `gdb` stack traces straightforward to read and prevents stack overflows and dangling pointers.
