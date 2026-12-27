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
