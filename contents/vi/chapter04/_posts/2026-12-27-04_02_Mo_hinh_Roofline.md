---
layout: post
title: "Mô hình Roofline: compute-bound và memory-bound"
chapter: "04"
order: 2
lang: vi
categories:
- chapter04
lesson_type: required
excerpt: "Cường độ tính toán (FLOP/byte), điểm gãy Roofline (ridge point), phân biệt tác vụ compute-bound với memory-bound, thí nghiệm AXPY so với GEMM và liên hệ với FlashAttention."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- định nghĩa **cường độ tính toán (Arithmetic Intensity — AI)** và thiết lập chặn trên hiệu năng theo **mô hình Roofline**;
- tính **điểm gãy (ridge point)** của một CPU hoặc GPU để xác định ngay một phép toán là **memory-bound** hay **compute-bound**;
- đo và so sánh hiệu năng thực đạt của phép cộng vector (AXPY) với nhân ma trận (GEMM) và giải thích cách FlashAttention vượt nút thắt băng thông HBM.

</div>

## Vấn đề mở đầu

Nâng cấp lên một GPU mới có số TFLOP/s cao gấp đôi đôi khi chỉ làm các phép toán như ReLU, LayerNorm hay bước sinh từng token của LLM (batch size = 1) nhanh hơn $$10\text{–}20\%$$. Nguyên nhân: bộ tính toán FMA đang ngồi chờ dữ liệu chảy từ bộ nhớ lên. Tăng năng lực tính toán không mang lại lợi ích nào nếu băng thông bộ nhớ mới là nút thắt.

## Mô hình Roofline và Cường độ tính toán

Xét một thuật toán thực hiện $$W$$ phép toán dấu phẩy động (FLOP) và truyền $$Q$$ byte giữa bộ nhớ chính (RAM hoặc [VRAM (/explore/#vram)]({{ site.baseurl }}/explore/#vram)) với bộ xử lý:

<div class="textbook-definition" markdown="1">

**Định nghĩa (Cường độ tính toán và chặn trên Roofline).**
**Cường độ tính toán (Arithmetic Intensity)** là số phép tính thực hiện trên mỗi byte truyền từ bộ nhớ:

$$I = \frac{W}{Q} \quad \left[\frac{\text{FLOP}}{\text{byte}}\right].$$

Với một phần cứng có năng lực tính toán đỉnh $$P_{\text{peak}}$$ (FLOP/s) và băng thông bộ nhớ đỉnh $$B_{\text{peak}}$$ (byte/s), hiệu năng thực đạt $$P$$ luôn bị chặn bởi:

$$P \le \min\!\left(P_{\text{peak}},\; B_{\text{peak}} \cdot I\right).$$

</div>

Giao điểm giữa đường nghiêng băng thông và trần tính toán là **điểm gãy (ridge point)**:

$$I^* = \frac{P_{\text{peak}}}{B_{\text{peak}}}.$$

- **Nếu $$I < I^*$$ (Memory-bound):** tốc độ bị giới hạn bởi băng thông bộ nhớ ($$P \approx B_{\text{peak}} \cdot I$$). Muốn tăng tốc, phải **giảm lượng byte truyền** (nén định dạng, gộp kernel — kernel fusion, hoặc chia ô — tiling) chứ không phải tối ưu số lệnh ALU.
- **Nếu $$I > I^*$$ (Compute-bound):** dữ liệu đã về kịp; tốc độ bị giới hạn bởi [FMA (/explore/#fma)]({{ site.baseurl }}/explore/#fma) hoặc [Tensor Cores (/explore/#tensor-cores)]({{ site.baseurl }}/explore/#tensor-cores).

### Tính tay cường độ tính toán của ba tác vụ tiêu biểu (FP32, 4 byte/phần tử)

1. **AXPY (`y[i] = a*x[i] + y[i]`):** mỗi phần tử làm $$2\text{ FLOP}$$ (1 nhân + 1 cộng), đọc `x[i]`, `y[i]` và ghi `y[i]` ($$12\text{ byte}$$):
   $$I_{\text{AXPY}} = \frac{2}{12} = 0{,}167\text{ FLOP/byte} \quad (\text{rất memory-bound}).$$
2. **Nhân ma trận GEMM $$N \times N$$ ($$C = A \cdot B$$):** tổng cộng $$2 N^3\text{ FLOP}$$, đọc $$A, B$$ và đọc/ghi $$C$$ tối thiểu $$3 N^2 \cdot 4 = 12 N^2\text{ byte}$$ (nếu tái sử dụng tốt trong cache/SRAM):
   $$I_{\text{GEMM}} = \frac{2 N^3}{12 N^2} = \frac{N}{6}\text{ FLOP/byte}.$$
   Với $$N = 2048$$, $$I_{\text{GEMM}} \approx 341\text{ FLOP/byte}$$ — vượt xa điểm gãy của hầu hết phần cứng (compute-bound).
3. **Suy luận LLM — bước Decode (batch = 1, BF16):** nhân ma trận trọng số $$W \in \mathbb{R}^{d \times d}$$ với **1 vector** kích hoạt $$x \in \mathbb{R}^d$$ (GEMV): làm $$2 d^2\text{ FLOP}$$ nhưng phải đọc toàn bộ $$2 d^2\text{ byte}$$ trọng số từ HBM $$\Rightarrow I \approx 1\text{ FLOP/byte}$$ (**cực kỳ memory-bound**). Ngược lại, bước **Prefill** xử lý cùng lúc $$S = 1024$$ token (nhân ma trận–ma trận) đạt $$I \approx 512\text{ FLOP/byte}$$ (**compute-bound**).

## Số liệu ước lượng nhanh: điểm gãy Roofline của phần cứng thật

| Phần cứng | $$P_{\text{peak}}$$ | $$B_{\text{peak}}$$ | Điểm gãy $$I^* = P_{\text{peak}} / B_{\text{peak}}$$ |
|---|---|---|---|
| CPU x86-64 (1 nhân AVX2 FP32) | $$100\text{ GFLOP/s}$$ | $$30\text{ GB/s}$$ | $$3{,}3\text{ FLOP/byte}$$ |
| NVIDIA RTX 4090 (FP16 Tensor Core) | $$330\text{ TFLOP/s}$$ | $$1{,}008\text{ TB/s}$$ | $$327\text{ FLOP/byte}$$ |
| NVIDIA H100 SXM (BF16 Tensor Core) | $$989\text{ TFLOP/s}$$ | $$3{,}35\text{ TB/s}$$ | $$295\text{ FLOP/byte}$$ |

*Nhận xét:* Trên GPU hiện đại, điểm gãy lên tới ~$$300\text{ FLOP/byte}$$. Mọi phép toán có cường độ dưới $$300$$ đều bị nút thắt băng thông VRAM.

## Thí nghiệm: đo AXPY so với GEMM chia ô trên CPU

Tạo tệp `roofline_lab.c`:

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
    /* 1. AXPY: y[i] = 2.0f * x[i] + y[i], N = 16M float (64 MB/mảng -> vượt L3) */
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

    /* 2. GEMM nhỏ M=512 (dùng lại dữ liệu trong L2/L3 cache) */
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

Biên dịch và chạy:

```bash
gcc -O3 -march=native -ffast-math roofline_lab.c -o roofline_lab
./roofline_lab
```

Kết quả mẫu (1 nhân CPU x86-64 AVX2):

```text
AXPY (AI=0.167): 4.10 GFLOP/s, 24.6 GB/s (y[0]=22.0)
GEMM M=512 (AI~85): 46.80 GFLOP/s (C[0]=512.0)
```

AXPY chạm trần băng thông RAM ($$24{,}6\text{ GB/s}$$) nên chỉ đạt $$4{,}1\text{ GFLOP/s}$$, trong khi GEMM có cường độ tính toán cao hơn hàng trăm lần nên đạt trên $$46\text{ GFLOP/s}$$ trên đúng cùng một nhân CPU.

## Lỗi thường gặp

1. **Tính cường độ tính toán mà quên hệ số ghi-allocate (write-allocate) của cache:** Trên CPU, ghi vào một mảng chưa nằm trong cache buộc CPU phải đọc cache line đó lên trước rồi mới ghi đè, làm lượng byte thật của AXPY tăng từ $$12$$ byte thành $$16$$ byte/phần tử nếu không dùng lệnh ghi không qua cache (non-temporal store).
2. **Tối ưu số FLOP cho một kernel đang memory-bound:** Giảm số phép tính mà vẫn đọc ghi cùng lượng byte từ RAM/VRAM sẽ hầu như không cải thiện thời gian chạy.

<div class="textbook-block" markdown="1">

**Trong hệ thống ML — Liên hệ FlashAttention.** Phép tính Attention chuẩn $$\text{softmax}(Q K^\top / \sqrt{d}) V$$ ghi cả ma trận $$S = Q K^\top \in \mathbb{R}^{N \times N}$$ ra HBM rồi lại đọc vào để tính softmax, khiến nó bị **memory-bound** ở độ dài chuỗi lớn. **FlashAttention** (Dao et al., 2022) chia $$Q, K, V$$ thành các ô nhỏ vừa khít SRAM trên SM, tính softmax trực tuyến (online softmax) và nhân với $$V$$ ngay trong SRAM mà **không bao giờ ghi ma trận $$N \times N$$ ra HBM** — tăng vọt cường độ tính toán và đẩy tốc độ lên $$2\text{–}4\times$$ dù tổng số FLOP tăng nhẹ.

</div>

## Tóm tắt

Mô hình Roofline tóm gọn hiệu năng bằng hai con số: cường độ tính toán $$I$$ của thuật toán và điểm gãy $$I^* = P_{\text{peak}} / B_{\text{peak}}$$ của phần cứng. Biết một kernel nằm bên trái (memory-bound) hay bên phải (compute-bound) điểm gãy chỉ rõ cần giảm lưu lượng bộ nhớ hay tối ưu đường ống tính toán.
