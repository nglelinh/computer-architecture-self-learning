---
layout: post
title: "Hazard dữ liệu và hazard điều khiển"
chapter: "03"
order: 2
lang: vi
categories:
- chapter03
lesson_type: required
excerpt: "Ba loại xung đột pipeline (cấu trúc, dữ liệu RAW, điều khiển), cơ chế chuyển tiếp dữ liệu (forwarding), load-use stall, flush khi rẽ nhánh và lập lịch lệnh."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- nhận diện ba loại hazard trong pipeline 5 tầng: cấu trúc (structural), dữ liệu (data — RAW) và điều khiển (control);
- vẽ đường chuyển tiếp dữ liệu (**forwarding / bypassing**) từ `EX/MEM` và `MEM/WB` về đầu vào ALU và giải thích lý do **load-use hazard** vẫn cần 1 chu kỳ stall;
- sắp xếp lại thứ tự lệnh (instruction scheduling) để lấp khe stall và đo sự thay đổi IPC bằng `perf stat`.

</div>

## Vấn đề mở đầu

Trong mã thật, các lệnh hiếm khi độc lập nhau: lệnh sau thường dùng ngay thanh ghi mà lệnh trước vừa tính, hoặc nằm ngay sau một lệnh rẽ nhánh. Nếu pipeline 5 tầng không xử lý phụ thuộc, lệnh sau sẽ đọc nhầm giá trị cũ từ tập thanh ghi trước khi lệnh trước kịp đi tới tầng `WB`. Ngược lại, nếu cứ dừng toàn bộ ống (stall) chờ lệnh trước kết thúc, IPC rơi thẳng xuống $$0{,}3\text{–}0{,}5$$.

## Ba loại hazard và cơ chế giải quyết

1. **Hazard cấu trúc (Structural hazard):** hai lệnh tranh chấp cùng một khối phần cứng trong cùng chu kỳ. Pipeline RISC-V tránh lỗi này bằng cách tách riêng bộ nhớ lệnh (L1i) với bộ nhớ dữ liệu (L1d), và cho tập [Thanh ghi (/explore/#registers)]({{ site.baseurl }}/explore/#registers) ghi ở nửa đầu chu kỳ `WB` rồi đọc ở nửa sau chu kỳ `ID`.
2. **Hazard dữ liệu (Data hazard — RAW, Read-After-Write):** lệnh `I_2` đọc thanh ghi `rd` mà lệnh `I_1` đang tính chưa kịp ghi vào tập thanh ghi.
   - **ALU → ALU (giải quyết bằng Forwarding, 0 chu kỳ stall):** kết quả của `I_1` thực ra đã có ngay cuối tầng `EX` (trong thanh ghi `EX/MEM`). Phần cứng thêm đường nối tắt và [Bộ đa hợp MUX (/explore/#multiplexer)]({{ site.baseurl }}/explore/#multiplexer) đưa thẳng kết quả từ `EX/MEM` (hoặc `MEM/WB`) vào đầu vào [ALU (/explore/#alu)]({{ site.baseurl }}/explore/#alu) cho `I_2`.
   - **Load-use hazard (`ld` → ALU, bắt buộc 1 chu kỳ stall):** lệnh `ld x1, 0(x2)` chỉ có dữ liệu sau khi đi qua tầng `MEM` (cuối chu kỳ 4), quá trễ cho tầng `EX` của lệnh kế tiếp (đầu chu kỳ 4). [Khối điều khiển (/explore/#control-unit)]({{ site.baseurl }}/explore/#control-unit) phải chèn 1 **bubble (NOP)** để trì hoãn `I_2` một chu kỳ, rồi mới forward từ `MEM/WB`.
3. **Hazard điều khiển (Control hazard):** khi lệnh nhánh `beq` đang ở tầng `IF` hoặc `ID`, CPU chưa biết nhánh có nhảy hay không nên đã lỡ nạp các lệnh tiếp theo. Nếu nhánh nhảy (taken), phần cứng phải **xả ống (flush)** — biến các lệnh nạp nhầm thành NOP và mất $$1\text{–}3$$ chu kỳ trên pipeline 5 tầng (và $$12\text{–}20$$ chu kỳ trên CPU hiện đại).

### Ví dụ lập lịch lệnh xóa bỏ load-use stall

Xét hai lệnh đọc hai phần tử mảng rồi cộng lại:

| Trước khi sắp xếp (có 1 stall) | Sau khi sắp xếp (0 stall) |
|---|---|
| `ld t0, 0(a0)` | `ld t0, 0(a0)` |
| `addi t0, t0, 1` *(stall 1 chu kỳ vì đợi `t0`)* | `ld t1, 8(a0)` *(chèn lệnh độc lập vào khe chờ)* |
| `ld t1, 8(a0)` | `addi t0, t0, 1` *(`t0` đã sẵn sàng qua MEM/WB)* |
| `add a0, t0, t1` | `add a0, t0, t1` |

Trình biên dịch ở mức `-O2` tự động thực hiện kỹ thuật **instruction scheduling** này để che độ trễ lệnh `ld`.

## Số liệu ước lượng nhanh

| Loại xung đột (trên pipeline 5 tầng có forwarding) | Số chu kỳ bị phạt (stall / flush) |
|---|---|
| ALU → ALU liên tiếp (RAW) | $$0\text{ chu kỳ}$$ (nhờ forwarding `EX/MEM` → `EX`) |
| Load-use (`ld` → ALU dùng ngay kết quả) | $$1\text{ chu kỳ}$$ (nếu không chèn được lệnh độc lập) |
| Nhánh sai (phát hiện ở tầng `EX`) | $$2\text{ chu kỳ}$$ flush |
| Nhánh sai trên CPU siêu vô hướng hiện đại (14–19 tầng) | $$12\text{–}20\text{ chu kỳ}$$ flush |

## Thí nghiệm: đo IPC của chuỗi phụ thuộc dài so với lệnh độc lập

Tạo tệp `hazard_ipc.c` với hai vòng lặp thực hiện cùng số phép cộng: một vòng có chuỗi phụ thuộc RAW liên tục, một vòng tách thành 4 chuỗi độc lập:

```c
#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>

__attribute__((noinline))
uint64_t dep_chain(uint64_t n) {
    uint64_t a = 1;
    for (uint64_t i = 0; i < n; i++) {
        a = a * 3 + 1;
    }
    return a;
}

__attribute__((noinline))
uint64_t indep_chains(uint64_t n) {
    uint64_t a = 1, b = 2, c = 3, d = 4;
    for (uint64_t i = 0; i < n; i += 4) {
        a = a * 3 + 1;
        b = b * 3 + 1;
        c = c * 3 + 1;
        d = d * 3 + 1;
    }
    return a + b + c + d;
}

int main(int argc, char **argv) {
    uint64_t n = 400000000ULL;
    int mode = (argc > 1) ? atoi(argv[1]) : 0;
    uint64_t r = (mode == 0) ? dep_chain(n) : indep_chains(n);
    printf("mode=%d result=%lu\n", mode, r);
    return 0;
}
```

Biên dịch và đo IPC bằng `perf stat` (hoặc `/usr/bin/time -p` nếu chạy trong container không có bộ đếm phần cứng):

```bash
gcc -O2 hazard_ipc.c -o hazard_ipc
perf stat -e cycles,instructions ./hazard_ipc 0
perf stat -e cycles,instructions ./hazard_ipc 1
```

Kết quả mẫu (máy x86-64 Linux, cùng $$4 \times 10^8$$ phép toán `x = 3x + 1`):

```text
# mode=0 (chuỗi phụ thuộc RAW liên tiếp)
  1,610,000,000  cycles
  1,600,000,000  instructions   # 0.99 insn per cycle

# mode=1 (4 chuỗi độc lập, không bị RAW chặn nhau)
    420,000,000  cycles
  1,300,000,000  instructions   # 3.10 insn per cycle
```

Dù làm đúng cùng số phép tính, `indep_chains` đạt IPC cao gấp hơn $$3\times$$ và hoàn thành nhanh hơn gần $$4\times$$ vì không bị phụ thuộc RAW khóa ALU.

## Lỗi thường gặp

1. **Cho rằng forwarding xóa bỏ được mọi data hazard:** Forwarding chỉ giải quyết được phụ thuộc giữa các lệnh ALU (kết quả có từ cuối `EX`); với lệnh `ld` (dữ liệu chỉ có sau `MEM`), vẫn bắt buộc 1 chu kỳ stall nếu lệnh ngay sau dùng kết quả đó.
2. **Quên ưu tiên đường forwarding gần nhất:** Nếu cả `EX/MEM` lẫn `MEM/WB` đều ghi cùng thanh ghi `rd` (ví dụ hai lệnh liên tiếp cùng ghi vào `x1`), MUX phải chọn bản mới hơn từ `EX/MEM`.

## Tóm tắt

Forwarding loại bỏ phần lớn stall của phụ thuộc dữ liệu RAW bằng cách đưa kết quả trực tiếp về đầu vào ALU; chỉ còn load-use hazard đòi hỏi 1 chu kỳ stall hoặc lập lịch lại lệnh. Giảm chuỗi phụ thuộc dữ liệu liên tiếp trong mã nguồn cho phép CPU khai thác IPC cao hơn nhiều lần.
