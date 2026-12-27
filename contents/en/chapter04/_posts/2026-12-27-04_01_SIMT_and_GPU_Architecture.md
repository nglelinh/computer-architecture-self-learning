---
layout: post
title: "Throughput over Latency: SIMT and GPU Architecture"
chapter: "04"
order: 1
lang: en
categories:
- chapter04
lesson_type: required
excerpt: "Throughput-oriented GPU design vs. latency-oriented CPUs, Streaming Multiprocessors (SMs), 32-thread warp SIMT execution, zero-overhead latency hiding, and warp divergence."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- contrast CPU (single-thread latency) and GPU (aggregate throughput) silicon budgets;
- describe the **SIMT** (Single Instruction, Multiple Threads) model, Streaming Multiprocessor (SM) structure, and how **warp schedulers** hide VRAM latency;
- compute the minimum in-flight warps required to saturate memory bandwidth and quantify **warp divergence** penalties.

</div>

## Opening Problem

A datacenter GPU runs at roughly $$1.8\text{ GHz}$$ — less than half a $$4\text{–}5\text{ GHz}$$ CPU — yet multiplies large matrices $$20\text{–}50\times$$ faster. Conversely, running branch-heavy single-threaded pointer chasing on a GPU is an order of magnitude slower than on a CPU. This contrast reflects opposite allocations of chip area.

## GPU Design Philosophy and SIMT

CPUs dedicate most die area to large caches (L1/L2/L3), elaborate branch predictors, and deep out-of-order machinery to minimize single-thread latency. A [GPU (/explore/?lang=en#gpu)]({{ site.baseurl }}/explore/?lang=en#gpu) strips down per-thread control logic and invests the saved area into thousands of arithmetic lanes organized across dozens to over a hundred [SM / Compute Units (/explore/?lang=en#compute-units)]({{ site.baseurl }}/explore/?lang=en#compute-units).

| Dimension | CPU (latency-oriented) | GPU (throughput-oriented) |
|---|---|---|
| Cores / compute units | $$8\text{–}128$$ large cores | $$60\text{–}132$$ SMs (thousands of FMA lanes) |
| OoO & branch prediction | Extensive (300–600 ROB, TAGE) | Minimal (in-order per warp) |
| Memory latency hiding | Large L1/L2/L3 caches + prefetchers | **1-cycle warp switching** (huge $$256\text{ KB}$$/SM register file) |
| Memory bandwidth | $$50\text{–}400\text{ GB/s}$$ (DDR5) | $$900\text{–}3\,350\text{ GB/s}$$ ([GDDR/HBM VRAM (/explore/?lang=en#vram)]({{ site.baseurl }}/explore/?lang=en#vram)) |

### Warps, SIMT, and Latency Hiding

Under **SIMT**, hardware groups 32 threads into a **warp** (64 on some AMD GPUs). All 32 threads share one instruction fetch/decode and execute the same instruction in lockstep, each on its own registers and data.

When Warp 0 issues a load to [VRAM (/explore/?lang=en#vram)]({{ site.baseurl }}/explore/?lang=en#vram) through the [GPU Memory Controller (/explore/?lang=en#memory-controller)]({{ site.baseurl }}/explore/?lang=en#memory-controller) ($$300\text{–}500$$ cycles latency), the **warp scheduler** switches to Warp 1, Warp 2, … on the very next cycle with **zero context-switch overhead**, because every resident warp's registers stay live on-chip.

**Warp divergence.** If 16 threads in a warp take the `if` branch and 16 take `else`, hardware serializes both paths using execution masks — executing `if` with the `else` lanes masked off, then `else` with `if` lanes masked off — halving effective throughput.

## Back-of-the-Envelope Numbers

| Modern GPU metric (e.g., H100 SXM / RTX 4090) | Reference value |
|---|---|
| VRAM access latency (HBM3 / GDDR6X) | $$300\text{–}500\text{ cycles}$$ |
| HBM3 (H100 SXM) vs. GDDR6X (RTX 4090) bandwidth | $$3\,350\text{ GB/s}$$ vs. $$1\,008\text{ GB/s}$$ |
| [PCIe 4.0 x16 / 5.0 x16 (/explore/?lang=en#pcie)]({{ site.baseurl }}/explore/?lang=en#pcie) bandwidth (CPU ↔ GPU) | $$32\text{ GB/s}$$ / $$64\text{ GB/s}$$ per direction |
| Register file per SM | $$256\text{ KB}$$ (65,536 32-bit registers) |

## Experiment: Warp Latency-Hiding Cost Model

Create `gpu_cost_model.py` applying Little's Law to find the in-flight warps required to saturate VRAM bandwidth, plus the cost of warp divergence:

```python
def min_warps_to_hide_latency(bw_gbs, latency_ns, bytes_per_warp_load=128):
    # Required in-flight bytes = Bandwidth * Latency
    in_flight_bytes = bw_gbs * latency_ns  # (GB/s) * ns = bytes
    return in_flight_bytes / bytes_per_warp_load

def divergence_efficiency(active_lanes_if, warp_size=32):
    if active_lanes_if in (0, warp_size):
        return 1.0
    return 0.5  # must serialize both if and else paths

for name, bw, lat in [("RTX 4090 (GDDR6X)", 1008, 350), ("H100 SXM (HBM3)", 3350, 300)]:
    warps = min_warps_to_hide_latency(bw, lat)
    print(f"{name:18s}: in-flight = {bw*lat/1024:.0f} KB -> need >= {warps:.0f} warps ({warps*32:.0f} threads)")

print(f"Efficiency when 1/32 thread diverges: {divergence_efficiency(1)*100:.0f}%")
```

Run the script (and inspect a local GPU if NVIDIA drivers are present):

```bash
python3 gpu_cost_model.py
nvidia-smi --query-gpu=name,memory.total,clocks.max.sm --format=csv 2>/dev/null || echo "No NVIDIA GPU on host"
```

Sample output:

```text
RTX 4090 (GDDR6X) : in-flight = 345 KB -> need >= 2756 warps (88200 threads)
H100 SXM (HBM3)   : in-flight = 981 KB -> need >= 7852 warps (251250 threads)
Efficiency when 1/32 thread diverges: 50%
```

Nearly $$1\text{ MB}$$ of memory requests must be simultaneously in flight on an H100, which is why launching only a few hundred threads starves the GPU.

## Common Pitfalls

1. **Streaming small transfers over PCIe:** [PCIe (/explore/?lang=en#pcie)]({{ site.baseurl }}/explore/?lang=en#pcie) bandwidth ($$32\text{–}64\text{ GB/s}$$) is $$30\text{–}50\times$$ slower than VRAM ($$1\,000\text{–}3\,350\text{ GB/s}$$). Keep tensors resident in VRAM and fuse operations before copying results back to host RAM.
2. **Excessive register usage hurting occupancy:** Each SM has a fixed $$65\,536$$ 32-bit registers. Using 128 registers per thread caps residency at 512 threads (16 warps), leaving too few warps to hide VRAM latency.
3. **Uncoalesced memory accesses:** When 32 threads in a warp read scattered addresses instead of contiguous 128-byte segments, the memory controller issues many separate transactions instead of one.

<div class="textbook-block" markdown="1">

**In ML Systems.** Linear and Attention layers in LLMs expose tens to hundreds of thousands of independent work items across `(batch, heads, seq_len, hidden)` — an exact match for keeping thousands of GPU warps active and hiding HBM3 latency.

</div>

## Summary

GPUs trade single-thread latency for massive aggregate throughput via SIMT: many simple SMs, large register files, and 1-cycle warp switching to hide VRAM latency. High GPU utilization requires abundant parallelism, coalesced memory access, and minimal intra-warp branch divergence.
