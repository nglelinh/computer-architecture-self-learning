---
layout: post
title: "Rẽ nhánh, vòng lặp và so sánh với x86-64"
chapter: "02"
order: 2
lang: vi
categories:
- chapter02
lesson_type: required
excerpt: "Cách hạ bậc if/else và vòng lặp sang assembly trên RISC-V và x86-64, cơ chế thanh ghi cờ (ZF, SF, CF, OF), lệnh chuyển có điều kiện cmov và đánh đổi RISC so với CISC."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- đọc và dịch cấu trúc `if/else`, `while`, `for` sang các lệnh rẽ nhánh trên cả RISC-V và x86-64 (cú pháp Intel);
- phân biệt cơ chế **so sánh-và-nhảy trong một lệnh** (RISC-V) với cơ chế **thanh ghi cờ trạng thái** (`ZF, SF, CF, OF` trên x86-64);
- giải thích cách trình biên dịch dùng `cmov` để loại bỏ nhánh và so sánh các đánh đổi thiết kế giữa RISC và CISC.

</div>

## Vấn đề mở đầu

Biên dịch cùng một vòng lặp tính tổng mảng sang RISC-V và x86-64 cho ra hai đoạn assembly có diện mạo khác hẳn nhau: x86-64 có lệnh độ dài thay đổi (1 đến 15 byte), cho phép cộng thẳng giá trị từ bộ nhớ và dùng cặp `cmp` + `jge` qua thanh ghi cờ, trong khi RISC-V tách riêng lệnh nạp `ld` và gom so sánh + nhảy vào đúng một lệnh `bge`. Hiểu hai cách tiếp cận này giúp đọc nhanh mã máy trên cả máy chủ x86-64 lẫn hệ thống RISC-V/ARM64.

## Cơ chế rẽ nhánh và so sánh RISC-V với x86-64

### Rẽ nhánh có điều kiện

- **RISC-V (không có thanh ghi cờ):** mỗi lệnh rẽ nhánh tự so sánh trực tiếp hai thanh ghi rồi nhảy nếu điều kiện đúng: `beq` (bằng), `bne` (khác), `blt` / `bge` (nhỏ hơn / lớn hơn bằng có dấu), `bltu` / `bgeu` (không dấu). Không có thanh ghi cờ toàn cục nên phần cứng thực thi ngoài thứ tự không phải theo dõi phụ thuộc ngầm trên cờ.
- **x86-64 (dùng thanh ghi cờ `RFLAGS`):** lệnh `cmp a, b` (tính `a - b`) hoặc `test a, b` (tính `a & b`) chỉ cập nhật bốn cờ chính:
  - `ZF` (Zero Flag): kết quả bằng 0.
  - `SF` (Sign Flag): bit dấu của kết quả bằng 1.
  - `CF` (Carry Flag): tràn không dấu.
  - `OF` (Overflow Flag): tràn có dấu.
  Sau đó lệnh nhảy `je`, `jne`, `jl`/`jge` (có dấu) hoặc `jb`/`jae` (không dấu) đọc các cờ này để quyết định nhảy. Quan sát trực tiếp cách ALU bật cờ `ZF/CF/SF` trong quá trình chạy lệnh tại [Bộ giả lập Intel 8086 (/explore/#i8086)]({{ site.baseurl }}/explore/#i8086), [Chip vật lý 8086 (/explore/#ic-8086)]({{ site.baseurl }}/explore/#ic-8086) và [Bộ so sánh 4-bit (/explore/#comparator)]({{ site.baseurl }}/explore/#comparator).

### Hạ bậc vòng lặp và loại bỏ nhánh (`cmov`)

Trình biên dịch ở mức `-O2` thường biến vòng lặp `for (i = 0; i < n; i++)` thành dạng **guarded do-while**: kiểm tra `n <= 0` một lần ở đầu, sau đó chỉ còn **một** lệnh nhảy điều kiện ở cuối thân vòng lặp thay vì hai lệnh nhảy mỗi vòng.

Với biểu thức `if (x > best) best = x;`, trên x86-64 trình biên dịch thường phát lệnh `cmovg` (conditional move): luôn tính cả hai nhánh rồi chọn kết quả theo cờ `RFLAGS` mà không nhảy, tránh hoàn toàn chi phí đoán sai nhánh (sẽ phân tích sâu ở Chương 03).

| Đặc điểm | RISC-V (RV64I) | x86-64 (System V ABI) |
|---|---|---|
| Độ dài lệnh | Cố định 4 byte (2 byte với RVC) | Thay đổi từ 1 đến 15 byte |
| Số thanh ghi đa năng | 32 (`x0`–`x31`) | 16 (`rax, rbx, rcx, rdx, rsi, rdi, rbp, rsp, r8–r15`) |
| Toán hạng bộ nhớ trong lệnh ALU | Không (load-store thuần) | Có (ví dụ `add rax, [rdi + rcx*8]`) |
| Tham số hàm đầu tiên | `a0, a1, a2, a3, a4, a5, a6, a7` | `rdi, rsi, rdx, rcx, r8, r9` |
| Trạng thái so sánh | So sánh trực tiếp trong lệnh nhánh | Thanh ghi cờ `RFLAGS` (`ZF, SF, CF, OF`) |

## Số liệu ước lượng nhanh

| Đại lượng | Giá trị điển hình |
|---|---|
| Kích thước mã máy một vòng lặp tổng mảng trên x86-64 | $$20\text{–}35\text{ byte}$$ |
| Kích thước mã máy cùng vòng lặp trên RV64I | $$28\text{–}40\text{ byte}$$ |
| Chi phí một nhánh đoán đúng vs. đoán sai trên CPU hiện đại | $$1\text{ chu kỳ}$$ vs. $$12\text{–}20\text{ chu kỳ}$$ |

## Thí nghiệm: đặt cạnh assembly RISC-V và x86-64

Tạo tệp `sum_pos.c` tính tổng các phần tử dương trong mảng:

```c
#include <stddef.h>
#include <stdint.h>

int64_t sum_positive(const int64_t *a, size_t n) {
    int64_t s = 0;
    for (size_t i = 0; i < n; i++) {
        if (a[i] > 0) s += a[i];
    }
    return s;
}
```

Biên dịch cho cả x86-64 (cú pháp Intel) và RV64:

```bash
gcc -O2 -c sum_pos.c -o sum_pos_x86.o
objdump -d -M intel sum_pos_x86.o

riscv64-linux-gnu-gcc -O2 -c sum_pos.c -o sum_pos_rv64.o
riscv64-linux-gnu-objdump -d sum_pos_rv64.o
```

Kết quả mẫu — **x86-64 (Intel syntax, `rdi = a`, `rsi = n`):**

```text
0000000000000000 <sum_positive>:
   xor    eax, eax              # s = 0
   test   rsi, rsi              # n == 0?
   je     .done
   lea    rdx, [rdi + rsi*8]    # rdx = a + n (con trỏ kết thúc)
.loop:
   mov    rcx, QWORD PTR [rdi]  # rcx = *a
   lea    r8, [rax + rcx]       # r8 = s + *a
   test   rcx, rcx
   cmovg  rax, r8               # nếu *a > 0 thì s = s + *a (không nhánh!)
   add    rdi, 8
   cmp    rdi, rdx
   jne    .loop
.done:
   ret
```

Kết quả mẫu — **RISC-V RV64 (`a0 = a`, `a1 = n`):**

```text
0000000000000000 <sum_positive>:
   beq    a1, zero, .done       # nếu n == 0 thì thoát
   slli   a1, a1, 3
   add    a1, a0, a1            # a1 = a + n (con trỏ kết thúc)
   li     a5, 0                 # s = 0
.loop:
   ld     a4, 0(a0)             # a4 = *a
   ble    a4, zero, .skip       # nếu *a <= 0 thì bỏ qua
   add    a5, a5, a4            # s += *a
.skip:
   addi   a0, a0, 8
   bne    a0, a1, .loop
   mv     a0, a5
   ret
.done:
   li     a0, 0
   ret
```

Điểm đáng chú ý: ở bản x86-64, `gcc -O2` dùng `lea` để tính trước `s + *a` và chọn bằng `cmovg` nên thân vòng lặp hoàn toàn không có nhánh `if`. Trên RV64I cơ sở chưa có lệnh `cmov` nên dùng `ble`.

## Lỗi thường gặp

1. **Nhầm cú pháp AT&T và Intel trên x86-64:** `objdump -d` mặc định in cú pháp AT&T (`mov %rdi, %rax` — nguồn trước, đích sau), ngược với cú pháp Intel (`mov rax, rdi` — đích trước, nguồn sau, giống RISC-V). Luôn dùng `-M intel` cho thống nhất.
2. **Nhầm lệnh nhánh có dấu và không dấu:** Dùng `jl`/`blt` cho biến `size_t` (không dấu) sẽ coi giá trị lớn hơn $$2^{63}$$ là số âm; với kiểu không dấu phải dùng `jb`/`jae` (x86-64) hoặc `bltu`/`bgeu` (RISC-V).

## Tóm tắt

RISC-V so sánh và rẽ nhánh trực tiếp trong một lệnh cố định 32 bit, còn x86-64 tách bước cập nhật cờ (`cmp`/`test`) khỏi bước nhảy (`jcc`) hoặc chọn giá trị không nhánh (`cmov`). Đặt hai bản assembly cạnh nhau cho thấy rõ trình biên dịch biến đổi vòng lặp và điều kiện sang lệnh máy thật như thế nào.
