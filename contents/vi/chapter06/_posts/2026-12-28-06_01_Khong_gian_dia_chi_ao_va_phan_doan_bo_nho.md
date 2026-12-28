---
layout: post
title: "Vì sao mỗi tiến trình có không gian địa chỉ riêng"
chapter: "06"
order: 1
lang: vi
categories:
- chapter06
lesson_type: required
excerpt: "Tổng hợp từ Think OS (Ch. 3): không gian địa chỉ ảo, 5 phân đoạn bộ nhớ (Code, Static, Global, Heap, Stack), biến static cục bộ và cơ chế dịch địa chỉ."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- mô tả vai trò của không gian địa chỉ ảo (*virtual address space*) trong việc cô lập tiến trình;
- chỉ ra 5 phân đoạn bộ nhớ của một tiến trình C và chiều mở rộng của Heap/Stack;
- giải thích cách phần cứng MMU và bảng trang dịch địa chỉ ảo sang khung vật lý.

</div>

![Không gian địa chỉ ảo và 5 phân đoạn bộ nhớ]({{ site.baseurl }}/public/images/thinkos-virtual-memory-segments.svg)

## 1. Năm phân đoạn bộ nhớ của một tiến trình (Think OS Ch. 3.4)

Dữ liệu của một tiến trình đang chạy được tổ chức thành 5 phân đoạn (*segments*):

1. **Code / Text segment**: Chứa mã máy của chương trình, thường đặt gần địa chỉ thấp nhất (gần `0`) và có quyền chỉ đọc + thực thi.
2. **Static segment**: Chứa các giá trị bất biến như chuỗi hằng (*string literals*, ví dụ `"Hello, World"`).
3. **Global segment**: Chứa biến toàn cục và các biến cục bộ khai báo với từ khóa `static`.
4. **Heap segment**: Chứa các vùng nhớ cấp phát động lúc chạy (thường qua `malloc`), mở rộng **lên trên** về phía địa chỉ cao hơn.
5. **Stack segment**: Chứa ngăn xếp gọi hàm (*call stack*). Mỗi lời gọi hàm cấp phát một *stack frame* cho tham số và biến cục bộ, mở rộng **xuống dưới** về phía địa chỉ thấp hơn.

## 2. Biến cục bộ `static`

Khác với biến cục bộ thông thường nằm trên **Stack** (mất đi khi hàm kết thúc), biến cục bộ khai báo `static` được cấp phát trong **Global/Data segment** nên giữ nguyên giá trị giữa các lần gọi hàm.

## 3. Dịch địa chỉ (Address Translation)

Mỗi tiến trình tin rằng nó đang sở hữu toàn bộ bộ nhớ ảo riêng. **MMU** (*Memory Management Unit*) cùng **bảng trang (page table)** do hệ điều hành quản lý sẽ dịch từng *virtual page number* sang *physical frame number* trên RAM thật, giúp hai tiến trình có cùng địa chỉ ảo `0x1000` nhưng không hề ghi đè lên nhau.

## 4. Nguồn tham khảo

- Allen B. Downey, *Think OS: A Brief Introduction to Operating Systems*, Chapter 3 (Virtual memory), CC BY-NC 3.0.
