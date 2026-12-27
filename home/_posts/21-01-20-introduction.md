---
layout: post
title: introduction
order: 1
chapter: home
---

# Kiến trúc Máy tính và Hệ điều hành

Một chương trình C chạy chậm, bị treo, bị "Killed" hay mất dữ liệu khi mất điện thường không phải vì thuật toán sai, mà vì cách CPU thực thi lệnh, cách dữ liệu đi qua cache và bộ nhớ, hoặc cách hệ điều hành quản lý tiến trình, bộ nhớ và thiết bị. Khóa học giải thích các cơ chế đó qua những vấn đề thực tế, và mỗi bài có thí nghiệm để tự chạy và đo.

Khóa học đi từ mã máy và assembly, pipeline, cache và bộ nhớ ảo, qua ranh giới giữa phần cứng và hệ điều hành, đến tiến trình, lập lịch, kernel xv6 trên RISC-V, luồng và đồng bộ, hệ thống tệp, container, đo hiệu năng và bảo mật hệ thống. Thực hành dùng C, assembly RISC-V và x86-64, cùng các công cụ `objdump`, `gdb`, `perf`, `strace`, `valgrind`, `/proc`, QEMU và Docker.

## Kiến thức cần có

- C: con trỏ, mảng, struct.
- Dùng được terminal Linux.
- Toán rời rạc cơ bản.

## Cấu trúc

Khóa học có 17 chương, từ Chương 00 đến Chương 16, chia thành tám phần. Mỗi chương gồm các bài chính và một bài cuối chương **Thực hành chương**. Phần lab thực hành gồm 10 bài, từ thao tác bit đến phân tích một workload kiểu huấn luyện trong container.

## Khám phá phần cứng tương tác

Mục **[Khám phá phần cứng]({{ site.baseurl }}/explore/)** cung cấp bản đồ phóng to hai khung bằng tiếng Việt: đi từ toàn bộ máy tính, chuỗi khởi động 9 bước, bo mạch chủ, CPU, GPU, RAM/Cache, SSD xuống tới cổng logic, bộ cộng toàn phần, ALU 4-bit và thanh ghi có xung Clock. Các bài học ở Chương 01, 03 và 05 còn có widget tương tác nhúng trực tiếp để tự thử biểu diễn bit/FP16/BF16, pipeline 5 tầng và cache line.
