---
layout: post
title: "Chuyển ngữ cảnh và vòng đời tiến trình"
chapter: "09"
order: 1
lang: vi
categories:
- chapter09
lesson_type: required
excerpt: "Tổng hợp từ Think OS (Ch. 8): trạng thái phần cứng, chuyển ngữ cảnh (context switch), vòng đời Ready/Running/Blocked và phân loại CPU-bound so với I/O-bound."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- liệt kê trạng thái phần cứng phải lưu khi thực hiện **chuyển ngữ cảnh (context switch)**;
- vẽ và giải thích vòng đời 3 trạng thái cơ bản: `Ready`, `Running`, `Blocked`;
- phân biệt tác vụ *CPU-bound* và *I/O-bound* khi thiết kế bộ lập lịch.

</div>

![Vòng đời tiến trình, chuyển ngữ cảnh và luồng POSIX]({{ site.baseurl }}/public/images/thinkos-process-lifecycle-threads.svg)

## 1. Trạng thái phần cứng và chuyển ngữ cảnh (Think OS Ch. 8.1–8.2)

Khi ngắt đồng hồ (*timer interrupt*) xảy ra hoặc tiến trình phải chờ I/O đĩa, nhân hệ điều hành lưu toàn bộ **hardware state** (thanh ghi đa dụng, bộ đếm chương trình PC, con trỏ stack SP, cờ trạng thái) vào vùng dữ liệu của tiến trình cũ, sau đó nạp trạng thái của tiến trình mới để tiếp tục chạy.

## 2. Vòng đời tiến trình và lập lịch (Think OS Ch. 8.3–8.4)

- **Ready**: Đã sẵn sàng, đang chờ bộ lập lịch cấp CPU.
- **Running**: Đang thực thi lệnh trực tiếp trên nhân CPU.
- **Blocked**: Đang tạm ngủ chờ sự kiện (I/O đĩa hoàn tất, gói mạng đến, hoặc khóa mutex).

**Mục tiêu của bộ lập lịch (*scheduler*)**: giảm **thời gian phản hồi (*response time*)** cho ứng dụng tương tác và tối đa hóa **thông lượng (*throughput*)** cho máy chủ.

- Tiến trình **CPU-bound** tiêu tốn nhiều chu kỳ CPU nên thường bị hạ ưu tiên nhẹ khi chạy liên tục quá lâu.
- Tiến trình **I/O-bound** hoặc tương tác thường ở trạng thái *Blocked*; khi vừa được đánh thức (*unblocked*), hệ điều hành ưu tiên chạy ngay để phản hồi mượt mà.

## 3. Nguồn tham khảo

- Allen B. Downey, *Think OS: A Brief Introduction to Operating Systems*, Chapter 8 (Multitasking), CC BY-NC 3.0.
