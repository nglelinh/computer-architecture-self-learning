---
layout: post
title: "Bits, Bytes, Endianness, and Reading Binary Files"
chapter: "01"
order: 1
lang: en
categories:
- chapter01
lesson_type: required
excerpt: "Byte-addressable memory, hexadecimal notation, little-endian versus big-endian byte order, and portable binary header parsing in C."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- convert fluently between binary, hexadecimal, and byte addresses in memory;
- distinguish **little-endian** and **big-endian** byte order and explain how endianness mismatches corrupt binary files or network packets;
- use `hexdump -C` and portable C code to parse binary headers independently of host architecture.

</div>

## Opening Problem

When reading a binary header — such as a model weight file (GGUF, safetensors), a PNG image, or a TCP/IP packet — a 32-bit field can turn from `0x00000001` into `0x01000000` ($$16\,777\,216$$) simply because sender and receiver disagree on byte order. Casting a raw `uint8_t *` directly to `uint32_t *` at a non-4-byte offset can also violate alignment rules and trigger undefined behavior.

## Byte-Addressable Memory and Endianness

Modern RAM is a linear array of **bytes** (8 bits each, written concisely as two hex digits `0x00`–`0xFF`). Each memory address refers to one byte (see the RAM view in the [Hardware Explorer: RAM (/explore/?lang=en#ram)]({{ site.baseurl }}/explore/?lang=en#ram)).

When storing a multi-byte integer such as `uint32_t x = 0x12345678` starting at address `0x1000`, hardware chooses how to order the four bytes `0x12` (most significant byte — MSB) through `0x78` (least significant byte — LSB):

| Memory address | Little-endian (x86-64, RISC-V, default ARM64) | Big-endian (TCP/IP network order, PNG/JPEG headers) |
|---|---|---|
| `0x1000` | `0x78` (LSB) | `0x12` (MSB) |
| `0x1001` | `0x56` | `0x34` |
| `0x1002` | `0x34` | `0x56` |
| `0x1003` | `0x12` (MSB) | `0x78` (LSB) |

**Design trade-offs.** Little-endian simplifies hardware addition and narrowing casts (the lowest byte of a 32-bit value sits at the same base address `0x1000`). Big-endian matches human left-to-right hex dumps and exposes the most significant byte first on a network wire. Internet protocols (RFC 1700) standardize on big-endian **network byte order**, so little-endian hosts convert via `htons`/`ntohl`.

### Interactive Illustration

{% include interactive-frame.html path="interactives/chapter01/bit-float-explorer.html?lang=en" title="Bit, Endianness, Two's Complement & FP32 / FP16 / BF16 Explorer" description="Toggle individual bits to observe little-endian/big-endian byte order, integer overflow, and floating-point layout." height="660px" %}

## Back-of-the-Envelope Numbers

| Metric | Value |
|---|---|
| Machine word size on x86-64 and RV64 | $$64\text{ bits} = 8\text{ bytes}$$ |
| Practical 48-bit virtual address space on 64-bit CPUs | $$2^{48}\text{ bytes} = 256\text{ TiB}$$ |
| Cost of a byte-swap instruction (`bswap` on x86-64) | $$1\text{ clock cycle}$$ |

## Experiment: Detect Endianness and Parse a Binary Header

Create `bin_header.c`, which writes a 4-byte magic `"CAOS"`, a big-endian `uint32_t`, and a little-endian `uint16_t`, then parses them portably:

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

Compile, run, and verify the raw bytes with `hexdump -C`:

```bash
gcc -O2 -Wall -Wextra bin_header.c -o bin_header
./bin_header
hexdump -C sample.bin
```

Sample output:

```text
Host endianness: little-endian
magic = CAOS, be32 = 0x00010203 (66051), le16 = 0x1234 (4660)
00000000  43 41 4f 53 00 01 02 03  34 12                    |CAOS....4.|
```

## Common Pitfalls

1. **Reading a C `struct` directly with `fread(&hdr, sizeof(hdr), 1, fp)`:** Compilers insert alignment padding between fields, and host byte order varies. Always decode fields explicitly from a `uint8_t` buffer.
2. **Shifting signed `char` bytes:** On x86-64, `char` is signed; a byte `0x80` sign-extends to `0xFFFFFF80` when promoted to `int`, corrupting bitwise OR assembly. Always use `uint8_t`.
3. **Unaligned pointer casting (`*(uint32_t *)(buf + 1)`):** Violates strict aliasing and alignment requirements, invoking Undefined Behavior in C.

<div class="textbook-block" markdown="1">

**In ML Systems.** The `safetensors` weight format begins with a 64-bit **little-endian** integer storing the JSON header length, followed by contiguous aligned tensor bytes so loaders can map weights straight from disk via `mmap` without copying.

</div>

## Summary

Memory is byte-addressed, so every multi-byte format must specify little-endian or big-endian byte order. Decoding binary files from `uint8_t` buffers with unsigned shifts keeps C code portable and free of alignment bugs.
