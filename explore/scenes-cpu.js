/* Sơ đồ SVG & mạch tương tác cho CPU, GPU, RAM/Cache, ALU, 7 cổng logic, Full Adder, Barrel Shifter, Comparator, MUX và Thanh ghi */
(function () {
  const S = window.EXPLORE_SCENES;
  const UI = window.EXPLORE_UI;

  /* ==================== CPU (8 BLOCKS + 7-STEP ANIM + FDE) ==================== */
  S.cpu = function (ctx) {
    const en = ctx.lang === "en";
    const cpu7Steps = [
      { ch: "03", title: { vi: "Xung nhịp Clock", en: "The Clock" }, desc: { vi: "Mỗi lần xung nhịp bật từ 0 lên 1 (cạnh lên), mọi thanh ghi trong nhân CPU cùng chốt dữ liệu mới một lượt để bước sang chu kỳ tiếp theo.", en: "Each time the clock rises from 0 to 1, every register in the core latches new state together to advance one cycle." }, lit: ["clock"], wires: [] },
      { ch: "05", title: { vi: "Bus & Cache L1/L2", en: "Bus & L1/L2 Cache" }, desc: { vi: "Giao diện Bus nạp lệnh và dữ liệu từ RAM, giữ bản sao của dữ liệu thường dùng ngay tại Cache L1/L2 bên trong nhân CPU.", en: "The bus interface fetches instructions and data from RAM, keeping frequently used copies inside on-core L1/L2 caches." }, lit: ["cache", "bus"], wires: ["c-w-bus"] },
      { ch: "03", title: { vi: "Control Unit nạp lệnh (Fetch)", en: "Control Unit Fetches" }, desc: { vi: "Khối điều khiển đọc địa chỉ từ PC và nạp lệnh tiếp theo từ Cache L1-I vào thanh ghi lệnh IR.", en: "Control unit uses PC to fetch the next instruction from L1-I cache into IR." }, lit: ["cu", "cache"], wires: ["c-w-fetch"] },
      { ch: "02", title: { vi: "Giải mã lệnh (Decode)", en: "Instruction Decode" }, desc: { vi: "Bộ giải mã tách mã lệnh (opcode) và chỉ số thanh ghi nguồn/đích để bật đúng dây điều khiển.", en: "Decoder splits opcode and register indices to assert control lines." }, lit: ["cu", "dec"], wires: ["c-w-dec"] },
      { ch: "02", title: { vi: "Đọc tập thanh ghi", en: "Read Registers" }, desc: { vi: "Tập thanh ghi xuất đồng thời hai toán hạng A và B đưa xuống đầu vào của khối ALU.", en: "Register file outputs operands A and B to the ALU inputs." }, lit: ["reg"], wires: ["c-w-reg-alu"] },
      { ch: "01", title: { vi: "ALU tính toán (Execute)", en: "ALU Executes" }, desc: { vi: "Khối ALU thực hiện phép cộng, trừ, logic hoặc so sánh và cập nhật các cờ trạng thái Z, C, V, N.", en: "ALU computes the arithmetic or logic operation and updates Z, C, V, N flags." }, lit: ["alu"], wires: ["c-w-reg-alu"] },
      { ch: "03", title: { vi: "Ghi kết quả & tăng PC", en: "Writeback & Advance PC" }, desc: { vi: "Kết quả từ ALU được ghi ngược vào thanh ghi đích (Writeback), còn PC tăng sang địa chỉ lệnh tiếp theo.", en: "ALU result writes back to the destination register and PC advances to the next instruction." }, lit: ["alu", "reg", "cu"], wires: ["c-w-wb"] }
    ];

    ctx.svg.innerHTML = `
      <rect x="52" y="34" width="856" height="552" rx="18" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
      <text x="76" y="64" class="svg-label">${en ? "INSIDE THE CPU CORE — Click any block (including Intel 8086) to zoom in" : "BÊN TRONG NHÂN CPU — Bấm vào từng khối (kể cả bộ giả lập 8086) để phóng to"}</text>

      <path id="c-w-bus" class="wire" d="M 480 545 L 480 500"/>
      <path id="c-w-fetch" class="wire" d="M 215 470 L 215 245"/>
      <path id="c-w-dec" class="wire" d="M 335 168 L 378 168"/>
      <path id="c-w-reg-alu" class="wire" d="M 615 245 L 615 310"/>
      <path id="c-w-wb" class="wire" d="M 735 375 L 788 375 L 788 168 L 735 168"/>

      <g class="svg-node" data-part="cu" data-go="control-unit">
        <rect class="node-box" x="92" y="96" width="242" height="148" rx="12" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2"/>
        <text x="213" y="145" text-anchor="middle" fill="#fff" font-size="15" font-weight="700">Control Unit ↗</text>
        <text x="213" y="172" text-anchor="middle" fill="#a7f3d0" font-size="11.5">Fetch · Decode · Execute</text>
        <text x="213" y="204" text-anchor="middle" fill="#94a3b8" font-size="11">PC · IR · Control Signals</text>
      </g>
      <g class="svg-node" data-part="dec" data-go="decoder">
        <rect class="node-box" x="378" y="96" width="142" height="148" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="449" y="160" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">${en ? "Decoder ↗" : "Bộ giải mã ↗"}</text>
        <text x="449" y="185" text-anchor="middle" fill="#94a3b8" font-size="11">Opcode → Wires</text>
      </g>
      <g class="svg-node" data-part="reg" data-go="registers">
        <rect class="node-box" x="550" y="96" width="185" height="148" rx="12" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2"/>
        <text x="642" y="145" text-anchor="middle" fill="#fff" font-size="15" font-weight="700">${en ? "Registers ↗" : "Thanh ghi ↗"}</text>
        <text x="642" y="174" text-anchor="middle" fill="#a7f3d0" font-size="11.5" font-family="var(--font-mono)">D Flip-Flop · CLK</text>
        <text x="642" y="202" text-anchor="middle" fill="#94a3b8" font-size="11">32 × 64-bit</text>
      </g>
      <g class="svg-node" data-part="clock" data-go="clock">
        <rect class="node-box" x="760" y="96" width="118" height="148" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="819" y="138" text-anchor="middle" fill="#93c5fd" font-size="14" font-weight="700">Clock ↗</text>
        <path d="M 782 182 L 794 182 L 794 158 L 810 158 L 810 182 L 826 182 L 826 158 L 842 158 L 842 182 L 856 182" fill="none" stroke="#60a5fa" stroke-width="2.5"/>
        <text x="819" y="216" text-anchor="middle" fill="#cbd5e1" font-size="11" font-family="var(--font-mono)">3–5 GHz</text>
      </g>

      <g class="svg-node" data-part="i8086" data-go="i8086">
        <rect class="node-box" x="92" y="310" width="320" height="122" rx="12" fill="#1e3a5f" stroke="#60a5fa" stroke-width="2.5"/>
        <text x="252" y="355" text-anchor="middle" fill="#fff" font-size="16" font-weight="700">${en ? "Intel 8086 Emulator ↗" : "Bộ giả lập Intel 8086 ↗"}</text>
        <text x="252" y="380" text-anchor="middle" fill="#bfdbfe" font-size="11.5" font-family="var(--font-mono)">MOV · ADD · SUB · JNZ · RAM</text>
        <text x="252" y="405" text-anchor="middle" fill="#93c5fd" font-size="11">${en ? "Run live assembly with bus dots" : "Chạy mã assembly thật từng bước"}</text>
      </g>

      <g class="svg-node" data-part="alu" data-go="alu">
        <rect class="node-box" x="455" y="310" width="280" height="122" rx="12" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2.5"/>
        <text x="595" y="354" text-anchor="middle" fill="#fff" font-size="16" font-weight="700">ALU 4-bit ↗</text>
        <text x="595" y="380" text-anchor="middle" fill="#a7f3d0" font-size="11.5" font-family="var(--font-mono)">Adder · Logic · Shifter · MUX</text>
        <text x="595" y="405" text-anchor="middle" fill="#94a3b8" font-size="11">${en ? "Click to operate ALU & gates" : "Bấm để vào ALU & mạch số"}</text>
      </g>

      <g class="svg-node" data-part="bus" data-go="bus-interface">
        <rect class="node-box" x="760" y="310" width="118" height="122" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="819" y="366" text-anchor="middle" fill="#fcd34d" font-size="13" font-weight="700">Bus I/F ↗</text>
        <text x="819" y="388" text-anchor="middle" fill="#cbd5e1" font-size="11">Addr / Data</text>
      </g>

      <g class="svg-node" data-part="cache" data-go="cache">
        <rect class="node-box" x="92" y="468" width="786" height="82" rx="12" fill="var(--svg-board)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="485" y="502" text-anchor="middle" fill="#fff" font-size="15" font-weight="700">Cache L1 / L2 / L3 (SRAM 6T) ↗</text>
        <text x="485" y="528" text-anchor="middle" fill="#d1fae5" font-size="11.5" font-family="var(--font-mono)">L1 (~1 ns) · L2 (~4 ns) · L3 (~15 ns) · Cache line 64 byte</text>
      </g>
    `;
    ctx.bindZoom();
    const ctrl = UI.makeStepController(ctx, cpu7Steps, function (idx, st) {
      UI.applyLit(ctx.svg, st ? st.lit : null, st ? st.wires : null);
    }, { playLabel: { vi: "CPU chạy lệnh (7 bước)", en: "How CPU runs an instruction (7 steps)" }, ms: 2300 });
    return function () { ctrl.stop(); };
  };

  /* ==================== CONTROL UNIT (FETCH-DECODE-EXECUTE STEPPER) ==================== */
  S["control-unit"] = function (ctx) {
    const en = ctx.lang === "en";
    const steps = [
      { ch: "03", title: { vi: "Fetch: LOAD R1, 3", en: "Fetch: LOAD R1, 3" }, desc: { vi: "Đọc lệnh tại PC = 0x00 vào thanh ghi lệnh IR.", en: "Fetch instruction at PC = 0x00 into IR." }, pc: "0x00", ir: "LOAD R1, 3", r1: 0, r2: 0, z: 0, lit: ["pc", "mem", "ir"] },
      { ch: "02", title: { vi: "Execute: R1 ← 3", en: "Execute: R1 ← 3" }, desc: { vi: "Ghi hằng số 3 vào thanh ghi R1 và tăng PC lên 0x04.", en: "Store immediate 3 into R1 and advance PC to 0x04." }, pc: "0x04", ir: "LOAD R1, 3", r1: 3, r2: 0, z: 0, lit: ["ir", "reg"] },
      { ch: "02", title: { vi: "Fetch & Execute: LOAD R2, 5", en: "Fetch & Execute: LOAD R2, 5" }, desc: { vi: "Nạp hằng số 5 vào R2 và tăng PC lên 0x08.", en: "Load immediate 5 into R2 and advance PC to 0x08." }, pc: "0x08", ir: "LOAD R2, 5", r1: 3, r2: 5, z: 0, lit: ["pc", "ir", "reg"] },
      { ch: "01", title: { vi: "Execute: ADD R1, R2", en: "Execute: ADD R1, R2" }, desc: { vi: "ALU cộng R1(3) + R2(5) = 8 rồi ghi kết quả lại vào R1.", en: "ALU computes R1(3) + R2(5) = 8 and writes back to R1." }, pc: "0x0C", ir: "ADD R1, R2", r1: 8, r2: 5, z: 0, lit: ["reg", "alu"] },
      { ch: "02", title: { vi: "Execute: SUB R1, R1 (Z = 1)", en: "Execute: SUB R1, R1 (Z = 1)" }, desc: { vi: "ALU trừ R1 − R1 = 0, bật cờ Zero = 1 để quyết định rẽ nhánh.", en: "ALU computes R1 − R1 = 0 and sets Zero flag Z = 1." }, pc: "0x10", ir: "SUB R1, R1", r1: 0, r2: 5, z: 1, lit: ["reg", "alu", "pc"] }
    ];

    ctx.svg.innerHTML = `
      <rect x="70" y="60" width="820" height="495" rx="18" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
      <text x="95" y="96" class="svg-label">${en ? "CONTROL UNIT — Fetch → Decode → Execute Interactive Walkthrough" : "KHỐI ĐIỀU KHIỂN — Mô phỏng chu trình Fetch → Decode → Execute"}</text>
      <g class="svg-node" data-part="pc"><rect class="node-box" x="105" y="135" width="180" height="120" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/><text x="195" y="176" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="700">Program Counter (PC)</text><text id="cu-pc" x="195" y="218" text-anchor="middle" fill="#fff" font-size="22" font-weight="700" font-family="var(--font-mono)">0x00</text></g>
      <g class="svg-node" data-part="mem"><rect class="node-box" x="105" y="315" width="245" height="195" rx="12" fill="var(--svg-board)" stroke="var(--svg-stroke)" stroke-width="2"/><text x="227" y="348" text-anchor="middle" fill="#d1fae5" font-size="13.5" font-weight="700">Instruction Memory</text><text x="128" y="384" fill="#fff" font-size="13" font-family="var(--font-mono)">0x00: LOAD R1, 3</text><text x="128" y="414" fill="#fff" font-size="13" font-family="var(--font-mono)">0x04: LOAD R2, 5</text><text x="128" y="444" fill="#fff" font-size="13" font-family="var(--font-mono)">0x08: ADD  R1, R2</text><text x="128" y="474" fill="#fff" font-size="13" font-family="var(--font-mono)">0x0C: SUB  R1, R1</text></g>
      <g class="svg-node" data-part="ir"><rect class="node-box" x="355" y="135" width="235" height="120" rx="12" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2"/><text x="472" y="176" text-anchor="middle" fill="#a7f3d0" font-size="13" font-weight="700">Instruction Register (IR)</text><text id="cu-ir" x="472" y="218" text-anchor="middle" fill="#fff" font-size="18" font-weight="700" font-family="var(--font-mono)">—</text></g>
      <g class="svg-node" data-part="reg" data-go="registers"><rect class="node-box" x="635" y="135" width="215" height="150" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/><text x="742" y="172" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">${en ? "Registers ↗" : "Thanh ghi ↗"}</text><text id="cu-r1" x="742" y="210" text-anchor="middle" fill="#34d399" font-size="16" font-weight="700" font-family="var(--font-mono)">R1 = 0</text><text id="cu-r2" x="742" y="242" text-anchor="middle" fill="#34d399" font-size="16" font-weight="700" font-family="var(--font-mono)">R2 = 0</text></g>
      <g class="svg-node" data-part="alu" data-go="alu"><rect class="node-box" x="425" y="345" width="425" height="165" rx="14" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2.2"/><text x="637" y="395" text-anchor="middle" fill="#fff" font-size="17" font-weight="700">ALU ↗</text><text id="cu-z" x="637" y="445" text-anchor="middle" fill="#fcd34d" font-size="18" font-weight="700" font-family="var(--font-mono)">Zero Flag (Z) = 0</text></g>
    `;
    ctx.bindZoom();
    const ctrl = UI.makeStepController(ctx, steps, function (idx, st) {
      UI.applyLit(ctx.svg, st ? st.lit : null, []);
      document.getElementById("cu-pc").textContent = st ? st.pc : "0x00";
      document.getElementById("cu-ir").textContent = st ? st.ir : "—";
      document.getElementById("cu-r1").textContent = "R1 = " + (st ? st.r1 : 0);
      document.getElementById("cu-r2").textContent = "R2 = " + (st ? st.r2 : 0);
      document.getElementById("cu-z").textContent = "Zero Flag (Z) = " + (st ? st.z : 0);
    }, { playLabel: { vi: "Chạy chu trình lệnh", en: "Run Fetch-Decode-Execute" }, ms: 2000 });
    return function () { ctrl.stop(); };
  };

  /* ==================== GPU ==================== */
  S.gpu = function (ctx) {
    const en = ctx.lang === "en";
    const steps = [
      { ch: "04", title: { vi: "Nhận lệnh qua PCIe", en: "Commands Arrive via PCIe" }, desc: { vi: "CPU gửi kernel tính toán và con trỏ dữ liệu ma trận sang GPU qua bus PCIe x16.", en: "CPU dispatches compute kernels and tensor pointers over PCIe x16." }, lit: ["pcie"], wires: ["g-w-pcie"] },
      { ch: "04", title: { vi: "Đọc dữ liệu từ HBM / VRAM", en: "Fetch Weights from HBM / VRAM" }, desc: { vi: "Bộ điều khiển bộ nhớ kéo song song hàng nghìn byte từ chồng HBM băng thông nhiều TB/s.", en: "Memory controllers stream thousands of bytes from multi-TB/s HBM stacks." }, lit: ["vram", "mc"], wires: ["g-w-hbm"] },
      { ch: "05", title: { vi: "Đệm tại L2 Cache", en: "Shared L2 Cache" }, desc: { vi: "Dữ liệu dùng chung giữa các khối SM được giữ lại tại L2 Cache trên chip.", en: "Shared L2 cache absorbs reuse across Streaming Multiprocessors." }, lit: ["l2", "mc"], wires: ["g-w-l2"] },
      { ch: "04", title: { vi: "Warp Scheduler điều phối 32 luồng", en: "Warp Scheduler (32 Threads)" }, desc: { vi: "Hàng chục khối SM chạy song song hàng nghìn luồng SIMT để che độ trễ bộ nhớ.", en: "Dozens of SMs switch between resident 32-thread warps to hide memory latency." }, lit: ["sm-grid"], wires: ["g-w-sm"] },
      { ch: "04", title: { vi: "Tensor Core nhân ma trận (MMA)", en: "Tensor Core Matrix Multiply" }, desc: { vi: "Tensor Core thực hiện phép nhân–cộng ma trận D = A × B + C ở BF16/FP16/FP8.", en: "Tensor Cores execute D = A × B + C tiles in BF16/FP16/FP8." }, lit: ["sm-grid", "tensor"], wires: ["g-w-sm", "g-w-l2"] }
    ];

    let sms = "";
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const x = 110 + c * 185, y = 128 + r * 145;
        sms += '<rect x="' + x + '" y="' + y + '" width="165" height="125" rx="10" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="1.8"/>' +
          '<text x="' + (x + 82) + '" y="' + (y + 26) + '" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">SM #' + (r * 3 + c + 1) + '</text>' +
          '<rect x="' + (x + 12) + '" y="' + (y + 38) + '" width="141" height="24" rx="4" fill="#1e3a5f"/><text x="' + (x + 82) + '" y="' + (y + 54) + '" text-anchor="middle" fill="#93c5fd" font-size="10.5" font-family="var(--font-mono)">Warp Scheduler (32t)</text>' +
          '<rect x="' + (x + 12) + '" y="' + (y + 68) + '" width="68" height="44" rx="4" fill="#065f46"/><text x="' + (x + 46) + '" y="' + (y + 94) + '" text-anchor="middle" fill="#a7f3d0" font-size="10.5" font-weight="700">CUDA</text>' +
          '<rect x="' + (x + 85) + '" y="' + (y + 68) + '" width="68" height="44" rx="4" fill="#78350f"/><text x="' + (x + 119) + '" y="' + (y + 94) + '" text-anchor="middle" fill="#fde68a" font-size="10.5" font-weight="700">Tensor</text>';
      }
    }

    ctx.svg.innerHTML = `
      <rect x="65" y="42" width="830" height="535" rx="18" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
      <text x="90" y="74" class="svg-label">${en ? "GPU ARCHITECTURE — Compute Units (SM), Tensor Cores & HBM" : "KIẾN TRÚC GPU — Khối tính toán SM, Tensor Core và HBM"}</text>
      <path id="g-w-pcie" class="wire" d="M 190 520 L 190 480"/>
      <path id="g-w-sm" class="wire" d="M 380 415 L 380 445"/>
      <path id="g-w-l2" class="wire" d="M 665 465 L 700 465"/>
      <path id="g-w-hbm" class="wire" d="M 785 385 L 785 340"/>
      <g class="svg-node" data-part="sm-grid" data-go="compute-units"><rect class="node-box" x="92" y="100" width="575" height="315" rx="14" fill="var(--svg-board)" opacity="0.22" stroke="var(--svg-stroke)" stroke-width="2"/>${sms}</g>
      <g class="svg-node" data-part="tensor" data-go="tensor-cores"><rect class="node-box" x="700" y="100" width="168" height="92" rx="12" fill="var(--svg-chip)" stroke="#f59e0b" stroke-width="2"/><text x="784" y="138" text-anchor="middle" fill="#fde68a" font-size="13.5" font-weight="700">Tensor Core ↗</text><text x="784" y="162" text-anchor="middle" fill="#cbd5e1" font-size="11" font-family="var(--font-mono)">D = A × B + C</text></g>
      <g class="svg-node" data-part="vram" data-go="vram"><rect class="node-box" x="700" y="216" width="168" height="124" rx="12" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2"/><text x="784" y="264" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">VRAM / HBM3 ↗</text><text x="784" y="290" text-anchor="middle" fill="#a7f3d0" font-size="11.5" font-family="var(--font-mono)">2–3,35 TB/s</text></g>
      <g class="svg-node" data-part="mc" data-go="memory-controller"><rect class="node-box" x="700" y="385" width="168" height="120" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/><text x="784" y="440" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">Memory Ctrl ↗</text><text x="784" y="462" text-anchor="middle" fill="#94a3b8" font-size="11">Coalescing &amp; ECC</text></g>
      <g class="svg-node" data-part="l2"><rect class="node-box" x="92" y="442" width="575" height="63" rx="10" fill="var(--svg-board)" stroke="var(--svg-stroke)" stroke-width="2"/><text x="380" y="479" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">L2 Cache (40–96 MB)</text></g>
      <g class="svg-node" data-part="pcie" data-go="display-outputs"><rect class="node-box" x="92" y="520" width="270" height="40" rx="8" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/><text x="227" y="545" text-anchor="middle" fill="#93c5fd" font-size="12" font-weight="700">PCIe x16 · Display Engine ↗</text></g>
    `;
    ctx.bindZoom();
    const ctrl = UI.makeStepController(ctx, steps, function (idx, st) {
      UI.applyLit(ctx.svg, st ? st.lit : null, st ? st.wires : null);
    }, { playLabel: { vi: "Luồng xử lý song song GPU", en: "How GPU processes a batch" }, ms: 2200 });
    return function () { ctrl.stop(); };
  };

  /* ==================== RAM & CACHE HIERARCHY ==================== */
  S.ram = function (ctx) {
    const en = ctx.lang === "en";
    const steps = [
      { ch: "05", title: { vi: "Cache Hit tại L1 (~1 ns)", en: "L1 Cache Hit (~1 ns)" }, desc: { vi: "CPU kiểm tra thẻ Tag trong L1 SRAM (32–64 KB). Trùng Tag → trả dữ liệu sau khoảng 4 chu kỳ.", en: "CPU matches the address Tag in L1 SRAM and returns data in ~4 cycles." }, lit: ["core", "l1"], wires: ["r-w-1"], charge: 85 },
      { ch: "05", title: { vi: "Trượt L1 → Tìm ở L2 & L3", en: "L1 Miss → L2 & L3 Lookup" }, desc: { vi: "Không thấy ở L1, yêu cầu đi xuống L2 (~4 ns) rồi L3 dùng chung giữa các nhân (~15 ns).", en: "Misses cascade down to private L2 (~4 ns) and shared L3 (~15 ns)." }, lit: ["core", "l1", "l2", "l3"], wires: ["r-w-1", "r-w-2", "r-w-3"], charge: 70 },
      { ch: "05", title: { vi: "Trượt Cache → Nạp dòng 64B từ DRAM", en: "Cache Miss → Fetch 64B Line from DRAM" }, desc: { vi: "Bộ điều khiển mở hàng nhớ DRAM (~100 ns) và kéo trọn cache line 64 byte lên L3 → L2 → L1.", en: "Controller activates a DRAM row (~100 ns) and streams a 64-byte line up to L1." }, lit: ["l3", "dram", "line"], wires: ["r-w-4"], charge: 52 },
      { ch: "16", title: { vi: "Chu kỳ làm tươi (Refresh) tụ điện DRAM", en: "DRAM Capacitor Refresh" }, desc: { vi: "Tụ điện trong ô nhớ 1T-1C rò điện dần nên bộ điều khiển phải đọc và nạp lại điện tích mỗi 64 ms.", en: "1T-1C DRAM capacitors leak charge and must be refreshed every 64 ms." }, lit: ["dram", "cell"], wires: [], charge: 100 }
    ];

    ctx.svg.innerHTML = `
      <rect x="55" y="38" width="850" height="545" rx="18" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
      <text x="80" y="72" class="svg-label">${en ? "MEMORY HIERARCHY — From 1 ns L1 SRAM to 100 ns DRAM" : "PHÂN CẤP BỘ NHỚ — Từ SRAM L1 (1 ns) đến DRAM (100 ns)"}</text>
      <path id="r-w-1" class="wire" d="M 225 145 L 270 145"/>
      <path id="r-w-2" class="wire" d="M 415 145 L 460 145"/>
      <path id="r-w-3" class="wire" d="M 605 145 L 650 145"/>
      <path id="r-w-4" class="wire" d="M 745 200 L 745 265"/>
      <g class="svg-node" data-part="core" data-go="cpu"><rect class="node-box" x="85" y="98" width="140" height="96" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/><text x="155" y="142" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">CPU Core ↗</text><text x="155" y="164" text-anchor="middle" fill="#94a3b8" font-size="11" font-family="var(--font-mono)">0,25 ns/cycle</text></g>
      <g class="svg-node" data-part="l1" data-go="sram"><rect class="node-box" x="270" y="98" width="145" height="96" rx="12" fill="#065f46" stroke="var(--accent-bright)" stroke-width="2"/><text x="342" y="138" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">L1 (SRAM) ↗</text><text x="342" y="162" text-anchor="middle" fill="#d1fae5" font-size="11.5" font-family="var(--font-mono)">32–64 KB · ~1 ns</text></g>
      <g class="svg-node" data-part="l2" data-go="cache-l2"><rect class="node-box" x="460" y="98" width="145" height="96" rx="12" fill="#0f5132" stroke="var(--svg-stroke)" stroke-width="2"/><text x="532" y="138" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">L2 Cache ↗</text><text x="532" y="162" text-anchor="middle" fill="#d1fae5" font-size="11.5" font-family="var(--font-mono)">512 KB · ~4 ns</text></g>
      <g class="svg-node" data-part="l3" data-go="cache-l3"><rect class="node-box" x="650" y="98" width="190" height="96" rx="12" fill="#1e3a5f" stroke="var(--svg-stroke)" stroke-width="2"/><text x="745" y="138" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">L3 Cache ↗</text><text x="745" y="162" text-anchor="middle" fill="#bfdbfe" font-size="11.5" font-family="var(--font-mono)">32–96 MB · ~15 ns</text></g>
      <g class="svg-node" data-part="line" data-go="cache-tags"><rect class="node-box" x="85" y="265" width="435" height="120" rx="12" fill="var(--surface)" stroke="var(--svg-stroke)" stroke-width="2"/><text x="105" y="294" class="svg-label">Cache Line = 64 byte (Tag + 64B Data) ↗</text><g transform="translate(105,312)"><rect x="0" y="0" width="95" height="44" rx="5" fill="var(--accent-soft)" stroke="var(--accent-bright)"/><text x="47" y="27" text-anchor="middle" font-size="11.5" font-family="var(--font-mono)" fill="var(--accent)">Tag</text><rect x="103" y="0" width="70" height="44" rx="5" fill="var(--surface-2)" stroke="var(--border)"/><text x="138" y="27" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--ink)">B0..15</text><rect x="179" y="0" width="70" height="44" rx="5" fill="var(--surface-2)" stroke="var(--border)"/><text x="214" y="27" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--ink)">B16..31</text><rect x="255" y="0" width="70" height="44" rx="5" fill="var(--surface-2)" stroke="var(--border)"/><text x="290" y="27" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--ink)">B32..47</text><rect x="331" y="0" width="70" height="44" rx="5" fill="var(--surface-2)" stroke="var(--border)"/><text x="366" y="27" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--ink)">B48..63</text></g></g>
      <g class="svg-node" data-part="dram" data-go="dram"><rect class="node-box" x="550" y="265" width="320" height="285" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/><text x="710" y="298" text-anchor="middle" fill="#fff" font-size="15" font-weight="700">DRAM (~100 ns) ↗</text><text x="710" y="320" text-anchor="middle" fill="#94a3b8" font-size="11.5">1T-1C Cell · Refresh 64 ms</text></g>
      <g class="svg-node" data-part="cell" data-go="memory-cells"><rect class="node-box" x="580" y="340" width="260" height="185" rx="10" fill="#0f172a" stroke="#334155" stroke-width="1.5"/><text x="605" y="368" fill="#93c5fd" font-size="11.5" font-family="var(--font-mono)">Wordline</text><line x1="600" y1="382" x2="820" y2="382" stroke="#60a5fa" stroke-width="2.5"/><text x="605" y="425" fill="#a7f3d0" font-size="11.5" font-family="var(--font-mono)">Bitline</text><line x1="670" y1="382" x2="670" y2="495" stroke="#34d399" stroke-width="2.5"/><rect x="715" y="405" width="95" height="90" rx="8" fill="#1e293b" stroke="#475569"/><text x="762" y="426" text-anchor="middle" fill="#cbd5e1" font-size="11">${en ? "Charge" : "Điện tích"}</text><rect x="732" y="438" width="60" height="44" rx="4" fill="#0f172a" stroke="#64748b"/><rect id="cap-bar" x="734" y="446" width="56" height="34" rx="3" fill="#10b981"/></g>
      <rect x="85" y="415" width="435" height="135" rx="12" fill="var(--surface)" stroke="var(--svg-stroke)" stroke-width="1.5"/><text x="105" y="442" class="svg-label">${en ? "Relative Latency" : "So sánh độ trễ tương đối"}</text><text x="105" y="470" class="svg-sub">L1 (1 ns)</text><rect x="200" y="458" width="12" height="14" rx="3" fill="#10b981"/><text x="105" y="494" class="svg-sub">L2 (4 ns)</text><rect x="200" y="482" width="36" height="14" rx="3" fill="#059669"/><text x="105" y="518" class="svg-sub">L3 (15 ns)</text><rect x="200" y="506" width="95" height="14" rx="3" fill="#2563eb"/><text x="105" y="542" class="svg-sub">RAM (100 ns)</text><rect x="200" y="530" width="295" height="14" rx="3" fill="#d97706"/>
    `;
    ctx.bindZoom();
    const ctrl = UI.makeStepController(ctx, steps, function (idx, st) {
      UI.applyLit(ctx.svg, st ? st.lit : null, st ? st.wires : null);
      const bar = document.getElementById("cap-bar");
      if (bar) {
        const pct = st ? st.charge : 85;
        const h = Math.round(40 * pct / 100);
        bar.setAttribute("y", String(480 - h));
        bar.setAttribute("height", String(h));
        bar.setAttribute("fill", pct < 60 ? "#f59e0b" : "#10b981");
      }
    }, { playLabel: { vi: "Mô phỏng Hit / Miss / Refresh", en: "Simulate Hit / Miss / Refresh" }, ms: 2300 });
    return function () { ctrl.stop(); };
  };

  /* ==================== ARITHMETIC UNIT & LOGIC UNIT GALLERIES ==================== */
  S["arithmetic-unit"] = function (ctx) {
    const en = ctx.lang === "en";
    const items = [
      ["adder", en ? "Full Adder ↗" : "Bộ cộng toàn phần ↗", "2 XOR · 2 AND · 1 OR (Slow-mo)"],
      ["subtractor", en ? "Subtractor ↗" : "Bộ trừ bù hai ↗", "A − B = A + (~B) + 1"],
      ["carry-lookahead", en ? "Carry Lookahead ↗" : "Cộng nhớ trước ↗", "O(log n) · G = A·B, P = A⊕B"],
      ["multiplier", en ? "Multiplier ↗" : "Bộ nhân nhị phân ↗", "Partial Products + CSA Tree"]
    ];
    ctx.svg.innerHTML = '<text x="480" y="80" text-anchor="middle" class="svg-label" style="font-size:18px">' + (en ? "Arithmetic Unit — Click any circuit" : "Khối số học — Bấm vào từng mạch") + '</text>' +
      items.map(function (it, i) {
        const x = (i % 2 === 0) ? 105 : 505, y = (i < 2) ? 140 : 340;
        return '<g class="svg-node" data-go="' + it[0] + '"><rect class="node-box" x="' + x + '" y="' + y + '" width="350" height="160" rx="14" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2.2"/><text x="' + (x + 175) + '" y="' + (y + 72) + '" text-anchor="middle" fill="#fff" font-size="18" font-weight="700">' + it[1] + '</text><text x="' + (x + 175) + '" y="' + (y + 105) + '" text-anchor="middle" fill="#a7f3d0" font-size="12.5" font-family="var(--font-mono)">' + it[2] + '</text></g>';
      }).join("");
    ctx.bindZoom();
    return function () {};
  };

  S["logic-unit"] = function (ctx) {
    const en = ctx.lang === "en";
    const gates = [
      ["and-gate","AND","Y = A · B","74LS08"], ["or-gate","OR","Y = A + B","74LS32"],
      ["not-gate","NOT","Y = ¬A","74LS04"], ["nand-gate","NAND","Y = ¬(A · B)","74LS00"],
      ["nor-gate","NOR","Y = ¬(A + B)","74LS02"], ["xor-gate","XOR","Y = A ⊕ B","74LS86"],
      ["xnor-gate","XNOR","Y = ¬(A ⊕ B)","74LS266"]
    ];
    ctx.svg.innerHTML = '<text x="480" y="68" text-anchor="middle" class="svg-label" style="font-size:18px">' + (en ? "Logic Unit — Click any of the 7 gates to try live switches" : "Khối logic — Bấm vào bất kỳ cổng nào trong 7 cổng để thử trực tiếp") + '</text>' +
      gates.map(function (g, i) {
        const col = i < 4 ? i : (i - 4);
        const x = i < 4 ? (68 + col * 215) : (175 + col * 215);
        const y = i < 4 ? 120 : 345;
        return '<g class="svg-node" data-go="' + g[0] + '"><rect class="node-box" x="' + x + '" y="' + y + '" width="188" height="175" rx="14" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2"/><text x="' + (x + 94) + '" y="' + (y + 62) + '" text-anchor="middle" fill="#fff" font-size="22" font-weight="700" font-family="var(--font-mono)">' + g[1] + '</text><text x="' + (x + 94) + '" y="' + (y + 98) + '" text-anchor="middle" fill="#34d399" font-size="14" font-family="var(--font-mono)">' + g[2] + '</text><text x="' + (x + 94) + '" y="' + (y + 138) + '" text-anchor="middle" fill="#94a3b8" font-size="12">Chip ' + g[3] + ' ↗</text></g>';
      }).join("");
    ctx.bindZoom();
    return function () {};
  };

  /* ==================== SINGLE GATE INTERACTIVE ==================== */
  S.gate = function (ctx) {
    const en = ctx.lang === "en";
    const cur = ctx.node.gate || "AND";
    const fns = {
      AND: function (a,b){return a&b;}, OR: function (a,b){return a|b;}, NOT: function (a){return a?0:1;},
      NAND: function (a,b){return (a&b)?0:1;}, NOR: function (a,b){return (a|b)?0:1;},
      XOR: function (a,b){return a^b;}, XNOR: function (a,b){return (a^b)?0:1;}
    };
    const unary = cur === "NOT";
    let a = 1, b = 0;

    function shape(name) {
      if (name === "NOT") return '<polygon points="400,235 400,385 530,310" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="3"/><circle cx="542" cy="310" r="11" fill="var(--svg-bg)" stroke="var(--accent-bright)" stroke-width="3"/>';
      const bub = (name === "NAND" || name === "NOR" || name === "XNOR") ? '<circle cx="556" cy="310" r="11" fill="var(--svg-bg)" stroke="var(--accent-bright)" stroke-width="3"/>' : "";
      if (name === "AND" || name === "NAND") return '<path d="M 400 225 L 475 225 A 85 85 0 0 1 475 395 L 400 395 Z" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="3"/>' + bub;
      const xa = (name === "XOR" || name === "XNOR") ? '<path d="M 382 225 Q 418 310 382 395" fill="none" stroke="var(--accent-bright)" stroke-width="3"/>' : "";
      return xa + '<path d="M 398 225 Q 434 310 398 395 L 462 395 Q 525 395 546 310 Q 525 225 462 225 Z" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="3"/>' + bub;
    }

    function draw() {
      const y = fns[cur](a, b);
      const outX = unary ? 553 : ((cur === "NAND" || cur === "NOR" || cur === "XNOR") ? 567 : 546);
      ctx.svg.innerHTML = `
        <text x="480" y="74" text-anchor="middle" class="svg-label" style="font-size:20px">${ctx.node.title[ctx.lang]} — ${ctx.node.expr}</text>
        <text x="480" y="102" text-anchor="middle" class="svg-sub">${en ? "Click input switches to flip 0 / 1" : "Bấm công tắc đầu vào để đảo 0 / 1"}</text>
        <path class="wire ${a ? "on" : ""}" d="M 245 ${unary ? 310 : 265} L 402 ${unary ? 310 : 265}"/>
        ${unary ? "" : '<path class="wire ' + (b ? "on" : "") + '" d="M 245 355 L 402 355"/>'}
        <path class="wire ${y ? "on" : ""}" d="M ${outX} 310 L 705 310"/>
        ${shape(cur)}
        <text x="468" y="316" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="var(--font-mono)">${cur}</text>
        <g class="sw-btn" id="sw-a"><rect x="145" y="${unary ? 280 : 235}" width="100" height="60" rx="12" fill="${a ? "var(--accent)" : "var(--svg-chip)"}" stroke="var(--svg-stroke)" stroke-width="2"/><text x="195" y="${unary ? 317 : 272}" text-anchor="middle" fill="#fff" font-size="18" font-weight="700" font-family="var(--font-mono)">A = ${a}</text></g>
        ${unary ? "" : '<g class="sw-btn" id="sw-b"><rect x="145" y="325" width="100" height="60" rx="12" fill="' + (b ? "var(--accent)" : "var(--svg-chip)") + '" stroke="var(--svg-stroke)" stroke-width="2"/><text x="195" y="362" text-anchor="middle" fill="#fff" font-size="18" font-weight="700" font-family="var(--font-mono)">B = ' + b + '</text></g>'}
        <rect x="705" y="275" width="115" height="70" rx="14" fill="${y ? "var(--accent)" : "var(--svg-chip)"}" stroke="${y ? "var(--accent-bright)" : "var(--svg-stroke)"}" stroke-width="2.5"/>
        <text x="762" y="318" text-anchor="middle" fill="#fff" font-size="20" font-weight="700" font-family="var(--font-mono)">Y = ${y}</text>
      `;
      document.getElementById("sw-a").onclick = function () { a = a ? 0 : 1; draw(); };
      const swb = document.getElementById("sw-b");
      if (swb) swb.onclick = function () { b = b ? 0 : 1; draw(); };

      if (ctx.liveBox) {
        let rows = "";
        if (unary) {
          [0,1].forEach(function (va) { rows += "<tr" + (va===a?' class="row-active"':"") + "><td>" + va + "</td><td>" + fns[cur](va) + "</td></tr>"; });
          ctx.liveBox.innerHTML = '<div class="live-box-title">' + (en ? "Live Truth Table" : "Bảng chân trị sống") + ' (' + cur + ')</div><table class="truth-table"><thead><tr><th>A</th><th>Y</th></tr></thead><tbody>' + rows + "</tbody></table>";
        } else {
          [[0,0],[0,1],[1,0],[1,1]].forEach(function (p) { rows += "<tr" + (p[0]===a && p[1]===b?' class="row-active"':"") + "><td>" + p[0] + "</td><td>" + p[1] + "</td><td>" + fns[cur](p[0],p[1]) + "</td></tr>"; });
          ctx.liveBox.innerHTML = '<div class="live-box-title">' + (en ? "Live Truth Table" : "Bảng chân trị sống") + ' (' + cur + ')</div><table class="truth-table"><thead><tr><th>A</th><th>B</th><th>Y</th></tr></thead><tbody>' + rows + "</tbody></table>";
        }
      }
    }
    draw();
    return function () {};
  };

  /* ==================== FULL ADDER (3-STAGE SLOW-MO) ==================== */
  S.adder = function (ctx) {
    const en = ctx.lang === "en";
    let a = 1, b = 1, cin = 0, slow = true, timers = [];
    function clearT() { timers.forEach(clearTimeout); timers = []; }

    function draw(stage) {
      const xor1 = a ^ b, and1 = a & b, sum = xor1 ^ cin, and2 = xor1 & cin, cout = and1 | and2;
      const s1 = stage >= 1, s2 = stage >= 2, s3 = stage >= 3;
      ctx.svg.innerHTML = `
        <text x="480" y="64" text-anchor="middle" class="svg-label" style="font-size:18px">${en ? "Full Adder — 2 gate delays for Sum, 3 for Cout" : "Bộ cộng toàn phần — 2 tầng trễ cho Sum, 3 tầng cho Cout"}</text>
        <text x="330" y="108" text-anchor="middle" class="svg-sub">${en ? "Layer 1" : "Tầng 1"}</text>
        <text x="545" y="108" text-anchor="middle" class="svg-sub">${en ? "Layer 2" : "Tầng 2"}</text>
        <text x="715" y="108" text-anchor="middle" class="svg-sub">${en ? "Layer 3" : "Tầng 3"}</text>
        <path class="wire ${a ? "on" : ""}" d="M 185 175 L 275 175 M 220 175 L 220 355 L 275 355"/>
        <path class="wire ${b ? "on" : ""}" d="M 185 235 L 275 235 M 242 235 L 242 405 L 275 405"/>
        <path class="wire ${cin ? "on" : ""}" d="M 185 480 L 445 480 L 445 235 L 490 235 M 445 340 L 490 340"/>
        <path class="wire ${s1 && xor1 ? "on" : ""}" d="M 385 205 L 490 205 M 420 205 L 420 300 L 490 300"/>
        <path class="wire ${s1 && and1 ? "on" : ""}" d="M 385 380 L 665 380"/>
        <path class="wire ${s2 && sum ? "on" : ""}" d="M 600 220 L 795 220"/>
        <path class="wire ${s2 && and2 ? "on" : ""}" d="M 600 320 L 635 320 L 635 345 L 665 345"/>
        <path class="wire ${s3 && cout ? "on" : ""}" d="M 765 362 L 795 362"/>
        <g class="sw-btn" id="fa-a"><rect x="85" y="148" width="100" height="52" rx="10" fill="${a ? "var(--accent)" : "var(--svg-chip)"}" stroke="var(--svg-stroke)" stroke-width="2"/><text x="135" y="180" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="var(--font-mono)">A = ${a}</text></g>
        <g class="sw-btn" id="fa-b"><rect x="85" y="210" width="100" height="52" rx="10" fill="${b ? "var(--accent)" : "var(--svg-chip)"}" stroke="var(--svg-stroke)" stroke-width="2"/><text x="135" y="242" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="var(--font-mono)">B = ${b}</text></g>
        <g class="sw-btn" id="fa-c"><rect x="85" y="454" width="100" height="52" rx="10" fill="${cin ? "var(--accent)" : "var(--svg-chip)"}" stroke="var(--svg-stroke)" stroke-width="2"/><text x="135" y="486" text-anchor="middle" fill="#fff" font-size="15" font-weight="700" font-family="var(--font-mono)">Cin = ${cin}</text></g>
        <rect x="275" y="160" width="110" height="88" rx="12" fill="var(--svg-chip)" stroke="${s1 && xor1 ? "var(--accent-bright)" : "var(--svg-stroke)"}" stroke-width="2.5"/><text x="330" y="200" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">XOR 1</text><text x="330" y="222" text-anchor="middle" fill="#a7f3d0" font-size="12" font-family="var(--font-mono)">= ${s1 ? xor1 : "?"}</text>
        <rect x="275" y="336" width="110" height="88" rx="12" fill="var(--svg-chip)" stroke="${s1 && and1 ? "var(--accent-bright)" : "var(--svg-stroke)"}" stroke-width="2.5"/><text x="330" y="376" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">AND 1</text><text x="330" y="398" text-anchor="middle" fill="#a7f3d0" font-size="12" font-family="var(--font-mono)">= ${s1 ? and1 : "?"}</text>
        <rect x="490" y="176" width="110" height="88" rx="12" fill="var(--svg-chip)" stroke="${s2 && sum ? "var(--accent-bright)" : "var(--svg-stroke)"}" stroke-width="2.5"/><text x="545" y="216" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">XOR 2</text><text x="545" y="238" text-anchor="middle" fill="#a7f3d0" font-size="12" font-family="var(--font-mono)">= ${s2 ? sum : "?"}</text>
        <rect x="490" y="276" width="110" height="88" rx="12" fill="var(--svg-chip)" stroke="${s2 && and2 ? "var(--accent-bright)" : "var(--svg-stroke)"}" stroke-width="2.5"/><text x="545" y="316" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">AND 2</text><text x="545" y="338" text-anchor="middle" fill="#a7f3d0" font-size="12" font-family="var(--font-mono)">= ${s2 ? and2 : "?"}</text>
        <rect x="665" y="318" width="100" height="88" rx="12" fill="var(--svg-chip)" stroke="${s3 && cout ? "var(--accent-bright)" : "var(--svg-stroke)"}" stroke-width="2.5"/><text x="715" y="358" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">OR</text><text x="715" y="380" text-anchor="middle" fill="#a7f3d0" font-size="12" font-family="var(--font-mono)">= ${s3 ? cout : "?"}</text>
        <rect x="795" y="190" width="110" height="60" rx="12" fill="${s2 && sum ? "var(--accent)" : "var(--svg-chip)"}" stroke="var(--svg-stroke)" stroke-width="2"/><text x="850" y="226" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="var(--font-mono)">Sum = ${s2 ? sum : "?"}</text>
        <rect x="795" y="332" width="110" height="60" rx="12" fill="${s3 && cout ? "var(--accent)" : "var(--svg-chip)"}" stroke="var(--svg-stroke)" stroke-width="2"/><text x="850" y="368" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="var(--font-mono)">Cout = ${s3 ? cout : "?"}</text>
      `;
      document.getElementById("fa-a").onclick = function () { a = a ? 0 : 1; propagate(); };
      document.getElementById("fa-b").onclick = function () { b = b ? 0 : 1; propagate(); };
      document.getElementById("fa-c").onclick = function () { cin = cin ? 0 : 1; propagate(); };

      if (ctx.liveBox) {
        let rows = "";
        for (let m = 0; m < 8; m++) {
          const va = (m>>2)&1, vb = (m>>1)&1, vc = m&1, vs = va^vb^vc, vco = (va&vb)|(vc&(va^vb));
          rows += "<tr" + (va===a&&vb===b&&vc===cin?' class="row-active"':"") + "><td>"+va+"</td><td>"+vb+"</td><td>"+vc+"</td><td>"+vs+"</td><td>"+vco+"</td></tr>";
        }
        ctx.liveBox.innerHTML = '<div class="live-box-title">' + (en ? "Full Adder Truth Table" : "Bảng chân trị Full Adder") + '</div><table class="truth-table"><thead><tr><th>A</th><th>B</th><th>Cin</th><th>Sum</th><th>Cout</th></tr></thead><tbody>' + rows + "</tbody></table>";
      }
    }
    function propagate() {
      clearT();
      if (!slow) { draw(3); return; }
      draw(0);
      timers.push(setTimeout(function () { draw(1); }, 420));
      timers.push(setTimeout(function () { draw(2); }, 840));
      timers.push(setTimeout(function () { draw(3); }, 1260));
    }
    const grp = document.createElement("div"); grp.className = "ctrl-group";
    const bSlow = document.createElement("button"); bSlow.type = "button"; bSlow.className = "btn btn-active";
    bSlow.textContent = en ? "Slow Motion" : "Chế độ chạy chậm";
    bSlow.onclick = function () { slow = !slow; bSlow.classList.toggle("btn-active", slow); propagate(); };
    const bRep = document.createElement("button"); bRep.type = "button"; bRep.className = "btn";
    bRep.textContent = en ? "▶ Replay" : "▶ Phát lại";
    bRep.onclick = propagate;
    grp.appendChild(bSlow); grp.appendChild(bRep); ctx.controls.appendChild(grp);
    propagate();
    return clearT;
  };

  /* ==================== 4-BIT ALU ==================== */
  S.alu = function (ctx) {
    const en = ctx.lang === "en";
    let A = 6, B = 5, op = "ADD";
    const ops = ["ADD","SUB","AND","OR","XOR","SHL","SHR","CMP"];
    function toS4(v) { return (v & 8) ? v - 16 : v; }
    function bin4(v) { return (v & 15).toString(2).padStart(4, "0"); }
    function compute() {
      let y = 0, c = 0, v = 0; const sa = toS4(A), sb = toS4(B);
      if (op === "ADD") { const r = A + B; y = r & 15; c = r > 15 ? 1 : 0; const sr = sa + sb; v = (sr < -8 || sr > 7) ? 1 : 0; }
      else if (op === "SUB" || op === "CMP") { const r = A + ((~B) & 15) + 1; y = r & 15; c = r > 15 ? 1 : 0; const sr = sa - sb; v = (sr < -8 || sr > 7) ? 1 : 0; }
      else if (op === "AND") y = A & B;
      else if (op === "OR") y = A | B;
      else if (op === "XOR") y = A ^ B;
      else if (op === "SHL") { c = (A >> 3) & 1; y = (A << 1) & 15; }
      else if (op === "SHR") { c = A & 1; y = (A >> 1) & 15; }
      return { y: y, z: y === 0 ? 1 : 0, c: c, v: v, n: (y >> 3) & 1 };
    }
    function draw() {
      const res = compute();
      let swA = "", swB = "";
      for (let i = 3; i >= 0; i--) {
        const col = 3 - i, ba = (A >> i) & 1, bb = (B >> i) & 1;
        swA += '<g class="sw-btn" data-reg="A" data-bit="' + i + '"><rect x="' + (95 + col * 58) + '" y="145" width="48" height="48" rx="8" fill="' + (ba ? "var(--accent)" : "var(--svg-chip)") + '" stroke="var(--svg-stroke)" stroke-width="2"/><text x="' + (119 + col * 58) + '" y="176" text-anchor="middle" fill="#fff" font-size="18" font-weight="700" font-family="var(--font-mono)">' + ba + '</text></g>';
        swB += '<g class="sw-btn" data-reg="B" data-bit="' + i + '"><rect x="' + (95 + col * 58) + '" y="355" width="48" height="48" rx="8" fill="' + (bb ? "var(--accent)" : "var(--svg-chip)") + '" stroke="var(--svg-stroke)" stroke-width="2"/><text x="' + (119 + col * 58) + '" y="386" text-anchor="middle" fill="#fff" font-size="18" font-weight="700" font-family="var(--font-mono)">' + bb + '</text></g>';
      }
      const fbox = function (x, lbl, val, d) {
        return '<rect x="' + x + '" y="460" width="122" height="72" rx="10" fill="' + (val ? "var(--accent)" : "var(--svg-chip)") + '" stroke="var(--svg-stroke)" stroke-width="2"/><text x="' + (x + 61) + '" y="492" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="var(--font-mono)">' + lbl + ' = ' + val + '</text><text x="' + (x + 61) + '" y="516" text-anchor="middle" fill="' + (val ? "#ecfdf5" : "#94a3b8") + '" font-size="11">' + d + '</text>';
      };
      ctx.svg.innerHTML = `
        <text x="480" y="60" text-anchor="middle" class="svg-label" style="font-size:18px">4-bit ALU — ${op}</text>
        <text x="208" y="130" text-anchor="middle" class="svg-label">A = ${bin4(A)} (u=${A}, s=${toS4(A)})</text>${swA}
        <text x="208" y="340" text-anchor="middle" class="svg-label">B = ${bin4(B)} (u=${B}, s=${toS4(B)})</text>${swB}
        <path class="wire on" d="M 332 169 L 415 169 L 415 225 L 445 225"/>
        <path class="wire on" d="M 332 379 L 415 379 L 415 335 L 445 335"/>
        <path class="wire on" d="M 620 280 L 685 280"/>
        <polygon points="445,175 620,230 620,330 445,385 445,310 478,280 445,250" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="3"/>
        <text x="538" y="274" text-anchor="middle" fill="#fff" font-size="20" font-weight="700">ALU</text>
        <text x="538" y="298" text-anchor="middle" fill="#34d399" font-size="14" font-weight="700" font-family="var(--font-mono)">${op}</text>
        <rect x="685" y="218" width="215" height="124" rx="14" fill="var(--svg-board)" stroke="var(--accent-bright)" stroke-width="2.5"/>
        <text x="792" y="252" text-anchor="middle" fill="#d1fae5" font-size="13" font-weight="700">${en ? "Result Y (4-bit)" : "Kết quả Y (4 bit)"}</text>
        <text x="792" y="290" text-anchor="middle" fill="#fff" font-size="28" font-weight="700" font-family="var(--font-mono)">${bin4(res.y)}</text>
        <text x="792" y="320" text-anchor="middle" fill="#a7f3d0" font-size="12.5" font-family="var(--font-mono)">u=${res.y} · s=${toS4(res.y)}</text>
        ${fbox(210,"Z",res.z,"Zero")}${fbox(350,"C",res.c,"Carry")}${fbox(490,"V",res.v,"Overflow")}${fbox(630,"N",res.n,"Negative")}
      `;
      ctx.svg.querySelectorAll(".sw-btn").forEach(function (el) {
        el.onclick = function () {
          const bit = Number(el.getAttribute("data-bit"));
          if (el.getAttribute("data-reg") === "A") A ^= (1 << bit); else B ^= (1 << bit);
          draw();
        };
      });
      if (ctx.liveBox) {
        ctx.liveBox.innerHTML = '<div class="live-box-title">' + (en ? "Live ALU State" : "Trạng thái ALU hiện tại") + '</div><div><span class="mono-val">' + op + '</span> · A=<span class="mono-val">' + bin4(A) + '</span>, B=<span class="mono-val">' + bin4(B) + '</span> → Y=<span class="mono-val">' + bin4(res.y) + '</span> (Z=' + res.z + ' C=' + res.c + ' V=' + res.v + ' N=' + res.n + ')</div>';
      }
    }
    const grp = document.createElement("div"); grp.className = "ctrl-group";
    ops.forEach(function (k) {
      const b = document.createElement("button"); b.type = "button"; b.className = "btn" + (k === op ? " btn-active" : ""); b.textContent = k;
      b.onclick = function () { op = k; grp.querySelectorAll("button").forEach(function (x){x.classList.remove("btn-active");}); b.classList.add("btn-active"); draw(); };
      grp.appendChild(b);
    });
    ctx.controls.appendChild(grp);
    draw();
    return function () {};
  };

  /* ==================== 8-BIT BARREL SHIFTER ==================== */
  S.shifter = function (ctx) {
    const en = ctx.lang === "en";
    let bits = [0,1,0,1,1,0,0,1];
    let dir = "L"; // L or R
    let s1 = 1, s2 = 0, s4 = 0;

    function shiftArr(arr, n) {
      const out = arr.slice();
      for (let k = 0; k < n; k++) {
        if (dir === "L") { out.shift(); out.push(0); }
        else { out.pop(); out.unshift(0); }
      }
      return out;
    }

    function draw() {
      const amt = s1 * 1 + s2 * 2 + s4 * 4;
      const out = shiftArr(bits, amt);
      let inSvg = "", outSvg = "";
      for (let i = 0; i < 8; i++) {
        const x = 135 + i * 88;
        inSvg += '<g class="sw-btn" data-i="' + i + '"><rect x="' + x + '" y="125" width="66" height="54" rx="10" fill="' + (bits[i] ? "var(--accent)" : "var(--svg-chip)") + '" stroke="var(--svg-stroke)" stroke-width="2"/><text x="' + (x + 33) + '" y="159" text-anchor="middle" fill="#fff" font-size="18" font-weight="700" font-family="var(--font-mono)">' + bits[i] + '</text></g>';
        outSvg += '<rect x="' + x + '" y="445" width="66" height="54" rx="10" fill="' + (out[i] ? "var(--accent)" : "var(--svg-chip)") + '" stroke="var(--svg-stroke)" stroke-width="2"/><text x="' + (x + 33) + '" y="479" text-anchor="middle" fill="#fff" font-size="18" font-weight="700" font-family="var(--font-mono)">' + out[i] + '</text>';
      }
      const layer = function (y, lbl, on, id) {
        return '<g class="sw-btn" id="' + id + '"><rect x="135" y="' + y + '" width="682" height="54" rx="12" fill="' + (on ? "var(--svg-board)" : "var(--svg-panel)") + '" stroke="' + (on ? "var(--accent-bright)" : "var(--svg-stroke)") + '" stroke-width="2.2"/><text x="476" y="' + (y + 33) + '" text-anchor="middle" fill="' + (on ? "#fff" : "var(--ink)") + '" font-size="14" font-weight="700">' + lbl + ' — ' + (on ? "ON" : "OFF") + '</text></g>';
      };
      ctx.svg.innerHTML = `
        <text x="480" y="62" text-anchor="middle" class="svg-label" style="font-size:18px">${en ? "8-bit Barrel Shifter" : "Bộ dịch bit 8-bit (Barrel Shifter)"} — ${dir === "L" ? "SHL" : "SHR"} ${amt}</text>
        <text x="480" y="92" text-anchor="middle" class="svg-sub">${en ? "Click input bits or toggle the +1, +2, +4 shift layers" : "Bấm các bit đầu vào hoặc bật tắt 3 tầng dịch +1, +2, +4"}</text>
        ${inSvg}
        ${layer(215, (en ? "Layer 0: Shift by 1 bit" : "Tầng 0: Dịch 1 vị trí"), s1, "ly-1")}
        ${layer(285, (en ? "Layer 1: Shift by 2 bits" : "Tầng 1: Dịch 2 vị trí"), s2, "ly-2")}
        ${layer(355, (en ? "Layer 2: Shift by 4 bits" : "Tầng 2: Dịch 4 vị trí"), s4, "ly-4")}
        ${outSvg}
      `;
      ctx.svg.querySelectorAll("[data-i]").forEach(function (el) {
        el.onclick = function () { const i = Number(el.getAttribute("data-i")); bits[i] = bits[i] ? 0 : 1; draw(); };
      });
      document.getElementById("ly-1").onclick = function () { s1 = s1 ? 0 : 1; draw(); };
      document.getElementById("ly-2").onclick = function () { s2 = s2 ? 0 : 1; draw(); };
      document.getElementById("ly-4").onclick = function () { s4 = s4 ? 0 : 1; draw(); };
      if (ctx.liveBox) {
        const iv = parseInt(bits.join(""), 2), ov = parseInt(out.join(""), 2);
        ctx.liveBox.innerHTML = '<div class="live-box-title">' + (en ? "Barrel Shifter Output" : "Kết quả dịch bit") + '</div><div>In: <span class="mono-val">' + bits.join("") + '</span> (' + iv + ') → ' + (dir==="L"?"<<":">>") + ' ' + amt + ' = <span class="mono-val">' + out.join("") + '</span> (' + ov + ')</div>';
      }
    }
    const grp = document.createElement("div"); grp.className = "ctrl-group";
    const bL = document.createElement("button"); bL.type = "button"; bL.className = "btn btn-active"; bL.textContent = en ? "Shift Left (<<)" : "Dịch trái (<<)";
    const bR = document.createElement("button"); bR.type = "button"; bR.className = "btn"; bR.textContent = en ? "Shift Right (>>)" : "Dịch phải (>>)";
    bL.onclick = function () { dir = "L"; bL.classList.add("btn-active"); bR.classList.remove("btn-active"); draw(); };
    bR.onclick = function () { dir = "R"; bR.classList.add("btn-active"); bL.classList.remove("btn-active"); draw(); };
    grp.appendChild(bL); grp.appendChild(bR); ctx.controls.appendChild(grp);
    draw();
    return function () {};
  };

  /* ==================== 4-BIT COMPARATOR ==================== */
  S.comparator = function (ctx) {
    const en = ctx.lang === "en";
    let A = 10, B = 9;
    function draw() {
      let decide = -1;
      for (let i = 3; i >= 0; i--) {
        if (((A >> i) & 1) !== ((B >> i) & 1)) { decide = i; break; }
      }
      const gt = A > B, eq = A === B, lt = A < B;
      let cols = "";
      for (let i = 3; i >= 0; i--) {
        const x = 140 + (3 - i) * 185;
        const ba = (A >> i) & 1, bb = (B >> i) & 1;
        const isDec = i === decide;
        cols += '<rect x="' + (x - 16) + '" y="115" width="132" height="275" rx="14" fill="' + (isDec ? "var(--warn-soft)" : "var(--svg-panel)") + '" stroke="' + (isDec ? "var(--warn)" : "var(--border)") + '" stroke-width="' + (isDec ? 3 : 1.5) + '"/>' +
          '<text x="' + (x + 50) + '" y="142" text-anchor="middle" class="svg-sub">Bit ' + i + (isDec ? (en ? " ★ decides" : " ★ quyết định") : "") + '</text>' +
          '<g class="sw-btn" data-r="A" data-b="' + i + '"><rect x="' + x + '" y="162" width="100" height="58" rx="10" fill="' + (ba ? "var(--accent)" : "var(--svg-chip)") + '" stroke="var(--svg-stroke)" stroke-width="2"/><text x="' + (x + 50) + '" y="198" text-anchor="middle" fill="#fff" font-size="18" font-weight="700" font-family="var(--font-mono)">A' + i + ' = ' + ba + '</text></g>' +
          '<g class="sw-btn" data-r="B" data-b="' + i + '"><rect x="' + x + '" y="262" width="100" height="58" rx="10" fill="' + (bb ? "var(--accent)" : "var(--svg-chip)") + '" stroke="var(--svg-stroke)" stroke-width="2"/><text x="' + (x + 50) + '" y="298" text-anchor="middle" fill="#fff" font-size="18" font-weight="700" font-family="var(--font-mono)">B' + i + ' = ' + bb + '</text></g>' +
          '<text x="' + (x + 50) + '" y="365" text-anchor="middle" class="svg-mono" fill="' + (isDec ? "var(--warn)" : "var(--ink-3)") + '" font-size="15" font-weight="700">' + (ba === bb ? "=" : (ba > bb ? "A > B" : "A < B")) + '</text>';
      }
      const resBox = function (x, lbl, on) {
        return '<rect x="' + x + '" y="445" width="190" height="72" rx="14" fill="' + (on ? "var(--accent)" : "var(--svg-chip)") + '" stroke="var(--svg-stroke)" stroke-width="2.2"/><text x="' + (x + 95) + '" y="489" text-anchor="middle" fill="#fff" font-size="20" font-weight="700" font-family="var(--font-mono)">' + lbl + '</text>';
      };
      ctx.svg.innerHTML = '<text x="480" y="66" text-anchor="middle" class="svg-label" style="font-size:18px">' + (en ? "4-bit Comparator — Scans MSB → LSB" : "Bộ so sánh 4-bit — Quét từ bit cao nhất sang thấp nhất") + ' (A=' + A + ', B=' + B + ')</text>' + cols + resBox(160, "A > B", gt) + resBox(385, "A = B", eq) + resBox(610, "A < B", lt);
      ctx.svg.querySelectorAll(".sw-btn").forEach(function (el) {
        el.onclick = function () {
          const b = Number(el.getAttribute("data-b"));
          if (el.getAttribute("data-r") === "A") A ^= (1 << b); else B ^= (1 << b);
          draw();
        };
      });
    }
    draw();
    return function () {};
  };

  /* ==================== 4:1 MULTIPLEXER ==================== */
  S.multiplexer = function (ctx) {
    const en = ctx.lang === "en";
    let D = [1, 0, 1, 0], S1 = 1, S0 = 0;
    function draw() {
      const sel = (S1 << 1) | S0;
      const y = D[sel];
      let dSvg = "", wSvg = "";
      for (let i = 0; i < 4; i++) {
        const yPos = 145 + i * 95;
        const active = i === sel;
        wSvg += '<path class="wire ' + (active && D[i] ? "on" : (active ? "wire-pulse" : "")) + '" d="M 255 ' + (yPos + 28) + ' L 420 ' + (yPos + 28) + '"/>';
        dSvg += '<g class="sw-btn" data-d="' + i + '"><rect x="145" y="' + yPos + '" width="110" height="56" rx="10" fill="' + (D[i] ? "var(--accent)" : "var(--svg-chip)") + '" stroke="' + (active ? "#f59e0b" : "var(--svg-stroke)") + '" stroke-width="' + (active ? 3 : 2) + '"/><text x="200" y="' + (yPos + 34) + '" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="var(--font-mono)">D' + i + ' = ' + D[i] + '</text></g>';
      }
      ctx.svg.innerHTML = `
        <text x="480" y="66" text-anchor="middle" class="svg-label" style="font-size:19px">${en ? "4:1 Multiplexer — Select bits S1, S0 choose channel D" + sel : "Bộ đa hợp 4:1 — Cặp chân chọn S1, S0 đang dẫn kênh D" + sel}</text>
        ${wSvg}
        <path class="wire ${y ? "on" : ""}" d="M 595 315 L 725 315"/>
        <path class="wire on" d="M 480 510 L 480 450 M 540 510 L 540 432"/>
        ${dSvg}
        <polygon points="420,125 595,210 595,420 420,490" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="3"/>
        <text x="505" y="305" text-anchor="middle" fill="#fff" font-size="20" font-weight="700">MUX 4:1</text>
        <text x="505" y="334" text-anchor="middle" fill="#fcd34d" font-size="14" font-family="var(--font-mono)">Y = D${sel}</text>
        <rect x="725" y="280" width="120" height="70" rx="14" fill="${y ? "var(--accent)" : "var(--svg-chip)"}" stroke="var(--svg-stroke)" stroke-width="2.5"/>
        <text x="785" y="323" text-anchor="middle" fill="#fff" font-size="20" font-weight="700" font-family="var(--font-mono)">Y = ${y}</text>
        <g class="sw-btn" id="sw-s1"><rect x="415" y="510" width="95" height="54" rx="10" fill="${S1 ? "#d97706" : "var(--svg-chip)"}" stroke="var(--svg-stroke)" stroke-width="2"/><text x="462" y="544" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="var(--font-mono)">S1 = ${S1}</text></g>
        <g class="sw-btn" id="sw-s0"><rect x="525" y="510" width="95" height="54" rx="10" fill="${S0 ? "#d97706" : "var(--svg-chip)"}" stroke="var(--svg-stroke)" stroke-width="2"/><text x="572" y="544" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="var(--font-mono)">S0 = ${S0}</text></g>
      `;
      ctx.svg.querySelectorAll("[data-d]").forEach(function (el) {
        el.onclick = function () { const i = Number(el.getAttribute("data-d")); D[i] = D[i] ? 0 : 1; draw(); };
      });
      document.getElementById("sw-s1").onclick = function () { S1 = S1 ? 0 : 1; draw(); };
      document.getElementById("sw-s0").onclick = function () { S0 = S0 ? 0 : 1; draw(); };
    }
    draw();
    return function () {};
  };

  /* ==================== 4-BIT CLOCKED REGISTER ==================== */
  S.registers = function (ctx) {
    const en = ctx.lang === "en";
    let D = [1, 0, 1, 0], Q = [0, 0, 0, 0], clkHigh = false, pTimer = null;
    function draw() {
      let cols = "";
      for (let i = 0; i < 4; i++) {
        const x = 155 + i * 180, d = D[i], q = Q[i];
        cols += '<g class="sw-btn" data-d="' + i + '"><rect x="' + x + '" y="110" width="110" height="54" rx="10" fill="' + (d ? "var(--accent)" : "var(--svg-chip)") + '" stroke="var(--svg-stroke)" stroke-width="2"/><text x="' + (x + 55) + '" y="143" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="var(--font-mono)">D' + (3 - i) + ' = ' + d + '</text></g>' +
          '<path class="wire ' + (d ? "on" : "") + '" d="M ' + (x + 55) + ' 164 L ' + (x + 55) + ' 230"/>' +
          '<rect x="' + x + '" y="230" width="110" height="130" rx="12" fill="var(--svg-chip)" stroke="' + (clkHigh ? "var(--accent-bright)" : "var(--svg-stroke)") + '" stroke-width="' + (clkHigh ? 3 : 2) + '"/><text x="' + (x + 55) + '" y="274" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">D Flip-Flop</text><text x="' + (x + 55) + '" y="298" text-anchor="middle" fill="#94a3b8" font-size="11.5" font-family="var(--font-mono)">Bit ' + (3 - i) + '</text><polygon points="' + (x + 42) + ',340 ' + (x + 55) + ',326 ' + (x + 68) + ',340" fill="none" stroke="' + (clkHigh ? "#34d399" : "#60a5fa") + '" stroke-width="2"/>' +
          '<path class="wire ' + (q ? "on" : "") + '" d="M ' + (x + 55) + ' 360 L ' + (x + 55) + ' 455"/>' +
          '<rect x="' + x + '" y="455" width="110" height="58" rx="10" fill="' + (q ? "var(--accent)" : "var(--svg-chip)") + '" stroke="' + (q ? "var(--accent-bright)" : "var(--svg-stroke)") + '" stroke-width="2.5"/><text x="' + (x + 55) + '" y="490" text-anchor="middle" fill="#fff" font-size="17" font-weight="700" font-family="var(--font-mono)">Q' + (3 - i) + ' = ' + q + '</text>';
      }
      ctx.svg.innerHTML = '<text x="480" y="64" text-anchor="middle" class="svg-label" style="font-size:18px">' + (en ? "4-bit Register — Flip D switches, then pulse Clock (↑) to latch Q" : "Thanh ghi 4-bit — Đổi đầu vào D rồi bấm xung Clock (↑) để chốt sang Q") + '</text>' +
        '<path class="wire ' + (clkHigh ? "on wire-pulse" : "") + '" d="M 85 405 L 750 405 M 210 405 L 210 360 M 390 405 L 390 360 M 570 405 L 570 360 M 750 405 L 750 360"/>' +
        '<text x="85" y="395" class="svg-mono" fill="' + (clkHigh ? "var(--accent)" : "var(--blue)") + '" font-size="13" font-weight="700">CLK ' + (clkHigh ? "↑ (1)" : "(0)") + '</text>' + cols;
      ctx.svg.querySelectorAll(".sw-btn").forEach(function (el) {
        el.onclick = function () { const i = Number(el.getAttribute("data-d")); D[i] = D[i] ? 0 : 1; draw(); };
      });
      if (ctx.liveBox) {
        const dStr = D.join(""), qStr = Q.join("");
        ctx.liveBox.innerHTML = '<div class="live-box-title">' + (en ? "Register State" : "Trạng thái Thanh ghi") + '</div><div>D: <span class="mono-val">' + dStr + '</span> (' + parseInt(dStr,2) + ') · Q: <span class="mono-val">' + qStr + '</span> (' + parseInt(qStr,2) + ')</div>';
      }
    }
    const grp = document.createElement("div"); grp.className = "ctrl-group";
    const bClk = document.createElement("button"); bClk.type = "button"; bClk.className = "btn btn-primary";
    bClk.textContent = en ? "⚡ Pulse Clock (↑)" : "⚡ Phát xung Clock (↑)";
    bClk.onclick = function () { if (pTimer) clearTimeout(pTimer); clkHigh = true; Q = D.slice(); draw(); pTimer = setTimeout(function () { clkHigh = false; draw(); }, 450); };
    const bClr = document.createElement("button"); bClr.type = "button"; bClr.className = "btn";
    bClr.textContent = en ? "Reset Q" : "Xóa Q về 0000";
    bClr.onclick = function () { Q = [0,0,0,0]; draw(); };
    grp.appendChild(bClk); grp.appendChild(bClr); ctx.controls.appendChild(grp);
    draw();
    return function () { if (pTimer) clearTimeout(pTimer); };
  };
})();
