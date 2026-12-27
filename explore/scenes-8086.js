/* Bộ giả lập Intel 8086 tương tác & Trình xem sơ đồ chân 23 chip vật lý thật */
(function () {
  const S = window.EXPLORE_SCENES;

  /* ==================== INTEL 8086 EMULATOR ==================== */
  S.i8086 = function (ctx) {
    const en = ctx.lang === "en";
    const EXAMPLES = [
      {
        name: en ? "Add Two Numbers" : "Cộng hai số",
        code: "MOV AX, 12\nMOV BX, 30\nADD AX, BX\nMOV [0], AX\nHLT"
      },
      {
        name: en ? "Loop Sum 1..5" : "Vòng lặp tổng 1..5",
        code: "MOV AX, 0\nMOV CX, 5\nLOOP:\nADD AX, CX\nDEC CX\nJNZ LOOP\nMOV [0], AX\nHLT"
      },
      {
        name: en ? "Bitwise & Shift" : "Logic bit & Dịch bit",
        code: "MOV AX, 6\nSHL AX, 2\nMOV BX, 15\nXOR AX, BX\nAND AX, 31\nHLT"
      },
      {
        name: en ? "RAM Copy" : "Đọc / Ghi RAM",
        code: "MOV AX, 42\nMOV [2], AX\nMOV BX, [2]\nADD BX, 8\nMOV [3], BX\nHLT"
      }
    ];

    let curProg = EXAMPLES[1].code;
    let state = null;
    let timer = null;

    function parseProgram(src) {
      const lines = src.split(/\r?\n/).map(function (l) { return l.replace(/;.*$/, "").trim(); }).filter(Boolean);
      const labels = {};
      const instrs = [];
      lines.forEach(function (line) {
        if (line.endsWith(":")) {
          labels[line.slice(0, -1).toUpperCase()] = instrs.length;
        } else {
          instrs.push(line);
        }
      });
      return { instrs: instrs, labels: labels };
    }

    function resetState() {
      if (timer) { clearInterval(timer); timer = null; }
      const parsed = parseProgram(curProg);
      state = {
        parsed: parsed,
        regs: { AX: 0, BX: 0, CX: 0, DX: 0, SP: 0x0010, IP: 0 },
        flags: { ZF: 0, CF: 0, SF: 0, OF: 0 },
        ram: new Array(16).fill(0),
        halted: false,
        lastBus: "",
        lastMsg: en ? "Ready. Press Play or Step to execute." : "Sẵn sàng. Bấm Chạy hoặc Từng bước để thực thi."
      };
      render();
    }

    function readOp(tok) {
      tok = tok.toUpperCase();
      if (tok in state.regs) return state.regs[tok];
      const m = tok.match(/^\[(\d+)\]$/);
      if (m) {
        state.lastBus = "mem";
        return state.ram[Number(m[1]) & 15] || 0;
      }
      if (/^0X[0-9A-F]+$/.test(tok)) return parseInt(tok, 16) & 0xffff;
      return (parseInt(tok, 10) || 0) & 0xffff;
    }

    function writeOp(tok, val) {
      val = val & 0xffff;
      tok = tok.toUpperCase();
      if (tok in state.regs) { state.regs[tok] = val; return; }
      const m = tok.match(/^\[(\d+)\]$/);
      if (m) { state.lastBus = "mem"; state.ram[Number(m[1]) & 15] = val; }
    }

    function setFlags(val, raw) {
      val = val & 0xffff;
      state.flags.ZF = val === 0 ? 1 : 0;
      state.flags.SF = (val & 0x8000) ? 1 : 0;
      state.flags.CF = (raw < 0 || raw > 0xffff) ? 1 : 0;
      state.flags.OF = 0;
    }

    function step() {
      if (state.halted || state.regs.IP >= state.parsed.instrs.length) {
        state.halted = true;
        if (timer) { clearInterval(timer); timer = null; }
        render();
        return;
      }
      const line = state.parsed.instrs[state.regs.IP];
      const parts = line.replace(/,/g, " ").trim().split(/\s+/);
      const op = parts[0].toUpperCase();
      const a = parts[1] || "", b = parts[2] || "";
      state.lastBus = "fetch";
      let nextIp = state.regs.IP + 1;

      if (op === "HLT") {
        state.halted = true;
        state.lastMsg = en ? "HLT: program finished." : "HLT: chương trình kết thúc.";
      } else if (op === "MOV") {
        const v = readOp(b); writeOp(a, v);
        state.lastMsg = "MOV " + a + ", " + b + " → " + v;
      } else if (op === "ADD") {
        const raw = readOp(a) + readOp(b); writeOp(a, raw); setFlags(raw, raw);
        state.lastBus = "alu";
        state.lastMsg = "ADD " + a + ", " + b + " → " + (raw & 0xffff);
      } else if (op === "SUB" || op === "CMP") {
        const raw = readOp(a) - readOp(b);
        if (op === "SUB") writeOp(a, raw);
        setFlags(raw, raw); state.lastBus = "alu";
        state.lastMsg = op + " " + a + ", " + b + " (ZF=" + state.flags.ZF + ")";
      } else if (op === "INC") {
        const raw = readOp(a) + 1; writeOp(a, raw); setFlags(raw, raw); state.lastBus = "alu";
        state.lastMsg = "INC " + a + " → " + (raw & 0xffff);
      } else if (op === "DEC") {
        const raw = readOp(a) - 1; writeOp(a, raw); setFlags(raw, raw); state.lastBus = "alu";
        state.lastMsg = "DEC " + a + " → " + (raw & 0xffff) + " (ZF=" + state.flags.ZF + ")";
      } else if (op === "AND") {
        const r = readOp(a) & readOp(b); writeOp(a, r); setFlags(r, r); state.lastBus = "alu";
        state.lastMsg = "AND " + a + ", " + b + " → " + r;
      } else if (op === "OR") {
        const r = readOp(a) | readOp(b); writeOp(a, r); setFlags(r, r); state.lastBus = "alu";
        state.lastMsg = "OR " + a + ", " + b + " → " + r;
      } else if (op === "XOR") {
        const r = readOp(a) ^ readOp(b); writeOp(a, r); setFlags(r, r); state.lastBus = "alu";
        state.lastMsg = "XOR " + a + ", " + b + " → " + r;
      } else if (op === "SHL") {
        const r = readOp(a) << readOp(b); writeOp(a, r); setFlags(r, r); state.lastBus = "alu";
        state.lastMsg = "SHL " + a + ", " + b + " → " + (r & 0xffff);
      } else if (op === "SHR") {
        const r = readOp(a) >>> readOp(b); writeOp(a, r); setFlags(r, r); state.lastBus = "alu";
        state.lastMsg = "SHR " + a + ", " + b + " → " + (r & 0xffff);
      } else if (op === "JMP") {
        const target = state.parsed.labels[a.toUpperCase()];
        if (target !== undefined) nextIp = target;
        state.lastMsg = "JMP " + a;
      } else if (op === "JNZ") {
        const target = state.parsed.labels[a.toUpperCase()];
        if (!state.flags.ZF && target !== undefined) nextIp = target;
        state.lastMsg = "JNZ " + a + " (" + (!state.flags.ZF ? (en ? "taken" : "rẽ nhánh") : (en ? "not taken" : "không rẽ")) + ")";
      } else if (op === "JZ") {
        const target = state.parsed.labels[a.toUpperCase()];
        if (state.flags.ZF && target !== undefined) nextIp = target;
        state.lastMsg = "JZ " + a + " (" + (state.flags.ZF ? (en ? "taken" : "rẽ nhánh") : (en ? "not taken" : "không rẽ")) + ")";
      } else {
        state.lastMsg = (en ? "Unknown op: " : "Lệnh chưa hỗ trợ: ") + line;
      }

      state.regs.IP = nextIp;
      render();
    }

    function hex4(v) { return "0x" + (v & 0xffff).toString(16).toUpperCase().padStart(4, "0"); }

    function render() {
      const memActive = state.lastBus === "mem";
      const aluActive = state.lastBus === "alu";
      const fetchActive = state.lastBus === "fetch" || memActive;

      let ramSvg = "";
      for (let i = 0; i < 8; i++) {
        const y = 130 + i * 52;
        const v = state.ram[i];
        ramSvg += '<rect x="65" y="' + y + '" width="155" height="42" rx="6" fill="' + (v ? "var(--svg-board)" : "var(--svg-chip)") + '" stroke="var(--svg-stroke)" stroke-width="1.5"/>' +
          '<text x="80" y="' + (y + 26) + '" fill="#94a3b8" font-size="11.5" font-family="var(--font-mono)">[' + i + ']</text>' +
          '<text x="206" y="' + (y + 26) + '" text-anchor="end" fill="#fff" font-size="13" font-weight="700" font-family="var(--font-mono)">' + v + ' (' + hex4(v) + ')</text>';
      }

      const curLine = state.parsed.instrs[state.regs.IP] || (en ? "(done)" : "(xong)");
      ctx.svg.innerHTML = `
        <rect x="42" y="34" width="876" height="552" rx="18" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
        <text x="68" y="66" class="svg-label">INTEL 8086 — BIU (Bus Interface Unit) &amp; EU (Execution Unit)</text>

        <!-- RAM Column -->
        <text x="142" y="112" text-anchor="middle" class="svg-label">RAM [0..7]</text>
        ${ramSvg}

        <!-- Address & Data Buses -->
        <path class="wire ${fetchActive ? "on wire-pulse" : ""}" d="M 225 220 L 335 220"/>
        <text x="280" y="208" text-anchor="middle" class="svg-mono" fill="var(--blue)" font-size="11" font-weight="700">ADDR BUS</text>
        <path class="wire ${memActive ? "on wire-pulse" : (fetchActive ? "on" : "")}" d="M 225 320 L 335 320"/>
        <text x="280" y="308" text-anchor="middle" class="svg-mono" fill="var(--accent)" font-size="11" font-weight="700">DATA BUS</text>

        <!-- BIU -->
        <rect x="335" y="96" width="545" height="160" rx="14" fill="var(--svg-chip)" stroke="${fetchActive ? "var(--accent-bright)" : "var(--svg-stroke)"}" stroke-width="2.5"/>
        <text x="360" y="128" fill="#fcd34d" font-size="14" font-weight="700">BIU — Bus Interface Unit</text>
        <rect x="360" y="148" width="230" height="86" rx="10" fill="#1e293b" stroke="#475569"/>
        <text x="475" y="178" text-anchor="middle" fill="#93c5fd" font-size="12" font-weight="700">IP (Instruction Pointer)</text>
        <text x="475" y="212" text-anchor="middle" fill="#fff" font-size="18" font-weight="700" font-family="var(--font-mono)">IP = ${state.regs.IP}</text>
        <rect x="615" y="148" width="240" height="86" rx="10" fill="#1e293b" stroke="#475569"/>
        <text x="735" y="178" text-anchor="middle" fill="#a7f3d0" font-size="12" font-weight="700">${en ? "Next Instruction (Queue)" : "Lệnh kế tiếp (Hàng đợi)"}</text>
        <text x="735" y="212" text-anchor="middle" fill="#fff" font-size="15" font-weight="700" font-family="var(--font-mono)">${curLine}</text>

        <!-- Internal BIU -> EU link -->
        <path class="wire ${aluActive ? "on wire-pulse" : "on"}" d="M 605 256 L 605 302"/>

        <!-- EU -->
        <rect x="335" y="302" width="545" height="252" rx="14" fill="var(--svg-chip)" stroke="${aluActive ? "var(--accent-bright)" : "var(--svg-stroke)"}" stroke-width="2.5"/>
        <text x="360" y="334" fill="#34d399" font-size="14" font-weight="700">EU — Execution Unit (Registers, ALU &amp; Flags)</text>

        <!-- Registers AX..DX -->
        <rect x="360" y="354" width="235" height="176" rx="10" fill="#0f172a" stroke="#334155"/>
        <text x="380" y="388" fill="#a7f3d0" font-size="14" font-weight="700" font-family="var(--font-mono)">AX = ${state.regs.AX} (${hex4(state.regs.AX)})</text>
        <text x="380" y="424" fill="#a7f3d0" font-size="14" font-weight="700" font-family="var(--font-mono)">BX = ${state.regs.BX} (${hex4(state.regs.BX)})</text>
        <text x="380" y="460" fill="#a7f3d0" font-size="14" font-weight="700" font-family="var(--font-mono)">CX = ${state.regs.CX} (${hex4(state.regs.CX)})</text>
        <text x="380" y="496" fill="#a7f3d0" font-size="14" font-weight="700" font-family="var(--font-mono)">DX = ${state.regs.DX} (${hex4(state.regs.DX)})</text>

        <!-- ALU + Flags -->
        <rect x="615" y="354" width="240" height="84" rx="10" fill="${aluActive ? "var(--svg-board)" : "#1e293b"}" stroke="${aluActive ? "var(--accent-bright)" : "#475569"}" stroke-width="2"/>
        <text x="735" y="392" text-anchor="middle" fill="#fff" font-size="16" font-weight="700">16-bit ALU</text>
        <text x="735" y="418" text-anchor="middle" fill="#a7f3d0" font-size="11.5" font-family="var(--font-mono)">ADD · SUB · XOR · SHL</text>

        <rect x="615" y="454" width="240" height="76" rx="10" fill="#0f172a" stroke="#334155"/>
        <text x="735" y="482" text-anchor="middle" fill="#94a3b8" font-size="11.5" font-weight="700">FLAGS</text>
        <text x="735" y="512" text-anchor="middle" fill="#fcd34d" font-size="15" font-weight="700" font-family="var(--font-mono)">ZF=${state.flags.ZF}  CF=${state.flags.CF}  SF=${state.flags.SF}</text>
      `;

      ctx.banner.hidden = false;
      ctx.badge.textContent = "8086 IP=" + state.regs.IP;
      ctx.stepText.textContent = state.lastMsg;
      if (ctx.stepRef) {
        ctx.stepRef.hidden = false;
        ctx.stepRef.href = "../contents/" + ctx.lang + "/chapter02/";
        ctx.stepRef.textContent = (en ? "→ Lesson: " : "→ Xem bài học: ") + window.EXPLORE_CHAPTERS["02"][ctx.lang];
      }
    }

    // Live editor inside right pane
    if (ctx.liveBox) {
      ctx.liveBox.innerHTML = '<div class="live-box-title">' + (en ? "8086 Assembly Program (Editable)" : "Mã Assembly 8086 (Có thể sửa trực tiếp)") + '</div>' +
        '<div class="zoom-pills" style="margin-bottom:6px">' +
        EXAMPLES.map(function (ex, i) { return '<button type="button" class="btn" data-ex="' + i + '">' + ex.name + '</button>'; }).join("") +
        '</div>' +
        '<textarea id="emu-src" class="emu-code">' + curProg + '</textarea>' +
        '<div style="margin-top:6px"><button type="button" class="btn btn-primary" id="emu-load">' + (en ? "Load & Reset" : "Nạp mã & Đặt lại") + '</button></div>';

      ctx.liveBox.querySelectorAll("[data-ex]").forEach(function (b) {
        b.onclick = function () {
          curProg = EXAMPLES[Number(b.getAttribute("data-ex"))].code;
          document.getElementById("emu-src").value = curProg;
          resetState();
        };
      });
      document.getElementById("emu-load").onclick = function () {
        curProg = document.getElementById("emu-src").value;
        resetState();
      };
    }

    // Bottom stage controls
    const grp = document.createElement("div"); grp.className = "ctrl-group";
    const bPlay = document.createElement("button"); bPlay.type = "button"; bPlay.className = "btn btn-primary";
    const bStep = document.createElement("button"); bStep.type = "button"; bStep.className = "btn";
    bStep.textContent = en ? "Step →" : "Từng lệnh →";
    const bReset = document.createElement("button"); bReset.type = "button"; bReset.className = "btn";
    bReset.textContent = en ? "Reset" : "Đặt lại";

    function syncPlay() { bPlay.textContent = timer ? (en ? "❚❚ Pause" : "❚❚ Dừng") : (en ? "▶ Run 8086" : "▶ Chạy 8086"); }
    bPlay.onclick = function () {
      if (timer) { clearInterval(timer); timer = null; syncPlay(); return; }
      if (state.halted) resetState();
      timer = setInterval(function () { step(); if (state.halted) syncPlay(); }, 800);
      syncPlay();
    };
    bStep.onclick = function () { if (timer) { clearInterval(timer); timer = null; syncPlay(); } step(); };
    bReset.onclick = function () { resetState(); syncPlay(); };
    grp.appendChild(bPlay); grp.appendChild(bStep); grp.appendChild(bReset);
    ctx.controls.appendChild(grp);
    syncPlay();
    resetState();

    return function () { if (timer) clearInterval(timer); };
  };

  /* ==================== PHYSICAL IC PINOUT & INSIDE VIEW ==================== */
  S.ic = function (ctx) {
    const en = ctx.lang === "en";
    const chip = ctx.chip;
    let view = "pins"; // pins | inside

    const kindCol = { i: "#3b82f6", o: "#10b981", b: "#a855f7", p: "#f59e0b", n: "#64748b" };

    function drawPins() {
      const pins = chip.pins || [];
      const kinds = chip.kinds || [];
      const n = pins.length;
      if (chip.pkg === "TO-220") {
        let legs = "";
        pins.forEach(function (nm, i) {
          const x = 360 + i * 120;
          legs += '<rect x="' + (x - 10) + '" y="330" width="20" height="145" rx="4" fill="' + (kindCol[kinds[i]] || "#94a3b8") + '"/>' +
            '<text x="' + x + '" y="505" text-anchor="middle" class="svg-label">' + (i + 1) + ". " + nm + '</text>';
        });
        ctx.svg.innerHTML = '<text x="480" y="72" text-anchor="middle" class="svg-label" style="font-size:20px">' + chip.name + ' (' + chip.pkg + ')</text>' +
          '<rect x="330" y="130" width="300" height="70" rx="8" fill="#94a3b8"/><circle cx="480" cy="165" r="18" fill="var(--svg-bg)"/>' +
          '<rect x="330" y="195" width="300" height="140" rx="10" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2.5"/>' +
          '<text x="480" y="275" text-anchor="middle" fill="#fff" font-size="24" font-weight="700" font-family="var(--font-mono)">' + chip.name + '</text>' + legs;
        return;
      }

      const half = Math.ceil(n / 2);
      const bodyW = 280;
      const bodyH = Math.min(460, Math.max(250, half * 24));
      const bx = 480 - bodyW / 2;
      const by = 325 - bodyH / 2;
      const stepY = bodyH / (half + 1);
      let pinSvg = "";

      for (let i = 0; i < half; i++) {
        const y = by + (i + 1) * stepY;
        const cL = kindCol[kinds[i]] || "#94a3b8";
        pinSvg += '<rect x="' + (bx - 42) + '" y="' + (y - 6) + '" width="42" height="12" rx="3" fill="' + cL + '"/>' +
          '<text x="' + (bx - 52) + '" y="' + (y + 4) + '" text-anchor="end" class="svg-mono" fill="var(--ink)" font-size="11.5" font-weight="700">' + (i + 1) + " · " + pins[i] + '</text>';
        const rIdx = n - 1 - i;
        if (rIdx >= half) {
          const cR = kindCol[kinds[rIdx]] || "#94a3b8";
          pinSvg += '<rect x="' + (bx + bodyW) + '" y="' + (y - 6) + '" width="42" height="12" rx="3" fill="' + cR + '"/>' +
            '<text x="' + (bx + bodyW + 52) + '" y="' + (y + 4) + '" text-anchor="start" class="svg-mono" fill="var(--ink)" font-size="11.5" font-weight="700">' + pins[rIdx] + " · " + (rIdx + 1) + '</text>';
        }
      }

      ctx.svg.innerHTML = '<text x="480" y="54" text-anchor="middle" class="svg-label" style="font-size:19px">' + chip.name + ' — ' + chip.pkg + ' (' + (en ? "Pin Diagram" : "Sơ đồ chân datasheet") + ')</text>' +
        '<text x="480" y="78" text-anchor="middle" class="svg-sub">■ Input (xanh dương) · ■ Output (xanh lục) · ■ Bi-dir (tím) · ■ Power/GND (vàng)</text>' +
        '<rect x="' + bx + '" y="' + by + '" width="' + bodyW + '" height="' + bodyH + '" rx="14" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2.5"/>' +
        '<path d="M ' + (480 - 24) + ' ' + by + ' A 24 24 0 0 0 ' + (480 + 24) + ' ' + by + '" fill="var(--svg-bg)" stroke="var(--accent-bright)" stroke-width="2"/>' +
        '<text x="480" y="325" text-anchor="middle" fill="#fff" font-size="22" font-weight="700" font-family="var(--font-mono)">' + chip.name + '</text>' +
        '<text x="480" y="352" text-anchor="middle" fill="#a7f3d0" font-size="12.5" font-family="var(--font-mono)">' + chip.pkg + ' · ' + n + ' pins</text>' + pinSvg;
    }

    function drawInside() {
      const blocks = chip.inside || [];
      let bSvg = "";
      blocks.forEach(function (txt, i) {
        const y = 155 + i * 120;
        bSvg += '<rect x="155" y="' + y + '" width="650" height="88" rx="14" fill="var(--svg-chip)" stroke="var(--accent-bright)" stroke-width="2"/>' +
          '<text x="190" y="' + (y + 38) + '" fill="#34d399" font-size="13" font-weight="700" font-family="var(--font-mono)">0' + (i + 1) + '</text>' +
          '<text x="230" y="' + (y + 52) + '" fill="#fff" font-size="15" font-weight="700">' + txt + '</text>';
      });
      ctx.svg.innerHTML = '<rect x="95" y="75" width="770" height="475" rx="20" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="2.5"/>' +
        '<text x="480" y="118" text-anchor="middle" class="svg-label" style="font-size:19px">' + (en ? "Inside " : "Cấu trúc bên trong ") + chip.name + '</text>' + bSvg;
    }

    const grp = document.createElement("div"); grp.className = "ctrl-group";
    const bPins = document.createElement("button"); bPins.type = "button"; bPins.className = "btn btn-active";
    bPins.textContent = en ? "Pin Diagram" : "Sơ đồ chân (Pinout)";
    const bIn = document.createElement("button"); bIn.type = "button"; bIn.className = "btn";
    bIn.textContent = en ? "Inside the Chip" : "Bên trong chip";
    bPins.onclick = function () { view = "pins"; bPins.classList.add("btn-active"); bIn.classList.remove("btn-active"); drawPins(); };
    bIn.onclick = function () { view = "inside"; bIn.classList.add("btn-active"); bPins.classList.remove("btn-active"); drawInside(); };
    grp.appendChild(bPins); grp.appendChild(bIn);
    ctx.controls.appendChild(grp);
    drawPins();
    return function () {};
  };
})();
