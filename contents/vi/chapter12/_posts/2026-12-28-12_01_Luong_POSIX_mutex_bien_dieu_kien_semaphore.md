---
layout: post
title: "Luồng POSIX, mutex, biến điều kiện và semaphore"
chapter: "12"
order: 1
lang: vi
categories:
- chapter12
lesson_type: required
excerpt: "Tổng hợp từ Think OS (Ch. 9–11): tạo/gộp luồng pthread, lỗi đồng bộ (race condition), khóa mutex, biến điều kiện và semaphore trong bài toán producer–consumer."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- phân biệt tài nguyên **dùng chung** (Code, Global, Heap, FD) và **riêng** (Stack, Registers) giữa các luồng trong cùng một tiến trình;
- giải thích nguyên nhân gây *race condition* và cách `pthread_mutex_t` bảo vệ vùng găng;
- kết hợp **biến điều kiện (*condition variable*)** hoặc **semaphore** cho bài toán *producer–consumer*.

</div>

## 1. Luồng POSIX (`pthread`) (Think OS Ch. 9)

- `pthread_create()` khởi tạo một luồng mới chạy song song trong **cùng không gian địa chỉ ảo** với tiến trình cha.
- `pthread_join()` chờ luồng con hoàn tất để đồng bộ hóa và thu hồi tài nguyên.
- Vì mọi luồng chia sẻ biến toàn cục và Heap, hai luồng cùng thực hiện `counter++` mà không có đồng bộ sẽ gây **race condition** (mất mát cập nhật).

## 2. Khóa loại trừ tương hỗ (`mutex`)

`pthread_mutex_lock(&m)` và `pthread_mutex_unlock(&m)` đảm bảo tại mỗi thời điểm chỉ có **duy nhất một luồng** được bước vào vùng găng (*critical section*).

## 3. Biến điều kiện và Semaphore (Think OS Ch. 10–11)

- **Condition variable (`pthread_cond_wait` / `pthread_cond_signal`)**: Giúp luồng tiêu thụ (*consumer*) ngủ khi hàng đợi rỗng (và tự nhả mutex trong lúc ngủ), tránh vòng lặp *busy-wait* lãng phí CPU. Luôn kiểm tra điều kiện bằng vòng lặp `while` thay vì `if`.
- **POSIX Semaphore (`sem_wait` / `sem_post`)**: Là một bộ đếm nguyên tử có khả năng chặn luồng khi giá trị về 0 — rất tự nhiên để biểu diễn số ô trống (*empty*) và số phần tử sẵn sàng (*full*) trong hàng đợi hữu hạn *producer–consumer*.

## 4. Nguồn tham khảo

- Allen B. Downey, *Think OS: A Brief Introduction to Operating Systems*, Chapters 9–11 (Threads, Condition variables, Semaphores), CC BY-NC 3.0.
