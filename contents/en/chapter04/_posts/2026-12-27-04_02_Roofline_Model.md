---
layout: post
title: "The Roofline Model: Compute-Bound and Memory-Bound"
chapter: "04"
order: 2
lang: en
categories:
- chapter04
lesson_type: required
excerpt: "Arithmetic intensity (FLOP/byte), the Roofline ridge point, distinguishing memory-bound from compute-bound kernels, AXPY vs. GEMM benchmarks, and FlashAttention."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- define **Arithmetic Intensity (AI)** and derive the **Roofline** upper bound on performance;
- compute the **ridge point** of a CPU or GPU to classify kernels as **memory-bound** or **compute-bound**;
- benchmark AXPY against GEMM and explain how FlashAttention overcomes the HBM bandwidth bottleneck.

</div>

## Opening Problem

Upgrading to a GPU with twice the peak TFLOP/s often speeds up ReLU, LayerNorm, or single-batch LLM token decoding by only $$10\text{–}20\%$$. The arithmetic units sit idle waiting for bytes from memory: adding FLOPs helps nothing when memory bandwidth is the bottleneck.

## The Roofline Model and Arithmetic Intensity

For a kernel performing $$W$$ floating-point operations while moving $$Q$$ bytes between main memory (RAM or [VRAM (/explore/?lang=en#vram)]({{ site.baseurl }}/explore/?lang=en#vram)) and the processor:

<div class="textbook-definition" markdown="1">

**Definition (Arithmetic Intensity and Roofline Bound).**
**Arithmetic Intensity** is the ratio of arithmetic work to memory traffic:

$$I = \frac{W}{Q} \quad \left[\frac{\text{FLOP}}{\text{byte}}\right].$$

On hardware with peak compute $$P_{\text{peak}}$$ (FLOP/s) and peak memory bandwidth $$B_{\text{peak}}$$ (bytes/s), achieved performance $$P$$ is bounded by:

$$P \le \min\!\left(P_{\text{peak}},\; B_{\text{peak}} \cdot I\right).$$

</div>

The intersection of the memory-bandwidth slope and the compute ceiling is the **ridge point**:

$$I^* = \frac{P_{\text{peak}}}{B_{\text{peak}}}.$$

- **If $$I < I^*$$ (Memory-bound):** performance is limited by memory bandwidth ($$P \approx B_{\text{peak}} \cdot I$$). Speedups require **moving fewer bytes** (lower precision, kernel fusion, or tiling), not reducing ALU instructions.
- **If $$I > I^*$$ (Compute-bound):** data arrives fast enough; performance is bounded by [FMA (/explore/?lang=en#fma)]({{ site.baseurl }}/explore/?lang=en#fma) or [Tensor Cores (/explore/?lang=en#tensor-cores)]({{ site.baseurl }}/explore/?lang=en#tensor-cores).

### Hand Calculations for Three Workloads (FP32, 4 bytes/element)

1. **AXPY (`y[i] = a*x[i] + y[i]`):** $$2\text{ FLOP}$$ per element, reading `x[i]`, `y[i]` and writing `y[i]` ($$12\text{ bytes}$$):
   $$I_{\text{AXPY}} = \frac{2}{12} = 0.167\text{ FLOP/byte} \quad (\text{strongly memory-bound}).$$
2. **$$N \times N$$ GEMM ($$C = A \cdot B$$):** $$2 N^3\text{ FLOP}$$, minimum $$3 N^2 \cdot 4 = 12 N^2\text{ bytes}$$ transferred when tiled well:
   $$I_{\text{GEMM}} = \frac{2 N^3}{12 N^2} = \frac{N}{6}\text{ FLOP/byte}.$$
   At $$N = 2048$$, $$I_{\text{GEMM}} \approx 341\text{ FLOP/byte}$$ (compute-bound).
3. **LLM Inference — Decode (batch = 1, BF16):** multiplying weight matrix $$W \in \mathbb{R}^{d \times d}$$ by a **single** token vector $$x \in \mathbb{R}^d$$ (GEMV) performs $$2 d^2\text{ FLOP}$$ while streaming $$2 d^2\text{ bytes}$$ of weights from HBM $$\Rightarrow I \approx 1\text{ FLOP/byte}$$ (**heavily memory-bound**). By contrast, **Prefill** with $$S = 1024$$ tokens (GEMM) reaches $$I \approx 512\text{ FLOP/byte}$$ (**compute-bound**).

## Back-of-the-Envelope Numbers: Hardware Ridge Points

| Hardware | $$P_{\text{peak}}$$ | $$B_{\text{peak}}$$ | Ridge point $$I^* = P_{\text{peak}} / B_{\text{peak}}$$ |
|---|---|---|---|
| x86-64 CPU (1 AVX2 FP32 core) | $$100\text{ GFLOP/s}$$ | $$30\text{ GB/s}$$ | $$3.3\text{ FLOP/byte}$$ |
| NVIDIA RTX 4090 (FP16 Tensor Core) | $$330\text{ TFLOP/s}$$ | $$1.008\text{ TB/s}$$ | $$327\text{ FLOP/byte}$$ |
| NVIDIA H100 SXM (BF16 Tensor Core) | $$989\text{ TFLOP/s}$$ | $$3.35\text{ TB/s}$$ | $$295\text{ FLOP/byte}$$ |

Modern GPUs have ridge points around $$300\text{ FLOP/byte}$$; any kernel below that intensity is bottlenecked by VRAM bandwidth.

## Experiment: Benchmark AXPY vs. GEMM on CPU

Create `roofline_lab.c`:

```c
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

static double now_s(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return ts.tv_sec + ts.tv_nsec * 1e-9;
}

int main(void) {
    /* 1. AXPY: y[i] = 2.0f * x[i] + y[i], N = 16M floats (64 MB/array -> exceeds L3) */
    const size_t N = 1 << 24;
    float *x = aligned_alloc(64, N * sizeof(float));
    float *y = aligned_alloc(64, N * sizeof(float));
    for (size_t i = 0; i < N; i++) { x[i] = 1.0f; y[i] = 2.0f; }

    double t0 = now_s();
    for (int r = 0; r < 10; r++)
        for (size_t i = 0; i < N; i++) y[i] = 2.0f * x[i] + y[i];
    double dt_axpy = now_s() - t0;
    double axpy_gflops = (10.0 * 2.0 * N) / (dt_axpy * 1e9);
    double axpy_gbs    = (10.0 * 12.0 * N) / (dt_axpy * 1e9);
    printf("AXPY (AI=0.167): %.2f GFLOP/s, %.1f GB/s (y[0]=%.1f)\n",
           axpy_gflops, axpy_gbs, y[0]);

    /* 2. GEMM M=512 (reuses data in L2/L3 cache) */
    const int M = 512;
    float *A = aligned_alloc(64, M * M * sizeof(float));
    float *B = aligned_alloc(64, M * M * sizeof(float));
    float *C = aligned_alloc(64, M * M * sizeof(float));
    for (int i = 0; i < M * M; i++) { A[i] = 1.0f; B[i] = 1.0f; C[i] = 0.0f; }

    t0 = now_s();
    for (int i = 0; i < M; i++)
        for (int k = 0; k < M; k++) {
            float aik = A[i * M + k];
            for (int j = 0; j < M; j++) C[i * M + j] += aik * B[k * M + j];
        }
    double dt_gemm = now_s() - t0;
    double gemm_gflops = (2.0 * M * M * M) / (dt_gemm * 1e9);
    printf("GEMM M=512 (AI~85): %.2f GFLOP/s (C[0]=%.1f)\n", gemm_gflops, C[0]);

    free(x); free(y); free(A); free(B); free(C);
    return 0;
}
```

Compile and run:

```bash
gcc -O3 -march=native -ffast-math roofline_lab.c -o roofline_lab
./roofline_lab
```

Sample output (single x86-64 AVX2 core):

```text
AXPY (AI=0.167): 4.10 GFLOP/s, 24.6 GB/s (y[0]=22.0)
GEMM M=512 (AI~85): 46.80 GFLOP/s (C[0]=512.0)
```

AXPY saturates RAM bandwidth ($$24.6\text{ GB/s}$$) at just $$4.1\text{ GFLOP/s}$$, whereas GEMM achieves over $$46\text{ GFLOP/s}$$ on the exact same core thanks to data reuse.

## Common Pitfalls

1. **Ignoring cache write-allocate traffic:** On CPUs, writing to a cold output array first fetches the cache line from RAM, increasing effective traffic unless non-temporal stores are used.
2. **Trimming FLOPs in a memory-bound kernel:** Reducing arithmetic count without lowering memory traffic leaves runtime virtually unchanged.

<div class="textbook-block" markdown="1">

**In ML Systems — FlashAttention.** Standard Attention $$\text{softmax}(Q K^\top / \sqrt{d}) V$$ materializes the $$N \times N$$ score matrix in HBM and reads it back for softmax, making long-context attention **memory-bound**. **FlashAttention** (Dao et al., 2022) tiles $$Q, K, V$$ inside fast on-chip SRAM, running online softmax and multiplying by $$V$$ without ever writing the $$N \times N$$ matrix to HBM — raising arithmetic intensity and running $$2\text{–}4\times$$ faster despite slightly more FLOPs.

</div>

## Summary

The Roofline model reduces performance diagnosis to comparing a kernel's arithmetic intensity $$I$$ against the hardware ridge point $$I^* = P_{\text{peak}} / B_{\text{peak}}$$. Memory-bound kernels improve by cutting byte traffic; compute-bound kernels improve by maximizing arithmetic unit utilization.
