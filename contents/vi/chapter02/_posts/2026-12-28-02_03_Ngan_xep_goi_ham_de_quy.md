---
layout: post
title: "Ngăn xếp, gọi hàm và đệ quy"
chapter: "02"
order: 3
lang: vi
categories:
- chapter02
lesson_type: required
excerpt: "Cấu trúc khung ngăn xếp (stack frame), quy ước gọi hàm (caller-saved và callee-saved), căn lề 16 byte, tràn ngăn xếp do đệ quy sâu và đọc stack trace bằng gdb."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- vẽ sơ đồ khung ngăn xếp (stack frame) khi một hàm gọi hàm khác hoặc gọi đệ quy, chỉ rõ hướng tăng giảm của `sp`/`rsp`;
- phân biệt thanh ghi **caller-saved** và **callee-saved** trong quy ước gọi hàm RISC-V và x86-64 System V ABI;
- dùng `gdb` (`bt`, `info registers`, `x/16gx $sp`) để đọc ngăn xếp và chẩn đoán lỗi `Segmentation fault` do tràn ngăn xếp.

</div>

## Vấn đề mở đầu

Một hàm đệ quy chạy tốt với đầu vào nhỏ nhưng chết đột ngột với `Segmentation fault` khi độ sâu đạt vài trăm nghìn, dù máy còn dư hàng chục gigabyte RAM. Tương tự, khi chương trình sập ở hàm thư viện sâu bên dưới, thông báo duy nhất là một danh sách địa chỉ trong stack trace. Để hiểu cả hai hiện tượng này, cần biết chính xác cách ngăn xếp (stack) lưu địa chỉ trả về và biến cục bộ.

## Khung ngăn xếp và quy ước gọi hàm (Calling Convention)

Trên cả RISC-V và x86-64 Linux, **ngăn xếp mọc từ địa chỉ cao xuống địa chỉ thấp**. Khi hàm `A` gọi hàm `B`:

1. **Truyền tham số:** các tham số đầu nằm ngay trong thanh ghi (`a0`–`a7` trên RISC-V; `rdi, rsi, rdx, rcx, r8, r9` trên x86-64). Chỉ khi vượt quá số thanh ghi tham số, phần dư mới đẩy lên ngăn xếp.
2. **Lưu địa chỉ trả về:**
   - Trên RISC-V: lệnh `call B` (tức `auipc + jalr`) lưu địa chỉ lệnh kế tiếp vào thanh ghi `ra` (`x1`). Nếu `B` là hàm lá (không gọi hàm nào khác), `B` không cần chạm tới RAM để lưu `ra`.
   - Trên x86-64: lệnh `call B` giảm `rsp` đi 8 và đẩy trực tiếp địa chỉ trả về (`rip` kế tiếp) xuống ngăn xếp; lệnh `ret` lấy địa chỉ đó ra để quay về.
3. **Cấp phát khung ngăn xếp (prologue):** giảm `sp`/`rsp` theo bội số của **16 byte** (yêu cầu căn lề ABI để lệnh SIMD không lỗi), lưu `ra` (nếu không phải hàm lá), con trỏ khung `s0`/`rbp` và các thanh ghi callee-saved mà hàm định dùng.
4. **Giải phóng khung (epilogue):** khôi phục các thanh ghi đã lưu, tăng `sp`/`rsp` về vị trí cũ rồi gọi `ret`.

### Thanh ghi caller-saved và callee-saved

Mọi hàm chia chung một tập thanh ghi hữu hạn (xem [Thanh ghi (/explore/#registers)]({{ site.baseurl }}/explore/#registers) và [Intel 8086 (/explore/#i8086)]({{ site.baseurl }}/explore/#i8086)). Quy ước ABI chia đôi trách nhiệm để giảm số lần đọc/ghi RAM không cần thiết:

| Nhóm thanh ghi | RISC-V | x86-64 System V | Quy tắc |
|---|---|---|---|
| **Caller-saved** (tạm) | `t0`–`t6`, `a0`–`a7`, `ra` | `rax, rcx, rdx, rsi, rdi, r8–r11` | Hàm bị gọi được phép ghi đè tự do; hàm gọi phải tự lưu nếu còn cần sau `call` |
| **Callee-saved** (bền) | `s0`–`s11`, `sp` | `rbx, rbp, r12–r15, rsp` | Hàm bị gọi phải khôi phục nguyên giá trị trước khi `ret` |

**Đánh đổi thiết kế.** Chia hai nhóm thanh ghi cho phép hàm lá dùng toàn bộ thanh ghi tạm mà không cần mở khung ngăn xếp, đồng thời cho phép biến sống qua nhiều lần gọi hàm nằm yên trong thanh ghi callee-saved. Với đệ quy đuôi (tail recursion — phép gọi đệ quy là việc cuối cùng trước `return`), trình biên dịch ở mức `-O2` có thể thay `call` bằng lệnh nhảy `jmp`/`j`, tái sử dụng cùng một khung ngăn xếp nên độ sâu vô hạn cũng chỉ tốn $$O(1)$$ bộ nhớ stack.

## Số liệu ước lượng nhanh

| Đại lượng | Giá trị điển hình trên Linux |
|---|---|
| Giới hạn kích thước ngăn xếp mặc định (`ulimit -s`) | $$8\text{ MiB}$$ |
| Kích thước một khung ngăn xếp đệ quy đơn giản | $$16\text{–}64\text{ byte}$$ |
| Độ sâu đệ quy tối đa trước khi tràn stack 8 MiB (khung 32 byte) | $$\approx 260\,000\text{ tầng}$$ |
| Chi phí một lời gọi hàm nhỏ không inline | $$2\text{–}5\text{ chu kỳ}$$ |

## Thí nghiệm: quan sát khung ngăn xếp và tràn stack bằng `gdb`

Tạo tệp `stack_lab.c`:

```c
#include <stdio.h>
#include <stdint.h>

__attribute__((noinline))
uint64_t sum_rec(uint64_t n) {
    if (n == 0) return 0;
    return n + sum_rec(n - 1);
}

int main(void) {
    printf("sum(5) = %lu\n", sum_rec(5));
    return 0;
}
```

Biên dịch không tối ưu (`-O0 -g`) để giữ nguyên khung ngăn xếp, rồi đặt breakpoint ở `sum_rec` khi `n == 2`:

```bash
gcc -O0 -g stack_lab.c -o stack_lab
gdb -batch \
    -ex "break sum_rec if n == 2" \
    -ex "run" \
    -ex "bt" \
    -ex "info registers rsp rbp rip rdi" \
    -ex "x/8gx \$rsp" \
    ./stack_lab
```

Kết quả mẫu:

```text
#0  sum_rec (n=2) at stack_lab.c:6
#1  0x000055555555517a in sum_rec (n=3) at stack_lab.c:7
#2  0x000055555555517a in sum_rec (n=4) at stack_lab.c:7
#3  0x000055555555517a in sum_rec (n=5) at stack_lab.c:7
#4  0x000055555555519e in main () at stack_lab.c:11
rsp            0x7fffffffdc50
rbp            0x7fffffffdc70
rip            0x555555555159 <sum_rec+16>
rdi            0x2
```

Mỗi tầng đệ quy giảm `rsp` thêm đúng 32 byte (từ `0x7fffffffdc90` xuống `0x7fffffffdc70` rồi `0x7fffffffdc50`), lưu `rbp` cũ và địa chỉ trả về `0x55555555517a` ngay phía trên nó. Nếu đổi `sum_rec(5)` thành `sum_rec(500000)` ở `-O0`, `rsp` vượt quá vùng 8 MiB chạm vào trang bảo vệ (guard page) và nhân gửi tín hiệu `SIGSEGV`.

## Lỗi thường gặp

1. **Khai báo mảng cục bộ vài megabyte trên ngăn xếp:** `double tmp[2000000];` đòi $$16\text{ MB}$$ ngay trên stack, gây `Segmentation fault` tức thì ngay khi vào hàm. Mảng lớn phải cấp phát trên heap (`malloc`) hoặc `static`.
2. **Trả về con trỏ tới biến cục bộ:** Sau khi hàm `ret`, khung ngăn xếp bị giải phóng và sẽ bị lần gọi hàm kế tiếp ghi đè ngay lập tức.
3. **Tin rằng mọi hàm đệ quy đuôi đều được khử ở `-O0`:** Tối ưu tail-call chỉ chạy khi bật `-O2` (hoặc `-foptimize-sibling-calls`); ở `-O0` mọi hàm đệ quy vẫn mở khung mới.

## Tóm tắt

Ngăn xếp mọc xuống địa chỉ thấp và tổ chức thành các khung ngăn xếp căn lề 16 byte lưu địa chỉ trả về, thanh ghi callee-saved và biến cục bộ. Nắm quy ước gọi hàm giúp đọc ngay stack trace trong `gdb` và tránh lỗi tràn stack hoặc con trỏ treo.
