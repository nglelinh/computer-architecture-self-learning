---
layout: post
title: "Môi trường thực hành: Linux, Docker và toolchain RISC-V"
chapter: "00"
order: 1
lang: vi
categories:
- chapter00
lesson_type: required
excerpt: "Cố định môi trường biên dịch và đo hiệu năng bằng Docker image Ubuntu, cài đặt toolchain GCC x86-64/RISC-V và chạy thử chương trình C trên QEMU."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- giải thích lý do kết quả biên dịch, bố cục bộ nhớ và thời gian chạy khác nhau giữa các máy cá nhân;
- dựng và sử dụng container Ubuntu cố định bộ công cụ hệ thống (`gcc`, `gdb`, `binutils`, `strace`, `valgrind`, `qemu-riscv64`);
- biên dịch chéo chương trình C sang kiến trúc RISC-V 64-bit và chạy trên trình giả lập người dùng QEMU.

</div>

## Vấn đề mở đầu

Cùng một chương trình C chạy trên ba máy khác nhau — macOS dùng chip Apple Silicon (ARM64), Windows dùng MinGW và máy chủ Ubuntu x86-64 — thường cho kết quả khác hẳn nhau. Mã assembly sinh ra thuộc hai tập lệnh khác nhau, thư viện chuẩn C (`libc`) có kích thước bộ đệm khác nhau, còn các công cụ quan sát kernel như `/proc`, `strace` hay `perf` chỉ tồn tại trên Linux. Khi đo hiệu năng hoặc tìm lỗi bộ nhớ, sự sai khác về môi trường khiến người học khó tái lập cùng một hiện tượng.

## Cơ chế cố định môi trường và đánh đổi

Giải pháp chuẩn là đóng gói toàn bộ trình biên dịch, thư viện và công cụ phân tích vào một **Docker container** chạy hệ điều hành Linux (Ubuntu 24.04). Container dùng chung nhân Linux với máy chủ (hoặc với máy ảo Linux nhẹ trên macOS/Windows), nhưng cô lập hoàn toàn hệ thống tệp, phiên bản `gcc`, `glibc` và các biến môi trường.

Để học cả kiến trúc RISC-V lẫn x86-64 mà không cần bo mạch vật lý RISC-V, môi trường kết hợp hai lớp:

- **Biên dịch chéo (cross-compilation):** dùng `riscv64-linux-gnu-gcc` để sinh tệp thực thi ELF chuẩn RV64GC ngay trên máy x86-64 hoặc ARM64.
- **Giả lập chế độ người dùng (`qemu-riscv64`):** dịch động các lệnh RISC-V sang lệnh của CPU máy chủ và chuyển tiếp lời gọi hệ thống Linux sang kernel máy chủ.

| Phương án môi trường | Độ trung thực phần cứng | Tính tái lập | Giới hạn chính |
|---|---|---|---|
| Cài trực tiếp trên máy cá nhân | Cao (chạy trên CPU thật) | Thấp | Khác hệ điều hành, thiếu `/proc` và `strace` trên macOS/Windows |
| Container Linux (x86-64 / ARM64) | Cao với bộ nhớ và syscall | Cao | Một số bộ đếm phần cứng `perf` bị giới hạn trong container |
| Giả lập QEMU user-mode | Chính xác về ngữ nghĩa lệnh | Cao | Không phản ánh độ trễ pipeline và cache thật; tốc độ chậm hơn $$5\text{–}20\times$$ |

Để hình dung toàn cảnh các khối phần cứng mà các công cụ này quan sát, xem [Trình khám phá phần cứng (/explore/#computer)]({{ site.baseurl }}/explore/#computer).

## Số liệu ước lượng nhanh

| Thao tác | Thời gian điển hình | Ghi chú |
|---|---|---|
| Khởi động container Docker đã có image | $$0{,}2\text{–}0{,}8\text{ s}$$ | Không phải khởi động lại kernel |
| Biên dịch một tệp C nhỏ với `gcc -O2` | $$50\text{–}150\text{ ms}$$ | Chủ yếu tốn thời gian đọc header và liên kết |
| Chạy vòng lặp $$10^7$$ phép cộng trên CPU thật | $$3\text{–}10\text{ ms}$$ | Phụ thuộc xung nhịp và tối ưu hóa |
| Chạy cùng vòng lặp qua `qemu-riscv64` | $$30\text{–}120\text{ ms}$$ | Có chi phí dịch nhị phân động (TCG) |

## Thí nghiệm: dựng container và biên dịch chéo RISC-V

Tạo tệp `Dockerfile` với bộ công cụ tối thiểu dùng xuyên suốt khóa học:

```dockerfile
FROM ubuntu:24.04
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential gdb strace valgrind file binutils make \
    gcc-riscv64-linux-gnu binutils-riscv64-linux-gnu \
    qemu-user qemu-system-misc python3 \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /work
```

Dựng image và mở phiên làm việc gắn thư mục hiện tại:

```bash
docker build -t ca-os-lab .
docker run --rm -it -v "$PWD:/work" ca-os-lab bash
```

Bên trong container, tạo tệp `hello.c`:

```c
#include <stdio.h>
#include <stdint.h>

int main(void) {
    printf("sizeof(void*) = %zu bytes\n", sizeof(void *));
    return 0;
}
```

Biên dịch cho máy gốc và biên dịch chéo cho RISC-V 64-bit:

```bash
gcc -O2 -Wall -Wextra hello.c -o hello_native
./hello_native

riscv64-linux-gnu-gcc -O2 -static hello.c -o hello_rv64
file hello_rv64
qemu-riscv64 ./hello_rv64
```

Kết quả mẫu:

```text
sizeof(void*) = 8 bytes
hello_rv64: ELF 64-bit LSB executable, UCB RISC-V, RVC, double-float ABI, version 1 (GNU/Linux), statically linked, ...
sizeof(void*) = 8 bytes
```

## Lỗi thường gặp

1. **Thiếu cờ `-static` khi chạy `qemu-riscv64`:** Nếu liên kết động, QEMU cần biết đường dẫn sysroot chứa `ld-linux-riscv64-lp64d.so.1` qua cờ `-L /usr/riscv64-linux-gnu`. Quên cờ này sẽ gây lỗi `Could not open '/lib/ld-linux-riscv64-lp64d.so.1'`.
2. **Dùng thời gian đo trong QEMU để so sánh hiệu năng vi kiến trúc:** QEMU dịch lệnh thành khối mã máy chủ, nên thời gian đo không phản ánh cache miss hay dự đoán nhánh của phần cứng thật. Chỉ dùng QEMU để kiểm tra tính đúng đắn của assembly và hệ điều hành, còn đo hiệu năng trên CPU thật.
3. **Không gắn cờ `--cap-add=SYS_PTRACE` khi chạy `gdb` hoặc `strace` trong Docker:** Cấu hình seccomp mặc định của Docker có thể chặn lời gọi hệ thống `ptrace`. Khi cần gỡ lỗi trong container, thêm `--cap-add=SYS_PTRACE --security-opt seccomp=unconfined`.

<div class="textbook-block" markdown="1">

**Trong hệ thống ML.** Các cụm huấn luyện và suy luận LLM đều đóng gói phiên bản CUDA, cuDNN, NCCL và PyTorch trong container để tránh lệch sai số số học hoặc xung đột ABI giữa môi trường phát triển và máy chủ GPU.

</div>

## Tóm tắt

Container Linux cố định bộ công cụ biên dịch và quan sát hệ thống trên mọi máy cá nhân. Kết hợp biên dịch chéo `riscv64-linux-gnu-gcc` với `qemu-riscv64` cho phép kiểm chứng mã máy RISC-V trực tiếp mà không cần phần cứng chuyên biệt, với lưu ý tách biệt việc kiểm chứng ngữ nghĩa (trên QEMU) và đo hiệu năng phần cứng (trên CPU thật).
