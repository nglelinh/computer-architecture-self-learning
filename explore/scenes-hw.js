/* Sơ đồ SVG & animation cho Cấp 1–3: Máy tính, Bo mạch chủ, PSU, Tản nhiệt, Lưu trữ, I/O và 10 thiết bị ngoại vi */
window.EXPLORE_SCENES = window.EXPLORE_SCENES || {};

window.EXPLORE_UI = {
  makeStepController: function (ctx, steps, onStep, opts) {
    opts = opts || {};
    let idx = -1;
    let timer = null;
    let slow = false;
    const baseMs = opts.ms || 2300;
    const lang = ctx.lang;

    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      updateBtns();
    }
    function show(i) {
      idx = i;
      if (idx < 0) {
        ctx.banner.hidden = true;
        onStep(-1, null);
      } else {
        const st = steps[idx];
        ctx.banner.hidden = false;
        ctx.badge.textContent = (lang === "en" ? "Step " : "Bước ") + (idx + 1) + "/" + steps.length;
        const title = typeof st.title === "object" ? st.title[lang] : st.title;
        const desc = typeof st.desc === "object" ? st.desc[lang] : st.desc;
        ctx.stepText.textContent = title + ": " + desc;
        if (ctx.stepRef) {
          const chId = st.ch || "00";
          const chInfo = window.EXPLORE_CHAPTERS[chId] || window.EXPLORE_CHAPTERS["00"];
          ctx.stepRef.hidden = false;
          ctx.stepRef.href = "../contents/" + lang + "/chapter" + chId + "/";
          ctx.stepRef.textContent = (lang === "en" ? "→ Lesson: " : "→ Xem bài học: ") + chInfo[lang];
        }
        onStep(idx, st);
      }
      updateBtns();
    }
    function next() {
      if (idx + 1 >= steps.length) { stop(); show(0); }
      else { show(idx + 1); }
    }
    function play() {
      if (timer) { stop(); return; }
      if (idx < 0 || idx >= steps.length - 1) show(0);
      timer = setInterval(function () {
        if (idx + 1 >= steps.length) stop();
        else show(idx + 1);
      }, slow ? baseMs * 1.8 : baseMs);
      updateBtns();
    }

    const left = document.createElement("div");
    left.className = "ctrl-group";
    const btnPlay = document.createElement("button");
    btnPlay.type = "button"; btnPlay.className = "btn btn-primary"; btnPlay.onclick = play;
    const btnStep = document.createElement("button");
    btnStep.type = "button"; btnStep.className = "btn";
    btnStep.textContent = lang === "en" ? "Next step →" : "Từng bước →";
    btnStep.onclick = function () { stop(); next(); };
    const btnSlow = document.createElement("button");
    btnSlow.type = "button"; btnSlow.className = "btn";
    btnSlow.textContent = lang === "en" ? "Slow 0.5×" : "Chậm 0,5×";
    btnSlow.onclick = function () {
      slow = !slow;
      btnSlow.classList.toggle("btn-active", slow);
      if (timer) { stop(); play(); }
    };
    const btnReset = document.createElement("button");
    btnReset.type = "button"; btnReset.className = "btn";
    btnReset.textContent = lang === "en" ? "Reset" : "Đặt lại";
    btnReset.onclick = function () { stop(); show(-1); };

    left.appendChild(btnPlay);
    left.appendChild(btnStep);
    if (opts.allowSlow !== false) left.appendChild(btnSlow);
    left.appendChild(btnReset);
    ctx.controls.appendChild(left);

    function updateBtns() {
      const lbl = opts.playLabel ? (typeof opts.playLabel === "object" ? opts.playLabel[lang] : opts.playLabel) : (lang === "en" ? "How it works" : "Hoạt động ra sao");
      btnPlay.textContent = timer ? (lang === "en" ? "❚❚ Pause" : "❚❚ Tạm dừng") : ("▶ " + lbl);
    }
    updateBtns();
    return { stop: stop, show: show };
  },

  applyLit: function (svg, lit, wires) {
    svg.querySelectorAll(".svg-node").forEach(function (el) {
      const p = el.getAttribute("data-part");
      el.classList.remove("lit", "dimmed");
      if (lit) {
        if (lit.indexOf(p) >= 0) el.classList.add("lit");
        else el.classList.add("dimmed");
      }
    });
    svg.querySelectorAll(".wire").forEach(function (w) {
      w.classList.remove("on", "wire-pulse");
      if (wires && wires.indexOf(w.id) >= 0) w.classList.add("on", "wire-pulse");
    });
  }
};

(function () {
  const S = window.EXPLORE_SCENES;
  const UI = window.EXPLORE_UI;

  /* ==================== 1. COMPUTER (DESK + TOWER + 10 I/O + 9-STEP BOOT) ==================== */
  S.computer = function (ctx) {
    const en = ctx.lang === "en";
    const bootSteps = [
      { ch: "00", title: { vi: "Nguồn chờ +5VSB", en: "+5VSB Standby Power" }, desc: { vi: "PSU đổi điện xoay chiều thành nguồn chờ +5VSB nuôi mạch khởi động trên bo mạch chủ.", en: "PSU supplies +5VSB standby power so motherboard logic can detect the power button." }, lit: ["psu", "motherboard"], wires: ["w-psu"] },
      { ch: "00", title: { vi: "Bấm nút nguồn", en: "Press Power Button" }, desc: { vi: "Nút nguồn gửi tín hiệu logic PWR_SW xuống bo mạch chủ để đánh thức hệ thống.", en: "Power button sends PWR_SW logic signal to the motherboard." }, lit: ["power-button", "motherboard"], wires: ["w-pwr"] },
      { ch: "00", title: { vi: "PSU bật đường nguồn chính", en: "PSU Main Power Rails" }, desc: { vi: "Bộ nguồn cấp +12 V, +5 V, +3,3 V ổn định cho bo mạch chủ, CPU, RAM, GPU, lưu trữ và quạt tản nhiệt.", en: "PSU raises regulated +12 V, +5 V and +3.3 V rails to CPU, RAM, GPU, storage and cooling." }, lit: ["psu", "motherboard", "cpu", "ram", "gpu", "storage", "cooling"], wires: ["w-psu"] },
      { ch: "03", title: { vi: "Xung nhịp & CPU thoát Reset", en: "Clock & CPU Reset Release" }, desc: { vi: "Nguồn báo PWR_OK, xung nhịp ổn định, CPU thoát trạng thái Reset và sẵn sàng chạy lệnh đầu tiên.", en: "PSU asserts PWR_OK, clocks stabilize, and CPU leaves reset to fetch its first instruction." }, lit: ["motherboard", "cpu"], wires: [] },
      { ch: "00", title: { vi: "Chạy UEFI / BIOS", en: "Run UEFI / BIOS Firmware" }, desc: { vi: "CPU đọc mã khởi tạo từ chip Flash UEFI trên bo mạch chủ để thiết lập bộ điều khiển bộ nhớ và PCIe.", en: "CPU executes UEFI firmware from motherboard flash to initialize memory controllers and PCIe." }, lit: ["motherboard", "cpu"], wires: [] },
      { ch: "05", title: { vi: "POST kiểm tra phần cứng", en: "POST Hardware Check" }, desc: { vi: "UEFI kiểm tra CPU, dung lượng RAM qua chip SPD, card GPU và danh sách ổ lưu trữ.", en: "UEFI verifies CPU, RAM capacity via SPD, GPU and storage devices." }, lit: ["cpu", "ram", "gpu", "storage"], wires: ["w-ram", "w-gpu"] },
      { ch: "13", title: { vi: "Nạp Bootloader từ ổ lưu trữ", en: "Load Bootloader from Storage" }, desc: { vi: "UEFI đọc tệp khởi động (EFI/GRUB) từ SSD/HDD đưa vào bộ nhớ chính RAM.", en: "UEFI reads the bootloader from SSD/HDD into main RAM." }, lit: ["storage", "ram", "cpu"], wires: ["w-sto"] },
      { ch: "08", title: { vi: "Khởi động hạt nhân hệ điều hành", en: "Boot OS Kernel" }, desc: { vi: "Bootloader giải nén hạt nhân OS vào RAM, dựng bảng trang bộ nhớ ảo, bảng ngắt và bộ lập lịch CPU.", en: "Bootloader loads the OS kernel into RAM, initializing page tables, interrupts and scheduler." }, lit: ["ram", "cpu"], wires: ["w-ram"] },
      { ch: "07", title: { vi: "Nạp Driver & Hiển thị Desktop", en: "Drivers & Desktop Ready" }, desc: { vi: "Hệ điều hành nạp trình điều khiển cho màn hình, bàn phím, chuột, loa và sẵn sàng nhận lệnh người dùng.", en: "OS loads drivers for monitor, keyboard, mouse and speakers; desktop appears." }, lit: ["cpu", "gpu", "monitor", "keyboard", "mouse", "speakers"], wires: ["w-gpu", "w-mon"] }
    ];

    ctx.svg.innerHTML = `
      <path id="w-mon" class="wire" d="M 425 320 L 340 320 L 340 175 L 280 175"/>
      <path id="w-psu" class="wire" d="M 500 505 L 500 455"/>
      <path id="w-pwr" class="wire" d="M 885 110 L 845 110 L 845 150"/>
      <path id="w-ram" class="wire" d="M 615 215 L 655 215"/>
      <path id="w-gpu" class="wire" d="M 548 270 L 548 310"/>
      <path id="w-sto" class="wire" d="M 745 480 L 745 275"/>

      <!-- LEFT SIDE: 10 CONNECTED I/O DEVICES -->
      <g class="svg-node" data-part="webcam" data-go="webcam">
        <rect class="node-box" x="130" y="34" width="84" height="32" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="1.8"/>
        <circle cx="152" cy="50" r="6" fill="#34d399"/><text x="184" y="54" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">Webcam</text>
      </g>

      <g class="svg-node" data-part="monitor" data-go="monitor">
        <rect class="node-box" x="55" y="72" width="225" height="150" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <rect x="68" y="84" width="199" height="114" rx="6" fill="var(--svg-board)"/>
        <rect x="82" y="98" width="95" height="50" rx="4" fill="#fff" opacity="0.88"/>
        <rect x="135" y="122" width="112" height="58" rx="4" fill="#e2e8f0" opacity="0.92"/>
        <rect x="148" y="222" width="38" height="22" fill="var(--svg-stroke)"/>
        <rect x="120" y="242" width="94" height="8" rx="4" fill="var(--svg-stroke)"/>
        <text class="svg-label" x="167" y="266" text-anchor="middle">${en ? "Monitor ↗" : "Màn hình ↗"}</text>
      </g>

      <g class="svg-node" data-part="speakers" data-go="speakers">
        <rect class="node-box" x="292" y="84" width="66" height="132" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <circle cx="325" cy="122" r="14" fill="#334155" stroke="#64748b" stroke-width="2"/>
        <circle cx="325" cy="172" r="20" fill="#334155" stroke="#64748b" stroke-width="2"/>
        <text class="svg-sub" x="325" y="232" text-anchor="middle" font-weight="700">${en ? "Speakers" : "Loa"}</text>
      </g>

      <g class="svg-node" data-part="keyboard" data-go="keyboard">
        <rect class="node-box" x="45" y="292" width="185" height="66" rx="10" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <g fill="var(--svg-stroke)" opacity="0.55">
          <rect x="57" y="305" width="160" height="10" rx="2"/><rect x="57" y="321" width="160" height="10" rx="2"/><rect x="77" y="337" width="120" height="10" rx="2"/>
        </g>
        <text class="svg-sub" x="137" y="374" text-anchor="middle" font-weight="700">${en ? "Keyboard ↗" : "Bàn phím ↗"}</text>
      </g>

      <g class="svg-node" data-part="mouse" data-go="mouse">
        <rect class="node-box" x="245" y="294" width="44" height="64" rx="18" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <line x1="267" y1="294" x2="267" y2="322" stroke="var(--svg-stroke)" stroke-width="1.5"/>
        <text class="svg-sub" x="267" y="374" text-anchor="middle" font-weight="700">${en ? "Mouse" : "Chuột"}</text>
      </g>

      <g class="svg-node" data-part="mic" data-go="mic">
        <rect class="node-box" x="304" y="294" width="54" height="64" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <rect x="321" y="304" width="20" height="30" rx="10" fill="#64748b"/>
        <line x1="331" y1="334" x2="331" y2="348" stroke="#94a3b8" stroke-width="2.5"/>
        <text class="svg-sub" x="331" y="374" text-anchor="middle" font-weight="700">Mic</text>
      </g>

      <g class="svg-node" data-part="printer" data-go="printer">
        <rect class="node-box" x="45" y="405" width="110" height="72" rx="10" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <rect x="65" y="395" width="70" height="18" rx="3" fill="#fff" stroke="var(--svg-stroke)"/>
        <rect x="65" y="446" width="70" height="22" rx="3" fill="#fff" stroke="var(--svg-stroke)"/>
        <text class="svg-sub" x="100" y="494" text-anchor="middle" font-weight="700">${en ? "Printer ↗" : "Máy in ↗"}</text>
      </g>

      <g class="svg-node" data-part="gamepad" data-go="gamepad">
        <rect class="node-box" x="168" y="405" width="104" height="72" rx="16" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <circle cx="198" cy="440" r="10" fill="#475569"/><circle cx="242" cy="440" r="10" fill="#34d399"/>
        <text class="svg-sub" x="220" y="494" text-anchor="middle" font-weight="700">${en ? "Gamepad" : "Tay cầm"}</text>
      </g>

      <g class="svg-node" data-part="joystick" data-go="joystick">
        <rect class="node-box" x="285" y="405" width="74" height="72" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <line x1="322" y1="452" x2="322" y2="420" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
        <circle cx="322" cy="418" r="9" fill="#ef4444"/>
        <text class="svg-sub" x="322" y="494" text-anchor="middle" font-weight="700">Joystick</text>
      </g>

      <!-- RIGHT SIDE: SYSTEM UNIT (TOWER) WITH 8 HARDWARE PARTS -->
      <rect x="385" y="38" width="540" height="545" rx="18" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
      <text class="svg-label" x="405" y="66">${en ? "System Unit (Tower) — click any part to zoom inside" : "Thùng máy — bấm vào bất kỳ linh kiện nào để phóng to"}</text>

      <g class="svg-node" data-part="power-button" data-go="power-button">
        <rect class="node-box" x="870" y="88" width="40" height="40" rx="9" fill="var(--surface)" stroke="var(--accent-bright)" stroke-width="2"/>
        <circle cx="890" cy="108" r="9" fill="none" stroke="var(--accent-bright)" stroke-width="2.2"/>
        <line x1="890" y1="96" x2="890" y2="106" stroke="var(--accent-bright)" stroke-width="2.2" stroke-linecap="round"/>
      </g>

      <g class="svg-node" data-part="motherboard" data-go="motherboard">
        <rect class="node-box" x="415" y="88" width="435" height="368" rx="12" fill="var(--svg-board)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="432" y="112" fill="#d1fae5" font-size="13" font-weight="700">${en ? "Motherboard ↗" : "Bo mạch chủ (Mainboard) ↗"}</text>
      </g>

      <g class="svg-node" data-part="io" data-go="io">
        <rect class="node-box" x="424" y="130" width="42" height="160" rx="6" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="1.8"/>
        <text x="445" y="210" text-anchor="middle" fill="#cbd5e1" font-size="11" font-weight="700" transform="rotate(-90 445 210)">I/O PORTS ↗</text>
      </g>

      <g class="svg-node" data-part="cpu" data-go="cpu">
        <rect class="node-box" x="488" y="148" width="128" height="122" rx="10" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2.2"/>
        <text x="552" y="205" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="700">CPU ↗</text>
        <text x="552" y="228" text-anchor="middle" fill="#a7f3d0" font-size="11" font-family="var(--font-mono)">ALU · 8086 · CU</text>
      </g>

      <g class="svg-node" data-part="ram" data-go="ram">
        <rect class="node-box" x="655" y="140" width="118" height="135" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <rect x="669" y="154" width="16" height="106" rx="3" fill="#34d399" opacity="0.85"/>
        <rect x="693" y="154" width="16" height="106" rx="3" fill="#34d399" opacity="0.55"/>
        <rect x="717" y="154" width="16" height="106" rx="3" fill="#34d399" opacity="0.85"/>
        <rect x="741" y="154" width="16" height="106" rx="3" fill="#34d399" opacity="0.55"/>
        <text x="714" y="294" text-anchor="middle" fill="#d1fae5" font-size="12.5" font-weight="700">RAM ↗</text>
      </g>

      <g class="svg-node" data-part="cooling" data-go="cooling">
        <rect class="node-box" x="786" y="140" width="56" height="135" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="1.8"/>
        <circle cx="814" cy="182" r="18" fill="none" stroke="#94a3b8" stroke-width="3" stroke-dasharray="8 5"/>
        <circle cx="814" cy="238" r="18" fill="none" stroke="#94a3b8" stroke-width="3" stroke-dasharray="8 5"/>
        <text x="814" y="294" text-anchor="middle" fill="#d1fae5" font-size="11" font-weight="700">${en ? "Cooling" : "Tản nhiệt"}</text>
      </g>

      <g class="svg-node" data-part="gpu" data-go="gpu">
        <rect class="node-box" x="438" y="312" width="390" height="84" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <circle cx="512" cy="354" r="22" fill="none" stroke="#64748b" stroke-width="3" stroke-dasharray="9 6"/>
        <circle cx="754" cy="354" r="22" fill="none" stroke="#64748b" stroke-width="3" stroke-dasharray="9 6"/>
        <text x="633" y="350" text-anchor="middle" fill="#fff" font-size="15.5" font-weight="700">GPU (PCIe x16) ↗</text>
        <text x="633" y="372" text-anchor="middle" fill="#93c5fd" font-size="11" font-family="var(--font-mono)">SM · Tensor Cores · HBM / VRAM</text>
      </g>

      <g class="svg-node" data-part="psu" data-go="psu">
        <rect class="node-box" x="415" y="482" width="215" height="76" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="522" y="516" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">${en ? "Power Supply (PSU) ↗" : "Bộ nguồn (PSU) ↗"}</text>
        <text x="522" y="538" text-anchor="middle" fill="#fcd34d" font-size="11" font-family="var(--font-mono)">+5VSB · 12V · 5V · 3.3V</text>
      </g>

      <g class="svg-node" data-part="storage" data-go="storage">
        <rect class="node-box" x="650" y="482" width="250" height="76" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="775" y="516" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">${en ? "Storage (SSD & HDD) ↗" : "Lưu trữ (SSD & HDD) ↗"}</text>
        <text x="775" y="538" text-anchor="middle" fill="#a7f3d0" font-size="11" font-family="var(--font-mono)">NVMe Flash · Magnetic HDD</text>
      </g>
    `;

    ctx.bindZoom();
    const ctrl = UI.makeStepController(ctx, bootSteps, function (idx, st) {
      UI.applyLit(ctx.svg, st ? st.lit : null, st ? st.wires : null);
    }, { playLabel: { vi: "Khởi động máy (9 bước)", en: "Watch it boot (9 steps)" }, ms: 2300 });
    return function () { ctrl.stop(); };
  };

  /* ==================== 2. MOTHERBOARD (ALL 11 CLICKABLE PARTS) ==================== */
  S.motherboard = function (ctx) {
    const en = ctx.lang === "en";
    const steps = [
      { ch: "00", title: { vi: "Nguồn ATX & Mạch VRM", en: "ATX Power & VRM" }, desc: { vi: "Đầu nguồn ATX 24-pin đưa 12 V vào mạch VRM hạ xuống ~1 V dòng lớn cấp cho CPU.", en: "24-pin ATX feeds 12 V into the VRM, stepping down to ~1 V high current for the CPU." }, lit: ["atx-power", "vrm", "cpu-socket"], wires: ["mb-pwr"] },
      { ch: "05", title: { vi: "Kênh bộ nhớ CPU ↔ RAM", en: "CPU ↔ RAM Channels" }, desc: { vi: "Đế cắm CPU nối thẳng sang các khe RAM DDR qua đường dây cân bằng độ dài.", en: "CPU socket connects directly to DDR RAM slots over length-matched traces." }, lit: ["cpu-socket", "ram-slots"], wires: ["mb-ram"] },
      { ch: "04", title: { vi: "Làn PCIe tới GPU & NVMe", en: "PCIe Lanes to GPU" }, desc: { vi: "16 làn PCIe tốc độ cao nối thẳng CPU với khe GPU đạt băng thông hàng chục GB/s.", en: "16 direct PCIe lanes carry tens of GB/s between CPU and GPU." }, lit: ["cpu-socket", "pcie"], wires: ["mb-pci"] },
      { ch: "07", title: { vi: "Chipset, UEFI, SATA & I/O", en: "Chipset, UEFI, SATA & I/O" }, desc: { vi: "Chipset gom cổng USB/mạng sau, cổng SATA, chân quạt, chip UEFI và pin CMOS.", en: "Chipset coordinates rear I/O, SATA ports, fan headers, UEFI flash and CMOS battery." }, lit: ["chipset", "bios", "cmos", "sata-ports", "rear-io", "fan-header"], wires: ["mb-chip"] }
    ];

    ctx.svg.innerHTML = `
      <rect x="65" y="38" width="830" height="545" rx="18" fill="var(--svg-board)" stroke="var(--svg-stroke)" stroke-width="3"/>
      <text x="90" y="70" fill="#d1fae5" font-size="15.5" font-weight="700">${en ? "MOTHERBOARD — 11 clickable components" : "BO MẠCH CHỦ — 11 thành phần bấm để xem chi tiết"}</text>

      <path id="mb-pwr" class="wire" d="M 815 170 L 765 170 L 765 92 L 295 92 L 295 140"/>
      <path id="mb-ram" class="wire" d="M 480 225 L 575 225"/>
      <path id="mb-pci" class="wire" d="M 380 305 L 380 378"/>
      <path id="mb-chip" class="wire" d="M 480 270 L 660 270 L 660 365"/>

      <g class="svg-node" data-part="rear-io" data-go="rear-io">
        <rect class="node-box" x="85" y="100" width="58" height="235" rx="8" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="114" y="218" text-anchor="middle" fill="#cbd5e1" font-size="11.5" font-weight="700" transform="rotate(-90 114 218)">REAR I/O ↗</text>
      </g>
      <g class="svg-node" data-part="vrm" data-go="vrm">
        <rect class="node-box" x="165" y="128" width="102" height="175" rx="8" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="216" y="212" text-anchor="middle" fill="#fcd34d" font-size="13" font-weight="700">VRM ↗</text>
        <text x="216" y="232" text-anchor="middle" fill="#94a3b8" font-size="11">12V → ~1V</text>
      </g>
      <g class="svg-node" data-part="cpu-socket" data-go="cpu">
        <rect class="node-box" x="290" y="135" width="190" height="170" rx="12" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2.5"/>
        <text x="385" y="214" text-anchor="middle" fill="#fff" font-size="17" font-weight="700">${en ? "CPU Socket ↗" : "Đế cắm CPU ↗"}</text>
        <text x="385" y="238" text-anchor="middle" fill="#a7f3d0" font-size="11.5" font-family="var(--font-mono)">${en ? "Zoom into CPU" : "Bấm vào CPU"}</text>
      </g>
      <g class="svg-node" data-part="ram-slots" data-go="ram">
        <rect class="node-box" x="575" y="122" width="155" height="200" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <rect x="595" y="142" width="20" height="160" rx="3" fill="#34d399" opacity="0.85"/>
        <rect x="625" y="142" width="20" height="160" rx="3" fill="#34d399" opacity="0.55"/>
        <rect x="655" y="142" width="20" height="160" rx="3" fill="#34d399" opacity="0.85"/>
        <rect x="685" y="142" width="20" height="160" rx="3" fill="#34d399" opacity="0.55"/>
        <text x="652" y="112" text-anchor="middle" fill="#d1fae5" font-size="12.5" font-weight="700">${en ? "RAM Slots ↗" : "Khe RAM ↗"}</text>
      </g>
      <g class="svg-node" data-part="atx-power" data-go="atx-power">
        <rect class="node-box" x="815" y="128" width="54" height="175" rx="8" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
        <text x="842" y="216" text-anchor="middle" fill="#fcd34d" font-size="11" font-weight="700" transform="rotate(-90 842 216)">ATX 24-PIN ↗</text>
      </g>
      <g class="svg-node" data-part="pcie" data-go="gpu">
        <rect class="node-box" x="165" y="378" width="405" height="58" rx="8" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="367" y="412" text-anchor="middle" fill="#fff" font-size="14.5" font-weight="700">${en ? "PCIe x16 Slot (GPU) ↗" : "Khe PCIe x16 (GPU) ↗"}</text>
      </g>
      <g class="svg-node" data-part="chipset" data-go="chipset">
        <rect class="node-box" x="605" y="365" width="125" height="84" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="667" y="406" text-anchor="middle" fill="#fff" font-size="13.5" font-weight="700">Chipset ↗</text>
        <text x="667" y="426" text-anchor="middle" fill="#94a3b8" font-size="11">PCH Hub</text>
      </g>
      <g class="svg-node" data-part="sata-ports" data-go="sata-ports">
        <rect class="node-box" x="760" y="365" width="110" height="84" rx="8" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="815" y="412" text-anchor="middle" fill="#a7f3d0" font-size="12.5" font-weight="700">SATA ↗</text>
      </g>
      <g class="svg-node" data-part="bios" data-go="bios">
        <rect class="node-box" x="165" y="476" width="160" height="58" rx="8" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="245" y="510" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">UEFI / BIOS ↗</text>
      </g>
      <g class="svg-node" data-part="cmos" data-go="cmos">
        <circle class="node-box" cx="400" cy="505" r="30" fill="#cbd5e1" stroke="var(--svg-stroke)" stroke-width="2.5"/>
        <text x="400" y="509" text-anchor="middle" fill="#0f172a" font-size="11" font-weight="700">CMOS 3V</text>
      </g>
      <g class="svg-node" data-part="fan-header" data-go="fan-header">
        <rect class="node-box" x="485" y="476" width="155" height="58" rx="8" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="562" y="510" text-anchor="middle" fill="#93c5fd" font-size="12.5" font-weight="700">${en ? "Fan Header ↗" : "Chân quạt PWM ↗"}</text>
      </g>
    `;
    ctx.bindZoom();
    const ctrl = UI.makeStepController(ctx, steps, function (idx, st) {
      UI.applyLit(ctx.svg, st ? st.lit : null, st ? st.wires : null);
    }, { playLabel: { vi: "Luồng kết nối bo mạch", en: "Board data & power flow" }, ms: 2200 });
    return function () { ctrl.stop(); };
  };

  /* ==================== 3. PSU (5-STEP ANIMATION) ==================== */
  S.psu = function (ctx) {
    const en = ctx.lang === "en";
    const steps = [
      { ch: "00", title: { vi: "Chỉnh lưu AC → DC", en: "Rectifier (AC → DC)" }, desc: { vi: "Cầu đi-ốt biến điện lưới 220 V xoay chiều thành điện áp một chiều đập mạch.", en: "Bridge rectifier converts wall AC into pulsating DC." }, lit: ["rectifier"], wires: ["p-w1"] },
      { ch: "00", title: { vi: "Tụ lọc sơ cấp", en: "Filter Capacitors" }, desc: { vi: "Tụ điện dung lớn làm phẳng điện áp và giữ nguồn vài mili giây khi lưới chớp tắt.", en: "Large capacitors smooth voltage ripple and provide brief hold-up." }, lit: ["filter-caps"], wires: ["p-w2"] },
      { ch: "00", title: { vi: "Chuyển mạch & Biến áp", en: "Switching Transformer" }, desc: { vi: "Transistor đóng cắt ở tần số cao qua biến áp nhỏ gọn để cách ly và hạ áp.", en: "High-frequency switching isolates mains and steps voltage down." }, lit: ["transformer"], wires: ["p-w3"] },
      { ch: "00", title: { vi: "Ổn áp hồi tiếp", en: "Voltage Regulation" }, desc: { vi: "Mạch hồi tiếp giữ phẳng +12 V, +5 V và +3,3 V ngay cả khi tải GPU tăng đột ngột.", en: "Feedback loop holds +12 V, +5 V and +3.3 V steady under load spikes." }, lit: ["voltage-reg"], wires: ["p-w4"] },
      { ch: "00", title: { vi: "Cấp ra toàn máy", en: "Output to PC" }, desc: { vi: "Nguồn ổn định đi qua cáp ATX 24-pin, CPU 8-pin và PCIe cấp cho toàn hệ thống.", en: "Clean DC rails feed ATX 24-pin, CPU and GPU power cables." }, lit: ["rectifier", "filter-caps", "transformer", "voltage-reg"], wires: ["p-w1", "p-w2", "p-w3", "p-w4"] }
    ];
    ctx.svg.innerHTML = `
      <rect x="60" y="90" width="840" height="420" rx="18" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
      <text x="90" y="132" class="svg-label">${en ? "POWER SUPPLY UNIT (SMPS) — 220V AC to Regulated DC" : "BỘ NGUỒN XUNG (PSU) — Biến đổi 220V AC sang DC ổn định"}</text>
      <path id="p-w1" class="wire" d="M 110 295 L 175 295"/>
      <path id="p-w2" class="wire" d="M 315 295 L 365 295"/>
      <path id="p-w3" class="wire" d="M 505 295 L 555 295"/>
      <path id="p-w4" class="wire" d="M 695 295 L 745 295"/>
      <g class="svg-node" data-part="rectifier" data-go="rectifier"><rect class="node-box" x="175" y="215" width="140" height="160" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/><text x="245" y="290" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">${en ? "Rectifier ↗" : "Chỉnh lưu ↗"}</text><text x="245" y="314" text-anchor="middle" fill="#fcd34d" font-size="11">AC → DC</text></g>
      <g class="svg-node" data-part="filter-caps" data-go="filter-caps"><rect class="node-box" x="365" y="215" width="140" height="160" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/><text x="435" y="290" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">${en ? "Filter Caps ↗" : "Tụ lọc ↗"}</text><text x="435" y="314" text-anchor="middle" fill="#93c5fd" font-size="11">Làm phẳng áp</text></g>
      <g class="svg-node" data-part="transformer" data-go="transformer"><rect class="node-box" x="555" y="215" width="140" height="160" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/><text x="625" y="290" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">${en ? "Transformer ↗" : "Biến áp ↗"}</text><text x="625" y="314" text-anchor="middle" fill="#a7f3d0" font-size="11">Cách ly &amp; hạ áp</text></g>
      <g class="svg-node" data-part="voltage-reg" data-go="voltage-reg"><rect class="node-box" x="745" y="215" width="130" height="160" rx="12" fill="var(--svg-board)" stroke="var(--accent-bright)" stroke-width="2"/><text x="810" y="286" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">${en ? "Regulator ↗" : "Ổn áp ↗"}</text><text x="810" y="312" text-anchor="middle" fill="#d1fae5" font-size="11" font-family="var(--font-mono)">+12V +5V +3.3V</text></g>
    `;
    ctx.bindZoom();
    const ctrl = UI.makeStepController(ctx, steps, function (idx, st) {
      UI.applyLit(ctx.svg, st ? st.lit : null, st ? st.wires : null);
    }, { playLabel: { vi: "Chạy quy trình cấp nguồn", en: "How PSU works" }, ms: 2100 });
    return function () { ctrl.stop(); };
  };

  /* ==================== 4. COOLING (6-STEP ANIMATION) ==================== */
  S.cooling = function (ctx) {
    const en = ctx.lang === "en";
    const steps = [
      { ch: "15", title: { vi: "Nhân CPU sinh nhiệt", en: "CPU Generates Heat" }, desc: { vi: "Hàng tỷ transistor đóng mở liên tục sinh ra 65–250 W nhiệt trên diện tích nhỏ.", en: "Billions of switching transistors dissipate 65–250 W over a tiny die." }, lit: ["cpu-die"], wires: [] },
      { ch: "15", title: { vi: "Keo tản nhiệt", en: "Thermal Paste" }, desc: { vi: "Lấp kín các khe không khí li ti giữa nắp CPU và đế đồng để dẫn nhiệt mượt.", en: "Fills microscopic air gaps between CPU lid and copper coldplate." }, lit: ["thermal-paste"], wires: ["co-w1"] },
      { ch: "15", title: { vi: "Ống dẫn nhiệt (Heat Pipes)", en: "Heat Pipes" }, desc: { vi: "Chất lỏng trong ống đồng bay hơi tại đế nóng và dâng nhanh lên khối lá tản nhiệt.", en: "Fluid inside copper heat pipes vaporizes and shoots up to the fins." }, lit: ["heat-pipes"], wires: ["co-w1", "co-w2"] },
      { ch: "15", title: { vi: "Khối lá nhôm tản nhiệt", en: "Heatsink Fins" }, desc: { vi: "Hàng chục lá nhôm mỏng trải rộng diện tích tiếp xúc với không khí.", en: "Stacked aluminum fins spread heat over a huge surface area." }, lit: ["heatsink"], wires: ["co-w2", "co-w3"] },
      { ch: "15", title: { vi: "Quạt đẩy khí nóng", en: "Cooling Fan" }, desc: { vi: "Quạt thổi không khí mát xuyên qua các khe lá nhôm, mang nhiệt ra khỏi thùng máy.", en: "Fan forces cool air across the fins and expels warm exhaust." }, lit: ["fan"], wires: ["co-w3"] },
      { ch: "15", title: { vi: "Điều tốc PWM theo nhiệt độ", en: "Temperature-Driven PWM" }, desc: { vi: "Bo mạch chủ đọc cảm biến nhiệt CPU và tự tăng/giảm tốc độ quạt qua chân PWM.", en: "Motherboard adjusts fan RPM via PWM based on live CPU thermal sensors." }, lit: ["cpu-die", "heatsink", "fan"], wires: ["co-w1", "co-w2", "co-w3"] }
    ];
    ctx.svg.innerHTML = `
      <rect x="75" y="65" width="810" height="480" rx="18" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
      <text x="100" y="102" class="svg-label">${en ? "THERMAL PATH — Carrying Heat Away from the CPU" : "ĐƯỜNG DẪN NHIỆT — Đưa nhiệt lượng ra khỏi nhân CPU"}</text>
      <path id="co-w1" class="wire" d="M 480 435 L 480 395"/>
      <path id="co-w2" class="wire" d="M 480 340 L 480 285"/>
      <path id="co-w3" class="wire" d="M 655 215 L 710 215"/>
      <g class="svg-node" data-part="cpu-die" data-go="cpu"><rect class="node-box" x="355" y="435" width="250" height="72" rx="10" fill="#7f1d1d" stroke="#ef4444" stroke-width="2"/><text x="480" y="476" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">CPU Die (65–250 W)</text></g>
      <g class="svg-node" data-part="thermal-paste" data-go="thermal-paste"><rect class="node-box" x="355" y="390" width="250" height="34" rx="6" fill="#64748b" stroke="var(--svg-stroke)" stroke-width="1.8"/><text x="480" y="412" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">${en ? "Thermal Paste ↗" : "Keo tản nhiệt ↗"}</text></g>
      <g class="svg-node" data-part="heat-pipes" data-go="heat-pipes"><rect class="node-box" x="385" y="295" width="190" height="82" rx="10" fill="#9a3412" stroke="#f97316" stroke-width="2"/><text x="480" y="342" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">${en ? "Copper Heat Pipes ↗" : "Ống dẫn nhiệt đồng ↗"}</text></g>
      <g class="svg-node" data-part="heatsink" data-go="heatsink"><rect class="node-box" x="305" y="145" width="350" height="135" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/><text x="480" y="218" text-anchor="middle" fill="#e2e8f0" font-size="15" font-weight="700">${en ? "Aluminum Heatsink Fins ↗" : "Khối lá nhôm tản nhiệt ↗"}</text></g>
      <g class="svg-node" data-part="fan" data-go="fan"><rect class="node-box" x="710" y="145" width="140" height="135" rx="12" fill="var(--svg-board)" stroke="var(--accent-bright)" stroke-width="2"/><circle cx="780" cy="204" r="34" fill="none" stroke="#d1fae5" stroke-width="4" stroke-dasharray="14 8"/><text x="780" y="262" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">${en ? "PWM Fan ↗" : "Quạt gió ↗"}</text></g>
    `;
    ctx.bindZoom();
    const ctrl = UI.makeStepController(ctx, steps, function (idx, st) {
      UI.applyLit(ctx.svg, st ? st.lit : null, st ? st.wires : null);
    }, { playLabel: { vi: "Xem đường truyền nhiệt", en: "How cooling works" }, ms: 2000 });
    return function () { ctrl.stop(); };
  };

  /* ==================== 5. STORAGE, SSD & HDD ==================== */
  S.storage = function (ctx) {
    const en = ctx.lang === "en";
    ctx.svg.innerHTML = `
      <text x="480" y="82" text-anchor="middle" class="svg-label" style="font-size:18px">${en ? "Storage Devices — Click SSD or HDD to zoom inside" : "Thiết bị lưu trữ — Bấm vào SSD hoặc HDD để phóng to bên trong"}</text>
      <g class="svg-node" data-part="ssd" data-go="ssd">
        <rect class="node-box" x="95" y="145" width="355" height="350" rx="16" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2.5"/>
        <text x="272" y="205" text-anchor="middle" fill="#fff" font-size="20" font-weight="700">SSD NVMe ↗</text>
        <text x="272" y="240" text-anchor="middle" fill="#a7f3d0" font-size="13" font-family="var(--font-mono)">NAND Flash · PCIe x4</text>
        <rect x="135" y="275" width="275" height="65" rx="8" fill="var(--svg-board)"/>
        <text x="272" y="313" text-anchor="middle" fill="#fff" font-size="13">20–100 µs · 5–7 GB/s</text>
        <text x="272" y="390" text-anchor="middle" fill="#cbd5e1" font-size="13">${en ? "No moving parts · Fast random I/O" : "Không có bộ phận quay · Độ trễ thấp"}</text>
      </g>
      <g class="svg-node" data-part="hdd" data-go="hdd">
        <rect class="node-box" x="510" y="145" width="355" height="350" rx="16" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
        <text x="687" y="205" text-anchor="middle" fill="#fff" font-size="20" font-weight="700">${en ? "Hard Drive (HDD) ↗" : "Ổ cứng cơ (HDD) ↗"}</text>
        <circle cx="687" cy="315" r="76" fill="#334155" stroke="#94a3b8" stroke-width="3"/>
        <circle cx="687" cy="315" r="18" fill="#cbd5e1"/>
        <line x1="600" y1="390" x2="670" y2="330" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/>
        <text x="687" y="445" text-anchor="middle" fill="#fcd34d" font-size="13" font-family="var(--font-mono)">5–12 ms · 5400–7200 RPM</text>
      </g>
    `;
    ctx.bindZoom();
    return function () {};
  };

  S.ssd = function (ctx) {
    const en = ctx.lang === "en";
    let mode = "seq";
    let timer = null;
    let tick = 0;

    ctx.svg.innerHTML = `
      <rect x="60" y="42" width="840" height="535" rx="18" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
      <text x="85" y="75" class="svg-label">${en ? "NVMe SSD — Controller, DRAM FTL Buffer & 4 NAND Flash Dies" : "SSD NVMe — Bộ điều khiển, DRAM Buffer & 4 chip NAND Flash"}</text>
      <path id="s-w-host" class="wire on wire-pulse" d="M 190 290 L 250 290"/>
      <path id="s-w-c0" class="wire" d="M 455 230 L 535 160"/>
      <path id="s-w-c1" class="wire" d="M 455 270 L 535 265"/>
      <path id="s-w-c2" class="wire" d="M 455 310 L 535 370"/>
      <path id="s-w-c3" class="wire" d="M 455 350 L 535 475"/>

      <g class="svg-node" data-part="m2-connector" data-go="m2-connector">
        <rect class="node-box" x="80" y="230" width="110" height="120" rx="10" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="135" y="286" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="700">M.2 PCIe ↗</text>
        <text x="135" y="308" text-anchor="middle" fill="#cbd5e1" font-size="11">4 làn NVMe</text>
      </g>
      <g class="svg-node" data-part="ssd-controller" data-go="ssd-controller">
        <rect class="node-box" x="250" y="165" width="205" height="250" rx="12" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2"/>
        <text x="352" y="202" text-anchor="middle" fill="#fff" font-size="15" font-weight="700">SSD Controller ↗</text>
        <text x="352" y="226" text-anchor="middle" fill="#a7f3d0" font-size="11">FTL · ECC · Wear-level</text>
        <text id="ssd-stat" x="352" y="388" text-anchor="middle" fill="#34d399" font-size="13" font-weight="700" font-family="var(--font-mono)">~6,8 GB/s</text>
      </g>
      <g class="svg-node" data-part="dram-cache" data-go="dram-cache">
        <rect class="node-box" x="275" y="255" width="155" height="70" rx="8" fill="#1e3a5f" stroke="#60a5fa" stroke-width="1.8"/>
        <text x="352" y="286" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">DRAM Buffer ↗</text>
        <text x="352" y="306" text-anchor="middle" fill="#bfdbfe" font-size="10.5">LBA → NAND Page</text>
      </g>
      ${[0,1,2,3].map(function (i) {
        const y = 112 + i * 105;
        let pages = "";
        for (let p = 0; p < 6; p++) pages += '<rect id="nand-' + i + '-' + p + '" x="' + (560 + p * 46) + '" y="' + (y + 38) + '" width="38" height="34" rx="4" fill="#1e293b" stroke="#475569"/>';
        return '<g class="svg-node" data-part="nand-flash" data-go="nand-flash"><rect class="node-box" x="535" y="' + y + '" width="320" height="88" rx="10" fill="var(--svg-board)" stroke="var(--svg-stroke)" stroke-width="1.8"/><text x="555" y="' + (y + 24) + '" fill="#d1fae5" font-size="12" font-weight="700">NAND Flash Die #' + (i + 1) + ' ↗</text>' + pages + '</g>';
      }).join("")}
    `;
    ctx.bindZoom();

    function renderTick() {
      for (let i = 0; i < 4; i++) {
        const w = document.getElementById("s-w-c" + i);
        if (w) w.classList.remove("on", "wire-pulse");
        for (let p = 0; p < 6; p++) {
          const cell = document.getElementById("nand-" + i + "-" + p);
          if (cell) cell.setAttribute("fill", "#1e293b");
        }
      }
      ctx.banner.hidden = false;
      if (ctx.stepRef) {
        ctx.stepRef.hidden = false;
        ctx.stepRef.href = "../contents/" + ctx.lang + "/chapter13/";
        ctx.stepRef.textContent = (en ? "→ Lesson: " : "→ Xem bài học: ") + window.EXPLORE_CHAPTERS["13"][ctx.lang];
      }
      if (mode === "seq") {
        const col = tick % 6;
        for (let i = 0; i < 4; i++) {
          const w = document.getElementById("s-w-c" + i);
          if (w) w.classList.add("on", "wire-pulse");
          const cell = document.getElementById("nand-" + i + "-" + col);
          if (cell) cell.setAttribute("fill", "#10b981");
        }
        ctx.badge.textContent = en ? "Sequential Read" : "Đọc tuần tự";
        ctx.stepText.textContent = en ? "Controller stripes reads across all 4 NAND channels simultaneously → multi-GB/s throughput." : "Controller đọc song song trên cả 4 kênh NAND cho các trang liên tiếp → tốc độ đạt nhiều GB/s.";
        document.getElementById("ssd-stat").textContent = en ? "Sequential: ~6.8 GB/s" : "Tuần tự: ~6,8 GB/s";
      } else {
        const d = (tick * 3 + 1) % 4, p = (tick * 5 + 2) % 6;
        const w = document.getElementById("s-w-c" + d);
        if (w) w.classList.add("on", "wire-pulse");
        const cell = document.getElementById("nand-" + d + "-" + p);
        if (cell) cell.setAttribute("fill", "#f59e0b");
        ctx.badge.textContent = en ? "Random 4 KB Read" : "Đọc ngẫu nhiên 4 KB";
        ctx.stepText.textContent = en ? "Scattered tiny reads hit only one channel at a time, dropping throughput sharply." : "Đọc từng trang nhỏ rời rạc chỉ kích hoạt 1 kênh mỗi lượt, làm thông lượng giảm mạnh.";
        document.getElementById("ssd-stat").textContent = en ? "Random 4KB: ~0.4 GB/s" : "Ngẫu nhiên 4KB: ~0,4 GB/s";
      }
      tick++;
    }

    const grp = document.createElement("div"); grp.className = "ctrl-group";
    const bSeq = document.createElement("button"); bSeq.type = "button"; bSeq.className = "btn btn-active";
    bSeq.textContent = en ? "Sequential (Large Shards)" : "Đọc tuần tự (Shard lớn)";
    const bRnd = document.createElement("button"); bRnd.type = "button"; bRnd.className = "btn";
    bRnd.textContent = en ? "Random (Small Files)" : "Đọc ngẫu nhiên (File nhỏ)";
    bSeq.onclick = function () { mode = "seq"; bSeq.classList.add("btn-active"); bRnd.classList.remove("btn-active"); renderTick(); };
    bRnd.onclick = function () { mode = "rnd"; bRnd.classList.add("btn-active"); bSeq.classList.remove("btn-active"); renderTick(); };
    grp.appendChild(bSeq); grp.appendChild(bRnd); ctx.controls.appendChild(grp);
    renderTick();
    timer = setInterval(renderTick, 750);
    return function () { if (timer) clearInterval(timer); };
  };

  S.hdd = function (ctx) {
    const en = ctx.lang === "en";
    const steps = [
      { ch: "13", title: { vi: "Mạch điều khiển nhận lệnh SATA", en: "Controller Receives Request" }, desc: { vi: "Bo mạch điều khiển giải mã địa chỉ khối (LBA) thành vị trí rãnh (track) và cung (sector).", en: "Controller maps the logical block address to a physical track and sector." }, lit: ["hdd-controller"], wires: ["h-w1"] },
      { ch: "13", title: { vi: "Trục mô-tơ quay đĩa từ", en: "Spindle Spins Platters" }, desc: { vi: "Mô-tơ giữ các đĩa kim loại quay ổn định ở 7.200 vòng/phút (120 vòng mỗi giây).", en: "Spindle motor rotates magnetic platters at 7,200 RPM (120 rev/sec)." }, lit: ["hdd-spindle", "hdd-platter"], wires: [] },
      { ch: "13", title: { vi: "Tay đòn xoay tới rãnh đích", en: "Actuator Arm Seeks Track" }, desc: { vi: "Cuộn dây nam châm xoay tay đòn tới đúng rãnh cần đọc — tốn khoảng 4–8 ms (seek time).", en: "Voice-coil actuator swings the arm onto the target track (~4–8 ms seek time)." }, lit: ["hdd-arm"], wires: ["h-w2"] },
      { ch: "13", title: { vi: "Đầu đọc/ghi cảm nhận từ tính", en: "Head Reads/Writes Bits" }, desc: { vi: "Đầu đọc bay cách mặt đĩa vài nanômét phát hiện chiều từ trường từng bit khi cung đĩa đi qua.", en: "Head flies nanometers above the surface sensing magnetic polarity as the sector passes." }, lit: ["hdd-head", "hdd-platter"], wires: ["h-w2"] },
      { ch: "13", title: { vi: "Gửi dữ liệu về bộ đệm RAM", en: "Stream Data to Host" }, desc: { vi: "Dữ liệu được sửa lỗi ECC và truyền qua cổng SATA vào bộ đệm Page Cache của hệ điều hành.", en: "ECC-checked bytes stream over SATA into the OS page cache." }, lit: ["hdd-controller", "hdd-head"], wires: ["h-w1", "h-w2"] }
    ];
    ctx.svg.innerHTML = `
      <rect x="80" y="48" width="800" height="525" rx="20" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
      <text x="108" y="84" class="svg-label">${en ? "HARD DISK DRIVE (HDD) — Spinning Platter & Actuator Arm" : "Ổ CỨNG CƠ (HDD) — Đĩa từ quay và tay đòn đọc/ghi"}</text>
      <path id="h-w1" class="wire" d="M 650 470 L 580 470"/>
      <path id="h-w2" class="wire" d="M 270 430 L 395 340"/>
      <g class="svg-node" data-part="hdd-platter" data-go="hdd-platter">
        <circle class="node-box" cx="465" cy="285" r="165" fill="#1e293b" stroke="var(--svg-stroke)" stroke-width="3"/>
        <circle cx="465" cy="285" r="128" fill="none" stroke="#475569" stroke-dasharray="6 4"/>
        <circle cx="465" cy="285" r="92" fill="none" stroke="#475569" stroke-dasharray="6 4"/>
        <text x="465" y="152" text-anchor="middle" fill="#cbd5e1" font-size="12.5" font-weight="700">${en ? "Magnetic Platter ↗" : "Đĩa từ (Platter) ↗"}</text>
      </g>
      <g class="svg-node" data-part="hdd-spindle" data-go="hdd-spindle">
        <circle class="node-box" cx="465" cy="285" r="36" fill="#64748b" stroke="#e2e8f0" stroke-width="2.5"/>
        <text x="465" y="290" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">Spindle</text>
      </g>
      <g class="svg-node" data-part="hdd-arm" data-go="hdd-arm">
        <polygon class="node-box" points="210,435 255,465 405,342 392,328" fill="#d97706" stroke="#fde68a" stroke-width="2"/>
        <circle cx="232" cy="450" r="24" fill="var(--svg-chip)" stroke="#fbbf24" stroke-width="2"/>
        <text x="232" y="494" text-anchor="middle" class="svg-label">${en ? "Actuator Arm ↗" : "Tay đòn ↗"}</text>
      </g>
      <g class="svg-node" data-part="hdd-head" data-go="hdd-head">
        <rect class="node-box" x="385" y="318" width="40" height="24" rx="5" fill="#10b981" stroke="#fff" stroke-width="2"/>
        <text x="405" y="308" text-anchor="middle" fill="#a7f3d0" font-size="11" font-weight="700">Head</text>
      </g>
      <g class="svg-node" data-part="hdd-controller" data-go="hdd-controller">
        <rect class="node-box" x="650" y="395" width="195" height="135" rx="12" fill="var(--svg-board)" stroke="var(--svg-stroke)" stroke-width="2"/>
        <text x="747" y="458" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">${en ? "Controller PCB ↗" : "Mạch điều khiển ↗"}</text>
        <text x="747" y="482" text-anchor="middle" fill="#d1fae5" font-size="11">SATA · ECC · Cache</text>
      </g>
    `;
    ctx.bindZoom();
    const ctrl = UI.makeStepController(ctx, steps, function (idx, st) {
      UI.applyLit(ctx.svg, st ? st.lit : null, st ? st.wires : null);
    }, { playLabel: { vi: "Cách HDD đọc dữ liệu", en: "How HDD reads data" }, ms: 2100 });
    return function () { ctrl.stop(); };
  };

  /* ==================== 6. I/O PORTS & ALL 10 CONNECTED I/O DEVICES ==================== */
  S.io = function (ctx) {
    const en = ctx.lang === "en";
    ctx.svg.innerHTML = `
      <rect x="85" y="80" width="790" height="450" rx="18" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
      <text x="115" y="122" class="svg-label">${en ? "I/O PORTS — Click any port group to inspect" : "CỤM CỔNG VÀO/RA (I/O) — Bấm vào từng nhóm cổng"}</text>
      <g class="svg-node" data-part="usb" data-go="usb"><rect class="node-box" x="125" y="165" width="320" height="145" rx="12" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2"/><text x="285" y="232" text-anchor="middle" fill="#fff" font-size="17" font-weight="700">USB 3.2 / USB-C ↗</text><text x="285" y="258" text-anchor="middle" fill="#a7f3d0" font-size="12">5–40 Gbps · Bàn phím, chuột, ổ flash</text></g>
      <g class="svg-node" data-part="video-out" data-go="video-out"><rect class="node-box" x="515" y="165" width="320" height="145" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/><text x="675" y="232" text-anchor="middle" fill="#fff" font-size="17" font-weight="700">HDMI / DisplayPort ↗</text><text x="675" y="258" text-anchor="middle" fill="#93c5fd" font-size="12">48–80 Gbps · Xuất hình 4K/8K</text></g>
      <g class="svg-node" data-part="ethernet" data-go="ethernet"><rect class="node-box" x="125" y="345" width="320" height="145" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/><text x="285" y="412" text-anchor="middle" fill="#fff" font-size="17" font-weight="700">Ethernet (RJ-45) ↗</text><text x="285" y="438" text-anchor="middle" fill="#fcd34d" font-size="12">1–100 Gbps · Mạng có dây</text></g>
      <g class="svg-node" data-part="audio" data-go="audio"><rect class="node-box" x="515" y="345" width="320" height="145" rx="12" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2"/><text x="675" y="412" text-anchor="middle" fill="#fff" font-size="17" font-weight="700">${en ? "Audio Jacks ↗" : "Cổng âm thanh ↗"}</text><text x="675" y="438" text-anchor="middle" fill="#cbd5e1" font-size="12">DAC / ADC · Loa &amp; Micrô</text></g>
    `;
    ctx.bindZoom();
    return function () {};
  };

  /* Generic 4-stage pipeline diagram for the 10 I/O devices with dedicated step-by-step animation */
  const DEVICE_FLOWS = {
    monitor: { ch: "04", stages: [["Tín hiệu HDMI/DP","HDMI/DP Input"], ["Mạch giải mã","Controller"], ["Đèn nền & Tấm nền","Backlight & Panel"], ["Điểm ảnh RGB","RGB Sub-pixels"]] },
    speakers: { ch: "01", stages: [["Luồng số PCM","Digital PCM"], ["Bộ đổi DAC","DAC"], ["Khuếch đại","Amplifier"], ["Cuộn dây & Màng loa","Voice Coil & Cone"]] },
    printer: { ch: "13", stages: [["Dữ liệu trang","Page Buffer"], ["Trục cuốn giấy","Paper Rollers"], ["Thanh trượt đầu in","Print Carriage"], ["Vòi phun mực","Ink Nozzles"]] },
    keyboard: { ch: "07", stages: [["Nhấn công tắc","Key Switch"], ["Ma trận Hàng×Cột","Row×Col Matrix"], ["Vi điều khiển quét","MCU Scan"], ["Gói USB HID → Ngắt","USB HID Interrupt"]] },
    mouse: { ch: "07", stages: [["LED chiếu mặt bàn","Surface LED"], ["Cảm biến CMOS","Optical Sensor"], ["Tính dịch chuyển Δx,Δy","Delta DSP"], ["Báo cáo USB HID","USB HID Report"]] },
    webcam: { ch: "07", stages: [["Thấu kính hội tụ","Lens"], ["Cảm biến CMOS","CMOS Sensor"], ["Xử lý ảnh ISP","Image Processor"], ["Luồng Video USB","USB Video Stream"]] },
    mic: { ch: "01", stages: [["Màng rung thu âm","Diaphragm"], ["Tiền khuếch đại","Preamp"], ["Số hóa ADC","ADC (48 kHz)"], ["Âm thanh số USB","USB Audio"]] },
    gamepad: { ch: "07", stages: [["Cần Analog & Nút","Sticks & Buttons"], ["Đọc ADC & MCU","ADC & MCU"], ["Gửi gói tới máy","USB/BT Report"], ["Phản hồi mô-tơ rung","Rumble Feedback"]] },
    joystick: { ch: "01", stages: [["Nghiêng trục X–Y","Tilt Stick X–Y"], ["Cảm biến góc","Angle Sensors"], ["Chuyển đổi ADC","ADC Quantizer"], ["Tọa độ gửi về PC","USB HID Coords"]] },
    "power-button": { ch: "00", stages: [["Nguồn chờ +5VSB","Standby +5VSB"], ["Bấm công tắc","Button Press"], ["Tín hiệu PWR_SW","PWR_SW Signal"], ["Kích hoạt PSU / ACPI","PSU On / ACPI"]] }
  };

  Object.keys(DEVICE_FLOWS).forEach(function (devId) {
    S[devId] = function (ctx) {
      const en = ctx.lang === "en";
      const cfg = DEVICE_FLOWS[devId];
      const node = window.EXPLORE_NODES[devId];
      const steps = cfg.stages.map(function (st, i) {
        return {
          ch: cfg.ch,
          title: { vi: st[0], en: st[1] },
          desc: {
            vi: "Giai đoạn " + (i + 1) + "/4 bên trong " + node.title.vi + ": tín hiệu đi qua khối " + st[0] + ".",
            en: "Stage " + (i + 1) + "/4 inside " + node.title.en + ": signal passes through " + st[1] + "."
          },
          lit: ["d" + i],
          wires: i > 0 ? ["dw" + (i - 1)] : []
        };
      });

      let boxes = "", wires = "";
      cfg.stages.forEach(function (st, i) {
        const x = 68 + i * 218;
        if (i < 3) wires += '<path id="dw' + i + '" class="wire" d="M ' + (x + 172) + ' 310 L ' + (x + 218) + ' 310"/>';
        boxes += '<g class="svg-node" data-part="d' + i + '"><rect class="node-box" x="' + x + '" y="220" width="172" height="180" rx="14" fill="var(--svg-chip)" stroke="var(--svg-stroke)" stroke-width="2.2"/><text x="' + (x + 86) + '" y="280" text-anchor="middle" fill="#34d399" font-size="13" font-weight="700" font-family="var(--font-mono)">0' + (i + 1) + '</text><text x="' + (x + 86) + '" y="318" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">' + (en ? st[1] : st[0]) + '</text></g>';
      });

      ctx.svg.innerHTML = '<rect x="45" y="95" width="870" height="430" rx="18" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>' +
        '<text x="75" y="138" class="svg-label">' + (en ? node.title.en + " — Internal Signal Pipeline" : node.title.vi + " — Sơ đồ chuỗi xử lý bên trong") + '</text>' +
        wires + boxes;

      const ctrl = UI.makeStepController(ctx, steps, function (idx, st) {
        UI.applyLit(ctx.svg, st ? st.lit : null, st ? st.wires : null);
      }, { playLabel: { vi: "Hoạt động ra sao", en: "How it works" }, ms: 1900 });
      return function () { ctrl.stop(); };
    };
  });

  /* ==================== 7. GENERIC DETAIL DIAGRAM FOR LEAF SUB-PARTS ==================== */
  S.detail = function (ctx) {
    const en = ctx.lang === "en";
    const node = ctx.node;
    const parent = node.parent ? window.EXPLORE_NODES[node.parent] : null;
    const chipId = node.chips && node.chips[0];
    const chipObj = chipId ? window.EXPLORE_CHIPS[chipId] : null;

    ctx.svg.innerHTML = `
      <rect x="85" y="85" width="790" height="450" rx="20" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
      ${parent ? '<g class="svg-node" data-go="' + parent.id + '"><rect class="node-box" x="125" y="125" width="230" height="62" rx="10" fill="var(--surface)" stroke="var(--border)" stroke-width="2"/><text x="240" y="161" text-anchor="middle" class="svg-label">↑ ' + parent.title[ctx.lang] + '</text></g>' : ''}
      <rect x="195" y="230" width="570" height="175" rx="16" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="3"/>
      <text x="480" y="295" text-anchor="middle" fill="#ffffff" font-size="22" font-weight="700">${node.title[ctx.lang]}</text>
      <text x="480" y="338" text-anchor="middle" fill="#a7f3d0" font-size="13.5" font-family="var(--font-mono)">${en ? "Level " + node.level + " Hardware Component" : "Linh kiện phần cứng · Cấp " + node.level}</text>
      ${chipObj ? '<g class="svg-node" data-go="' + chipObj.id + '"><rect class="node-box" x="305" y="438" width="350" height="64" rx="12" fill="var(--svg-board)" stroke="var(--accent-bright)" stroke-width="2"/><text x="480" y="476" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">' + (en ? "Inspect Real Chip: " : "Xem sơ đồ chân chip thật: ") + chipObj.name + ' (' + chipObj.pkg + ') ↗</text></g>' : ''}
    `;
    ctx.bindZoom();
    return function () {};
  };
})();
