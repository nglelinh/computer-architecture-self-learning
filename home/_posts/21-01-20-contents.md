---
layout: post
title: contents
chapter: home
order: 2
---

## Tổng quan 17 chương theo tám phần

Mỗi chương gồm các bài chính và một bài cuối chương **Thực hành chương**.

## Phần I — Từ chương trình C đến lệnh máy · Chương 00–02

### [Chương 00: Công cụ và cách quan sát hệ thống]({{ site.baseurl }}/contents/vi/chapter00/)

Môi trường Linux và Docker, từ mã C đến tiến trình đang chạy, quan sát tiến trình bằng /proc, strace và gdb.

- 00-01 Môi trường thực hành: Linux, Docker, toolchain RISC-V
- 00-02 Từ mã C đến tiến trình đang chạy
- 00-03 Quan sát tiến trình bằng /proc, strace và gdb
- 00-04 Thực hành chương

### [Chương 01: Biểu diễn dữ liệu]({{ site.baseurl }}/contents/vi/chapter01/)

Bit, byte, endianness, số nguyên bù hai, tràn số, số thực FP32, FP16, BF16 và FP8.

- 01-01 Bit, byte, endianness và đọc file nhị phân
- 01-02 Số nguyên bù hai, tràn số và lỗi ép kiểu
- 01-03 Số thực FP32, FP16, BF16, FP8: phạm vi, độ chính xác, tràn và underflow
- 01-04 Thực hành chương

### [Chương 02: Mã máy và assembly]({{ site.baseurl }}/contents/vi/chapter02/)

ISA RISC-V và x86-64, rẽ nhánh, ngăn xếp và gọi hàm, con trỏ, struct và tối ưu của trình biên dịch.

- 02-01 ISA RISC-V: thanh ghi, lệnh số học, load/store
- 02-02 Rẽ nhánh, vòng lặp và so sánh với x86-64
- 02-03 Ngăn xếp, gọi hàm và đệ quy
- 02-04 Con trỏ, mảng, struct, căn lề và tối ưu của trình biên dịch
- 02-05 Thực hành chương

## Phần II — Bộ xử lý · Chương 03–04

### [Chương 03: Pipeline, dự đoán nhánh và thực thi ngoài thứ tự]({{ site.baseurl }}/contents/vi/chapter03/)

Datapath, pipeline 5 tầng, hazard, dự đoán nhánh, thực thi ngoài thứ tự và SIMD.

- 03-01 Vì sao một lệnh không xong trong một bước: datapath và pipeline 5 tầng
- 03-02 Hazard dữ liệu và hazard điều khiển
- 03-03 Dự đoán nhánh
- 03-04 Thực thi ngoài thứ tự, siêu vô hướng và SIMD
- 03-05 Thực hành chương

### [Chương 04: GPU và bộ tăng tốc]({{ site.baseurl }}/contents/vi/chapter04/)

SIMT và kiến trúc GPU, mô hình Roofline, Tensor Core, systolic array và độ chính xác thấp.

- 04-01 Thông lượng thay cho độ trễ: SIMT và kiến trúc GPU
- 04-02 Mô hình Roofline: compute-bound và memory-bound
- 04-03 Tensor Core, systolic array và độ chính xác thấp
- 04-04 Thực hành chương

## Phần III — Bộ nhớ · Chương 05–06

### [Chương 05: Cache và phân cấp bộ nhớ]({{ site.baseurl }}/contents/vi/chapter05/)

Khoảng cách tốc độ giữa CPU và bộ nhớ, cache line, tổ chức cache, tiling, prefetch và false sharing.

- 05-01 Khoảng cách tốc độ giữa CPU và bộ nhớ
- 05-02 Cache line, tính cục bộ và thứ tự duyệt
- 05-03 Tổ chức cache và ba loại miss
- 05-04 Tiling, prefetch và false sharing
- 05-05 Thực hành chương

### [Chương 06: Bộ nhớ ảo nhìn từ phần cứng]({{ site.baseurl }}/contents/vi/chapter06/)

Không gian địa chỉ riêng của tiến trình, bảng trang nhiều mức và TLB.

- 06-01 Vì sao mỗi tiến trình có không gian địa chỉ riêng
- 06-02 Bảng trang nhiều mức và TLB
- 06-03 Thực hành chương

## Phần IV — Ranh giới phần cứng và hệ điều hành · Chương 07–08

### [Chương 07: Ngoại lệ, ngắt và lời gọi hệ thống]({{ site.baseurl }}/contents/vi/chapter07/)

Trap và lời gọi hệ thống, ngắt timer, tín hiệu.

- 07-01 Trap và lời gọi hệ thống
- 07-02 Ngắt, timer và chuyển quyền điều khiển
- 07-03 Tín hiệu
- 07-04 Thực hành chương

### [Chương 08: Tiến trình]({{ site.baseurl }}/contents/vi/chapter08/)

fork, exec, wait, pipe, chuyển hướng, file descriptor và xây một shell nhỏ.

- 08-01 fork, exec, wait
- 08-02 Pipe, chuyển hướng và file descriptor
- 08-03 Xây một shell nhỏ
- 08-04 Thực hành chương

## Phần V — Nhân hệ điều hành và ảo hóa · Chương 09–11

### [Chương 09: Lập lịch CPU]({{ site.baseurl }}/contents/vi/chapter09/)

Chuyển ngữ cảnh, các chính sách lập lịch, affinity, NUMA và tiến trình worker.

- 09-01 Chuyển ngữ cảnh
- 09-02 Các chính sách lập lịch và đánh đổi
- 09-03 Affinity, NUMA và tiến trình worker
- 09-04 Thực hành chương

### [Chương 10: Bộ nhớ ảo nhìn từ hệ điều hành]({{ site.baseurl }}/contents/vi/chapter10/)

malloc, mmap và page cache, copy-on-write, demand paging, OOM killer và bộ nhớ ghim.

- 10-01 Cấp phát động: malloc, phân mảnh, rò rỉ
- 10-02 mmap, page cache và nạp file lớn
- 10-03 Copy-on-write và fork
- 10-04 Demand paging, swap, thrashing và OOM killer
- 10-05 Bộ nhớ ghim (pinned memory) và truyền dữ liệu sang thiết bị
- 10-06 Thực hành chương

### [Chương 11: Bên trong kernel với xv6 trên RISC-V]({{ site.baseurl }}/contents/vi/chapter11/)

Khởi động xv6 trên QEMU, đường đi của một syscall, bảng trang, chuyển ngữ cảnh và lập lịch trong xv6.

- 11-01 Khởi động xv6 trên QEMU và đường đi của một syscall
- 11-02 Bảng trang trong xv6
- 11-03 Chuyển ngữ cảnh và lập lịch trong xv6
- 11-04 Thực hành chương

## Phần VI — Đồng thời · Chương 12

### [Chương 12: Luồng, race condition và đồng bộ]({{ site.baseurl }}/contents/vi/chapter12/)

Luồng, race condition, khóa, futex, biến điều kiện, deadlock và memory ordering.

- 12-01 Luồng và race condition
- 12-02 Khóa, lệnh nguyên tử và futex
- 12-03 Biến điều kiện và hàng đợi producer–consumer
- 12-04 Deadlock và thứ tự khóa
- 12-05 Mô hình bộ nhớ và memory ordering
- 12-06 Thực hành chương

## Phần VII — Lưu trữ và I/O · Chương 13

### [Chương 13: Thiết bị lưu trữ, hệ thống tệp và crash consistency]({{ site.baseurl }}/contents/vi/chapter13/)

HDD và SSD, bộ đệm và fsync, inode và thư mục, journaling và crash consistency.

- 13-01 HDD, SSD và chi phí I/O
- 13-02 File descriptor, bộ đệm và fsync
- 13-03 Hệ thống tệp: inode, thư mục và bộ đệm khối
- 13-04 Crash consistency và journaling
- 13-05 Thực hành chương

## Phần VIII — Hệ thống hiện đại · Chương 14–16

### [Chương 14: Ảo hóa và container]({{ site.baseurl }}/contents/vi/chapter14/)

Máy ảo và hypervisor, namespace, cgroup, container image và lớp hệ thống tệp.

- 14-01 Máy ảo và hypervisor
- 14-02 Namespace
- 14-03 Cgroup: giới hạn CPU và bộ nhớ
- 14-04 Container image và lớp hệ thống tệp
- 14-05 Thực hành chương

### [Chương 15: Đo và phân tích hiệu năng]({{ site.baseurl }}/contents/vi/chapter15/)

Đo đúng cách, perf, flame graph, bộ đếm phần cứng và cách tìm điểm nghẽn.

- 15-01 Đo đúng cách
- 15-02 perf, flame graph và bộ đếm phần cứng
- 15-03 Tìm điểm nghẽn: CPU, cache, khóa, syscall hay I/O
- 15-04 Thực hành chương

### [Chương 16: Bảo mật hệ thống]({{ site.baseurl }}/contents/vi/chapter16/)

Tràn bộ đệm và các cơ chế bảo vệ, tấn công kênh bên qua cache, Spectre, Meltdown và RowHammer.

- 16-01 Tràn bộ đệm và các cơ chế bảo vệ
- 16-02 Tấn công kênh bên qua cache và thực thi suy đoán (Spectre, Meltdown)
- 16-03 RowHammer và độ tin cậy của DRAM
- 16-04 Thực hành chương
