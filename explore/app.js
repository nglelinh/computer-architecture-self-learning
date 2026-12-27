/* Điều phối điều hướng, breadcrumb, chipbar và khung giải thích cho /explore/ */
(function () {
  const NODES = window.EXPLORE_NODES;
  const SCENES = window.EXPLORE_SCENES;

  const svgEl = document.getElementById("stage-svg");
  const controlsEl = document.getElementById("stage-controls");
  const infoEl = document.getElementById("info-content");
  const crumbEl = document.getElementById("breadcrumb");
  const chipEl = document.getElementById("chipbar");
  const bannerEl = document.getElementById("step-banner");
  const badgeEl = document.getElementById("step-badge");
  const textEl = document.getElementById("step-text");
  const btnUp = document.getElementById("btn-up");
  const btnTheme = document.getElementById("btn-theme");

  let currentId = "computer";
  let cleanup = function () {};

  // Theme init
  const savedTheme = localStorage.getItem("ca-explore-theme");
  if (savedTheme === "dark") document.documentElement.setAttribute("data-theme", "dark");
  function syncThemeBtn() {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    btnTheme.textContent = dark ? "☀ Sáng" : "☾ Tối";
  }
  syncThemeBtn();
  btnTheme.onclick = function () {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    if (dark) {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("ca-explore-theme", "light");
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("ca-explore-theme", "dark");
    }
    syncThemeBtn();
  };

  function getTrail(id) {
    const trail = [];
    let cur = NODES[id];
    while (cur) {
      trail.unshift(cur);
      cur = cur.parent ? NODES[cur.parent] : null;
    }
    return trail;
  }

  function renderBreadcrumb(id) {
    const trail = getTrail(id);
    crumbEl.innerHTML = "";
    trail.forEach(function (node, i) {
      if (i > 0) {
        const sep = document.createElement("span");
        sep.textContent = "›";
        crumbEl.appendChild(sep);
      }
      if (i === trail.length - 1) {
        const cur = document.createElement("span");
        cur.className = "crumb-current";
        cur.textContent = node.title.split(" — ")[0];
        crumbEl.appendChild(cur);
      } else {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = node.title.split(" — ")[0];
        b.onclick = function () { go(node.id); };
        crumbEl.appendChild(b);
      }
    });
  }

  function renderChipbar(node) {
    chipEl.innerHTML = "";
    const lbl = document.createElement("span");
    lbl.className = "chip-label";

    let list = [];
    if (node.children && node.children.length > 0) {
      lbl.textContent = "Phóng to bên trong:";
      list = node.children;
    } else if (node.parent && NODES[node.parent]) {
      lbl.textContent = "Cùng cấp (" + NODES[node.parent].title.split(" — ")[0] + "):";
      list = NODES[node.parent].children || [];
    }
    chipEl.appendChild(lbl);

    list.forEach(function (cid) {
      const target = NODES[cid];
      if (!target) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip" + (cid === node.id ? " active" : "");
      btn.innerHTML = '<span class="chip-dot"></span><span>' + target.title.split(" — ")[0] + "</span>";
      btn.onclick = function () { go(cid); };
      chipEl.appendChild(btn);
    });
  }

  function renderInfo(node) {
    const hasLive = ["logic", "adder", "alu", "register"].indexOf(node.id) >= 0;
    let html = '<span class="level-tag">' + node.level + "</span>" +
      '<h1 class="info-title">' + node.title + "</h1>" +
      '<p class="info-lead">' + node.lead + "</p>";

    if (node.children && node.children.length > 0) {
      html += '<div class="zoom-box"><div class="zoom-box-label">Bấm để phóng to sâu hơn</div><div class="zoom-pills">';
      node.children.forEach(function (cid) {
        const c = NODES[cid];
        if (c) html += '<button type="button" class="btn" data-zoom="' + cid + '">' + c.title.split(" — ")[0] + " →</button>";
      });
      html += "</div></div>";
    }

    if (hasLive) {
      html += '<div id="live-panel" class="live-box"></div>';
    }

    html +=
      '<section class="info-sec"><h2>Nó là gì?</h2><p>' + node.what + "</p></section>" +
      '<section class="info-sec"><h2>Hoạt động ra sao?</h2><p>' + node.how + "</p></section>" +
      '<section class="info-sec"><h2>Tại sao quan trọng?</h2><p>' + node.why + "</p></section>";

    if (node.specs && node.specs.length > 0) {
      html += '<section class="info-sec"><h2>Thông số thực tế</h2><table class="spec-table"><thead><tr><th>Hạng mục</th><th>Giá trị điển hình</th></tr></thead><tbody>';
      node.specs.forEach(function (row) {
        html += "<tr><td>" + row[0] + "</td><td>" + row[1] + "</td></tr>";
      });
      html += "</tbody></table></section>";
    }

    if (node.lessons && node.lessons.length > 0) {
      html += '<section class="info-sec"><h2>Liên kết bài học</h2><ul class="lesson-links">';
      node.lessons.forEach(function (item) {
        html += '<li><a href="' + item.href + '">→ ' + item.label + "</a></li>";
      });
      html += "</ul></section>";
    }

    html += '<p class="credit-note">Bố cục khám phá hai khung lấy cảm hứng từ <a href="https://ayan-1829.github.io/inside-the-computer/" target="_blank" rel="noopener">Inside the Computer</a>; toàn bộ mã nguồn, sơ đồ SVG và nội dung tiếng Việt được xây dựng riêng cho khóa học.</p>';

    infoEl.innerHTML = html;
    infoEl.querySelectorAll("[data-zoom]").forEach(function (btn) {
      btn.onclick = function () { go(btn.getAttribute("data-zoom")); };
    });
  }

  function go(id, pushHash) {
    if (!NODES[id]) id = "computer";
    cleanup();
    cleanup = function () {};
    currentId = id;
    const node = NODES[id];

    if (pushHash !== false && location.hash !== "#" + id) {
      history.replaceState(null, "", "#" + id);
    }

    btnUp.hidden = !node.parent;
    btnUp.onclick = function () { if (node.parent) go(node.parent); };

    bannerEl.hidden = true;
    controlsEl.innerHTML = "";
    renderBreadcrumb(id);
    renderChipbar(node);
    renderInfo(node);

    const liveBox = document.getElementById("live-panel");
    const sceneFn = SCENES[id];
    if (sceneFn) {
      cleanup = sceneFn({
        svg: svgEl,
        controls: controlsEl,
        banner: bannerEl,
        badge: badgeEl,
        stepText: textEl,
        liveBox: liveBox,
        go: go,
        bindZoom: function () {
          svgEl.querySelectorAll("[data-go]").forEach(function (el) {
            el.onclick = function () { go(el.getAttribute("data-go")); };
          });
        }
      }) || function () {};
    }
  }

  window.addEventListener("hashchange", function () {
    const h = location.hash.replace(/^#/, "");
    if (h && NODES[h] && h !== currentId) go(h, false);
  });

  const initial = location.hash.replace(/^#/, "");
  go(NODES[initial] ? initial : "computer", false);
})();
