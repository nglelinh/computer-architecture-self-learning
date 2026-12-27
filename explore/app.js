/* Điều phối điều hướng 5 cấp, song ngữ VI/EN, Bản đồ tổng quan và khung giải thích cho /explore/ */
(function () {
  const NODES = window.EXPLORE_NODES;
  const CHIPS = window.EXPLORE_CHIPS;
  const SCENES = window.EXPLORE_SCENES;
  const CHAPTERS = window.EXPLORE_CHAPTERS;

  const svgEl = document.getElementById("stage-svg");
  const controlsEl = document.getElementById("stage-controls");
  const infoEl = document.getElementById("info-content");
  const crumbEl = document.getElementById("breadcrumb");
  const chipEl = document.getElementById("chipbar");
  const bannerEl = document.getElementById("step-banner");
  const badgeEl = document.getElementById("step-badge");
  const textEl = document.getElementById("step-text");
  const refEl = document.getElementById("step-ref");
  const btnUp = document.getElementById("btn-up");
  const btnTheme = document.getElementById("btn-theme");
  const btnLang = document.getElementById("btn-lang");
  const btnOv = document.getElementById("btn-overview");
  const ovDlg = document.getElementById("overview-dialog");
  const ovClose = document.getElementById("ov-close");
  const ovSearch = document.getElementById("ov-search");
  const ovTree = document.getElementById("ov-tree");

  const params = new URLSearchParams(location.search);
  let lang = params.get("lang") === "en" ? "en" : (localStorage.getItem("ca-explore-lang") === "en" ? "en" : "vi");
  let currentId = "computer";
  let cleanup = function () {};

  const UI_TXT = {
    vi: {
      home: "← Trang chủ", brand: "Khám phá phần cứng", ovBtn: "☰ Bản đồ tổng quan", upBtn: "↑ Lên một cấp",
      dark: "☾ Tối", light: "☀ Sáng",
      ovTitle: "Bản đồ tổng quan 5 cấp",
      ovSub: "Bấm vào bất kỳ linh kiện, thiết bị ngoại vi, mạch số, bộ giả lập 8086 hoặc chip vật lý nào để mở trực tiếp.",
      ovPh: "Tìm nhanh (CPU, 8086, NAND, GPU, DRAM, 74LS08, bàn phím...)",
      zoomIn: "Phóng to bên trong:", sameLvl: "Cùng cấp:", zoomBox: "Bấm để phóng to sâu hơn",
      what: "Nó là gì?", how: "Hoạt động ra sao?", why: "Tại sao quan trọng?",
      examples: "Ví dụ thực tế", specs: "Thông số thực tế", rel: "Kết nối liên quan",
      fact: "Góc thú vị", lessons: "Liên kết bài học", realChips: "Chip vật lý thật (Cấp 5)",
      thKey: "Hạng mục", thVal: "Giá trị điển hình",
      credit: 'Bố cục khám phá hai khung lấy cảm hứng từ <a href="https://ayan-1829.github.io/inside-the-computer/" target="_blank" rel="noopener">Inside the Computer</a>; toàn bộ mã nguồn, sơ đồ SVG và nội dung được xây dựng riêng cho khóa học.'
    },
    en: {
      home: "← Course Home", brand: "Hardware Explorer", ovBtn: "☰ Overview Map", upBtn: "↑ Level Up",
      dark: "☾ Dark", light: "☀ Light",
      ovTitle: "5-Level Overview Map",
      ovSub: "Jump directly to any hardware component, I/O device, live logic circuit, Intel 8086 emulator or physical IC.",
      ovPh: "Quick filter (CPU, 8086, NAND, GPU, DRAM, 74LS08, keyboard...)",
      zoomIn: "Inside this view:", sameLvl: "Same level:", zoomBox: "Go deeper",
      what: "What is it?", how: "How does it work?", why: "Why it matters",
      examples: "Real-life examples", specs: "Key specifications", rel: "How it connects",
      fact: "Fun fact", lessons: "Related course chapters", realChips: "Real Physical Chips (Level 5)",
      thKey: "Specification", thVal: "Typical value",
      credit: 'Two-pane explorer layout inspired by <a href="https://ayan-1829.github.io/inside-the-computer/" target="_blank" rel="noopener">Inside the Computer</a>; all code, SVG diagrams and bilingual text are written originally for this course.'
    }
  };

  function getTitle(id) {
    if (NODES[id]) return NODES[id].title[lang];
    if (CHIPS[id]) return CHIPS[id].name;
    return id;
  }

  function getParent(id) {
    if (NODES[id]) return NODES[id].parent;
    if (CHIPS[id]) return CHIPS[id].parent;
    return null;
  }

  function syncChrome() {
    const T = UI_TXT[lang];
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    btnTheme.textContent = dark ? T.light : T.dark;
    if (btnLang) btnLang.textContent = lang === "vi" ? "EN" : "VI";
    const map = { "ui-home": T.home, "ui-brand": T.brand, "ui-ov-btn": T.ovBtn, "ui-up-btn": T.upBtn, "ov-title": T.ovTitle };
    Object.keys(map).forEach(function (k) { const el = document.getElementById(k); if (el) el.textContent = map[k]; });
    const sub = document.querySelector(".ov-sub");
    if (sub) sub.textContent = T.ovSub;
    if (ovSearch) ovSearch.placeholder = T.ovPh;
  }

  if (localStorage.getItem("ca-explore-theme") === "dark") document.documentElement.setAttribute("data-theme", "dark");
  btnTheme.onclick = function () {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    if (dark) { document.documentElement.removeAttribute("data-theme"); localStorage.setItem("ca-explore-theme", "light"); }
    else { document.documentElement.setAttribute("data-theme", "dark"); localStorage.setItem("ca-explore-theme", "dark"); }
    syncChrome();
  };
  if (btnLang) {
    btnLang.onclick = function () {
      lang = lang === "vi" ? "en" : "vi";
      localStorage.setItem("ca-explore-lang", lang);
      syncChrome();
      go(currentId, false);
    };
  }

  function renderOverview(filter) {
    const q = (filter || "").trim().toLowerCase();
    const groups = [
      { title: lang === "en" ? "Level 1 & 2 · System & Tower Hardware" : "Cấp 1 & 2 · Toàn hệ thống & Linh kiện thùng máy",
        ids: ["computer","motherboard","cpu","ram","gpu","storage","ssd","hdd","psu","cooling","io"] },
      { title: lang === "en" ? "Level 2 · 10 Connected I/O Devices" : "Cấp 2 · 10 Thiết bị vào/ra (I/O)",
        ids: ["monitor","speakers","printer","keyboard","mouse","webcam","mic","gamepad","joystick","power-button"] },
      { title: lang === "en" ? "Level 3 · CPU, Intel 8086, Memory & GPU Internals" : "Cấp 3 · Bên trong CPU, Intel 8086, RAM & GPU",
        ids: ["control-unit","decoder","alu","registers","cache","clock","bus-interface","i8086","dram","memory-cells","sram","spd","cache-l1","cache-l2","cache-l3","cache-tags","compute-units","fma","tensor-cores","vram","memory-controller","display-outputs"] },
      { title: lang === "en" ? "Level 4 · Live Digital Logic & Arithmetic Circuits" : "Cấp 4 · Mạch số & Số học tương tác",
        ids: ["arithmetic-unit","adder","subtractor","carry-lookahead","multiplier","logic-unit","and-gate","or-gate","not-gate","nand-gate","nor-gate","xor-gate","xnor-gate","shifter","comparator","multiplexer","d-flip-flop"] },
      { title: lang === "en" ? "Level 3 · Motherboard, Storage, PSU & Cooling Parts" : "Cấp 3 · Linh kiện trên Bo mạch chủ, SSD, HDD, PSU & Tản nhiệt",
        ids: ["cpu-socket","ram-slots","pcie","chipset","vrm","bios","cmos","atx-power","sata-ports","rear-io","fan-header","m2-connector","ssd-controller","dram-cache","nand-flash","hdd-platter","hdd-head","hdd-arm","hdd-spindle","hdd-controller","rectifier","filter-caps","transformer","voltage-reg","thermal-paste","heat-pipes","heatsink","fan","usb","video-out","ethernet","audio"] },
      { title: lang === "en" ? "Level 5 · 23 Real Physical Chips (Pinouts)" : "Cấp 5 · 23 Chip vật lý thật (Sơ đồ chân)",
        ids: Object.keys(CHIPS) }
    ];

    ovTree.innerHTML = "";
    groups.forEach(function (g) {
      const matched = g.ids.filter(function (id) {
        if (!q) return true;
        const label = getTitle(id).toLowerCase();
        return id.toLowerCase().indexOf(q) >= 0 || label.indexOf(q) >= 0;
      });
      if (!matched.length) return;
      const sec = document.createElement("div"); sec.className = "ov-group";
      sec.innerHTML = '<div class="ov-group-title">' + g.title + '</div><div class="ov-grid"></div>';
      const grid = sec.querySelector(".ov-grid");
      matched.forEach(function (id) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chip" + (id === currentId ? " active" : "");
        b.textContent = getTitle(id).split(" — ")[0];
        b.onclick = function () { ovDlg.close(); go(id); };
        grid.appendChild(b);
      });
      ovTree.appendChild(sec);
    });
  }

  btnOv.onclick = function () { renderOverview(""); ovSearch.value = ""; ovDlg.showModal(); ovSearch.focus(); };
  ovClose.onclick = function () { ovDlg.close(); };
  ovSearch.oninput = function () { renderOverview(this.value); };

  function renderBreadcrumb(id) {
    const trail = [];
    let cur = id;
    let guard = 0;
    while (cur && guard++ < 10) {
      trail.unshift(cur);
      cur = getParent(cur);
    }
    crumbEl.innerHTML = "";
    trail.forEach(function (tid, i) {
      if (i > 0) { const s = document.createElement("span"); s.textContent = "›"; crumbEl.appendChild(s); }
      const shortName = getTitle(tid).split(" — ")[0];
      if (i === trail.length - 1) {
        const sp = document.createElement("span"); sp.className = "crumb-current"; sp.textContent = shortName; crumbEl.appendChild(sp);
      } else {
        const b = document.createElement("button"); b.type = "button"; b.textContent = shortName; b.onclick = function () { go(tid); }; crumbEl.appendChild(b);
      }
    });
  }

  function renderChipbar(id) {
    const T = UI_TXT[lang];
    chipEl.innerHTML = "";
    const lbl = document.createElement("span"); lbl.className = "chip-label";
    let list = [];
    const node = NODES[id];
    if (node && node.children && node.children.length > 0) {
      lbl.textContent = T.zoomIn; list = node.children;
    } else {
      const p = getParent(id);
      if (p && NODES[p]) { lbl.textContent = T.sameLvl; list = NODES[p].children || []; }
    }
    chipEl.appendChild(lbl);
    list.forEach(function (cid) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip" + (cid === id ? " active" : "");
      const dev = NODES[cid] && NODES[cid].device;
      const dotCls = dev === "output" ? "io-out" : (dev === "input" ? "io-in" : "");
      btn.innerHTML = '<span class="chip-dot ' + dotCls + '"></span><span>' + getTitle(cid).split(" — ")[0] + '</span>';
      btn.onclick = function () { go(cid); };
      chipEl.appendChild(btn);
    });
  }

  function renderInfoNode(node) {
    const T = UI_TXT[lang];
    const hasLive = ["gate", "adder", "alu", "registers", "shifter", "i8086"].indexOf(node.scene) >= 0;
    const lvlLabel = (lang === "en" ? "Level " : "Cấp ") + node.level;
    let html = '<span class="level-tag">' + lvlLabel + '</span>' +
      '<h1 class="info-title">' + node.title[lang] + '</h1>' +
      '<p class="info-lead">' + node.lead[lang] + '</p>';

    if (node.children && node.children.length > 0) {
      html += '<div class="zoom-box"><div class="zoom-box-label">' + T.zoomBox + '</div><div class="zoom-pills">';
      node.children.slice(0, 12).forEach(function (cid) {
        html += '<button type="button" class="btn" data-zoom="' + cid + '">' + getTitle(cid).split(" — ")[0] + ' →</button>';
      });
      html += '</div></div>';
    }
    if (hasLive) html += '<div id="live-panel" class="live-box"></div>';

    html += '<section class="info-sec"><h2>' + T.what + '</h2><p>' + node.what[lang] + '</p></section>' +
      '<section class="info-sec"><h2>' + T.how + '</h2><p>' + node.how[lang] + '</p></section>' +
      '<section class="info-sec"><h2>' + T.why + '</h2><p>' + node.why[lang] + '</p></section>';

    if (node.chips && node.chips.length > 0) {
      html += '<section class="info-sec"><h2>' + T.realChips + '</h2>';
      node.chips.forEach(function (cid) {
        const c = CHIPS[cid];
        if (c) html += '<div class="chip-card" data-zoom="' + cid + '"><div><div class="chip-card-title">' + c.name + ' · ' + c.pkg + '</div><div class="chip-card-sub">' + c.lead + '</div></div><span>→</span></div>';
      });
      html += '</section>';
    }

    if (node.examples && node.examples.length > 0) {
      html += '<section class="info-sec"><h2>' + T.examples + '</h2><ul class="ex-list">' +
        node.examples.map(function (e) { return '<li>' + e[lang] + '</li>'; }).join("") + '</ul></section>';
    }

    if (node.specs && node.specs.length > 0) {
      html += '<section class="info-sec"><h2>' + T.specs + '</h2><table class="spec-table"><thead><tr><th>' + T.thKey + '</th><th>' + T.thVal + '</th></tr></thead><tbody>' +
        node.specs.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join("") + '</tbody></table></section>';
    }

    if (node.rel && node.rel.length > 0) {
      html += '<section class="info-sec"><h2>' + T.rel + '</h2><div class="rel-list">' +
        node.rel.map(function (rid) { return '<button type="button" class="chip" data-zoom="' + rid + '">' + getTitle(rid).split(" — ")[0] + '</button>'; }).join("") +
        '</div></section>';
    }

    if (node.fact) {
      html += '<section class="info-sec"><h2>' + T.fact + '</h2><div class="fact-box">' + node.fact[lang] + '</div></section>';
    }

    if (node.chapters && node.chapters.length > 0) {
      html += '<section class="info-sec"><h2>' + T.lessons + '</h2><ul class="lesson-links">' +
        node.chapters.map(function (ch) {
          const info = CHAPTERS[ch] || CHAPTERS["00"];
          return '<li><a href="../contents/' + lang + '/chapter' + ch + '/">→ ' + info[lang] + '</a></li>';
        }).join("") + '</ul></section>';
    }

    html += '<p class="credit-note">' + T.credit + '</p>';
    infoEl.innerHTML = html;
    infoEl.querySelectorAll("[data-zoom]").forEach(function (el) {
      el.onclick = function () { go(el.getAttribute("data-zoom")); };
    });
  }

  function renderInfoChip(chip) {
    const T = UI_TXT[lang];
    let html = '<span class="level-tag">' + (lang === "en" ? "Level 5 · Real Physical Chip" : "Cấp 5 · Chip vật lý thật") + '</span>' +
      '<h1 class="info-title">' + chip.name + ' (' + chip.pkg + ')</h1>' +
      '<p class="info-lead">' + chip.lead + '</p>' +
      '<section class="info-sec"><h2>' + T.what + '</h2><p>' + chip.what + '</p></section>' +
      '<section class="info-sec"><h2>' + T.how + '</h2><p>' + chip.how + '</p></section>' +
      '<section class="info-sec"><h2>' + T.why + '</h2><p>' + chip.why + '</p></section>' +
      '<section class="info-sec"><h2>' + T.rel + '</h2><div class="rel-list"><button type="button" class="chip" data-zoom="' + chip.parent + '">↑ ' + getTitle(chip.parent) + '</button></div></section>' +
      '<p class="credit-note">' + T.credit + '</p>';
    infoEl.innerHTML = html;
    infoEl.querySelectorAll("[data-zoom]").forEach(function (el) {
      el.onclick = function () { go(el.getAttribute("data-zoom")); };
    });
  }

  function go(id, pushHash) {
    if (!NODES[id] && !CHIPS[id]) id = "computer";
    cleanup(); cleanup = function () {};
    currentId = id;
    if (pushHash !== false && location.hash !== "#" + id) history.replaceState(null, "", "#" + id);

    const parentId = getParent(id);
    btnUp.hidden = !parentId;
    btnUp.onclick = function () { if (parentId) go(parentId); };

    bannerEl.hidden = true;
    if (refEl) refEl.hidden = true;
    controlsEl.innerHTML = "";
    renderBreadcrumb(id);
    renderChipbar(id);

    if (CHIPS[id]) {
      renderInfoChip(CHIPS[id]);
      cleanup = SCENES.ic({ svg: svgEl, controls: controlsEl, banner: bannerEl, badge: badgeEl, stepText: textEl, stepRef: refEl, chip: CHIPS[id], lang: lang }) || function () {};
      return;
    }

    const node = NODES[id];
    renderInfoNode(node);
    const liveBox = document.getElementById("live-panel");
    const sceneFn = SCENES[node.scene] || SCENES.detail;
    cleanup = sceneFn({
      svg: svgEl, controls: controlsEl, banner: bannerEl, badge: badgeEl, stepText: textEl, stepRef: refEl,
      liveBox: liveBox, node: node, lang: lang, go: go,
      bindZoom: function () {
        svgEl.querySelectorAll("[data-go]").forEach(function (el) {
          el.onclick = function () { go(el.getAttribute("data-go")); };
        });
      }
    }) || function () {};
  }

  window.addEventListener("hashchange", function () {
    const h = location.hash.replace(/^#/, "");
    if (h && (NODES[h] || CHIPS[h]) && h !== currentId) go(h, false);
  });

  syncChrome();
  const initial = location.hash.replace(/^#/, "");
  go((NODES[initial] || CHIPS[initial]) ? initial : "computer", false);
})();
