# Kế hoạch khóa Kiến trúc Máy tính và Hệ điều hành tự học

Kho: \`nglelinh/computer-architecture-self-learning\`. Trang: <https://computer-architecture-self-learning.pages.dev>. Khóa học song ngữ Việt – Anh. Tệp này là kế hoạch đã được duyệt; bài học và lab viết dần theo các giai đoạn ở mục 6.

## 1. Mục tiêu và đối tượng

**Tên khóa.** Kiến trúc Máy tính và Hệ điều hành / Computer Architecture and Operating Systems.

**Đối tượng.** Sinh viên CNTT đã biết C cơ bản. Khóa học cũng phục vụ việc hiểu các hệ thống học máy và LLM từ phần cứng và hệ điều hành đi lên.

**Cách dạy.** Ít lý thuyết hàn lâm chung chung. Mỗi bài đi từ một vấn đề thực tế, giải thích cơ chế phần cứng hoặc hệ điều hành giải quyết vấn đề đó cùng các đánh đổi khi thiết kế, rồi cho người học tự chạy thí nghiệm bằng công cụ thật: C, assembly RISC-V và x86-64, \`objdump\`, \`gdb\`, \`perf\`, \`strace\`, \`valgrind\`/\`cachegrind\`, \`/proc\`, \`mmap\`, QEMU/xv6-riscv, namespace/cgroup của Linux, thí nghiệm \`fsync\` và crash consistency.

**Kiến thức cần có.**

- C: con trỏ, mảng, struct.
- Dùng được terminal Linux.
- Toán rời rạc cơ bản.

**Sau khóa học, người học có thể:**

- đọc mã assembly do trình biên dịch sinh ra và giải thích chi phí của lời gọi hàm, rẽ nhánh, truy cập bộ nhớ;
- giải thích pipeline, dự đoán nhánh, SIMD, cache, TLB và bộ nhớ ảo, rồi đo ảnh hưởng của chúng bằng \`perf\` hoặc \`cachegrind\`;
- giải thích và quan sát tiến trình, lời gọi hệ thống, lập lịch, cấp phát bộ nhớ, \`mmap\`, page cache, luồng và đồng bộ;
- giải thích hệ thống tệp, bộ đệm, \`fsync\`, journaling và crash consistency;
- dùng namespace, cgroup và container để cô lập và giới hạn tài nguyên;
- tìm điểm nghẽn của một chương trình bằng công cụ đo hiệu năng;
- giải thích các cơ chế bảo vệ bộ nhớ, tấn công kênh bên và RowHammer.

## 2. Hiện trạng ban đầu

- Repo được tạo từ \`course-self-learning-template\` ngày 27/12/2026, chỉ có commit khởi tạo \`d622138\`.
- Giai đoạn 1 dựng khung: cấu hình tên khóa, trang chủ VI/EN, 17 trang chương VI/EN, trang tham khảo, \`PLAN.md\` và quy ước viết bài.

## 3. Quy ước viết bài

Theo \`course-self-learning-template\` và \`.cursor/rules/computer-architecture-lessons.mdc\`.

- Tệp bài: \`contents/{vi,en}/chapterCC/_posts/YYYY-MM-DD-CC_LL_Ten_Bai.md\`. Mỗi bài có đủ bản \`vi\` và \`en\`, cùng \`chapter\` và \`order\`.
- Văn phong ngắn, giọng sách giáo khoa, theo \`.cursor/rules/plain-wording.mdc\`.
- Mỗi chương có các bài chính và một bài cuối chương **Thực hành chương** / **Chapter Practice**. Không làm ba bài cuối chương Thư viện Minh hoạ / Lịch sử / Ứng dụng hiện đại.
- Lab nằm trong \`labs/\` ở gốc repo, kèm Docker image \`ca-os-lab\`.
- Mỗi bài theo thứ tự:
  1. Vấn đề thực tế mở đầu: một lỗi hoặc điểm nghẽn có thật.
  2. Cơ chế phần cứng hoặc hệ điều hành giải quyết vấn đề đó, và đánh đổi khi thiết kế. Chỉ nêu phần lý thuyết cần để hiểu cơ chế.
  3. Số liệu ước lượng nhanh: bảng độ trễ hoặc thông lượng ngắn; số đo thật ghi rõ máy đo.
  4. Thí nghiệm chạy được: mã C đầy đủ hoặc lệnh Linux/QEMU chính xác, kèm kết quả mẫu.
  5. Lỗi thường gặp.
  6. Liên hệ với hệ thống ML/LLM, chỉ khi thật sự phù hợp, trong một hộp ngắn "Trong hệ thống ML".
  7. Bài tập ngắn (4–6 bài), bắt đầu thẳng từ Tầng 1, không có đoạn mở đầu mô tả các tầng.
- Liên hệ ML/LLM đặt tự nhiên ở những chỗ phù hợp: FP16/BF16/FP8, cache và tiling cho GEMM/FlashAttention, SIMD và GPU, \`mmap\`/page cache/bộ nhớ ghim khi nạp checkpoint và dataset nhiều GB, NUMA và false sharing trong DataLoader, \`perf\`/cgroup/container cho job huấn luyện. Khóa học vẫn là khóa Kiến trúc Máy tính và Hệ điều hành dùng chung.
- Chương bảo mật chỉ trình bày cơ chế và cách phòng thủ, không có mã khai thác.

**Quy ước giao diện trang.**

- Bảng trình bày kiểu LaTeX booktabs.
- Không hiện thời gian đọc, mục lục bài viết tự sinh, dòng phiên bản ở thanh bên.
- Không hiện tiến độ hay trạng thái hoàn thành trên trang.
- Không có câu chữ về việc số hóa, LaTeX hay MathJax trong phần mô tả.
- Không có link GitHub hay thông tin cá nhân trên trang công khai.
- Bài học công khai cho SEO; chỉ video cần đăng nhập Mezon. Nút đăng nhập Mezon ở thanh trên cùng; link clan Mezon ở thanh bên trái.

**Môi trường thực hành.** Docker image \`ca-os-lab\` dựa trên Ubuntu, gồm \`gcc\`, \`gdb\`, \`binutils\`, \`make\`, \`qemu-system-riscv64\`, \`gcc-riscv64-linux-gnu\`, \`strace\`, \`valgrind\`, \`linux-perf\` (nếu kernel cho phép), \`bpftrace\`, \`clang\` kèm ASan/TSan, \`fio\`. Người học trên macOS chạy image này. Bài dùng \`perf\` có phương án thay thế bằng \`cachegrind\` hoặc đo thời gian.

## 4. Đề cương: 8 phần, 17 chương (00–16)

59 bài chính và 17 bài thực hành chương, tổng 76 bài mỗi ngôn ngữ, cùng 10 lab.

### Phần I — Từ chương trình C đến lệnh máy / Part I — From C Programs to Machine Instructions

#### Chương 00. Công cụ và cách quan sát hệ thống / Tools and Observing a System

| Bài | Vấn đề thực tế và ý tưởng kỹ thuật | Thực hành | Tham khảo |
|---|---|---|---|
| 00-01 Môi trường thực hành: Linux, Docker, toolchain RISC-V / Practice Environment: Linux, Docker, RISC-V Toolchain | Máy cá nhân khác nhau cho kết quả đo khác nhau. Cố định môi trường bằng container. | \`docker build\`, \`gcc --version\`, \`qemu-system-riscv64 --version\` | MIT 6.1810 Tools; CS107 Unix Guide |
| 00-02 Từ mã C đến tiến trình đang chạy / From C Source to a Running Process | Lỗi "undefined reference", "cannot open shared object". Bốn bước tiền xử lý, biên dịch, dịch assembly, liên kết, rồi loader nạp chương trình. | \`gcc -E/-S/-c\`, \`readelf -h -l\`, \`ldd\`, \`nm\` | CS61C Lecture 15; CMU 15-213 Linking |
| 00-03 Quan sát tiến trình bằng /proc, strace và gdb / Observing Processes with /proc, strace and gdb | Chương trình "treo" mà không rõ đang chờ gì. Kernel công khai trạng thái tiến trình. | \`cat /proc/PID/status\`, \`/proc/PID/maps\`, \`strace -c\`, \`gdb bt\` | CS:APP ch. 8–9; Brendan Gregg |
| 00-04 Thực hành chương / Chapter Practice | | | |

#### Chương 01. Biểu diễn dữ liệu / Data Representation

| Bài | Vấn đề thực tế và ý tưởng kỹ thuật | Thực hành | Tham khảo |
|---|---|---|---|
| 01-01 Bit, byte, endianness và đọc file nhị phân / Bits, Bytes, Endianness and Reading Binary Files | Đọc sai định dạng file trọng số hoặc header. Thứ tự byte và cách căn lề. | \`hexdump -C\`, đọc header bằng C, kiểm tra endianness | CS:APP 2.1; CS107 |
| 01-02 Số nguyên bù hai, tràn số và lỗi ép kiểu / Two's Complement, Overflow and Cast Bugs | \`size_t\` nhân với số âm, chỉ số bị tràn khi tính kích thước tensor. Số học modulo 2ⁿ và quy tắc chuyển đổi signed/unsigned. | Data Lab thu nhỏ chỉ dùng toán tử bit; \`-fsanitize=undefined\` | CMU 15-213 Data Lab; CS61C Lecture 2 |
| 01-03 Số thực FP32, FP16, BF16, FP8: phạm vi, độ chính xác, tràn và underflow / FP32, FP16, BF16, FP8: Range, Precision, Overflow and Underflow | Loss thành NaN/Inf khi huấn luyện mixed precision; tổng gradient quá nhỏ bị về 0. Chia bit cho dấu, mũ và phần định trị; BF16 giữ dải mũ của FP32; loss scaling. | In bit của \`float\`, cộng dồn 10⁶ số hạng ở FP32 so với FP16 (mô phỏng bằng ép kiểu), tìm giá trị nhỏ nhất biểu diễn được | CS61C Lecture 8; NVIDIA Mixed Precision; arXiv 1905.12322 |
| 01-04 Thực hành chương / Chapter Practice | | | |

#### Chương 02. Mã máy và assembly / Machine Code and Assembly

| Bài | Vấn đề thực tế và ý tưởng kỹ thuật | Thực hành | Tham khảo |
|---|---|---|---|
| 02-01 ISA RISC-V: thanh ghi, lệnh số học, load/store / RISC-V ISA: Registers, Arithmetic, Load/Store | Đọc mã máy để hiểu chương trình thật sự làm gì. Tập lệnh nhỏ, dạng lệnh cố định. | \`riscv64-linux-gnu-gcc -S -O2\`, \`objdump -d\`, chạy trên \`qemu-riscv64\` | CS61C Lectures 9–14 |
| 02-02 Rẽ nhánh, vòng lặp và so sánh với x86-64 / Branches, Loops and Comparison with x86-64 | Cùng một đoạn C sinh mã khác nhau trên hai kiến trúc. RISC và CISC, lệnh điều kiện. | Compiler Explorer hoặc \`objdump -d -M intel\`, đặt cạnh bản RISC-V | CS107 x86-64; CS:APP ch. 3 |
| 02-03 Ngăn xếp, gọi hàm và đệ quy / Stack, Function Calls and Recursion | Segmentation fault do đệ quy sâu; đọc stack trace. Khung ngăn xếp, quy ước lưu thanh ghi, địa chỉ trả về. | \`gdb\`: \`bt\`, \`info registers\`, \`x/16gx $sp\` | CS:APP 3.7; CS107 |
| 02-04 Con trỏ, mảng, struct, căn lề và tối ưu của trình biên dịch / Pointers, Arrays, Structs, Alignment and Compiler Optimization | Struct bị padding làm tốn bộ nhớ; \`-O0\` và \`-O2\` khác nhau nhiều lần về tốc độ. Bố cục bộ nhớ; \`-O2\` bỏ phép tính thừa. | \`offsetof\`, so sánh thời gian \`-O0\`/\`-O2\`/\`-O3\` | CS61C Lectures 4–5; CS:APP ch. 5 |
| 02-05 Thực hành chương / Chapter Practice | | | |

### Phần II — Bộ xử lý / Part II — The Processor

#### Chương 03. Pipeline, dự đoán nhánh và thực thi ngoài thứ tự / Pipelining, Branch Prediction and Out-of-Order Execution

Chỉ giải thích mức cần thiết để hiểu hiệu năng, không thiết kế mạch logic.

| Bài | Vấn đề thực tế và ý tưởng kỹ thuật | Thực hành | Tham khảo |
|---|---|---|---|
| 03-01 Vì sao một lệnh không xong trong một bước: datapath và pipeline 5 tầng / Why an Instruction Takes Several Steps: Datapath and the 5-Stage Pipeline | Xung nhịp không tăng nữa nhưng hiệu năng vẫn tăng nhờ pipeline. Chia lệnh thành các tầng chồng lên nhau. | Mô phỏng pipeline bằng script Python nhỏ, đếm số chu kỳ | CS61C Lectures 20–23; ETH DDCA |
| 03-02 Hazard dữ liệu và hazard điều khiển / Data and Control Hazards | Phụ thuộc dữ liệu làm pipeline dừng. Forwarding, stall, flush. | Sửa thứ tự lệnh trong C, xem assembly và đo IPC bằng \`perf stat\` | CS61C Lectures 24–25 |
| 03-03 Dự đoán nhánh / Branch Prediction | Vòng lặp trên mảng đã sắp xếp nhanh hơn nhiều so với mảng chưa sắp xếp, dù cùng số phép so sánh. Đoán hướng nhánh, đoán sai thì bỏ các lệnh đã làm. | \`perf stat -e branches,branch-misses\` trên hai phiên bản; viết lại không dùng nhánh | ETH DDCA, Branch Prediction |
| 03-04 Thực thi ngoài thứ tự, siêu vô hướng và SIMD / Out-of-Order, Superscalar and SIMD Execution | Vòng lặp có chuỗi phụ thuộc dài chậm hơn vòng lặp có nhiều bộ tích lũy độc lập. Thực thi song song các lệnh độc lập; một lệnh xử lý nhiều dữ liệu. | Đo với 1, 2, 4 biến tích lũy; \`-ftree-vectorize\`, xem lệnh vector | ETH DDCA; CS61C Lectures 30–31 |
| 03-05 Thực hành chương / Chapter Practice | | | |

#### Chương 04. GPU và bộ tăng tốc / GPUs and Accelerators

| Bài | Vấn đề thực tế và ý tưởng kỹ thuật | Thực hành | Tham khảo |
|---|---|---|---|
| 04-01 Thông lượng thay cho độ trễ: SIMT và kiến trúc GPU / Throughput over Latency: SIMT and GPU Architecture | Vì sao GPU hợp với phép nhân ma trận. Hàng nghìn luồng đơn giản, che độ trễ bộ nhớ bằng cách chuyển luồng. | Mô hình chi phí trên CPU; \`nvidia-smi\` nếu có GPU | ETH DDCA, GPU Architectures |
| 04-02 Mô hình Roofline: compute-bound và memory-bound / Roofline Model: Compute-Bound and Memory-Bound | Tăng FLOP không giúp gì nếu dữ liệu về không kịp. Cường độ tính toán (FLOP/byte) so với băng thông. | Đo GEMM và phép cộng vector trên CPU, tính FLOP/byte; liên hệ FlashAttention | ETH Computer Architecture, Memory Systems; arXiv 2205.14135 |
| 04-03 Tensor Core, systolic array và độ chính xác thấp / Tensor Cores, Systolic Arrays and Low Precision | Vì sao huấn luyện dùng FP16/BF16/FP8/INT8. Mảng tính toán chuyên cho nhân ma trận; dữ liệu nhỏ thì truyền ít byte hơn. | Tính thông lượng lý thuyết theo định dạng số; liên hệ lượng tử hóa khi suy luận | ETH Computer Architecture, Systolic Arrays |
| 04-04 Thực hành chương / Chapter Practice | | | |

### Phần III — Bộ nhớ / Part III — Memory

#### Chương 05. Cache và phân cấp bộ nhớ / Caches and the Memory Hierarchy

| Bài | Vấn đề thực tế và ý tưởng kỹ thuật | Thực hành | Tham khảo |
|---|---|---|---|
| 05-01 Khoảng cách tốc độ giữa CPU và bộ nhớ / The CPU–Memory Speed Gap | Chương trình tính ít vẫn chậm. Phân cấp bộ nhớ dựa vào tính cục bộ. | Đo thời gian truy cập ngẫu nhiên với mảng từ 1 KB đến 1 GB, thấy các bậc L1/L2/L3/RAM | CS:APP ch. 6; Drepper |
| 05-02 Cache line, tính cục bộ và thứ tự duyệt / Cache Lines, Locality and Traversal Order | Duyệt ma trận theo cột chậm hơn theo hàng. Mỗi lần nạp cả một cache line 64 byte. | Đo duyệt theo hàng và theo cột; \`valgrind --tool=cachegrind\` | CS61C Lectures 26–27 |
| 05-03 Tổ chức cache và ba loại miss / Cache Organization and the Three Miss Types | Hai mảng đặt cách nhau một khoảng nhất định thì xung đột cache. Set, tag, độ liên kết; compulsory, capacity, conflict miss. | Viết trình mô phỏng cache nhỏ bằng C | CMU 15-213 Cache Lab; CS61C |
| 05-04 Tiling, prefetch và false sharing / Tiling, Prefetching and False Sharing | Nhân ma trận ngây thơ chậm; nhiều luồng ghi vào các biến khác nhau nhưng cùng cache line. Chia ô để dữ liệu dùng lại nằm trong cache; căn lề và đệm thêm. | So sánh GEMM ngây thơ và GEMM chia ô; đo false sharing có và không có padding; liên hệ tiling trong GEMM và FlashAttention | CS:APP 6.5; ETH Computer Architecture, Prefetching |
| 05-05 Thực hành chương / Chapter Practice | | | |

#### Chương 06. Bộ nhớ ảo nhìn từ phần cứng / Virtual Memory from the Hardware Side

| Bài | Vấn đề thực tế và ý tưởng kỹ thuật | Thực hành | Tham khảo |
|---|---|---|---|
| 06-01 Vì sao mỗi tiến trình có không gian địa chỉ riêng / Why Each Process Has Its Own Address Space | Một tiến trình lỗi không được làm hỏng tiến trình khác. Dịch địa chỉ ảo sang địa chỉ vật lý, kèm quyền truy cập. | \`/proc/self/maps\`, \`pmap\`; gây segfault có chủ ý rồi xem trong gdb | CS:APP 9.1–9.6; OSTEP |
| 06-02 Bảng trang nhiều mức và TLB / Multi-Level Page Tables and the TLB | Dịch địa chỉ mỗi lần truy cập sẽ rất tốn kém. Bảng trang nhiều mức tiết kiệm bộ nhớ; TLB lưu kết quả dịch gần đây; huge page giảm số lần miss TLB. | Đo truy cập với bước nhảy bằng kích thước trang; \`perf stat -e dTLB-load-misses\`; thử huge page | CS162; ETH Computer Architecture, Virtual Memory |
| 06-03 Thực hành chương / Chapter Practice | | | |

### Phần IV — Ranh giới phần cứng và hệ điều hành / Part IV — The Hardware/OS Boundary

#### Chương 07. Ngoại lệ, ngắt và lời gọi hệ thống / Exceptions, Interrupts and System Calls

| Bài | Vấn đề thực tế và ý tưởng kỹ thuật | Thực hành | Tham khảo |
|---|---|---|---|
| 07-01 Trap và lời gọi hệ thống / Traps and System Calls | Vì sao chương trình không tự truy cập thiết bị. Lệnh trap chuyển sang kernel một cách có kiểm soát; chi phí chuyển chế độ. | \`strace -c\`; đo thời gian \`getpid()\`; đọc \`ecall\` trong xv6 | CS:APP 8.1–8.5; MIT 6.1810 Lab Traps |
| 07-02 Ngắt, timer và chuyển quyền điều khiển / Interrupts, Timers and Transferring Control | Làm sao hệ điều hành lấy lại CPU từ chương trình chạy vòng lặp vô hạn. Ngắt timer định kỳ. | Xem \`/proc/interrupts\`; đọc \`kernelvec\`, \`timervec\` trong xv6 | ETH DDCA, Precise Exceptions and Interrupts |
| 07-03 Tín hiệu / Signals | Ctrl-C, tiến trình con thành zombie, handler gọi hàm không an toàn. Tín hiệu là sự kiện bất đồng bộ; chỉ dùng hàm async-signal-safe trong handler. | Viết handler cho \`SIGINT\`, \`SIGCHLD\`; quan sát zombie bằng \`ps\` | CS:APP 8.5–8.6 |
| 07-04 Thực hành chương / Chapter Practice | | | |

#### Chương 08. Tiến trình / Processes

| Bài | Vấn đề thực tế và ý tưởng kỹ thuật | Thực hành | Tham khảo |
|---|---|---|---|
| 08-01 fork, exec, wait / fork, exec, wait | Chạy một chương trình khác từ chương trình hiện tại. Tách việc tạo tiến trình và việc thay ảnh chương trình. | Viết \`fork\`/\`execvp\`/\`waitpid\`, kiểm tra bằng \`strace -f\` | CS:APP 8.4; CS111 |
| 08-02 Pipe, chuyển hướng và file descriptor / Pipes, Redirection and File Descriptors | Ghép nhiều lệnh với nhau. Bảng file descriptor và \`dup2\`. | \`pipe\`, \`dup2\`, chuyển hướng vào file | CS111, Pipes; CS162 |
| 08-03 Xây một shell nhỏ / Building a Small Shell | Shell phải xử lý job nền mà không để lại zombie. Process group và xử lý tín hiệu đúng cách. | Shell có \`cd\`, pipe, \`>\`, \`<\`, \`&\` | CMU 15-213 Shell Lab; CS111 Assign3 |
| 08-04 Thực hành chương / Chapter Practice | | | |

### Phần V — Nhân hệ điều hành và ảo hóa / Part V — The OS Kernel and Virtualization

#### Chương 09. Lập lịch CPU / CPU Scheduling

| Bài | Vấn đề thực tế và ý tưởng kỹ thuật | Thực hành | Tham khảo |
|---|---|---|---|
| 09-01 Chuyển ngữ cảnh / Context Switches | Quá nhiều luồng làm hệ thống chậm. Lưu và khôi phục thanh ghi, đổi bảng trang. | \`perf stat -e context-switches\`; \`/usr/bin/time -v\` | OSTEP; CS111 |
| 09-02 Các chính sách lập lịch và đánh đổi / Scheduling Policies and Trade-offs | Tác vụ tương tác bị chậm khi máy đang chạy job tính toán dài. FIFO, round robin, MLFQ; đánh đổi giữa thông lượng và độ trễ. | Mô phỏng bộ lập lịch bằng Python; \`nice\`, \`chrt\` | CS162 Scheduling; CS111 |
| 09-03 Affinity, NUMA và tiến trình worker / Affinity, NUMA and Worker Processes | DataLoader nhiều worker chạy chậm vì bộ nhớ nằm ở node NUMA khác. Gắn luồng vào CPU và cấp bộ nhớ gần CPU đó. | \`taskset\`, \`lscpu\`, \`/sys/devices/system/node/\`; đo có và không có affinity | ETH Computer Architecture, Multiprocessors |
| 09-04 Thực hành chương / Chapter Practice | | | |

#### Chương 10. Bộ nhớ ảo nhìn từ hệ điều hành / Virtual Memory from the OS Side

| Bài | Vấn đề thực tế và ý tưởng kỹ thuật | Thực hành | Tham khảo |
|---|---|---|---|
| 10-01 Cấp phát động: malloc, phân mảnh, rò rỉ / Dynamic Allocation: malloc, Fragmentation, Leaks | RSS tăng dần dù đã \`free\`. Free list, tách và gộp khối, metadata. | Viết malloc đơn giản; \`valgrind --leak-check=full\`, ASan | CMU 15-213 Malloc Lab; CS107 |
| 10-02 mmap, page cache và nạp file lớn / mmap, Page Cache and Loading Large Files | Nạp checkpoint hoặc dataset nhiều GB bị chậm và tốn RAM gấp đôi. Ánh xạ file, nạp trang khi chạm tới, page cache dùng lại giữa các lần đọc. | So sánh \`read()\` và \`mmap()\` trên file vài GB; đo minor/major fault qua \`/proc/PID/stat\`; liên hệ safetensors | MIT 6.1810 Lab mmap |
| 10-03 Copy-on-write và fork / Copy-on-Write and fork | \`fork\` một tiến trình lớn có chậm không? Dùng chung trang, chỉ sao chép khi ghi. | \`fork\` sau khi cấp phát mảng lớn, theo dõi RSS và \`Private_Dirty\` trong \`smaps\`; liên hệ worker tạo bằng fork | MIT 6.1810 Lab COW |
| 10-04 Demand paging, swap, thrashing và OOM killer / Demand Paging, Swap, Thrashing and the OOM Killer | Job huấn luyện bị "Killed" không báo lỗi. Overcommit, swap, điểm \`oom_score\`. | Cấp phát vượt RAM trong container có giới hạn; \`dmesg\`; \`/proc/PID/oom_score\` | OSTEP; CS111, Demand Paging |
| 10-05 Bộ nhớ ghim (pinned memory) và truyền dữ liệu sang thiết bị / Pinned Memory and Device Transfers | Truyền dữ liệu từ RAM sang GPU chậm khi bộ nhớ có thể bị swap. Ghim trang bằng \`mlock\`; DMA cần địa chỉ vật lý cố định. | \`mlock\` và đo thời gian sao chép; \`ulimit -l\` | CUDA Best Practices Guide |
| 10-06 Thực hành chương / Chapter Practice | | | |

#### Chương 11. Bên trong kernel với xv6 trên RISC-V / Inside the Kernel with xv6 on RISC-V

| Bài | Vấn đề thực tế và ý tưởng kỹ thuật | Thực hành | Tham khảo |
|---|---|---|---|
| 11-01 Khởi động xv6 trên QEMU và đường đi của một syscall / Booting xv6 on QEMU and the Path of a System Call | Hiểu kernel bằng cách đọc và sửa mã thật. Từ \`ecall\` đến bảng syscall. | \`make qemu\`, gdb nối vào QEMU; thêm syscall \`trace\` | MIT 6.1810 Lab System calls |
| 11-02 Bảng trang trong xv6 / Page Tables in xv6 | Cách kernel cô lập tiến trình. \`walk\`, \`mappages\`, chuyển giữa bảng trang user và kernel. | Lab Page tables thu nhỏ | MIT 6.1810 Lab Page tables |
| 11-03 Chuyển ngữ cảnh và lập lịch trong xv6 / Context Switch and Scheduling in xv6 | Cách CPU chuyển từ tiến trình này sang tiến trình khác. \`swtch\`, \`scheduler\`, \`yield\`. | Đọc \`swtch.S\`, \`proc.c\`; in log mỗi lần chuyển | MIT 6.1810; xv6 book |
| 11-04 Thực hành chương / Chapter Practice | | | |

### Phần VI — Đồng thời / Part VI — Concurrency

#### Chương 12. Luồng, race condition và đồng bộ / Threads, Race Conditions and Synchronization

| Bài | Vấn đề thực tế và ý tưởng kỹ thuật | Thực hành | Tham khảo |
|---|---|---|---|
| 12-01 Luồng và race condition / Threads and Race Conditions | Bộ đếm dùng chung cho kết quả sai và không lặp lại. Các lệnh đọc–sửa–ghi xen kẽ nhau. | Pthreads, \`clang -fsanitize=thread\` | OSTEP; CS111 |
| 12-02 Khóa, lệnh nguyên tử và futex / Locks, Atomic Instructions and Futexes | Khóa quá rộng làm mất song song; spinlock tốn CPU. Lệnh nguyên tử; futex chỉ vào kernel khi có tranh chấp. | So sánh atomic, mutex và spinlock; \`strace\` xem \`futex\` | CS162 Synchronization |
| 12-03 Biến điều kiện và hàng đợi producer–consumer / Condition Variables and Producer–Consumer Queues | Chờ bằng vòng lặp bận tốn CPU. Ngủ cho đến khi điều kiện đúng. | Hàng đợi có giới hạn; liên hệ hàng đợi giữa DataLoader và vòng huấn luyện | CS111, Condition Variables |
| 12-04 Deadlock và thứ tự khóa / Deadlock and Lock Ordering | Chương trình treo khi hai luồng lấy khóa theo thứ tự ngược nhau. Bốn điều kiện gây deadlock, quy định thứ tự lấy khóa. | Tái hiện deadlock, xem bằng \`gdb thread apply all bt\` | OSTEP; CS162 |
| 12-05 Mô hình bộ nhớ và memory ordering / Memory Models and Memory Ordering | Mã chạy đúng trên x86 nhưng sai trên ARM. Trình biên dịch và CPU được sắp xếp lại thứ tự truy cập bộ nhớ; cần acquire/release. | \`stdatomic\` với các memory order; xem assembly trên x86-64 và RISC-V | ETH Computer Architecture, Memory Ordering |
| 12-06 Thực hành chương / Chapter Practice | | | |

### Phần VII — Lưu trữ và I/O / Part VII — Storage and I/O

#### Chương 13. Thiết bị lưu trữ, hệ thống tệp và crash consistency / Storage Devices, File Systems and Crash Consistency

| Bài | Vấn đề thực tế và ý tưởng kỹ thuật | Thực hành | Tham khảo |
|---|---|---|---|
| 13-01 HDD, SSD và chi phí I/O / HDD, SSD and I/O Cost | Đọc ngẫu nhiên nhiều file nhỏ chậm hơn đọc tuần tự một file lớn. Đặc điểm vật lý của từng loại thiết bị. Liên hệ lưu dữ liệu huấn luyện theo shard lớn thay vì hàng triệu file nhỏ. | Đo đọc tuần tự và ngẫu nhiên bằng \`fio\` hoặc script C với \`O_DIRECT\` | OSTEP, SSDs; ETH Computer Architecture, Flash Memory |
| 13-02 File descriptor, bộ đệm và fsync / File Descriptors, Buffering and fsync | Ghi file xong nhưng mất điện thì mất dữ liệu. Bộ đệm ở thư viện và ở kernel; \`fsync\` ép ghi xuống thiết bị. | So sánh thời gian \`write\` và \`write\`+\`fsync\`; \`strace\` | CS:APP ch. 10; CS111 |
| 13-03 Hệ thống tệp: inode, thư mục và bộ đệm khối / File Systems: Inodes, Directories and the Buffer Cache | Vì sao đổi tên file trong cùng hệ thống tệp thì nhanh. Inode, liên kết cứng, bộ đệm. | \`stat\`, \`debugfs\` trên ảnh đĩa; đọc hệ thống tệp xv6 | CS111, Unix V6 Filesystem; CS162 |
| 13-04 Crash consistency và journaling / Crash Consistency and Journaling | Mất điện giữa lúc cập nhật làm hỏng hệ thống tệp. Ghi nhật ký trước rồi mới áp dụng; thứ tự ghi và lệnh flush của thiết bị. | Ghi file rồi tắt máy ảo đột ngột, kiểm tra với và không có \`fsync\`; đọc log xv6 | OSTEP, Journaling; CS111, Crash Recovery; MIT 6.1810 Lab File system |
| 13-05 Thực hành chương / Chapter Practice | | | |

### Phần VIII — Hệ thống hiện đại / Part VIII — Modern Systems

#### Chương 14. Ảo hóa và container / Virtualization and Containers

| Bài | Vấn đề thực tế và ý tưởng kỹ thuật | Thực hành | Tham khảo |
|---|---|---|---|
| 14-01 Máy ảo và hypervisor / Virtual Machines and Hypervisors | Chạy nhiều hệ điều hành trên một máy. Trap-and-emulate, bảng trang lồng nhau; so sánh với QEMU chạy xv6. | Chạy QEMU có và không có KVM (nếu có), so sánh tốc độ | CS162; CS111 |
| 14-02 Namespace / Namespaces | Tiến trình cần thấy PID, hệ thống tệp và mạng riêng. Mỗi namespace là một cách nhìn riêng về tài nguyên. | \`unshare --pid --mount --fork\`, \`lsns\` | \`man namespaces\` |
| 14-03 Cgroup: giới hạn CPU và bộ nhớ / Cgroups: CPU and Memory Limits | Một job chiếm hết RAM của máy dùng chung. Giới hạn và thống kê tài nguyên theo nhóm; liên hệ giới hạn tài nguyên của job huấn luyện. | Tạo cgroup v2, đặt \`memory.max\`, \`cpu.max\`, chạy chương trình vượt giới hạn | Tài liệu cgroup v2 của kernel |
| 14-04 Container image và lớp hệ thống tệp / Container Images and Filesystem Layers | Image quá lớn, build lại chậm. Overlayfs và các lớp chỉ đọc. | \`docker history\`, \`/proc/PID/mountinfo\` trong container | Docker Engine |
| 14-05 Thực hành chương / Chapter Practice | | | |

#### Chương 15. Đo và phân tích hiệu năng / Performance Measurement and Profiling

| Bài | Vấn đề thực tế và ý tưởng kỹ thuật | Thực hành | Tham khảo |
|---|---|---|---|
| 15-01 Đo đúng cách / Measuring Correctly | Kết quả đo dao động, bị ảnh hưởng bởi warm-up và tần số CPU thay đổi. Lặp lại phép đo, lấy trung vị, cố định điều kiện. | Hàm đo bằng \`clock_gettime\`, so sánh các lần chạy | CS:APP ch. 5 |
| 15-02 perf, flame graph và bộ đếm phần cứng / perf, Flame Graphs and Hardware Counters | Không biết thời gian nằm ở hàm nào. Lấy mẫu theo bộ đếm phần cứng. | \`perf stat\`, \`perf record\`, \`perf report\`, FlameGraph; thay thế bằng \`callgrind\` | Brendan Gregg |
| 15-03 Tìm điểm nghẽn: CPU, cache, khóa, syscall hay I/O / Finding the Bottleneck: CPU, Cache, Locks, Syscalls or I/O | Tối ưu nhầm chỗ. Phương pháp USE; đặt giả thuyết rồi đo. Liên hệ phân tích một bước huấn luyện: nạp dữ liệu, truyền sang GPU, tính toán. | Chương trình mẫu có nhiều phiên bản chậm vì các nguyên nhân khác nhau | Brendan Gregg, USE Method |
| 15-04 Thực hành chương / Chapter Practice | | | |

#### Chương 16. Bảo mật hệ thống / Systems Security

| Bài | Vấn đề thực tế và ý tưởng kỹ thuật | Thực hành | Tham khảo |
|---|---|---|---|
| 16-01 Tràn bộ đệm và các cơ chế bảo vệ / Buffer Overflows and Protections | Ghi quá mảng trên stack làm hỏng địa chỉ trả về. Stack canary, NX, ASLR, kiểm tra biên. | Xem canary và bố cục stack trong gdb; xem cờ bảo vệ bằng \`readelf\`; so sánh khi bật và tắt bảo vệ lúc biên dịch | CS107; CMU 15-213 (phần phòng thủ) |
| 16-02 Tấn công kênh bên qua cache và thực thi suy đoán (Spectre, Meltdown) / Cache Side Channels and Speculative Execution (Spectre, Meltdown) | Tối ưu hiệu năng có thể làm lộ dữ liệu. Đo thời gian truy cập để biết dữ liệu có trong cache hay không; bản vá KPTI làm tăng chi phí syscall. | Đo thời gian cache hit và cache miss trên dữ liệu của chính tiến trình; đo chi phí syscall | Spectre paper; Meltdown paper |
| 16-03 RowHammer và độ tin cậy của DRAM / RowHammer and DRAM Reliability | Truy cập lặp lại một hàng DRAM có thể làm lật bit ở hàng bên cạnh. Mật độ ô nhớ cao; refresh có chủ đích, ECC. | Đọc số liệu trong bài báo; mô phỏng bằng script, không chạy thử trên máy thật | arXiv 1406.6791; ETH Computer Architecture, Memory Robustness |
| 16-04 Thực hành chương / Chapter Practice | | | |

## 5. Lab thực hành

Lab nằm trong \`labs/\`, mỗi lab có \`README.md\` song ngữ, mã khởi đầu, mã kiểm tra và kết quả mẫu.

| Lab | Tên VI / EN | Nội dung | Chương | Mẫu theo |
|---|---|---|---|---|
| 01 | Bit, số nguyên và số thực / Bits, Integers and Floating Point | Hàm chỉ dùng toán tử bit; giải mã FP16/BF16 từ bit; phát hiện tràn | 01 | CS:APP Data Lab |
| 02 | Đọc assembly và gỡ lỗi bằng gdb / Reading Assembly and Debugging with gdb | Cho file nhị phân RISC-V và x86-64, tìm giá trị đầu vào thỏa điều kiện bằng \`objdump\` và gdb | 02 | CS:APP Bomb Lab (binary tự viết cho khóa) |
| 03 | Cache và tiling cho nhân ma trận / Caches and Tiling for Matrix Multiplication | Trình mô phỏng cache; tối ưu GEMM bằng chia ô; đo cache miss | 05 | CS:APP Cache Lab |
| 04 | Bộ cấp phát bộ nhớ động / Dynamic Memory Allocator | malloc/free/realloc với free list tường minh, kiểm tra phân mảnh | 10 | CS:APP Malloc Lab |
| 05 | Shell nhỏ / Tiny Shell | Pipe, chuyển hướng, job nền, xử lý tín hiệu | 08 | CS:APP Shell Lab |
| 06 | Syscall và bảng trang trong xv6 / System Calls and Page Tables in xv6 | Thêm syscall, đọc bảng trang, ánh xạ trang | 07, 11 | MIT 6.1810 |
| 07 | Copy-on-write và mmap trong xv6 / Copy-on-Write and mmap in xv6 | Cài COW fork hoặc mmap đơn giản | 10, 11 | MIT 6.1810 Lab COW, Lab mmap |
| 08 | Luồng, khóa và hàng đợi / Threads, Locks and Queues | Sửa race condition, hàng đợi producer–consumer, phát hiện bằng TSan | 12 | OSTEP projects; MIT Lab Lock |
| 09 | Crash consistency và journaling / Crash Consistency and Journaling | Mô phỏng crash trên ảnh đĩa; so sánh có và không có \`fsync\`; đọc journal | 13 | OSTEP; CS111 Assign2 |
| 10 | Container, profiling và phân tích một workload kiểu huấn luyện / Containers, Profiling and Analyzing a Training-Like Workload | Giới hạn bộ nhớ bằng cgroup; nạp file lớn bằng \`mmap\`; GEMM chia ô nhiều luồng; phân tích bằng \`perf\`/flame graph | 05, 09, 14, 15 | Brendan Gregg; CS162 |

## 6. Khóa học và sách tham khảo

Các link đã kiểm tra trả về HTTP 200 ngày 27/12/2026.

| Nguồn | Link | Lấy gì cho khóa này |
|---|---|---|
| CMU 15-213 Introduction to Computer Systems | https://www.cs.cmu.edu/~213/ | Mã máy, liên kết, cache, bộ nhớ ảo, malloc, tiến trình, I/O, đồng thời |
| Lịch trình CMU 15-213 | https://www.cs.cmu.edu/~213/schedule.html | Thứ tự chủ đề |
| Lab CMU 15-213 | https://www.cs.cmu.edu/~213/labs.html | Mẫu Lab 01–05 |
| CS:APP3e, danh sách lab | https://csapp.cs.cmu.edu/3e/labs.html | Mô tả từng lab |
| MIT 6.1810 Operating System Engineering | https://pdos.csail.mit.edu/6.1810/ | Kernel xv6 trên RISC-V |
| MIT 6.1810 Fall 2025 | https://pdos.csail.mit.edu/6.1810/2025/ | Lab syscall, page tables, traps, COW, lock, file system, mmap |
| Hướng dẫn công cụ MIT 6.1810 | https://pdos.csail.mit.edu/6.1810/2025/tools.html | Cài QEMU và toolchain RISC-V |
| xv6-riscv | https://github.com/mit-pdos/xv6-riscv | Mã nguồn kernel |
| Sách xv6 (rev3) | https://pdos.csail.mit.edu/6.828/2023/xv6/book-riscv-rev3.pdf | Giải thích kernel xv6 |
| MIT 6.004 Computation Structures | https://computationstructures.org/ | Phần tối thiểu về datapath |
| Berkeley CS61C | https://cs61c.org/ | RISC-V, pipeline, cache, bộ nhớ ảo, số thực |
| Berkeley CS162 | https://cs162.org/ | Tiến trình, đồng bộ, futex, lập lịch, bộ nhớ ảo, hệ thống tệp |
| UW-Madison CS 537 | https://pages.cs.wisc.edu/~remzi/Classes/537/Spring2018/ | Thứ tự chủ đề theo OSTEP |
| OSTEP | https://pages.cs.wisc.edu/~remzi/OSTEP/ | Virtualization, Concurrency, Persistence |
| OSTEP homework | https://pages.cs.wisc.edu/~remzi/OSTEP/Homework/homework.html | Mô phỏng bộ lập lịch |
| OSTEP projects | https://github.com/remzi-arpacidusseau/ostep-projects | Mẫu project thực hành |
| ETH DDCA (Onur Mutlu) | https://safari.ethz.ch/digitaltechnik/spring2026/doku.php?id=schedule | Pipeline, out-of-order, dự đoán nhánh, SIMD, GPU, cache |
| ETH Computer Architecture | https://safari.ethz.ch/architecture/fall2025/doku.php?id=schedule | Memory wall, RowHammer, prefetch, memory ordering, bộ tăng tốc |
| Stanford CS107 | https://web.stanford.edu/class/cs107/ | Bộ nhớ C, heap, x86-64, tối ưu, bảo mật tràn bộ đệm |
| Stanford CS111 | https://web.stanford.edu/class/cs111/ | Hệ thống tệp, crash recovery, đồng bộ, lập lịch, bộ nhớ ảo |
| Nand2Tetris | https://www.nand2tetris.org/ | Đọc thêm tùy chọn |
| Brendan Gregg, Linux perf | https://www.brendangregg.com/linuxperf.html | Chương 15 |
| Brendan Gregg, Flame Graphs | https://www.brendangregg.com/flamegraphs.html | Lab 10 |
| Brendan Gregg, USE Method | https://www.brendangregg.com/usemethod.html | Tìm điểm nghẽn |
| Brendan Gregg, Systems Performance | https://www.brendangregg.com/systems-performance-2nd-edition-book.html | Sách tham khảo |
| Drepper, What Every Programmer Should Know About Memory | https://www.akkadia.org/drepper/cpumemory.pdf | Chương 05 |
| FlashAttention | https://arxiv.org/abs/2205.14135 | Ví dụ workload memory-bound |
| Spectre | https://spectreattack.com/spectre.pdf | Bài 16-02 |
| Meltdown | https://meltdownattack.com/meltdown.pdf | Bài 16-02 |
| RowHammer (Kim et al., ISCA 2014) | https://arxiv.org/abs/1406.6791 | Bài 16-03 |
| NVIDIA Mixed Precision Training | https://docs.nvidia.com/deeplearning/performance/mixed-precision-training/index.html | Bài 01-03, 04-03 |
| FP8 Formats for Deep Learning | https://arxiv.org/abs/1905.12322 | Bài 01-03 |
| safetensors | https://github.com/safetensors/safetensors | Bài 10-02 |
| CUDA Best Practices Guide | https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/ | Bài 10-05 |
| cgroup v2 | https://docs.kernel.org/admin-guide/cgroup-v2.html | Chương 14 |
| namespaces | https://man7.org/linux/man-pages/man7/namespaces.7.html | Bài 14-02 |
| Đặc tả RISC-V | https://riscv.org/specifications/ratified/ | Chương 02 |
| QEMU RISC-V | https://www.qemu.org/docs/master/system/target-riscv.html | Chương 11 |
| Compiler Explorer | https://godbolt.org/ | Chương 02, 03 |
| ThreadSanitizer | https://clang.llvm.org/docs/ThreadSanitizer.html | Chương 12 |
| Cachegrind | https://valgrind.org/docs/manual/cg-manual.html | Chương 05 |
| Inside the Computer (Ayan Sarkar) | https://ayan-1829.github.io/inside-the-computer/ | Cảm hứng giao diện khám phá `/explore/` |


## 6b. Trình khám phá phần cứng `/explore/` và minh họa tương tác (Phương án C)

Ngoài 17 chương bài học song ngữ, khóa học có hai lớp minh họa tương tác tự xây dựng hoàn toàn bằng HTML/CSS/JS/SVG thuần (không phụ thuộc thư viện ngoài, không sao chép mã hay hình từ nguồn tham khảo):

1. **Trang khám phá phóng to tiếng Việt (`/explore/`):** bố cục hai khung (khung trái là sơ đồ SVG có thể bấm phóng to sâu dần 4 cấp, khung phải giải thích ngắn theo 5 mục cố định: *Nó là gì?*, *Hoạt động ra sao?*, *Tại sao quan trọng?*, *Thông số thực tế*, *Liên kết bài học*). Gồm:
   - Cấp 0: Toàn bộ máy tính + chuỗi khởi động 9 bước (Chạy / Từng bước).
   - Cấp 1: Bo mạch chủ (Mainboard) kết nối CPU, RAM, GPU, SSD, chipset và xung nhịp.
   - Cấp 2: CPU (animation 7 bước + mô phỏng Fetch–Decode–Execute), GPU (SM, Tensor Core, HBM, luồng song song), RAM & Cache (DRAM cell + refresh, SRAM, cache line 64B, thang độ trễ), SSD (controller, DRAM buffer, NAND, đọc tuần tự vs ngẫu nhiên).
   - Cấp 3: 7 cổng logic kèm bảng chân trị sống, bộ cộng toàn phần (Full Adder) có chế độ chạy chậm, ALU 4-bit kèm cờ Z/C/V/N, thanh ghi 4-bit có nút xung Clock.
2. **Widget tương tác nhúng trong bài học (`interactives/chapterXX/`):** nhúng trực tiếp bằng `interactive-frame.html`, hỗ trợ tiếng Việt và tiếng Anh:
   - **Chương 01:** `interactives/chapter01/bit-float-explorer.html` — công tắc bit, endianness, bù hai 8-bit và tràn số, giải mã bit FP32/FP16/BF16.
   - **Chương 02:** bộ giả lập lệnh đơn giản, ALU, thanh ghi, barrel shifter (triển khai ở giai đoạn tiếp theo).
   - **Chương 03:** `interactives/chapter03/cpu-pipeline-stepper.html` — pipeline 5 tầng, data hazard (stall vs forwarding), control hazard (flush).
   - **Chương 04:** mô phỏng Roofline & Warp/Tensor Core (giai đoạn tiếp theo).
   - **Chương 05:** `interactives/chapter05/cache-line-explorer.html` — duyệt ma trận theo hàng vs theo cột trên lưới cache line, đếm hit/miss và chu kỳ.
   - **Chương 06, 07, 10, 13:** dịch địa chỉ bảng trang/TLB, ngắt & syscall, DRAM refresh/RowHammer, so sánh đọc tuần tự vs ngẫu nhiên trên SSD/HDD (giai đoạn tiếp theo).

## 7. Lộ trình triển khai

1. **Dựng khung.** Cấu hình, \`PLAN.md\`, trang chủ, trang chương 00–16 VI/EN, trang tham khảo; Cloudflare Pages, D1 \`LOGINS_DB\`, secret Mezon, secret GitHub Actions; đăng ký Redirect URI \`https://computer-architecture-self-learning.pages.dev/auth/callback\` trên ứng dụng Mezon.
2. **Phần I** (Chương 00–02) và Lab 01–02.
3. **Phần II–III** (Chương 03–06) và Lab 03.
4. **Phần IV–V** (Chương 07–11) và Lab 04–07.
5. **Phần VI–VII** (Chương 12–13) và Lab 08–09.
6. **Phần VIII** (Chương 14–16), Lab 10, trang tham khảo.
7. **Rà soát toàn bộ.**

**Kiểm tra ở mỗi giai đoạn.**

- \`tools/check_latex.py\` trên toàn bộ nguồn.
- Build Jekyll với cả hai file cấu hình.
- Kiểm tra \`_site\`: không có thời gian đọc, mục lục tự sinh, dòng phiên bản, link GitHub hay chữ tiến độ.
- Chạy thật mọi đoạn mã C và lệnh trong Docker \`ca-os-lab\`, đưa kết quả đo thật vào bài.
- Bản VI và EN khớp \`chapter\` và \`order\`; link nội bộ không bị 404.
- Sau khi push, kiểm tra workflow deploy và các trang trên site trả về HTTP 200.
