---
layout: post
title: "Thông lượng thay cho độ trễ: SIMT và kiến trúc GPU"
chapter: "04"
order: 1
lang: vi
categories:
- chapter04
lesson_type: required
excerpt: "Triết lý tối ưu thông lượng của GPU so với tối ưu độ trễ của CPU, cấu trúc SM, mô hình thực thi SIMT theo warp 32 luồng, che độ trễ VRAM và phân kỳ nhánh (warp divergence)."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- giải thích sự khác biệt kiến trúc giữa CPU (tối ưu độ trễ đơn luồng) và GPU (tối ưu thông lượng đa luồng);
- mô tả mô hình thực thi **SIMT** (Single Instruction, Multiple Threads), cấu trúc Streaming Multiprocessor (SM) và cách **warp scheduler** che độ trễ bộ nhớ VRAM;
- tính số warp tối thiểu cần thiết để che độ trễ bộ nhớ và phân tích chi phí **phân kỳ nhánh (warp divergence)**.

</div>

## Vấn đề mở đầu

Một GPU máy chủ chạy ở xung nhịp chỉ khoảng $$1{,}8\text{ GHz}$$ — chưa bằng một nửa xung nhịp $$4\text{–}5\text{ GHz}$$ của CPU — nhưng lại nhân hai ma trận lớn nhanh hơn CPU từ $$20\text{–}50\times$$. Ngược lại, nếu đem một thuật toán đơn luồng nhiều rẽ nhánh phức tạp (như duyệt cây con trỏ) đặt lên GPU, nó chạy chậm hơn CPU cả chục lần. Sự trái ngược này đến từ cách hai bộ xử lý phân bổ ngân sách transistor trên chip.

## Triết lý thiết kế GPU và mô hình SIMT

CPU dành phần lớn diện tích silicon cho bộ nhớ đệm lớn (L1/L2/L3), bộ dự đoán nhánh phức tạp và khối thực thi ngoài thứ tự (OoO) để giảm độ trễ cho từng luồng riêng lẻ. [GPU (/explore/#gpu)]({{ site.baseurl }}/explore/#gpu) chọn hướng ngược lại: **cắt giảm tối đa logic điều khiển phức tạp và đổi diện tích đó lấy hàng nghìn đơn vị tính toán số học** nằm trong hàng chục đến hàng trăm khối [SM / Compute Units (/explore/#compute-units)]({{ site.baseurl }}/explore/#compute-units).

| Tiêu chí | CPU (tối ưu độ trễ) | GPU (tối ưu thông lượng) |
|---|---|---|
| Số nhân / khối tính toán | $$8\text{–}128$$ nhân lớn | $$60\text{–}132$$ SM (hàng nghìn làn FMA) |
| Logic OoO và dự đoán nhánh | Rất lớn (ROB 300–600 lệnh, TAGE) | Tối giản (thực thi theo thứ tự trong từng warp) |
| Che độ trễ bộ nhớ | Cache L1/L2/L3 lớn + prefetcher | **Chuyển warp trong 1 chu kỳ** (tập thanh ghi cực lớn, $$256\text{ KB}$$/SM) |
| Băng thông bộ nhớ | $$50\text{–}400\text{ GB/s}$$ (DDR5) | $$900\text{–}3\,350\text{ GB/s}$$ ([VRAM GDDR/HBM (/explore/#vram)]({{ site.baseurl }}/explore/#vram)) |

### Warp, SIMT và che độ trễ bộ nhớ

Trong mô hình **SIMT**, phần cứng gom 32 luồng thành một **warp** (64 luồng trên một số kiến trúc AMD). Cả 32 luồng dùng chung một bộ đếm lệnh `PC` và nhận cùng một lệnh mỗi chu kỳ, nhưng mỗi luồng có tập thanh ghi và dữ liệu riêng.

Khi Warp 0 phát lệnh đọc dữ liệu từ [VRAM (/explore/#vram)]({{ site.baseurl }}/explore/#vram) qua [Bộ điều khiển bộ nhớ (/explore/#memory-controller)]({{ site.baseurl }}/explore/#memory-controller) (độ trễ $$300\text{–}500$$ chu kỳ), **warp scheduler** không hề dừng SM mà chuyển ngay sang phát lệnh của Warp 1, Warp 2, … trong chu kỳ kế tiếp **với chi phí chuyển ngữ cảnh bằng 0** (vì toàn bộ thanh ghi của mọi warp đang thường trú sẵn trên SM). Khi quay lại Warp 0, dữ liệu đã về tới nơi.

**Phân kỳ nhánh (Warp divergence).** Nếu trong cùng một warp, 16 luồng đi vào nhánh `if` và 16 luồng đi vào nhánh `else`, phần cứng buộc phải chạy **tuần tự cả hai nhánh** bằng mặt nạ (execution mask): chạy nhánh `if` trong khi tắt 16 làn `else`, rồi chạy nhánh `else` trong khi tắt 16 làn `if` — làm giảm một nửa thông lượng hiệu dụng.

## Số liệu ước lượng nhanh

| Thông số GPU hiện đại (ví dụ H100 SXM / RTX 4090) | Giá trị tham khảo |
|---|---|
| Độ trễ truy cập VRAM (HBM3 / GDDR6X) | $$300\text{–}500\text{ chu kỳ}$$ |
| Băng thông HBM3 (H100 SXM) vs. GDDR6X (RTX 4090) | $$3\,350\text{ GB/s}$$ vs. $$1\,008\text{ GB/s}$$ |
| Băng thông [khe PCIe 4.0 x16 / 5.0 x16 (/explore/#pcie)]({{ site.baseurl }}/explore/#pcie) (CPU ↔ GPU) | $$32\text{ GB/s}$$ / $$64\text{ GB/s}$$ mỗi chiều |
| Tập thanh ghi trên mỗi SM | $$256\text{ KB}$$ (65 536 thanh ghi 32-bit) |

## Thí nghiệm: mô hình chi phí che độ trễ warp và kiểm tra GPU

Tạo tệp `gpu_cost_model.py` ước lượng số warp đang hoạt động cần thiết để bão hòa đường ống bộ nhớ (áp dụng định luật Little) và mô phỏng tổn thất khi xảy ra warp divergence:

```python
def min_warps_to_hide_latency(bw_gbs, latency_ns, bytes_per_warp_load=128):
    # Tổng lượng byte phải đang "trên đường" (in-flight) = Bandwidth * Latency
    in_flight_bytes = bw_gbs * latency_ns  # (GB/s) * ns = bytes
    return in_flight_bytes / bytes_per_warp_load

def divergence_efficiency(active_lanes_if, warp_size=32):
    if active_lanes_if in (0, warp_size):
        return 1.0
    return 0.5  # phải chạy tuần tự cả hai nhánh if và else

for name, bw, lat in [("RTX 4090 (GDDR6X)", 1008, 350), ("H100 SXM (HBM3)", 3350, 300)]:
    warps = min_warps_to_hide_latency(bw, lat)
    print(f"{name:18s}: in-flight = {bw*lat/1024:.0f} KB -> cần >= {warps:.0f} warp ({warps*32:.0f} luồng)")

print(f"Hiệu suất khi 1/32 luồng rẽ nhánh khác: {divergence_efficiency(1)*100:.0f}%")
```

Chạy script (và kiểm tra GPU thật nếu máy có cài driver NVIDIA):

```bash
python3 gpu_cost_model.py
nvidia-smi --query-gpu=name,memory.total,clocks.max.sm --format=csv 2>/dev/null || echo "No NVIDIA GPU on host"
```

Kết quả mẫu:

```text
RTX 4090 (GDDR6X) : in-flight = 345 KB -> cần >= 2756 warp (88200 luồng)
H100 SXM (HBM3)   : in-flight = 981 KB -> cần >= 7852 warp (251250 luồng)
Hiệu suất khi 1/32 luồng rẽ nhánh khác: 50%
```

Con số gần $$1\text{ MB}$$ dữ liệu phải đồng thời đang trên đường truyền giải thích vì sao một kernel GPU chỉ khởi chạy vài trăm luồng sẽ luôn bị đói băng thông và chạy rất chậm.

## Lỗi thường gặp

1. **Sao chép dữ liệu nhỏ liên tục qua PCIe giữa CPU và GPU:** Băng thông [PCIe (/explore/#pcie)]({{ site.baseurl }}/explore/#pcie) ($$32\text{–}64\text{ GB/s}$$) thấp hơn VRAM ($$1\,000\text{–}3\,350\text{ GB/s}$$) tới $$30\text{–}50\times$$. Giữ tensor trên VRAM và gom nhiều phép toán trước khi chuyển kết quả về CPU.
2. **Dùng quá nhiều thanh ghi mỗi luồng làm tụt độ phủ (occupancy):** Mỗi SM chỉ có cố định $$65\,536$$ thanh ghi 32-bit. Nếu mỗi luồng chiếm 128 thanh ghi, SM chỉ giữ được tối đa 512 luồng (16 warp) — không đủ để che độ trễ VRAM.
3. **Truy cập bộ nhớ không gộp (uncoalesced memory access):** Nếu 32 luồng trong một warp đọc 32 địa chỉ rời rạc thay vì liền kề nhau, bộ điều khiển bộ nhớ phải phát nhiều giao dịch 128 byte thay vì 1 giao dịch duy nhất.

<div class="textbook-block" markdown="1">

**Trong hệ thống ML.** Một lớp Linear hoặc Attention trong LLM thường tạo ra hàng chục đến hàng trăm nghìn luồng độc lập trên các chiều `(batch, heads, seq_len, hidden)` — vừa vặn để bão hòa hàng nghìn warp của GPU và che kín độ trễ HBM3.

</div>

## Tóm tắt

GPU đánh đổi độ trễ đơn luồng để lấy thông lượng cực lớn bằng mô hình SIMT: nhiều SM đơn giản, tập thanh ghi lớn và chuyển warp tức thời trong 1 chu kỳ để che độ trễ VRAM. Để chạy sát hiệu năng đỉnh trên GPU, bài toán cần đủ độ song song (hàng chục nghìn luồng), truy cập bộ nhớ gộp và hạn chế phân kỳ nhánh trong cùng một warp.
