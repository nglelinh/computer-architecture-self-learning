---
layout: post
title: "Số nguyên bù hai, tràn số và lỗi ép kiểu"
chapter: "01"
order: 2
lang: vi
categories:
- chapter01
lesson_type: required
excerpt: "Biểu diễn số nguyên bù hai, số học modulo 2^w, hành vi không xác định khi tràn số có dấu, quy tắc chuyển đổi signed/unsigned trong C và kiểm tra bằng UBSan."
---

<div class="textbook-objectives" markdown="1">

**Mục tiêu.** Sau bài này, người học có thể:

- biểu diễn và thực hiện phép cộng, trừ, đảo dấu, dịch bit trên số nguyên $$w$$-bit bù hai;
- phân biệt tràn số không dấu (quay vòng modulo $$2^w$$) và tràn số có dấu (Undefined Behavior trong C);
- phát hiện lỗi ngầm khi trộn kiểu `int` và `size_t` trong tính toán chỉ số mảng/tensor và kiểm chứng bằng `-fsanitize=undefined`.

</div>

## Vấn đề mở đầu

Một hàm cấp phát bộ đệm cho tensor viết `int n = batch * seq_len * hidden; malloc(n * sizeof(float));`. Với `batch = 64`, `seq_len = 4096`, `hidden = 8192`, tích thật bằng $$2\,147\,483\,648 = 2^{31}$$, vượt quá `INT_MAX` ($$2^{31} - 1$$). Giá trị `n` bị tràn thành $$-2^{31}$$, rồi khi nhân với `sizeof(float)` (kiểu `size_t` không dấu) lại biến thành một con số khổng lồ dẫn đến cấp phát thất bại hay tràn bộ đệm. Tương tự, biểu thức `-1 < sizeof(int)` trong C cho kết quả **sai (0)** vì `-1` bị chuyển sang `size_t` thành `0xFFFFFFFFFFFFFFFF`.

## Biểu diễn bù hai và số học modulo $$2^w$$

Với $$w$$ bit $$b_{w-1} b_{w-2} \dots b_0$$:

<div class="textbook-definition" markdown="1">

**Định nghĩa (Số nguyên không dấu và bù hai).**
Giá trị không dấu (unsigned) và giá trị có dấu bù hai (two's complement) của cùng chuỗi $$w$$ bit lần lượt là:

$$U(b) = \sum_{i=0}^{w-1} b_i 2^i \in [0,\, 2^w - 1], \qquad T(b) = -b_{w-1} 2^{w-1} + \sum_{i=0}^{w-2} b_i 2^i \in [-2^{w-1},\, 2^{w-1} - 1].$$

</div>

**Đánh đổi thiết kế.** So với hai cách cũ là dấu–độ lớn (sign-magnitude) và bù một (one's complement), biểu diễn bù hai có hai ưu điểm quyết định về phần cứng: chỉ có duy nhất một biểu diễn cho số $$0$$, và **một mạch cộng nhị phân duy nhất** dùng chung cho cả số có dấu lẫn không dấu (xem mạch cộng và mạch trừ bù hai tại [ALU (/explore/#alu)]({{ site.baseurl }}/explore/#alu), [Bộ cộng toàn phần (/explore/#adder)]({{ site.baseurl }}/explore/#adder) và [Bộ trừ bù hai (/explore/#subtractor)]({{ site.baseurl }}/explore/#subtractor)). Hạn chế nhỏ duy nhất là dải giá trị bất đối xứng: $$-T_{\min} = -(-2^{w-1}) = 2^{w-1}$$ không biểu diễn được trong $$w$$ bit, nên trong số học bù hai ta có `-INT_MIN == INT_MIN`.

### Phép đảo dấu, mở rộng bit và dịch bit

- **Đảo dấu:** $$-x = \sim x + 1 \pmod{2^w}$$. Ví dụ trên 8-bit: $$x = 5 = \texttt{00000101}_2$$, đảo bit được `11111010`, cộng 1 được `11111011` $$= -128 + 123 = -5$$.
- **Mở rộng độ rộng (sign extension):** kéo dài số có dấu từ $$w$$ bit lên $$w'$$ bit bằng cách nhân bản bit dấu $$b_{w-1}$$ về bên trái.
- **Dịch bit:** dịch trái `<<` tương đương nhân với $$2^k \pmod{2^w}$$; dịch phải `>>` trên số không dấu là **dịch logic** (điền 0 bên trái), còn trên số có dấu thường là **dịch số học** (điền bit dấu bên trái) — xem mô phỏng tại [Bộ dịch bit (/explore/#shifter)]({{ site.baseurl }}/explore/#shifter) và [Khối logic (/explore/#logic-unit)]({{ site.baseurl }}/explore/#logic-unit).

### Quy tắc chuyển đổi signed/unsigned và Undefined Behavior

Trong chuẩn C:

- **Tràn số không dấu** được định nghĩa rõ ràng: kết quả lấy modulo $$2^w$$.
- **Tràn số có dấu** là **Undefined Behavior (UB)**. Trình biên dịch ở mức `-O2` được phép giả định `x + 1 > x` luôn đúng với `int x`, nên có thể xóa bỏ hẳn câu lệnh kiểm tra tràn kiểu `if (x + 1 < x)`.
- **Chuyển đổi ngầm định:** khi một toán tử có một toán hạng `int` (có dấu) và một toán hạng `unsigned int` hoặc `size_t` (không dấu cùng cỡ hoặc lớn hơn), C tự động chuyển toán hạng có dấu sang **không dấu**. Vì vậy `-1 < 0u` trở thành `4294967295u < 0u`, trả về `0`.

## Số liệu ước lượng nhanh

| Kiểu nguyên C | Số bit | Giá trị nhỏ nhất | Giá trị lớn nhất |
|---|---|---|---|
| `int8_t` / `uint8_t` | $$8$$ | $$-128$$ / $$0$$ | $$127$$ / $$255$$ |
| `int32_t` / `uint32_t` | $$32$$ | $$-2\,147\,483\,648$$ / $$0$$ | $$2\,147\,483\,647$$ / $$4\,294\,967\,295$$ |
| `int64_t` / `uint64_t` | $$64$$ | $$-9{,}22 \times 10^{18}$$ / $$0$$ | $$9{,}22 \times 10^{18}$$ / $$1{,}84 \times 10^{19}$$ |

## Thí nghiệm: phát hiện tràn số bằng UBSan và bài toán bit

Tạo tệp `overflow_lab.c`:

```c
#include <stdio.h>
#include <stdint.h>
#include <limits.h>

/* Chỉ dùng toán tử bit: kiểm tra x có phải lũy thừa của 2 dương không */
static int is_pow2(uint32_t x) {
    return x != 0 && (x & (x - 1)) == 0;
}

/* Kiểm tra tràn khi cộng hai int32_t một cách an toàn (không kích hoạt UB) */
static int add_overflow_i32(int32_t a, int32_t b, int32_t *out) {
    return __builtin_add_overflow(a, b, out);
}

int main(void) {
    int neg = -1;
    size_t sz = sizeof(int);
    printf("(-1 < sizeof(int)) = %d\n", neg < sz);

    int32_t sum = 0;
    int ov = add_overflow_i32(INT32_MAX, 1, &sum);
    printf("INT32_MAX + 1 overflow=%d, wrapped=%d\n", ov, sum);

    printf("is_pow2(64)=%d, is_pow2(48)=%d\n", is_pow2(64), is_pow2(48));

    /* Cố tình gây UB để quan sát UBSan */
    volatile int32_t a = INT32_MAX;
    int32_t bad = a + 1;
    printf("bad = %d\n", bad);
    return 0;
}
```

Biên dịch với UndefinedBehaviorSanitizer (`-fsanitize=undefined`):

```bash
gcc -O1 -g -Wall -Wextra -fsanitize=undefined overflow_lab.c -o overflow_lab
./overflow_lab
```

Kết quả mẫu:

```text
(-1 < sizeof(int)) = 0
INT32_MAX + 1 overflow=1, wrapped=-2147483648
is_pow2(64)=1, is_pow2(48)=0
overflow_lab.c:26:19: runtime error: signed integer overflow: 2147483647 + 1 cannot be represented in type 'int'
bad = -2147483648
```

## Lỗi thường gặp

1. **Vòng lặp đếm ngược với biến không dấu:** `for (size_t i = n - 1; i >= 0; i--)` chạy vô hạn vì khi `i = 0`, phép `i--` quay vòng về `SIZE_MAX`, luôn thỏa `i >= 0`.
2. **Dùng `int` làm chỉ số cho mảng lớn hơn 2 tỷ phần tử:** Trên hệ 64-bit (LP64), `int` vẫn chỉ 32-bit. Với chỉ số hoặc độ lệch bộ nhớ lớn, dùng `size_t` hoặc `int64_t`/`ptrdiff_t`.
3. **Kiểm tra tràn bằng chính phép toán gây UB:** Viết `if (a + b < a)` cho hai biến `int` có thể bị `gcc -O2` loại bỏ hoàn toàn. Dùng `__builtin_add_overflow` hoặc so sánh trước khi cộng (`a > INT_MAX - b`).

<div class="textbook-block" markdown="1">

**Trong hệ thống ML.** Khi một tensor vượt quá $$2^{31} - 1$$ phần tử (khoảng $$8\text{ GB}$$ ở FP32 hoặc $$4\text{ GB}$$ ở BF16), chỉ số 32-bit `int32_t` trong kernel CUDA/C++ sẽ bị tràn âm. Nhiều kernel PyTorch phải tách nhánh riêng giữa `canUse32BitIndexMath()` (nhanh hơn do ít thanh ghi) và đường dẫn 64-bit `int64_t`.

</div>

## Tóm tắt

Biểu diễn bù hai cho phép phần cứng dùng chung một mạch cộng cho số có dấu và không dấu. Khi lập trình C, cần tránh trộn `int` với `size_t`, dùng kiểu 64-bit cho chỉ số lớn và bật `-fsanitize=undefined` để bắt sớm mọi lỗi tràn số có dấu.
