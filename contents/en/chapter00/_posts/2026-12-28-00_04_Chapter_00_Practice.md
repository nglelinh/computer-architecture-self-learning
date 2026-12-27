---
layout: post
title: "Chapter Practice: Tools and Observing a System"
chapter: "00"
order: 4
lang: en
categories:
- chapter00
lesson_type: required
excerpt: "Hands-on Chapter 00 exercises covering build-stage diagnostics, ELF inspection, and diagnosing hung processes with /proc, strace, and gdb."
---

### Tier 1: Recall and Basic Identification

**Exercise 1.1.** Given four error messages encountered when building and running a C program:

1. `fatal error: foo.h: No such file or directory`
2. `error: expected ';' before 'return'`
3. `undefined reference to 'pthread_create'`
4. `error while loading shared libraries: libcustom.so: cannot open shared object file`

Identify which stage produced each error: preprocessing, compilation, linking, or dynamic loading.

<details markdown="1">
<summary>Solution</summary>

1. **Preprocessing (`cpp`):** header file in `#include` not found.
2. **Compilation (`cc1`):** C syntax error.
3. **Linking (`ld`):** compiler saw the prototype, but the linker found no definition across the provided object files and libraries (needs `-pthread`).
4. **Dynamic loading (`ld-linux.so`):** binary linked, but the runtime loader could not locate `libcustom.so`.

</details>

**Exercise 1.2.** A program declares two global arrays:

```c
int a[1000000];
int b[1000000] = {1};
```

Which ELF section holds each array, and which one increases the executable size on disk by roughly $$4\text{ MB}$$?

<details markdown="1">
<summary>Solution</summary>

- `a` is zero-initialized and placed in `.bss`, taking zero bytes on disk.
- `b` has a non-zero initializer and is placed in `.data`, adding $$10^6 \times 4\text{ bytes} approx 4\text{ MB}$$ to the binary on disk.

</details>

### Tier 2: Calculation and Tool Application

**Exercise 2.1.** Cross-compile a `Hello` C program for 64-bit RISC-V (`riscv64-linux-gnu-gcc`) twice: dynamically linked (default) and statically linked (`-static`). Compare file sizes with `ls -lh`, inspect both with `file`, and run both under `qemu-riscv64`.

<details markdown="1">
<summary>Solution</summary>

- The static binary runs directly with `qemu-riscv64 ./hello_static` and is roughly $$700\text{ KB}\text{–}1\text{ MB}$$.
- The dynamic binary is roughly $$10\text{–}20\text{ KB}$$ and requires the sysroot flag: `qemu-riscv64 -L /usr/riscv64-linux-gnu ./hello_dyn`.

</details>

**Exercise 2.2.** A program issuing $$50,000$$ one-byte `write` system calls runs in $$20\text{ ms}$$ normally. If `strace` adds roughly $$15,mu\text{s}$$ per syscall, estimate the total runtime under `strace`.

<details markdown="1">
<summary>Solution</summary>

Added `strace` overhead:

$$50,000 \times 15,mu\text{s} = 750,000,mu\text{s} = 750\text{ ms}.$$

Total runtime becomes roughly $$20 + 750 = 770\text{ ms}$$ (nearly $$39\times$$ slower).

</details>

### Tier 3: Symbol Tables and Address Space Analysis

**Exercise 3.1.** Compile a file `lib.c` defining `static int helper(int x)` and `int api(int x)` into `lib.o`, then run `nm lib.o`. Explain the difference between lowercase `t` and uppercase `T`.

<details markdown="1">
<summary>Solution</summary>

- `T api`: global symbol in `.text`, visible to other object files during linking.
- `t helper`: local symbol in `.text` due to `static`, hidden from other translation units to prevent name collisions.

</details>

### Tier 4: Real-World Debugging

**Exercise 4.1.** The following program writes $$100,000$$ characters very slowly:

```c
#include <fcntl.h>
#include <unistd.h>

int main(void) {
    int fd = open("out.txt", O_WRONLY | O_CREAT | O_TRUNC, 0644);
    char c = 'x';
    for (int i = 0; i < 100000; i++) write(fd, &c, 1);
    close(fd);
    return 0;
}
```

Count `write` calls with `strace -c`, then rewrite using `fwrite` (or a 4 KB buffer) and re-measure.

<details markdown="1">
<summary>Solution</summary>

- `write(fd, &c, 1)` issues exactly $$100,000$$ `write` syscalls.
- Buffering in 4 KB chunks (or using `stdio` `FILE *`) reduces this to $$lceil 100,000 / 4096 \rceil = 25$$ `write` syscalls, cutting user–kernel transitions by over $$1000\times$$.

</details>

### Tier 5: Synthesis

**Exercise 5.1.** A C process hangs inside a container and cannot be restarted because the bug is hard to reproduce. Design a four-step diagnostic sequence using `/proc`, `strace`, and `gdb` ordered from lowest to highest impact, stating which hypothesis each step rules out (CPU spin, lock/I/O wait, memory exhaustion, or file-descriptor exhaustion).

<details markdown="1">
<summary>Solution</summary>

1. **Read `/proc/<PID>/status` and `/proc/<PID>/stat`:** distinguish CPU-bound spinning (`R`), interruptible wait (`S`), and uninterruptible I/O wait (`D`), and check `VmRSS` for memory pressure.
2. **Check `/proc/<PID>/fd` against `/proc/<PID>/limits`:** compare open descriptor count with `Max open files` to rule out fd leaks.
3. **Run `strace -f -p <PID>` briefly (if load allows):** determine whether the process is blocked inside a single syscall (`futex`, `read`, `poll`) or looping over failing syscalls.
4. **Run `gdb -batch -ex "thread apply all bt" -p <PID>`:** capture stack traces for all threads to pinpoint the exact function and line where execution is stuck.

</details>
