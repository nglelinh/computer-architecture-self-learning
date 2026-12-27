/* Toàn bộ dữ liệu 4 cấp (song ngữ VI/EN) cho /explore/ — tự biên soạn hoàn toàn */
window.EXPLORE_CHAPTERS = {
  "00": { vi: "Chương 00: Công cụ và quan sát hệ thống", en: "Chapter 00: Tools & System Observation" },
  "01": { vi: "Chương 01: Biểu diễn dữ liệu", en: "Chapter 01: Data Representation" },
  "02": { vi: "Chương 02: Mã máy và assembly", en: "Chapter 02: Machine Code & Assembly" },
  "03": { vi: "Chương 03: Pipeline và dự đoán nhánh", en: "Chapter 03: Pipelining & Branch Prediction" },
  "04": { vi: "Chương 04: GPU và bộ tăng tốc", en: "Chapter 04: GPUs & Accelerators" },
  "05": { vi: "Chương 05: Cache và phân cấp bộ nhớ", en: "Chapter 05: Caches & Memory Hierarchy" },
  "06": { vi: "Chương 06: Bộ nhớ ảo (phần cứng)", en: "Chapter 06: Virtual Memory (Hardware)" },
  "07": { vi: "Chương 07: Ngoại lệ, ngắt và syscall", en: "Chapter 07: Exceptions, Interrupts & Syscalls" },
  "08": { vi: "Chương 08: Tiến trình", en: "Chapter 08: Processes" },
  "09": { vi: "Chương 09: Lập lịch CPU", en: "Chapter 09: CPU Scheduling" },
  "10": { vi: "Chương 10: Bộ nhớ ảo (hệ điều hành)", en: "Chapter 10: Virtual Memory (OS)" },
  "11": { vi: "Chương 11: Bên trong kernel xv6", en: "Chapter 11: Inside the xv6 Kernel" },
  "12": { vi: "Chương 12: Luồng và đồng bộ", en: "Chapter 12: Threads & Synchronization" },
  "13": { vi: "Chương 13: Lưu trữ và hệ thống tệp", en: "Chapter 13: Storage & File Systems" },
  "14": { vi: "Chương 14: Ảo hóa và container", en: "Chapter 14: Virtualization & Containers" },
  "15": { vi: "Chương 15: Đo và phân tích hiệu năng", en: "Chapter 15: Performance Profiling" },
  "16": { vi: "Chương 16: Bảo mật hệ thống", en: "Chapter 16: Systems Security" }
};

(function () {
  const N = {};
  function add(id, cfg) {
    cfg.id = id;
    N[id] = cfg;
  }

  /* ==================== LEVEL 1: COMPUTER ==================== */
  add("computer", {
    parent: null, level: 1, scene: "computer",
    title: { vi: "Toàn bộ máy tính", en: "Computer" },
    lead: {
      vi: "Một máy tính để bàn hoàn chỉnh gồm thùng máy chứa linh kiện xử lý và 10 thiết bị vào/ra kết nối xung quanh.",
      en: "A complete desktop computer: the system unit (tower) holding processing hardware and 10 connected input/output devices."
    },
    children: ["cpu", "motherboard", "ram", "gpu", "storage", "psu", "cooling", "io",
      "monitor", "speakers", "printer", "keyboard", "mouse", "webcam", "mic", "gamepad", "joystick", "power-button"],
    what: {
      vi: "Bên trong thùng máy có bo mạch chủ, CPU, RAM, GPU, ổ lưu trữ, bộ nguồn và hệ thống tản nhiệt. Bên ngoài là màn hình, loa, máy in, bàn phím, chuột, webcam, micrô, tay cầm và nút nguồn.",
      en: "Inside the case sit the motherboard, CPU, RAM, GPU, storage, power supply and cooling. Outside are the monitor, speakers, printer, keyboard, mouse, webcam, microphone, game controllers and power button."
    },
    how: {
      vi: "Khi bấm nút nguồn, bộ nguồn cấp điện ổn định, bo mạch chủ khởi động CPU chạy firmware UEFI/BIOS, kiểm tra phần cứng rồi nạp hệ điều hành từ ổ lưu trữ vào RAM để chạy chương trình.",
      en: "Pressing the power button wakes the power supply, the motherboard releases the CPU to run UEFI/BIOS firmware, checks hardware, and loads the operating system from storage into RAM."
    },
    why: {
      vi: "Quan sát đầy đủ toàn bộ máy tính giúp xác định chính xác điểm nghẽn nằm ở tính toán (CPU/GPU), bộ nhớ (RAM/Cache), lưu trữ (SSD/HDD) hay giao tiếp vào/ra.",
      en: "Seeing the whole machine helps locate whether a bottleneck sits in compute (CPU/GPU), memory (RAM/Cache), storage (SSD/HDD) or I/O."
    },
    examples: [
      { vi: "Máy tính để bàn & máy trạm", en: "Desktop PCs & workstations" },
      { vi: "Máy chủ trung tâm dữ liệu (Rack server)", en: "Data-center rack servers" },
      { vi: "Máy tính xách tay (tích hợp gọn trên một bo mạch)", en: "Laptops (integrated on one board)" }
    ],
    specs: [
      ["Thành phần tính toán / Compute", "CPU đa nhân + GPU song song"],
      ["Bộ nhớ làm việc / Working memory", "RAM DDR4/DDR5 (16–128 GB)"],
      ["Lưu trữ bền vững / Storage", "SSD NVMe / HDD (512 GB – nhiều TB)"],
      ["Thang độ trễ / Latency range", "L1 (~1 ns) → RAM (~100 ns) → NVMe (~100 µs)"]
    ],
    rel: ["motherboard", "cpu", "ram", "gpu", "storage", "psu"],
    fact: {
      vi: "Một máy tính để bàn hiện đại thực hiện nhiều phép tính trong một giây hơn toàn bộ máy tính trên Trái Đất cộng lại vào thập niên 1960.",
      en: "A single modern desktop computer executes more calculations in one second than all computers on Earth combined in the 1960s."
    },
    chapters: ["00", "07", "15"]
  });

  /* ==================== LEVEL 2: TOWER HARDWARE (8) ==================== */
  add("motherboard", {
    parent: "computer", level: 2, scene: "motherboard",
    title: { vi: "Bo mạch chủ (Mainboard)", en: "Motherboard" },
    lead: {
      vi: "Bảng mạch nhiều lớp nối liền CPU, RAM, GPU, ổ lưu trữ, nguồn điện và toàn bộ cổng ngoại vi.",
      en: "A multi-layer circuit board connecting the CPU, RAM, GPU, storage, power delivery and peripheral ports."
    },
    children: ["cpu-socket", "ram-slots", "pcie", "chipset", "vrm", "bios", "cmos", "atx-power", "sata-ports", "rear-io", "fan-header"],
    what: {
      vi: "Bo mạch chủ chứa đế cắm CPU, khe RAM, khe PCIe cho card đồ họa, khe M.2 và cổng SATA cho ổ lưu trữ, chipset điều phối thiết bị, mạch ổn áp VRM, chip Flash UEFI và pin CMOS.",
      en: "It holds the CPU socket, RAM slots, PCIe slots, M.2/SATA connectors, chipset, voltage regulators (VRM), UEFI flash chip and CMOS battery."
    },
    how: {
      vi: "Các đường dây đồng đi thẳng từ CPU tới RAM và khe PCIe chính để đạt băng thông cao nhất. Chipset gom các giao tiếp tốc độ thấp hơn (USB, mạng, âm thanh, SATA) rồi chuyển về CPU.",
      en: "Copper traces wire the CPU directly to RAM and the primary PCIe slot for maximum bandwidth. The chipset aggregates slower interfaces (USB, Ethernet, audio, SATA)."
    },
    why: {
      vi: "Số kênh RAM và thế hệ PCIe trên bo mạch chủ quy định tốc độ truyền dữ liệu giữa CPU, RAM và GPU khi nạp dữ liệu huấn luyện hoặc đọc tập tin lớn.",
      en: "Memory channels and PCIe generation determine CPU–RAM–GPU transfer bandwidth when loading datasets or large model weights."
    },
    specs: [
      ["Lớp mạch in / PCB layers", "6 đến 12 lớp dây đồng"],
      ["Khe PCIe x16 (Gen 4/5)", "32–64 GB/s mỗi chiều"],
      ["Kênh RAM / Memory channels", "2–8 kênh DDR4/DDR5"]
    ],
    rel: ["cpu", "ram", "gpu", "storage", "psu"],
    fact: {
      vi: "Các đường dây đồng nối CPU với khe RAM thường có đoạn ngoằn ngoèo hình zic-zac để mọi dây dài bằng nhau từng milimét, giúp tín hiệu tới đích cùng một lúc.",
      en: "Serpentine zig-zag copper traces on a motherboard equalize wire lengths to the millimeter so parallel signals arrive simultaneously."
    },
    chapters: ["00", "10"]
  });

  add("cpu", {
    parent: "computer", level: 2, scene: "cpu",
    title: { vi: "CPU — Bộ xử lý trung tâm", en: "CPU (Central Processing Unit)" },
    lead: {
      vi: "Con chip thực thi hàng tỷ lệnh mỗi giây qua chu trình nạp lệnh, giải mã, tính toán và ghi kết quả.",
      en: "The main processor executing billions of instructions per second through fetch, decode, execute and writeback."
    },
    children: ["control-unit", "decoder", "alu", "registers", "cache", "clock", "bus-interface", "i8086"],
    chips: ["ic-8086", "ic-z80", "ic-6502"],
    what: {
      vi: "Mỗi nhân CPU gồm khối điều khiển (Control Unit), bộ giải mã lệnh, tập thanh ghi, khối tính toán ALU, bộ nhớ đệm L1/L2, bộ tạo/nhận xung nhịp và giao diện bus.",
      en: "Each CPU core contains a control unit, instruction decoder, register file, ALU, L1/L2 caches, clock distribution and bus interface."
    },
    how: {
      vi: "Mỗi lần xung nhịp bật từ 0 lên 1 (cạnh lên), mọi thanh ghi trong nhân CPU cùng chốt dữ liệu mới một lượt để bước sang chu kỳ tiếp theo. Các tầng pipeline chạy gối đầu nhiều lệnh cùng lúc.",
      en: "On each rising clock edge, all registers in the core latch new state together to advance to the next cycle, while pipelining overlaps multiple instructions."
    },
    why: {
      vi: "Hiểu đường đi của lệnh, hazard dữ liệu và dự đoán nhánh giải thích vì sao hai đoạn mã C có cùng độ phức tạp thuật toán lại chênh lệch tốc độ rất lớn.",
      en: "Understanding instruction flow, data hazards and branch prediction explains why two C loops with identical big-O complexity can differ dramatically in speed."
    },
    examples: [
      { vi: "Intel Core / Xeon (x86-64)", en: "Intel Core / Xeon (x86-64)" },
      { vi: "AMD Ryzen / EPYC (x86-64)", en: "AMD Ryzen / EPYC (x86-64)" },
      { vi: "Apple M-series (ARM64) & nhân RISC-V", en: "Apple M-series (ARM64) & RISC-V cores" }
    ],
    specs: [
      ["Xung nhịp / Clock", "3–5,5 GHz (0,18–0,33 ns mỗi chu kỳ)"],
      ["Số nhân / Cores", "6–24 nhân (máy bàn), tới 128+ nhân (máy chủ)"],
      ["Độ trễ ALU / ALU latency", "1 chu kỳ xung nhịp"]
    ],
    rel: ["alu", "control-unit", "registers", "cache", "i8086"],
    fact: {
      vi: "Ở xung nhịp 5 GHz, một chu kỳ chỉ dài 0,2 nano giây — trong khoảng thời gian đó, ánh sáng chỉ đi được khoảng 6 cm.",
      en: "At 5 GHz, a single clock cycle lasts 0.2 nanoseconds — in that time, light travels only about 6 centimeters."
    },
    chapters: ["02", "03"]
  });

  add("ram", {
    parent: "computer", level: 2, scene: "ram",
    title: { vi: "RAM — Bộ nhớ chính", en: "RAM (Main Memory)" },
    lead: {
      vi: "Bộ nhớ làm việc lưu chương trình và dữ liệu đang chạy; nhanh hơn SSD hàng nghìn lần nhưng mất dữ liệu khi tắt điện.",
      en: "Working memory holding running programs and active data; orders of magnitude faster than SSDs, but volatile when power is lost."
    },
    children: ["dram", "memory-cells", "sram", "spd"],
    what: {
      vi: "Thanh RAM gắn trên bo mạch chủ chứa nhiều chip DRAM (Dynamic RAM), kèm chip SPD nhỏ lưu thông số thời gian và tần số để UEFI tự cấu hình.",
      en: "A RAM stick holds multiple DRAM chips plus a small SPD chip storing timing parameters so firmware can configure it automatically."
    },
    how: {
      vi: "Mỗi bit trong DRAM lưu bằng điện tích trên một tụ điện siêu nhỏ. Khi CPU yêu cầu dữ liệu bị trượt khỏi Cache, bộ điều khiển mở hàng nhớ DRAM và chuyển trọn một cache line 64 byte lên CPU.",
      en: "Each DRAM bit stores electric charge in a tiny capacitor. On a cache miss, the memory controller opens a DRAM row and streams a full 64-byte cache line up to the CPU."
    },
    why: {
      vi: "Khoảng cách độ trễ giữa nhân CPU (~0,3 ns) và RAM (~100 ns) là nút cổ chai lớn nhất của hệ thống máy tính hiện đại.",
      en: "The latency gap between a CPU core (~0.3 ns) and main DRAM (~100 ns) is one of the defining bottlenecks in modern computing."
    },
    specs: [
      ["Độ trễ truy cập / Latency", "~80–100 ns"],
      ["Băng thông DDR5 / Bandwidth", "50–100 GB/s (máy bàn), 300+ GB/s (máy chủ)"],
      ["Chu kỳ làm tươi / Refresh", "Mỗi 64 ms (hoặc 32 ms ở nhiệt độ cao)"]
    ],
    rel: ["dram", "memory-cells", "sram", "cache"],
    fact: {
      vi: "Vì tụ điện trong DRAM rò điện liên tục, bộ điều khiển bộ nhớ phải đọc và nạp lại điện tích cho toàn bộ các hàng nhớ hàng chục lần mỗi giây.",
      en: "Because DRAM capacitors leak charge continuously, the memory controller must refresh every row dozens of times per second."
    },
    chapters: ["05", "06", "10", "16"]
  });

  add("gpu", {
    parent: "computer", level: 2, scene: "gpu",
    title: { vi: "GPU — Bộ xử lý đồ họa & AI", en: "GPU (Graphics Processing Unit)" },
    lead: {
      vi: "Bộ xử lý tối ưu cho thông lượng song song cực lớn với hàng nghìn nhân tính toán, Tensor Core và bộ nhớ HBM/GDDR băng thông rộng.",
      en: "A throughput-oriented processor packing thousands of parallel compute lanes, Tensor Cores and wide-bandwidth HBM/GDDR memory."
    },
    children: ["compute-units", "fma", "tensor-cores", "vram", "memory-controller", "display-outputs"],
    what: {
      vi: "Một card GPU gồm chip xử lý chính (chứa hàng chục khối Streaming Multiprocessor — SM, bộ nhớ đệm L2), các chip nhớ VRAM/HBM tốc độ cao, bộ điều khiển bộ nhớ, mạch nguồn và cổng xuất màn hình.",
      en: "A graphics card houses the GPU die (dozens of Streaming Multiprocessors and shared L2 cache), high-speed VRAM/HBM chips, memory controllers, power delivery and display outputs."
    },
    how: {
      vi: "Thay vì tối ưu độ trễ cho một luồng duy nhất như CPU, GPU gom 32 luồng thành một Warp chạy cùng lệnh (SIMT) và chuyển đổi tức thì giữa các Warp để che thời gian chờ bộ nhớ.",
      en: "Rather than minimizing single-thread latency like a CPU, a GPU executes 32-thread warps in lockstep (SIMT) and hides memory latency by rapidly switching between resident warps."
    },
    why: {
      vi: "Huấn luyện và suy luận mô hình ngôn ngữ lớn (LLM) dựa vào hàng triệu phép nhân ma trận độc lập — đúng thế mạnh của Tensor Core và băng thông HBM trên GPU.",
      en: "Training and serving LLMs rely on massive matrix multiplications that directly exploit GPU Tensor Cores and HBM bandwidth."
    },
    specs: [
      ["Mô hình thực thi / Execution", "SIMT (Warp 32 luồng)"],
      ["Băng thông VRAM/HBM", "500 GB/s (GDDR) đến 3,35 TB/s (HBM3)"],
      ["Độ chính xác AI / Precision", "FP32, TF32, BF16, FP16, FP8, INT8"]
    ],
    rel: ["compute-units", "tensor-cores", "vram", "memory-controller"],
    fact: {
      vi: "Một GPU trung tâm dữ liệu hiện đại có băng thông bộ nhớ gấp khoảng 30 lần RAM của một máy tính để bàn thông thường.",
      en: "A modern data-center GPU delivers roughly 30 times the memory bandwidth of a standard desktop PC."
    },
    chapters: ["04", "01"]
  });

  add("storage", {
    parent: "computer", level: 2, scene: "storage",
    title: { vi: "Lưu trữ bền vững (SSD & HDD)", en: "Storage (SSD & HDD)" },
    lead: {
      vi: "Nơi lưu giữ hệ điều hành, chương trình, tập dữ liệu và tệp người dùng mà không bị mất khi tắt điện.",
      en: "Non-volatile storage keeping the operating system, programs, datasets and user files across power cycles."
    },
    children: ["ssd", "hdd"],
    what: {
      vi: "Hai công nghệ phổ biến nhất là ổ thể rắn SSD (dùng chip NAND Flash, không có bộ phận chuyển động) và ổ cứng cơ HDD (dùng đĩa từ quay tốc độ cao và đầu đọc cơ học).",
      en: "The two main technologies are Solid-State Drives (NAND flash chips with no moving parts) and Hard Disk Drives (spinning magnetic platters with a mechanical read/write head)."
    },
    how: {
      vi: "Hệ điều hành đọc ghi theo từng khối (block 4 KB) và dùng bộ nhớ đệm Page Cache trong RAM để giảm số lần chạm trực tiếp xuống ổ đĩa.",
      en: "The operating system reads and writes fixed 4 KB blocks and caches frequently accessed data in RAM (the page cache) to avoid slow disk accesses."
    },
    why: {
      vi: "Hiểu sự khác biệt giữa đọc tuần tự và đọc ngẫu nhiên trên SSD/HDD cùng cơ chế fsync giúp thiết kế hệ thống tệp và lưu checkpoint an toàn, nhanh chóng.",
      en: "Knowing sequential vs. random I/O behavior on SSDs and HDDs—plus fsync durability—is essential for fast, crash-safe storage."
    },
    specs: [
      ["Độ trễ SSD NVMe", "20–100 µs · đọc tuần tự 5–14 GB/s"],
      ["Độ trễ HDD cơ học", "5–12 ms · đọc tuần tự ~150–250 MB/s"]
    ],
    rel: ["ssd", "hdd", "ram"],
    fact: {
      vi: "Đọc một trang từ SSD NVMe nhanh hơn ổ cứng cơ HDD khoảng 100 lần, nhưng vẫn chậm hơn truy cập RAM tới khoảng 1.000 lần.",
      en: "Reading a page from an NVMe SSD is ~100× faster than a spinning HDD, yet still ~1,000× slower than accessing DRAM."
    },
    chapters: ["13", "10"]
  });

  add("psu", {
    parent: "computer", level: 2, scene: "psu",
    title: { vi: "Bộ nguồn (PSU)", en: "Power Supply Unit (PSU)" },
    lead: {
      vi: "Biến đổi điện lưới xoay chiều 220 V AC thành các đường điện một chiều ổn định +12 V, +5 V, +3,3 V và nguồn chờ +5VSB.",
      en: "Converts wall AC mains power into tightly regulated DC rails (+12 V, +5 V, +3.3 V and +5VSB standby)."
    },
    children: ["rectifier", "filter-caps", "transformer", "voltage-reg"],
    what: {
      vi: "Bên trong bộ nguồn xung (SMPS) có mạch chỉnh lưu cầu đi-ốt, tụ lọc sơ cấp, biến áp chuyển mạch tần số cao, mạch ổn áp thứ cấp và mạch bảo vệ quá dòng/quá áp.",
      en: "A switched-mode power supply contains a bridge rectifier, primary filter capacitors, high-frequency switching transformer, secondary regulators and protection circuitry."
    },
    how: {
      vi: "Điện xoay chiều được chỉnh lưu thành một chiều, băm ở tần số hàng chục kHz qua biến áp nhỏ gọn để hạ áp, rồi lọc phẳng và hồi tiếp giữ điện áp ổn định trước khi cấp cho linh kiện.",
      en: "Mains AC is rectified to DC, switched at tens of kHz through a compact transformer, filtered, and feedback-regulated to hold tight DC rails."
    },
    why: {
      vi: "CPU và GPU hiện đại thay đổi công suất tiêu thụ đột ngột trong vài micro giây; nguồn không ổn định sẽ gây sụt áp và làm treo hoặc khởi động lại máy.",
      en: "Modern CPUs and GPUs experience huge load transients in microseconds; unstable rails cause crashes and spontaneous reboots."
    },
    specs: [
      ["Đường nguồn chính / Rails", "+12 V (CPU/GPU), +5 V, +3,3 V, +5VSB"],
      ["Hiệu suất / Efficiency", "85–94% (chuẩn 80 Plus Gold/Platinum)"],
      ["Công suất / Wattage", "500–1600 W (máy bàn & máy trạm GPU)"]
    ],
    rel: ["motherboard", "vrm", "power-button"],
    fact: {
      vi: "Ngay cả khi máy tính đã tắt (chưa rút phích cắm), bộ nguồn vẫn duy trì đường +5VSB để bo mạch chủ nhận biết khi bạn bấm nút nguồn hoặc đánh thức qua mạng.",
      en: "Even when a PC is turned off, the PSU keeps +5VSB live so the motherboard can detect the power button or Wake-on-LAN."
    },
    chapters: ["00"]
  });

  add("cooling", {
    parent: "computer", level: 2, scene: "cooling",
    title: { vi: "Hệ thống tản nhiệt (Cooling)", en: "Cooling System" },
    lead: {
      vi: "Dẫn hàng trăm watt nhiệt lượng ra khỏi chip silicon bằng keo tản nhiệt, ống dẫn nhiệt, lá nhôm và quạt gió.",
      en: "Moves hundreds of watts of heat away from silicon dies using thermal paste, heat pipes, heatsink fins and fans."
    },
    children: ["thermal-paste", "heat-pipes", "heatsink", "fan"],
    what: {
      vi: "Gồm lớp keo tản nhiệt lấp khe hở vi mô trên nắp CPU, đế đồng và các ống dẫn nhiệt chuyển pha, khối lá nhôm diện tích lớn và quạt đẩy khí nóng ra ngoài.",
      en: "Consists of thermal paste filling microscopic surface gaps, copper heat pipes, a high-surface-area fin stack and fans expelling warm air."
    },
    how: {
      vi: "Chất lỏng bên trong ống dẫn nhiệt bay hơi tại phần đế áp vào nắp CPU, di chuyển lên cụm lá tản nhiệt để ngưng tụ tỏa nhiệt, rồi chảy ngược lại nhờ bấc mao dẫn.",
      en: "Working fluid inside heat pipes vaporizes at the hot CPU base, travels to the cool fin stack to condense and release heat, and returns via capillary wicking."
    },
    why: {
      vi: "Khi nhiệt độ chạm ngưỡng (~95–100 °C), CPU và GPU tự động hạ xung nhịp (thermal throttling), làm kết quả đo hiệu năng biến động mạnh nếu không kiểm soát nhiệt.",
      en: "At ~95–100 °C, CPUs and GPUs throttle clock speeds, skewing benchmarks and slowing sustained training workloads."
    },
    specs: [
      ["Công suất tỏa nhiệt (TDP)", "65–250 W (CPU) · 200–700 W (GPU)"],
      ["Ngưỡng hạ xung / Throttle", "Khoảng 95–100 °C"]
    ],
    rel: ["cpu", "gpu", "fan-header"],
    fact: {
      vi: "Mật độ công suất nhiệt trên một nhân CPU hiện đại có thể cao hơn bề mặt của một bếp điện nóng đỏ.",
      en: "Heat flux per square centimeter on a modern CPU die can exceed that of a glowing stovetop burner."
    },
    chapters: ["15"]
  });

  add("io", {
    parent: "computer", level: 2, scene: "io",
    title: { vi: "Cổng vào/ra (I/O Ports)", en: "I/O Ports" },
    lead: {
      vi: "Cửa ngõ trao đổi dữ liệu giữa máy tính với màn hình, mạng, thiết bị ngoại vi và âm thanh: USB, HDMI/DP, Ethernet và Audio.",
      en: "External connectors linking the computer to displays, networks, peripherals and audio: USB, HDMI/DP, Ethernet and Audio."
    },
    children: ["usb", "video-out", "ethernet", "audio"],
    what: {
      vi: "Tập hợp các cổng cắm ở mặt sau bo mạch chủ và card đồ họa, nối qua bộ điều khiển chuyên dụng tới chipset hoặc trực tiếp tới CPU/GPU.",
      en: "Rear motherboard and GPU connectors wired through dedicated controllers to the chipset or directly to the CPU/GPU."
    },
    how: {
      vi: "Mỗi khi có gói tin mạng hoặc phím bấm tới cổng I/O, bộ điều khiển phát tín hiệu ngắt (interrupt) hoặc ghi dữ liệu thẳng vào RAM bằng DMA để CPU không phải chờ kiểm tra liên tục.",
      en: "When packets or keystrokes arrive, controllers raise hardware interrupts or write directly to RAM via DMA so the CPU doesn't waste cycles polling."
    },
    why: {
      vi: "Cơ chế ngắt phần cứng và DMA từ cổng I/O là nền tảng để hệ điều hành xử lý đa nhiệm và vào/ra tốc độ cao.",
      en: "Hardware interrupts and DMA from I/O controllers enable multitasking and high-throughput I/O in operating systems."
    },
    specs: [
      ["USB 3.2 / USB4", "5–40 Gbps"],
      ["Ethernet", "1 Gbps – 100 Gbps (máy chủ)"],
      ["HDMI 2.1 / DisplayPort 2.1", "48–80 Gbps"]
    ],
    rel: ["motherboard", "chipset", "keyboard", "monitor"],
    fact: {
      vi: "Chuẩn USB ra đời năm 1996 để thay thế hàng loạt cổng cồng kềnh khác nhau như PS/2, cổng nối tiếp RS-232 và cổng song song máy in.",
      en: "USB was introduced in 1996 to replace a tangle of separate connectors including PS/2, serial RS-232 and parallel printer ports."
    },
    chapters: ["07", "13"]
  });

  /* ==================== LEVEL 2: 10 CONNECTED I/O DEVICES ==================== */
  function addDevice(id, kind, titleVi, titleEn, leadVi, leadEn, whatVi, whatEn, howVi, howEn, whyVi, whyEn, specs, ch) {
    add(id, {
      parent: "computer", level: 2, device: kind, scene: id,
      title: { vi: titleVi, en: titleEn },
      lead: { vi: leadVi, en: leadEn },
      children: [],
      what: { vi: whatVi, en: whatEn },
      how: { vi: howVi, en: howEn },
      why: { vi: whyVi, en: whyEn },
      specs: specs,
      rel: ["io", "motherboard", "computer"],
      chapters: ch
    });
  }

  addDevice("monitor", "output", "Màn hình (Monitor)", "Monitor",
    "Nhận luồng tín hiệu ảnh số từ GPU và biến hàng triệu điểm ảnh thành hình ảnh chuyển động.",
    "Receives digital video streams from the GPU and turns millions of pixels into moving images.",
    "Màn hình gồm bảng mạch điều khiển giải mã HDMI/DisplayPort, mạch nguồn đèn nền, tấm nền LCD/OLED chứa hàng triệu điểm ảnh phụ Đỏ–Lục–Lam (RGB).",
    "Contains a display controller decoding HDMI/DisplayPort, power/backlight driver, and an LCD/OLED panel with millions of RGB sub-pixels.",
    "GPU quét bộ đệm khung hình (framebuffer) 60–240 lần mỗi giây, gửi dữ liệu điểm ảnh sang mạch điều khiển màn hình để điều chỉnh độ sáng từng điểm ảnh phụ.",
    "The GPU scans out its framebuffer 60–240 times per second, driving the monitor controller to set brightness across every RGB sub-pixel.",
    "Hiểu bộ đệm khung hình và đồng bộ dọc (VSync) giải thích hiện tượng xé hình và độ trễ hiển thị.",
    "Understanding framebuffers and VSync explains screen tearing and display latency.",
    [["Độ phân giải phổ biến", "1920×1080 đến 3840×2160 (4K)"], ["Tần số quét", "60–240 Hz"]], ["04", "07"]);

  addDevice("speakers", "output", "Loa (Speakers)", "Speakers",
    "Chuyển luồng số âm thanh thành điện áp tương tự rồi đẩy màng loa rung tạo sóng âm trong không khí.",
    "Converts digital audio samples into analog voltage to drive a voice coil and cone, creating sound waves.",
    "Gồm mạch chuyển đổi số–tương tự (DAC), mạch khuếch đại công suất, nam châm vĩnh cửu, cuộn dây âm thanh (voice coil) và màng loa.",
    "Contains a digital-to-analog converter (DAC), power amplifier, permanent magnet, voice coil and speaker cone.",
    "Các mẫu âm thanh PCM (thường 48.000 mẫu/giây) qua DAC thành điện áp biến thiên, được khuếch đại đi qua cuộn dây trong từ trường làm màng loa đẩy không khí rung động.",
    "PCM audio samples (typically 48 kHz) pass through a DAC and amplifier into a voice coil suspended in a magnetic field, moving the cone to push air.",
    "Minh họa trực tiếp chuỗi chuyển đổi số ↔ tương tự (DAC) và lấy mẫu tín hiệu theo thời gian thực.",
    "Illustrates digital-to-analog conversion (DAC) and real-time audio DMA streaming.",
    [["Tần số lấy mẫu", "44,1–96 kHz"], ["Độ sâu bit", "16–24 bit mỗi mẫu"]], ["01", "07"]);

  addDevice("printer", "output", "Máy in (Printer)", "Printer",
    "Biến dữ liệu trang tài liệu số thành các giọt mực siêu nhỏ hoặc hạt mực laser trên giấy.",
    "Turns digital page data into microscopic ink droplets or fused toner particles on paper.",
    "Gồm bo mạch xử lý ngôn ngữ trang, trục cuốn giấy, thanh trượt đầu phun (carriage) và hàng trăm vòi phun siêu nhỏ.",
    "Includes a page-processor board, paper feed rollers, sliding printhead carriage and hundreds of microscopic nozzles.",
    "Máy tính gửi dữ liệu trang qua USB/mạng; mạch điều khiển quay trục kéo giấy từng dòng trong khi đầu phun trượt ngang bắn các giọt mực cỡ picolít.",
    "The computer sends page data over USB/network; the controller advances the paper rollers line by line while the sliding printhead fires picoliter ink droplets.",
    "Ví dụ thực tế về bộ đệm (spooler) trong hệ điều hành để tách tốc độ CPU khỏi thiết bị cơ học chậm.",
    "A classic example of OS print spooling decoupling fast CPUs from slow mechanical devices.",
    [["Độ phân giải in", "600–4800 DPI"], ["Tốc độ", "10–40 trang/phút"]], ["07", "13"]);

  addDevice("keyboard", "input", "Bàn phím (Keyboard)", "Keyboard",
    "Quét ma trận hàng–cột công tắc phím và gửi mã phím (scan code) qua USB về máy tính.",
    "Scans a row-and-column switch matrix and sends key scan codes over USB to the computer.",
    "Bên trong có các công tắc phím nối thành lưới hàng–cột, vi điều khiển quét ma trận liên tục và chip giao tiếp USB HID.",
    "Contains switches wired in a row-column matrix, a microcontroller scanning the grid, and a USB HID interface.",
    "Khi bạn nhấn phím, công tắc đóng mạch nối một hàng với một cột; vi điều khiển xác định tọa độ phím, lọc nhiễu dội phím (debounce) rồi gửi gói tin USB kích hoạt ngắt bàn phím.",
    "Pressing a key closes a row-column intersection; the microcontroller identifies the coordinate, debounces it, and sends a USB HID report.",
    "Mỗi phím nhấn tạo ra một ngắt phần cứng đi vào hạt nhân hệ điều hành trước khi ứng dụng đọc được ký tự.",
    "Every keystroke triggers a hardware interrupt handled by the OS kernel before user space reads the character.",
    [["Tần số quét USB", "125–1000 Hz"], ["Giao thức", "USB HID (Scan code)"]], ["07"]);

  addDevice("mouse", "input", "Chuột (Mouse)", "Mouse",
    "Chụp hàng nghìn ảnh siêu nhỏ bề mặt bàn mỗi giây bằng cảm biến quang để tính độ dịch chuyển Δx, Δy.",
    "Captures thousands of tiny desk-surface images per second with an optical sensor to compute Δx, Δy movement.",
    "Gồm đèn LED/laser chiếu nghiêng bề mặt bàn, thấu kính hội tụ, cảm biến ảnh CMOS nhỏ, công tắc nút bấm, con lăn mã hóa quay và vi điều khiển USB.",
    "Contains an angled LED/laser, focusing lens, tiny CMOS image sensor, click switches, scroll encoder and USB microcontroller.",
    "Cảm biến so sánh hai khung ảnh liên tiếp để suy ra hướng và khoảng cách trượt, rồi đóng gói tọa độ (Δx, Δy) cùng trạng thái nút gửi về máy tính.",
    "The optical sensor correlates consecutive frames to compute displacement (Δx, Δy) and sends compact USB HID packets to the host.",
    "Minh họa cách phần cứng xử lý tín hiệu ngay tại thiết bị ngoại vi trước khi truyền dữ liệu gọn nhẹ về CPU.",
    "Shows edge signal processing inside a peripheral before sending compact delta packets to the CPU.",
    [["Độ nhạy", "800–26.000 DPI"], ["Tần số báo cáo", "125–1000 Hz"]], ["07"]);

  addDevice("webcam", "input", "Webcam", "Webcam",
    "Hội tụ ánh sáng qua thấu kính lên cảm biến CMOS triệu điểm ảnh và nén luồng video truyền qua USB.",
    "Focuses scene light through a lens onto a megapixel CMOS sensor and streams video over USB.",
    "Gồm cụm thấu kính, cảm biến ảnh CMOS với lưới lọc màu Bayer, chip xử lý tín hiệu ảnh (ISP) và giao tiếp USB Video Class.",
    "Consists of a lens assembly, CMOS image sensor with Bayer color filter, image signal processor (ISP) and USB video interface.",
    "Hàng triệu đi-ốt quang chuyển ánh sáng thành điện tích, ADC số hóa từng điểm ảnh, ISP cân bằng trắng/nén khung hình rồi truyền liên tục vào bộ nhớ hệ thống.",
    "Millions of photodiodes convert light to charge, ADCs digitize pixels, the ISP balances color and compresses frames, and USB streams them to memory.",
    "Cho thấy lượng dữ liệu lớn của ảnh số thô đòi hỏi nén phần cứng và truyền DMA.",
    "Demonstrates why high-bandwidth video requires hardware ISP compression and DMA transfers.",
    [["Độ phân giải", "720p – 4K"], ["Tốc độ khung hình", "30–60 fps"]], ["07", "13"]);

  addDevice("mic", "input", "Micrô (Microphone)", "Microphone",
    "Thu sóng âm làm rung màng chắn thành điện áp nhỏ, khuếch đại rồi số hóa bằng ADC gửi qua USB.",
    "Captures sound waves vibrating a diaphragm into a tiny voltage, amplifies it, and digitizes it via an ADC.",
    "Gồm màng thu âm (capsule), mạch tiền khuếch đại (preamp), bộ chuyển đổi tương tự–số (ADC) và giao tiếp USB Audio.",
    "Contains a diaphragm capsule, low-noise preamplifier, analog-to-digital converter (ADC) and USB audio interface.",
    "Áp suất không khí làm rung màng chắn tạo điện áp cỡ milivôn; preamp nâng biên độ và ADC lấy mẫu hàng chục nghìn lần mỗi giây thành chuỗi số nhị phân.",
    "Air pressure vibrates the diaphragm producing millivolt signals; the preamp boosts it and the ADC samples tens of thousands of times per second into binary numbers.",
    "Gắn trực tiếp với biểu diễn số nguyên có dấu/số thực và định lý lấy mẫu tín hiệu.",
    "Directly connects analog physical signals to binary integer/floating-point representation.",
    [["Tần số lấy mẫu ADC", "48 kHz"], ["Độ phân giải", "16–24 bit"]], ["01", "07"]);

  addDevice("gamepad", "input", "Tay cầm chơi game (Gamepad)", "Game Controller",
    "Đọc đồng thời các nút bấm, cần analog hai trục và nhận lệnh từ máy để kích hoạt mô-tơ rung phản hồi.",
    "Reads buttons and dual analog sticks while receiving host commands to drive rumble motors.",
    "Gồm hai cần analog (biến trở hoặc cảm biến Hall), các nút bấm, vi điều khiển USB/Bluetooth và hai mô-tơ gắn quả tạ lệch tâm tạo độ rung.",
    "Houses dual analog sticks (potentiometers or Hall sensors), buttons, a USB/Bluetooth MCU and eccentric-mass rumble motors.",
    "Vi điều khiển đọc điện áp từ cần analog qua ADC và trạng thái các nút gửi lên máy; ngược lại, trò chơi gửi gói tin điều khiển tốc độ mô-tơ rung.",
    "The MCU samples analog sticks via ADC plus button states for the host, while the game sends back motor-speed commands for haptic rumble.",
    "Ví dụ điển hình của giao tiếp hai chiều (cả Input lẫn Output) trên cùng một thiết bị ngoại vi.",
    "A clean example of bidirectional I/O (both input reports and output haptic commands) on one device.",
    [["Đầu vào", "2 cần analog + ~16 nút"], ["Phản hồi", "Mô-tơ rung hai chiều"]], ["07"]);

  addDevice("joystick", "input", "Cần điều khiển (Joystick)", "Joystick",
    "Đo góc nghiêng theo hai trục X–Y bằng chiết áp hoặc cảm biến Hall và chuyển đổi sang tọa độ số.",
    "Measures X–Y tilt angles using potentiometers or Hall-effect sensors and converts them to digital coordinates.",
    "Gồm tay cầm gắn khớp xoay hai trục, hai cảm biến góc X/Y, các nút cò bấm và vi điều khiển ADC + USB.",
    "Built from a two-axis gimbal stick, X/Y angle sensors, trigger buttons and an ADC + USB microcontroller.",
    "Nghiêng tay cầm làm thay đổi điện áp trên hai trục X và Y; bộ ADC chuyển điện áp thành số nguyên gửi đều đặn về máy tính.",
    "Tilting the stick varies X and Y voltages; an internal ADC digitizes both axes into coordinates reported over USB.",
    "Minh họa cách cảm biến cơ học tương tự được lượng tử hóa thành số nhị phân.",
    "Illustrates quantization of continuous mechanical angles into binary integers.",
    [["Trục đo", "2–3 trục analog (10–12 bit)"], ["Giao tiếp", "USB HID"]], ["01", "07"]);

  addDevice("power-button", "input", "Nút nguồn (Power Button)", "Power Button",
    "Không trực tiếp ngắt điện lưới 220 V — nút nguồn chỉ gửi tín hiệu logic xuống bo mạch chủ để kích hoạt hoặc tắt máy an toàn.",
    "Does not switch 220 V mains directly—it sends a low-voltage logic signal to the motherboard for safe startup or shutdown.",
    "Gồm công tắc nhấn nhả tức thời (momentary switch), đèn LED báo nguồn và dây cắm nối xuống chân PWR_SW trên bo mạch chủ.",
    "A momentary tactile switch, power LED, and header cable connected to the motherboard's PWR_SW pins.",
    "Khi bấm nút, mạch nguồn chờ +5VSB nhận tín hiệu kéo chân PS_ON# của bộ nguồn xuống thấp để bật các đường nguồn chính. Khi máy đang chạy, bấm nhẹ sẽ gửi sự kiện ACPI báo hệ điều hành tắt máy an toàn.",
    "Pressing it signals standby logic to pull the PSU's PS_ON# line low. While running, a short press raises an ACPI event so the OS shuts down cleanly.",
    "Giải thích vì sao tắt máy đúng cách qua hệ điều hành tránh mất dữ liệu trong bộ đệm hệ thống tệp.",
    "Explains why graceful ACPI shutdowns flush file-system caches and prevent corruption.",
    [["Điện áp tín hiệu", "3,3 V / 5 V standby"], ["Giữ cứng 4 giây", "Cưỡng bức ngắt nguồn"]], ["00", "13"]);

  /* ==================== LEVEL 3: CPU INTERNALS ==================== */
  add("control-unit", {
    parent: "cpu", level: 3, scene: "control-unit",
    title: { vi: "Khối điều khiển (Control Unit)", en: "Control Unit" },
    lead: {
      vi: "Nhạc trưởng của CPU: điều phối vòng lặp Fetch → Decode → Execute → Writeback và phát tín hiệu điều khiển tới từng khối.",
      en: "The CPU's coordinator: drives the Fetch → Decode → Execute → Writeback loop and asserts control signals across the datapath."
    },
    children: [],
    what: {
      vi: "Khối điều khiển giữ bộ đếm chương trình (PC — Program Counter), thanh ghi lệnh hiện tại (IR) và mạch logic tạo tín hiệu điều khiển cho thanh ghi, ALU và bộ nhớ.",
      en: "Holds the Program Counter (PC), Instruction Register (IR) and control logic routing data between registers, ALU and memory."
    },
    how: {
      vi: "Mỗi lệnh đi qua 4 pha: nạp lệnh tại địa chỉ PC, giải mã opcode, kích hoạt ALU tính toán hoặc rẽ nhánh, rồi ghi kết quả và tăng PC sang lệnh tiếp theo.",
      en: "Each instruction steps through fetching from PC, decoding the opcode, executing in the ALU or branching, and writing back while advancing PC."
    },
    why: {
      vi: "Hiểu chu trình điều khiển giúp giải thích trực tiếp pipeline 5 tầng, hazard điều khiển khi rẽ nhánh và cơ chế trap vào hệ điều hành.",
      en: "Understanding the control cycle directly prepares you for 5-stage pipelining, control hazards and OS traps."
    },
    specs: [["Thanh ghi điều khiển", "PC (Program Counter), IR (Instruction Register)"], ["Chu trình cơ bản", "Fetch → Decode → Execute → Writeback"]],
    rel: ["cpu", "decoder", "alu", "registers"],
    chapters: ["02", "03"]
  });

  add("decoder", {
    parent: "cpu", level: 3, scene: "detail",
    title: { vi: "Bộ giải mã lệnh (Instruction Decoder)", en: "Instruction Decoder" },
    lead: {
      vi: "Tách chuỗi bit của lệnh máy (opcode, thanh ghi nguồn/đích, hằng số) thành các dây tín hiệu điều khiển phần cứng.",
      en: "Splits raw instruction bits (opcode, source/destination registers, immediates) into hardware control lines."
    },
    children: [],
    chips: ["ic-74138"],
    what: {
      vi: "Mạch logic tổ hợp đọc mã nhị phân 32-bit (RISC-V) hoặc độ dài biến thiên (x86-64) và bật đúng các đường chọn cho ALU, bộ đa hợp và tập thanh ghi.",
      en: "Combinational logic reading 32-bit fixed (RISC-V) or variable-length (x86-64) encodings to drive ALU, mux and register-file select lines."
    },
    how: {
      vi: "Ví dụ với lệnh ADD x1, x2, x3: bộ giải mã đưa số 2 và 3 vào cổng đọc thanh ghi, chọn phép ADD trên ALU và bật ghi cho thanh ghi x1.",
      en: "For ADD x1, x2, x3, it routes register indices 2 and 3 to read ports, selects ADD on the ALU, and enables writeback to x1."
    },
    why: {
      vi: "Tập lệnh RISC có chiều dài cố định giúp bộ giải mã nhỏ gọn và chạy song song nhiều lệnh mỗi chu kỳ dễ hơn CISC.",
      en: "Fixed-width RISC encodings keep decoders compact and simplify wide superscalar decoding compared to variable-length CISC."
    },
    specs: [["RISC-V RV64I", "Độ dài cố định 32 bit"], ["x86-64", "Độ dài biến thiên 1–15 byte"]],
    rel: ["control-unit", "alu", "i8086"],
    chapters: ["02", "03"]
  });

  add("alu", {
    parent: "cpu", level: 3, scene: "alu",
    title: { vi: "ALU — Khối số học và logic", en: "ALU (Arithmetic Logic Unit)" },
    lead: {
      vi: "Thực hiện mọi phép cộng, trừ, logic bit, dịch bit và so sánh trên toán hạng A, B, đồng thời xuất 4 cờ trạng thái Z, C, V, N.",
      en: "Computes arithmetic, bitwise logic, shifts and comparisons on operands A and B while producing status flags Z, C, V, N."
    },
    children: ["arithmetic-unit", "logic-unit", "shifter", "comparator", "multiplexer"],
    chips: ["ic-74181"],
    what: {
      vi: "ALU chứa song song khối số học (cộng/trừ), khối logic (AND/OR/XOR), bộ dịch bit và bộ so sánh, nối qua một bộ đa hợp chọn kết quả tương ứng với mã phép toán.",
      en: "Combines arithmetic, logic, shift and comparison blocks feeding a result multiplexer controlled by the operation code."
    },
    how: {
      vi: "Bấm từng bit của A và B rồi chọn phép toán để xem kết quả 4-bit (không dấu và bù hai) cùng 4 cờ Zero, Carry, Overflow, Negative cập nhật tức thì.",
      en: "Toggle bits of A and B and pick an operation to inspect the 4-bit unsigned/signed result and live Z, C, V, N flags."
    },
    why: {
      vi: "Các lệnh rẽ nhánh có điều kiện trong assembly dựa trực tiếp vào kết quả và các cờ trạng thái do ALU sinh ra.",
      en: "Conditional branch instructions in assembly directly test the result and status flags generated by the ALU."
    },
    specs: [["Mô phỏng", "4-bit (không dấu 0..15, bù hai -8..7)"], ["CPU hiện đại", "64-bit số nguyên + SIMD 128–512 bit"]],
    rel: ["arithmetic-unit", "logic-unit", "shifter", "comparator", "multiplexer"],
    chapters: ["01", "02"]
  });

  add("registers", {
    parent: "cpu", level: 3, scene: "registers",
    title: { vi: "Thanh ghi (Registers)", en: "Registers" },
    lead: {
      vi: "Vùng nhớ nhanh nhất nằm ngay trong nhân CPU, ghép từ các D Flip-Flop dùng chung xung Clock để chốt dữ liệu.",
      en: "The fastest storage inside the CPU core, built from D flip-flops sharing a common clock line."
    },
    children: ["d-flip-flop"],
    chips: ["ic-7474"],
    what: {
      vi: "Một thanh ghi n-bit gồm n mạch chốt D Flip-Flop đặt song song. CPU RISC-V có 32 thanh ghi 64-bit để giữ biến cục bộ và địa chỉ đang dùng.",
      en: "An n-bit register places n D flip-flops in parallel. RISC-V provides 32 general-purpose 64-bit registers for active variables and addresses."
    },
    how: {
      vi: "Thử đảo các công tắc đầu vào D3..D0: đầu ra Q chưa đổi. Chỉ khi xung nhịp bật từ 0 lên 1 (bấm Phát xung Clock), cả 4 Flip-Flop mới đồng loạt chốt giá trị mới sang Q.",
      en: "Flip input switches D3..D0: outputs Q hold their old value until a rising Clock edge latches all four bits simultaneously."
    },
    why: {
      vi: "Truy cập thanh ghi diễn ra ngay trong 1 chu kỳ (< 0,3 ns), nhanh hơn RAM khoảng 300 lần; trình biên dịch luôn cố giữ các biến thường xuyên dùng trong thanh ghi.",
      en: "Register access takes a fraction of a nanosecond (~300× faster than RAM), so compilers aggressively allocate frequent variables to registers."
    },
    specs: [["Độ trễ", "< 0,3 ns (trong cùng chu kỳ)"], ["Kiến trúc RISC-V", "32 thanh ghi × 64 bit (x0 luôn bằng 0)"]],
    rel: ["d-flip-flop", "cpu", "clock"],
    chapters: ["02", "03"]
  });

  add("cache", {
    parent: "cpu", level: 3, scene: "ram",
    title: { vi: "Bộ nhớ đệm Cache (L1 / L2 / L3)", en: "CPU Cache (L1 / L2 / L3)" },
    lead: {
      vi: "Các tầng bộ nhớ SRAM siêu nhanh đặt ngay bên trong nhân CPU để giữ bản sao của dữ liệu và lệnh hay dùng.",
      en: "Fast on-die SRAM tiers keeping copies of frequently accessed instructions and data right beside the CPU core."
    },
    children: ["cache-l1", "cache-l2", "cache-l3", "cache-tags"],
    what: {
      vi: "Chia thành 3 tầng: L1 nhỏ nhất và nhanh nhất (tách riêng L1-I cho lệnh, L1-D cho dữ liệu), L2 lớn hơn riêng mỗi nhân, và L3 dùng chung giữa các nhân.",
      en: "Organized in three tiers: tiny, ultra-fast split L1-I/L1-D per core, mid-sized private L2, and large shared L3."
    },
    how: {
      vi: "Mỗi lần đọc từ RAM, phần cứng nạp trọn một cache line 64 byte kèm thẻ địa chỉ (Tag). Nếu lần truy cập kế tiếp trùng Tag (Cache Hit), CPU nhận dữ liệu ngay không cần chờ RAM.",
      en: "Each miss fetches a 64-byte cache line along with its address Tag. Subsequent hits return data in just a few cycles."
    },
    why: {
      vi: "Tận dụng tốt cache line 64 byte (như duyệt ma trận theo hàng hoặc chia ô tiling) giúp chương trình nhanh hơn 5–10 lần.",
      en: "Cache-friendly memory patterns (row-major traversal, loop tiling) routinely deliver 5–10× speedups."
    },
    specs: [["L1 Cache", "32–64 KB · ~1 ns (~4 chu kỳ)"], ["L2 Cache", "256 KB–2 MB · ~4 ns"], ["L3 Cache", "16–96 MB · ~15 ns"]],
    rel: ["ram", "sram", "cache-tags"],
    chapters: ["05"]
  });

  add("clock", {
    parent: "cpu", level: 3, scene: "detail",
    title: { vi: "Xung nhịp đồng hồ (Clock)", en: "Clock" },
    lead: {
      vi: "Phát sóng vuông đều đặn hàng tỷ lần mỗi giây để mọi thanh ghi trong nhân CPU cùng chốt dữ liệu một lượt.",
      en: "Generates a steady square wave billions of times per second so all registers in the core latch state together."
    },
    children: [],
    chips: ["ic-555"],
    what: {
      vi: "Bắt đầu từ tinh thể thạch anh dao động ổn định (vài chục MHz), bộ nhân tần PLL bên trong CPU nâng lên vài GHz và phân phối qua cây xung nhịp (clock tree).",
      en: "A quartz crystal oscillator feeds an on-chip PLL that multiplies frequency into the GHz range across a balanced clock tree."
    },
    how: {
      vi: "Mỗi lần xung nhịp bật từ 0 lên 1 (cạnh lên), mọi thanh ghi trong nhân CPU cùng chốt dữ liệu mới một lượt để bước sang chu kỳ tiếp theo.",
      en: "Each time the clock rises from 0 to 1 (rising edge), every register in the core captures new data together to begin the next cycle."
    },
    why: {
      vi: "Tần số xung nhịp tối đa bị giới hạn bởi đường truyền tín hiệu chậm nhất giữa hai tầng thanh ghi (đường găng) và mức tiêu thụ điện năng.",
      en: "Maximum clock frequency is bounded by the slowest combinational path between registers (critical path) and power dissipation."
    },
    specs: [["Tần số CPU", "3–5,5 GHz"], ["Chu kỳ ở 4 GHz", "0,25 ns"]],
    rel: ["registers", "control-unit", "cpu"],
    chapters: ["03", "15"]
  });

  add("bus-interface", {
    parent: "cpu", level: 3, scene: "detail",
    title: { vi: "Giao diện Bus (Bus Interface)", en: "Bus Interface" },
    lead: {
      vi: "Cổng trao đổi địa chỉ, dữ liệu và tín hiệu điều khiển giữa nhân CPU với bộ nhớ chính và các thiết bị PCIe.",
      en: "Manages address, data and control transfers between the CPU core, main memory and PCIe devices."
    },
    children: [],
    chips: ["ic-74245"],
    what: {
      vi: "Gồm các bộ đệm địa chỉ, hàng đợi yêu cầu đọc/ghi bộ nhớ và bộ điều khiển giao thức truyền tốc độ cao ra ngoài chip CPU.",
      en: "Contains address buffers, load/store queues and high-speed link controllers bridging the core to external memory and I/O."
    },
    how: {
      vi: "Khi Cache L3 không có dữ liệu, giao diện bus phát địa chỉ vật lý ra bộ điều khiển DRAM và nhận về từng cụm 64 byte.",
      en: "On an L3 miss, it issues the physical address to the memory controller and streams back 64-byte cache lines."
    },
    why: {
      vi: "Băng thông bus và số lượng yêu cầu bộ nhớ song song quyết định tốc độ các bài toán bị giới hạn bởi bộ nhớ (memory-bound).",
      en: "Bus bandwidth and memory-level parallelism govern performance for memory-bound workloads."
    },
    specs: [["Độ rộng bus địa chỉ vật lý", "40–52 bit"], ["Đơn vị truyền", "Cache line 64 byte"]],
    rel: ["cpu", "cache", "ram"],
    chapters: ["05", "06"]
  });

  add("i8086", {
    parent: "cpu", level: 3, scene: "i8086",
    title: { vi: "Bộ giả lập Intel 8086", en: "Intel 8086 Emulator" },
    lead: {
      vi: "Chạy từng lệnh assembly 8086 thật: quan sát khối BIU/EU, chấm sáng chạy trên bus địa chỉ/dữ liệu, thanh ghi AX–DX, cờ và RAM cập nhật trực tiếp.",
      en: "Step through live 8086 assembly programs: watch BIU/EU blocks, glowing address/data bus transfers, AX–DX registers, flags and RAM update live."
    },
    children: [],
    chips: ["ic-8086"],
    what: {
      vi: "Intel 8086 chia làm hai khối chạy song song: BIU (Bus Interface Unit — nạp lệnh vào hàng đợi 6 byte và tính địa chỉ vật lý) và EU (Execution Unit — giải mã, đọc thanh ghi AX/BX/CX/DX và tính toán trong ALU).",
      en: "Intel 8086 splits into two cooperating units: the BIU (6-byte prefetch queue & address calculation) and the EU (decoder, AX/BX/CX/DX registers & 16-bit ALU)."
    },
    how: {
      vi: "Chọn một chương trình mẫu hoặc tự sửa mã assembly ở khung bên phải, rồi bấm Chạy (Play) hoặc Từng bước (Step) để xem từng lệnh đi qua bus, cập nhật thanh ghi, cờ ZF/CF/SF và bộ nhớ RAM.",
      en: "Pick a sample program or edit the assembly on the right, then click Play or Step to watch bus pulses, registers, flags and RAM update instruction by instruction."
    },
    why: {
      vi: "Chạy từng bước một CPU 16-bit hoàn chỉnh giúp thấy tận mắt cách mã assembly biến thành chuyển động dữ liệu giữa RAM, thanh ghi và ALU.",
      en: "Stepping a real 16-bit processor makes the connection between assembly instructions, bus traffic, registers and flags concrete."
    },
    specs: [["Độ rộng thanh ghi", "16 bit (AX, BX, CX, DX, SP, IP)"], ["Hàng đợi lệnh BIU", "6 byte"], ["Cờ trạng thái", "ZF, CF, SF, OF"]],
    rel: ["cpu", "alu", "control-unit", "registers"],
    chapters: ["02", "03"]
  });

  /* ==================== LEVEL 4: ALU SUB-UNITS & DIGITAL LOGIC ==================== */
  add("arithmetic-unit", {
    parent: "alu", level: 4, scene: "arithmetic-unit",
    title: { vi: "Khối số học (Arithmetic Unit)", en: "Arithmetic Unit" },
    lead: {
      vi: "Thực hiện cộng, trừ, cộng nhớ trước (carry lookahead) và nhân nhị phân từ các bộ cộng toàn phần.",
      en: "Performs binary addition, subtraction, carry-lookahead acceleration and multiplication from full adders."
    },
    children: ["adder", "subtractor", "carry-lookahead", "multiplier"],
    what: {
      vi: "Tập hợp các mạch số học cốt yếu bên trong ALU, khởi đầu từ bộ cộng toàn phần 1-bit ghép thành bộ cộng/trừ 64-bit và mạch nhân.",
      en: "The arithmetic circuits inside the ALU, built upward from 1-bit full adders to 64-bit adders, subtractors and multipliers."
    },
    how: {
      vi: "Phép trừ A − B được chuyển thành phép cộng A + (~B) + 1 nhờ biểu diễn số bù hai, dùng chung chính mạch cộng.",
      en: "Subtraction A − B is computed as A + (~B) + 1 in two's complement, reusing the same adder hardware."
    },
    why: {
      vi: "Hiểu cấu tạo mạch cộng/nhân giải thích vì sao phép cộng số nguyên tốn 1 chu kỳ trong khi phép nhân tốn 3–4 chu kỳ và phép chia tốn hàng chục chu kỳ.",
      en: "Explains why integer addition takes 1 cycle, multiplication takes ~3 cycles, and division takes dozens of cycles."
    },
    specs: [["Cộng/Trừ 64-bit", "1 chu kỳ"], ["Nhân 64-bit", "3–4 chu kỳ"]],
    rel: ["adder", "subtractor", "carry-lookahead", "multiplier"],
    chapters: ["01", "02"]
  });

  add("adder", {
    parent: "arithmetic-unit", level: 4, scene: "adder",
    title: { vi: "Bộ cộng toàn phần (Full Adder)", en: "Full Adder" },
    lead: {
      vi: "Cộng ba bit A, B và bit nhớ vào Cin thành bit tổng Sum và bit nhớ ra Cout bằng 2 cổng XOR, 2 cổng AND và 1 cổng OR.",
      en: "Adds three bits (A, B, Cin) into Sum and Carry-out using 2 XOR, 2 AND and 1 OR gate."
    },
    children: [],
    chips: ["ic-74283"],
    what: {
      vi: "Mạch tổ hợp cộng hai bit toán hạng cùng bit nhớ từ cột liền trước. Nối tiếp 64 bộ cộng toàn phần tạo thành bộ cộng 64-bit.",
      en: "A combinational circuit adding two operand bits plus carry-in from the previous column. Chaining 64 builds a 64-bit adder."
    },
    how: {
      vi: "Bấm công tắc A, B, Cin để xem tín hiệu lan truyền qua 3 tầng cổng: Sum sẵn sàng sau 2 tầng trễ, còn Cout sẵn sàng sau 3 tầng trễ. Bật chế độ Chậm để quan sát rõ từng tầng.",
      en: "Toggle A, B, Cin to watch signals propagate layer by layer: Sum settles after 2 gate delays, Cout after 3. Use Slow-mo to inspect each layer."
    },
    why: {
      vi: "Độ trễ lan truyền bit nhớ quyết định tốc độ phép cộng nhị phân và là động lực cho mạch cộng nhớ trước (carry lookahead).",
      en: "Carry propagation delay governs addition speed and motivates carry-lookahead logic."
    },
    specs: [["Biểu thức Sum", "A ⊕ B ⊕ Cin (2 tầng trễ)"], ["Biểu thức Cout", "(A·B) + Cin·(A ⊕ B) (3 tầng trễ)"]],
    rel: ["xor-gate", "and-gate", "carry-lookahead", "alu"],
    chapters: ["01"]
  });

  add("subtractor", {
    parent: "arithmetic-unit", level: 4, scene: "detail",
    title: { vi: "Bộ trừ bù hai (Subtractor)", en: "Two's Complement Subtractor" },
    lead: {
      vi: "Tính A − B bằng cách đảo mọi bit của B qua cổng XOR rồi đặt Cin = 1 đưa vào chính bộ cộng sẵn có.",
      en: "Computes A − B by inverting every bit of B with XOR gates and setting Cin = 1 into the existing adder."
    },
    children: [],
    what: {
      vi: "Nhờ biểu diễn bù hai, −B = (~B) + 1. Vì vậy phần cứng không cần mạch trừ riêng mà chỉ cần thêm dãy cổng XOR có điều khiển ở đầu vào B.",
      en: "In two's complement, −B = (~B) + 1, so hardware reuses the adder by placing controlled XOR inverters on input B."
    },
    how: {
      vi: "Khi tín hiệu SUB = 0, cổng XOR giữ nguyên B và Cin = 0 (tính A + B). Khi SUB = 1, cổng XOR đảo B thành ~B và đặt Cin = 1 (tính A − B).",
      en: "When SUB=0, XOR passes B unchanged with Cin=0 (A+B). When SUB=1, XOR flips B and sets Cin=1 (A−B)."
    },
    why: {
      vi: "Đây là lý do mọi máy tính hiện đại đều dùng số nguyên bù hai thay vì dấu-độ lớn hay bù một.",
      en: "This single-circuit unification is why virtually every computer uses two's complement for signed integers."
    },
    specs: [["Công thức", "A − B = A + (~B) + 1"], ["Phần cứng bổ sung", "1 cổng XOR cho mỗi bit B"]],
    rel: ["adder", "xor-gate", "alu"],
    chapters: ["01"]
  });

  add("carry-lookahead", {
    parent: "arithmetic-unit", level: 4, scene: "detail",
    title: { vi: "Mạch cộng nhớ trước (Carry Lookahead)", en: "Carry-Lookahead Adder" },
    lead: {
      vi: "Tính trước tất cả các bit nhớ song song bằng tín hiệu Tạo nhớ (G = A·B) và Truyền nhớ (P = A⊕B) thay vì chờ nối tiếp từng bit.",
      en: "Computes carries in parallel using Generate (G = A·B) and Propagate (P = A⊕B) signals instead of waiting for ripple carry."
    },
    children: [],
    chips: ["ic-74283"],
    what: {
      vi: "Trong bộ cộng nối tiếp (ripple-carry) 64-bit, bit cao nhất phải chờ bit nhớ đi qua cả 63 cột trước. Carry Lookahead tính thẳng bit nhớ theo cây lôgarit.",
      en: "In a 64-bit ripple-carry adder, the MSB waits for 63 carries to ripple through. Carry-lookahead computes carries in logarithmic depth."
    },
    how: {
      vi: "Mỗi vị trí i sinh G_i = A_i·B_i (chắc chắn tạo nhớ) và P_i = A_i⊕B_i (truyền tiếp nhớ cũ), giúp tính C_{i+1} = G_i + P_i·C_i song song theo nhóm 4-bit.",
      en: "Each bit produces G_i = A_i·B_i and P_i = A_i⊕B_i so carries resolve in parallel across 4-bit groups."
    },
    why: {
      vi: "Giảm độ trễ phép cộng 64-bit từ O(n) xuống O(log n), cho phép CPU chạy ở xung nhịp nhiều GHz.",
      en: "Cuts 64-bit addition latency from O(n) to O(log n), enabling multi-GHz clock speeds."
    },
    specs: [["Độ trễ Ripple-Carry", "O(n) tầng cổng"], ["Độ trễ Carry-Lookahead", "O(log n) tầng cổng"]],
    rel: ["adder", "arithmetic-unit"],
    chapters: ["01", "03"]
  });

  add("multiplier", {
    parent: "arithmetic-unit", level: 4, scene: "detail",
    title: { vi: "Bộ nhân nhị phân (Multiplier)", en: "Binary Multiplier" },
    lead: {
      vi: "Tạo các tích riêng bằng cổng AND rồi cộng dồn song song qua cây cộng (Wallace/Dadda tree).",
      en: "Forms partial products with AND gates and sums them in parallel using a reduction tree (Wallace/Dadda)."
    },
    children: [],
    what: {
      vi: "Nhân hai số nhị phân giống đặt tính nhân thập phân nhưng đơn giản hơn: mỗi hàng chỉ là số A dịch trái (nếu bit của B bằng 1) hoặc bằng 0.",
      en: "Binary multiplication mirrors long multiplication: each row is either A shifted left (when a bit of B is 1) or zero."
    },
    how: {
      vi: "Mảng cổng AND tạo đồng thời toàn bộ tích riêng, sau đó cây bộ cộng lưu nhớ (Carry-Save Adder) nén dần về còn 2 hàng rồi cộng dứt điểm bằng 1 bộ cộng nhanh.",
      en: "An AND array builds all partial products at once, then a Carry-Save Adder tree reduces them to two rows for one final fast addition."
    },
    why: {
      vi: "Phép nhân–cộng tích lũy (FMA) là thao tác chiếm tỷ trọng lớn nhất trong đồ họa 3D và mạng nơ-ron sâu.",
      en: "Fused multiply-accumulate (FMA) dominates compute time in 3D graphics and deep neural networks."
    },
    specs: [["Độ trễ CPU", "~3 chu kỳ (pipeline hóa hoàn toàn)"], ["Ứng dụng lớn", "FMA & Tensor Core trên GPU"]],
    rel: ["adder", "fma", "tensor-cores"],
    chapters: ["01", "04"]
  });

  add("logic-unit", {
    parent: "alu", level: 4, scene: "logic-unit",
    title: { vi: "Khối logic — 7 cổng cơ bản", en: "Logic Unit (7 Basic Gates)" },
    lead: {
      vi: "Toàn bộ mạch số của CPU được lắp ghép từ 7 cổng logic cơ bản: AND, OR, NOT, NAND, NOR, XOR, XNOR.",
      en: "Every digital circuit in a CPU is built from seven basic logic gates: AND, OR, NOT, NAND, NOR, XOR and XNOR."
    },
    children: ["and-gate", "or-gate", "not-gate", "nand-gate", "nor-gate", "xor-gate", "xnor-gate"],
    what: {
      vi: "Khối logic thực hiện các phép toán từng bit độc lập (không có bit nhớ giữa các cột) và là nơi để bấm vào từng cổng thử công tắc cùng bảng chân trị sống.",
      en: "Performs independent bitwise operations with no carry between columns; click any gate to toggle its inputs and live truth table."
    },
    how: {
      vi: "Chọn bất kỳ cổng nào trên sơ đồ để mở trang mô phỏng tương tác riêng kèm sơ đồ chip vật lý họ 74xx tương ứng.",
      en: "Click any gate in the gallery to open its interactive switch simulator, live truth table and matching 74xx physical chip."
    },
    why: {
      vi: "Thao tác bit (bitmasking, cờ quyền truy cập, bảng băm, giải mã định dạng FP16/BF16) chạy trực tiếp trên khối logic này trong 1 chu kỳ.",
      en: "Bitmasking, permission flags, hashing and FP16/BF16 bit decoding all execute in 1 cycle on this logic unit."
    },
    specs: [["Số cổng cơ bản", "7 cổng"], ["Thời gian thực thi", "1 chu kỳ CPU"]],
    rel: ["and-gate", "nand-gate", "xor-gate", "alu"],
    chapters: ["01"]
  });

  const gateDefs = [
    ["and-gate", "AND", "ic-7408", "Y = A · B", "Cổng AND", "AND Gate",
      "Chỉ xuất mức 1 khi cả A và B cùng bằng 1.", "Outputs 1 only when both A and B are 1.",
      "Dùng để lọc bit (bitmask) và phát hiện điều kiện tạo nhớ trong bộ cộng.", "Used for bitmasking and carry-generate logic in adders.", 6],
    ["or-gate", "OR", "ic-7432", "Y = A + B", "Cổng OR", "OR Gate",
      "Xuất mức 1 khi ít nhất một trong hai đầu vào A hoặc B bằng 1.", "Outputs 1 when at least one input is 1.",
      "Dùng để bật cờ bit và gộp hai nhánh bit nhớ trong bộ cộng toàn phần.", "Used to set bit flags and combine carry branches in full adders.", 6],
    ["not-gate", "NOT", "ic-7404", "Y = ¬A", "Cổng NOT (Đảo)", "NOT Gate (Inverter)",
      "Đảo bit đầu vào: 0 thành 1 và 1 thành 0.", "Inverts the input bit: 0 becomes 1 and 1 becomes 0.",
      "Mạch CMOS đơn giản nhất (chỉ 2 transistor), dùng tạo bù một và tín hiệu đảo.", "The simplest CMOS gate (2 transistors), used for inversion and one's complement.", 2],
    ["nand-gate", "NAND", "ic-7400", "Y = ¬(A · B)", "Cổng NAND", "NAND Gate",
      "Chỉ xuất 0 khi cả hai đầu vào bằng 1; mọi trường hợp khác xuất 1.", "Outputs 0 only when both inputs are 1; 1 otherwise.",
      "Có tính đầy đủ hàm: chỉ cần cổng NAND có thể dựng lại toàn bộ CPU.", "Functionally complete: every other gate and an entire CPU can be built from NAND alone.", 4],
    ["nor-gate", "NOR", "ic-7402", "Y = ¬(A + B)", "Cổng NOR", "NOR Gate",
      "Chỉ xuất 1 khi cả hai đầu vào đều bằng 0.", "Outputs 1 only when both inputs are 0.",
      "Cũng có tính đầy đủ hàm; thường dùng phát hiện cờ Zero (tất cả bit bằng 0).", "Also functionally complete; commonly used to detect the ALU Zero flag.", 4],
    ["xor-gate", "XOR", "ic-7486", "Y = A ⊕ B", "Cổng XOR", "XOR Gate",
      "Xuất 1 khi hai bit đầu vào khác nhau, xuất 0 khi giống nhau.", "Outputs 1 when inputs differ, 0 when they match.",
      "Chính là phép cộng hai bit không nhớ, đồng thời dùng trong kiểm tra parity và mã hóa.", "Performs single-bit addition without carry, plus parity checking and cryptography.", 8],
    ["xnor-gate", "XNOR", "ic-74266", "Y = ¬(A ⊕ B)", "Cổng XNOR", "XNOR Gate",
      "Xuất 1 khi hai bit đầu vào giống hệt nhau.", "Outputs 1 when both inputs are identical.",
      "Nền tảng của mạch so sánh bằng và kiểm tra trùng thẻ Tag trong Cache.", "Forms equality comparators and Cache Tag match circuits.", 8]
  ];
  gateDefs.forEach(function (g) {
    add(g[0], {
      parent: "logic-unit", level: 4, scene: "gate", gate: g[1], expr: g[3], chips: [g[2]],
      title: { vi: g[4], en: g[5] },
      lead: { vi: g[6], en: g[7] },
      children: [],
      what: { vi: g[4] + " (" + g[3] + ") là một trong 7 cổng logic cơ bản của mạch số CMOS, gồm khoảng " + g[10] + " transistor.", en: g[5] + " (" + g[3] + ") is one of the 7 basic CMOS logic gates, using roughly " + g[10] + " transistors." },
      how: { vi: "Bấm công tắc đầu vào trên sơ đồ để đảo giữa 0 và 1. Dây dẫn mức 1 sáng xanh lục và hàng tương ứng trong bảng chân trị tự động được đánh dấu.", en: "Click the input switches on the diagram to flip between 0 and 1. High wires glow emerald and the active truth-table row highlights automatically." },
      why: { vi: g[8], en: g[9] },
      specs: [["Biểu thức / Expression", g[3]], ["Transistor CMOS", "~" + g[10]], ["Chip vật lý 74xx", g[2].replace("ic-", "").toUpperCase()]],
      rel: ["logic-unit", "adder", "alu"],
      chapters: ["01"]
    });
  });

  add("shifter", {
    parent: "alu", level: 4, scene: "shifter",
    title: { vi: "Bộ dịch bit (8-bit Barrel Shifter)", en: "8-bit Barrel Shifter" },
    lead: {
      vi: "Dịch một số 8-bit sang trái hoặc phải bất kỳ số vị trí nào từ 0 đến 7 chỉ trong 1 chu kỳ nhờ ghép 3 tầng dịch 1, 2 và 4 bit.",
      en: "Shifts an 8-bit word left or right by 0–7 places in a single cycle using three cascaded shift layers (1, 2 and 4 bits)."
    },
    children: [],
    chips: ["ic-74194"],
    what: {
      vi: "Thay vì dịch từng bit một qua nhiều chu kỳ, Barrel Shifter dùng 3 tầng bộ đa hợp nối tiếp nhau ứng với dịch 1, 2 và 4 vị trí.",
      en: "Instead of shifting one bit per clock cycle, a barrel shifter cascades three multiplexer stages shifting by 1, 2 and 4 positions."
    },
    how: {
      vi: "Bấm đổi 8 bit đầu vào, chọn hướng Dịch trái (SHL) hay Dịch phải (SHR), rồi bật tắt từng tầng 1, 2, 4 bit để cộng dồn khoảng dịch bất kỳ từ 0 đến 7.",
      en: "Toggle the 8 input bits, choose Left or Right, and enable the +1, +2, +4 layers to shift by any amount 0–7."
    },
    why: {
      vi: "Dịch bit nhanh trong 1 chu kỳ giúp nhân/chia lũy thừa của 2, căn chỉnh phần trị khi cộng số thực IEEE 754 và giải nén trường bit.",
      en: "Single-cycle shifts power fast multiply/divide by powers of two, IEEE 754 mantissa alignment, and bit-field extraction."
    },
    specs: [["Độ rộng mô phỏng", "8 bit · 3 tầng (1 + 2 + 4 = 0..7)"], ["Độ trễ CPU", "1 chu kỳ xung nhịp"]],
    rel: ["alu", "multiplexer", "fma"],
    chapters: ["01", "02"]
  });

  add("comparator", {
    parent: "alu", level: 4, scene: "comparator",
    title: { vi: "Bộ so sánh 4-bit (Comparator)", en: "4-bit Comparator" },
    lead: {
      vi: "Quét hai số 4-bit A và B từ bit cao nhất (trái sang phải) và dừng ngay tại cặp bit đầu tiên khác nhau để kết luận A > B, A = B hay A < B.",
      en: "Scans 4-bit numbers A and B from MSB to LSB and decides A > B, A = B or A < B at the very first differing bit."
    },
    children: [],
    chips: ["ic-7485"],
    what: {
      vi: "Mạch tổ hợp so sánh hai số nhị phân không dấu 4-bit mà không cần phải thực hiện phép trừ đầy đủ.",
      en: "A combinational circuit comparing two 4-bit unsigned binary values directly without a full subtraction."
    },
    how: {
      vi: "Bấm từng bit của A và B: sơ đồ sẽ tô sáng vị trí bit quyết định đầu tiên từ trái sang phải và bật đèn kết quả tương ứng.",
      en: "Toggle bits of A and B: the diagram highlights the leftmost deciding bit and lights up A>B, A=B or A<B."
    },
    why: {
      vi: "Mạch so sánh nằm trong câu lệnh rẽ nhánh assembly và bộ kiểm tra giới hạn địa chỉ bảo vệ bộ nhớ.",
      en: "Powers conditional branches in assembly and bounds checking in memory protection hardware."
    },
    specs: [["Ngõ ra", "3 cờ loại trừ nhau: A>B, A=B, A<B"], ["Chip vật lý", "74LS85"]],
    rel: ["alu", "xnor-gate", "ic-7485"],
    chapters: ["01", "02"]
  });

  add("multiplexer", {
    parent: "alu", level: 4, scene: "multiplexer",
    title: { vi: "Bộ đa hợp 4:1 (Multiplexer)", en: "4:1 Multiplexer (MUX)" },
    lead: {
      vi: "Công tắc chọn kênh số: dùng 2 bit chọn S1, S0 để dẫn đúng 1 trong 4 đầu vào D0..D3 đi ra đầu ra Y.",
      en: "A digital data selector: uses 2 select bits (S1, S0) to route exactly one of four inputs D0..D3 to output Y."
    },
    children: [],
    chips: ["ic-74157"],
    what: {
      vi: "Bộ đa hợp 4:1 có 4 đường dữ liệu vào (D0–D3), 2 đường chọn (S1, S0) và 1 đường ra Y.",
      en: "A 4-to-1 MUX has four data inputs (D0–D3), two select lines (S1, S0) and one output Y."
    },
    how: {
      vi: "Bật tắt các bit D0..D3 và đổi cặp chân chọn S1, S0: đường nối từ kênh được chọn tới Y sẽ sáng lên và truyền đúng giá trị của kênh đó.",
      en: "Toggle inputs D0..D3 and select bits S1, S0: the chosen channel lights up and forwards its bit to Y."
    },
    why: {
      vi: "Mọi điểm rẽ dữ liệu trong datapath CPU — từ chọn toán hạng ALU, đường forwarding pipeline đến chọn địa chỉ PC kế tiếp — đều là bộ đa hợp.",
      en: "Every routing junction in a CPU datapath—ALU inputs, pipeline forwarding, next-PC selection—is a multiplexer."
    },
    specs: [["Biểu thức", "Y = D_(S1S0)"], ["Chip vật lý", "74LS157 (Quad 2:1) / 74LS151 (8:1)"]],
    rel: ["alu", "shifter", "control-unit"],
    chapters: ["03"]
  });

  add("d-flip-flop", {
    parent: "registers", level: 4, scene: "registers",
    title: { vi: "Mạch chốt D Flip-Flop", en: "D Flip-Flop" },
    lead: {
      vi: "Phần tử nhớ 1-bit kích theo cạnh lên xung nhịp: giữ ổn định bit Q cho tới lần xung Clock bật từ 0 lên 1 tiếp theo.",
      en: "A 1-bit rising-edge storage element: holds Q steady until the next 0→1 Clock transition."
    },
    children: [],
    chips: ["ic-7474"],
    what: {
      vi: "Mỗi D Flip-Flop gồm hai mạch chốt chủ–tớ ghép nối tiếp (~16–24 transistor CMOS) để ngăn tín hiệu đầu vào lọt thẳng ra đầu ra trong suốt chu kỳ.",
      en: "Built from two cascaded master-slave latches (~16–24 CMOS transistors) to prevent input changes from leaking through mid-cycle."
    },
    how: {
      vi: "Đổi bit đầu vào D bất kỳ lúc nào: Q không đổi. Khi bấm Phát xung Clock (↑), giá trị D tại thời điểm đó được chốt sang Q.",
      en: "Change D anytime: Q stays locked until you pulse Clock (↑), capturing D into Q."
    },
    why: {
      vi: "Là đơn vị cơ bản để xây dựng mọi thanh ghi CPU, bộ đếm chương trình PC và các thanh ghi đệm giữa 5 tầng pipeline.",
      en: "Forms every CPU register, the Program Counter, and the pipeline stage registers."
    },
    specs: [["Số bit lưu", "1 bit"], ["Thời điểm chốt", "Cạnh lên xung CLK (0 → 1)"]],
    rel: ["registers", "clock", "ic-7474"],
    chapters: ["03"]
  });

  /* ==================== LEVEL 3/4: MEMORY DEEP ==================== */
  add("dram", {
    parent: "ram", level: 3, scene: "ram",
    title: { vi: "Chip DRAM (bên trong thanh RAM)", en: "DRAM Chip" },
    lead: {
      vi: "Tổ chức thành nhiều bank ma trận hàng–cột; truy cập theo 2 bước mở hàng (RAS) rồi chọn cột (CAS) qua bộ khuếch đại đọc.",
      en: "Organized into banks of row-column arrays; accessed by opening a row (RAS) into sense amplifiers, then selecting a column (CAS)."
    },
    children: ["memory-cells"],
    chips: ["ic-4164"],
    what: {
      vi: "Bên trong mỗi chip DRAM có nhiều bank độc lập, bộ giải mã hàng, dãy bộ khuếch đại đọc (Row Buffer / Sense Amplifiers), bộ giải mã cột và mạch điều khiển làm tươi.",
      en: "Contains multiple banks, row decoders, sense-amplifier row buffers, column decoders and refresh control."
    },
    how: {
      vi: "Mở một hàng kéo toàn bộ vài KB của hàng đó vào Row Buffer (tốn ~15 ns); các truy cập tiếp theo trên cùng hàng đó (Row Buffer Hit) diễn ra nhanh hơn nhiều.",
      en: "Activating a row loads several KB into the row buffer; subsequent accesses to the same row hit much faster."
    },
    why: {
      vi: "Giải thích hiện tượng nhiễu điện tích giữa các hàng liền kề (RowHammer) ở bài bảo mật DRAM.",
      en: "Explains charge-leakage disturbance across adjacent rows (RowHammer) in systems security."
    },
    specs: [["Ô nhớ", "1 Transistor + 1 Tụ điện (1T-1C)"], ["Chip kinh điển", "4164 (64 Kbit)"]],
    rel: ["memory-cells", "ram", "sram"],
    chapters: ["05", "16"]
  });

  add("memory-cells", {
    parent: "dram", level: 4, scene: "ram",
    title: { vi: "Ô nhớ DRAM 1T-1C", en: "1T-1C DRAM Memory Cell" },
    lead: {
      vi: "Một transistor đóng mở kết nối tụ điện siêu nhỏ với dây cột (Bitline) mỗi khi dây hàng (Wordline) được kích hoạt.",
      en: "One access transistor connects a tiny storage capacitor to the bitline whenever its wordline activates."
    },
    children: [],
    what: {
      vi: "Ô nhớ gọn nhất trong kỹ thuật bán dẫn: chỉ 1 transistor và 1 tụ điện lưu điện tích (có điện = 1, hết điện = 0), cho phép nhồi hàng chục tỷ bit lên một chip RAM.",
      en: "The densest RAM cell: just one transistor and one capacitor (charged = 1, empty = 0), enabling tens of billions of bits per chip."
    },
    how: {
      vi: "Vì thao tác đọc làm tiêu hao điện tích tụ và tụ tự rò điện theo thời gian, bộ khuếch đại phải lập tức ghi lại điện tích sau mỗi lần đọc và định kỳ quét làm tươi toàn bộ hàng.",
      en: "Reading drains the tiny capacitor and charge leaks over time, so sense amplifiers rewrite the charge on every read and refresh rows periodically."
    },
    why: {
      vi: "Mật độ cao khiến DRAM rẻ hơn SRAM rất nhiều, nhưng phải đánh đổi bằng độ trễ cao và cơ chế làm tươi.",
      en: "High density makes DRAM far cheaper than SRAM, at the cost of higher latency and periodic refresh."
    },
    specs: [["Cấu tạo", "1 Transistor + 1 Tụ điện"], ["Điện dung tụ", "Vài chục femtofarad (fF)"]],
    rel: ["dram", "sram"],
    chapters: ["05", "16"]
  });

  add("sram", {
    parent: "ram", level: 3, scene: "detail",
    title: { vi: "Bộ nhớ tĩnh SRAM (6T)", en: "SRAM (Static RAM)" },
    lead: {
      vi: "Mỗi bit lưu bằng vòng hồi tiếp 6 transistor — không cần làm tươi và nhanh gấp hàng chục lần DRAM, dùng làm Cache L1/L2/L3.",
      en: "Stores each bit in a 6-transistor cross-coupled latch—needs no refresh and runs far faster than DRAM, powering L1/L2/L3 caches."
    },
    children: [],
    chips: ["ic-62256"],
    what: {
      vi: "Hai cổng đảo mắc vòng nhau giữ chặt trạng thái 0 hoặc 1 suốt khi còn điện, thêm 2 transistor cổng nối ra cặp dây đọc/ghi vi sai.",
      en: "Two cross-coupled inverters lock a 0 or 1 state while powered, plus two access transistors to differential bitlines."
    },
    how: {
      vi: "Không cần nạp xả tụ điện hay mở hàng kéo dài như DRAM; chỉ cần chọn hàng là bộ khuếch đại vi sai đọc được bit trong chưa đầy 1 nano giây.",
      en: "No capacitor charging or row-activation overhead—differential sense amplifiers read the bit in under a nanosecond."
    },
    why: {
      vi: "Tốn diện tích silicon gấp ~6 lần DRAM nên không thể làm RAM hàng chục GB, nhưng là lựa chọn duy nhất cho Cache L1/L2/L3 ngay trong CPU.",
      en: "Roughly 6× larger per bit than DRAM, so too costly for main memory, but indispensable for on-die CPU caches."
    },
    specs: [["Cấu tạo mỗi bit", "6 Transistor (6T-SRAM)"], ["Độ trễ L1", "~1 ns (không cần refresh)"]],
    rel: ["cache", "dram", "ic-62256"],
    chapters: ["05"]
  });

  add("spd", {
    parent: "ram", level: 3, scene: "detail",
    title: { vi: "Chip SPD trên thanh RAM", en: "SPD EEPROM Chip" },
    lead: {
      vi: "Chip EEPROM nhỏ lưu dung lượng, tốc độ, độ trễ CAS và cấu hình XMP/EXPO để UEFI cấu hình bộ điều khiển RAM lúc khởi động.",
      en: "A tiny EEPROM storing capacity, speed, CAS timings and XMP/EXPO profiles so UEFI configures the memory controller at boot."
    },
    children: [],
    what: {
      vi: "Gắn ngay trên thanh RAM (thường giao tiếp I2C/SMBus), kèm cảm biến nhiệt độ trên các thanh DDR5 đời mới.",
      en: "Mounted on every DIMM over SMBus/I2C, paired with a temperature sensor on modern DDR5 modules."
    },
    how: {
      vi: "Trong bước POST khi khởi động máy, UEFI đọc bảng SPD trước khi bật bộ nhớ chính để đặt đúng tần số và điện áp an toàn.",
      en: "During POST at startup, UEFI reads the SPD table before enabling main RAM so timings and voltage are set safely."
    },
    why: {
      vi: "Giúp máy tính tự động nhận diện mọi loại thanh RAM cắm vào mà người dùng không cần chỉnh thủ công từng thông số.",
      en: "Allows automatic plug-and-play RAM configuration without manual timing setup."
    },
    specs: [["Dung lượng EEPROM", "256 byte – 1 KB"], ["Giao tiếp", "SMBus / I2C"]],
    rel: ["ram", "bios"],
    chapters: ["00", "05"]
  });

  ["cache-l1", "cache-l2", "cache-l3", "cache-tags"].forEach(function (cid) {
    const map = {
      "cache-l1": ["Cache L1", "L1 Cache", "Tầng cache nhỏ nhất (32–64 KB) nhưng nhanh nhất (~1 ns), tách riêng L1-I cho lệnh và L1-D cho dữ liệu.", "Smallest (32–64 KB) and fastest (~1 ns) cache tier, split into L1-I for instructions and L1-D for data."],
      "cache-l2": ["Cache L2", "L2 Cache", "Tầng đệm riêng mỗi nhân (256 KB–2 MB, ~4 ns), hứng các truy cập bị trượt khỏi L1.", "Private per-core cache (256 KB–2 MB, ~4 ns) catching misses from L1."],
      "cache-l3": ["Cache L3", "L3 Cache", "Tầng đệm lớn dùng chung giữa tất cả các nhân CPU (16–96 MB, ~15 ns), giúp chia sẻ dữ liệu giữa các luồng.", "Large shared last-level cache (16–96 MB, ~15 ns) serving all CPU cores."],
      "cache-tags": ["Thẻ Tag & Cache Line", "Tags & Cache Lines", "Mỗi dòng 64 byte đi kèm thẻ Tag nhận diện địa chỉ, bit Valid và bit Dirty (đã bị ghi sửa đổi).", "Each 64-byte line stores an address Tag, Valid bit and Dirty bit for write-back tracking."]
    };
    const m = map[cid];
    add(cid, {
      parent: "cache", level: 4, scene: "ram",
      title: { vi: m[0], en: m[1] }, lead: { vi: m[2], en: m[3] }, children: [],
      what: { vi: m[2], en: m[3] },
      how: { vi: "Phần cứng tách địa chỉ bộ nhớ thành 3 phần: Tag, Set Index và Block Offset (6 bit cuối cho dòng 64 byte) để tra cứu song song.", en: "Hardware splits each address into Tag, Set Index and Block Offset (low 6 bits for 64B lines) for parallel lookup." },
      why: { vi: "Tổ chức set-associative và kích thước cache line 64 byte trực tiếp gây ra 3 loại miss (compulsory, capacity, conflict) và hiện tượng false sharing.", en: "Set associativity and 64-byte lines directly govern compulsory/capacity/conflict misses and multi-core false sharing." },
      specs: [["Kích thước dòng / Line size", "64 byte"], ["Công nghệ", "SRAM 6T trên chip CPU"]],
      rel: ["cache", "sram", "ram"],
      chapters: ["05"]
    });
  });

  /* ==================== LEVEL 3/4: GPU DEEP ==================== */
  add("compute-units", {
    parent: "gpu", level: 3, scene: "gpu",
    title: { vi: "Khối tính toán GPU (SM / Compute Units)", en: "GPU Compute Units (SM)" },
    lead: {
      vi: "Mỗi SM chứa bộ lập lịch Warp, hàng chục nhân số học, Tensor Core, tập thanh ghi khổng lồ và bộ nhớ chia sẻ SRAM tốc độ cao.",
      en: "Each SM packs warp schedulers, dozens of arithmetic lanes, Tensor Cores, a huge register file and fast shared SRAM."
    },
    children: ["fma", "tensor-cores"],
    what: {
      vi: "Một GPU hiện đại chứa từ 30 đến hơn 130 khối SM hoạt động hoàn toàn độc lập song song nhau.",
      en: "A modern GPU integrates 30 to 130+ independent Streaming Multiprocessors running in parallel."
    },
    how: {
      vi: "Mỗi chu kỳ, Warp Scheduler chọn các Warp đã sẵn sàng dữ liệu để đẩy vào nhân CUDA hoặc Tensor Core, giúp giữ phần cứng tính toán luôn bận rộn.",
      en: "Each cycle, warp schedulers issue ready 32-thread warps to arithmetic lanes or Tensor Cores to keep execution units saturated."
    },
    why: {
      vi: "Các thuật toán như FlashAttention giữ khối ma trận con ngay trong bộ nhớ chia sẻ SRAM của SM để tránh đọc ghi lặp lại xuống HBM chậm.",
      en: "Algorithms like FlashAttention tile blocks inside SM shared SRAM to avoid repeated slow HBM round trips."
    },
    specs: [["Bộ nhớ chia sẻ / SM", "100–228 KB SRAM"], ["Thanh ghi / SM", "64K thanh ghi 32-bit"]],
    rel: ["gpu", "fma", "tensor-cores", "vram"],
    chapters: ["04", "05"]
  });

  add("fma", {
    parent: "compute-units", level: 4, scene: "detail",
    title: { vi: "Đường ống Nhân–Cộng hợp nhất (FMA)", en: "Fused Multiply-Add (FMA)" },
    lead: {
      vi: "Tính A × B + C chỉ với một lần làm tròn cuối cùng qua 4 bước: Nhân phần trị → Căn chỉnh số mũ → Cộng → Chuẩn hóa và làm tròn.",
      en: "Computes A × B + C with a single final rounding step: Multiply → Align exponent → Add → Normalize & round."
    },
    children: [],
    what: {
      vi: "FMA là phép toán cơ bản của mọi nhân GPU và tập lệnh SIMD trên CPU (AVX2/AVX-512), gấp đôi thông lượng FLOP/s so với nhân và cộng tách rời.",
      en: "The core arithmetic unit of GPU shader lanes and CPU SIMD, doubling FLOP throughput and improving numerical accuracy."
    },
    how: {
      vi: "Thay vì làm tròn kết quả A × B rồi mới cộng C, FMA giữ đủ độ chính xác trung gian và chỉ làm tròn một lần duy nhất ở cuối.",
      en: "Keeps full intermediate precision between the multiply and add stages, performing only one IEEE 754 rounding at the end."
    },
    why: {
      vi: "Giảm sai số làm tròn tích lũy trong tích vô hướng và nhân ma trận cỡ lớn.",
      en: "Reduces accumulated rounding error in long dot products and matrix multiplications."
    },
    specs: [["Công thức", "D = round(A × B + C)"], ["Lợi ích", "2 FLOPs mỗi lệnh · giảm sai số làm tròn"]],
    rel: ["compute-units", "tensor-cores", "multiplier"],
    chapters: ["01", "04"]
  });

  add("tensor-cores", {
    parent: "compute-units", level: 4, scene: "gpu",
    title: { vi: "Tensor Cores (Khối nhân ma trận)", en: "Tensor Cores (Matrix Engines)" },
    lead: {
      vi: "Phần cứng chuyên dụng thực hiện trọn phép nhân–cộng ma trận con D = A × B + C ở độ chính xác thấp (FP16/BF16/FP8) chỉ trong vài chu kỳ.",
      en: "Dedicated matrix engines executing small matrix multiply-accumulate D = A × B + C in FP16/BF16/FP8 in just a few cycles."
    },
    children: [],
    what: {
      vi: "Mạch mảng tâm thu (systolic/matrix array) nằm trong mỗi SM, cho phép nhân trực tiếp các khối ma trận nhỏ (ví dụ 16×16) bằng một lệnh phần cứng duy nhất.",
      en: "Matrix-multiply hardware inside every SM that multiplies entire tiles (e.g. 16×16) in a single instruction."
    },
    how: {
      vi: "Đầu vào A, B dùng định dạng 16-bit hoặc 8-bit để giảm băng thông bộ nhớ, còn phép cộng tích lũy C, D thường giữ ở FP32 để tránh mất độ chính xác.",
      en: "Inputs A and B use 16-bit or 8-bit formats to save bandwidth while accumulation uses FP32 to preserve numerical stability."
    },
    why: {
      vi: "Tăng thông lượng huấn luyện và suy luận mạng nơ-ron lên gấp 8–16 lần so với nhân FP32 thông thường.",
      en: "Delivers 8–16× higher neural-network training and inference throughput than scalar FP32 cores."
    },
    specs: [["Định dạng đầu vào", "BF16, FP16, TF32, FP8, INT8"], ["Tích lũy", "FP32 (mixed precision)"]],
    rel: ["gpu", "compute-units", "fma"],
    chapters: ["01", "04"]
  });

  add("vram", {
    parent: "gpu", level: 3, scene: "gpu",
    title: { vi: "VRAM — Bộ nhớ GDDR & HBM", en: "VRAM (GDDR & HBM)" },
    lead: {
      vi: "Bộ nhớ băng thông siêu rộng của GPU, lưu khung hình đồ họa, trọng số mô hình AI và bộ đệm KV-cache.",
      en: "Ultra-wide-bandwidth GPU memory storing framebuffers, neural-network weights and KV-caches."
    },
    children: [],
    what: {
      vi: "GPU phổ thông dùng các chip GDDR6/GDDR7 đặt quanh chip GPU; GPU trung tâm dữ liệu xếp chồng nhiều lớp silicon HBM3 nối qua đế trung gian với hàng nghìn đường bus song song.",
      en: "Consumer GPUs use GDDR6/7 chips around the die; data-center GPUs stack 3D HBM3 dies over a 1024–5120-bit silicon interposer."
    },
    how: {
      vi: "Độ rộng bus lớn (256–5120 bit) cho phép đọc ghi hàng nghìn tỷ byte mỗi giây để nuôi đủ dữ liệu cho hàng chục SM.",
      en: "Wide parallel buses (256–5120 bits) stream terabytes per second to feed dozens of SMs."
    },
    why: {
      vi: "Khi suy luận LLM sinh từng token, tốc độ bị giới hạn trực tiếp bởi băng thông đọc toàn bộ trọng số mô hình từ VRAM.",
      en: "During autoregressive LLM token generation, speed is directly bounded by VRAM bandwidth reading model weights."
    },
    specs: [["GDDR6X / GDDR7", "500–1500 GB/s"], ["HBM3 / HBM3E", "2–4,8 TB/s"]],
    rel: ["gpu", "memory-controller", "ram"],
    chapters: ["04", "05"]
  });

  add("memory-controller", {
    parent: "gpu", level: 3, scene: "gpu",
    title: { vi: "Bộ điều khiển bộ nhớ GPU", en: "GPU Memory Controller" },
    lead: {
      vi: "Sắp xếp, gom nhóm yêu cầu đọc ghi từ hàng nghìn luồng và xen kẽ địa chỉ trên nhiều kênh VRAM song song.",
      en: "Coalesces and schedules memory requests from thousands of threads across parallel VRAM channels."
    },
    children: [],
    what: {
      vi: "Bộ điều phối giao tiếp giữa L2 Cache và các chip VRAM/HBM, đảm nhiệm lập lịch truy cập và kiểm tra mã sửa lỗi ECC.",
      en: "Interfaces L2 cache with VRAM/HBM channels, handling request scheduling, address interleaving and ECC."
    },
    how: {
      vi: "Gom các truy cập liền kề của 32 luồng trong cùng một Warp thành ít giao dịch bộ nhớ nhất (memory coalescing).",
      en: "Combines contiguous accesses from 32 threads in a warp into minimal burst transactions (coalescing)."
    },
    why: {
      vi: "Truy cập gom nhóm tốt đạt gần tới băng thông đỉnh; truy cập rải rác làm lãng phí phần lớn băng thông VRAM.",
      en: "Coalesced accesses approach peak bandwidth; scattered accesses waste most of the bus."
    },
    specs: [["Kỹ thuật tối ưu", "Memory Coalescing & Channel Interleaving"], ["Độ tin cậy", "Hỗ trợ ECC trên GPU máy chủ"]],
    rel: ["vram", "gpu", "compute-units"],
    chapters: ["04", "05"]
  });

  add("display-outputs", {
    parent: "gpu", level: 3, scene: "detail",
    title: { vi: "Khối xuất hình ảnh (Display Engine)", en: "Display Engine & Outputs" },
    lead: {
      vi: "Quét đều đặn khung hình đã vẽ từ VRAM, mã hóa sang tín hiệu HDMI/DisplayPort và gửi ra màn hình.",
      en: "Scans finished frames out of VRAM, encodes HDMI/DisplayPort packets and drives connected monitors."
    },
    children: [],
    what: {
      vi: "Mạch phần cứng riêng biệt trên chip GPU chuyên đọc bộ đệm khung hình ở tần số quét chính xác mà không làm bận các khối SM.",
      en: "Dedicated scanout hardware on the GPU reading framebuffers at exact refresh timing without stalling compute SMs."
    },
    how: {
      vi: "Đọc từng dòng điểm ảnh từ VRAM, áp dụng cân chỉnh màu/HDR rồi đóng gói phát qua cổng HDMI hoặc DisplayPort.",
      en: "Streams pixel lines from VRAM, applies color/HDR conversion and transmits packets over HDMI or DisplayPort."
    },
    why: {
      vi: "Tách biệt quá trình vẽ (render) khỏi quá trình xuất hình (scanout) nhờ kỹ thuật hai bộ đệm (double buffering).",
      en: "Decouples rendering from scanout via double buffering to prevent visual tearing."
    },
    specs: [["Cổng xuất", "HDMI 2.1, DisplayPort 2.1"], ["Hỗ trợ", "4K 120–240 Hz, HDR 10-bit"]],
    rel: ["gpu", "monitor", "video-out"],
    chapters: ["04"]
  });

  /* ==================== LEVEL 3: STORAGE (SSD & HDD) ==================== */
  add("ssd", {
    parent: "storage", level: 3, scene: "ssd",
    title: { vi: "Ổ cứng thể rắn SSD NVMe", en: "NVMe Solid-State Drive (SSD)" },
    lead: {
      vi: "Lưu trữ bằng chip NAND Flash qua giao tiếp PCIe tốc độ cao: không có bộ phận quay, độ trễ chỉ vài chục micro giây.",
      en: "Stores data in NAND flash chips over PCIe: no moving parts, tens of microseconds latency and multi-GB/s throughput."
    },
    children: ["m2-connector", "ssd-controller", "dram-cache", "nand-flash"],
    what: {
      vi: "Gồm chân cắm M.2 PCIe x4, chip điều khiển SSD (controller), bộ đệm DRAM chứa bảng ánh xạ địa chỉ FTL và các chip nhớ NAND Flash.",
      en: "Built from an M.2 PCIe x4 connector, multi-core SSD controller, DRAM FTL cache and NAND flash packages."
    },
    how: {
      vi: "Đọc tuần tự kích hoạt song song nhiều chip NAND đạt 5–7 GB/s; đọc ngẫu nhiên từng file nhỏ 4 KB chỉ đánh vào 1 kênh mỗi lượt nên tốc độ giảm mạnh.",
      en: "Sequential reads stripe across all NAND channels for 5–7 GB/s; random 4 KB reads hit one die at a time and drop sharply."
    },
    why: {
      vi: "Giải thích vì sao nên đóng gói tập dữ liệu huấn luyện thành các tệp shard lớn liên tục thay vì hàng triệu ảnh lẻ.",
      en: "Explains why large contiguous dataset shards outperform millions of tiny individual files."
    },
    specs: [["Đọc tuần tự PCIe Gen 4", "5–7 GB/s"], ["Độ trễ truy cập", "20–100 µs"], ["Đơn vị đọc/ghi vs xóa", "Page 4–16 KB · Block vài MB"]],
    rel: ["storage", "hdd", "nand-flash"],
    chapters: ["13", "10"]
  });

  add("hdd", {
    parent: "storage", level: 3, scene: "hdd",
    title: { vi: "Ổ cứng cơ học (HDD)", en: "Hard Disk Drive (HDD)" },
    lead: {
      vi: "Ghi dữ liệu bằng từ tính lên các đĩa kim loại quay 5.400–7.200 vòng/phút; tay đòn cơ học đưa đầu đọc tới đúng rãnh từ.",
      en: "Stores magnetic bits on platters spinning at 5,400–7,200 RPM while an actuator arm positions the read/write head."
    },
    children: ["hdd-platter", "hdd-head", "hdd-arm", "hdd-spindle", "hdd-controller"],
    what: {
      vi: "Bên trong hộp kín có trục mô-tơ quay đĩa từ (platter), tay đòn gắn đầu đọc/ghi bay cách mặt đĩa vài nanômét và bo mạch điều khiển phía dưới.",
      en: "A sealed enclosure with a spindle motor spinning magnetic platters, an actuator arm flying read/write heads nanometers above the surface, and a controller PCB."
    },
    how: {
      vi: "Để đọc dữ liệu ngẫu nhiên, tay đòn phải xoay sang đúng rãnh (seek time ~5 ms) rồi chờ đĩa quay đúng vùng cung tới dưới đầu đọc (rotational latency ~4 ms).",
      en: "Random reads require moving the arm to the target track (seek ~5 ms) plus waiting for the sector to rotate under the head (~4 ms)."
    },
    why: {
      vi: "Chi phí tìm rãnh cơ học là nguồn gốc của nhiều thiết kế hệ thống tệp kinh điển (bố trí inode gần dữ liệu, ghi nhật ký tuần tự).",
      en: "Mechanical seek penalties shaped classic file-system designs such as cylinder groups and sequential journaling."
    },
    specs: [["Tốc độ quay", "5.400 – 7.200 RPM"], ["Độ trễ ngẫu nhiên", "8–12 ms (chậm hơn SSD ~100 lần)"], ["Ưu điểm", "Giá rẻ mỗi TB để lưu kho lâu dài"]],
    rel: ["storage", "ssd"],
    chapters: ["13"]
  });

  /* ==================== LEVEL 3 LEAF SUB-PARTS (Motherboard, SSD, HDD, PSU, Cooling, I/O) ==================== */
  const leafSpecs = [
    ["cpu-socket", "motherboard", "Đế cắm CPU (CPU Socket)", "CPU Socket", "Hơn 1.000 chân tiếp điểm nối CPU với nguồn VRM, RAM và làn PCIe.", "Over 1,000 contact pins linking the CPU to VRM power, RAM and PCIe lanes.", "00"],
    ["ram-slots", "motherboard", "Khe cắm RAM (DIMM Slots)", "RAM Slots", "2–8 khe cắm thanh nhớ DDR nối trực tiếp với bộ điều khiển bộ nhớ trong CPU.", "2–8 DIMM slots wired directly to the CPU's integrated memory controller.", "05"],
    ["pcie", "motherboard", "Khe cắm PCIe", "PCIe Slots", "Đường truyền nối tiếp tốc độ cao cho GPU, card mạng 10/100GbE và SSD NVMe.", "High-speed serial lanes for GPUs, fast NICs and NVMe SSDs.", "04"],
    ["chipset", "motherboard", "Chipset (PCH)", "Chipset", "Bộ điều phối tập trung cho USB, mạng Ethernet, âm thanh, cổng SATA và quản lý nguồn.", "Central I/O hub managing USB, Ethernet, audio, SATA and power control.", "07"],
    ["vrm", "motherboard", "Mạch ổn áp VRM", "Voltage Regulators (VRM)", "Hạ áp 12 V xuống ~1 V với dòng hàng trăm ampe cấp sạch cho nhân CPU.", "Steps 12 V down to ~1 V at hundreds of amps for the CPU core.", "00"],
    ["bios", "motherboard", "Chip Flash UEFI / BIOS", "BIOS / UEFI Chip", "Lưu chương trình khởi tạo phần cứng đầu tiên chạy ngay khi bật nguồn.", "Stores the initial firmware executed immediately after power-on.", "00", "ic-w25q128"],
    ["cmos", "motherboard", "Pin CMOS", "CMOS Battery", "Pin cúc áo 3 V duy trì đồng hồ thời gian thực (RTC) và cài đặt UEFI khi rút điện.", "A 3 V coin cell keeping the real-time clock and UEFI settings alive without AC power.", "00"],
    ["atx-power", "motherboard", "Đầu nguồn ATX 24-pin", "24-pin ATX Connector", "Cổng nhận các đường nguồn +12 V, +5 V, +3,3 V và +5VSB từ PSU vào bo mạch chủ.", "Delivers +12 V, +5 V, +3.3 V and +5VSB standby power from the PSU.", "00"],
    ["sata-ports", "motherboard", "Cổng SATA", "SATA Ports", "Giao tiếp nối tiếp 6 Gbps kết nối ổ cứng cơ HDD và ổ SSD 2,5 inch.", "6 Gbps serial ports connecting HDDs and 2.5-inch SATA SSDs.", "13"],
    ["rear-io", "motherboard", "Cụm cổng I/O sau", "Rear I/O Panel", "Tập hợp cổng USB, Ethernet, âm thanh và xuất hình ở mặt sau thùng máy.", "Back-panel cluster of USB, Ethernet, audio and display connectors.", "07"],
    ["fan-header", "motherboard", "Chân cắm quạt (PWM)", "Fan Header", "Cấp nguồn 12 V và xung PWM điều chỉnh tốc độ quạt theo cảm biến nhiệt CPU.", "Provides 12 V power and PWM speed control based on CPU temperature.", "15"],
    ["m2-connector", "ssd", "Cổng M.2 NVMe", "M.2 Connector", "Khe cắm nhỏ gọn cung cấp 4 làn PCIe trực tiếp cho ổ SSD NVMe.", "Compact slot delivering 4 PCIe lanes directly to an NVMe SSD.", "13"],
    ["ssd-controller", "ssd", "Bộ điều khiển SSD", "SSD Controller", "Vi xử lý đa nhân trên ổ SSD chạy bảng ánh xạ FTL, sửa lỗi ECC và cân bằng hao mòn.", "Multi-core processor inside the SSD managing FTL mapping, ECC and wear leveling.", "13"],
    ["dram-cache", "ssd", "Bộ đệm DRAM trên SSD", "SSD DRAM Cache", "Lưu bảng ánh xạ địa chỉ logic → trang vật lý NAND để tra cứu nhanh trong vài chục ns.", "Caches the logical-to-physical FTL map for fast page lookup.", "13"],
    ["nand-flash", "ssd", "Chip nhớ NAND Flash", "NAND Flash", "Lưu bit không mất điện bằng điện tích bẫy trong cổng nổi, đọc ghi theo trang và xóa theo khối.", "Non-volatile floating-gate/charge-trap cells read/written by page and erased by block.", "13"],
    ["hdd-platter", "hdd", "Đĩa từ (Platter)", "HDD Platter", "Đĩa kim loại phủ lớp từ tính chia thành hàng trăm nghìn rãnh đồng tâm (track) và cung (sector).", "Magnetic-coated disks divided into concentric tracks and sectors.", "13"],
    ["hdd-head", "hdd", "Đầu đọc/ghi từ tính", "Read/Write Head", "Lướt trên đệm khí cách mặt đĩa vài nanômét để cảm nhận và đảo chiều từ hóa các bit.", "Flies nanometers above the spinning platter sensing and flipping magnetic domains.", "13"],
    ["hdd-arm", "hdd", "Tay đòn (Actuator Arm)", "Actuator Arm", "Cuộn dây nam châm xoay nhanh tay đòn đưa đầu đọc tới đúng rãnh cần truy cập.", "Voice-coil actuator swinging the head rapidly to the target track.", "13"],
    ["hdd-spindle", "hdd", "Mô-tơ trục quay", "Spindle Motor", "Giữ đĩa từ quay ổn định ở 5.400 hoặc 7.200 vòng/phút.", "Spins the platter stack steadily at 5,400 or 7,200 RPM.", "13"],
    ["hdd-controller", "hdd", "Mạch điều khiển HDD", "HDD Controller Board", "Điều tốc mô-tơ, định vị đầu đọc, đệm cache và giao tiếp SATA với máy tính.", "Controls spindle speed, head servo, cache buffer and SATA interface.", "13"],
    ["rectifier", "psu", "Mạch chỉnh lưu", "Rectifier", "Cầu đi-ốt chuyển điện xoay chiều AC từ ổ cắm thành điện một chiều DC đập mạch.", "Diode bridge converting wall AC into pulsating DC.", "00"],
    ["filter-caps", "psu", "Tụ lọc nguồn", "Filter Capacitors", "Tụ điện dung lớn làm phẳng điện áp và giữ nguồn vài mili giây khi lưới điện chớp tắt.", "Large capacitors smoothing voltage ripple and providing brief hold-up time.", "00"],
    ["transformer", "psu", "Biến áp chuyển mạch", "Switching Transformer", "Cách ly điện lưới cao áp và hạ xuống các mức 12 V, 5 V, 3,3 V ở tần số cao.", "Galvanically isolates mains voltage and steps it down to 12 V, 5 V and 3.3 V.", "00"],
    ["voltage-reg", "psu", "Mạch ổn áp đầu ra", "Voltage Regulation", "Giữ điện áp đầu ra ổn định dưới mọi mức tải thay đổi đột ngột của CPU và GPU.", "Keeps output rails steady under sudden CPU/GPU load spikes.", "00", "ic-7805"],
    ["thermal-paste", "cooling", "Keo tản nhiệt", "Thermal Paste", "Lấp kín các khe không khí li ti giữa nắp kim loại CPU và đế đồng tản nhiệt.", "Fills microscopic air gaps between the CPU heat spreader and cooler base.", "15"],
    ["heat-pipes", "cooling", "Ống dẫn nhiệt (Heat Pipes)", "Heat Pipes", "Ống đồng chứa chất lỏng bay hơi–ngưng tụ dẫn nhiệt nhanh hơn đồng đặc hàng chục lần.", "Sealed copper tubes using phase-change evaporation to move heat rapidly.", "15"],
    ["heatsink", "cooling", "Khối lá tản nhiệt", "Heatsink", "Hàng chục lá nhôm mỏng tăng diện tích tiếp xúc không khí để tản nhiệt hiệu quả.", "Stacked aluminum fins maximizing surface area for heat transfer to air.", "15"],
    ["fan", "cooling", "Quạt tản nhiệt", "Cooling Fan", "Thổi luồng khí mát qua các lá nhôm và đẩy khí nóng ra khỏi thùng máy.", "Pushes cool airflow across heatsink fins and exhausts hot air.", "15"],
    ["usb", "io", "Cổng USB", "USB Ports", "Chuẩn kết nối vạn năng truyền cả dữ liệu lẫn nguồn điện cho bàn phím, chuột, ổ flash.", "Universal bus carrying both data and power for peripherals and drives.", "07"],
    ["video-out", "io", "Cổng xuất hình (HDMI / DP)", "Video Outputs", "Truyền luồng ảnh số băng thông cao và âm thanh từ GPU tới màn hình.", "Streams high-bandwidth digital video and audio from the GPU to monitors.", "04"],
    ["ethernet", "io", "Cổng mạng Ethernet", "Ethernet Port", "Kết nối mạng có dây độ trễ thấp, ổn định từ 1 Gbps đến 100 Gbps.", "Low-latency wired networking from 1 Gbps up to 100 Gbps.", "07"],
    ["audio", "io", "Cổng âm thanh (Audio)", "Audio Jacks", "Đưa tín hiệu tương tự ra tai nghe/loa và nhận tín hiệu từ micrô qua chip giải mã âm thanh.", "Routes analog audio out to speakers/headphones and in from microphones.", "07"]
  ];

  leafSpecs.forEach(function (it) {
    add(it[0], {
      parent: it[1], level: 3, scene: "detail",
      title: { vi: it[2], en: it[3] },
      lead: { vi: it[4], en: it[5] },
      children: [],
      chips: it[7] ? [it[7]] : undefined,
      what: { vi: it[4], en: it[5] },
      how: { vi: "Phối hợp chặt chẽ cùng các linh kiện cùng cụm trong " + (N[it[1]] ? N[it[1]].title.vi : it[1]) + " để đảm bảo dữ liệu, điện năng hoặc tín hiệu đi đúng thời điểm.", en: "Works alongside sibling parts inside " + (N[it[1]] ? N[it[1]].title.en : it[1]) + " to keep data, power or signals synchronized." },
      why: { vi: "Là một mắt xích trực tiếp trong đường đi phần cứng thực tế của máy tính.", en: "A direct hardware link in the computer's real-world data or power path." },
      rel: [it[1]],
      chapters: [it[6]]
    });
  });

  window.EXPLORE_NODES = N;
})();
