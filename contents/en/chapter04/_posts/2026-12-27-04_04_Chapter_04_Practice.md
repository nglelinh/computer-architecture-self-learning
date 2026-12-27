---
layout: post
title: "Chapter Practice: GPUs and Accelerators"
chapter: "04"
order: 4
lang: en
categories:
- chapter04
lesson_type: required
excerpt: "Chapter 04 exercises on SIMT, warp divergence, Little's Law for VRAM bandwidth, Roofline analysis, systolic array utilization, and FlashAttention HBM traffic."
---

### Tier 1: Core Identification

**Exercise 1.1.** Classify each workload as **memory-bound** or **compute-bound** on a modern GPU: (a) elementwise ReLU over $$10^8$$ floats, (b) $$4096 \times 4096$$ BF16 GEMM, (c) LLM Decode at batch size 1, (d) LLM Prefill over 2048 tokens.

<details markdown="1">
<summary>Solution</summary>

- **Memory-bound:** (a) ReLU ($$I < 0.25\text{ FLOP/byte}$$), (c) Decode batch 1 (GEMV, $$I \approx 1\text{ FLOP/byte}$$).
- **Compute-bound:** (b) $$4096 \times 4096$$ BF16 GEMM ($$I \approx 1365\text{ FLOP/byte}$$), (d) 2048-token Prefill (large GEMM, $$I > 500\text{ FLOP/byte}$$).

</details>

**Exercise 1.2.** In a 32-thread GPU warp, 31 threads (`tid < 31`) take branch `A` (20 cycles) while 1 thread (`tid == 31`) takes branch `B` (20 cycles). How many cycles does the warp take to finish the `if/else` block?

<details markdown="1">
<summary>Solution</summary>

$$20 + 20 = 40\text{ cycles}$$, because hardware serializes both paths with execution masks even when only a single thread diverges.

</details>

### Tier 2: Roofline Calculations

**Exercise 2.1.** A GPU has $$P_{\text{peak}} = 500\text{ TFLOP/s}$$ (BF16) and HBM bandwidth $$B_{\text{peak}} = 2\,000\text{ GB/s}$$. Compute: (a) the Roofline ridge point $$I^*$$; (b) maximum achievable performance for a kernel with $$I = 40\text{ FLOP/byte}$$.

<details markdown="1">
<summary>Solution</summary>

- (a) $$I^* = \frac{500 \times 10^{12}}{2\,000 \times 10^9} = 250\text{ FLOP/byte}$$.
- (b) Since $$I = 40 < 250$$, the kernel is **memory-bound**:
  $$P_{\max} = 2\,000 \times 40 = 80\text{ TFLOP/s}$$ (only $$16\%$$ of peak compute).

</details>

**Exercise 2.2.** A GPU has $$1\,600\text{ GB/s}$$ VRAM bandwidth and $$400\text{ ns}$$ memory latency. Using Little's Law, compute minimum in-flight bytes and minimum active warps assuming $$128\text{ bytes}$$ per warp load transaction.

<details markdown="1">
<summary>Solution</summary>

$$\text{In-flight bytes} = 1\,600\text{ GB/s} \times 400\text{ ns} = 640\,000\text{ bytes} \approx 625\text{ KiB}.$$

Minimum warps: $$640\,000 / 128 = 5\,000\text{ warps}$$ ($$160\,000$$ threads).

</details>

### Tier 3: SM Register Occupancy

**Exercise 3.1.** An SM provides $$65\,536$$ 32-bit registers and supports up to $$2\,048$$ resident threads (64 warps). If a kernel allocates $$96$$ registers per thread, what is the maximum resident thread count and theoretical occupancy?

<details markdown="1">
<summary>Solution</summary>

$$\lfloor 65\,536 / 96 \rfloor = 682$$ threads, rounded down to whole 32-thread warps gives $$21\text{ warps} = 672\text{ threads}$$.
Theoretical occupancy: $$672 / 2\,048 \approx 32.8\%$$.

</details>

### Tier 4: Systolic Array Utilization

**Exercise 4.1.** A $$128 \times 128$$ weight-stationary systolic array holds $$W \in \mathbb{R}^{128 \times 128}$$. Multiplying $$X \cdot W$$ for $$X \in \mathbb{R}^{B \times 128}$$ takes $$B + 2 \cdot 128 - 1$$ cycles (including diagonal fill and drain). Compute array utilization $$\eta = \frac{B}{B + 255}$$ for (a) $$B = 1$$, (b) $$B = 128$$, and (c) $$B = 1024$$.

<details markdown="1">
<summary>Solution</summary>

- (a) $$B = 1$$: $$\eta = 1 / 256 \approx 0.39\%$$.
- (b) $$B = 128$$: $$\eta = 128 / 383 \approx 33.4\%$$.
- (c) $$B = 1024$$: $$\eta = 1024 / 1279 \approx 80.1\%$$.

</details>

### Tier 5: HBM Traffic — Standard Attention vs. FlashAttention

**Exercise 5.1.** Consider one BF16 Attention head (2 bytes/element) with sequence length $$N = 8192$$ and head dimension $$d = 128$$.

- **Standard Attention:** transfers $$4 N^2 + 4 N d$$ elements across HBM (reading $$Q, K, V$$, writing $$O$$, plus writing/reading the $$N \times N$$ score and softmax matrices).
- **FlashAttention (tiled in SRAM):** never materializes $$N \times N$$ in HBM; assume $$K, V$$ are streamed $$8$$ times across $$Q$$ tiles for a total of $$18 N d$$ elements transferred.

Compute total HBM traffic in MiB for both methods and the traffic reduction factor.

<details markdown="1">
<summary>Solution</summary>

With $$N = 8192, d = 128$$: $$N d = 1\,048\,576$$ elements ($$2\text{ MiB}$$ in BF16), and $$N^2 = 67\,108\,864$$ elements ($$128\text{ MiB}$$ in BF16).

- **Standard Attention:** $$(4 \times 128 + 4 \times 2)\text{ MiB} = 520\text{ MiB}$$.
- **FlashAttention:** $$18 \times 2\text{ MiB} = 36\text{ MiB}$$.

FlashAttention cuts HBM traffic by $$520 / 36 \approx 14.4\times$$ by keeping the $$N \times N$$ matrix inside on-chip SRAM.

</details>
