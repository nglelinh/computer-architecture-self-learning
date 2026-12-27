---
layout: post
title: "Observing Processes with /proc, strace, and gdb"
chapter: "00"
order: 3
lang: en
categories:
- chapter00
lesson_type: required
excerpt: "Diagnose hung or slow processes using the /proc virtual filesystem, system-call tracing with strace, and stack/register inspection with gdb."
---

<div class="textbook-objectives" markdown="1">

**Objectives.** After this lesson, you will be able to:

- inspect a running process's state, virtual memory map, and open file descriptors via `/proc/<PID>/`;
- use `strace` to observe which system calls a process invokes and where it spends kernel time;
- attach `gdb` to a process or run under `gdb` to capture a backtrace (`bt`) and inspect registers.

</div>

## Opening Problem

A server or data-processing job stalls mid-run: no error message, no exit, and CPU usage drops to near zero (or pins one core at 100%). Guessing with `printf` requires recompiling and restarting, which can hide timing-dependent bugs. You need tools that inspect the state the Linux kernel already tracks for the live process.

## Linux Observation Mechanisms and Trade-Offs

Linux provides three complementary inspection layers:

1. **`/proc/<PID>/` (procfs virtual filesystem):** files are not stored on disk; the kernel generates their text on the fly from live process descriptors. Reading them costs only microseconds and is safe in production.
   - `/proc/<PID>/status`: execution state (`R` running, `S` interruptible sleep, `D` uninterruptible I/O sleep), resident memory `VmRSS`, thread count.
   - `/proc/<PID>/maps`: virtual memory regions (code, heap, `.so` libraries, stack) with `rwxp` permissions.
   - `/proc/<PID>/fd/`: open files, pipes, and sockets.
2. **`strace`:** uses the `ptrace` facility to stop the target process twice per system call (entry and exit). It quickly reveals whether a process is blocked in `read`, `futex`, or `connect`, or opening the wrong file path. The trade-off is high overhead: two extra context switches per syscall can slow syscall-heavy workloads by $$10\text{–}50\times$$.
3. **`gdb`:** also built on `ptrace`, stops the process at breakpoints or attaches to a live PID (`gdb -p <PID>`) to inspect the call stack (`bt`), local variables, and CPU registers.

| Tool | Observation scope | Overhead on target | Best use |
|---|---|---|---|
| `/proc/<PID>/*` | High-level state, RAM, memory map, open fds | Very low ($$< 100,mu\text{s}$$/read) | First check on any live system |
| `strace` | User–kernel boundary (all system calls) | High ($$10\text{–}50\times$$ slowdown if syscall-heavy) | I/O hangs, missing files, syscall frequency |
| `gdb` | User-space internals (stack, variables, registers) | Pauses target while attached | Crashes, segmentation faults, infinite loops |

## Back-of-the-Envelope Numbers

| Event | Typical latency |
|---|---|
| Simple system call (e.g., `getpid`) without `strace` | $$0.1\text{–}0.5,mu\text{s}$$ |
| Same system call traced under `strace` | $$5\text{–}25,mu\text{s}$$ |
| Reading `/proc/<PID>/status` | $$20\text{–}100,mu\text{s}$$ |

## Experiment: Diagnose a Process Blocked on I/O

Create `inspect_demo.c`:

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

Compile with debug symbols (`-g`) and run a syscall summary with `strace -c`:

```bash
gcc -g -O0 inspect_demo.c -o inspect_demo
echo "A" | strace -c ./inspect_demo
```

Sample summary output from `strace -c`:

```text
% time     seconds  usecs/call     calls    errors syscall
------ ----------- ----------- --------- --------- ----------------
 28.40    0.000142          14        10           mmap
 19.20    0.000096          16         6           openat
 12.60    0.000063          12         5           read
  8.40    0.000042          42         1           write
------ ----------- ----------- --------- --------- ----------------
```

Now run `./inspect_demo` in one terminal (so it waits on `stdin`), and inspect it from a second terminal using `/proc` and `gdb`:

```bash
PID=$(pidof inspect_demo)
grep -E '^(State|VmRSS|Threads):' /proc/$PID/status
ls -l /proc/$PID/fd
head -n 12 /proc/$PID/maps
gdb -batch -ex "bt" -ex "info registers rsp rip" -p $PID
```

Sample output:

```text
State:	S (sleeping)
VmRSS:	1780 kB
Threads:	1
#0  0x00007f... in read () from /lib/x86_64-linux-gnu/libc.so.6
#1  0x00007f... in _IO_file_underflow ()
#2  0x000055... in main () at inspect_demo.c:11
```

Two commands confirm that the process is in state `S (sleeping)`, blocked at line 11 where `getchar()` invokes `read()` on file descriptor `0`.

## Common Pitfalls

1. **Running `strace` on a high-throughput production service:** Because `ptrace` stops the process on every syscall, tracing a service handling tens of thousands of requests per second can cause severe latency spikes. On busy production hosts, prefer `/proc` or eBPF (`bpftrace`).
2. **Compiling without `-g`:** Without DWARF debug symbols, `gdb bt` prints raw addresses and symbol names but omits source file names, line numbers, and local variables.
3. **Confusing `VmSize` with physical RAM usage:** In `/proc/<PID>/status`, `VmSize` counts total reserved virtual address space (including untouched pages); actual physical memory held in RAM is `VmRSS`.

<div class="textbook-block" markdown="1">

**In ML Systems.** When a distributed PyTorch training job hangs during NCCL synchronization, checking `/proc/<PID>/status` and capturing `gdb -batch -ex "thread apply all bt" -p <PID>` immediately separates a CPU lock hang (`futex`), a data-loader I/O stall (`read`), and a GPU wait.

</div>

## Summary

`/proc` provides a low-overhead snapshot of process state and memory; `strace` records every crossing of the user–kernel boundary; and `gdb` inspects call stacks and registers in user space. Together, these three tools resolve most hang and crash investigations.
