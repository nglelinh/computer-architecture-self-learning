---
layout: post
title: "Tensor Core, systolic array và độ chính xác thấp"
chapter: "04"
order: 3
lang: vi
categories:
- chapter04
lesson_type: required
excerpt: "Kiến trúc chuyên dụng cho nhân ma trận: Tensor Core thực thi khối MMA, mảng tâm thu (systolic array) của TPU và lý do giảm độ rộng bit (BF16/FP8/INT4) nhân nhiều lần thông lượng lẫn tiết kiệm điện năng."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- giải thích lý do [Tensor Cores (/explore/#tensor-cores)]({{ site.baseurl }}/explore/#tensor-cores) đạt thông lượng gấp $$8\text{–}16\times$$ khối [FMA (/explore/#fma)]({{ site.baseurl }}/explore/#fma) vô hướng trên cùng chip GPU;
- mô tả dòng dữ liệu nhịp điệu trong **mảng tâm thu (systolic array)** và lý do nó cắt giảm mạnh lượt đọc/ghi tập thanh ghi và SRAM;
- tính toán lợi ích của độ chính xác thấp (BF16, FP8, INT8, INT4) về diện tích mạch nhân, năng lượng tiêu thụ và băng thông bộ nhớ khi huấn luyện và suy luận LLM.

</div>

## Vấn đề mở đầu

Trong phép nhân ma trận truyền thống bằng lệnh FMA vô hướng (`d = a*b + c`), chi phí năng lượng để nạp lệnh, giải mã lệnh và đọc 3 toán hạng từ tập thanh ghi còn **lớn hơn nhiều lần** bản thân phép nhân–cộng số thực. Hơn nữa, huấn luyện và suy luận mạng nơ-ron không cần tới 23 bit phần định trị của FP32 (Bài 01-03). Hai quan sát này dẫn tới sự ra đời của các bộ tăng tốc ma trận phần cứng.

## Tensor Core và Systolic Array

### 1. Tensor Core (NVIDIA GPU)

Thay vì phát lệnh FMA cho từng số đơn lẻ, một lệnh **MMA (Matrix Multiply-Accumulate)** trên [Tensor Core (/explore/#tensor-cores)]({{ site.baseurl }}/explore/#tensor-cores) thực hiện đồng thời phép nhân cả một ô ma trận nhỏ — ví dụ $$D_{16\times 8} = A_{16\times 16} \cdot B_{16\times 8} + C_{16\times 8}$$ — chỉ với **một lần nạp và giải mã lệnh duy nhất** cho cả warp. Chi phí điều khiển được phân bổ (amortize) trên hàng nghìn phép nhân–cộng, đưa hiệu suất silicon tăng vọt.

### 2. Mảng tâm thu (Systolic Array — Google TPU)

Một **systolic array** là lưới hai chiều gồm $$M \times M$$ phần tử xử lý (PE — mỗi PE là một khối nhân–cộng nhỏ, ví dụ $$128 \times 128 = 16\,384$$ PE trên TPU).

- **Weight-stationary (giữ cố định trọng số):** ma trận trọng số $$W$$ được nạp sẵn vào từng PE. Các vector kích hoạt $$X$$ chảy từ trái sang phải qua các hàng PE theo từng nhịp xung nhịp (mỗi nhịp chỉ truyền sang PE hàng xóm kế bên), còn tổng từng phần chảy từ trên xuống dưới theo các cột.
- **Lợi ích kiến trúc:** mỗi giá trị đọc từ SRAM chỉ vào biên của lưới một lần rồi được **tái sử dụng $$M$$ lần** qua các PE lân cận mà không phải quay lại tập thanh ghi hay SRAM, giảm mạnh công suất truyền dữ liệu trên chip.

**Đánh đổi thiết kế.** Mảng tâm thu và Tensor Core đạt hiệu quả cao nhất khi ma trận đủ lớn và dày đặc (chia hết cho kích thước ô phần cứng như 16 hoặc 128). Với ma trận quá nhỏ (như batch size = 1) hoặc thưa không đều, nhiều PE trong lưới phải chạy với giá trị đệm 0 (underutilization).

## Vì sao độ chính xác thấp tăng tốc cả tính toán lẫn bộ nhớ

1. **Diện tích và năng lượng [Bộ nhân nhị phân (/explore/#multiplier)]({{ site.baseurl }}/explore/#multiplier) tỉ lệ bậc hai với số bit định trị:** diện tích mạch nhân $$M$$-bit xấp xỉ tỉ lệ với $$O(M^2)$$. Giảm phần định trị từ 23 bit (FP32) xuống 7 bit (BF16) hay 3 bit (FP8 E4M3) làm mạch nhân nhỏ hơn hàng chục lần, cho phép nhồi gấp $$4\text{–}16\times$$ số bộ nhân trên cùng diện tích silicon.
2. **Giảm tuyến tính lượng byte đọc từ HBM:** chuyển trọng số từ FP32 (4 byte) sang BF16 (2 byte), FP8/INT8 (1 byte) hay INT4 (0,5 byte) tăng ngay tốc độ của các tác vụ **memory-bound** (như bước Decode của LLM) lên đúng $$2\times, 4\times, 8\times$$.

## Số liệu ước lượng nhanh: thông lượng NVIDIA H100 SXM (dense, không tính sparsity)

| Định dạng | Thông lượng đỉnh (TFLOP/s hoặc TOP/s) | Hệ số so với FP32 thường | Ứng dụng chính trong LLM |
|---|---|---|---|
| FP32 (CUDA Core FMA) | $$67\text{ TFLOP/s}$$ | $$1{,}0\times$$ | Master weights, chuẩn hóa, softmax |
| TF32 (Tensor Core, 19-bit) | $$495\text{ TFLOP/s}$$ | $$7{,}4\times$$ | Thay thế nhanh cho FP32 |
| FP16 / BF16 (Tensor Core) | $$989\text{ TFLOP/s}$$ | $$14{,}8\times$$ | Huấn luyện chuẩn và suy luận chất lượng cao |
| FP8 / INT8 (Tensor Core) | $$1\,979\text{ TFLOP/s}$$ | $$29{,}5\times$$ | Huấn luyện FP8 và suy luận thông lượng cao |

## Thí nghiệm: mô hình hóa tốc độ suy luận LLM theo định dạng số

Tạo tệp `quant_roofline.py` tính thời gian sinh mỗi token (bước Decode, batch = 1, memory-bound) và thời gian Prefill 1024 token (compute-bound) cho một mô hình 7B tham số trên GPU giả định (băng thông $$1\,000\text{ GB/s}$$, $$330\text{ TFLOP/s}$$ BF16, $$660\text{ TFLOP/s}$$ FP8):

```python
PARAMS = 7e9
BW_GBS = 1000.0  # GB/s

formats = [
    ("FP32", 4.0,  82.0),   # (tên, byte/trọng số, TFLOP/s đỉnh)
    ("BF16", 2.0, 330.0),
    ("FP8",  1.0, 660.0),
    ("INT4", 0.5, 330.0),   # INT4 dequantize -> tính ở BF16 Tensor Core
]

print(f"{'Format':6s} | {'Weights(GB)':11s} | {'Decode(tok/s)':13s} | {'Prefill 1024(ms)':16s}")
print("-" * 56)
for name, bpw, tflops in formats:
    weight_gb = PARAMS * bpw / 1e9
    # Decode batch=1: đọc gần như toàn bộ trọng số cho mỗi token
    decode_tps = BW_GBS / weight_gb
    # Prefill S=1024: ~2 * PARAMS * S FLOP (compute-bound)
    prefill_ms = (2.0 * PARAMS * 1024) / (tflops * 1e12) * 1e3
    print(f"{name:6s} | {weight_gb:11.1f} | {decode_tps:13.1f} | {prefill_ms:16.1f}")
```

Chạy `python3 quant_roofline.py`:

```text
Format | Weights(GB) | Decode(tok/s) | Prefill 1024(ms)
--------------------------------------------------------
FP32   |        28.0 |          35.7 |            174.8
BF16   |        14.0 |          71.4 |             43.4
FP8    |         7.0 |         142.9 |             21.7
INT4   |         3.5 |         285.7 |             43.4
```

Bảng số liệu chỉ rõ một kết quả quan trọng: **lượng tử hóa INT4** (dù vẫn giải nén về BF16 để nhân trên Tensor Core) vẫn đẩy tốc độ sinh token Decode lên gấp $$4\times$$ so với BF16 vì bước Decode bị chặn hoàn toàn bởi băng thông đọc trọng số.

## Lỗi thường gặp

1. **Kích thước ma trận không chia hết cho 8 hoặc 16:** Trên GPU NVIDIA, Tensor Core yêu cầu độ dài các chiều ma trận (và stride bộ nhớ) căn lề theo bội số 8 (FP16/BF16) hoặc 16 (FP8/INT8); lệch căn lề có thể khiến thư viện rơi về đường chạy chậm hơn nhiều.
2. **Lượng tử hóa đồng đều toàn bộ ma trận khi có giá trị ngoại lai (outliers):** Trong LLM lớn, một vài kênh kích hoạt có biên độ lớn gấp hàng chục lần phần còn lại; phải dùng lượng tử hóa theo nhóm (per-group scaling, ví dụ mỗi nhóm 64 hoặc 128 trọng số) để không làm hỏng chất lượng mô hình.

## Tóm tắt

Tensor Core và mảng tâm thu loại bỏ chi phí nạp lệnh và truy cập thanh ghi lặp lại bằng cách thực thi trực tiếp theo khối ma trận. Kết hợp với các định dạng độ chính xác thấp (BF16, FP8, INT4), phần cứng vừa nhân nhiều lần thông lượng tính toán (giảm diện tích mạch nhân bậc hai) vừa cắt giảm tuyến tính lưu lượng bộ nhớ cho bước suy luận.
