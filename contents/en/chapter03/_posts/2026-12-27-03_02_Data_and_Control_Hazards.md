---
layout: post
title: "Data and Control Hazards"
chapter: "03"
order: 2
lang: en
categories:
- chapter03
lesson_type: required
excerpt: "Structural, data (RAW), and control hazards in a 5-stage pipeline, forwarding/bypassing paths, load-use stalls, branch flushes, and compiler instruction scheduling."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- identify structural, data (RAW), and control hazards in a 5-stage pipeline;
- trace **forwarding (bypassing)** paths from `EX/MEM` and `MEM/WB` into the ALU and explain why a **load-use hazard** still incurs a 1-cycle stall;
- reschedule independent instructions to fill load-use slots and measure IPC impact with `perf stat`.

</div>

## Opening Problem

Real instructions rarely execute independently: one instruction consumes the register produced by the previous one, or sits immediately after a branch. Without hazard handling, the consumer reads stale values from the register file before the producer reaches `WB`; stalling blindly for every dependency drops IPC to $$0.3\text{–}0.5$$.

## Three Hazard Types and Hardware Solutions

1. **Structural hazard:** two instructions contend for the same hardware unit in one cycle. RISC-V avoids this with split L1 instruction/data caches and a [Register file (/explore/?lang=en#registers)]({{ site.baseurl }}/explore/?lang=en#registers) that writes in the first half of `WB` and reads in the second half of `ID`.
2. **Data hazard (RAW — Read-After-Write):** instruction `I_2` reads register `rd` before `I_1` writes it back.
   - **ALU → ALU (resolved by Forwarding, 0 stalls):** `I_1`'s result is already ready at the end of `EX` (in `EX/MEM`). Bypass wires and [MUXes (/explore/?lang=en#multiplexer)]({{ site.baseurl }}/explore/?lang=en#multiplexer) feed `EX/MEM` (or `MEM/WB`) straight into the [ALU (/explore/?lang=en#alu)]({{ site.baseurl }}/explore/?lang=en#alu) inputs for `I_2`.
   - **Load-use hazard (`ld` → ALU, unavoidable 1-cycle stall):** `ld x1, 0(x2)` produces data only after `MEM` (end of cycle 4), too late for `I_2`'s `EX` stage (start of cycle 4). The [Control Unit (/explore/?lang=en#control-unit)]({{ site.baseurl }}/explore/?lang=en#control-unit) inserts one **bubble (NOP)** and then forwards from `MEM/WB`.
3. **Control hazard:** while a branch such as `beq` is in `IF`/`ID`, its outcome is unknown and subsequent instructions have already entered the pipe. If taken, hardware **flushes** the wrong-path instructions — losing $$1\text{–}3$$ cycles on a 5-stage pipe (and $$12\text{–}20$$ cycles on modern CPUs).

### Instruction Scheduling to Eliminate a Load-Use Stall

| Before scheduling (1 stall) | After scheduling (0 stalls) |
|---|---|
| `ld t0, 0(a0)` | `ld t0, 0(a0)` |
| `addi t0, t0, 1` *(stalls 1 cycle waiting for `t0`)* | `ld t1, 8(a0)` *(independent load fills the slot)* |
| `ld t1, 8(a0)` | `addi t0, t0, 1` *(`t0` forwarded from MEM/WB)* |
| `add a0, t0, t1` | `add a0, t0, t1` |

Compilers at `-O2` apply this scheduling pass automatically to hide load latency.

## Back-of-the-Envelope Numbers

| Hazard (5-stage pipeline with forwarding) | Penalty |
|---|---|
| Back-to-back ALU → ALU (RAW) | $$0\text{ cycles}$$ (EX/MEM → EX forwarding) |
| Load-use (`ld` → immediate consumer) | $$1\text{ cycle}$$ (unless filled by scheduling) |
| Taken branch resolved in `EX` | $$2\text{ cycles}$$ flushed |
| Mispredicted branch on modern OoO CPU (14–19 stages) | $$12\text{–}20\text{ cycles}$$ flushed |

## Experiment: Measure IPC of Dependent vs. Independent Chains

Create `hazard_ipc.c` comparing a single RAW dependency chain against four independent chains doing the exact same arithmetic:

```c
#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>

__attribute__((noinline))
uint64_t dep_chain(uint64_t n) {
    uint64_t a = 1;
    for (uint64_t i = 0; i < n; i++) {
        a = a * 3 + 1;
    }
    return a;
}

__attribute__((noinline))
uint64_t indep_chains(uint64_t n) {
    uint64_t a = 1, b = 2, c = 3, d = 4;
    for (uint64_t i = 0; i < n; i += 4) {
        a = a * 3 + 1;
        b = b * 3 + 1;
        c = c * 3 + 1;
        d = d * 3 + 1;
    }
    return a + b + c + d;
}

int main(int argc, char **argv) {
    uint64_t n = 400000000ULL;
    int mode = (argc > 1) ? atoi(argv[1]) : 0;
    uint64_t r = (mode == 0) ? dep_chain(n) : indep_chains(n);
    printf("mode=%d result=%lu\n", mode, r);
    return 0;
}
```

Compile and measure with `perf stat` (or `/usr/bin/time -p` if hardware counters are unavailable):

```bash
gcc -O2 hazard_ipc.c -o hazard_ipc
perf stat -e cycles,instructions ./hazard_ipc 0
perf stat -e cycles,instructions ./hazard_ipc 1
```

Sample output (x86-64 Linux, identical $$4 \times 10^8$$ operations):

```text
# mode=0 (single RAW dependency chain)
  1,610,000,000  cycles
  1,600,000,000  instructions   # 0.99 insn per cycle

# mode=1 (4 independent chains)
    420,000,000  cycles
  1,300,000,000  instructions   # 3.10 insn per cycle
```

Breaking the RAW chain triples IPC and cuts total cycles nearly $$4\times$$ for the exact same computation.

## Common Pitfalls

1. **Assuming forwarding removes all data hazards:** Forwarding eliminates ALU-to-ALU stalls, but a load-use dependency still costs 1 cycle because memory data is unavailable until after `MEM`.
2. **Wrong forwarding priority:** When both `EX/MEM` and `MEM/WB` write the same destination register, the MUX must prioritize the younger result in `EX/MEM`.

## Summary

Forwarding removes most RAW stalls by routing results straight back to ALU inputs, leaving only load-use hazards to be stalled or hidden by scheduling. Breaking long dependency chains in source code unlocks far higher IPC.
