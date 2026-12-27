/* Sơ đồ SVG và bộ điều khiển mô phỏng tự xây dựng cho /explore/ */
window.EXPLORE_SCENES = (function () {
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function makeStepController(controlsEl, bannerEl, badgeEl, textEl, steps, onStep, opts) {
    opts = opts || {};
    let idx = -1;
    let timer = null;
    let slow = false;
    const baseMs = opts.ms || 2200;

    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      updateBtns();
    }
    function show(i) {
      idx = i;
      if (idx < 0) {
        bannerEl.hidden = true;
        onStep(-1, null);
      } else {
        const st = steps[idx];
        bannerEl.hidden = false;
        badgeEl.textContent = "Bước " + (idx + 1) + "/" + steps.length;
        textEl.textContent = st.title + ": " + st.desc;
        onStep(idx, st);
      }
      updateBtns();
    }
    function next() {
      if (idx + 1 >= steps.length) {
        stop();
        show(0);
      } else {
        show(idx + 1);
      }
    }
    function play() {
      if (timer) { stop(); return; }
      if (idx < 0 || idx >= steps.length - 1) show(0);
      timer = setInterval(function () {
        if (idx + 1 >= steps.length) { stop(); }
        else { show(idx + 1); }
      }, slow ? baseMs * 1.8 : baseMs);
      updateBtns();
    }

    const left = document.createElement("div");
    left.className = "ctrl-group";
    const btnPlay = document.createElement("button");
    btnPlay.type = "button";
    btnPlay.className = "btn btn-primary";
    btnPlay.onclick = play;

    const btnStep = document.createElement("button");
    btnStep.type = "button";
    btnStep.className = "btn";
    btnStep.textContent = "Từng bước →";
    btnStep.onclick = function () { stop(); next(); };

    const btnSlow = document.createElement("button");
    btnSlow.type = "button";
    btnSlow.className = "btn";
    btnSlow.textContent = "Chậm 0,5×";
    btnSlow.onclick = function () {
      slow = !slow;
      btnSlow.classList.toggle("btn-active", slow);
      if (timer) { stop(); play(); }
    };

    const btnReset = document.createElement("button");
    btnReset.type = "button";
    btnReset.className = "btn";
    btnReset.textContent = "Đặt lại";
    btnReset.onclick = function () { stop(); show(-1); };

    left.appendChild(btnPlay);
    left.appendChild(btnStep);
    if (opts.allowSlow !== false) left.appendChild(btnSlow);
    left.appendChild(btnReset);
    controlsEl.appendChild(left);

    function updateBtns() {
      btnPlay.textContent = timer ? "❚❚ Tạm dừng" : ("▶ " + (opts.playLabel || "Chạy mô phỏng"));
    }
    updateBtns();
    return { stop: stop, show: show };
  }

  /* ==================== 0. COMPUTER ==================== */
  function renderComputer(ctx) {
    const bootSteps = [
      { title: "Nguồn chờ +5VSB", desc: "Bộ nguồn (PSU) đổi điện xoay chiều thành nguồn chờ +5VSB nuôi mạch khởi động trên bo mạch chủ.", lit: ["psu", "motherboard"], wires: ["w-psu-mb"] },
      { title: "Bấm nút nguồn", desc: "Nút nguồn gửi tín hiệu kích hoạt về chipset để đánh thức toàn bộ hệ thống.", lit: ["pwrbtn", "motherboard"], wires: ["w-pwr-mb"] },
      { title: "Bật đường nguồn chính", desc: "PSU cấp các mức 12 V, 5 V và 3,3 V ổn định cho bo mạch chủ, CPU, RAM, GPU và SSD.", lit: ["psu", "motherboard", "cpu", "ram", "gpu", "ssd"], wires: ["w-psu-mb"] },
      { title: "Xung nhịp & thoát Reset", desc: "Bộ tạo xung nhịp ổn định, PSU báo PWR_OK, CPU thoát trạng thái Reset và sẵn sàng chạy lệnh đầu tiên.", lit: ["motherboard", "cpu"], wires: [] },
      { title: "Chạy UEFI / BIOS", desc: "CPU đọc mã khởi tạo từ chip Flash UEFI trên bo mạch chủ để cấu hình bộ điều khiển bộ nhớ và PCIe.", lit: ["motherboard", "cpu"], wires: [] },
      { title: "POST kiểm tra phần cứng", desc: "UEFI kiểm tra nhanh CPU, dung lượng RAM, card đồ họa GPU và danh sách ổ đĩa SSD.", lit: ["cpu", "ram", "gpu", "ssd"], wires: ["w-cpu-ram", "w-cpu-gpu"] },
      { title: "Nạp Bootloader từ SSD", desc: "UEFI đọc tệp khởi động (EFI/GRUB) từ phân vùng hệ thống trên SSD nạp vào RAM.", lit: ["ssd", "ram", "cpu"], wires: ["w-ssd-ram"] },
      { title: "Khởi động hạt nhân OS", desc: "Bootloader giải nén hạt nhân Linux/OS vào RAM, thiết lập bảng trang bộ nhớ ảo, ngắt và bộ lập lịch.", lit: ["ram", "cpu"], wires: ["w-cpu-ram"] },
      { title: "Nạp Driver & Màn hình", desc: "Hệ điều hành nạp trình điều khiển thiết bị, GPU xuất khung hình ra màn hình, bàn phím/chuột sẵn sàng.", lit: ["cpu", "gpu", "monitor", "io"], wires: ["w-cpu-gpu", "w-gpu-mon"] }
    ];

    ctx.svg.innerHTML = `
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-bright)"/>
        </marker>
      </defs>
      <!-- Wires -->
      <path id="w-gpu-mon" class="wire" d="M 480 340 L 315 340 L 315 240 L 290 240"/>
      <path id="w-io-mb" class="wire" d="M 275 430 L 365 430 L 365 360 L 405 360"/>
      <path id="w-psu-mb" class="wire" d="M 505 510 L 505 460"/>
      <path id="w-pwr-mb" class="wire" d="M 860 115 L 820 115 L 820 155"/>
      <path id="w-cpu-ram" class="wire" d="M 625 215 L 675 215"/>
      <path id="w-cpu-gpu" class="wire" d="M 555 275 L 555 315"/>
      <path id="w-ssd-ram" class="wire" d="M 730 485 L 730 280"/>

      <!-- Monitor -->
      <g class="svg-node" data-part="monitor">
        <rect class="node-box" x="45" y="95" width="245" height="175" rx="14" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <rect x="60" y="110" width="215" height="130" rx="6" fill="var(--svg-board)" opacity="0.88"/>
        <rect x="75" y="128" width="110" height="58" rx="4" fill="#ffffff" opacity="0.85"/>
        <rect x="135" y="155" width="120" height="65" rx="4" fill="#e2e8f0" opacity="0.92"/>
        <rect x="148" y="270" width="40" height="32" fill="var(--svg-stroke)"/>
        <rect x="115" y="300" width="105" height="10" rx="5" fill="var(--svg-stroke)"/>
        <text class="svg-label" x="167" y="82" text-anchor="middle">Màn hình (Output)</text>
      </g>

      <!-- Keyboard & Mouse -->
      <g class="svg-node" data-part="io">
        <rect class="node-box" x="45" y="365" width="195" height="82" rx="10" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <g fill="var(--svg-stroke)" opacity="0.55">
          <rect x="60" y="380" width="20" height="12" rx="2"/><rect x="85" y="380" width="20" height="12" rx="2"/><rect x="110" y="380" width="20" height="12" rx="2"/><rect x="135" y="380" width="20" height="12" rx="2"/><rect x="160" y="380" width="20" height="12" rx="2"/><rect x="185" y="380" width="40" height="12" rx="2"/>
          <rect x="60" y="398" width="28" height="12" rx="2"/><rect x="93" y="398" width="20" height="12" rx="2"/><rect x="118" y="398" width="20" height="12" rx="2"/><rect x="143" y="398" width="20" height="12" rx="2"/><rect x="168" y="398" width="57" height="12" rx="2"/>
          <rect x="78" y="418" width="115" height="14" rx="3"/>
        </g>
        <rect class="node-box" x="255" y="378" width="46" height="68" rx="20" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <line x1="278" y1="378" x2="278" y2="408" stroke="var(--svg-stroke)" stroke-width="1.5"/>
        <text class="svg-label" x="167" y="472" text-anchor="middle">Bàn phím &amp; Chuột (Input)</text>
      </g>

      <!-- PC Case -->
      <rect x="375" y="55" width="535" height="525" rx="18" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
      <text class="svg-label" x="395" y="83">Thùng máy (System Unit) — bấm vào linh kiện để phóng to</text>

      <!-- Power Button -->
      <g class="svg-node" data-part="pwrbtn">
        <rect class="node-box" x="850" y="95" width="42" height="42" rx="10" fill="var(--surface)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <circle cx="871" cy="116" r="10" fill="none" stroke="var(--accent-bright)" stroke-width="2.5"/>
        <line x1="871" y1="103" x2="871" y2="114" stroke="var(--accent-bright)" stroke-width="2.5" stroke-linecap="round"/>
      </g>

      <!-- Motherboard clickable backdrop -->
      <g class="svg-node" data-part="motherboard" data-go="motherboard">
        <rect class="node-box" x="405" y="108" width="430" height="352" rx="12" fill="var(--svg-board)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="422" y="132" fill="#d1fae5" font-size="13" font-weight="700" font-family="var(--font-ui)">Bo mạch chủ (Mainboard) ↗</text>
      </g>

      <!-- CPU -->
      <g class="svg-node" data-part="cpu" data-go="cpu">
        <rect class="node-box" x="490" y="155" width="135" height="120" rx="10" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2"/>
        <rect x="520" y="182" width="75" height="62" rx="6" fill="var(--surface-2)" opacity="0.18"/>
        <text x="557" y="210" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="700" font-family="var(--font-ui)">CPU ↗</text>
        <text x="557" y="232" text-anchor="middle" fill="#a7f3d0" font-size="11" font-family="var(--font-mono)">ALU · Cache · CU</text>
      </g>

      <!-- RAM -->
      <g class="svg-node" data-part="ram" data-go="ram">
        <rect class="node-box" x="675" y="148" width="135" height="132" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <rect x="692" y="162" width="18" height="104" rx="3" fill="#34d399" opacity="0.8"/>
        <rect x="718" y="162" width="18" height="104" rx="3" fill="#34d399" opacity="0.6"/>
        <rect x="744" y="162" width="18" height="104" rx="3" fill="#34d399" opacity="0.8"/>
        <rect x="770" y="162" width="18" height="104" rx="3" fill="#34d399" opacity="0.6"/>
        <text x="742" y="298" text-anchor="middle" fill="#d1fae5" font-size="13" font-weight="700" font-family="var(--font-ui)">RAM &amp; Cache ↗</text>
      </g>

      <!-- GPU -->
      <g class="svg-node" data-part="gpu" data-go="gpu">
        <rect class="node-box" x="435" y="318" width="375" height="86" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <circle cx="510" cy="361" r="24" fill="none" stroke="#64748b" stroke-width="3" stroke-dasharray="10 6"/>
        <circle cx="735" cy="361" r="24" fill="none" stroke="#64748b" stroke-width="3" stroke-dasharray="10 6"/>
        <text x="622" y="357" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="700" font-family="var(--font-ui)">GPU (PCIe x16) ↗</text>
        <text x="622" y="378" text-anchor="middle" fill="#93c5fd" font-size="11.5" font-family="var(--font-mono)">SM · Tensor Cores · HBM</text>
      </g>

      <!-- PSU -->
      <g class="svg-node" data-part="psu">
        <rect class="node-box" x="405" y="485" width="215" height="72" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="512" y="518" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700" font-family="var(--font-ui)">Bộ nguồn (PSU)</text>
        <text x="512" y="538" text-anchor="middle" fill="#fcd34d" font-size="11" font-family="var(--font-mono)">+5VSB · 12V · 5V · 3.3V</text>
      </g>

      <!-- SSD -->
      <g class="svg-node" data-part="ssd" data-go="ssd">
        <rect class="node-box" x="645" y="485" width="235" height="72" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="762" y="518" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700" font-family="var(--font-ui)">SSD NVMe (Lưu trữ) ↗</text>
        <text x="762" y="538" text-anchor="middle" fill="#a7f3d0" font-size="11" font-family="var(--font-mono)">Controller · NAND Flash</text>
      </g>
    `;

    ctx.bindZoom();
    const ctrl = makeStepController(ctx.controls, ctx.banner, ctx.badge, ctx.stepText, bootSteps, function (idx, st) {
      ctx.svg.querySelectorAll(".svg-node").forEach(function (el) {
        const p = el.getAttribute("data-part");
        el.classList.remove("lit", "dimmed");
        if (st) {
          if (st.lit.indexOf(p) >= 0) el.classList.add("lit");
          else el.classList.add("dimmed");
        }
      });
      ctx.svg.querySelectorAll(".wire").forEach(function (w) {
        w.classList.remove("on", "wire-pulse");
        if (st && st.wires.indexOf(w.id) >= 0) w.classList.add("on", "wire-pulse");
      });
    }, { playLabel: "Khởi động máy (9 bước)", ms: 2300 });

    const hint = document.createElement("span");
    hint.className = "ctrl-hint";
    hint.textContent = "Mẹo: bấm vào Bo mạch chủ, CPU, GPU, RAM hoặc SSD để phóng to.";
    ctx.controls.appendChild(hint);
    return function () { ctrl.stop(); };
  }

  /* ==================== 1. MOTHERBOARD ==================== */
  function renderMotherboard(ctx) {
    const steps = [
      { title: "Cấp nguồn VRM", desc: "Đầu nguồn ATX 24-pin nhận 12 V từ PSU, mạch VRM hạ xuống ~1,1 V dòng lớn nuôi nhân CPU.", lit: ["atx", "vrm", "cpu"], wires: ["mb-w-pwr"] },
      { title: "Kênh bộ nhớ trực tiếp", desc: "CPU trao đổi dữ liệu trực tiếp với các thanh RAM qua các đường đồng cân bằng độ dài (DDR4/DDR5).", lit: ["cpu", "ram"], wires: ["mb-w-ram"] },
      { title: "Làn PCIe tốc độ cao", desc: "16 làn PCIe nối thẳng CPU tới khe GPU và 4 làn tới khe M.2 NVMe SSD để đạt băng thông hàng chục GB/s.", lit: ["cpu", "gpu", "ssd"], wires: ["mb-w-gpu", "mb-w-ssd"] },
      { title: "Chipset & UEFI", desc: "Chipset điều phối USB, mạng, âm thanh; chip Flash UEFI giữ mã khởi động khi tắt nguồn.", lit: ["cpu", "chipset", "uefi", "clock"], wires: ["mb-w-chip"] }
    ];

    ctx.svg.innerHTML = `
      <rect x="75" y="45" width="810" height="530" rx="18" fill="var(--svg-board)" stroke="var(--svg-stroke)" stroke-width="3"/>
      <text x="100" y="78" fill="#d1fae5" font-size="16" font-weight="700" font-family="var(--font-ui)">BO MẠCH CHỦ (MAINBOARD PCB)</text>

      <!-- Traces -->
      <path id="mb-w-pwr" class="wire" d="M 815 160 L 760 160 L 760 95 L 330 95 L 330 140"/>
      <path id="mb-w-ram" class="wire" d="M 480 230 L 585 230"/>
      <path id="mb-w-gpu" class="wire" d="M 380 315 L 380 390"/>
      <path id="mb-w-ssd" class="wire" d="M 445 315 L 445 485 L 555 485"/>
      <path id="mb-w-chip" class="wire" d="M 480 275 L 685 275 L 685 370"/>

      <!-- VRM -->
      <g class="svg-node" data-part="vrm">
        <rect class="node-box" x="150" y="130" width="110" height="175" rx="8" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="205" y="210" text-anchor="middle" fill="#fcd34d" font-size="13" font-weight="700">Mạch VRM</text>
        <text x="205" y="230" text-anchor="middle" fill="#cbd5e1" font-size="11">12V → ~1.1V</text>
      </g>

      <!-- CPU Socket -->
      <g class="svg-node" data-part="cpu" data-go="cpu">
        <rect class="node-box" x="295" y="140" width="185" height="175" rx="12" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2.5"/>
        <text x="387" y="220" text-anchor="middle" fill="#ffffff" font-size="18" font-weight="700">Đế CPU ↗</text>
        <text x="387" y="244" text-anchor="middle" fill="#a7f3d0" font-size="12" font-family="var(--font-mono)">Bấm để vào CPU</text>
      </g>

      <!-- RAM Slots -->
      <g class="svg-node" data-part="ram" data-go="ram">
        <rect class="node-box" x="585" y="125" width="150" height="205" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <rect x="605" y="145" width="20" height="165" rx="3" fill="#34d399" opacity="0.85"/>
        <rect x="635" y="145" width="20" height="165" rx="3" fill="#34d399" opacity="0.55"/>
        <rect x="665" y="145" width="20" height="165" rx="3" fill="#34d399" opacity="0.85"/>
        <rect x="695" y="145" width="20" height="165" rx="3" fill="#34d399" opacity="0.55"/>
        <text x="660" y="114" text-anchor="middle" fill="#d1fae5" font-size="13" font-weight="700">Khe RAM DDR ↗</text>
      </g>

      <!-- ATX 24-pin -->
      <g class="svg-node" data-part="atx">
        <rect class="node-box" x="805" y="135" width="52" height="180" rx="8" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
        <text x="831" y="225" text-anchor="middle" fill="#fcd34d" font-size="11" font-weight="700" transform="rotate(-90 831 225)">ATX 24-PIN</text>
      </g>

      <!-- PCIe x16 GPU Slot -->
      <g class="svg-node" data-part="gpu" data-go="gpu">
        <rect class="node-box" x="150" y="390" width="420" height="58" rx="8" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="360" y="424" text-anchor="middle" fill="#ffffff" font-size="15" font-weight="700">Khe PCIe x16 — Card đồ họa GPU ↗</text>
      </g>

      <!-- M.2 NVMe SSD -->
      <g class="svg-node" data-part="ssd" data-go="ssd">
        <rect class="node-box" x="555" y="468" width="245" height="62" rx="8" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="677" y="504" text-anchor="middle" fill="#a7f3d0" font-size="14" font-weight="700">Khe M.2 NVMe SSD ↗</text>
      </g>

      <!-- Chipset -->
      <g class="svg-node" data-part="chipset">
        <rect class="node-box" x="625" y="370" width="120" height="78" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="685" y="407" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700">Chipset</text>
        <text x="685" y="426" text-anchor="middle" fill="#94a3b8" font-size="11">USB · LAN · SATA</text>
      </g>

      <!-- Clock & UEFI -->
      <g class="svg-node" data-part="clock">
        <rect class="node-box" x="150" y="480" width="150" height="52" rx="8" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="225" y="511" text-anchor="middle" fill="#93c5fd" font-size="12.5" font-weight="700">Bộ tạo xung Clock</text>
      </g>
      <g class="svg-node" data-part="uefi">
        <rect class="node-box" x="320" y="480" width="160" height="52" rx="8" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="400" y="511" text-anchor="middle" fill="#e2e8f0" font-size="12.5" font-weight="700">Chip Flash UEFI</text>
      </g>
    `;

    ctx.bindZoom();
    const ctrl = makeStepController(ctx.controls, ctx.banner, ctx.badge, ctx.stepText, steps, function (idx, st) {
      ctx.svg.querySelectorAll(".svg-node").forEach(function (el) {
        const p = el.getAttribute("data-part");
        el.classList.remove("lit", "dimmed");
        if (st) {
          if (st.lit.indexOf(p) >= 0) el.classList.add("lit");
          else el.classList.add("dimmed");
        }
      });
      ctx.svg.querySelectorAll(".wire").forEach(function (w) {
        w.classList.remove("on", "wire-pulse");
        if (st && st.wires.indexOf(w.id) >= 0) w.classList.add("on", "wire-pulse");
      });
    }, { playLabel: "Luồng kết nối bo mạch", ms: 2200 });

    return function () { ctrl.stop(); };
  }

  /* ==================== 2. CPU ==================== */
  function renderCpu(ctx) {
    const cpu7Steps = [
      { title: "Xung nhịp Clock", desc: "Đồng hồ phát hàng tỷ xung mỗi giây; mỗi cạnh lên đồng bộ chuyển trạng thái của toàn nhân.", lit: ["clock"], wires: [] },
      { title: "Bus & Cache L1/L2", desc: "Giao diện Bus nạp lệnh và dữ liệu từ RAM, giữ bản sao nóng ngay tại Cache L1/L2 sát nhân.", lit: ["cache"], wires: ["c-w-bus"] },
      { title: "Control Unit nạp lệnh (Fetch)", desc: "Khối điều khiển đọc địa chỉ từ PC, lấy lệnh tiếp theo từ L1-I vào thanh ghi lệnh IR.", lit: ["cu", "cache"], wires: ["c-w-fetch"] },
      { title: "Giải mã lệnh (Decode)", desc: "Bộ giải mã tách mã lệnh (opcode) và chỉ số thanh ghi nguồn/đích để phát tín hiệu điều khiển.", lit: ["cu", "dec"], wires: ["c-w-dec"] },
      { title: "Đọc tập thanh ghi", desc: "Tập thanh ghi xuất đồng thời hai toán hạng A và B đưa xuống đầu vào của ALU.", lit: ["reg"], wires: ["c-w-reg-alu"] },
      { title: "ALU thực thi (Execute)", desc: "Khối ALU tính phép cộng/trừ/logic và cập nhật các cờ trạng thái Zero, Carry, Overflow.", lit: ["alu"], wires: ["c-w-reg-alu"] },
      { title: "Ghi kết quả & tăng PC", desc: "Kết quả từ ALU được ghi ngược về thanh ghi đích (Writeback), còn PC tăng sang lệnh kế tiếp.", lit: ["alu", "reg", "cu"], wires: ["c-w-wb"] }
    ];

    const fdeProg = [
      { asm: "LOAD R1, 3", phase: "Fetch → Decode → Execute", pc: "0x00", r1: 3, r2: 0, z: 0, lit: ["cu", "reg"], wires: ["c-w-fetch", "c-w-wb"], desc: "Nạp hằng số 3 vào thanh ghi R1; PC tăng lên 0x04." },
      { asm: "LOAD R2, 5", phase: "Fetch → Decode → Execute", pc: "0x04", r1: 3, r2: 5, z: 0, lit: ["cu", "reg"], wires: ["c-w-fetch", "c-w-wb"], desc: "Nạp hằng số 5 vào thanh ghi R2; PC tăng lên 0x08." },
      { asm: "ADD R1, R2", phase: "Fetch → Decode → ALU → WB", pc: "0x08", r1: 8, r2: 5, z: 0, lit: ["dec", "reg", "alu"], wires: ["c-w-reg-alu", "c-w-wb"], desc: "ALU cộng R1(3) + R2(5) = 8 rồi ghi lại vào R1." },
      { asm: "SUB R1, R1", phase: "Fetch → Decode → ALU (Z=1)", pc: "0x0C", r1: 0, r2: 5, z: 1, lit: ["dec", "reg", "alu"], wires: ["c-w-reg-alu", "c-w-wb"], desc: "ALU trừ R1 − R1 = 0, bật cờ Zero = 1." }
    ];

    ctx.svg.innerHTML = `
      <rect x="60" y="38" width="840" height="545" rx="18" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
      <text x="85" y="70" class="svg-label">BÊN TRONG NHÂN CPU (SILICON DIE) — bấm ALU, Thanh ghi hoặc mạch số để phóng to</text>

      <!-- Internal buses -->
      <path id="c-w-bus" class="wire" d="M 480 540 L 480 495"/>
      <path id="c-w-fetch" class="wire" d="M 250 470 L 250 245"/>
      <path id="c-w-dec" class="wire" d="M 335 170 L 390 170"/>
      <path id="c-w-reg-alu" class="wire" d="M 600 245 L 600 315"/>
      <path id="c-w-wb" class="wire" d="M 735 380 L 790 380 L 790 170 L 735 170"/>

      <!-- Control Unit -->
      <g class="svg-node" data-part="cu">
        <rect class="node-box" x="105" y="100" width="230" height="145" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="220" y="142" text-anchor="middle" fill="#ffffff" font-size="15" font-weight="700">Control Unit (CU)</text>
        <text x="220" y="166" text-anchor="middle" fill="#94a3b8" font-size="11.5">Fetch · Decode · Execute</text>
        <text id="cpu-pc-txt" x="220" y="205" text-anchor="middle" fill="#34d399" font-size="13" font-family="var(--font-mono)">PC: 0x00 | IR: —</text>
      </g>

      <!-- Decoder -->
      <g class="svg-node" data-part="dec">
        <rect class="node-box" x="390" y="100" width="145" height="145" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="462" y="160" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700">Bộ giải mã</text>
        <text x="462" y="182" text-anchor="middle" fill="#94a3b8" font-size="11.5">Opcode → Tín hiệu</text>
      </g>

      <!-- Registers -->
      <g class="svg-node" data-part="reg" data-go="register">
        <rect class="node-box" x="565" y="100" width="170" height="145" rx="12" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2"/>
        <text x="650" y="138" text-anchor="middle" fill="#ffffff" font-size="15" font-weight="700">Thanh ghi ↗</text>
        <text id="cpu-reg-txt" x="650" y="176" text-anchor="middle" fill="#a7f3d0" font-size="12.5" font-family="var(--font-mono)">R1=0  R2=0</text>
        <text id="cpu-flag-txt" x="650" y="204" text-anchor="middle" fill="#fcd34d" font-size="12" font-family="var(--font-mono)">Flag Z = 0</text>
      </g>

      <!-- Clock -->
      <g class="svg-node" data-part="clock">
        <rect class="node-box" x="760" y="100" width="110" height="145" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="815" y="142" text-anchor="middle" fill="#93c5fd" font-size="14" font-weight="700">Clock</text>
        <path d="M 780 185 L 792 185 L 792 162 L 808 162 L 808 185 L 824 185 L 824 162 L 840 162 L 840 185 L 852 185" fill="none" stroke="#60a5fa" stroke-width="2.5"/>
        <text x="815" y="218" text-anchor="middle" fill="#cbd5e1" font-size="11" font-family="var(--font-mono)">~4 GHz</text>
      </g>

      <!-- ALU -->
      <g class="svg-node" data-part="alu" data-go="alu">
        <rect class="node-box" x="455" y="315" width="280" height="115" rx="12" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2.5"/>
        <text x="595" y="358" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="700">Khối ALU 4-bit ↗</text>
        <text x="595" y="382" text-anchor="middle" fill="#a7f3d0" font-size="12" font-family="var(--font-mono)">ADD · SUB · AND · OR · XOR · SHL</text>
        <text x="595" y="406" text-anchor="middle" fill="#94a3b8" font-size="11">Bấm để thao tác trực tiếp với ALU</text>
      </g>

      <!-- Sub-circuits zoom shortcuts -->
      <g class="svg-node" data-part="logic" data-go="logic">
        <rect class="node-box" x="105" y="315" width="155" height="115" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="182" y="362" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700">Cổng logic ↗</text>
        <text x="182" y="386" text-anchor="middle" fill="#a7f3d0" font-size="11.5">7 cổng + bảng chân trị</text>
      </g>
      <g class="svg-node" data-part="adder" data-go="adder">
        <rect class="node-box" x="280" y="315" width="155" height="115" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="357" y="362" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700">Full Adder ↗</text>
        <text x="357" y="386" text-anchor="middle" fill="#a7f3d0" font-size="11.5">Lan truyền từng cổng</text>
      </g>

      <!-- Cache L1/L2/L3 -->
      <g class="svg-node" data-part="cache" data-go="ram">
        <rect class="node-box" x="105" y="465" width="765" height="75" rx="12" fill="var(--svg-board)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="487" y="498" text-anchor="middle" fill="#ffffff" font-size="15" font-weight="700">Cache L1 / L2 / L3 &amp; Giao diện Bus bộ nhớ ↗</text>
        <text x="487" y="522" text-anchor="middle" fill="#d1fae5" font-size="11.5" font-family="var(--font-mono)">L1 (~1 ns) · L2 (~4 ns) · L3 (~15 ns) · Cache line 64 byte</text>
      </g>
    `;

    ctx.bindZoom();
    let activeStop = function () {};

    function applyHighlight(lit, wires) {
      ctx.svg.querySelectorAll(".svg-node").forEach(function (el) {
        const p = el.getAttribute("data-part");
        el.classList.remove("lit", "dimmed");
        if (lit) {
          if (lit.indexOf(p) >= 0) el.classList.add("lit");
          else el.classList.add("dimmed");
        }
      });
      ctx.svg.querySelectorAll(".wire").forEach(function (w) {
        w.classList.remove("on", "wire-pulse");
        if (wires && wires.indexOf(w.id) >= 0) w.classList.add("on", "wire-pulse");
      });
    }

    function mountMode(mode) {
      activeStop();
      ctx.controls.innerHTML = "";
      ctx.banner.hidden = true;
      applyHighlight(null, null);
      document.getElementById("cpu-pc-txt").textContent = "PC: 0x00 | IR: —";
      document.getElementById("cpu-reg-txt").textContent = "R1=0  R2=0";
      document.getElementById("cpu-flag-txt").textContent = "Flag Z = 0";

      const modeGrp = document.createElement("div");
      modeGrp.className = "ctrl-group";
      const b1 = document.createElement("button");
      b1.type = "button";
      b1.className = "btn" + (mode === "7steps" ? " btn-active" : "");
      b1.textContent = "CPU 7 bước";
      b1.onclick = function () { mountMode("7steps"); };
      const b2 = document.createElement("button");
      b2.type = "button";
      b2.className = "btn" + (mode === "fde" ? " btn-active" : "");
      b2.textContent = "Fetch–Decode–Execute";
      b2.onclick = function () { mountMode("fde"); };
      modeGrp.appendChild(b1);
      modeGrp.appendChild(b2);
      ctx.controls.appendChild(modeGrp);

      if (mode === "7steps") {
        const ctrl = makeStepController(ctx.controls, ctx.banner, ctx.badge, ctx.stepText, cpu7Steps, function (idx, st) {
          applyHighlight(st ? st.lit : null, st ? st.wires : null);
        }, { playLabel: "Chạy 7 bước", ms: 2100 });
        activeStop = ctrl.stop;
      } else {
        const steps = fdeProg.map(function (p) {
          return { title: p.asm + " (" + p.phase + ")", desc: p.desc, raw: p };
        });
        const ctrl = makeStepController(ctx.controls, ctx.banner, ctx.badge, ctx.stepText, steps, function (idx, st) {
          if (!st) {
            applyHighlight(null, null);
            document.getElementById("cpu-pc-txt").textContent = "PC: 0x00 | IR: —";
            document.getElementById("cpu-reg-txt").textContent = "R1=0  R2=0";
            document.getElementById("cpu-flag-txt").textContent = "Flag Z = 0";
            return;
          }
          const r = st.raw;
          applyHighlight(r.lit, r.wires);
          document.getElementById("cpu-pc-txt").textContent = "PC: " + r.pc + " | " + r.asm;
          document.getElementById("cpu-reg-txt").textContent = "R1=" + r.r1 + "  R2=" + r.r2;
          document.getElementById("cpu-flag-txt").textContent = "Flag Z = " + r.z;
        }, { playLabel: "Chạy chương trình", ms: 2000 });
        activeStop = ctrl.stop;
      }
    }

    mountMode("7steps");
    return function () { activeStop(); };
  }

  /* ==================== 3. GPU ==================== */
  function renderGpu(ctx) {
    const steps = [
      { title: "Nhận lệnh qua PCIe", desc: "CPU gửi kernel tính toán và con trỏ dữ liệu ma trận sang GPU qua bus PCIe x16.", lit: ["pcie"], wires: ["g-w-pcie"] },
      { title: "Đọc trọng số từ HBM / VRAM", desc: "Bộ điều khiển bộ nhớ đọc song song hàng nghìn byte từ các chồng HBM băng thông nhiều TB/s.", lit: ["hbm", "mc"], wires: ["g-w-hbm"] },
      { title: "Đệm tại L2 Cache", desc: "Dữ liệu dùng chung giữa các khối tính toán được giữ tại L2 Cache trên chip để giảm đọc HBM.", lit: ["l2", "mc"], wires: ["g-w-l2"] },
      { title: "Warp Scheduler phân phối 32 luồng", desc: "Hàng chục SM đồng loạt chạy hàng nghìn luồng SIMT; khi một warp chờ dữ liệu, warp khác thế chỗ ngay.", lit: ["sm-grid"], wires: ["g-w-sm"] },
      { title: "Tensor Core nhân ma trận (MMA)", desc: "Các khối Tensor Core thực hiện phép D = A × B + C ở FP16/BF16/FP8 và ghi kết quả ngược ra L2/HBM.", lit: ["sm-grid", "tensor"], wires: ["g-w-sm", "g-w-l2"] }
    ];

    let sms = "";
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const x = 110 + c * 185;
        const y = 130 + r * 145;
        sms += `
          <rect x="${x}" y="${y}" width="165" height="125" rx="10" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="1.8"/>
          <text x="${x + 82}" y="${y + 26}" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700">SM #${r * 3 + c + 1}</text>
          <rect x="${x + 12}" y="${y + 38}" width="141" height="24" rx="4" fill="#1e3a5f"/>
          <text x="${x + 82}" y="${y + 54}" text-anchor="middle" fill="#93c5fd" font-size="10.5" font-family="var(--font-mono)">Warp Scheduler (32t)</text>
          <rect x="${x + 12}" y="${y + 68}" width="68" height="44" rx="4" fill="#065f46"/>
          <text x="${x + 46}" y="${y + 94}" text-anchor="middle" fill="#a7f3d0" font-size="10.5" font-weight="700">CUDA</text>
          <rect x="${x + 85}" y="${y + 68}" width="68" height="44" rx="4" fill="#78350f"/>
          <text x="${x + 119}" y="${y + 94}" text-anchor="middle" fill="#fde68a" font-size="10.5" font-weight="700">Tensor</text>
        `;
      }
    }

    ctx.svg.innerHTML = `
      <rect x="65" y="42" width="830" height="535" rx="18" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
      <text x="90" y="75" class="svg-label">KIẾN TRÚC GPU — XỬ LÝ SONG SONG &amp; TENSOR CORES</text>

      <path id="g-w-pcie" class="wire" d="M 190 520 L 190 480"/>
      <path id="g-w-sm" class="wire" d="M 380 415 L 380 445"/>
      <path id="g-w-l2" class="wire" d="M 665 465 L 710 465"/>
      <path id="g-w-hbm" class="wire" d="M 785 385 L 785 340"/>

      <g class="svg-node" data-part="sm-grid">
        <rect class="node-box" x="92" y="102" width="575" height="315" rx="14" fill="var(--svg-board)" opacity="0.22" stroke="var(--svg-stroke)" stroke-width="2"/>
        ${sms}
      </g>

      <g class="svg-node" data-part="tensor">
        <rect class="node-box" x="700" y="102" width="168" height="90" rx="12" fill="var(--svg-chip)" stroke="#f59e0b" stroke-width="2"/>
        <text x="784" y="138" text-anchor="middle" fill="#fde68a" font-size="13.5" font-weight="700">Tensor Core</text>
        <text x="784" y="162" text-anchor="middle" fill="#cbd5e1" font-size="11" font-family="var(--font-mono)">D = A × B + C</text>
        <text x="784" y="180" text-anchor="middle" fill="#94a3b8" font-size="10.5">FP16 / BF16 / FP8</text>
      </g>

      <g class="svg-node" data-part="hbm">
        <rect class="node-box" x="700" y="218" width="168" height="122" rx="12" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2"/>
        <text x="784" y="264" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700">VRAM / HBM3</text>
        <text x="784" y="288" text-anchor="middle" fill="#a7f3d0" font-size="11.5" font-family="var(--font-mono)">2–3,35 TB/s</text>
        <text x="784" y="310" text-anchor="middle" fill="#94a3b8" font-size="10.5">Trọng số &amp; KV-cache</text>
      </g>

      <g class="svg-node" data-part="mc">
        <rect class="node-box" x="700" y="385" width="168" height="120" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="784" y="440" text-anchor="middle" fill="#ffffff" font-size="13.5" font-weight="700">Memory Controller</text>
        <text x="784" y="462" text-anchor="middle" fill="#94a3b8" font-size="11">Giao tiếp HBM đa kênh</text>
      </g>

      <g class="svg-node" data-part="l2">
        <rect class="node-box" x="92" y="442" width="575" height="63" rx="10" fill="var(--svg-board)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="380" y="479" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700">L2 Cache dùng chung toàn GPU (40–96 MB)</text>
      </g>

      <g class="svg-node" data-part="pcie">
        <rect class="node-box" x="92" y="520" width="240" height="40" rx="8" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="212" y="545" text-anchor="middle" fill="#93c5fd" font-size="12.5" font-weight="700">Giao tiếp PCIe x16 / NVLink</text>
      </g>
    `;

    const ctrl = makeStepController(ctx.controls, ctx.banner, ctx.badge, ctx.stepText, steps, function (idx, st) {
      ctx.svg.querySelectorAll(".svg-node").forEach(function (el) {
        const p = el.getAttribute("data-part");
        el.classList.remove("lit", "dimmed");
        if (st) {
          if (st.lit.indexOf(p) >= 0) el.classList.add("lit");
          else el.classList.add("dimmed");
        }
      });
      ctx.svg.querySelectorAll(".wire").forEach(function (w) {
        w.classList.remove("on", "wire-pulse");
        if (st && st.wires.indexOf(w.id) >= 0) w.classList.add("on", "wire-pulse");
      });
    }, { playLabel: "Chạy luồng GPU", ms: 2200 });
    return function () { ctrl.stop(); };
  }

  /* ==================== 4. RAM & CACHE ==================== */
  function renderRam(ctx) {
    const steps = [
      { title: "Cache Hit tại L1 (~1 ns)", desc: "CPU tìm địa chỉ trong L1 SRAM (32–64 KB). Trùng thẻ tag: trả dữ liệu sau khoảng 4 chu kỳ.", lit: ["core", "l1"], wires: ["r-w-1"], charge: 85 },
      { title: "L1 Miss → Tra L2 (~4 ns) & L3 (~15 ns)", desc: "Không có ở L1, yêu cầu đi xuống L2 rồi L3 dùng chung giữa các nhân.", lit: ["core", "l1", "l2", "l3"], wires: ["r-w-1", "r-w-2", "r-w-3"], charge: 70 },
      { title: "Cache Miss → Nạp dòng 64B từ DRAM (~100 ns)", desc: "RAM mở hàng nhớ DRAM và kéo trọn một cache line 64 byte lên L3 → L2 → L1.", lit: ["l3", "dram", "line"], wires: ["r-w-4"], charge: 55 },
      { title: "Chu kỳ Refresh tụ điện DRAM", desc: "Tụ điện trong ô nhớ 1T-1C rò điện dần; bộ điều khiển phải đọc và nạp lại điện tích định kỳ (mỗi 64 ms).", lit: ["dram", "cell"], wires: [], charge: 100 }
    ];

    ctx.svg.innerHTML = `
      <rect x="55" y="38" width="850" height="545" rx="18" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
      <text x="80" y="72" class="svg-label">PHÂN CẤP BỘ NHỚ: TỪ SRAM L1 (1 ns) ĐẾN DRAM (100 ns)</text>

      <path id="r-w-1" class="wire" d="M 225 145 L 270 145"/>
      <path id="r-w-2" class="wire" d="M 415 145 L 460 145"/>
      <path id="r-w-3" class="wire" d="M 605 145 L 650 145"/>
      <path id="r-w-4" class="wire" d="M 745 200 L 745 265"/>

      <!-- Ladder -->
      <g class="svg-node" data-part="core">
        <rect class="node-box" x="85" y="98" width="140" height="96" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="155" y="142" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700">Nhân CPU</text>
        <text x="155" y="164" text-anchor="middle" fill="#94a3b8" font-size="11" font-family="var(--font-mono)">0,25 ns/chu kỳ</text>
      </g>
      <g class="svg-node" data-part="l1">
        <rect class="node-box" x="270" y="98" width="145" height="96" rx="12" fill="#065f46" stroke="var(--accent-bright)" stroke-width="2"/>
        <text x="342" y="138" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700">L1 Cache</text>
        <text x="342" y="160" text-anchor="middle" fill="#d1fae5" font-size="11.5" font-family="var(--font-mono)">32–64 KB · ~1 ns</text>
        <text x="342" y="180" text-anchor="middle" fill="#a7f3d0" font-size="10.5">SRAM 6T</text>
      </g>
      <g class="svg-node" data-part="l2">
        <rect class="node-box" x="460" y="98" width="145" height="96" rx="12" fill="#0f5132" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="532" y="138" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700">L2 Cache</text>
        <text x="532" y="160" text-anchor="middle" fill="#d1fae5" font-size="11.5" font-family="var(--font-mono)">512 KB · ~4 ns</text>
        <text x="532" y="180" text-anchor="middle" fill="#a7f3d0" font-size="10.5">Riêng mỗi nhân</text>
      </g>
      <g class="svg-node" data-part="l3">
        <rect class="node-box" x="650" y="98" width="190" height="96" rx="12" fill="#1e3a5f" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="745" y="138" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700">L3 Cache</text>
        <text x="745" y="160" text-anchor="middle" fill="#bfdbfe" font-size="11.5" font-family="var(--font-mono)">32–96 MB · ~15 ns</text>
        <text x="745" y="180" text-anchor="middle" fill="#93c5fd" font-size="10.5">Dùng chung các nhân</text>
      </g>

      <!-- Cache Line 64B -->
      <g class="svg-node" data-part="line">
        <rect class="node-box" x="85" y="265" width="435" height="120" rx="12" fill="var(--surface)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="105" y="294" class="svg-label">Một Cache Line = 64 byte (16 số int 32-bit liên tiếp)</text>
        <g transform="translate(105,312)">
          <rect x="0" y="0" width="95" height="44" rx="5" fill="var(--accent-soft)" stroke="var(--accent-bright)"/>
          <text x="47" y="27" text-anchor="middle" font-size="11.5" font-family="var(--font-mono)" fill="var(--accent)">Tag</text>
          <rect x="103" y="0" width="70" height="44" rx="5" fill="var(--surface-2)" stroke="var(--border)"/>
          <text x="138" y="27" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--ink)">B0..15</text>
          <rect x="179" y="0" width="70" height="44" rx="5" fill="var(--surface-2)" stroke="var(--border)"/>
          <text x="214" y="27" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--ink)">B16..31</text>
          <rect x="255" y="0" width="70" height="44" rx="5" fill="var(--surface-2)" stroke="var(--border)"/>
          <text x="290" y="27" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--ink)">B32..47</text>
          <rect x="331" y="0" width="70" height="44" rx="5" fill="var(--surface-2)" stroke="var(--border)"/>
          <text x="366" y="27" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--ink)">B48..63</text>
        </g>
      </g>

      <!-- DRAM & 1T-1C cell -->
      <g class="svg-node" data-part="dram">
        <rect class="node-box" x="550" y="265" width="320" height="285" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="710" y="298" text-anchor="middle" fill="#ffffff" font-size="15" font-weight="700">RAM chính (DRAM · ~100 ns)</text>
        <text x="710" y="320" text-anchor="middle" fill="#94a3b8" font-size="11.5">Ô nhớ 1 Transistor + 1 Tụ điện (1T-1C)</text>
      </g>
      <g class="svg-node" data-part="cell">
        <rect class="node-box" x="580" y="340" width="260" height="185" rx="10" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>
        <text x="605" y="368" fill="#93c5fd" font-size="11.5" font-family="var(--font-mono)">Wordline (hàng)</text>
        <line x1="600" y1="382" x2="820" y2="382" stroke="#60a5fa" stroke-width="2.5"/>
        <text x="605" y="425" fill="#a7f3d0" font-size="11.5" font-family="var(--font-mono)">Bitline (cột)</text>
        <line x1="670" y1="382" x2="670" y2="495" stroke="#34d399" stroke-width="2.5"/>
        <rect x="715" y="405" width="95" height="90" rx="8" fill="#1e293b" stroke="#475569"/>
        <text x="762" y="426" text-anchor="middle" fill="#cbd5e1" font-size="11">Điện tích tụ</text>
        <rect x="732" y="438" width="60" height="44" rx="4" fill="#0f172a" stroke="#64748b"/>
        <rect id="cap-bar" x="734" y="446" width="56" height="34" rx="3" fill="#10b981"/>
      </g>

      <!-- Latency bar -->
      <rect x="85" y="415" width="435" height="135" rx="12" fill="var(--surface)" stroke="var(--svg-stroke)" stroke-width="1.5"/>
      <text x="105" y="442" class="svg-label">So sánh độ trễ tương đối</text>
      <text x="105" y="470" class="svg-sub">L1 (1 ns)</text><rect x="200" y="458" width="12" height="14" rx="3" fill="#10b981"/>
      <text x="105" y="494" class="svg-sub">L2 (4 ns)</text><rect x="200" y="482" width="36" height="14" rx="3" fill="#059669"/>
      <text x="105" y="518" class="svg-sub">L3 (15 ns)</text><rect x="200" y="506" width="95" height="14" rx="3" fill="#2563eb"/>
      <text x="105" y="542" class="svg-sub">RAM (100 ns)</text><rect x="200" y="530" width="295" height="14" rx="3" fill="#d97706"/>
    `;

    const ctrl = makeStepController(ctx.controls, ctx.banner, ctx.badge, ctx.stepText, steps, function (idx, st) {
      ctx.svg.querySelectorAll(".svg-node").forEach(function (el) {
        const p = el.getAttribute("data-part");
        el.classList.remove("lit", "dimmed");
        if (st) {
          if (st.lit.indexOf(p) >= 0) el.classList.add("lit");
          else el.classList.add("dimmed");
        }
      });
      ctx.svg.querySelectorAll(".wire").forEach(function (w) {
        w.classList.remove("on", "wire-pulse");
        if (st && st.wires.indexOf(w.id) >= 0) w.classList.add("on", "wire-pulse");
      });
      const bar = document.getElementById("cap-bar");
      if (bar) {
        const pct = st ? st.charge : 85;
        const h = Math.round(40 * pct / 100);
        bar.setAttribute("y", String(480 - h));
        bar.setAttribute("height", String(h));
        bar.setAttribute("fill", pct < 60 ? "#f59e0b" : "#10b981");
      }
    }, { playLabel: "Mô phỏng Hit / Miss / Refresh", ms: 2300 });
    return function () { ctrl.stop(); };
  }

  /* ==================== 5. SSD ==================== */
  function renderSsd(ctx) {
    let mode = "seq";
    let timer = null;
    let tick = 0;

    ctx.svg.innerHTML = `
      <rect x="65" y="45" width="830" height="530" rx="18" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
      <text x="90" y="78" class="svg-label">Ổ CỨNG SSD NVMe — BỘ ĐIỀU KHIỂN, DRAM BUFFER VÀ NAND FLASH</text>

      <path id="s-w-host" class="wire on wire-pulse" d="M 190 290 L 250 290"/>
      <path id="s-w-c0" class="wire" d="M 455 230 L 535 160"/>
      <path id="s-w-c1" class="wire" d="M 455 270 L 535 265"/>
      <path id="s-w-c2" class="wire" d="M 455 310 L 535 370"/>
      <path id="s-w-c3" class="wire" d="M 455 350 L 535 475"/>

      <!-- Host PCIe -->
      <rect x="85" y="230" width="105" height="120" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
      <text x="137" y="286" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="700">PCIe x4</text>
      <text x="137" y="306" text-anchor="middle" fill="#cbd5e1" font-size="11">NVMe Queue</text>

      <!-- Controller + DRAM -->
      <rect x="250" y="165" width="205" height="250" rx="12" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2"/>
      <text x="352" y="202" text-anchor="middle" fill="#ffffff" font-size="15" font-weight="700">SSD Controller</text>
      <text x="352" y="226" text-anchor="middle" fill="#a7f3d0" font-size="11.5">Ánh xạ FTL · ECC · Wear-level</text>
      <rect x="275" y="255" width="155" height="65" rx="8" fill="#1e3a5f" stroke="#60a5fa"/>
      <text x="352" y="284" text-anchor="middle" fill="#ffffff" font-size="12.5" font-weight="700">DRAM Buffer</text>
      <text x="352" y="304" text-anchor="middle" fill="#bfdbfe" font-size="11">Bảng ánh xạ LBA → Page</text>
      <text id="ssd-stat" x="352" y="385" text-anchor="middle" fill="#34d399" font-size="13" font-weight="700" font-family="var(--font-mono)">Tuần tự: ~6,8 GB/s</text>

      <!-- 4 NAND Flash dies -->
      ${[0,1,2,3].map(function (i) {
        const y = 115 + i * 105;
        let pages = "";
        for (let p = 0; p < 6; p++) {
          pages += '<rect id="nand-' + i + '-' + p + '" x="' + (560 + p * 46) + '" y="' + (y + 38) + '" width="38" height="34" rx="4" fill="#1e293b" stroke="#475569"/>';
        }
        return '<rect x="535" y="' + y + '" width="320" height="88" rx="10" fill="var(--svg-board)" stroke="var(--svg-stroke)" stroke-width="1.8"/>' +
               '<text x="555" y="' + (y + 24) + '" fill="#d1fae5" font-size="12.5" font-weight="700">NAND Die #' + (i + 1) + ' (Pages 4–16 KB)</text>' + pages;
      }).join("")}
    `;

    function renderTick() {
      for (let i = 0; i < 4; i++) {
        const w = document.getElementById("s-w-c" + i);
        if (w) w.classList.remove("on", "wire-pulse");
        for (let p = 0; p < 6; p++) {
          const cell = document.getElementById("nand-" + i + "-" + p);
          if (cell) cell.setAttribute("fill", "#1e293b");
        }
      }
      if (mode === "seq") {
        const col = tick % 6;
        for (let i = 0; i < 4; i++) {
          const w = document.getElementById("s-w-c" + i);
          if (w) w.classList.add("on", "wire-pulse");
          const cell = document.getElementById("nand-" + i + "-" + col);
          if (cell) cell.setAttribute("fill", "#10b981");
        }
        ctx.banner.hidden = false;
        ctx.badge.textContent = "Đọc tuần tự";
        ctx.stepText.textContent = "Controller kích hoạt đồng thời cả 4 kênh NAND song song cho các trang liên tiếp → thông lượng đạt nhiều GB/s.";
        document.getElementById("ssd-stat").textContent = "Tuần tự: ~6,8 GB/s";
      } else {
        const d = (tick * 3 + 1) % 4;
        const p = (tick * 5 + 2) % 6;
        const w = document.getElementById("s-w-c" + d);
        if (w) w.classList.add("on", "wire-pulse");
        const cell = document.getElementById("nand-" + d + "-" + p);
        if (cell) cell.setAttribute("fill", "#f59e0b");
        ctx.banner.hidden = false;
        ctx.badge.textContent = "Đọc ngẫu nhiên 4 KB";
        ctx.stepText.textContent = "Đọc từng trang nhỏ rải rác chỉ đánh vào 1 kênh mỗi lượt, tốn độ trễ tra bảng FTL → băng thông tụt mạnh.";
        document.getElementById("ssd-stat").textContent = "Ngẫu nhiên 4KB: ~0,4 GB/s";
      }
      tick++;
    }

    const grp = document.createElement("div");
    grp.className = "ctrl-group";
    const bSeq = document.createElement("button");
    bSeq.type = "button";
    bSeq.className = "btn btn-active";
    bSeq.textContent = "Đọc tuần tự (Shard lớn)";
    const bRnd = document.createElement("button");
    bRnd.type = "button";
    bRnd.className = "btn";
    bRnd.textContent = "Đọc ngẫu nhiên (File nhỏ)";
    bSeq.onclick = function () { mode = "seq"; bSeq.classList.add("btn-active"); bRnd.classList.remove("btn-active"); renderTick(); };
    bRnd.onclick = function () { mode = "rnd"; bRnd.classList.add("btn-active"); bSeq.classList.remove("btn-active"); renderTick(); };
    grp.appendChild(bSeq);
    grp.appendChild(bRnd);
    ctx.controls.appendChild(grp);

    renderTick();
    timer = setInterval(renderTick, 750);
    return function () { if (timer) clearInterval(timer); };
  }

  /* ==================== 6. LOGIC GATES ==================== */
  function renderLogic(ctx) {
    const gates = {
      AND:  { expr: "Y = A · B", fn: function (a, b) { return a & b; }, unary: false },
      OR:   { expr: "Y = A + B", fn: function (a, b) { return a | b; }, unary: false },
      NOT:  { expr: "Y = ¬A", fn: function (a) { return a ? 0 : 1; }, unary: true },
      NAND: { expr: "Y = ¬(A · B)", fn: function (a, b) { return (a & b) ? 0 : 1; }, unary: false },
      NOR:  { expr: "Y = ¬(A + B)", fn: function (a, b) { return (a | b) ? 0 : 1; }, unary: false },
      XOR:  { expr: "Y = A ⊕ B", fn: function (a, b) { return a ^ b; }, unary: false },
      XNOR: { expr: "Y = ¬(A ⊕ B)", fn: function (a, b) { return (a ^ b) ? 0 : 1; }, unary: false }
    };
    let cur = "AND";
    let a = 1, b = 0;

    function gateShape(name) {
      if (name === "NOT") {
        return '<polygon points="400,235 400,385 530,310" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="3"/><circle cx="542" cy="310" r="11" fill="var(--svg-bg)" stroke="var(--accent-bright)" stroke-width="3"/>';
      }
      const hasBubble = (name === "NAND" || name === "NOR" || name === "XNOR");
      const bubble = hasBubble ? '<circle cx="556" cy="310" r="11" fill="var(--svg-bg)" stroke="var(--accent-bright)" stroke-width="3"/>' : "";
      if (name === "AND" || name === "NAND") {
        return '<path d="M 400 225 L 475 225 A 85 85 0 0 1 475 395 L 400 395 Z" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="3"/>' + bubble;
      }
      const xorArc = (name === "XOR" || name === "XNOR") ? '<path d="M 382 225 Q 418 310 382 395" fill="none" stroke="var(--accent-bright)" stroke-width="3"/>' : "";
      return xorArc + '<path d="M 398 225 Q 434 310 398 395 L 462 395 Q 525 395 546 310 Q 525 225 462 225 Z" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="3"/>' + bubble;
    }

    function draw() {
      const g = gates[cur];
      const y = g.fn(a, b);
      const wireOutX = (cur === "NOT") ? 553 : ((cur === "NAND" || cur === "NOR" || cur === "XNOR") ? 567 : 546);
      ctx.svg.innerHTML = `
        <text x="480" y="75" text-anchor="middle" class="svg-label" style="font-size:20px">Cổng ${cur} — ${g.expr}</text>
        <text x="480" y="102" text-anchor="middle" class="svg-sub">Bấm vào công tắc đầu vào để đảo bit 0 / 1</text>

        <!-- Wires -->
        <path class="wire ${a ? "on" : ""}" d="M 245 ${g.unary ? 310 : 265} L 402 ${g.unary ? 310 : 265}"/>
        ${g.unary ? "" : '<path class="wire ' + (b ? "on" : "") + '" d="M 245 355 L 402 355"/>'}
        <path class="wire ${y ? "on" : ""}" d="M ${wireOutX} 310 L 705 310"/>

        <!-- Gate body -->
        ${gateShape(cur)}
        <text x="468" y="316" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="700" font-family="var(--font-mono)">${cur}</text>

        <!-- Switch A -->
        <g class="sw-btn" id="sw-a">
          <rect x="145" y="${g.unary ? 280 : 235}" width="100" height="60" rx="12" fill="${a ? "var(--accent)" : "var(--svg-chip)"}" stroke="var(--svg-stroke)" stroke-width="2"/>
          <text x="195" y="${g.unary ? 317 : 272}" text-anchor="middle" fill="#ffffff" font-size="18" font-weight="700" font-family="var(--font-mono)">A = ${a}</text>
        </g>

        ${g.unary ? "" : `
        <g class="sw-btn" id="sw-b">
          <rect x="145" y="325" width="100" height="60" rx="12" fill="${b ? "var(--accent)" : "var(--svg-chip)"}" stroke="var(--svg-stroke)" stroke-width="2"/>
          <text x="195" y="362" text-anchor="middle" fill="#ffffff" font-size="18" font-weight="700" font-family="var(--font-mono)">B = ${b}</text>
        </g>`}

        <!-- Output lamp -->
        <rect x="705" y="275" width="115" height="70" rx="14" fill="${y ? "var(--accent)" : "var(--svg-chip)"}" stroke="${y ? "var(--accent-bright)" : "var(--svg-stroke)"}" stroke-width="2.5"/>
        <text x="762" y="318" text-anchor="middle" fill="#ffffff" font-size="20" font-weight="700" font-family="var(--font-mono)">Y = ${y}</text>
      `;

      document.getElementById("sw-a").onclick = function () { a = a ? 0 : 1; draw(); };
      const swb = document.getElementById("sw-b");
      if (swb) swb.onclick = function () { b = b ? 0 : 1; draw(); };

      // Live truth table in right pane
      if (ctx.liveBox) {
        let rows = "";
        if (g.unary) {
          [0, 1].forEach(function (va) {
            const act = (va === a) ? ' class="row-active"' : "";
            rows += "<tr" + act + "><td>" + va + "</td><td>" + g.fn(va) + "</td></tr>";
          });
          ctx.liveBox.innerHTML = '<div class="live-box-title">Bảng chân trị sống (' + cur + ')</div><table class="truth-table"><thead><tr><th>A</th><th>Y</th></tr></thead><tbody>' + rows + "</tbody></table>";
        } else {
          [[0,0],[0,1],[1,0],[1,1]].forEach(function (pair) {
            const act = (pair[0] === a && pair[1] === b) ? ' class="row-active"' : "";
            rows += "<tr" + act + "><td>" + pair[0] + "</td><td>" + pair[1] + "</td><td>" + g.fn(pair[0], pair[1]) + "</td></tr>";
          });
          ctx.liveBox.innerHTML = '<div class="live-box-title">Bảng chân trị sống (' + cur + ')</div><table class="truth-table"><thead><tr><th>A</th><th>B</th><th>Y</th></tr></thead><tbody>' + rows + "</tbody></table>";
        }
      }
    }

    const grp = document.createElement("div");
    grp.className = "ctrl-group";
    Object.keys(gates).forEach(function (k) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn" + (k === cur ? " btn-active" : "");
      btn.textContent = k;
      btn.onclick = function () {
        cur = k;
        grp.querySelectorAll("button").forEach(function (x) { x.classList.remove("btn-active"); });
        btn.classList.add("btn-active");
        draw();
      };
      grp.appendChild(btn);
    });
    ctx.controls.appendChild(grp);
    draw();
    return function () {};
  }

  /* ==================== 7. FULL ADDER ==================== */
  function renderAdder(ctx) {
    let a = 1, b = 1, cin = 0;
    let slow = true;
    let timers = [];

    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function draw(stage) {
      const xor1 = a ^ b;
      const and1 = a & b;
      const sum = xor1 ^ cin;
      const and2 = xor1 & cin;
      const cout = and1 | and2;

      const s1 = stage >= 1;
      const s2 = stage >= 2;
      const s3 = stage >= 3;

      ctx.svg.innerHTML = `
        <text x="480" y="64" text-anchor="middle" class="svg-label" style="font-size:18px">Bộ cộng toàn phần (Full Adder) — Độ trễ 2 tầng cho Sum, 3 tầng cho Cout</text>

        <!-- Layer labels -->
        <text x="330" y="108" text-anchor="middle" class="svg-sub">Tầng 1 (1 trễ cổng)</text>
        <text x="545" y="108" text-anchor="middle" class="svg-sub">Tầng 2 (2 trễ cổng)</text>
        <text x="720" y="108" text-anchor="middle" class="svg-sub">Tầng 3 (3 trễ cổng)</text>

        <!-- Input wires -->
        <path class="wire ${a ? "on" : ""}" d="M 185 175 L 275 175 M 220 175 L 220 355 L 275 355"/>
        <path class="wire ${b ? "on" : ""}" d="M 185 235 L 275 235 M 242 235 L 242 405 L 275 405"/>
        <path class="wire ${cin ? "on" : ""}" d="M 185 480 L 445 480 L 445 235 L 490 235 M 445 340 L 490 340"/>

        <!-- Stage 1 -> Stage 2 -->
        <path class="wire ${s1 && xor1 ? "on" : ""}" d="M 385 205 L 490 205 M 420 205 L 420 300 L 490 300"/>
        <path class="wire ${s1 && and1 ? "on" : ""}" d="M 385 380 L 665 380"/>

        <!-- Stage 2 -> Outputs / Stage 3 -->
        <path class="wire ${s2 && sum ? "on" : ""}" d="M 600 220 L 795 220"/>
        <path class="wire ${s2 && and2 ? "on" : ""}" d="M 600 320 L 635 320 L 635 345 L 665 345"/>
        <path class="wire ${s3 && cout ? "on" : ""}" d="M 765 362 L 795 362"/>

        <!-- Switches -->
        <g class="sw-btn" id="fa-a"><rect x="85" y="148" width="100" height="52" rx="10" fill="${a ? "var(--accent)" : "var(--svg-chip)"}" stroke="var(--svg-stroke)" stroke-width="2"/><text x="135" y="180" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="var(--font-mono)">A = ${a}</text></g>
        <g class="sw-btn" id="fa-b"><rect x="85" y="210" width="100" height="52" rx="10" fill="${b ? "var(--accent)" : "var(--svg-chip)"}" stroke="var(--svg-stroke)" stroke-width="2"/><text x="135" y="242" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="var(--font-mono)">B = ${b}</text></g>
        <g class="sw-btn" id="fa-c"><rect x="85" y="454" width="100" height="52" rx="10" fill="${cin ? "var(--accent)" : "var(--svg-chip)"}" stroke="var(--svg-stroke)" stroke-width="2"/><text x="135" y="486" text-anchor="middle" fill="#fff" font-size="15" font-weight="700" font-family="var(--font-mono)">Cin = ${cin}</text></g>

        <!-- Gates -->
        <rect x="275" y="160" width="110" height="88" rx="12" fill="var(--svg-chip)" stroke="${s1 && xor1 ? "var(--accent-bright)" : "var(--svg-stroke)"}" stroke-width="2.5"/>
        <text x="330" y="200" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">XOR 1</text>
        <text x="330" y="222" text-anchor="middle" fill="#a7f3d0" font-size="12" font-family="var(--font-mono)">= ${s1 ? xor1 : "?"}</text>

        <rect x="275" y="336" width="110" height="88" rx="12" fill="var(--svg-chip)" stroke="${s1 && and1 ? "var(--accent-bright)" : "var(--svg-stroke)"}" stroke-width="2.5"/>
        <text x="330" y="376" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">AND 1</text>
        <text x="330" y="398" text-anchor="middle" fill="#a7f3d0" font-size="12" font-family="var(--font-mono)">= ${s1 ? and1 : "?"}</text>

        <rect x="490" y="176" width="110" height="88" rx="12" fill="var(--svg-chip)" stroke="${s2 && sum ? "var(--accent-bright)" : "var(--svg-stroke)"}" stroke-width="2.5"/>
        <text x="545" y="216" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">XOR 2</text>
        <text x="545" y="238" text-anchor="middle" fill="#a7f3d0" font-size="12" font-family="var(--font-mono)">= ${s2 ? sum : "?"}</text>

        <rect x="490" y="276" width="110" height="88" rx="12" fill="var(--svg-chip)" stroke="${s2 && and2 ? "var(--accent-bright)" : "var(--svg-stroke)"}" stroke-width="2.5"/>
        <text x="545" y="316" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">AND 2</text>
        <text x="545" y="338" text-anchor="middle" fill="#a7f3d0" font-size="12" font-family="var(--font-mono)">= ${s2 ? and2 : "?"}</text>

        <rect x="665" y="318" width="100" height="88" rx="12" fill="var(--svg-chip)" stroke="${s3 && cout ? "var(--accent-bright)" : "var(--svg-stroke)"}" stroke-width="2.5"/>
        <text x="715" y="358" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">OR</text>
        <text x="715" y="380" text-anchor="middle" fill="#a7f3d0" font-size="12" font-family="var(--font-mono)">= ${s3 ? cout : "?"}</text>

        <!-- Outputs -->
        <rect x="795" y="190" width="110" height="60" rx="12" fill="${s2 && sum ? "var(--accent)" : "var(--svg-chip)"}" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="850" y="226" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="var(--font-mono)">Sum = ${s2 ? sum : "?"}</text>

        <rect x="795" y="332" width="110" height="60" rx="12" fill="${s3 && cout ? "var(--accent)" : "var(--svg-chip)"}" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="850" y="368" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="var(--font-mono)">Cout = ${s3 ? cout : "?"}</text>
      `;

      document.getElementById("fa-a").onclick = function () { a = a ? 0 : 1; propagate(); };
      document.getElementById("fa-b").onclick = function () { b = b ? 0 : 1; propagate(); };
      document.getElementById("fa-c").onclick = function () { cin = cin ? 0 : 1; propagate(); };

      if (ctx.liveBox) {
        let rows = "";
        for (let m = 0; m < 8; m++) {
          const va = (m >> 2) & 1, vb = (m >> 1) & 1, vc = m & 1;
          const vs = va ^ vb ^ vc, vco = (va & vb) | (vc & (va ^ vb));
          const act = (va === a && vb === b && vc === cin) ? ' class="row-active"' : "";
          rows += "<tr" + act + "><td>" + va + "</td><td>" + vb + "</td><td>" + vc + "</td><td>" + vs + "</td><td>" + vco + "</td></tr>";
        }
        ctx.liveBox.innerHTML = '<div class="live-box-title">Bảng chân trị Full Adder</div><table class="truth-table"><thead><tr><th>A</th><th>B</th><th>Cin</th><th>Sum</th><th>Cout</th></tr></thead><tbody>' + rows + "</tbody></table>";
      }
    }

    function propagate() {
      clearTimers();
      if (!slow) { draw(3); return; }
      const d = 420;
      draw(0);
      timers.push(setTimeout(function () { draw(1); }, d));
      timers.push(setTimeout(function () { draw(2); }, d * 2));
      timers.push(setTimeout(function () { draw(3); }, d * 3));
    }

    const grp = document.createElement("div");
    grp.className = "ctrl-group";
    const btnSlow = document.createElement("button");
    btnSlow.type = "button";
    btnSlow.className = "btn btn-active";
    btnSlow.textContent = "Chế độ chạy chậm (Slow-mo)";
    btnSlow.onclick = function () {
      slow = !slow;
      btnSlow.classList.toggle("btn-active", slow);
      propagate();
    };
    const btnReplay = document.createElement("button");
    btnReplay.type = "button";
    btnReplay.className = "btn";
    btnReplay.textContent = "▶ Phát lại lan truyền";
    btnReplay.onclick = propagate;
    grp.appendChild(btnSlow);
    grp.appendChild(btnReplay);
    ctx.controls.appendChild(grp);

    propagate();
    return clearTimers;
  }

  /* ==================== 8. ALU 4-BIT ==================== */
  function renderAlu(ctx) {
    let A = 6, B = 5;
    let op = "ADD";
    const ops = ["ADD", "SUB", "AND", "OR", "XOR", "SHL", "SHR", "CMP"];

    function toSigned4(v) { return (v & 8) ? v - 16 : v; }
    function bin4(v) { return (v & 15).toString(2).padStart(4, "0"); }

    function compute() {
      let y = 0, c = 0, v = 0;
      const sa = toSigned4(A), sb = toSigned4(B);
      if (op === "ADD") {
        const raw = A + B; y = raw & 15; c = raw > 15 ? 1 : 0;
        const sr = sa + sb; v = (sr < -8 || sr > 7) ? 1 : 0;
      } else if (op === "SUB" || op === "CMP") {
        const raw = A + ((~B) & 15) + 1; y = raw & 15; c = raw > 15 ? 1 : 0;
        const sr = sa - sb; v = (sr < -8 || sr > 7) ? 1 : 0;
      } else if (op === "AND") { y = A & B; }
      else if (op === "OR") { y = A | B; }
      else if (op === "XOR") { y = A ^ B; }
      else if (op === "SHL") { c = (A >> 3) & 1; y = (A << 1) & 15; }
      else if (op === "SHR") { c = A & 1; y = (A >> 1) & 15; }
      const z = y === 0 ? 1 : 0;
      const n = (y >> 3) & 1;
      return { y: y, z: z, c: c, v: v, n: n };
    }

    function draw() {
      const res = compute();
      let swA = "", swB = "";
      for (let i = 3; i >= 0; i--) {
        const col = 3 - i;
        const ba = (A >> i) & 1, bb = (B >> i) & 1;
        swA += '<g class="sw-btn" data-reg="A" data-bit="' + i + '"><rect x="' + (95 + col * 58) + '" y="145" width="48" height="48" rx="8" fill="' + (ba ? "var(--accent)" : "var(--svg-chip)") + '" stroke="var(--svg-stroke)" stroke-width="2"/><text x="' + (119 + col * 58) + '" y="176" text-anchor="middle" fill="#fff" font-size="18" font-weight="700" font-family="var(--font-mono)">' + ba + "</text></g>";
        swB += '<g class="sw-btn" data-reg="B" data-bit="' + i + '"><rect x="' + (95 + col * 58) + '" y="365" width="48" height="48" rx="8" fill="' + (bb ? "var(--accent)" : "var(--svg-chip)") + '" stroke="var(--svg-stroke)" stroke-width="2"/><text x="' + (119 + col * 58) + '" y="396" text-anchor="middle" fill="#fff" font-size="18" font-weight="700" font-family="var(--font-mono)">' + bb + "</text></g>";
      }

      const flagBox = function (x, label, val, desc) {
        return '<rect x="' + x + '" y="465" width="122" height="72" rx="10" fill="' + (val ? "var(--accent)" : "var(--svg-chip)") + '" stroke="var(--svg-stroke)" stroke-width="2"/>' +
               '<text x="' + (x + 61) + '" y="496" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="var(--font-mono)">' + label + " = " + val + "</text>" +
               '<text x="' + (x + 61) + '" y="520" text-anchor="middle" fill="' + (val ? "#ecfdf5" : "#94a3b8") + '" font-size="11">' + desc + "</text>";
      };

      ctx.svg.innerHTML = `
        <text x="480" y="62" text-anchor="middle" class="svg-label" style="font-size:18px">ALU 4-bit — Phép toán: ${op}</text>

        <text x="208" y="130" text-anchor="middle" class="svg-label">Toán hạng A = ${bin4(A)} (không dấu ${A} · bù hai ${toSigned4(A)})</text>
        ${swA}
        <text x="208" y="350" text-anchor="middle" class="svg-label">Toán hạng B = ${bin4(B)} (không dấu ${B} · bù hai ${toSigned4(B)})</text>
        ${swB}

        <path class="wire on" d="M 332 169 L 415 169 L 415 225 L 445 225"/>
        <path class="wire on" d="M 332 389 L 415 389 L 415 335 L 445 335"/>
        <path class="wire on" d="M 620 280 L 685 280"/>

        <!-- ALU trapezoid -->
        <polygon points="445,175 620,230 620,330 445,385 445,310 478,280 445,250" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="3"/>
        <text x="538" y="274" text-anchor="middle" fill="#ffffff" font-size="20" font-weight="700">ALU</text>
        <text x="538" y="298" text-anchor="middle" fill="#34d399" font-size="14" font-weight="700" font-family="var(--font-mono)">${op}</text>

        <!-- Result box -->
        <rect x="685" y="218" width="215" height="124" rx="14" fill="var(--svg-board)" stroke="var(--accent-bright)" stroke-width="2.5"/>
        <text x="792" y="252" text-anchor="middle" fill="#d1fae5" font-size="13" font-weight="700">Kết quả Y (4 bit)</text>
        <text x="792" y="290" text-anchor="middle" fill="#ffffff" font-size="28" font-weight="700" font-family="var(--font-mono)">${bin4(res.y)}</text>
        <text x="792" y="320" text-anchor="middle" fill="#a7f3d0" font-size="12.5" font-family="var(--font-mono)">u=${res.y} · s=${toSigned4(res.y)}</text>

        <!-- Flags -->
        ${flagBox(210, "Z", res.z, "Zero (bằng 0)")}
        ${flagBox(350, "C", res.c, "Carry (nhớ ra)")}
        ${flagBox(490, "V", res.v, "Overflow (tràn)")}
        ${flagBox(630, "N", res.n, "Negative (âm)")}
      `;

      ctx.svg.querySelectorAll(".sw-btn").forEach(function (el) {
        el.onclick = function () {
          const bit = Number(el.getAttribute("data-bit"));
          if (el.getAttribute("data-reg") === "A") A ^= (1 << bit);
          else B ^= (1 << bit);
          draw();
        };
      });

      if (ctx.liveBox) {
        ctx.liveBox.innerHTML =
          '<div class="live-box-title">Trạng thái ALU hiện tại</div>' +
          '<div>Phép toán: <span class="mono-val">' + op + '</span> · A=<span class="mono-val">' + bin4(A) + '</span> (' + toSigned4(A) + '), B=<span class="mono-val">' + bin4(B) + '</span> (' + toSigned4(B) + ')</div>' +
          '<div style="margin-top:4px">Kết quả Y = <span class="mono-val">' + bin4(res.y) + '</span> (không dấu ' + res.y + ', bù hai ' + toSigned4(res.y) + ') · Cờ: <span class="mono-val">Z=' + res.z + ' C=' + res.c + ' V=' + res.v + ' N=' + res.n + '</span></div>';
      }
    }

    const grp = document.createElement("div");
    grp.className = "ctrl-group";
    ops.forEach(function (k) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn" + (k === op ? " btn-active" : "");
      btn.textContent = k;
      btn.onclick = function () {
        op = k;
        grp.querySelectorAll("button").forEach(function (x) { x.classList.remove("btn-active"); });
        btn.classList.add("btn-active");
        draw();
      };
      grp.appendChild(btn);
    });
    ctx.controls.appendChild(grp);
    draw();
    return function () {};
  }

  /* ==================== 9. 4-BIT REGISTER ==================== */
  function renderRegister(ctx) {
    let D = [1, 0, 1, 0];
    let Q = [0, 0, 0, 0];
    let clkHigh = false;
    let pulseTimer = null;

    function draw() {
      let cols = "";
      for (let i = 0; i < 4; i++) {
        const x = 155 + i * 180;
        const d = D[i], q = Q[i];
        cols += `
          <!-- D switch -->
          <g class="sw-btn" data-d="${i}">
            <rect x="${x}" y="110" width="110" height="54" rx="10" fill="${d ? "var(--accent)" : "var(--svg-chip)"}" stroke="var(--svg-stroke)" stroke-width="2"/>
            <text x="${x + 55}" y="143" text-anchor="middle" fill="#fff" font-size="16" font-weight="700" font-family="var(--font-mono)">D${3 - i} = ${d}</text>
          </g>
          <path class="wire ${d ? "on" : ""}" d="M ${x + 55} 164 L ${x + 55} 230"/>
          <!-- D Flip-Flop -->
          <rect x="${x}" y="230" width="110" height="130" rx="12" fill="var(--svg-chip)" stroke="${clkHigh ? "var(--accent-bright)" : "var(--svg-stroke)"}" stroke-width="${clkHigh ? 3 : 2}"/>
          <text x="${x + 55}" y="274" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700">D Flip-Flop</text>
          <text x="${x + 55}" y="298" text-anchor="middle" fill="#94a3b8" font-size="11.5" font-family="var(--font-mono)">Bit ${3 - i}</text>
          <polygon points="${x + 42},340 ${x + 55},326 ${x + 68},340" fill="none" stroke="${clkHigh ? "#34d399" : "#60a5fa"}" stroke-width="2"/>
          <!-- Q output -->
          <path class="wire ${q ? "on" : ""}" d="M ${x + 55} 360 L ${x + 55} 455"/>
          <rect x="${x}" y="455" width="110" height="58" rx="10" fill="${q ? "var(--accent)" : "var(--svg-chip)"}" stroke="${q ? "var(--accent-bright)" : "var(--svg-stroke)"}" stroke-width="2.5"/>
          <text x="${x + 55}" y="490" text-anchor="middle" fill="#fff" font-size="17" font-weight="700" font-family="var(--font-mono)">Q${3 - i} = ${q}</text>
        `;
      }

      ctx.svg.innerHTML = `
        <text x="480" y="64" text-anchor="middle" class="svg-label" style="font-size:18px">Thanh ghi 4-bit — Đổi đầu vào D rồi bấm xung Clock (↑) để chốt sang Q</text>
        <path class="wire ${clkHigh ? "on wire-pulse" : ""}" d="M 85 405 L 750 405 M 210 405 L 210 360 M 390 405 L 390 360 M 570 405 L 570 360 M 750 405 L 750 360"/>
        <text x="85" y="395" class="svg-mono" fill="${clkHigh ? "var(--accent)" : "var(--blue)"}" font-size="13" font-weight="700">CLK ${clkHigh ? "↑ (1)" : "(0)"}</text>
        ${cols}
      `;

      ctx.svg.querySelectorAll(".sw-btn").forEach(function (el) {
        el.onclick = function () {
          const i = Number(el.getAttribute("data-d"));
          D[i] = D[i] ? 0 : 1;
          draw();
        };
      });

      if (ctx.liveBox) {
        const dStr = D.join(""), qStr = Q.join("");
        const dVal = parseInt(dStr, 2), qVal = parseInt(qStr, 2);
        ctx.liveBox.innerHTML =
          '<div class="live-box-title">Trạng thái Thanh ghi 4-bit</div>' +
          '<div>Đầu vào D: <span class="mono-val">' + dStr + '</span> (0x' + dVal.toString(16).toUpperCase() + ' = ' + dVal + ')</div>' +
          '<div>Đang lưu Q: <span class="mono-val">' + qStr + '</span> (0x' + qVal.toString(16).toUpperCase() + ' = ' + qVal + ')</div>';
      }
    }

    function pulseClock() {
      if (pulseTimer) clearTimeout(pulseTimer);
      clkHigh = true;
      Q = D.slice();
      draw();
      pulseTimer = setTimeout(function () { clkHigh = false; draw(); }, 450);
    }

    const grp = document.createElement("div");
    grp.className = "ctrl-group";
    const btnClk = document.createElement("button");
    btnClk.type = "button";
    btnClk.className = "btn btn-primary";
    btnClk.textContent = "⚡ Phát xung Clock (↑)";
    btnClk.onclick = pulseClock;
    const btnClr = document.createElement("button");
    btnClr.type = "button";
    btnClr.className = "btn";
    btnClr.textContent = "Xóa Q về 0000";
    btnClr.onclick = function () { Q = [0,0,0,0]; draw(); };
    grp.appendChild(btnClk);
    grp.appendChild(btnClr);
    ctx.controls.appendChild(grp);

    draw();
    return function () { if (pulseTimer) clearTimeout(pulseTimer); };
  }

  return {
    computer: renderComputer,
    motherboard: renderMotherboard,
    cpu: renderCpu,
    gpu: renderGpu,
    ram: renderRam,
    ssd: renderSsd,
    logic: renderLogic,
    adder: renderAdder,
    alu: renderAlu,
    register: renderRegister
  };
})();
