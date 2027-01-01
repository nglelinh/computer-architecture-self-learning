(function () {
  "use strict";
  const BASE = "https://cs-visual-lab.vercel.app/modules/";
  const STORAGE_KEY = "ca-explore-lang";
  const GROUPS = [
    {
      title: { vi: "Logic số (7)", en: "Digital Logic (7)" },
      items: [
        ["1-1-logic-gates", "Cổng logic", "Logic Gates"],
        ["1-2-flip-flops", "Flip-Flop & Chốt", "Flip-Flops & Latches"],
        ["1-3-combinational", "Mạch tổ hợp", "Combinational Circuits"],
        ["1-4-sequential", "Mạch tuần tự", "Sequential Circuits"],
        ["1-5-binary-arithmetic", "Số học nhị phân", "Binary Arithmetic"],
        ["1-6-floating-point", "Số dấu phẩy động (IEEE 754)", "Floating Point (IEEE 754)"],
        ["1-7-alu", "Bộ số học & logic (ALU)", "ALU"]
      ]
    },
    {
      title: { vi: "Kiến trúc CPU (10)", en: "CPU Architecture (10)" },
      items: [
        ["2-1-isa", "Tập lệnh (ISA)", "Instruction Set (ISA)"],
        ["2-2-single-cycle", "CPU đơn chu kỳ", "Single-Cycle CPU"],
        ["2-3-pipelining", "Đường ống lệnh (Pipeline)", "CPU Pipelining"],
        ["2-4-branch-prediction", "Dự đoán rẽ nhánh", "Branch Prediction"],
        ["2-5-cache", "Bộ nhớ đệm (Cache)", "Cache Memory"],
        ["2-6-cache-simulator", "Mô phỏng Cache", "Cache Simulator"],
        ["2-7-ooo-execution", "Thực thi ngoài thứ tự (OoO)", "Out-of-Order Execution"],
        ["2-8-virtual-memory", "Bộ nhớ ảo", "Virtual Memory"],
        ["2-9-memory-ordering", "Thứ tự bộ nhớ", "Memory Ordering"],
        ["2-10-simd", "Tập lệnh vector (SIMD)", "SIMD"]
      ]
    },
    {
      title: { vi: "Hệ điều hành & Hệ thống (11)", en: "OS & Systems (11)" },
      items: [
        ["3-1-processes", "Tiến trình", "Processes"],
        ["3-2-scheduling", "Lập lịch CPU", "CPU Scheduling"],
        ["3-3-memory", "Quản lý bộ nhớ", "Memory Management"],
        ["3-4-allocator", "Bộ cấp phát bộ nhớ", "Memory Allocator"],
        ["3-5-concurrency", "Đồng thời (Concurrency)", "Concurrency"],
        ["3-6-deadlock", "Khóa chết (Deadlock)", "Deadlock"],
        ["3-7-filesystems", "Hệ thống tập tin", "File Systems"],
        ["3-8-io-interrupts", "Vào/Ra & Ngắt", "I/O & Interrupts"],
        ["3-9-syscalls", "Lời gọi hệ thống", "System Calls"],
        ["3-10-boot", "Quy trình khởi động", "Boot Process"],
        ["3-11-containers", "Container & cô lập", "Containers"]
      ]
    }
  ];

  const btn = document.getElementById("btn-csvis");
  const dialog = document.getElementById("csvis-dialog");
  const closeBtn = document.getElementById("csvis-close");
  const search = document.getElementById("csvis-search");
  const tree = document.getElementById("csvis-tree");
  const titleEl = document.getElementById("csvis-title");
  const subEl = document.getElementById("csvis-sub");
  const creditEl = document.getElementById("csvis-credit");
  const allEl = document.getElementById("csvis-all");
  const btnLang = document.getElementById("btn-lang");
  if (!btn || !dialog || !tree) return;

  function getLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "vi") return saved;
    } catch (_) {}
    if (btnLang && btnLang.textContent.trim() === "VI") return "en";
    return "vi";
  }

  function render() {
    const lang = getLang();
    const q = (search && search.value || "").trim().toLowerCase();
    if (titleEl) titleEl.textContent = lang === "en" ? "CS Visual Lab — Interactive Labs" : "CS Visual Lab — Phòng thí nghiệm tương tác";
    if (subEl) subEl.textContent = lang === "en"
      ? "28 interactive simulations linked to this course (opens in a new tab)."
      : "28 mô phỏng tương tác gắn với khóa học này (mở tab mới).";
    if (closeBtn) {
      closeBtn.textContent = lang === "en" ? "✕ Close" : "✕ Đóng";
      closeBtn.setAttribute("aria-label", lang === "en" ? "Close" : "Đóng");
    }
    if (search) search.placeholder = lang === "en" ? "Filter simulations (e.g. pipeline, cache, alu, deadlock...)" : "Tìm nhanh mô phỏng (ví dụ: pipeline, cache, alu, deadlock...)";
    if (creditEl) creditEl.innerHTML = (lang === "en" ? "MIT open source: " : "Nguồn mở MIT: ") +
      '<a href="https://cs-visual-lab.vercel.app/" target="_blank" rel="noopener noreferrer">CS Visual Lab</a>';
    if (allEl) allEl.textContent = lang === "en" ? "Open full lab →" : "Mở toàn bộ trang →";

    let html = "";
    let count = 0;
    for (const g of GROUPS) {
      const filtered = g.items.filter(([slug, vi, en]) => {
        if (!q) return true;
        return slug.toLowerCase().includes(q) || vi.toLowerCase().includes(q) || en.toLowerCase().includes(q);
      });
      if (!filtered.length) continue;
      count += filtered.length;
      html += '<div class="ov-group"><h3 class="ov-group-title">' + g.title[lang] + '</h3><div class="csvis-grid">';
      for (const [slug, vi, en] of filtered) {
        const label = lang === "en" ? en : vi;
        html += '<a class="csvis-card" href="' + BASE + slug + '" target="_blank" rel="noopener noreferrer">' +
          '<span>' + label + '</span><span class="csvis-card-arrow" aria-hidden="true">↗</span></a>';
      }
      html += "</div></div>";
    }
    tree.innerHTML = count ? html : '<p class="csvis-empty">' + (lang === "en" ? "No matching simulations." : "Không tìm thấy mô phỏng phù hợp.") + "</p>";
  }

  btn.addEventListener("click", () => {
    render();
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "open");
    if (search) search.focus();
  });
  if (closeBtn) closeBtn.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  if (search) search.addEventListener("input", render);
  if (btnLang) btnLang.addEventListener("click", () => setTimeout(render, 0));
})();
