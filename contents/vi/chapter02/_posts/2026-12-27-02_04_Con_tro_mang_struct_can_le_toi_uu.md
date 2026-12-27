---
layout: post
title: "Con trỏ, mảng, struct, căn lề và tối ưu của trình biên dịch"
chapter: "02"
order: 4
lang: vi
categories:
- chapter02
lesson_type: required
excerpt: "Bố cục bộ nhớ của mảng hai chiều và struct, quy tắc căn lề (alignment) và padding, công cụ offsetof và tác động của -O0, -O2, -O3 cùng từ khóa restrict."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- tính chính xác `sizeof` và `offsetof` của một `struct` theo quy tắc căn lề tự nhiên và sắp xếp lại trường để bỏ byte đệm thừa;
- tính địa chỉ phần tử mảng 2 chiều theo thứ tự hàng (row-major) và phân biệt mảng liền kề với mảng con trỏ;
- giải thích các tối ưu chính ở `-O2`/`-O3` (cấp phát thanh ghi, khử mã thừa, đưa bất biến ra khỏi vòng lặp, inline, aliasing và `restrict`).

</div>

## Vấn đề mở đầu

Hai `struct` chứa chính xác ba trường giống hệt nhau (`char`, `double`, `int`) nhưng chỉ đổi thứ tự khai báo lại có kích thước khác nhau từ **24 byte** xuống còn **16 byte** — tiết kiệm đúng 33% RAM khi lưu hàng chục triệu bản ghi. Tương tự, cùng một hàm tính tích vô hướng biên dịch ở `-O0` chậm hơn bản `-O2` từ $$5\text{–}10\times$$ mà không đổi một ký tự mã nguồn nào.

## Bố cục bộ nhớ: mảng, con trỏ và căn lề `struct`

### Con trỏ và mảng 2 chiều

Trong C, cộng con trỏ `p + k` với kiểu `T *p` tăng địa chỉ byte lên $$k \cdot \texttt{sizeof}(T)$$. Mảng 2 chiều `T a[R][C]` lưu liên tiếp trong RAM theo thứ tự **row-major** (hàng trước):

$$\text{addr}(a[r][c]) = \text{addr}(a) + (r \cdot C + c) \cdot \texttt{sizeof}(T).$$

Khác với `T a[R][C]` (một khối RAM phẳng), `T **p` là mảng các con trỏ trỏ tới từng hàng rời rạc: mỗi lần truy cập `p[r][c]` đòi hỏi hai lần đọc bộ nhớ phụ thuộc nhau (xem [RAM (/explore/#ram)]({{ site.baseurl }}/explore/#ram)).

### Quy tắc căn lề (Alignment) và Padding

Phần cứng CPU truy cập bộ nhớ nhanh nhất khi một dữ liệu cỡ $$k$$ byte nằm tại địa chỉ chia hết cho $$k$$ (căn lề tự nhiên — natural alignment), tránh phải tách thành hai lần đọc qua ranh giới từ máy hoặc cache line. Do đó trình biên dịch áp dụng hai quy tắc cho `struct`:

1. Mỗi trường có căn lề $$a_i$$ phải bắt đầu tại độ lệch chia hết cho $$a_i$$ (chèn **padding** nếu cần).
2. Tổng `sizeof(struct)` phải là bội số của căn lề lớn nhất $$\max_i a_i$$ để khi đặt nhiều `struct` thành mảng, phần tử kế tiếp vẫn căn lề đúng.

Ví dụ so sánh hai thứ tự khai báo trên hệ 64-bit:

| Khai báo | Bố cục byte (offset) | Tổng `sizeof` |
|---|---|---|
| `struct Bad { char c; double d; int i; };` | `c`@0, pad(7), `d`@8..15, `i`@16..19, pad(4) | $$24\text{ byte}$$ (11 byte đệm) |
| `struct Good { double d; int i; char c; };` | `d`@0..7, `i`@8..11, `c`@12, pad(3) | $$16\text{ byte}$$ (3 byte đệm) |

**Nguyên tắc gọn:** sắp xếp các trường trong `struct` theo thứ tự kích thước/căn lề giảm dần (`double`/con trỏ $$\to$$ `int` $$\to$$ `short` $$\to$$ `char`).

### Tối ưu của trình biên dịch (`-O0`, `-O2`, `-O3`)

| Mức cờ | Hành vi chính của trình biên dịch |
|---|---|
| `-O0` | Mỗi biến C đọc/ghi thẳng lên stack ở mọi câu lệnh; giữ nguyên cấu trúc cho `gdb`, chạy rất chậm |
| `-O2` | Cấp phát biến vào thanh ghi, đưa biểu thức bất biến ra khỏi vòng lặp (LICM), inline hàm nhỏ, khử mã thừa (DCE), bỏ nhánh bằng `cmov` |
| `-O3` | Bổ sung tự động vector hóa SIMD (`-ftree-vectorize`), trải vòng lặp (loop unrolling) và inline mạnh hơn |

**Rào cản aliasing.** Trong hàm `void add(double *a, double *b, double *c, size_t n)`, trình biên dịch phải dè chừng trường hợp `a` và `b` trỏ chồng lên nhau trong bộ nhớ (pointer aliasing), nên không dám vector hóa mạnh trừ khi sinh thêm mã kiểm tra chồng lấp hoặc lập trình viên cam kết không chồng lấp bằng từ khóa `restrict`.

## Số liệu ước lượng nhanh

| Đại lượng | Giá trị điển hình |
|---|---|
| Chênh lệch tốc độ `-O2` so với `-O0` cho vòng lặp số học | $$4\text{–}10\times$$ |
| Chênh lệch `-O3` (có SIMD) so với `-O2` cho phép cộng vector | $$2\text{–}4\times$$ |
| Dung lượng tiết kiệm khi xếp lại `Bad` $$\to$$ `Good` cho $$10^7$$ phần tử | $$80\text{ MB}$$ RAM |

## Thí nghiệm: đo `offsetof` và so sánh thời gian `-O0` / `-O2` / `-O3`

Tạo tệp `layout_opt.c`:

```c
#include <stdio.h>
#include <stddef.h>
#include <stdint.h>
#include <stdlib.h>
#include <time.h>

struct Bad  { char c; double d; int i; };
struct Good { double d; int i; char c; };

static double dot(const double * restrict a, const double * restrict b, size_t n) {
    double s = 0.0;
    for (size_t i = 0; i < n; i++) s += a[i] * b[i];
    return s;
}

int main(void) {
    printf("Bad : sizeof=%zu (c=%zu, d=%zu, i=%zu)\n",
           sizeof(struct Bad), offsetof(struct Bad, c),
           offsetof(struct Bad, d), offsetof(struct Bad, i));
    printf("Good: sizeof=%zu (d=%zu, i=%zu, c=%zu)\n",
           sizeof(struct Good), offsetof(struct Good, d),
           offsetof(struct Good, i), offsetof(struct Good, c));

    const size_t N = 40000000;
    double *a = malloc(N * sizeof(double));
    double *b = malloc(N * sizeof(double));
    for (size_t i = 0; i < N; i++) { a[i] = 1.0; b[i] = 2.0; }

    struct timespec t0, t1;
    clock_gettime(CLOCK_MONOTONIC, &t0);
    volatile double res = dot(a, b, N);
    clock_gettime(CLOCK_MONOTONIC, &t1);
    double ms = (t1.tv_sec - t0.tv_sec) * 1e3 + (t1.tv_nsec - t0.tv_nsec) * 1e-6;
    printf("dot = %.1f, time = %.2f ms\n", res, ms);
    free(a); free(b);
    return 0;
}
```

Biên dịch và chạy ở ba mức tối ưu:

```bash
for opt in -O0 -O2 -O3; do
    gcc $opt -Wall -Wextra layout_opt.c -o layout_opt
    echo "=== $opt ==="
    ./layout_opt
done
```

Kết quả mẫu (máy x86-64 Linux; thời gian thực tế phụ thuộc CPU và băng thông RAM):

```text
=== -O0 ===
Bad : sizeof=24 (c=0, d=8, i=16)
Good: sizeof=16 (d=0, i=8, c=12)
dot = 80000000.0, time = 148.20 ms
=== -O2 ===
dot = 80000000.0, time = 34.10 ms
=== -O3 ===
dot = 80000000.0, time = 26.80 ms
```

## Lỗi thường gặp

1. **Dùng `__attribute__((packed))` tùy tiện để tiết kiệm RAM:** Bỏ căn lề khiến CPU phải sinh nhiều lệnh đọc tách mảnh hoặc chịu phạt độ trễ cho mỗi truy cập lệch lề; chỉ dùng `packed` khi giải mã đúng định dạng gói tin/giao thức phần cứng.
2. **Đo benchmark ở `-O0` hoặc để trình biên dịch xóa mất vòng lặp ở `-O2`:** Nếu kết quả vòng lặp không được dùng (không in ra và không gán vào biến `volatile`), `-O2` có thể xóa sạch cả vòng lặp khiến thời gian đo bằng 0.
3. **Khai báo `restrict` nhưng truyền hai con trỏ chồng lấp:** Vi phạm hợp đồng `restrict` gây Undefined Behavior và cho ra kết quả sai lặng lẽ ở `-O3`.

<div class="textbook-block" markdown="1">

**Trong hệ thống ML.** Các thư viện như PyTorch và ONNX Runtime luôn căn lề bộ đệm tensor theo bội số 64 byte (khớp cache line và thanh ghi SIMD AVX-512 trên [CPU (/explore/#cpu)]({{ site.baseurl }}/explore/#cpu)) và tổ chức dữ liệu theo bố cục **Structure of Arrays (SoA)** thay vì Array of Structures (AoS) để các lệnh vector nạp liên tiếp hàng loạt trọng số cùng kiểu.

</div>

## Tóm tắt

Sắp xếp trường trong `struct` theo căn lề giảm dần loại bỏ byte padding thừa mà không làm chậm truy cập bộ nhớ. Ở mức `-O2`/`-O3`, trình biên dịch loại bỏ hàng loạt thao tác đọc/ghi stack thừa và vector hóa vòng lặp khi thông tin aliasing rõ ràng.
