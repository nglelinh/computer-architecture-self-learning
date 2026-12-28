---
layout: post
title: "From C Source to a Running Process"
chapter: "00"
order: 2
lang: en
categories:
- chapter00
lesson_type: required
excerpt: "The four build stages (preprocessing, compilation, assembly, linking), ELF executable layout, static versus dynamic linking, and the program loader."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- distinguish the four build stages (`-E`, `-S`, `-c`, linking) and diagnose which stage produces a given build or runtime error;
- inspect an ELF binary with `readelf`, symbol tables with `nm`, and shared-library dependencies with `ldd`;
- explain the trade-offs between static and dynamic linking when loading a program into memory.

</div>

## Opening Problem

Two frequent failures in C development on Linux are `undefined reference to 'sqrt'` despite writing `#include <math.h>`, and `error while loading shared libraries: libfoo.so: cannot open shared object file` even though compilation succeeded. Neither is a C syntax error; they arise in the last two stages: **linking** and **dynamic loading**.

## The Four Build Stages and ELF Layout

Running `gcc main.c -o app` invokes four subprograms in sequence:

1. **Preprocessing (`cpp`, `-E`):** expands `#include`, `#define` macros, and `#ifdef` guards, producing `.i`.
2. **Compilation (`cc1`, `-S`):** parses C, checks types, optimizes, and emits assembly `.s`.
3. **Assembly (`as`, `-c`):** translates assembly into machine code in a relocatable object file `.o`. Addresses of external functions (such as `printf` or `sqrt`) remain unresolved placeholders recorded in relocation entries.
4. **Linking (`ld`):** combines object files and libraries (`.a` or `.so`), resolves symbols, and assigns final virtual addresses to produce an **ELF** (Executable and Linkable Format) binary.

An ELF executable organizes data into **sections** (for the linker) grouped into **segments** (for the OS loader):

- `.text`: read-only executable machine code (`R-X`).
- `.rodata`: read-only constants such as string literals (`R--`).
- `.data`: global and `static` variables initialized to non-zero values (`RW-`).
- `.bss`: global and `static` variables initialized to zero; occupies no space in the file on disk and is zero-filled by the kernel on load.

### Static vs. Dynamic Linking

| Criterion | Static linking (`.a`, `-static`) | Dynamic linking (`.so`, default) |
|---|---|---|
| Binary size | Large (copies library code into the executable) | Small (stores library names and PLT/GOT entries) |
| RAM sharing across processes | None (each process loads its own copy) | Yes (kernel shares read-only `.text` pages of `libc.so`) |
| Library security updates | Requires relinking the application | Replace the `.so` file if the ABI is unchanged |
| Deployment portability | Self-contained | Sensitive to missing `.so` files or version mismatches |

When a user runs `./app`, the shell calls `execve`. The kernel reads the ELF Program Headers, maps each `PT_LOAD` segment into virtual memory, and hands control to the dynamic linker `ld-linux.so` (for dynamically linked binaries) to load required `.so` files before jumping to `_start` and calling `main`.

## Back-of-the-Envelope Numbers

| Metric | Typical value (Ubuntu 24.04 x86-64) |
|---|---|
| Dynamically linked `hello` binary size | $$approx 16\text{ KB}$$ |
| Statically linked `hello` binary size (`-static`) | $$approx 800\text{ KB}\text{–}1.2\text{ MB}$$ |
| Cold startup time for a small process (`execve` + `ld-linux`) | $$0.5\text{–}2\text{ ms}$$ |

## Experiment: Inspect Each Build Stage and the ELF Binary

Create `calc.c` and `main.c`:

![C compilation pipeline to ELF executable (Think OS Ch. 1)]({{ site.baseurl }}/public/images/thinkos-compilation-pipeline.svg)

```c
// calc.c
#include <math.h>
double hyp(double a, double b) {
    return sqrt(a * a + b * b);
}
```

```c
// main.c
#include <stdio.h>
double hyp(double a, double b);

int main(void) {
    printf("hyp = %.2f\n", hyp(3.0, 4.0));
    return 0;
}
```

Run each stage and inspect unresolved symbols:

```bash
gcc -E main.c -o main.i          # preprocess
gcc -S -O2 calc.c -o calc.s      # compile to assembly
gcc -c -O2 calc.c -o calc.o      # assemble to .o
gcc -c -O2 main.c -o main.o
nm calc.o                        # U sqrt (unresolved)
gcc main.o calc.o -o app -lm     # omitting -lm triggers undefined reference to 'sqrt'
readelf -h -l app | head -n 45
ldd app
```

Sample output from `nm calc.o` and `ldd app`:

```text
0000000000000000 T hyp
                 U sqrt
```

```text
	linux-vdso.so.1 (0x00007fff...)
	libm.so.6 => /lib/x86_64-linux-gnu/libm.so.6
	libc.so.6 => /lib/x86_64-linux-gnu/libc.so.6
	/lib64/ld-linux-x86-64.so.2
```

Here `T` marks a symbol defined in `.text`, while `U` (undefined) marks an external reference that the linker must resolve from another object file or from `-lm`.

## Common Pitfalls

1. **Confusing headers (`.h`) with libraries (`.a`/`.so`):** `#include <math.h>` only declares function prototypes for type checking; the implementation of `sqrt` lives in `libm`, which still requires `-lm` at link time.
2. **Placing library flags before object files:** GNU `ld` scans inputs left to right. Running `gcc -lm calc.o main.o` can still fail with `undefined reference`; always place libraries after the object files that reference them: `gcc main.o calc.o -lm`.
3. **Accidentally moving large arrays from `.bss` to `.data`:** `int buf[1000000];` stays in `.bss` and takes zero disk space, whereas `int buf[1000000] = {1};` moves into `.data` and bloats the binary by $$4\text{ MB}$$.

<div class="textbook-block" markdown="1">

**In ML Systems.** Running `import torch` calls `dlopen` under the hood to load dozens of C++/CUDA shared libraries (`libtorch_cpu.so`, `libtorch_cuda.so`, `libcudart.so`). Errors such as `undefined symbol` or `cannot open shared object file` when building custom CUDA extensions are dynamic-linking failures at this exact layer.

</div>

## Summary

Building a C program proceeds through four separate stages: preprocessing, compiling to assembly, assembling to `.o`, and linking into an ELF binary. Inspecting symbols (`nm`), ELF segments (`readelf`), and shared-library dependencies (`ldd`) immediately pinpoints whether a failure occurs during compilation, linking, or loading.
