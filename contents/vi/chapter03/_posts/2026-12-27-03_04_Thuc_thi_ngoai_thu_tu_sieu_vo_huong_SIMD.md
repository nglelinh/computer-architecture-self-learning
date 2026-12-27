---
layout: post
title: "Thực thi ngoài thứ tự, siêu vô hướng và SIMD"
chapter: "03"
order: 4
lang: vi
categories:
- chapter03
lesson_type: required
excerpt: "Khai thác song song mức lệnh (ILP) bằng CPU siêu vô hướng và thực thi ngoài thứ tự (đổi tên thanh ghi, Reservation Station, ROB) cùng song song mức dữ liệu bằng SIMD (AVX2/AVX-512/NEON)."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- giải thích cách CPU **siêu vô hướng (superscalar)** và **thực thi ngoài thứ tự (Out-of-Order — OoO)** đạt IPC $$> 1$$ nhờ đổi tên thanh ghi, Reservation Station và Reorder Buffer (ROB);
- phân biệt phụ thuộc dữ liệu thật (RAW) với phụ thuộc tên giả (WAR, WAW);
- giải thích cơ chế **SIMD** (AVX2, AVX-512, ARM NEON), tách nhiều biến tích lũy để phá giới hạn độ trễ FMA và quan sát lệnh vector sinh bởi `gcc -O3`.

</div>

## Vấn đề mở đầu

Một vòng lặp tính tổng mảng `float` viết đơn giản `for (i = 0; i < n; i++) s += a[i];` chỉ đạt một phần nhỏ tốc độ đỉnh của nhân CPU. Trong khi đó, chỉ cần tách thành 4 biến tích lũy độc lập `s0, s1, s2, s3` và bật vector hóa SIMD, thời gian chạy rút ngắn $$8\text{–}16\times$$. Nguyên nhân nằm ở hai cơ chế song song bên trong mỗi nhân [CPU (/explore/#cpu)]({{ site.baseurl }}/explore/#cpu): **song song mức lệnh (ILP)** và **song song mức dữ liệu (DLP / SIMD)**.

## Siêu vô hướng và Thực thi ngoài thứ tự (OoO)

Pipeline đơn giản chỉ hoàn thành tối đa 1 lệnh mỗi chu kỳ (IPC $$\le 1$$). CPU hiện đại vượt ngưỡng này nhờ hai bước:

1. **Siêu vô hướng (Superscalar):** nhân bản các bộ giải mã và khối thực thi (nhiều [ALU (/explore/#alu)]({{ site.baseurl }}/explore/#alu), 2 khối [FMA (/explore/#fma)]({{ site.baseurl }}/explore/#fma), 2–3 cổng Load/Store) để nạp, giải mã và phát đồng thời $$4\text{–}8$$ lệnh mỗi chu kỳ.
2. **Thực thi ngoài thứ tự (Out-of-Order — OoO):** nếu lệnh `I_1` đang dừng chờ dữ liệu từ RAM (cache miss), CPU không chặn cả pipeline mà chạy trước các lệnh độc lập `I_2, I_3, \dots` phía sau. Phần cứng dùng ba cấu trúc:
   - **Đổi tên thanh ghi (Register Renaming):** ánh xạ 16–32 thanh ghi kiến trúc sang hàng trăm thanh ghi vật lý (200–500 thanh ghi) để triệt tiêu hoàn toàn các phụ thuộc tên giả **WAR** (Write-After-Read) và **WAW** (Write-After-Write).
   - **Reservation Station (Issue Queue):** giữ các lệnh chờ toán hạng; lệnh nào đủ toán hạng trước sẽ được cấp phát sang ALU/FMA ngay lập tức.
   - **Reorder Buffer (ROB):** ghi nhận kết quả thực thi ngoài thứ tự nhưng **chốt (retire/commit) đúng theo thứ tự chương trình** để đảm bảo ngoại lệ chính xác (precise exception) và khả năng hủy sạch khi đoán sai nhánh.

**Đánh đổi thiết kế.** Khối OoO (ROB, bảng đổi tên, lịch phát lệnh) tiêu tốn rất nhiều diện tích silicon và điện năng, và hiệu quả giảm nhanh khi mở rộng cửa sổ lệnh quá lớn. Vì thế nhân CPU hợp với mã nhiều nhánh, ít đều đặn, còn tính toán ma trận đều đặn lại chuyển sang SIMD và GPU.

## Song song mức dữ liệu: SIMD

Thay vì dùng 8 lệnh riêng lẻ để cộng 8 cặp `float`, một lệnh **SIMD** (Single Instruction, Multiple Data) thực hiện đồng thời phép cộng trên cả thanh ghi vector rộng:

| Tập lệnh SIMD | Kiến trúc | Độ rộng thanh ghi | Số phần tử FP32 / lệnh |
|---|---|---|---|
| SSE / NEON | x86-64 / ARM64 | $$128\text{ bit}$$ | $$4$$ |
| AVX2 + FMA | x86-64 | $$256\text{ bit}$$ | $$8$$ ($$16\text{ FLOP/lệnh FMA}$$) |
| AVX-512 | x86-64 máy chủ | $$512\text{ bit}$$ | $$16$$ ($$32\text{ FLOP/lệnh FMA}$$) |
| RVV (Vector) | RISC-V | Độ dài khả biến (VLA) | Phụ thuộc phần cứng |

**Phá nút thắt độ trễ FMA.** Một lệnh cộng/FMA số thực có độ trễ $$L \approx 4\text{ chu kỳ}$$, trong khi CPU có thể phát $$W = 2$$ lệnh FMA mỗi chu kỳ. Nếu vòng lặp chỉ dùng 1 biến tích lũy `s`, phép cộng sau phải chờ phép cộng trước suốt 4 chu kỳ nên chỉ dùng được $$1/8$$ năng lực FMA. Để bão hòa cả hai ống FMA cần ít nhất $$L \times W = 8$$ biến (hoặc thanh ghi vector) tích lũy độc lập.

## Số liệu ước lượng nhanh

| Đặc trưng nhân CPU hiện đại (ví dụ x86-64 AVX2) | Giá trị điển hình |
|---|---|
| Độ rộng phát lệnh (issue width) | $$4\text{–}6\text{ micro-ops / chu kỳ}$$ |
| Kích thước cửa sổ ROB | $$256\text{–}600\text{ lệnh}$$ |
| Độ trễ / thông lượng lệnh `vfmadd231ps` (AVX2) | Độ trễ $$4\text{ chu kỳ}$$, thông lượng $$2\text{ lệnh/chu kỳ}$$ |
| Năng lực đỉnh FP32 của 1 nhân AVX2 ở $$3{,}5\text{ GHz}$$ | $$3{,}5 \times 2 \times 16 = 112\text{ GFLOP/s}$$ |

## Thí nghiệm: so sánh 1, 2, 4 biến tích lũy và vector hóa SIMD

Tạo tệp `ilp_simd.c`:

```c
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

static double now_ms(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return ts.tv_sec * 1e3 + ts.tv_nsec * 1e-6;
}

__attribute__((noinline))
float sum1(const float *a, size_t n) {
    float s = 0.0f;
    for (size_t i = 0; i < n; i++) s += a[i];
    return s;
}

__attribute__((noinline))
float sum4(const float *a, size_t n) {
    float s0 = 0, s1 = 0, s2 = 0, s3 = 0;
    for (size_t i = 0; i < n; i += 4) {
        s0 += a[i]; s1 += a[i+1]; s2 += a[i+2]; s3 += a[i+3];
    }
    return (s0 + s1) + (s2 + s3);
}

int main(void) {
    const size_t N = 1 << 22; /* 4M float = 16 MB */
    const int REPS = 50;
    float *a = aligned_alloc(64, N * sizeof(float));
    for (size_t i = 0; i < N; i++) a[i] = 1.0f;

    double t0 = now_ms();
    volatile float r1 = 0;
    for (int r = 0; r < REPS; r++) r1 = sum1(a, N);
    double t1 = now_ms();

    volatile float r4 = 0;
    for (int r = 0; r < REPS; r++) r4 = sum4(a, N);
    double t2 = now_ms();

    printf("sum1 = %.0f (%.2f ms)\n", r1, t1 - t0);
    printf("sum4 = %.0f (%.2f ms)\n", r4, t2 - t1);
    free(a);
    return 0;
}
```

Biên dịch so sánh không cho phép đổi thứ tự số thực (`-O2`) và có bật SIMD/fast-math (`-O3 -march=native -ffast-math`), đồng thời xem lệnh vector `vaddps`:

```bash
gcc -O2 -Wall ilp_simd.c -o ilp_o2 && ./ilp_o2
gcc -O3 -march=native -ffast-math -Wall ilp_simd.c -o ilp_simd && ./ilp_simd
objdump -d -M intel ilp_simd | grep -A 12 '<sum4>:'
```

Kết quả mẫu (máy x86-64 AVX2):

```text
# -O2 (tuần tự IEEE 754, chưa vector hóa phép cộng dồn)
sum1 = 4194304 (195.40 ms)
sum4 = 4194304 ( 58.10 ms)   # nhanh hơn 3.4x nhờ phá chuỗi phụ thuộc 4 chu kỳ

# -O3 -march=native -ffast-math (bật vaddps ymm trên AVX2)
sum1 = 4194304 ( 28.50 ms)
sum4 = 4194304 ( 24.90 ms)   # chạm giới hạn băng thông cache/RAM
```

## Lỗi thường gặp

1. **Kỳ vọng `-O3` tự động vector hóa phép cộng dồn `float`:** Vì phép cộng số thực không có tính kết hợp (Bài 01-03), `gcc -O3` **không được phép** đổi thứ tự cộng sang SIMD trừ khi bật `-ffast-math` hoặc tự tách biến tích lũy / dùng intrinsics SIMD.
2. **Mảng không căn lề hoặc có pointer aliasing:** Quên từ khóa `restrict` buộc trình biên dịch chèn mã kiểm tra chồng lấp hoặc từ bỏ vector hóa.

<div class="textbook-block" markdown="1">

**Trong hệ thống ML.** Khi chạy suy luận LLM trên CPU (như `llama.cpp`), các kernel nhân ma trận lượng tử hóa (INT4/INT8) viết trực tiếp bằng intrinsics AVX2/AVX-512 hoặc ARM NEON với 4–8 thanh ghi tích lũy độc lập để giữ hai đường ống FMA luôn bận 100%.

</div>

## Tóm tắt

CPU hiện đại kết hợp siêu vô hướng, đổi tên thanh ghi và thực thi ngoài thứ tự để khai thác ILP trong cửa sổ hàng trăm lệnh, đồng thời dùng SIMD để xử lý 4–16 phần tử mỗi lệnh. Phá vỡ chuỗi phụ thuộc bằng nhiều biến tích lũy là cách trực tiếp nhất để giải phóng năng lực tính toán của phần cứng.
