/* Dữ liệu kiến thức tiếng Việt tự biên soạn cho mục /explore/ */
window.EXPLORE_NODES = {
  computer: {
    id: "computer",
    parent: null,
    level: "Cấp 0 · Toàn hệ thống",
    title: "Toàn bộ máy tính",
    lead: "Một máy tính hoàn chỉnh gồm bộ xử lý, bộ nhớ, thiết bị lưu trữ, nguồn điện và các thiết bị vào/ra kết nối qua bo mạch chủ.",
    children: ["motherboard", "cpu", "gpu", "ram", "ssd"],
    what: "Thùng máy chứa các linh kiện xử lý và lưu trữ dữ liệu; bên ngoài là màn hình, bàn phím, chuột và các cổng giao tiếp. Mọi chương trình đều chạy nhờ sự phối hợp giữa nguồn điện, bo mạch chủ, CPU, GPU, RAM và ổ lưu trữ.",
    how: "Khi bấm nút nguồn, bộ nguồn cấp điện ổn định, bo mạch chủ đánh thức CPU chạy mã khởi tạo UEFI/BIOS, kiểm tra RAM và thiết bị, rồi nạp hạt nhân hệ điều hành từ SSD vào RAM để bắt đầu điều khiển toàn bộ hệ thống.",
    why: "Nhìn rõ bức tranh toàn cảnh giúp xác định điểm nghẽn nằm ở tính toán (CPU/GPU), băng thông bộ nhớ (RAM/Cache) hay đọc ghi lưu trữ (SSD) thay vì đoán mò khi tối ưu chương trình.",
    specs: [
      ["Thành phần tính toán", "CPU đa nhân + GPU song song"],
      ["Bộ nhớ làm việc", "RAM DDR4/DDR5 (vài chục GB)"],
      ["Lưu trữ bền vững", "SSD NVMe (vài trăm GB đến TB)"],
      ["Độ trễ từ CPU tới SSD", "Tăng từ ~1 ns (L1) lên ~100 µs (NVMe)"]
    ],
    lessons: [
      { label: "Chương 00: Công cụ và cách quan sát hệ thống", href: "../contents/vi/chapter00/" },
      { label: "Chương 07: Ngoại lệ, ngắt và lời gọi hệ thống", href: "../contents/vi/chapter07/" }
    ]
  },

  motherboard: {
    id: "motherboard",
    parent: "computer",
    level: "Cấp 1 · Kết nối hệ thống",
    title: "Bo mạch chủ (Mainboard)",
    lead: "Bảng mạch in nhiều lớp cấp nguồn, phát xung nhịp đồng bộ và nối các đường truyền tốc độ cao giữa CPU, RAM, GPU và SSD.",
    children: ["cpu", "ram", "gpu", "ssd"],
    what: "Bo mạch chủ chứa đế cắm CPU (socket), khe cắm RAM, khe PCIe cho GPU, khe M.2 cho SSD NVMe, chipset điều phối thiết bị ngoại vi, chip Flash chứa UEFI và mạch ổn áp VRM.",
    how: "Các đường đồng (trace) nối thẳng từ CPU tới khe RAM và khe PCIe chính để giảm độ trễ. Chipset gộp các kết nối chậm hơn như USB, mạng, âm thanh rồi chuyển về CPU qua một liên kết tốc độ cao.",
    why: "Băng thông đường truyền PCIe và số kênh bộ nhớ trên bo mạch chủ quyết định tốc độ truyền dữ liệu giữa CPU, RAM và GPU — yếu tố trực tiếp ảnh hưởng tới tốc độ nạp batch khi huấn luyện mô hình lớn.",
    specs: [
      ["Kênh bộ nhớ", "2–8 kênh DDR4/DDR5 nối trực tiếp CPU"],
      ["Khe PCIe x16 (Gen 4/5)", "~32–64 GB/s mỗi chiều"],
      ["Khe M.2 NVMe (PCIe x4)", "~7–14 GB/s đọc tuần tự"],
      ["Mạch VRM", "Hạ 12 V xuống ~1 V dòng lớn cho CPU"]
    ],
    lessons: [
      { label: "Chương 00: Từ mã C đến tiến trình đang chạy", href: "../contents/vi/chapter00/" },
      { label: "Chương 10: Bộ nhớ ghim và truyền dữ liệu DMA", href: "../contents/vi/chapter10/" }
    ]
  },

  cpu: {
    id: "cpu",
    parent: "motherboard",
    level: "Cấp 2 · Bộ xử lý",
    title: "CPU — Bộ xử lý trung tâm",
    lead: "Con chip thực thi tuần tự hàng tỷ lệnh mỗi giây nhờ vòng lặp Fetch–Decode–Execute, pipeline nhiều tầng và bộ nhớ đệm nhiều cấp.",
    children: ["alu", "register", "logic", "adder"],
    what: "Bên trong mỗi nhân CPU có khối điều khiển (Control Unit), bộ giải mã lệnh, tập thanh ghi, khối tính toán ALU, và bộ nhớ đệm L1/L2 nằm ngay sát nhân.",
    how: "Mỗi chu kỳ xung nhịp, CPU nạp lệnh từ bộ nhớ đệm, giải mã để tạo tín hiệu điều khiển, đọc toán hạng từ thanh ghi, tính toán trong ALU và ghi kết quả ngược lại. Nhờ pipeline, nhiều lệnh gối đầu nhau ở các tầng khác nhau.",
    why: "Hiểu cách CPU xử lý rẽ nhánh, phụ thuộc dữ liệu và cache miss giải thích vì sao hai đoạn mã C có cùng độ phức tạp thuật toán lại chênh tốc độ gấp nhiều lần.",
    specs: [
      ["Xung nhịp điển hình", "3–5 GHz (0,2–0,33 ns mỗi chu kỳ)"],
      ["Thanh ghi đa dụng", "16–32 thanh ghi 64-bit mỗi nhân"],
      ["Độ trễ ALU số nguyên", "1 chu kỳ (~0,25 ns)"],
      ["Phạt dự đoán nhánh sai", "Khoảng 12–20 chu kỳ"]
    ],
    lessons: [
      { label: "Chương 02: Mã máy và assembly (RISC-V / x86-64)", href: "../contents/vi/chapter02/" },
      { label: "Chương 03: Pipeline, hazard và dự đoán nhánh", href: "../contents/vi/chapter03/" },
      { label: "Widget: Mô phỏng Pipeline 5 tầng", href: "../interactives/chapter03/cpu-pipeline-stepper.html" }
    ]
  },

  gpu: {
    id: "gpu",
    parent: "motherboard",
    level: "Cấp 2 · Bộ tăng tốc song song",
    title: "GPU — Bộ xử lý song song",
    lead: "Thiết kế tối ưu cho thông lượng cực lớn: hàng chục khối tính toán SM, Tensor Core chuyên nhân ma trận và bộ nhớ HBM/GDDR băng thông rộng.",
    children: [],
    what: "Thay vì dùng phần lớn diện tích silicon cho cache lớn và dự đoán nhánh phức tạp như CPU, GPU đặt hàng chục đến hàng trăm Streaming Multiprocessor (SM), mỗi SM chứa nhiều nhân số học, Tensor Core, tập thanh ghi lớn và bộ nhớ chia sẻ (SRAM).",
    how: "Bộ lập lịch Warp gom 32 luồng chạy chung một lệnh (SIMT). Khi một warp chờ dữ liệu từ VRAM/HBM, bộ lập lịch chuyển ngay sang warp khác trong 1 chu kỳ để che độ trễ bộ nhớ. Tensor Core thực hiện phép nhân–cộng ma trận ở FP16/BF16/FP8 chỉ trong vài chu kỳ.",
    why: "Huấn luyện và suy luận LLM bị chi phối bởi mô hình Roofline: phép nhân ma trận lớn bị giới hạn bởi năng lực tính toán (compute-bound), còn các phép duyệt phần tử và đọc KV-cache bị giới hạn bởi băng thông bộ nhớ (memory-bound).",
    specs: [
      ["Kiến trúc thực thi", "SIMT (Warp 32 luồng)"],
      ["Độ chính xác Tensor Core", "FP16, BF16, TF32, FP8, INT8"],
      ["Băng thông HBM3", "2–3,35 TB/s (gấp ~30 lần RAM máy bàn)"],
      ["Bộ nhớ chia sẻ mỗi SM", "Khoảng 100–228 KB SRAM tốc độ cao"]
    ],
    lessons: [
      { label: "Chương 04: GPU, mô hình Roofline và Tensor Core", href: "../contents/vi/chapter04/" },
      { label: "Chương 01: Số thực FP32, FP16, BF16 và FP8", href: "../contents/vi/chapter01/" }
    ]
  },

  ram: {
    id: "ram",
    parent: "motherboard",
    level: "Cấp 2 · Bộ nhớ chính & Cache",
    title: "RAM và Phân cấp Cache",
    lead: "Lớp đệm tốc độ cao giữa nhân CPU (~0,3 ns/chu kỳ) và bộ nhớ chính DRAM (~100 ns) nhờ các tầng SRAM nhỏ hơn và nhanh hơn.",
    children: [],
    what: "RAM chính dùng công nghệ DRAM (1 transistor + 1 tụ điện cho mỗi bit), mật độ cao nhưng cần nạp lại điện tích định kỳ (refresh) và đọc chậm. Cache L1, L2, L3 nằm trong CPU dùng SRAM 6 transistor, nhanh hơn hàng chục lần nhưng tốn diện tích silicon.",
    how: "Khi CPU cần 1 byte, hệ thống bộ nhớ nạp cả một dòng cache (cache line, thường 64 byte) từ RAM lên L3, L2 rồi L1. Nếu lần truy cập kế tiếp nằm trong cùng dòng 64 byte (tính cục bộ không gian) hoặc lặp lại địa chỉ cũ (tính cục bộ thời gian), CPU nhận dữ liệu ngay từ L1.",
    why: "Duyệt mảng 2 chiều theo hàng (trùng thứ tự lưu trong bộ nhớ) tận dụng trọn vẹn mỗi cache line 64 byte, trong khi duyệt theo cột gây cache miss liên tục và chậm hơn 5–10 lần.",
    specs: [
      ["Cache L1 (mỗi nhân)", "32–64 KB · độ trễ ~1 ns (~4 chu kỳ)"],
      ["Cache L2 (mỗi nhân)", "256 KB–2 MB · độ trễ ~4 ns (~12 chu kỳ)"],
      ["Cache L3 (dùng chung)", "16–96 MB · độ trễ ~15 ns (~40 chu kỳ)"],
      ["RAM chính (DRAM)", "16–128 GB · độ trễ ~80–100 ns; refresh mỗi 64 ms"]
    ],
    lessons: [
      { label: "Chương 05: Cache và phân cấp bộ nhớ", href: "../contents/vi/chapter05/" },
      { label: "Chương 06: Bộ nhớ ảo và TLB", href: "../contents/vi/chapter06/" },
      { label: "Widget: Mô phỏng Cache Line (Hàng vs Cột)", href: "../interactives/chapter05/cache-line-explorer.html" }
    ]
  },

  ssd: {
    id: "ssd",
    parent: "motherboard",
    level: "Cấp 2 · Lưu trữ bền vững",
    title: "SSD NVMe và Bộ nhớ NAND Flash",
    lead: "Lưu trữ dữ liệu không mất khi tắt nguồn bằng các ô nhớ NAND Flash, điều phối qua bộ điều khiển và bộ đệm DRAM trên giao tiếp PCIe.",
    children: [],
    what: "Một ổ SSD NVMe gồm bộ điều khiển (controller đa nhân), bộ đệm DRAM lưu bảng ánh xạ địa chỉ (FTL — Flash Translation Layer) và nhiều chip NAND Flash chia thành các trang (page, 4–16 KB) gom trong các khối (block, vài MB).",
    how: "Đọc và ghi diễn ra theo từng trang, nhưng xóa chỉ thực hiện được theo cả khối lớn. Khi ghi đè, controller ghi vào trang trống mới rồi cập nhật bảng FTL và gom rác sau. Đọc tuần tự kích hoạt nhiều kênh NAND song song nên đạt nhiều GB/s; đọc ngẫu nhiên từng file nhỏ tốn độ trễ gửi lệnh và tra bảng ánh xạ.",
    why: "Hiểu cơ chế trang/khối của SSD và page cache của hệ điều hành giải thích vì sao lưu tập dữ liệu huấn luyện thành các shard lớn liên tục (như WebDataset, safetensors) nhanh hơn rất nhiều so với đọc hàng triệu file nhỏ rời rạc.",
    specs: [
      ["Độ trễ đọc NVMe", "~20–100 µs (nhanh hơn HDD ~100 lần)"],
      ["Đọc tuần tự PCIe Gen 4", "5–7 GB/s"],
      ["Đơn vị đọc/ghi NAND", "Trang (Page) 4–16 KB"],
      ["Đơn vị xóa NAND", "Khối (Block) 4–32 MB"]
    ],
    lessons: [
      { label: "Chương 13: Thiết bị lưu trữ, hệ thống tệp và crash consistency", href: "../contents/vi/chapter13/" },
      { label: "Chương 10: mmap, page cache và nạp file lớn", href: "../contents/vi/chapter10/" }
    ]
  },

  logic: {
    id: "logic",
    parent: "cpu",
    level: "Cấp 3 · Mạch số bên trong CPU",
    title: "Cổng logic tương tác",
    lead: "Mọi phép tính số học, so sánh và điều khiển trong CPU đều được ghép từ 7 cổng logic cơ bản: AND, OR, NOT, NAND, NOR, XOR, XNOR.",
    children: [],
    what: "Mỗi cổng logic là một mạch gồm vài transistor CMOS (2 transistor cho NOT, 4 cho NAND/NOR, 6 cho AND/OR) nhận mức điện áp thấp (0) hoặc cao (1) ở đầu vào và xuất ra một bit đầu ra xác định.",
    how: "Chọn loại cổng bên dưới sơ đồ rồi bấm gạt công tắc A và B. Khi tín hiệu ở mức 1, dây dẫn sáng màu xanh lục và hàng tương ứng trong bảng chân trị ở cột bên phải tự động được đánh dấu.",
    why: "Cổng NAND (hoặc NOR) có tính đầy đủ hàm: chỉ từ NAND có thể dựng lại mọi cổng khác, từ đó tạo ra bộ cộng, ALU, bộ giải mã và phần tử nhớ.",
    specs: [
      ["Số transistor CMOS (NOT)", "2 transistor"],
      ["Số transistor CMOS (NAND / NOR)", "4 transistor"],
      ["Số transistor CMOS (AND / OR)", "6 transistor"],
      ["Độ trễ một tầng cổng hiện đại", "Khoảng vài picô giây (ps)"]
    ],
    lessons: [
      { label: "Chương 01: Biểu diễn dữ liệu và thao tác bit", href: "../contents/vi/chapter01/" },
      { label: "Widget: Khám phá Bit, Bù hai và FP16/BF16", href: "../interactives/chapter01/bit-float-explorer.html" }
    ]
  },

  adder: {
    id: "adder",
    parent: "cpu",
    level: "Cấp 3 · Mạch số bên trong CPU",
    title: "Bộ cộng toàn phần (Full Adder)",
    lead: "Mạch cộng ba bit (A, B và bit nhớ đầu vào Cin) thành bit tổng Sum và bit nhớ đầu ra Cout bằng 2 cổng XOR, 2 cổng AND và 1 cổng OR.",
    children: [],
    what: "Bộ cộng toàn phần là đơn vị cơ bản nhất của phép cộng nhị phân. Nối tiếp 64 bộ cộng như vậy (Cout của bit trước nối vào Cin của bit sau) sẽ tạo thành bộ cộng 64-bit.",
    how: "Bật tắt các công tắc A, B, Cin để quan sát tín hiệu lan truyền qua từng tầng cổng: tầng 1 tính A XOR B và A AND B; tầng 2 xuất ra Sum và (A XOR B) AND Cin; tầng 3 gộp hai nhánh nhớ để ra Cout. Bật chế độ Chậm để theo dõi rõ độ trễ từng tầng.",
    why: "Đường truyền bit nhớ (carry chain) là đường găng quyết định tần số xung nhịp tối đa của bộ cộng; đó là lý do CPU thực tế dùng mạch tính nhớ trước (carry-lookahead) để rút ngắn độ trễ.",
    specs: [
      ["Biểu thức Tổng", "Sum = A ⊕ B ⊕ Cin"],
      ["Biểu thức Nhớ ra", "Cout = (A · B) + (Cin · (A ⊕ B))"],
      ["Độ trễ cổng", "2 tầng cho Sum · 3 tầng cho Cout"],
      ["Số lượng cổng", "2 XOR, 2 AND, 1 OR (~28 transistor)"]
    ],
    lessons: [
      { label: "Chương 01: Số nguyên bù hai và tràn số", href: "../contents/vi/chapter01/" },
      { label: "Chương 03: Datapath và đường găng xung nhịp", href: "../contents/vi/chapter03/" }
    ]
  },

  alu: {
    id: "alu",
    parent: "cpu",
    level: "Cấp 3 · Mạch số bên trong CPU",
    title: "ALU 4-bit — Khối số học và logic",
    lead: "Khối thực hiện các phép cộng, trừ, logic bit, dịch bit và so sánh trên toán hạng A, B, đồng thời xuất 4 cờ trạng thái Z, C, V, N.",
    children: [],
    what: "ALU kết hợp bộ cộng/trừ (dùng số bù hai), khối logic (AND, OR, XOR), bộ dịch bit (SHL, SHR) và bộ chọn đa hợp (Multiplexer) để đưa kết quả của phép toán được chọn ra đầu ra.",
    how: "Bấm từng bit của A và B rồi chọn phép toán ở thanh điều khiển. Quan sát giá trị nhị phân, thập phân không dấu/có dấu và 4 cờ trạng thái: Zero (kết quả bằng 0), Carry (nhớ ra không dấu), Overflow (tràn số bù hai có dấu) và Negative (bit dấu bằng 1).",
    why: "Các lệnh rẽ nhánh có điều kiện trong assembly (như beq, blt, jnz) hoạt động bằng cách kiểm tra trực tiếp kết quả và các cờ do ALU sinh ra.",
    specs: [
      ["Độ rộng mô phỏng", "4 bit (không dấu 0..15, bù hai -8..7)"],
      ["Độ rộng CPU hiện đại", "64 bit cho số nguyên · 128–512 bit cho SIMD"],
      ["Cờ trạng thái", "Z (Zero), C (Carry), V (Overflow), N (Negative)"],
      ["Phép trừ A − B", "Thực hiện bằng A + (~B) + 1 trong bù hai"]
    ],
    lessons: [
      { label: "Chương 01: Số nguyên bù hai, tràn số và lỗi ép kiểu", href: "../contents/vi/chapter01/" },
      { label: "Chương 02: ISA RISC-V và x86-64", href: "../contents/vi/chapter02/" }
    ]
  },

  register: {
    id: "register",
    parent: "cpu",
    level: "Cấp 3 · Mạch số bên trong CPU",
    title: "Thanh ghi 4-bit có xung Clock",
    lead: "Tập hợp 4 mạch chốt D Flip-Flop dùng chung một đường xung nhịp CLK để lưu giữ trạng thái nhị phân giữa các chu kỳ máy.",
    children: [],
    what: "Khác với cổng logic (đầu ra đổi ngay khi đầu vào đổi), thanh ghi là mạch tuần tự. Nó giữ nguyên giá trị cũ Q3..Q0 bất kể đầu vào D3..D0 thay đổi ra sao, cho đến khi có cạnh lên của xung nhịp Clock.",
    how: "Thử bật tắt các công tắc đầu vào D3..D0: bạn sẽ thấy đầu ra Q vẫn giữ nguyên giá trị cũ. Khi bấm nút Phát xung Clock (↑), cả 4 Flip-Flop đồng thời chốt giá trị từ D sang Q.",
    why: "Xung nhịp và thanh ghi chia quá trình tính toán thành các nhịp đồng bộ. Nhờ các thanh ghi đệm giữa các tầng (IF/ID, ID/EX, EX/MEM, MEM/WB), CPU mới xây dựng được pipeline 5 tầng.",
    specs: [
      ["Cấu tạo mỗi bit", "1 D Flip-Flop (~16–24 transistor)"],
      ["Thời điểm chốt", "Cạnh lên (Rising Edge) của xung CLK"],
      ["Số thanh ghi kiến trúc", "32 thanh ghi 64-bit trên RISC-V"],
      ["Tốc độ truy cập", "Ngay trong cùng chu kỳ xung nhịp (< 0,3 ns)"]
    ],
    lessons: [
      { label: "Chương 02: Thanh ghi và quy ước gọi hàm", href: "../contents/vi/chapter02/" },
      { label: "Chương 03: Thanh ghi pipeline giữa các tầng", href: "../contents/vi/chapter03/" }
    ]
  }
};
