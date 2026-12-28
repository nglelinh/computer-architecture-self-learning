---
layout: post
title: "Khoảng cách tốc độ giữa CPU và bộ nhớ"
chapter: "05"
order: 1
lang: vi
categories:
- chapter05
lesson_type: required
excerpt: "Tổng hợp từ Think OS (Ch. 7): tính cục bộ không gian/thời gian, phân cấp bộ nhớ (Register, Cache, DRAM, SSD, HDD, Tape), chính sách thay thế và phân trang."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- giải thích vì sao cần phân cấp bộ nhớ thay vì xây một bộ nhớ cache thật lớn;
- phân biệt tính cục bộ thời gian (*temporal locality*) và tính cục bộ không gian (*spatial locality*);
- so sánh độ trễ, dung lượng và chi phí giữa Register, Cache, DRAM, SSD, HDD và băng từ (theo *Think OS*, chương 7).

</div>

## 1. Vì sao không thể chỉ dùng một bộ nhớ thật nhanh?

Theo *Think OS* (Allen B. Downey, CC BY-NC 3.0, chương 7), có hai lý do cơ bản khiến máy tính phải dùng **phân cấp bộ nhớ (memory hierarchy)**:

- **Điện tử (Electronics)**: Cache nhanh vì nó nhỏ và nằm sát nhân CPU, giúp giảm điện dung và độ trễ truyền tín hiệu. Nếu làm cache quá lớn, chính đường dây bên trong nó lại làm nó chậm đi.
- **Kinh tế (Economics)**: Bộ nhớ đệm SRAM chiếm diện tích lớn trên die CPU (rất đắt), còn DRAM chỉ cần 1 transistor + 1 tụ điện cho mỗi bit nên đạt mật độ cao và giá rẻ hơn nhiều trên các thanh DIMM.

| Thiết bị | Thời gian truy cập | Dung lượng tiêu biểu | Chi phí tham khảo (Think OS) |
| :--- | :--- | :--- | :--- |
| Register | ~0,5 ns | ~256 B (32 thanh ghi 64-bit) | Tích hợp trên die CPU |
| Cache (SRAM) | ~1 ns | ~2 MiB | Tích hợp trên die CPU |
| DRAM | ~100 ns | ~4 GiB | ~\$10 / GiB |
| SSD | ~10–25 µs | ~100 GiB | ~\$1 / GiB |
| HDD | ~5–25 ms | ~500 GiB | ~\$0,25 / GiB |
| Tape | hàng phút | 1–2 TiB | ~\$0,02 / GiB |

*Lưu ý: các số liệu dung lượng và giá phản ánh thời điểm biên soạn bản thảo Think OS (2014), giúp thấy rõ độ chênh lệch bậc độ lớn giữa các tầng.*

## 2. Hai dạng tính cục bộ (Locality)

Cache hoạt động hiệu quả nhờ hai quy luật thực nghiệm của chương trình:

- **Tính cục bộ thời gian (Temporal locality)**: Nếu một vùng nhớ vừa được truy cập, rất có thể nó sẽ sớm được truy cập lại (ví dụ: biến đếm vòng lặp, mã lệnh trong `for`).
- **Tính cục bộ không gian (Spatial locality)**: Nếu một địa chỉ vừa được truy cập, các địa chỉ lân cận cũng có khả năng cao sắp được đọc (ví dụ: duyệt mảng liên tiếp theo hàng `a[i][j]`).

Nhờ vậy, mỗi lần đọc miss trên RAM, phần cứng nạp cả một **cache line** (thường 64 byte) vào cache thay vì chỉ một byte đơn lẻ.

## 3. Chính sách bộ nhớ đệm và phân trang (Caching Policy & Paging)

- **Chính sách thay thế**: Khi cache đầy, phần cứng/OS cần chọn khối để loại bỏ (*evict*). Phổ biến nhất là **LRU** (*Least Recently Used*) — loại bỏ khối lâu không được dùng nhất.
- **Tương đồng với Paging**: Bộ nhớ ảo áp dụng cùng tư duy cache ở tầng hệ điều hành: **DRAM đóng vai trò làm cache cho ổ đĩa (SSD/HDD)**, theo từng trang (*page*, thường 4 KiB).

## 4. Nguồn tham khảo

- Allen B. Downey, *Think OS: A Brief Introduction to Operating Systems*, Chapter 7 (Caching), CC BY-NC 3.0.
