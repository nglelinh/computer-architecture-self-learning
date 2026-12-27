---
layout: post
title: "Tensor Cores, Systolic Arrays, and Low Precision"
chapter: "04"
order: 3
lang: en
categories:
- chapter04
lesson_type: required
excerpt: "Specialized matrix hardware: Tensor Core tile MMA instructions, TPU systolic arrays, and why lower precision (BF16/FP8/INT4) multiplies both compute throughput and effective memory bandwidth."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- explain why [Tensor Cores (/explore/?lang=en#tensor-cores)]({{ site.baseurl }}/explore/?lang=en#tensor-cores) deliver $$8\text{–}16\times$$ higher throughput than scalar [FMA (/explore/?lang=en#fma)]({{ site.baseurl }}/explore/?lang=en#fma) units on the same GPU;
- describe rhythmic dataflow in a **systolic array** and how it cuts register-file and SRAM traffic;
- quantify how low precision (BF16, FP8, INT8, INT4) reduces multiplier area, energy, and memory traffic for LLM training and inference.

</div>

## Opening Problem

In scalar FMA matrix multiplication (`d = a*b + c`), fetching/decoding the instruction and reading three operands from the register file consumes **several times more energy** than the floating-point multiply-add itself. Meanwhile, neural networks rarely need FP32's 23 fraction bits (Lesson 01-03). These two facts drove the design of dedicated matrix engines.

## Tensor Cores and Systolic Arrays

### 1. Tensor Cores (NVIDIA GPUs)

Rather than issuing scalar FMAs, a single warp-level **MMA (Matrix Multiply-Accumulate)** instruction on a [Tensor Core (/explore/?lang=en#tensor-cores)]({{ site.baseurl }}/explore/?lang=en#tensor-cores) computes an entire matrix tile — e.g., $$D_{16\times 8} = A_{16\times 16} \cdot B_{16\times 8} + C_{16\times 8}$$ — from **one instruction fetch and decode**, amortizing control overhead across thousands of multiply-adds.

### 2. Systolic Arrays (Google TPUs)

A **systolic array** is a 2D grid of $$M \times M$$ processing elements (PEs, each a small multiply-accumulator; e.g., $$128 \times 128 = 16\,384$$ PEs on a TPU).

- **Weight-stationary dataflow:** weights $$W$$ are pre-loaded into PEs. Activations $$X$$ stream left-to-right from neighbor to neighbor on every clock tick, while partial sums flow top-to-bottom down each column.
- **Architectural gain:** each value read from SRAM enters the grid boundary once and is **reused $$M$$ times** across adjacent PEs without touching the register file or SRAM again, slashing on-chip data-movement energy.

**Design trade-off.** Systolic arrays and Tensor Cores peak on large, dense matrices aligned to hardware tile multiples (16 or 128). Tiny batches (e.g., batch size 1) or irregular sparsity leave many PEs padded with zeros.

## Why Lower Precision Accelerates Both Compute and Memory

1. **[Binary Multiplier (/explore/?lang=en#multiplier)]({{ site.baseurl }}/explore/?lang=en#multiplier) area scales quadratically with significand width:** roughly $$O(M^2)$$. Shrinking significand bits from 23 (FP32) to 7 (BF16) or 3 (FP8 E4M3) shrinks each multiplier by an order of magnitude, fitting $$4\text{–}16\times$$ more math units on the same die.
2. **Linear reduction in HBM bytes:** moving weights from FP32 (4 bytes) to BF16 (2 bytes), FP8/INT8 (1 byte), or INT4 (0.5 bytes) directly speeds up **memory-bound** workloads (such as LLM decoding) by $$2\times, 4\times, 8\times$$.

## Back-of-the-Envelope Numbers: NVIDIA H100 SXM (Dense Peak)

| Format | Peak throughput (TFLOP/s or TOP/s) | Speedup vs. FP32 CUDA Core | Primary LLM role |
|---|---|---|---|
| FP32 (CUDA Core FMA) | $$67\text{ TFLOP/s}$$ | $$1.0\times$$ | Master weights, norms, softmax |
| TF32 (Tensor Core, 19-bit) | $$495\text{ TFLOP/s}$$ | $$7.4\times$$ | Drop-in FP32 acceleration |
| FP16 / BF16 (Tensor Core) | $$989\text{ TFLOP/s}$$ | $$14.8\times$$ | Standard training & high-quality inference |
| FP8 / INT8 (Tensor Core) | $$1\,979\text{ TFLOP/s}$$ | $$29.5\times$$ | FP8 training & high-throughput inference |

## Experiment: Model LLM Inference Speed Across Numeric Formats

Create `quant_roofline.py` to estimate single-batch Decode throughput (memory-bound) and 1024-token Prefill latency (compute-bound) for a 7B model on a GPU with $$1\,000\text{ GB/s}$$ VRAM, $$330\text{ TFLOP/s}$$ BF16, and $$660\text{ TFLOP/s}$$ FP8:

```python
PARAMS = 7e9
BW_GBS = 1000.0  # GB/s

formats = [
    ("FP32", 4.0,  82.0),   # (name, bytes/weight, peak TFLOP/s)
    ("BF16", 2.0, 330.0),
    ("FP8",  1.0, 660.0),
    ("INT4", 0.5, 330.0),   # INT4 dequantized on the fly to BF16 Tensor Cores
]

print(f"{'Format':6s} | {'Weights(GB)':11s} | {'Decode(tok/s)':13s} | {'Prefill 1024(ms)':16s}")
print("-" * 56)
for name, bpw, tflops in formats:
    weight_gb = PARAMS * bpw / 1e9
    # Decode batch=1: streams nearly all weights once per token
    decode_tps = BW_GBS / weight_gb
    # Prefill S=1024: ~2 * PARAMS * S FLOP (compute-bound)
    prefill_ms = (2.0 * PARAMS * 1024) / (tflops * 1e12) * 1e3
    print(f"{name:6s} | {weight_gb:11.1f} | {decode_tps:13.1f} | {prefill_ms:16.1f}")
```

Running `python3 quant_roofline.py` prints:

```text
Format | Weights(GB) | Decode(tok/s) | Prefill 1024(ms)
--------------------------------------------------------
FP32   |        28.0 |          35.7 |            174.8
BF16   |        14.0 |          71.4 |             43.4
FP8    |         7.0 |         142.9 |             21.7
INT4   |         3.5 |         285.7 |             43.4
```

Notice that **INT4 weight quantization** speeds up Decode by $$4\times$$ over BF16 even when dequantized on the fly to BF16 Tensor Cores, because Decode is strictly limited by weight-read bandwidth.

## Common Pitfalls

1. **Unaligned matrix dimensions:** NVIDIA Tensor Cores require dimensions (and leading strides) divisible by 8 (FP16/BF16) or 16 (FP8/INT8); misaligned shapes can fall back to much slower kernels.
2. **Per-tensor quantization with activation outliers:** Large LLMs exhibit outlier channels orders of magnitude larger than typical values; per-group quantization (e.g., 64 or 128 weights per scale factor) preserves accuracy.

## Summary

Tensor Cores and systolic arrays eliminate repeated instruction-fetch and register-file overhead by computing directly on matrix tiles. Paired with low-precision formats (BF16, FP8, INT4), they multiply compute density quadratically while cutting memory traffic linearly for inference.
