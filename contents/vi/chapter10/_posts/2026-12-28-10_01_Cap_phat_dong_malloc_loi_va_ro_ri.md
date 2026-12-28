---
layout: post
title: "Cấp phát động: malloc, phân mảnh, lỗi và rò rỉ bộ nhớ"
chapter: "10"
order: 1
lang: vi
categories:
- chapter10
lesson_type: required
excerpt: "Tổng hợp từ Think OS (Ch. 6): cơ chế hoạt động của malloc/free trên heap, 4 lỗi bộ nhớ thường gặp và cách phát hiện rò rỉ bộ nhớ."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- mô tả cách `malloc` và `free` quản lý các khối bộ nhớ trên vùng Heap;
- nhận diện các lỗi bộ nhớ phổ biến: truy cập ngoài biên, dùng sau khi giải phóng (*use-after-free*), giải phóng hai lần (*double free*) và rò rỉ (*memory leak*);
- hiểu nguyên nhân phân mảnh bộ nhớ và cách kiểm tra bằng công cụ như `valgrind`.

</div>

## 1. Các lỗi bộ nhớ nguy hiểm nhất trong C (Think OS Ch. 6.1–6.2)

- **Đọc bộ nhớ chưa khởi tạo**: Đọc giá trị rác còn sót lại trên Heap/Stack.
- **Tràn bộ đệm (Buffer overflow)**: Ghi vượt quá kích thước đã cấp phát, làm hỏng header quản lý khối bên cạnh.
- **Use-after-free**: Tiếp tục dùng con trỏ sau khi đã gọi `free(p)`.
- **Double free**: Gọi `free(p)` hai lần trên cùng một địa chỉ.
- **Memory leak (Rò rỉ bộ nhớ)**: Cấp phát bằng `malloc` trong vòng lặp nhưng mất con trỏ hoặc quên gọi `free`, khiến RAM tăng dần không giải phóng được.

## 2. Nguyên lý cài đặt `malloc` / `free` (Think OS Ch. 6.3)

Bộ cấp phát quản lý một danh sách liên kết các **khối trống (*free list*)** trên Heap, lưu siêu dữ liệu kích thước ngay trước vùng địa chỉ trả về cho người dùng:

- Khi gọi `malloc(n)`, trình cấp phát tìm một khối trống đủ lớn (ví dụ theo *first-fit* hoặc *best-fit*) và tách phần dư nếu cần.
- Khi gọi `free(p)`, khối được đánh dấu trống trở lại và gộp (*coalesce*) với các khối trống liền kề để hạn chế phân mảnh.

## 3. Nguồn tham khảo

- Allen B. Downey, *Think OS: A Brief Introduction to Operating Systems*, Chapter 6 (Memory management), CC BY-NC 3.0.
