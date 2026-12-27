---
layout: post
title: "Datapath and the 5-Stage Pipeline"
chapter: "03"
order: 1
lang: en
categories:
- chapter03
lesson_type: required
excerpt: "Why CPU clocks hit the power wall, overlapping instructions in a 5-stage pipeline (IF–ID–EX–MEM–WB), D Flip-Flop pipeline registers, and the latency vs. throughput trade-off."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- trace an instruction through the five datapath stages `IF–ID–EX–MEM–WB`;
- distinguish **single-instruction latency** from **instruction throughput** and compute pipeline speedup under imbalanced stages;
- simulate a 5-stage pipeline schedule and count cycles for an independent instruction stream.

</div>

## Opening Problem

Since the mid-2000s, CPU clock frequencies plateaued around $$3\text{–}5\text{ GHz}$$ because dynamic power scales as $$C V^2 f$$ (the power wall). On a single-cycle processor, the clock period must accommodate the slowest instruction (`ld` traversing instruction memory, register file, ALU, data memory, and write-back), leaving most circuits idle for the rest of every cycle.

## The 5-Stage Datapath and Pipeline Registers

Pipelining splits execution into five sequential stages separated by four **pipeline registers** (`IF/ID`, `ID/EX`, `EX/MEM`, `MEM/WB`) built from [D Flip-Flops (/explore/?lang=en#d-flip-flop)]({{ site.baseurl }}/explore/?lang=en#d-flip-flop) that latch state simultaneously on each rising edge of the [Clock (/explore/?lang=en#clock)]({{ site.baseurl }}/explore/?lang=en#clock):

1. **IF (Instruction Fetch):** read the instruction at `PC` and compute `PC + 4`.
2. **ID (Instruction Decode):** the [Instruction Decoder (/explore/?lang=en#decoder)]({{ site.baseurl }}/explore/?lang=en#decoder) extracts the opcode, reads two source registers from [Registers (/explore/?lang=en#registers)]({{ site.baseurl }}/explore/?lang=en#registers), and sign-extends the immediate.
3. **EX (Execute):** the [ALU (/explore/?lang=en#alu)]({{ site.baseurl }}/explore/?lang=en#alu) computes arithmetic/logic results or memory addresses (inputs selected via [4:1 MUX (/explore/?lang=en#multiplexer)]({{ site.baseurl }}/explore/?lang=en#multiplexer)).
4. **MEM (Memory Access):** read or write data memory for `ld`/`sd`; other instructions pass through.
5. **WB (Write Back):** write the final result into destination register `rd`.

See the full datapath overview in [CPU (/explore/?lang=en#cpu)]({{ site.baseurl }}/explore/?lang=en#cpu).

### Design Trade-Off: Latency vs. Throughput

Given combinational stage delays $$t_1, \dots, t_5$$ and pipeline register latch overhead $$t_{\text{reg}}$$:

- **Single-cycle:** $$T_{\text{single}} = \sum_{i=1}^{5} t_i$$.
- **$$k$$-stage pipeline:** clock period is bounded by the slowest stage,
  $$T_{\text{pipe}} = \max_i t_i + t_{\text{reg}}.$$

Completing $$N$$ independent instructions takes $$N + k - 1$$ cycles. As $$N \gg k$$, throughput approaches 1 instruction per cycle (IPC $$\to 1$$), while **individual instruction latency increases** to $$k \cdot T_{\text{pipe}} \ge T_{\text{single}}$$. Over-pipelining (20–30 stages) inflates the $$t_{\text{reg}}$$ overhead and magnifies branch-misprediction penalties.

### Interactive Illustration

{% include interactive-frame.html path="interactives/chapter03/cpu-pipeline-stepper.html?lang=en" title="5-Stage CPU Pipeline & Hazard Stepper (Stall, Forwarding, Flush)" description="Step cycle by cycle through IF–ID–EX–MEM–WB to observe instruction overlap, forwarding, and flushes." height="640px" %}

## Back-of-the-Envelope Numbers

With stage delays IF = $$200\text{ ps}$$, ID = $$150\text{ ps}$$, EX = $$200\text{ ps}$$, MEM = $$250\text{ ps}$$, WB = $$100\text{ ps}$$, and $$t_{\text{reg}} = 20\text{ ps}$$:

| Design | Clock period | Single-instruction latency | Steady-state throughput | Speedup vs. single-cycle |
|---|---|---|---|---|
| Single-cycle | $$900\text{ ps}$$ ($$1.11\text{ GHz}$$) | $$900\text{ ps}$$ | $$1.11\text{ GIPS}$$ | $$1.00\times$$ |
| 5-stage pipeline | $$270\text{ ps}$$ ($$3.70\text{ GHz}$$) | $$1350\text{ ps}$$ | $$3.70\text{ GIPS}$$ | $$3.33\times$$ (below ideal $$5\times$$) |

## Experiment: Simulate a 5-Stage Pipeline in Python

Create `pipe_sim.py` to schedule $$N$$ independent instructions and compare total runtime against a single-cycle design:

```python
STAGES = ["IF", "ID", "EX", "MEM", "WB"]

def simulate_independent(insns, stage_ps, reg_ps=20):
    k = len(STAGES)
    cycles = len(insns) + k - 1
    t_single = sum(stage_ps)
    t_pipe = max(stage_ps) + reg_ps
    print(f"Instructions={len(insns)}, cycles={cycles}")
    print(f"Single-cycle total = {len(insns) * t_single} ps (T={t_single} ps)")
    print(f"Pipelined total    = {cycles * t_pipe} ps (T={t_pipe} ps)")
    print(f"Speedup            = {(len(insns) * t_single) / (cycles * t_pipe):.2f}x\n")
    for c in range(1, min(cycles, 9) + 1):
        row = []
        for s_idx, s_name in enumerate(STAGES):
            i_idx = c - 1 - s_idx
            row.append(f"{s_name}:{insns[i_idx]}" if 0 <= i_idx < len(insns) else f"{s_name}:--")
        print(f"Cycle {c:2d} | " + " | ".join(row))

insns = [f"I{i}" for i in range(1, 6)]
simulate_independent(insns, [200, 150, 200, 250, 100])
```

Running `python3 pipe_sim.py` prints:

```text
Instructions=5, cycles=9
Single-cycle total = 4500 ps (T=900 ps)
Pipelined total    = 2430 ps (T=270 ps)
Speedup            = 1.85x

Cycle  1 | IF:I1 | ID:-- | EX:-- | MEM:-- | WB:--
Cycle  2 | IF:I2 | ID:I1 | EX:-- | MEM:-- | WB:--
Cycle  3 | IF:I3 | ID:I2 | EX:I1 | MEM:-- | WB:--
Cycle  4 | IF:I4 | ID:I3 | EX:I2 | MEM:I1 | WB:--
Cycle  5 | IF:I5 | ID:I4 | EX:I3 | MEM:I2 | WB:I1
```

For $$N = 5$$ instructions, fill/drain overhead limits speedup to $$1.85\times$$; as $$N \to 1000$$, speedup approaches $$900 / 270 = 3.33\times$$.

## Common Pitfalls

1. **Confusing pipeline speedup with lower per-instruction latency:** Pipelining improves **throughput**, not the completion time of a single instruction.
2. **Optimizing a non-bottleneck stage:** Trimming WB from $$100\text{ ps}$$ to $$50\text{ ps}$$ cannot increase clock frequency while MEM remains at $$250\text{ ps}$$.

## Summary

A 5-stage pipeline overlaps consecutive instructions across `IF–ID–EX–MEM–WB` using clocked pipeline registers. Steady-state speedup is governed by the slowest stage plus latch overhead, provided hazards between overlapping instructions are resolved.
