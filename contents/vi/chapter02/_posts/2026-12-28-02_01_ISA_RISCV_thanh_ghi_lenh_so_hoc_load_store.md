---
layout: post
title: "ISA RISC-V: thanh ghi, lệnh số học và load/store"
chapter: "02"
order: 1
lang: vi
categories:
- chapter02
lesson_type: required
excerpt: "Kiến trúc tập lệnh RV64I theo mô hình load-store, 32 thanh ghi đa năng, 6 khuôn dạng mã hóa lệnh 32-bit cố định và đọc assembly sinh bởi riscv64-linux-gnu-gcc."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- giải thích mô hình **load-store** của tập lệnh RISC-V 64-bit (RV64I) và vai trò của 32 thanh ghi đa năng (`x0`–`x31`);
- đọc và viết các lệnh số học, logic và truy cập bộ nhớ cơ bản (`add`, `addi`, `sub`, `slli`, `ld`, `lw`, `sd`, `sw`);
- giải mã cấu trúc bit của lệnh R-type và I-type, rồi biên dịch và chạy mã C trên `qemu-riscv64` để đối chiếu với `objdump -d`.

</div>

## Vấn đề mở đầu

Một dòng mã C ngắn như `a[i] = b[i] + c;` không nói rõ CPU phải thực hiện bao nhiêu lần truy cập RAM, giữ biến nào trong thanh ghi hay tốn bao nhiêu lệnh máy. Để hiểu hiệu năng và gỡ lỗi ở mức thấp, cần đọc được **tập lệnh (ISA — Instruction Set Architecture)** — bản hợp đồng chính xác giữa trình biên dịch và phần cứng bộ xử lý.

## Kiến trúc RISC-V (RV64I) và đánh đổi thiết kế

RISC-V đi theo thiết kế **RISC load-store**:

1. **Mọi phép tính số học/logic chỉ làm việc trên thanh ghi:** không có lệnh cộng trực tiếp một ô nhớ RAM. Muốn sửa dữ liệu trong bộ nhớ, CPU phải nạp (`ld`/`lw`) vào thanh ghi, tính toán bằng ALU, rồi ghi trả (`sd`/`sw`).
2. **Độ dài lệnh cố định 32 bit** (với phần mở rộng nén RVC bổ sung lệnh 16 bit): bộ giải mã lệnh ([Instruction Decoder (/explore/#decoder)]({{ site.baseurl }}/explore/#decoder)) và khối điều khiển ([Control Unit (/explore/#control-unit)]({{ site.baseurl }}/explore/#control-unit)) luôn biết ngay ranh giới lệnh tiếp theo tại `PC + 4`.
3. **32 thanh ghi 64-bit (`x0`–`x31`):** xem minh họa tập thanh ghi tại [Thanh ghi (/explore/#registers)]({{ site.baseurl }}/explore/#registers) và toàn khối [CPU (/explore/#cpu)]({{ site.baseurl }}/explore/#cpu).

| Thanh ghi | Tên ABI | Vai trò chính |
|---|---|---|
| `x0` | `zero` | Hằng số cứng bằng $$0$$ (mọi thao tác ghi vào `x0` đều bị bỏ qua) |
| `x1` | `ra` | Địa chỉ trả về (return address) của lời gọi hàm |
| `x2` | `sp` | Con trỏ ngăn xếp (stack pointer) |
| `x5`–`x7`, `x28`–`x31` | `t0`–`t6` | Thanh ghi tạm (caller-saved) |
| `x8`–`x9`, `x18`–`x27` | `s0`–`s11` | Thanh ghi lưu trữ bền (callee-saved; `s0` còn dùng làm frame pointer `fp`) |
| `x10`–`x17` | `a0`–`a7` | Tham số truyền vào hàm và giá trị trả về (`a0`, `a1`) |

**Đánh đổi thiết kế.** Cố định lệnh 32 bit và giữ cố định vị trí các trường thanh ghi nguồn (`rs1` ở bit 19:15, `rs2` ở bit 24:20, `rd` ở bit 11:7) trên mọi khuôn dạng lệnh giúp mạch giải mã đọc song song tập thanh ghi ngay khi vừa tách mã lệnh (opcode), rút ngắn đường găng phần cứng. Đánh đổi là mật độ mã (code density) thấp hơn x86-64 nếu không bật phần mở rộng nén RVC, và hằng số 32-bit phải ghép từ hai lệnh (`lui` + `addi`).

### Sáu khuôn dạng mã hóa lệnh 32-bit

| Dạng lệnh | Trường bit (từ bit 31 xuống 0) | Ví dụ |
|---|---|---|
| **R-type** | `funct7[31:25] \| rs2[24:20] \| rs1[19:15] \| funct3[14:12] \| rd[11:7] \| opcode[6:0]` | `add x10, x11, x12` |
| **I-type** | `imm[11:0] \| rs1[19:15] \| funct3[14:12] \| rd[11:7] \| opcode[6:0]` | `addi x10, x10, 4`; `ld x10, 8(x11)` |
| **S-type** | `imm[11:5] \| rs2[24:20] \| rs1[19:15] \| funct3[14:12] \| imm[4:0] \| opcode[6:0]` | `sd x10, 16(x2)` |
| **B-type** | `imm[12\|10:5] \| rs2 \| rs1 \| funct3 \| imm[4:1\|11] \| opcode` | `beq x10, x11, label` |
| **U-type** | `imm[31:12] \| rd[11:7] \| opcode[6:0]` | `lui x10, 0x12345` |
| **J-type** | `imm[20\|10:1\|11\|19:12] \| rd[11:7] \| opcode[6:0]` | `jal x1, func` |

*Chú ý:* Cả 6 dạng đều đặt `opcode` ở bit 6:0 và giữ nguyên vị trí `rs1`, `rs2`, `rd`. Với lệnh `lw` (nạp 32-bit có dấu vào thanh ghi 64-bit), RV64I tự động mở rộng dấu lên 64 bit; muốn nạp không dấu dùng `lwu`.

## Số liệu ước lượng nhanh

| Đặc trưng RV64I | Giá trị |
|---|---|
| Số lệnh cơ sở trong RV64I | $$\approx 47\text{ lệnh}$$ |
| Kích thước một lệnh chuẩn | $$4\text{ byte (32 bit)}$$ |
| Số thanh ghi đa năng số nguyên | $$32 \times 64\text{ bit} = 256\text{ byte}$$ |
| Phạm vi hằng số tức thời `imm` trong I-type / S-type | $$[-2048,\, 2047]$$ (12 bit bù hai) |

## Thí nghiệm: biên dịch C sang RV64 và đọc mã máy

Tạo tệp `rv_intro.c`:

```c
#include <stdint.h>

int64_t scale_add(const int64_t *arr, int64_t i, int64_t c) {
    return (arr[i] << 2) + c;
}
```

Biên dịch thành assembly và tệp đối tượng trên RV64:

```bash
riscv64-linux-gnu-gcc -O2 -S rv_intro.c -o rv_intro.s
riscv64-linux-gnu-gcc -O2 -c rv_intro.c -o rv_intro.o
riscv64-linux-gnu-objdump -d rv_intro.o
```

Kết quả mẫu của `objdump -d rv_intro.o` (tham số: `a0 = arr`, `a1 = i`, `a2 = c`):

```text
0000000000000000 <scale_add>:
   0:   00359593          slli    a1, a1, 0x3     # a1 = i * 8 (mỗi int64_t chiếm 8 byte)
   4:   00b50533          add     a0, a0, a1      # a0 = &arr[i]
   8:   00053503          ld      a0, 0(a0)       # a0 = arr[i]
   c:   00251513          slli    a0, a0, 0x2     # a0 = arr[i] << 2
  10:   00c50533          add     a0, a0, a2      # a0 = (arr[i] << 2) + c
  14:   00008067          ret                     # jalr zero, 0(ra)
```

Quan sát mã máy của lệnh đầu tiên `0x00359593` (I-type `slli a1, a1, 3`): `opcode = 0010011_2`, `rd = 11 (a1)`, `funct3 = 001_2`, `rs1 = 11 (a1)`, `shamt = 3`.

## Lỗi thường gặp

1. **Quên nhân chỉ số mảng với kích thước phần tử:** Địa chỉ `&arr[i]` của mảng `int64_t` là `arr + 8 * i`, không phải `arr + i`. Trong assembly phải dịch trái 3 bit (`slli a1, a1, 3`) trước khi cộng vào con trỏ gốc.
2. **Nhầm thứ tự toán hạng trong lệnh `sd` / `sw`:** `sd rs2, offset(rs1)` lưu giá trị của **`rs2`** vào địa chỉ **`rs1 + offset`** (ngược với cảm giác "đích đứng trước" của lệnh `ld rd, offset(rs1)`).
3. **Dùng `lw` thay vì `lwu` cho dữ liệu không dấu 32-bit:** `lw` mở rộng dấu bit 31 lên toàn bộ 32 bit cao của thanh ghi 64-bit; nếu dữ liệu là `uint32_t` có bit 31 bằng 1, phải dùng `lwu`.

## Tóm tắt

RV64I gói gọn các thao tác tính toán và truy cập bộ nhớ vào một tập lệnh nhỏ, độ dài 32-bit cố định với 32 thanh ghi đa năng. Đọc quen 6 dạng lệnh và quy ước đặt tên ABI (`a0`–`a7`, `t0`–`t6`, `s0`–`s11`) cho phép lần ngược chính xác mọi dòng mã C về mã máy thực thi trên CPU.
