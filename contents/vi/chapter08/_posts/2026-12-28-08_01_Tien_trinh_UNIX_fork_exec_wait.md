---
layout: post
title: "Tiến trình UNIX: cô lập, fork, exec và wait"
chapter: "08"
order: 1
lang: vi
categories:
- chapter08
lesson_type: required
excerpt: "Tổng hợp từ Think OS (Ch. 2): trừu tượng hóa, ảo hóa, cơ chế cô lập tiến trình và ba lời gọi hệ thống nền tảng fork, exec, wait."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- giải thích cách hệ điều hành dùng trừu tượng hóa (*abstraction*) và ảo hóa (*virtualization*) để tạo ra tiến trình;
- phân biệt hai nhiệm vụ cốt lõi của `fork()` và `exec()`;
- hiểu vai trò của `wait()` trong việc thu dọn tiến trình con.

</div>

## 1. Trừu tượng hóa, ảo hóa và cô lập (Think OS Ch. 2.1–2.2)

Mỗi **tiến trình (process)** là một thể hiện đang chạy của chương trình, gồm:

- Không gian địa chỉ ảo riêng (mã lệnh, dữ liệu, heap, stack);
- Trạng thái thực thi riêng (bộ đếm chương trình PC, thanh ghi);
- Danh sách tài nguyên hệ thống (file descriptor, socket, pipe).

Nhờ **cô lập (isolation)**, một lỗi bộ nhớ trong tiến trình này không thể làm sập trực tiếp tiến trình khác hoặc nhân hệ điều hành.

## 2. Bộ ba `fork`, `exec`, `wait` trên UNIX

| Lời gọi | Chức năng | Giá trị trả về / Ghi chú |
| :--- | :--- | :--- |
| `fork()` | Nhân bản tiến trình hiện tại thành tiến trình con | Trả về `0` ở tiến trình con, PID của con ở tiến trình cha |
| `exec()` | Thay thế mã lệnh của tiến trình hiện tại bằng chương trình mới | Không quay lại nếu thành công |
| `wait()` | Tạm dừng tiến trình cha cho đến khi con kết thúc | Thu hồi trạng thái thoát, tránh *zombie process* |

```c
pid_t pid = fork();
if (pid == 0) {
    // Tiến trình con nạp chương trình mới
    execlp("ls", "ls", "-l", NULL);
} else if (pid > 0) {
    // Tiến trình cha chờ con hoàn thành
    wait(NULL);
}
```

## 3. Nguồn tham khảo

- Allen B. Downey, *Think OS: A Brief Introduction to Operating Systems*, Chapter 2 (Processes), CC BY-NC 3.0.
