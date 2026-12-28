---
layout: post
title: "Từ mã C đến tiến trình đang chạy"
chapter: "00"
order: 2
lang: vi
categories:
- chapter00
lesson_type: required
excerpt: "Bốn bước biên dịch (tiền xử lý, biên dịch, dịch assembly, liên kết), cấu trúc tệp thực thi ELF, liên kết tĩnh so với liên kết động và vai trò của bộ nạp."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- phân biệt bốn giai đoạn biến mã nguồn C thành tệp thực thi (`-E`, `-S`, `-c`, liên kết) và xác định đúng giai đoạn gây ra từng loại lỗi biên dịch;
- đọc cấu trúc tệp ELF bằng `readelf`, bảng ký hiệu bằng `nm` và danh sách thư viện động bằng `ldd`;
- giải thích đánh đổi giữa liên kết tĩnh và liên kết động khi nạp chương trình vào bộ nhớ.

</div>

## Vấn đề mở đầu

Hai lỗi quen thuộc nhất khi lập trình C trên Linux là `undefined reference to 'sqrt'` dù đã viết `#include <math.h>`, và `error while loading shared libraries: libfoo.so: cannot open shared object file` dù chương trình biên dịch hoàn toàn thành công. Cả hai lỗi đều không xuất phát từ cú pháp C, mà xảy ra ở hai giai đoạn phía sau: **liên kết (linking)** và **nạp động (dynamic loading)**.

## Bốn giai đoạn biên dịch và định dạng ELF

Lệnh `gcc main.c -o app` thực chất gọi tuần tự bốn chương trình con:

1. **Tiền xử lý (`cpp`, cờ `-E`):** thay thế `#include`, mở rộng macro `#define`, lọc `#ifdef`, sinh tệp `.i`.
2. **Biên dịch (`cc1`, cờ `-S`):** phân tích cú pháp, kiểm tra kiểu, tối ưu hóa và sinh mã assembly `.s`.
3. **Dịch assembly (`as`, cờ `-c`):** đổi từng lệnh assembly sang mã máy nhị phân trong tệp đối tượng khả tái định vị (relocatable object) `.o`. Lúc này địa chỉ của các hàm ngoài (như `printf` hay `sqrt`) vẫn để trống và ghi trong bảng tái định vị.
4. **Liên kết (`ld`):** ghép nhiều tệp `.o` với thư viện (`.a` hoặc `.so`), phân giải mọi ký hiệu (symbol resolution) và gán địa chỉ ảo cuối cùng để tạo tệp thực thi định dạng **ELF** (Executable and Linkable Format).

Một tệp ELF thực thi chia nội dung thành các **section** (cho linker) và nhóm chúng thành các **segment** (cho bộ nạp của hệ điều hành):

- `.text`: mã máy chỉ đọc và có quyền thực thi (`R-X`).
- `.rodata`: hằng số chỉ đọc như chuỗi ký tự (`R--`).
- `.data`: biến toàn cục và `static` đã khởi tạo khác 0 (`RW-`).
- `.bss`: biến toàn cục và `static` khởi tạo bằng 0; không chiếm dung lượng trong tệp trên đĩa mà chỉ ghi kích thước để kernel cấp trang 0 khi nạp.

### Liên kết tĩnh và liên kết động

| Tiêu chí | Liên kết tĩnh (`.a`, `-static`) | Liên kết động (`.so`, mặc định) |
|---|---|---|
| Kích thước tệp thực thi | Lớn (chép toàn bộ mã thư viện vào tệp) | Nhỏ (chỉ lưu tên thư viện và bảng tra PLT/GOT) |
| Tiết kiệm RAM khi nhiều tiến trình chạy cùng lúc | Không (mỗi tiến trình nạp bản sao riêng) | Có (kernel chia sẻ chung các trang `.text` của `libc.so`) |
| Cập nhật bản vá bảo mật thư viện | Phải biên dịch và liên kết lại ứng dụng | Chỉ cần thay tệp `.so` nếu ABI giữ nguyên |
| Phụ thuộc môi trường chạy | Tự chứa, ít hỏng khi chuyển máy | Dễ gặp lỗi thiếu `.so` hoặc lệch phiên bản |

Khi người dùng chạy `./app`, shell gọi `execve`. Kernel đọc header chương trình (Program Headers) của ELF, ánh xạ các segment `PT_LOAD` vào không gian địa chỉ ảo, rồi trao quyền cho trình liên kết động `ld-linux.so` (nếu liên kết động) để nạp các thư viện `.so` trước khi nhảy vào `_start` và gọi `main`.

## Số liệu ước lượng nhanh

| Đại lượng | Giá trị điển hình (Ubuntu 24.04 x86-64) |
|---|---|
| Kích thước tệp `hello` liên kết động | $$approx 16\text{ KB}$$ |
| Kích thước tệp `hello` liên kết tĩnh (`-static`) | $$approx 800\text{ KB}\text{–}1{,}2\text{ MB}$$ |
| Thời gian khởi chạy một tiến trình nhỏ (`execve` + `ld-linux`) | $$0{,}5\text{–}2\text{ ms}$$ |

## Thí nghiệm: tách từng bước biên dịch và đọc tệp ELF

Tạo hai tệp `calc.c` và `main.c`:

![Quy trình biên dịch C đến tệp thực thi ELF (Think OS Ch. 1)]({{ site.baseurl }}/public/images/thinkos-compilation-pipeline.svg)

```c
// calc.c
#include <math.h>
double hyp(double a, double b) {
    return sqrt(a * a + b * b);
}
```

```c
// main.c
#include <stdio.h>
double hyp(double a, double b);

int main(void) {
    printf("hyp = %.2f\n", hyp(3.0, 4.0));
    return 0;
}
```

Tách từng giai đoạn và quan sát ký hiệu chưa phân giải:

```bash
gcc -E main.c -o main.i          # tiền xử lý
gcc -S -O2 calc.c -o calc.s      # sinh assembly
gcc -c -O2 calc.c -o calc.o      # sinh mã máy .o
gcc -c -O2 main.c -o main.o
nm calc.o                        # U sqrt (chưa phân giải)
gcc main.o calc.o -o app -lm     # thiếu -lm sẽ báo undefined reference to 'sqrt'
readelf -h -l app | head -n 45
ldd app
```

Kết quả mẫu của `nm calc.o` và `ldd app`:

```text
0000000000000000 T hyp
                 U sqrt
```

```text
	linux-vdso.so.1 (0x00007fff...)
	libm.so.6 => /lib/x86_64-linux-gnu/libm.so.6
	libc.so.6 => /lib/x86_64-linux-gnu/libc.so.6
	/lib64/ld-linux-x86-64.so.2
```

Ký hiệu `T` nghĩa là hàm được định nghĩa trong section `.text`, còn `U` (undefined) nghĩa là tệp `.o` đang tham chiếu một ký hiệu mà linker phải tìm ở tệp khác hoặc thư viện `-lm`.

## Lỗi thường gặp

1. **Nhầm tệp header (`.h`) với thư viện (`.a`/`.so`):** `#include <math.h>` chỉ cung cấp nguyên mẫu hàm cho trình biên dịch kiểm tra kiểu; phần cài đặt của `sqrt` nằm trong `libm`, nên vẫn phải truyền cờ `-lm` cho linker.
2. **Đặt cờ thư viện trước tệp `.o` dùng nó:** Linker GNU quét các tệp từ trái sang phải. Lệnh `gcc -lm calc.o main.o` có thể vẫn báo lỗi `undefined reference`; luôn đặt thư viện ở phía sau tệp đối tượng: `gcc main.o calc.o -lm`.
3. **Biến toàn cục không khởi tạo chiếm chỗ trên đĩa:** Mảng `int buf[1000000];` nằm trong `.bss` nên tệp ELF vẫn nhỏ, nhưng `int buf[1000000] = {1};` chuyển sang `.data` và làm tệp trên đĩa phình thêm $$4\text{ MB}$$.

<div class="textbook-block" markdown="1">

**Trong hệ thống ML.** Khi chạy `import torch`, Python thực chất gọi `dlopen` để nạp hàng chục thư viện động C++/CUDA (`libtorch_cpu.so`, `libtorch_cuda.so`, `libcudart.so`). Lỗi `undefined symbol` hay `cannot open shared object file` khi cài đặt extension CUDA đều là lỗi ở bước liên kết động này.

</div>

## Tóm tắt

Biên dịch C gồm bốn giai đoạn độc lập: tiền xử lý, biên dịch sang assembly, dịch sang tệp đối tượng `.o` và liên kết thành tệp ELF. Nắm rõ bảng ký hiệu (`nm`), các segment ELF (`readelf`) và danh sách thư viện động (`ldd`) giúp xác định ngay lỗi xảy ra ở bước biên dịch, bước liên kết hay bước nạp.
