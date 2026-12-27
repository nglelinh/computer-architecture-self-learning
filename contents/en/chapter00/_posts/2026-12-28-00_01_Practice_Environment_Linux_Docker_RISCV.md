---
layout: post
title: "Practice Environment: Linux, Docker, and the RISC-V Toolchain"
chapter: "00"
order: 1
lang: en
categories:
- chapter00
lesson_type: required
excerpt: "Pin the compiler and measurement environment with an Ubuntu Docker container, install x86-64/RISC-V toolchains, and run cross-compiled C programs under QEMU."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- explain why compiler output, memory layout, and timing measurements differ across personal machines;
- build and run an Ubuntu container with a fixed systems toolchain (`gcc`, `gdb`, `binutils`, `strace`, `valgrind`, `qemu-riscv64`);
- cross-compile a C program for 64-bit RISC-V and execute it under QEMU user-mode emulation.

</div>

## Opening Problem

The same C program compiled on three machines — macOS on Apple Silicon (ARM64), Windows with MinGW, and an Ubuntu x86-64 server — produces different outcomes. The generated assembly belongs to different instruction sets, the C standard library (`libc`) uses different buffer sizes, and Linux inspection interfaces such as `/proc`, `strace`, and `perf` do not exist natively on macOS or Windows. Without a fixed environment, reproducing memory bugs or performance measurements becomes unreliable.

## Mechanism and Design Trade-Offs

The standard solution is to package the compiler, libraries, and diagnostic tools inside a **Docker container** running Ubuntu 24.04. A container shares the Linux kernel with the host (or with a lightweight Linux VM on macOS/Windows) while isolating the filesystem, `gcc` version, `glibc`, and environment variables.

To study both RISC-V and x86-64 without a physical RISC-V board, the environment combines two layers:

- **Cross-compilation:** `riscv64-linux-gnu-gcc` emits a standard RV64GC ELF binary on an x86-64 or ARM64 host.
- **User-mode emulation (`qemu-riscv64`):** dynamically translates RISC-V instructions to host instructions and forwards Linux system calls to the host kernel.

| Environment option | Hardware fidelity | Reproducibility | Main limitation |
|---|---|---|---|
| Native host install | High (runs on real CPU) | Low | OS differences; no `/proc` or `strace` on macOS/Windows |
| Linux container (x86-64 / ARM64) | High for memory and syscalls | High | Hardware `perf` counters may be restricted inside containers |
| QEMU user-mode emulation | Exact instruction semantics | High | Does not reflect real pipeline or cache latency; $$5\text{–}20\times$$ slower |

For an overview of the hardware blocks observed by these tools, see the [Hardware Explorer (/explore/?lang=en#computer)]({{ site.baseurl }}/explore/?lang=en#computer).

## Back-of-the-Envelope Numbers

| Operation | Typical time | Notes |
|---|---|---|
| Start a Docker container from a cached image | $$0.2\text{–}0.8\text{ s}$$ | No full kernel boot |
| Compile a small C file with `gcc -O2` | $$50\text{–}150\text{ ms}$$ | Dominated by header parsing and linking |
| Loop of $$10^7$$ integer additions on native CPU | $$3\text{–}10\text{ ms}$$ | Depends on clock rate and optimization |
| Same loop under `qemu-riscv64` | $$30\text{–}120\text{ ms}$$ | Dynamic binary translation (TCG) overhead |

## Experiment: Build the Container and Cross-Compile for RISC-V

Create a `Dockerfile` containing the core course tools:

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

Build the image and launch a shell mounting the current directory:

```bash
docker build -t ca-os-lab .
docker run --rm -it -v "$PWD:/work" ca-os-lab bash
```

Inside the container, create `hello.c`:

```c
#include <stdio.h>
#include <stdint.h>

int main(void) {
    printf("sizeof(void*) = %zu bytes\n", sizeof(void *));
    return 0;
}
```

Compile natively and cross-compile for 64-bit RISC-V:

```bash
gcc -O2 -Wall -Wextra hello.c -o hello_native
./hello_native

riscv64-linux-gnu-gcc -O2 -static hello.c -o hello_rv64
file hello_rv64
qemu-riscv64 ./hello_rv64
```

Sample output:

```text
sizeof(void*) = 8 bytes
hello_rv64: ELF 64-bit LSB executable, UCB RISC-V, RVC, double-float ABI, version 1 (GNU/Linux), statically linked, ...
sizeof(void*) = 8 bytes
```

## Common Pitfalls

1. **Omitting `-static` under `qemu-riscv64`:** A dynamically linked binary requires QEMU to locate the target sysroot via `-L /usr/riscv64-linux-gnu`. Without it, execution fails with `Could not open '/lib/ld-linux-riscv64-lp64d.so.1'`.
2. **Benchmarking microarchitecture inside QEMU:** QEMU translates instructions into host blocks, so timings do not reflect real cache misses or branch prediction. Use QEMU for semantic correctness and native hardware for performance measurement.
3. **Missing `SYS_PTRACE` in Docker:** Default seccomp profiles can block `ptrace`, preventing `gdb` or `strace` from attaching. Pass `--cap-add=SYS_PTRACE --security-opt seccomp=unconfined` when debugging inside a container.

<div class="textbook-block" markdown="1">

**In ML Systems.** Training and inference clusters pin exact versions of CUDA, cuDNN, NCCL, and PyTorch inside container images so that numerical behavior and binary interfaces stay identical across development machines and GPU nodes.

</div>

## Summary

A Linux container pins the compiler and inspection tools across machines. Pairing `riscv64-linux-gnu-gcc` with `qemu-riscv64` allows running and checking RISC-V machine code without dedicated hardware, while keeping functional testing (QEMU) separate from hardware performance measurement (native CPU).
