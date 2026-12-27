---
layout: post
title: "Quan sát tiến trình bằng /proc, strace và gdb"
chapter: "00"
order: 3
lang: vi
categories:
- chapter00
lesson_type: required
excerpt: "Chẩn đoán tiến trình bị treo hoặc chạy chậm bằng hệ thống tệp ảo /proc, theo dõi lời gọi hệ thống với strace và xem ngăn xếp lời gọi bằng gdb."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- đọc trạng thái, bộ nhớ ảo và bảng mô tả tệp của một tiến trình đang chạy thông qua `/proc/<PID>/`;
- dùng `strace` để xem tiến trình đang gọi những lời gọi hệ thống (syscall) nào và tốn thời gian ở đâu;
- gắn `gdb` vào tiến trình hoặc chạy dưới `gdb` để lấy stack trace (`bt`) và xem giá trị thanh ghi.

</div>

## Vấn đề mở đầu

Một chương trình máy chủ hoặc tác vụ xử lý dữ liệu chạy nửa chừng rồi đứng im: không in lỗi, không thoát, CPU gần như 0% (hoặc ngược lại, chiếm 100% một nhân). Đoán mò bằng cách chèn thêm `printf` buộc phải biên dịch và chạy lại, đôi khi làm biến mất lỗi. Cần công cụ quan sát trực tiếp trạng thái mà nhân Linux đang giữ cho tiến trình đó.

## Cơ chế quan sát trong Linux và đánh đổi

Nhân Linux cung cấp ba lớp quan sát bổ trợ nhau:

1. **`/proc/<PID>/` (hệ thống tệp ảo procfs):** không lưu trên đĩa mà sinh văn bản trực tiếp từ cấu trúc dữ liệu của kernel khi có tiến trình đọc vào. Chi phí đọc rất thấp (vài micro-giây), an toàn để dùng ngay cả trên hệ thống đang chạy thật.
   - `/proc/<PID>/status`: trạng thái (`R` đang chạy, `S` ngủ chờ sự kiện, `D` ngủ chờ I/O không ngắt được), bộ nhớ `VmRSS`, số luồng.
   - `/proc/<PID>/maps`: bản đồ không gian địa chỉ ảo (mã máy, heap, thư viện `.so`, stack) kèm quyền `rwxp`.
   - `/proc/<PID>/fd/`: danh sách tệp, pipe và socket đang mở.
2. **`strace`:** dùng cơ chế `ptrace` của kernel để dừng tiến trình hai lần cho mỗi lời gọi hệ thống (lúc vào và lúc trả về). Rất hiệu quả để biết chương trình đang chặn ở `read`, `futex`, `connect` hay mở nhầm đường dẫn tệp. Đánh đổi là chi phí rất lớn: mỗi syscall thêm hai lần chuyển ngữ cảnh, có thể làm tiến trình gọi nhiều syscall chậm đi $$10\text{–}50\times$$.
3. **`gdb`:** cũng dựa trên `ptrace`, cho phép dừng tiến trình tại điểm ngắt (breakpoint) hoặc gắn vào PID đang treo (`gdb -p <PID>`), đọc toàn bộ ngăn xếp lời gọi (`bt`), biến cục bộ và thanh ghi CPU.

| Công cụ | Phạm vi quan sát | Chi phí lên tiến trình đích | Khi nào nên dùng |
|---|---|---|---|
| `/proc/<PID>/*` | Trạng thái tổng quát, RAM, bản đồ bộ nhớ, tệp mở | Rất thấp ($$< 100,mu\text{s}$$/lần đọc) | Bước kiểm tra đầu tiên trên mọi hệ thống |
| `strace` | Biên giới user–kernel (mọi lời gọi hệ thống) | Cao (chậm $$10\text{–}50\times$$ nếu dày syscall) | Tìm nguyên nhân treo I/O, lỗi mở tệp, đếm tần suất syscall |
| `gdb` | Nội bộ không gian người dùng (stack, biến, thanh ghi) | Dừng tiến trình khi gắn vào | Chẩn đoán crash, segmentation fault, vòng lặp vô hạn |

## Số liệu ước lượng nhanh

| Sự kiện | Độ trễ điển hình |
|---|---|
| Một lời gọi hệ thống đơn giản (như `getpid`) không có `strace` | $$0{,}1\text{–}0{,}5,mu\text{s}$$ |
| Cùng lời gọi hệ thống khi chạy dưới `strace` | $$5\text{–}25,mu\text{s}$$ |
| Đọc `/proc/<PID>/status` | $$20\text{–}100,mu\text{s}$$ |

## Thí nghiệm: chẩn đoán tiến trình ghi tệp và tiến trình chờ I/O

Tạo chương trình `inspect_demo.c`:

```c
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

int main(void) {
    char *buf = malloc(1024 * 1024);
    if (!buf) return 1;
    buf[0] = 42;
    printf("PID = %d, waiting on stdin...\n", getpid());
    fflush(stdout);
    int c = getchar();
    printf("got byte %d\n", c);
    free(buf);
    return 0;
}
```

Biên dịch kèm thông tin gỡ lỗi (`-g`) và chạy thử với `strace -c` và `/proc`:

```bash
gcc -g -O0 inspect_demo.c -o inspect_demo
echo "A" | strace -c ./inspect_demo
```

Kết quả mẫu (tóm tắt các dòng chính của `strace -c`):

```text
% time     seconds  usecs/call     calls    errors syscall
------ ----------- ----------- --------- --------- ----------------
 28.40    0.000142          14        10           mmap
 19.20    0.000096          16         6           openat
 12.60    0.000063          12         5           read
  8.40    0.000042          42         1           write
------ ----------- ----------- --------- --------- ----------------
```

Chạy `./inspect_demo` ở một terminal (để nó đứng chờ `stdin`), rồi ở terminal thứ hai kiểm tra bằng `/proc` và `gdb`:

```bash
PID=$(pidof inspect_demo)
grep -E '^(State|VmRSS|Threads):' /proc/$PID/status
ls -l /proc/$PID/fd
head -n 12 /proc/$PID/maps
gdb -batch -ex "bt" -ex "info registers rsp rip" -p $PID
```

Kết quả mẫu:

```text
State:	S (sleeping)
VmRSS:	1780 kB
Threads:	1
#0  0x00007f... in read () from /lib/x86_64-linux-gnu/libc.so.6
#1  0x00007f... in _IO_file_underflow ()
#2  0x000055... in main () at inspect_demo.c:11
```

Chỉ với hai lệnh, ta thấy ngay tiến trình đang ở trạng thái `S (sleeping)` và bị chặn đúng tại dòng 11 (`getchar()` gọi `read()` trên `fd 0`).

## Lỗi thường gặp

1. **Chạy `strace` lên dịch vụ tải cao ở môi trường thật:** Vì `ptrace` chặn tiến trình ở mọi syscall, dùng `strace` trên tiến trình xử lý hàng chục nghìn yêu cầu/giây có thể làm sập độ trễ toàn hệ thống. Trên máy thật tải cao, ưu tiên `/proc` hoặc eBPF (`bpftrace`).
2. **Quên cờ `-g` khi biên dịch:** Thiếu thông tin gỡ lỗi DWARF, `gdb bt` vẫn hiện địa chỉ hàm nhưng không hiện tên tệp, số dòng và giá trị biến cục bộ.
3. **Nhầm `VmSize` với RAM vật lý thực dùng:** Trong `/proc/<PID>/status`, `VmSize` là tổng dung lượng không gian địa chỉ ảo đã đăng ký (kể cả trang chưa chạm tới); lượng RAM vật lý đang giữ thật sự là `VmRSS`.

<div class="textbook-block" markdown="1">

**Trong hệ thống ML.** Khi một tiến trình huấn luyện PyTorch phân tán bị treo ở bước đồng bộ NCCL, bước đầu tiên là đọc `/proc/<PID>/status` và lấy stack trace bằng `gdb -batch -ex "thread apply all bt" -p <PID>` để phân biệt treo ở khóa CPU (`futex`), treo ở I/O nạp dữ liệu (`read`), hay treo trong lời gọi chờ GPU.

</div>

## Tóm tắt

`/proc` cho cái nhìn tức thời, chi phí thấp về trạng thái và bộ nhớ tiến trình; `strace` theo dõi chính xác mọi tương tác với kernel qua syscall; còn `gdb` kiểm tra trực tiếp ngăn xếp và thanh ghi trong không gian người dùng. Kết hợp ba công cụ này giải quyết phần lớn sự cố treo và chậm của chương trình hệ thống.
