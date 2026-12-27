---
layout: post
title: "Bit, byte, endianness và đọc tệp nhị phân"
chapter: "01"
order: 1
lang: vi
categories:
- chapter01
lesson_type: required
excerpt: "Cách bộ nhớ đánh địa chỉ theo byte, ký hiệu thập lục phân, thứ tự byte little-endian so với big-endian và đọc header tệp nhị phân an toàn trong C."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- chuyển đổi nhanh giữa nhị phân, thập lục phân và địa chỉ byte trong bộ nhớ;
- phân biệt thứ tự byte **little-endian** và **big-endian**, giải thích lý do lệch endianness làm sai dữ liệu khi đọc tệp nhị phân hoặc gói tin mạng;
- dùng `hexdump -C` và mã C chuẩn để đọc header nhị phân không phụ thuộc kiến trúc máy.

</div>

## Vấn đề mở đầu

Khi đọc header của một tệp nhị phân — chẳng hạn tệp trọng số mô hình (GGUF, safetensors), tệp ảnh PNG hoặc gói tin TCP/IP — giá trị 32-bit đọc ra có thể biến từ `0x00000001` thành `0x01000000` (tức $$16\,777\,216$$) chỉ vì máy gửi và máy nhận sắp xếp thứ tự các byte ngược nhau. Ngoài ra, ép kiểu trực tiếp con trỏ `uint8_t *` sang `uint32_t *` tại một vị trí không chia hết cho 4 có thể vi phạm quy tắc căn lề bộ nhớ và gây lỗi trên nhiều kiến trúc.

## Bộ nhớ đánh địa chỉ theo byte và Endianness

RAM hiện đại được tổ chức thành một mảng tuyến tính các **byte** (mỗi byte gồm 8 bit, biểu diễn gọn bằng 2 chữ số thập lục phân từ `0x00` đến `0xFF`). Mỗi địa chỉ bộ nhớ trỏ tới đúng 1 byte (xem sơ đồ khối RAM tại [Trình khám phá phần cứng: RAM (/explore/#ram)]({{ site.baseurl }}/explore/#ram)).

Khi lưu một số nguyên nhiều byte, ví dụ `uint32_t x = 0x12345678` tại địa chỉ bắt đầu `0x1000`, phần cứng phải chọn thứ tự đặt bốn byte `0x12` (byte có trọng số lớn nhất — MSB), `0x34`, `0x56` và `0x78` (byte có trọng số nhỏ nhất — LSB):

| Địa chỉ bộ nhớ | Little-endian (x86-64, RISC-V, ARM64 mặc định) | Big-endian (mạng TCP/IP, header PNG/JPEG) |
|---|---|---|
| `0x1000` | `0x78` (LSB) | `0x12` (MSB) |
| `0x1001` | `0x56` | `0x34` |
| `0x1002` | `0x34` | `0x56` |
| `0x1003` | `0x12` (MSB) | `0x78` (LSB) |

**Đánh đổi thiết kế.** Little-endian thuận tiện cho phần cứng cộng trừ và ép kiểu thu hẹp (ví dụ đọc 1 byte thấp nhất của số 32-bit ở cùng địa chỉ gốc `0x1000`). Big-endian thuận tiện cho người đọc dump bộ nhớ từ trái sang phải và cho so sánh dấu/độ lớn ngay từ byte đầu tiên trên đường truyền mạng. Vì lý do lịch sử, chuẩn mạng Internet (RFC 1700) quy định **network byte order** là big-endian, buộc các máy x86-64 và ARM64 phải đổi thứ tự byte bằng `htons`/`ntohl` khi gửi nhận gói tin.

### Minh hoạ tương tác

{% include interactive-frame.html path="interactives/chapter01/bit-float-explorer.html" title="Trình khám phá Bit, Endianness, Bù hai và FP32 / FP16 / BF16" description="Bật tắt từng bit để quan sát thứ tự byte little-endian/big-endian, tràn số nguyên và định dạng số thực." height="660px" %}

## Số liệu ước lượng nhanh

| Đại lượng | Giá trị |
|---|---|
| Kích thước từ máy (word size) trên x86-64 và RV64 | $$64\text{ bit} = 8\text{ byte}$$ |
| Không gian địa chỉ ảo thực tế trên CPU 64-bit (48-bit) | $$2^{48}\text{ byte} = 256\text{ TiB}$$ |
| Chi phí một lệnh đổi thứ tự byte (`bswap` trên x86-64) | $$1\text{ chu kỳ xung nhịp}$$ |

## Thí nghiệm: kiểm tra endianness và đọc header nhị phân

Tạo chương trình `bin_header.c` ghi một header gồm 4 byte magic `"CAOS"`, một số `uint32_t` lưu theo big-endian và một số `uint16_t` lưu theo little-endian, rồi đọc lại một cách độc lập với kiến trúc máy:

```c
#include <stdio.h>
#include <stdint.h>
#include <string.h>

static uint32_t read_be32(const uint8_t *p) {
    return ((uint32_t)p[0] << 24) | ((uint32_t)p[1] << 16) |
           ((uint32_t)p[2] << 8)  |  (uint32_t)p[3];
}

static uint16_t read_le16(const uint8_t *p) {
    return (uint16_t)p[0] | ((uint16_t)p[1] << 8);
}

int main(void) {
    uint32_t probe = 0x01020304;
    uint8_t first_byte;
    memcpy(&first_byte, &probe, 1);
    printf("Host endianness: %s\n", first_byte == 0x04 ? "little-endian" : "big-endian");

    uint8_t raw[10] = { 'C', 'A', 'O', 'S', 0x00, 0x01, 0x02, 0x03, 0x34, 0x12 };
    FILE *fp = fopen("sample.bin", "wb");
    fwrite(raw, 1, sizeof(raw), fp);
    fclose(fp);

    uint8_t buf[10];
    fp = fopen("sample.bin", "rb");
    fread(buf, 1, sizeof(buf), fp);
    fclose(fp);

    printf("magic = %.4s, be32 = 0x%08x (%u), le16 = 0x%04x (%u)\n",
           buf, read_be32(buf + 4), read_be32(buf + 4),
           read_le16(buf + 8), read_le16(buf + 8));
    return 0;
}
```

Biên dịch, chạy và đối chiếu từng byte bằng `hexdump -C`:

```bash
gcc -O2 -Wall -Wextra bin_header.c -o bin_header
./bin_header
hexdump -C sample.bin
```

Kết quả mẫu:

```text
Host endianness: little-endian
magic = CAOS, be32 = 0x00010203 (66051), le16 = 0x1234 (4660)
00000000  43 41 4f 53 00 01 02 03  34 12                    |CAOS....4.|
```

## Lỗi thường gặp

1. **Đọc trực tiếp `struct` từ tệp bằng `fread(&hdr, sizeof(hdr), 1, fp)`:** Trình biên dịch có thể chèn byte đệm (padding) giữa các trường và thứ tự byte phụ thuộc máy chạy. Luôn giải mã từng trường từ mảng `uint8_t` bằng phép dịch bit hoặc `memcpy`.
2. **Dịch bit trên kiểu có dấu (`char` thay vì `uint8_t`):** Nếu `p[i]` có kiểu `char` (có dấu trên x86-64) và mang giá trị `0x80`, khi nâng kiểu lên `int` nó trở thành `0xFFFFFF80` (mở rộng dấu), làm hỏng toàn bộ kết quả phép OR. Luôn dùng `uint8_t`.
3. **Ép kiểu con trỏ `*(uint32_t *)(buf + 1)`:** Vi phạm quy tắc strict aliasing và truy cập lệch căn lề (unaligned access), thuộc hành vi không xác định (Undefined Behavior) trong chuẩn C.

<div class="textbook-block" markdown="1">

**Trong hệ thống ML.** Định dạng `safetensors` mở đầu tệp bằng một số nguyên 64-bit **little-endian** cho biết độ dài phần header JSON, theo sau là dữ liệu trọng số thô căn lề liên tiếp để có thể ánh xạ trực tiếp từ đĩa vào RAM qua `mmap` mà không cần sao chép.

</div>

## Tóm tắt

Bộ nhớ đánh địa chỉ theo từng byte; mọi kiểu dữ liệu nhiều byte phải quy ước rõ thứ tự byte (little-endian hay big-endian). Khi phân tích tệp nhị phân hoặc giao thức mạng trong C, đọc qua mảng `uint8_t` và ghép bằng phép dịch bit trên kiểu không dấu giúp mã đúng trên mọi kiến trúc và tránh lỗi căn lề.
