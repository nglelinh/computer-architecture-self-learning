---
layout: post
title: "Hệ thống tệp: inode, thư mục và cấp phát khối"
chapter: "13"
order: 3
lang: vi
categories:
- chapter13
lesson_type: required
excerpt: "Tổng hợp từ Think OS (Ch. 4): hiệu năng HDD/SSD so với CPU 2 GHz, siêu dữ liệu inode, ánh xạ thư mục và cấp phát khối dữ liệu."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- so sánh thời gian chờ I/O trên RAM, SSD và HDD theo đơn vị chu kỳ lệnh của CPU;
- giải thích cách **thư mục**, **inode** và **khối dữ liệu (data blocks)** phối hợp để lưu một tệp;
- hiểu lý do hệ điều hành chuyển ngữ cảnh và đọc theo khối (*block transfer*) khi thao tác đĩa.

</div>

![Cấu trúc hệ thống tệp: Thư mục, Inode và Khối dữ liệu]({{ site.baseurl }}/public/images/thinkos-filesystem-inodes.svg)

## 1. Chi phí truy cập đĩa so với tốc độ CPU (Think OS Ch. 4.1)

Với một CPU 2 GHz (1 chu kỳ = 0,5 ns), khoảng cách tốc độ với bộ nhớ lưu trữ là cực kỳ lớn:

- Đọc 1 byte từ **RAM** (~100 ns): CPU có thể thực thi ~**200 lệnh**.
- Đọc 1 khối 4 KiB từ **SSD** (~25 µs): tương đương ~**50.000 lệnh** (ghi ~250 µs).
- Đọc 1 khối từ **HDD** (5–25 ms): tương đương tới **40 triệu lệnh** (ở mức 20 ms)!

Vì vậy, hệ điều hành không để CPU ngồi chờ đĩa mà dùng **block transfers** (nạp cả khối 4–8 KiB mỗi lần) và **chuyển ngữ cảnh** sang tiến trình khác trong lúc đợi I/O.

## 2. Thư mục, Inode và Cấp phát khối (Think OS Ch. 4.2–4.3)

- **Thư mục (Directory)**: Ánh xạ tên tệp thân thiện (như `app.c`) sang một số định danh nguyên (**inode number**).
- **Inode (Siêu dữ liệu)**: Lưu quyền truy cập, chủ sở hữu, kích thước tệp, dấu thời gian và danh sách con trỏ (*direct/indirect pointers*) chỉ đến vị trí các khối dữ liệu.
- **Khối dữ liệu (Data blocks)**: Nội dung thực của tệp chia thành các khối cố định (ví dụ 4 KiB), có thể nằm rời rạc trên đĩa.

## 3. Nguồn tham khảo

- Allen B. Downey, *Think OS: A Brief Introduction to Operating Systems*, Chapter 4 (Files and file systems), CC BY-NC 3.0.
