(function () {
  "use strict";

  var MIN_BAR_PCT = 2;
  var MAX_BAR_PCT = 100;
  var COPY_RESET_MS = 1800;

  var BENCH_DATA = {
    crates: {
      summary: "Unmodified crates.io compilation time: Quarz vs rustc 1.95.0 (7 green builds, mean 16.98x faster, 443 vs 4,772 ms under concurrent load; canonical 12-crate 6 green, mean 16.15x faster, 237 vs 3,311 ms).",
      legend: "Crimson bar: Quarz build time (% of rustc). Striped track: rustc 1.95.0 baseline (100%). Visual floor: 2%.",
      rows: [
        {
          name: "once_cell 1.21.3",
          sub: "Tier 2 | RUN_PARITY: PASS",
          quarz: "31 ms",
          ref: "749 ms",
          gain: "24.2x faster",
          pct: (31 / 749) * 100
        },
        {
          name: "adler2 2.0.0",
          sub: "Tier 1 | RUN_PARITY: PASS",
          quarz: "33 ms",
          ref: "669 ms",
          gain: "20.3x faster",
          pct: (33 / 669) * 100
        },
        {
          name: "fnv 1.0.7",
          sub: "Tier 1 | RUN_PARITY: PASS",
          quarz: "8 ms",
          ref: "155 ms",
          gain: "19.4x faster",
          pct: (8 / 155) * 100
        },
        {
          name: "bitflags 2.9.0",
          sub: "Tier 2 | RUN_PARITY: PASS",
          quarz: "66 ms",
          ref: "971 ms",
          gain: "14.7x faster",
          pct: (66 / 971) * 100
        },
        {
          name: "cfg-if 1.0.0",
          sub: "Tier 1 | RUN_PARITY: PASS",
          quarz: "20 ms",
          ref: "232 ms",
          gain: "11.6x faster",
          pct: (20 / 232) * 100
        },
        {
          name: "unicode-ident 1.0.18",
          sub: "Tier 2 | RUN_PARITY: PASS",
          quarz: "79 ms",
          ref: "535 ms",
          gain: "6.8x faster",
          pct: (79 / 535) * 100
        },
        {
          name: "byteorder 1.5.0",
          sub: "Tier 4 | RUN_PARITY: PASS",
          quarz: "195 ms",
          ref: "795 ms",
          gain: "4.1x faster",
          pct: (195 / 795) * 100
        }
      ]
    },
    size: {
      summary: "Standalone ELF64 binary size: Quarz optional native dev backend (hybrid LLVM, lld, and native) vs rustc 1.95.0 (mean 70.22x smaller across 7 extended crates; 80.00x across canonical 6).",
      legend: "Crimson bar: Quarz ELF64 bytes (% of rustc). Striped track: rustc 1.95.0 baseline (100%). Visual floor: 2%.",
      rows: [
        {
          name: "cfg-if 1.0.0",
          sub: "4,616 B vs 545,200 B",
          quarz: "4.6 KB",
          ref: "545 KB",
          gain: "118.1x smaller",
          pct: (4616 / 545200) * 100
        },
        {
          name: "fnv 1.0.7",
          sub: "5,160 B vs 545,880 B",
          quarz: "5.2 KB",
          ref: "546 KB",
          gain: "105.8x smaller",
          pct: (5160 / 545880) * 100
        },
        {
          name: "once_cell 1.21.3",
          sub: "5,600 B vs 552,336 B",
          quarz: "5.6 KB",
          ref: "552 KB",
          gain: "98.6x smaller",
          pct: (5600 / 552336) * 100
        },
        {
          name: "bitflags 2.9.0",
          sub: "7,200 B vs 546,264 B",
          quarz: "7.2 KB",
          ref: "546 KB",
          gain: "75.9x smaller",
          pct: (7200 / 546264) * 100
        },
        {
          name: "dynamic libm.so.6",
          sub: "8,464 B vs 571,900 B (W24, 0 gcc/ld)",
          quarz: "8.3 KB",
          ref: "558.5 KB",
          gain: "67.6x smaller",
          pct: (8464 / 571900) * 100
        },
        {
          name: "adler2 2.0.0",
          sub: "9,152 B vs 557,008 B",
          quarz: "9.2 KB",
          ref: "557 KB",
          gain: "60.9x smaller",
          pct: (9152 / 557008) * 100
        },
        {
          name: "unicode-ident 1.0.18",
          sub: "26,960 B vs 559,080 B",
          quarz: "27.0 KB",
          ref: "559 KB",
          gain: "20.7x smaller",
          pct: (26960 / 559080) * 100
        },
        {
          name: "byteorder 1.5.0",
          sub: "47,688 B vs 551,904 B",
          quarz: "47.7 KB",
          ref: "552 KB",
          gain: "11.6x smaller",
          pct: (47688 / 551904) * 100
        }
      ]
    },
    runtime: {
      summary: "Native x86-64 execution speed: Quarz -O3 vs rustc -O on Linux 7.3.10 (AMD Ryzen 5 7600, 6-Core / 12 logical CPUs).",
      legend: "Crimson bar = Quarz -O3 runtime (% of rustc -O). Muted track = rustc -O baseline (100%).",
      rows: [
        {
          name: "3D physics (10k ticks)",
          sub: "Compute loop",
          quarz: "0.243 ms",
          ref: "0.598 ms",
          gain: "2.46x faster",
          pct: (0.243 / 0.598) * 100
        },
        {
          name: "INI 3-mod crate",
          sub: "Multi-module parsing",
          quarz: "0.360 ms",
          ref: "0.594 ms",
          gain: "1.65x faster",
          pct: (0.360 / 0.594) * 100
        },
        {
          name: "sieve(100k)",
          sub: "Prime sieve",
          quarz: "0.728 ms",
          ref: "1.192 ms",
          gain: "1.64x faster",
          pct: (0.728 / 1.192) * 100
        },
        {
          name: "vec_sum(1M)",
          sub: "AVX2 reduction",
          quarz: "4.048 ms",
          ref: "5.059 ms",
          gain: "1.25x faster",
          pct: (4.048 / 5.059) * 100
        },
        {
          name: "libm.so.6 (10k calls)",
          sub: "Dynamic libm dispatch",
          quarz: "0.836 ms",
          ref: "0.936 ms",
          gain: "1.12x faster",
          pct: (0.836 / 0.936) * 100
        },
        {
          name: "fib(35)",
          sub: "TCO/TRE recursion",
          quarz: "17.92 ms",
          ref: "18.89 ms",
          gain: "1.05x faster",
          pct: (17.92 / 18.89) * 100
        }
      ]
    },
    tools: {
      summary: "Daily toolchain latency vs rustfmt 1.9.0 and cargo clippy. Formatting hits 0/488 diffs across ripgrep, serde, and Alagaesia.",
      legend: "Crimson bar: Quarz time (% of baseline). Striped track: upstream tool baseline (100%). Visual floor: 2%.",
      rows: [
        {
          name: "fmt Alagaesia",
          sub: "175 files, 2.21 MB | 0/175 diffs",
          quarz: "12.19 ms",
          ref: "1,180.39 ms",
          gain: "96.8x faster",
          pct: (12.19 / 1180.39) * 100
        },
        {
          name: "fmt throughput (bench 1024)",
          sub: "quiet-host peak | 0/488 RO diffs",
          quarz: "369.2 MB/s",
          ref: "~4.1 MB/s",
          gain: "~90x faster",
          pct: (4.1 / 369.2) * 100
        },
        {
          name: "fmt serde",
          sub: "208 files, 1.24 MB | 0/208 diffs",
          quarz: "5.71 ms",
          ref: "441.75 ms",
          gain: "77.4x faster",
          pct: (5.71 / 441.75) * 100
        },
        {
          name: "fmt ripgrep",
          sub: "105 files, 1.99 MB | 0/105 diffs",
          quarz: "7.15 ms",
          ref: "480.09 ms",
          gain: "67.2x faster",
          pct: (7.15 / 480.09) * 100
        },
        {
          name: "lint (301 rules, standalone)",
          sub: "129.0 MB/s quiet-host peak vs cargo clippy cold",
          quarz: "1.05 ms",
          ref: "269.86 ms",
          gain: "257x faster",
          pct: (1.05 / 269.86) * 100
        },
        {
          name: "audit (576 pkgs RustSec)",
          sub: "6.47 MB RSS",
          quarz: "4.35 ms",
          ref: "cold audit",
          gain: "sub-5 ms",
          pct: MIN_BAR_PCT
        }
      ]
    },
    lsp: {
      summary: "LSP memory and cold indexing vs rust-analyzer. 62 routed LSP 3.17 methods + rust-analyzer/ssr; daemon RPC (QRZD v1 pipe) 1.6 us p50 / 1.9 us p99.",
      legend: "Crimson bar: Quarz RSS or latency (% of rust-analyzer). Striped track: rust-analyzer baseline (100%). Visual floor: 2%.",
      rows: [
        {
          name: "LSP RAM (ripgrep)",
          sub: "105 files, 5,201 symbols (RSS)",
          quarz: "10.09 MB",
          ref: "~1,200 MB",
          gain: "~119x less RAM",
          pct: (10.09 / 1200) * 100
        },
        {
          name: "LSP RAM (Alagaesia)",
          sub: "175 files, 4,335 symbols (RSS)",
          quarz: "10.80 MB",
          ref: "~1,200 MB",
          gain: "~111x less RAM",
          pct: (10.80 / 1200) * 100
        },
        {
          name: "LSP cold index (ripgrep, 12T)",
          sub: "completion 21.18 us | definition 820 ns",
          quarz: "13.6 ms",
          ref: "~1,500 ms",
          gain: "~110x faster",
          pct: (13.6 / 1500) * 100
        }
      ]
    }
  };

  var SCOREBOARD_ROWS = [
    { crate: "cfg-if", version: "1.0.0", tier: "Tier 1", tierKey: "tier1", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "PASS", native: "PASS", parity: "PASS", build: "20 / 232 ms (11.6x)", bin: "4.6 / 545 KB" },
    { crate: "fnv", version: "1.0.7", tier: "Tier 1", tierKey: "tier1", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "UPSTREAM_UNFMT", native: "PASS", parity: "PASS", build: "8 / 155 ms (19.4x)", bin: "5.2 / 546 KB" },
    { crate: "itoa", version: "1.0.15", tier: "Tier 1", tierKey: "tier1", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "PASS", native: "FAIL", parity: "SKIP", build: "- / 415 ms", bin: "- / 556 KB" },
    { crate: "fastrand", version: "2.3.0", tier: "Tier 1", tierKey: "tier1", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "PASS", native: "FAIL", parity: "SKIP", build: "- / 666 ms", bin: "- / 558 KB" },
    { crate: "adler2", version: "2.0.0", tier: "Tier 1", tierKey: "tier1", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "PASS", native: "PASS", parity: "PASS", build: "33 / 669 ms (20.3x)", bin: "9.2 / 557 KB" },
    { crate: "hex", version: "0.4.3", tier: "Tier 1", tierKey: "tier1", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "PASS", native: "FAIL", parity: "SKIP", build: "- / 884 ms", bin: "- / 580 KB" },
    { crate: "bitflags", version: "2.9.0", tier: "Tier 2", tierKey: "tier2", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "PASS", native: "PASS", parity: "PASS", build: "66 / 971 ms (14.7x)", bin: "7.2 / 546 KB" },
    { crate: "ryu", version: "1.0.20", tier: "Tier 2", tierKey: "tier2", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "PASS", native: "FAIL", parity: "SKIP", build: "- / 691 ms", bin: "- / 593 KB" },
    { crate: "unicode-ident", version: "1.0.18", tier: "Tier 2", tierKey: "tier2", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "UPSTREAM_UNFMT", native: "PASS", parity: "PASS", build: "79 / 535 ms (6.8x)", bin: "27.0 / 559 KB" },
    { crate: "once_cell", version: "1.21.3", tier: "Tier 2", tierKey: "tier2", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "PASS", native: "PASS", parity: "PASS", build: "31 / 749 ms (24.2x)", bin: "5.6 / 552 KB" },
    { crate: "memchr", version: "2.7.4", tier: "Tier 3", tierKey: "tier3", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "PASS", native: "FAIL", parity: "SKIP", build: "- / 1,539 ms", bin: "- / 650 KB" },
    { crate: "serde", version: "1.0.219", tier: "Tier 3", tierKey: "tier3", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "PASS", native: "FAIL", parity: "SKIP", build: "- / 5,553 ms", bin: "- / 561 KB" },
    { crate: "byteorder", version: "1.5.0", tier: "Tier 4", tierKey: "tier4", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "PASS", native: "PASS", parity: "PASS", build: "195 / 795 ms (4.1x)", bin: "47.7 / 552 KB" },
    { crate: "smallvec", version: "1.13.2", tier: "Tier 4", tierKey: "tier4", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "PASS", native: "FAIL", parity: "SKIP", build: "- / 937 ms", bin: "- / 572 KB" },
    { crate: "log", version: "0.4.22", tier: "Tier 4", tierKey: "tier4", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "PASS", native: "FAIL", parity: "SKIP", build: "- / 627 ms", bin: "- / 551 KB" },
    { crate: "semver", version: "1.0.23", tier: "Tier 4", tierKey: "tier4", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "PASS", native: "FAIL", parity: "SKIP", build: "- / 812 ms", bin: "- / 631 KB" },
    { crate: "base64", version: "0.22.1", tier: "Tier 4", tierKey: "tier4", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "PASS", native: "FAIL", parity: "SKIP", build: "- / 1,113 ms", bin: "- / 617 KB" },
    { crate: "subtle", version: "2.6.1", tier: "Tier 4", tierKey: "tier4", fetch: "PASS", check: "PASS", lint: "PASS", fmt: "PASS", native: "FAIL", parity: "SKIP", build: "- / 630 ms", bin: "- / 551 KB" }
  ];

  var reducedMotionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function clampPct(rawPct) {
    var clamped = Math.max(MIN_BAR_PCT, Math.min(MAX_BAR_PCT, rawPct));
    return Number(clamped.toFixed(2));
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }

  function renderBenchTab(tabKey) {
    var data = BENCH_DATA[tabKey];
    if (!data) {
      return;
    }

    var panel = document.getElementById("bench-panel");
    var summary = document.getElementById("bench-summary");
    var legend = document.getElementById("bench-legend");
    var container = document.getElementById("bench-rows");

    if (panel) {
      panel.setAttribute("aria-labelledby", "tab-" + tabKey);
    }
    if (summary) {
      summary.textContent = data.summary;
    }
    if (legend) {
      legend.textContent = data.legend;
    }
    if (!container) {
      return;
    }

    var immediate = prefersReducedMotion();
    var bars = [];
    var frag = document.createDocumentFragment();

    data.rows.forEach(function (row) {
      var pct = clampPct(row.pct);
      var rowEl = el("div", "bench-row");

      var labelEl = el("div", "bench-label");
      labelEl.appendChild(el("span", "bench-name", row.name));
      labelEl.appendChild(el("span", "bench-sub", row.sub));

      var trackEl = el("div", "bench-track");
      var baselineEl = el("div", "bench-baseline");
      var barEl = el("div", "bench-bar");
      var scale = Number((pct / 100).toFixed(4));
      barEl.setAttribute("data-width", String(pct));
      barEl.style.transform = immediate ? "scaleX(" + scale + ")" : "scaleX(0)";
      baselineEl.appendChild(barEl);
      trackEl.appendChild(baselineEl);

      rowEl.appendChild(labelEl);
      rowEl.appendChild(trackEl);
      rowEl.appendChild(el("div", "bench-gain", row.gain));
      rowEl.appendChild(el("div", "bench-quarz", row.quarz));
      rowEl.appendChild(el("div", "bench-ref", row.ref));

      frag.appendChild(rowEl);
      bars.push({ node: barEl, scale: scale });
    });

    container.replaceChildren(frag);

    if (!immediate) {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          bars.forEach(function (item) {
            item.node.style.transform = "scaleX(" + item.scale + ")";
          });
        });
      });
    }
  }

  function initBenchTabs() {
    var tablist = document.getElementById("bench-tablist");
    if (!tablist) {
      return;
    }

    var tabs = Array.prototype.slice.call(
      tablist.querySelectorAll('.bench-tab[role="tab"]')
    );
    if (tabs.length === 0) {
      return;
    }

    function activateTab(tab, moveFocus) {
      var key = tab.getAttribute("data-tab");
      tabs.forEach(function (btn) {
        var selected = btn === tab;
        btn.setAttribute("aria-selected", selected ? "true" : "false");
        btn.setAttribute("tabindex", selected ? "0" : "-1");
      });
      if (moveFocus) {
        tab.focus();
      }
      renderBenchTab(key);
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        activateTab(tab, false);
      });

      tab.addEventListener("keydown", function (event) {
        var nextIndex = -1;
        if (event.key === "ArrowRight") {
          nextIndex = (index + 1) % tabs.length;
        } else if (event.key === "ArrowLeft") {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === "Home") {
          nextIndex = 0;
        } else if (event.key === "End") {
          nextIndex = tabs.length - 1;
        }

        if (nextIndex !== -1) {
          event.preventDefault();
          activateTab(tabs[nextIndex], true);
        }
      });
    });

    var initial = tabs.find(function (btn) {
      return btn.getAttribute("aria-selected") === "true";
    }) || tabs[0];
    activateTab(initial, false);
  }

  function pillClass(status) {
    if (status === "PASS") {
      return "pill pill-pass";
    }
    if (status === "UPSTREAM_UNFMT" || status === "MISMATCH") {
      return "pill pill-warn";
    }
    if (status === "FAIL") {
      return "pill pill-fail";
    }
    return "pill pill-skip";
  }

  function statusCell(status) {
    var td = document.createElement("td");
    td.appendChild(el("span", pillClass(status), status));
    return td;
  }

  function renderScoreboard(filterKey) {
    var body = document.getElementById("scoreboard-body");
    var countEl = document.getElementById("scoreboard-count");
    if (!body) {
      return;
    }

    var filtered = SCOREBOARD_ROWS.filter(function (row) {
      if (filterKey === "all") {
        return true;
      }
      if (filterKey === "native") {
        return row.native === "PASS";
      }
      return row.tierKey === filterKey;
    });

    var frag = document.createDocumentFragment();
    filtered.forEach(function (row) {
      var tr = document.createElement("tr");

      var crateTd = document.createElement("td");
      crateTd.appendChild(el("code", "", row.crate));
      crateTd.appendChild(document.createTextNode(" " + row.version));
      tr.appendChild(crateTd);

      tr.appendChild(el("td", "", row.tier));
      tr.appendChild(statusCell(row.fetch));
      tr.appendChild(statusCell(row.check));
      tr.appendChild(statusCell(row.lint));
      tr.appendChild(statusCell(row.fmt));
      tr.appendChild(statusCell(row.native));
      tr.appendChild(statusCell(row.parity));
      tr.appendChild(el("td", "num", row.build));
      tr.appendChild(el("td", "num", row.bin));

      frag.appendChild(tr);
    });

    body.replaceChildren(frag);

    if (countEl) {
      countEl.textContent = filtered.length + " of " + SCOREBOARD_ROWS.length + " crates";
    }
  }

  function initScoreboard() {
    var filterBar = document.getElementById("scoreboard-filters");
    if (!filterBar) {
      return;
    }

    var buttons = Array.prototype.slice.call(
      filterBar.querySelectorAll(".filter-btn[data-filter]")
    );

    function applyFilter(activeBtn) {
      var filterKey = activeBtn.getAttribute("data-filter") || "all";
      buttons.forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn === activeBtn ? "true" : "false");
      });
      renderScoreboard(filterKey);
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyFilter(btn);
      });
    });

    var initial = buttons.find(function (btn) {
      return btn.getAttribute("aria-pressed") === "true";
    }) || buttons[0];

    if (initial) {
      applyFilter(initial);
    } else {
      renderScoreboard("all");
    }
  }

  function fallbackCopy(text) {
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-9999px";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      try {
        var ok = document.execCommand("copy");
        document.body.removeChild(area);
        if (ok) {
          resolve();
        } else {
          reject(new Error("Copy command rejected"));
        }
      } catch (err) {
        document.body.removeChild(area);
        reject(err);
      }
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopy(text);
      });
    }
    return fallbackCopy(text);
  }

  function initCopyButtons() {
    var buttons = Array.prototype.slice.call(
      document.querySelectorAll(".copy-btn[data-copy-target]")
    );

    buttons.forEach(function (btn) {
      var resetTimer = null;
      var defaultLabel = btn.textContent || "Copy";

      btn.addEventListener("click", function () {
        var targetId = btn.getAttribute("data-copy-target");
        var target = targetId ? document.getElementById(targetId) : null;
        if (!target) {
          return;
        }

        copyText(target.textContent || "").then(function () {
          if (resetTimer !== null) {
            window.clearTimeout(resetTimer);
          }
          btn.classList.add("is-copied");
          btn.textContent = "Copied";
          resetTimer = window.setTimeout(function () {
            btn.classList.remove("is-copied");
            btn.textContent = defaultLabel;
            resetTimer = null;
          }, COPY_RESET_MS);
        }).catch(function () {
          // Leave button state unchanged if clipboard access fails.
        });
      });
    });
  }

  function init() {
    initBenchTabs();
    initScoreboard();
    initCopyButtons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
