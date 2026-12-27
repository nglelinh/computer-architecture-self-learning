---
layout: post
title: "Datapath và pipeline 5 tầng"
chapter: "03"
order: 1
lang: vi
categories:
- chapter03
lesson_type: required
excerpt: "Lý do xung nhịp CPU chạm trần công suất, nguyên lý chồng lệnh trong pipeline 5 tầng (IF–ID–EX–MEM–WB), thanh ghi tầng bằng D Flip-Flop và đánh đổi giữa độ trễ với thông lượng."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- giải thích cách đường dữ liệu (datapath) thực thi một lệnh qua 5 bước `IF–ID–EX–MEM–WB`;
- phân biệt **độ trễ một lệnh (latency)** với **thông lượng lệnh (throughput)** và tính hệ số tăng tốc của pipeline khi các tầng không cân bằng;
- mô phỏng lịch chạy của pipeline 5 tầng và đếm tổng số chu kỳ cho một chuỗi lệnh không phụ thuộc.

</div>

## Vấn đề mở đầu

Từ giữa thập niên 2000, xung nhịp CPU gần như dừng lại quanh mốc $$3\text{–}5\text{ GHz}$$ vì công suất động tỉ lệ với $$C V^2 f$$ khiến việc tiếp tục đẩy tần số gây quá nhiệt (bức tường công suất — power wall). Trên bộ xử lý đơn chu kỳ (single-cycle), chu kỳ xung nhịp buộc phải đủ dài cho lệnh chậm nhất (`ld` phải đi qua đủ bộ nhớ lệnh, tập thanh ghi, ALU, bộ nhớ dữ liệu và ghi ngược), nên phần lớn mạch nằm chờ suốt phần còn lại của chu kỳ.

## Đường dữ liệu 5 tầng và thanh ghi pipeline

Để tận dụng phần cứng, CPU chia quá trình thực thi mỗi lệnh thành 5 tầng nối tiếp, ngăn cách bởi bốn nhóm **thanh ghi pipeline** (`IF/ID`, `ID/EX`, `EX/MEM`, `MEM/WB`) ghép từ các mạch chốt [D Flip-Flop (/explore/#d-flip-flop)]({{ site.baseurl }}/explore/#d-flip-flop) chốt dữ liệu đồng loạt theo mỗi cạnh lên của [Xung nhịp (/explore/#clock)]({{ site.baseurl }}/explore/#clock):

1. **IF (Instruction Fetch):** đọc lệnh từ bộ nhớ lệnh tại địa chỉ `PC` và tính `PC + 4`.
2. **ID (Instruction Decode):** [Bộ giải mã lệnh (/explore/#decoder)]({{ site.baseurl }}/explore/#decoder) tách mã lệnh, đọc hai thanh ghi nguồn từ tập [Thanh ghi (/explore/#registers)]({{ site.baseurl }}/explore/#registers) và mở rộng dấu hằng số `imm`.
3. **EX (Execute):** [ALU (/explore/#alu)]({{ site.baseurl }}/explore/#alu) tính kết quả số học/logic hoặc địa chỉ bộ nhớ (chọn đầu vào qua [Bộ đa hợp MUX (/explore/#multiplexer)]({{ site.baseurl }}/explore/#multiplexer)).
4. **MEM (Memory Access):** đọc hoặc ghi bộ nhớ dữ liệu đối với lệnh `ld`/`sd`; các lệnh khác đi thẳng qua tầng này.
5. **WB (Write Back):** ghi kết quả cuối cùng trở lại thanh ghi đích `rd`.

Xem tổng quan dòng lệnh chạy trong [CPU (/explore/#cpu)]({{ site.baseurl }}/explore/#cpu).

### Đánh đổi thiết kế: độ trễ so với thông lượng

Giả sử năm bước có thời gian mạch tổ hợp là $$t_1, \dots, t_5$$ và mỗi thanh ghi pipeline thêm độ trễ chốt $$t_{\text{reg}}$$.

- **Đơn chu kỳ:** $$T_{\text{single}} = \sum_{i=1}^{5} t_i$$.
- **Pipeline $$k$$ tầng:** chu kỳ xung nhịp bị chặn bởi tầng chậm nhất,
  $$T_{\text{pipe}} = \max_i t_i + t_{\text{reg}}.$$

Với $$N$$ lệnh độc lập, pipeline cần $$N + k - 1$$ chu kỳ để kết thúc toàn bộ. Khi $$N \gg k$$, thông lượng đạt gần 1 lệnh mỗi chu kỳ (IPC $$\to 1$$), nhưng **độ trễ của từng lệnh riêng lẻ lại tăng lên** thành $$k \cdot T_{\text{pipe}} \ge T_{\text{single}}$$. Chia quá nhiều tầng (như 20–30 tầng) làm tăng tỉ trọng chi phí $$t_{\text{reg}}$$ và khuếch đại chi phí xả ống khi gặp nhánh sai.

### Minh hoạ tương tác

{% include interactive-frame.html path="interactives/chapter03/cpu-pipeline-stepper.html" title="Mô phỏng Pipeline 5 tầng và Hazard (Stall, Forwarding, Flush)" description="Chạy từng chu kỳ qua 5 tầng IF–ID–EX–MEM–WB để quan sát cơ chế chồng lệnh, forwarding và flush." height="640px" %}

## Số liệu ước lượng nhanh

Ví dụ với độ trễ mạch tổ hợp: IF = $$200\text{ ps}$$, ID = $$150\text{ ps}$$, EX = $$200\text{ ps}$$, MEM = $$250\text{ ps}$$, WB = $$100\text{ ps}$$, và $$t_{\text{reg}} = 20\text{ ps}$$:

| Kiến trúc | Chu kỳ xung nhịp | Độ trễ 1 lệnh | Thông lượng ổn định | Tăng tốc so với đơn chu kỳ |
|---|---|---|---|---|
| Đơn chu kỳ | $$900\text{ ps}$$ ($$1{,}11\text{ GHz}$$) | $$900\text{ ps}$$ | $$1{,}11\text{ tỷ lệnh/s}$$ | $$1{,}00\times$$ |
| Pipeline 5 tầng | $$270\text{ ps}$$ ($$3{,}70\text{ GHz}$$) | $$1350\text{ ps}$$ | $$3{,}70\text{ tỷ lệnh/s}$$ | $$3{,}33\times$$ (thấp hơn mốc lý tưởng $$5\times$$) |

## Thí nghiệm: mô phỏng pipeline 5 tầng bằng Python

Tạo tệp `pipe_sim.py` mô phỏng $$N$$ lệnh độc lập đi qua 5 tầng và so sánh thời gian chạy với máy đơn chu kỳ:

```python
STAGES = ["IF", "ID", "EX", "MEM", "WB"]

def simulate_independent(insns, stage_ps, reg_ps=20):
    k = len(STAGES)
    cycles = len(insns) + k - 1
    t_single = sum(stage_ps)
    t_pipe = max(stage_ps) + reg_ps
    print(f"Instructions={len(insns)}, cycles={cycles}")
    print(f"Single-cycle total = {len(insns) * t_single} ps (T={t_single} ps)")
    print(f"Pipelined total    = {cycles * t_pipe} ps (T={t_pipe} ps)")
    print(f"Speedup            = {(len(insns) * t_single) / (cycles * t_pipe):.2f}x\n")
    for c in range(1, min(cycles, 9) + 1):
        row = []
        for s_idx, s_name in enumerate(STAGES):
            i_idx = c - 1 - s_idx
            row.append(f"{s_name}:{insns[i_idx]}" if 0 <= i_idx < len(insns) else f"{s_name}:--")
        print(f"Cycle {c:2d} | " + " | ".join(row))

insns = [f"I{i}" for i in range(1, 6)]
simulate_independent(insns, [200, 150, 200, 250, 100])
```

Chạy `python3 pipe_sim.py` cho kết quả:

```text
Instructions=5, cycles=9
Single-cycle total = 4500 ps (T=900 ps)
Pipelined total    = 2430 ps (T=270 ps)
Speedup            = 1.85x

Cycle  1 | IF:I1 | ID:-- | EX:-- | MEM:-- | WB:--
Cycle  2 | IF:I2 | ID:I1 | EX:-- | MEM:-- | WB:--
Cycle  3 | IF:I3 | ID:I2 | EX:I1 | MEM:-- | WB:--
Cycle  4 | IF:I4 | ID:I3 | EX:I2 | MEM:I1 | WB:--
Cycle  5 | IF:I5 | ID:I4 | EX:I3 | MEM:I2 | WB:I1
```

Với $$N = 5$$ lệnh, tốc độ tăng mới đạt $$1{,}85\times$$ do giai đoạn nạp đầy và xả ống (fill/drain); khi tăng lên $$N = 1000$$ lệnh, hệ số tăng tốc tiến sát giới hạn $$900 / 270 = 3{,}33\times$$.

## Lỗi thường gặp

1. **Nhầm tăng tốc pipeline với giảm độ trễ từng lệnh:** Pipeline tăng **thông lượng** (số lệnh hoàn thành mỗi giây), không làm một lệnh đơn lẻ chạy xong nhanh hơn.
2. **Quên rằng tầng chậm nhất quyết định toàn bộ tần số:** Rút ngắn tầng WB từ $$100\text{ ps}$$ xuống $$50\text{ ps}$$ không làm tăng xung nhịp chút nào nếu tầng MEM vẫn tốn $$250\text{ ps}$$.

## Tóm tắt

Pipeline 5 tầng chồng thời gian thực thi của các lệnh liên tiếp bằng cách đặt thanh ghi chốt giữa các tầng `IF–ID–EX–MEM–WB`. Thông lượng tăng tối đa theo tỉ lệ giữa tổng độ trễ đơn chu kỳ và độ trễ của tầng chậm nhất cộng chi phí chốt thanh ghi, nhưng đòi hỏi xử lý các xung đột phụ thuộc giữa các lệnh đang chạy đồng thời (bài tiếp theo).
