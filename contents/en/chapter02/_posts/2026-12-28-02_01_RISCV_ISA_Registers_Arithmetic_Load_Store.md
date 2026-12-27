---
layout: post
title: "RISC-V ISA: Registers, Arithmetic, and Load/Store"
chapter: "02"
order: 1
lang: en
categories:
- chapter02
lesson_type: required
excerpt: "The RV64I load-store instruction set, 32 general-purpose registers, six fixed 32-bit instruction formats, and reading assembly emitted by riscv64-linux-gnu-gcc."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- explain the **load-store** model of 64-bit RISC-V (RV64I) and the roles of its 32 general-purpose registers (`x0`–`x31`);
- read and write core arithmetic, logical, and memory instructions (`add`, `addi`, `sub`, `slli`, `ld`, `lw`, `sd`, `sw`);
- decode R-type and I-type instruction bit fields and compare C code against `riscv64-linux-gnu-objdump -d` output.

</div>

## Opening Problem

A single line of C such as `a[i] = b[i] + c;` hides how many memory accesses occur, which values live in registers, and how many machine instructions execute. Understanding performance and low-level bugs requires reading the **Instruction Set Architecture (ISA)** — the exact contract between compiler and processor hardware.

## The RISC-V (RV64I) Architecture and Design Trade-Offs

RISC-V follows a **RISC load-store** design:

1. **Arithmetic and logic operate strictly on registers:** no instruction adds directly to a RAM location. Updating memory requires loading (`ld`/`lw`) into a register, computing in the ALU, and storing (`sd`/`sw`) back.
2. **Fixed 32-bit instruction width** (with optional 16-bit RVC compressed instructions): the [Instruction Decoder (/explore/?lang=en#decoder)]({{ site.baseurl }}/explore/?lang=en#decoder) and [Control Unit (/explore/?lang=en#control-unit)]({{ site.baseurl }}/explore/?lang=en#control-unit) always know the next instruction starts at `PC + 4`.
3. **32 64-bit registers (`x0`–`x31`):** see [Registers (/explore/?lang=en#registers)]({{ site.baseurl }}/explore/?lang=en#registers) and the full [CPU (/explore/?lang=en#cpu)]({{ site.baseurl }}/explore/?lang=en#cpu).

| Register | ABI name | Primary role |
|---|---|---|
| `x0` | `zero` | Hardwired constant $$0$$ (writes to `x0` are discarded) |
| `x1` | `ra` | Return address for function calls |
| `x2` | `sp` | Stack pointer |
| `x5`–`x7`, `x28`–`x31` | `t0`–`t6` | Temporaries (caller-saved) |
| `x8`–`x9`, `x18`–`x27` | `s0`–`s11` | Saved registers (callee-saved; `s0` also serves as frame pointer `fp`) |
| `x10`–`x17` | `a0`–`a7` | Function arguments and return values (`a0`, `a1`) |

**Design trade-offs.** Keeping instruction width fixed at 32 bits and pinning register fields (`rs1` at bits 19:15, `rs2` at bits 24:20, `rd` at bits 11:7) across all formats lets the hardware read the register file in parallel with opcode decoding, shortening the critical path. The trade-off is lower code density than x86-64 without the RVC extension, and 32-bit constants require two instructions (`lui` + `addi`).

### Six Fixed 32-Bit Instruction Formats

| Format | Bit layout (bit 31 down to 0) | Example |
|---|---|---|
| **R-type** | `funct7[31:25] \| rs2[24:20] \| rs1[19:15] \| funct3[14:12] \| rd[11:7] \| opcode[6:0]` | `add x10, x11, x12` |
| **I-type** | `imm[11:0] \| rs1[19:15] \| funct3[14:12] \| rd[11:7] \| opcode[6:0]` | `addi x10, x10, 4`; `ld x10, 8(x11)` |
| **S-type** | `imm[11:5] \| rs2[24:20] \| rs1[19:15] \| funct3[14:12] \| imm[4:0] \| opcode[6:0]` | `sd x10, 16(x2)` |
| **B-type** | `imm[12\|10:5] \| rs2 \| rs1 \| funct3 \| imm[4:1\|11] \| opcode` | `beq x10, x11, label` |
| **U-type** | `imm[31:12] \| rd[11:7] \| opcode[6:0]` | `lui x10, 0x12345` |
| **J-type** | `imm[20\|10:1\|11\|19:12] \| rd[11:7] \| opcode[6:0]` | `jal x1, func` |

*Note:* Every format keeps `opcode` in bits 6:0 and preserves `rs1`, `rs2`, and `rd` positions. On RV64I, `lw` sign-extends a 32-bit word into 64 bits; use `lwu` for zero-extended unsigned 32-bit loads.

## Back-of-the-Envelope Numbers

| RV64I characteristic | Value |
|---|---|
| Base integer instructions in RV64I | $$\approx 47\text{ instructions}$$ |
| Standard instruction size | $$4\text{ bytes (32 bits)}$$ |
| General-purpose integer register file | $$32 \times 64\text{ bits} = 256\text{ bytes}$$ |
| Signed immediate range in I-type / S-type | $$[-2048,\, 2047]$$ (12-bit two's complement) |

## Experiment: Compile C to RV64 and Disassemble

Create `rv_intro.c`:

```c
#include <stdint.h>

int64_t scale_add(const int64_t *arr, int64_t i, int64_t c) {
    return (arr[i] << 2) + c;
}
```

Compile to assembly and disassemble the object file:

```bash
riscv64-linux-gnu-gcc -O2 -S rv_intro.c -o rv_intro.s
riscv64-linux-gnu-gcc -O2 -c rv_intro.c -o rv_intro.o
riscv64-linux-gnu-objdump -d rv_intro.o
```

Sample output of `objdump -d rv_intro.o` (arguments: `a0 = arr`, `a1 = i`, `a2 = c`):

```text
0000000000000000 <scale_add>:
   0:   00359593          slli    a1, a1, 0x3     # a1 = i * 8 (8 bytes per int64_t)
   4:   00b50533          add     a0, a0, a1      # a0 = &arr[i]
   8:   00053503          ld      a0, 0(a0)       # a0 = arr[i]
   c:   00251513          slli    a0, a0, 0x2     # a0 = arr[i] << 2
  10:   00c50533          add     a0, a0, a2      # a0 = (arr[i] << 2) + c
  14:   00008067          ret                     # jalr zero, 0(ra)
```

Inspecting the first machine word `0x00359593` (I-type `slli a1, a1, 3`): `opcode = 0010011_2`, `rd = 11 (a1)`, `funct3 = 001_2`, `rs1 = 11 (a1)`, `shamt = 3`.

## Common Pitfalls

1. **Forgetting element-size scaling:** The address `&arr[i]` of an `int64_t` array is `arr + 8 * i`, not `arr + i`. Assembly shifts `i` left by 3 (`slli a1, a1, 3`) before adding the base pointer.
2. **Reversing store operands:** `sd rs2, offset(rs1)` writes the value of **`rs2`** into memory at **`rs1 + offset`** — opposite to the destination-first feel of `ld rd, offset(rs1)`.
3. **Using `lw` instead of `lwu` for `uint32_t`:** `lw` sign-extends bit 31 across the upper 32 bits of the 64-bit register; unsigned 32-bit values with bit 31 set require `lwu`.

## Summary

RV64I expresses computation and memory access with a small, fixed-width 32-bit instruction set and 32 registers. Knowing the six instruction formats and ABI register roles (`a0`–`a7`, `t0`–`t6`, `s0`–`s11`) lets you map any C expression straight to executed machine code.
