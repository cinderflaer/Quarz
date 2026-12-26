(function () {
  "use strict";

  var MIN_SCALE = 0.025;
  var MAX_SCALE = 1;
  var COPY_RESET_MS = 1800;

  var INSTALL_DATA = {
    agent: {
      plain: "Set up Quarz from https://github.com/cinderflaer/Quarz and read skills/quarz/SKILL.md.",
      tokens: [
        ["", "Set up Quarz from "],
        ["hl", "https://github.com/cinderflaer/Quarz"],
        ["", " and read skills/quarz/SKILL.md."]
      ]
    },
    nix: {
      plain: "git clone https://github.com/cinderflaer/Quarz && cd Quarz && nix develop -c build-quarz-blood \"$HOME/.local/bin/quarz\" ./blood",
      tokens: [
        ["", "git clone "],
        ["hl", "https://github.com/cinderflaer/Quarz"],
        ["", " && cd Quarz && nix develop -c build-quarz-blood \"$HOME/.local/bin/quarz\" ./blood"]
      ]
    },
    source: {
      plain: "git clone https://github.com/cinderflaer/Quarz && cd Quarz/blood && blood --db /tmp/quarz-blood-db build quarz_blood_driver.main --release --opt 3 -o \"$HOME/.local/bin/quarz\"",
      tokens: [
        ["", "git clone "],
        ["hl", "https://github.com/cinderflaer/Quarz"],
        ["", " && cd Quarz/blood && blood --db /tmp/quarz-blood-db build quarz_blood_driver.main --release --opt 3 -o \"$HOME/.local/bin/quarz\""]
      ]
    }
  };

  var BENCH_DATA = {
    build: {
      summary: "unmodified crates.io build time vs rustc 1.95.0: canonical 6/12 green (15.45x mean, 106 vs 1,414 ms), extended 7/18 green (14.09x mean, 126 vs 1,306 ms), plus Wave 49 LLVM -O3 scoreboard (parse/typeck/mir 18/18, 18/18 clean lld link, O0 15/18, O3 15/18, oracle 18/18, parity 13/18 at 72.2%; ryu 1.0.20 passes both O0 and O3).",
      rows: [
        { name: "cfg-if 1.0.0", sub: "native | RUN_PARITY PASS", gain: "21.6x faster", q: "7 ms", ref: "151 ms", ratio: 7 / 151 },
        { name: "fnv 1.0.7", sub: "native | RUN_PARITY PASS", gain: "18.8x faster", q: "9 ms", ref: "169 ms", ratio: 9 / 169 },
        { name: "bitflags 2.9.0", sub: "native | RUN_PARITY PASS", gain: "17.2x faster", q: "21 ms", ref: "361 ms", ratio: 21 / 361 },
        { name: "once_cell 1.21.3", sub: "native | RUN_PARITY PASS", gain: "16.6x faster", q: "21 ms", ref: "348 ms", ratio: 21 / 348 },
        { name: "adler2 2.0.0", sub: "native | RUN_PARITY PASS", gain: "13.1x faster", q: "16 ms", ref: "210 ms", ratio: 16 / 210 },
        { name: "unicode-ident 1.0.18", sub: "native | RUN_PARITY PASS", gain: "5.5x faster", q: "32 ms", ref: "175 ms", ratio: 32 / 175 },
        { name: "byteorder 1.5.0", sub: "native | RUN_PARITY PASS", gain: "4.6x faster", q: "48 ms", ref: "221 ms", ratio: 48 / 221 },
        { name: "cfg-if LLVM -O3", sub: "W49 LLVM | 6,376 B | parity", gain: "2.6x faster", q: "59 ms", ref: "151 ms", ratio: 59 / 151 },
        { name: "fnv LLVM -O3", sub: "W49 LLVM | 6,768 B | parity", gain: "2.7x faster", q: "62 ms", ref: "169 ms", ratio: 62 / 169 },
        { name: "bitflags LLVM -O3", sub: "W49 LLVM | 6,552 B | parity", gain: "4.9x faster", q: "74 ms", ref: "361 ms", ratio: 74 / 361 },
        { name: "once_cell -O3", sub: "W49 LLVM | 8,240 B | parity", gain: "3.2x faster", q: "76 ms", ref: "243 ms", ratio: 76 / 243 },
        { name: "unicode-ident -O3", sub: "W49 LLVM | 17,112 B | parity", gain: "2.3x faster", q: "77 ms", ref: "175 ms", ratio: 77 / 175 },
        { name: "adler2 -O3", sub: "W49 LLVM | 8,336 B | parity", gain: "2.5x faster", q: "80 ms", ref: "201 ms", ratio: 80 / 201 },
        { name: "byteorder LLVM -O3", sub: "W49 LLVM | 6,816 B | parity", gain: "2.7x faster", q: "83 ms", ref: "221 ms", ratio: 83 / 221 },
        { name: "itoa 1.0.15 -O3", sub: "W49 LLVM | 9,080 B | parity", gain: "1.9x faster", q: "99 ms", ref: "191 ms", ratio: 99 / 191 },
        { name: "hex 0.4.3 LLVM -O3", sub: "W49 LLVM | 43,400 B | parity", gain: "3.4x faster", q: "108 ms", ref: "365 ms", ratio: 108 / 365 },
        { name: "serde 1.0.219 -O3", sub: "W49 LLVM | 6,712 B | parity", gain: "4.9x faster", q: "381 ms", ref: "1,882 ms", ratio: 381 / 1882 }
      ]
    },
    format: {
      summary: "quarz fmt --check vs rustfmt 1.9.0 across read-only corpora: 0/488 diffs on ripgrep, serde, and Alagaesia, 369.2 MB/s quiet-host peak (331.8 MB/s sustained bench 1024).",
      rows: [
        { name: "fmt Alagaesia", sub: "175 files, 2.21 MB | 0 diffs", gain: "96.8x faster", q: "12.19 ms", ref: "1,180 ms", ratio: 12.19 / 1180.39 },
        { name: "fmt serde", sub: "208 files, 1.24 MB | 0 diffs", gain: "77.4x faster", q: "5.71 ms", ref: "441.75 ms", ratio: 5.71 / 441.75 },
        { name: "fmt ripgrep", sub: "105 files, 1.99 MB | 0 diffs", gain: "67.2x faster", q: "7.15 ms", ref: "480.09 ms", ratio: 7.15 / 480.09 },
        { name: "fmt peak (1024)", sub: "0/488 RO corpus diffs", gain: "~90x faster", q: "369.2 MB/s", ref: "~4.1 MB/s", ratio: 4.1 / 369.2 }
      ]
    },
    lint: {
      summary: "quarz lint runs 301 built-in AST and token rules including Rust 1.101.0 let_underscore_drop_guard with autofix. 0 workspace findings on Quarz itself.",
      rows: [
        { name: "lint standalone", sub: "301 rules vs clippy cold", gain: "257x faster", q: "1.05 ms", ref: "269.86 ms", ratio: 1.05 / 269.86 },
        { name: "lint throughput", sub: "118.1 to 129.0 MB/s peak", gain: "129.0 MB/s", q: "129 MB/s", ref: "clippy cold", ratio: 0.08 },
        { name: "audit (RustSec)", sub: "576 packages | 6.47 MB RSS", gain: "sub-5 ms", q: "4.35 ms", ref: "cold audit", ratio: 0.04 }
      ]
    },
    lsp: {
      summary: "quarz lsp serve routes 62 LSP 3.17 methods plus rust-analyzer/ssr in ~10 MB RSS. resident daemon RPC (QRZD v1 pipe) runs at 1.6 us p50 / 1.9 us p99.",
      rows: [
        { name: "LSP RAM (ripgrep)", sub: "105 files, 5,201 symbols", gain: "~119x less", q: "10.09 MB", ref: "~1,200 MB", ratio: 10.09 / 1200 },
        { name: "LSP RAM (Alagaesia)", sub: "175 files, 4,335 symbols", gain: "~111x less", q: "10.80 MB", ref: "~1,200 MB", ratio: 10.80 / 1200 },
        { name: "cold index (12T)", sub: "comp 21.18 us | def 820 ns", gain: "~110x faster", q: "13.6 ms", ref: "~1,500 ms", ratio: 13.6 / 1500 },
        { name: "daemon RPC p50", sub: "QRZD v1 pipe | p99 1.9 us", gain: "sub-2 us", q: "1.6 us", ref: "1.9 us p99", ratio: 1.6 / 1.9 }
      ]
    },
    bevy: {
      summary: "Wave 49 RO Bevy 0.19 Wave 0-9 + Alagaesia: World Wave 10 LLVM -O3 probe (quarz_bevy_llvm): 29/29 non-zero real-body .rlibs = 16,010 real compiled fns (464,871 B .text, 16,039 global syms, 796 in Alagaesia: World). quarz_workspace_builder links real-body quarz_bevy_llvm 7-crate Wave 29->30->31 .rlibs via lld-strict with live game-fn exec (796 real-body fns, 462,296 B .rlib, 164,296 B ELF64, exit 0) and separately runs the 572/572 32-wave DAG .rlib+.qmeta probe (pm_extract_and_emit_crate_rlib_ir, 458,791 fns, 130.88 MB .rlibs, 5.15 MB .qmeta, 0 err); 818-crate / 20,226-file corpus (99.97% parse with 6 errs, 99.76% typeck with 59 errs, -49.6%, and 99.96% borrowck with 16 diags, -72.4%, 0 DanglingRef) and 1,289/1,289 (100.00%, 0 diags) NLL borrowck across 52 real crates (46,164 fns).",
      rows: [
        { name: "Bevy 0.19 W0-W9", sub: "22 crates | real-body LLVM -O3 .rlibs", gain: "15,214 fns", q: "15,214 fns", ref: "16,010 tot", ratio: 15214 / 16010 },
        { name: "Alagaesia W10", sub: "7/7 crates | real-body LLVM -O3 .rlibs", gain: "796 fns", q: "796 fns", ref: "16,010 tot", ratio: 796 / 16010 },
        { name: "LLVM -O3 total", sub: "464,871 B .text | 16,039 global syms", gain: "16,010 fns", q: "16,010 fns", ref: "29/29 .rlibs", ratio: 1 },
        { name: "Alagaesia DAG", sub: "32 waves | pm_extract .rlib+.qmeta", gain: "458,791 fns", q: "572/572", ref: "0 err", ratio: 1 },
        { name: "7-crate lld-strict", sub: "real-body W29->30->31 | 462,296 B .rlib", gain: "796 fns", q: "164,296 B", ref: "exit 0", ratio: 1 },
        { name: "NLL borrowck", sub: "52 crates | 46,164 fns | 0 diags", gain: "100.00% clean", q: "1,289/1,289", ref: "1,289 files", ratio: 1 },
        { name: "crates.io LLVM", sub: "18/18 lld link | O0 15/18 | O3 15/18 | parity 13/18 (72.2%)", gain: "18/18 MIR", q: "18/18", ref: "18 crates", ratio: 1 },
        { name: "proc-macro host", sub: "1,065/1,065 derives | all-3-kind .so E2E | 3,855/3,887 .rlib", gain: "100% derives", q: "1,065/1,065", ref: "1,065 derives", ratio: 1 }
      ]
    },
    binary: {
      summary: "single 19 MB Pure Blood v0.0.23 executable (155 packages, 897 .blood files, 0 non-Blood sources) vs >800 MB rustup toolchain. standalone ELF64 outputs stay 11.6x to 118.1x smaller.",
      rows: [
        { name: "cfg-if ELF64", sub: "4,616 B vs 545,200 B", gain: "118.1x smaller", q: "4.6 KB", ref: "545 KB", ratio: 4616 / 545200 },
        { name: "fnv ELF64", sub: "5,160 B vs 545,880 B", gain: "105.8x smaller", q: "5.2 KB", ref: "546 KB", ratio: 5160 / 545880 },
        { name: "once_cell ELF64", sub: "5,600 B vs 552,336 B", gain: "98.6x smaller", q: "5.6 KB", ref: "552 KB", ratio: 5600 / 552336 },
        { name: "bitflags ELF64", sub: "7,200 B vs 546,264 B", gain: "75.9x smaller", q: "7.2 KB", ref: "546 KB", ratio: 7200 / 546264 },
        { name: "adler2 ELF64", sub: "9,152 B vs 557,008 B", gain: "60.9x smaller", q: "9.2 KB", ref: "557 KB", ratio: 9152 / 557008 },
        { name: "quarz driver", sub: "155 pkgs, 897 .blood files", gain: ">42x smaller", q: "19 MB", ref: ">800 MB", ratio: 19 / 800 }
      ]
    }
  };

  var PIPELINE_STAGES = {
    parse: "parse: Rust 1.101.0 lexer and parser in Pure Blood. 18/18 unmodified crates.io crates, 99.97% across 818 crates / 20,226 files (6 errs), and 312/312 expanded Alagaesia: World derives parse OK.",
    typeck: "typeck: quarz_rust_typeck hits 18/18 (100%) crates.io, 818-crate / 20,226-file corpus (99.97% parse with 6 errs, 99.76% typeck with 59 errs, -49.6%, and 99.96% borrowck with 16 diags, -72.4%, 0 DanglingRef), and 1,289/1,289 (100.00%, 0 diags) clean NLL borrowck across 52 real crates (46,164 fns).",
    mir: "mir: quarz_hir_mir performs generic monomorphization, native LLVM i128/u128, dyn Trait vtables, Cargo.lock v4 DAG (576 pkgs, 32 acyclic waves, max width 154), --workspace --plan-dag --backend llvm, and automatic .qmeta emit/import (18/18 crates, 100%).",
    llvm: "llvm: lowers typed MIR into LLVM 21 IR (-O0/-O3/-flto=thin, --trim-paths, -Cembed-metadata). 12/12 harness parity, 18/18 (100%) clean lld link, O0 15/18, O3 15/18, oracle 18/18, parity 13/18 (72.2%, ryu 1.0.20 passes both O0 and O3 at 105 ms / 150 ms / 24,408 B), 16,010 Bevy+Alagaesia -O3 fns (29/29 non-zero .rlibs, 796 in Alagaesia: World), real-body 7-crate lld-strict link and live game-fn exec (796 real-body fns, 462,296 B .rlib, 164,296 B ELF64, exit 0), separate 572/572 DAG .rlib+.qmeta probe (pm_extract_and_emit_crate_rlib_ir, 458,791 fns, 130.88 MB .rlibs), and 3,855/3,887 (99.18%) proc-macro fns.",
    lld: "lld: links object files with SHA-256 cached libquarz_core_src.a (100 real Rust core/alloc modules, 668 fns), libquarz_std.a (216 syms), and libquarz_game_rt.a (21 syms) via lld."
  };

  var LLVM_DATA = {
    rust101: {
      note: "Real Rust 1.101.0 frontend lowering to LLVM 21 IR. All 12/12 canonical harness crates pass byte-for-byte stdout parity against rustc 1.95.0 -O.",
      tokens: [
        ["c", "// rust-1.101-showcase: PASS at LLVM -O0 and -O3\n"],
        ["m", "#[optimize(speed)]"], ["\n", ""],
        ["k", "pub fn "], ["f", "scale_fast"], ["p", "("], ["", "x"], ["p", ": "], ["t", "f32"], ["p", ", "], ["", "k"], ["p", ": "], ["t", "f32"], ["p", ") -> "], ["t", "f32"], ["p", " {\n"],
        ["", "    x."], ["m", "algebraic_mul"], ["p", "(k)  "], ["c", "// emits LLVM fmul fast\n"],
        ["p", "}\n\n"],
        ["k", "pub extern "], ["s", "\"C\""], ["k", " fn "], ["f", "log_err"], ["p", "("], ["", "code"], ["p", ": "], ["t", "i32"], ["p", ", "], ["m", "..."], ["p", ") -> "], ["m", "!"], ["p", " {\n"],
        ["", "    std::mem::"], ["t", "DropGuard"], ["p", "::new(code, |c| abort_with(c));\n"],
        ["", "    "], ["m", "assert_matches!"], ["p", "(code, "], ["n", "1"], ["p", "..="], ["n", "255"], ["p", ");\n"],
        ["", "    unreachable_abort()\n"],
        ["p", "}"],
        ["c", "\n// Flags: -O0 / -O3 / -flto=thin  --trim-paths  -Cembed-metadata\n"]
      ]
    },
    runtime: {
      note: "quarz build --backend llvm links SHA-256 cached LLVM -O3 static archives via lld: libquarz_core_src.a (100 real compiled Rust core/alloc modules, 668 fns), libquarz_std.a (216 syms), and libquarz_game_rt.a (21 syms).",
      tokens: [
        ["c", "// libquarz_core_src.a (100 Rust core/alloc modules, 668 fns, -O3)\n"],
        ["c", "// libquarz_std.a (216 symbols, LLVM 21 -O3, SHA-256 cached)\n"],
        ["f", "std_rt_lower"], ["p", ": "], ["n", "216"], ["", " cached C-ABI symbols\n"],
        ["", "  i128/u128, dyn Trait vtables, Cow, weak Arc, UTF-8/FNV/SipHash\n\n"],
        ["c", "// libquarz_game_rt.a (21 symbols, LLVM -O3, SHA-256 cached)\n"],
        ["k", "pub fn "], ["f", "runtime_primitives"], ["p", "() {\n"],
        ["", "    async_pool::"], ["m", "pthread_4thread"], ["p", "();     "], ["c", "// 4-thread async pool\n"],
        ["", "    simd::"], ["m", "<4 x float>"], ["p", " vec4_mat4();   "], ["c", "// Vec4 / Mat4 SIMD\n"],
        ["", "    simd::"], ["m", "<16 x i8>"], ["p", " pcmpeqb_memchr();  "], ["c", "// SSE2 memchr\n"],
        ["", "    gfx::"], ["m", "dlopen"], ["p", "("], ["s", "\"libvulkan.so.1\""], ["p", ");   "], ["c", "// live Vulkan/Wayland\n"],
        ["p", "}\n"]
      ]
    },
    procmacro: {
      note: "Proc-macro crates compile to cached LLVM -shared -fPIC .so artifacts via quarz_pm_ts_* and .rlib archives (1,613,540 B across 5/5 crates) with all-3-kind (derive + attr + fn-like) live .so E2E. Wave 49 expands 1,065/1,065 (100.00%, 0 unsupported, 0 parse errs) derives across 175 Alagaesia: World files (312/312 parse OK) plus 3,855/3,887 (99.18%) real compiled LLVM -O3 .rlib fns: proc-macro2 439/445, quote 96/104, syn 3,000/3,018, serde_derive 286/286, bevy_ecs_macros 34/34.",
      tokens: [
        ["c", "// Proc-macro compilation & execution (93/93 tests passing)\n"],
        ["c", "// Wave 49: 1,065/1,065 derives (all-3-kind .so E2E), 3,855/3,887 (99.18%) -O3 fns\n"],
        ["k", "quarz build"], ["", " --backend llvm "], ["m", "-shared -fPIC"], ["", " my_macros.rs -o target/libmy_macros.so\n\n"],
        ["c", "// Cached .so quarz_pm_ts_* compiler via live dlopen / dlsym\n"],
        ["k", "let "], ["", "handle = "], ["f", "dlopen"], ["p", "("], ["s", "\"target/libmy_macros.so\""], ["p", ", "], ["t", "RTLD_NOW"], ["p", ");\n"],
        ["k", "let "], ["", "expand = "], ["f", "dlsym"], ["p", "(handle, "], ["s", "\"__quarz_pm_derive_debug\""], ["p", ");\n"],
        ["k", "let "], ["", "tokens = "], ["m", "expand"], ["p", "(input_stream);\n\n"],
        ["c", "// proc-macro2 439/445, quote 96/104, syn 3,000/3,018, serde_derive 286/286, bevy_ecs_macros 34/34."]
      ]
    },
    bevy: {
      note: "Wave 49 RO Wave 0-9 Bevy 0.19 + Wave 10 Alagaesia LLVM -O3 probe (quarz_bevy_llvm) produces 29/29 non-zero real-body .rlibs totaling 16,010 real compiled fns (464,871 B .text, 16,039 global syms, 796 in Alagaesia: World). quarz_workspace_builder (29/29) links real-body quarz_bevy_llvm 7-crate Wave 29->30->31 .rlibs via lld-strict with live game-fn exec (796 real-body fns, 462,296 B .rlib, 164,296 B ELF64, exit 0) and separately runs the 572/572 32-wave DAG .rlib+.qmeta probe (pm_extract_and_emit_crate_rlib_ir, 458,791 fns, 130.88 MB .rlibs, 5.15 MB .qmeta, 0 err). quarz_rust_typeck scans 818 crates / 20,226 files (99.97% parse with 6 errs, 99.76% typeck with 59 errs, -49.6%, and 99.96% borrowck with 16 diags, -72.4%, 0 DanglingRef) plus 1,289/1,289 (100.00%, 0 diags) 52-crate NLL borrowck.",
      tokens: [
        ["c", "// quarz_bevy_llvm (22/22 tests) - Wave 0-9 Bevy + Wave 10 Alagaesia\n"],
        ["t", "Bevy 0.19 W0-W9"], ["", "          "], ["m", "15,214"], ["", " fns  "], ["c", "// 22 crates, real-body LLVM -O3 .rlibs\n"],
        ["t", "Alagaesia W10"], ["", "               "], ["m", "796"], ["", " fns  "], ["c", "// 7/7 crates, real-body LLVM -O3 .rlibs\n"],
        ["t", "Alagaesia DAG"], ["", "           "], ["m", "572/572"], ["", "        "], ["c", "// pm_extract: 458,791 fns, 130.88 MB .rlibs\n"],
        ["t", "7-crate lld-strict"], ["", "        "], ["m", "796"], ["", " fns  "], ["c", "// real-body W29->30->31, 164,296 B ELF64\n"],
        ["t", "NLL borrowck"], ["", "          "], ["m", "1,289/1,289"], ["", "  "], ["c", "// 52 crates, 46,164 fns (100.00%, 0 diags)\n"],
        ["p", "-----------------------------------------------------------------------\n"],
        ["k", "total"], ["", "    "], ["n", "16,010"], ["", " fns   "], ["n", "464,871"], ["", " B .text  "], ["n", "16,039"], ["", " global syms\n"],
        ["k", "harness"], ["", "   "], ["n", "12/12"], ["", " canonical LLVM -O0/-O3 == rustc -O"]
      ]
    }
  };

  var QRS_DATA = {
    defer: {
      note: ".rs files compile as strict Rust 1.101.0. quarz emit-rust <file.qrs> desugars defer into a standard RAII Drop guard.",
      left: [
        ["k", "fn "], ["f", "load_config"], ["p", "("], ["", "path"], ["p", ": &"], ["t", "str"], ["p", ") {\n"],
        ["", "    "], ["k", "let "], ["", "fd = "], ["f", "open_file"], ["p", "(path);\n"],
        ["", "    "], ["m", "defer"], ["", " "], ["f", "close_file"], ["p", "(fd);\n"],
        ["", "    "], ["f", "parse_bytes"], ["p", "(fd);\n"],
        ["p", "}"]
      ],
      right: [
        ["k", "fn "], ["f", "load_config"], ["p", "("], ["", "path"], ["p", ": &"], ["t", "str"], ["p", ") {\n"],
        ["", "    "], ["k", "let "], ["", "fd = "], ["f", "open_file"], ["p", "(path);\n"],
        ["", "    "], ["k", "struct "], ["t", "__Defer0"], ["p", "<"], ["t", "F"], ["p", ": "], ["t", "FnOnce"], ["p", "()>("], ["t", "Option"], ["p", "<"], ["t", "F"], ["p", ">);\n"],
        ["", "    "], ["k", "impl"], ["p", "<"], ["t", "F"], ["p", ": "], ["t", "FnOnce"], ["p", "()> "], ["t", "Drop"], ["k", " for "], ["t", "__Defer0"], ["p", "<"], ["t", "F"], ["p", "> {\n"],
        ["", "        "], ["k", "fn "], ["f", "drop"], ["p", "(&"], ["k", "mut self"], ["p", ") {\n"],
        ["", "            "], ["k", "if let "], ["t", "Some"], ["p", "(f) = "], ["k", "self"], ["p", ".0.take() { f(); }\n"],
        ["", "        }\n    }\n"],
        ["", "    "], ["k", "let "], ["", "_defer_0 = "], ["t", "__Defer0"], ["p", "("], ["t", "Some"], ["p", "(|| "], ["f", "close_file"], ["p", "(fd)));\n"],
        ["", "    "], ["f", "parse_bytes"], ["p", "(fd);\n"],
        ["p", "}"]
      ]
    },
    fstrings: {
      note: "f\"...\" interpolation exists only in .qrs files and lowers to standard Rust format!() calls with identical borrow rules.",
      left: [
        ["k", "fn "], ["f", "report"], ["p", "("], ["", "crate_name"], ["p", ": &"], ["t", "str"], ["p", ", "], ["", "ms"], ["p", ": "], ["t", "u32"], ["p", ") -> "], ["t", "String"], ["p", " {\n"],
        ["", "    "], ["m", "f\"{crate_name}: {ms} ms\""], ["\n", ""],
        ["p", "}"]
      ],
      right: [
        ["k", "fn "], ["f", "report"], ["p", "("], ["", "crate_name"], ["p", ": &"], ["t", "str"], ["p", ", "], ["", "ms"], ["p", ": "], ["t", "u32"], ["p", ") -> "], ["t", "String"], ["p", " {\n"],
        ["", "    "], ["f", "format!"], ["p", "("], ["s", "\"{}: {} ms\""], ["p", ", crate_name, ms)\n"],
        ["p", "}"]
      ]
    },
    defaults: {
      note: "Default parameter values in .qrs desugar to explicit arguments at every call site while keeping generated .rs signatures standard.",
      left: [
        ["k", "fn "], ["f", "build_crate"], ["p", "("], ["", "name"], ["p", ": &"], ["t", "str"], ["p", ", "], ["m", "opt: u8 = 3"], ["p", ") {\n"],
        ["", "    "], ["f", "compile"], ["p", "(name, opt);\n"],
        ["p", "}\n\n"],
        ["k", "fn "], ["f", "main"], ["p", "() {\n"],
        ["", "    "], ["f", "build_crate"], ["p", "("], ["s", "\"cfg-if\""], ["p", ");\n"],
        ["p", "}"]
      ],
      right: [
        ["k", "fn "], ["f", "build_crate"], ["p", "("], ["", "name"], ["p", ": &"], ["t", "str"], ["p", ", "], ["", "opt"], ["p", ": "], ["t", "u8"], ["p", ") {\n"],
        ["", "    "], ["f", "compile"], ["p", "(name, opt);\n"],
        ["p", "}\n\n"],
        ["k", "fn "], ["f", "main"], ["p", "() {\n"],
        ["", "    "], ["f", "build_crate"], ["p", "("], ["s", "\"cfg-if\""], ["p", ", "], ["n", "3"], ["p", ");\n"],
        ["p", "}"]
      ]
    },
    hotreload: {
      note: "quarz emit-rust emits clean standard Rust 1.101.0 for every .qrs module, keeping cargo and rustc compatibility intact.",
      left: [
        ["c", "// module.qrs\n"],
        ["m", "#[hot_reload]"], ["\n", ""],
        ["k", "pub fn "], ["f", "tick"], ["p", "("], ["", "dt"], ["p", ": "], ["t", "f32"], ["p", ") {\n"],
        ["", "    "], ["f", "step_physics"], ["p", "(dt);\n"],
        ["p", "}"]
      ],
      right: [
        ["c", "// emitted standard Rust 1.101.0 (quarz emit-rust)\n"],
        ["k", "#[no_mangle]"], ["\n", ""],
        ["k", "pub extern "], ["s", "\"C\""], ["k", " fn "], ["f", "tick"], ["p", "("], ["", "dt"], ["p", ": "], ["t", "f32"], ["p", ") {\n"],
        ["", "    "], ["f", "step_physics"], ["p", "(dt);\n"],
        ["p", "}"]
      ]
    }
  };

  var TOOL_DATA = {
    fmt: {
      note: "Respects rustfmt.toml and reorder_imports. Verified read-only against rustfmt 1.9.0 across ripgrep, serde, and Alagaesia.",
      tokens: [
        ["k", "$ "], ["f", "quarz fmt --check"], ["", " path/to/crate\n"],
        ["c", "# ripgrep (105 files, 1.99 MB):    7.15 ms   0/105 diffs\n"],
        ["c", "# serde   (208 files, 1.24 MB):    5.71 ms   0/208 diffs\n"],
        ["c", "# Alagaesia (175 files, 2.21 MB): 12.19 ms   0/175 diffs\n"],
        ["c", "# bench 1024 throughput:         331.8 MB/s  (369.2 MB/s peak)\n"],
        ["n", "0/488"], ["", " false diffs vs rustfmt 1.9.0"]
      ]
    },
    lint: {
      note: "301 built-in AST and token rules with clippy.toml support and --fix / --dry-run autofix. Runs in 1.05 ms standalone.",
      tokens: [
        ["k", "$ "], ["f", "quarz lint --json"], ["", " path/to/crate\n"],
        ["c", "# 301 rules incl. correctness::let_underscore_drop_guard (Rust 1.101.0)\n"],
        ["c", "# standalone cold latency: 1.05 ms vs cargo clippy 269.86 ms (257x)\n"],
        ["c", "# peak throughput: 129.0 MB/s\n"],
        ["n", "0"], ["", " findings across the Quarz workspace"]
      ]
    },
    lsp: {
      note: "62 routed LSP 3.17 methods plus rust-analyzer/ssr. Daemon RPC (QRZD v1 pipe) answers in 1.6 us p50 / 1.9 us p99.",
      tokens: [
        ["k", "$ "], ["f", "quarz lsp serve"], ["\n", ""],
        ["c", "# ripgrep   (105 files, 5,201 sym): 10.09 MB RSS   13.6 ms cold index\n"],
        ["c", "# Alagaesia (175 files, 4,335 sym): 10.80 MB RSS\n"],
        ["c", "# hover / completion: 21.18 us    go-to-definition: 820 ns\n"],
        ["c", "# resident daemon RPC (QRZD v1):  1.6 us p50 / 1.9 us p99"]
      ]
    },
    cargo: {
      note: "Unified driver covers dependency, audit, docs, benchmarking, expansion, and sparse crates.io registry operations.",
      tokens: [
        ["k", "$ "], ["f", "quarz add"], ["", " serde@1.0.219\n"],
        ["k", "$ "], ["f", "quarz tree"], ["", " --depth 2\n"],
        ["k", "$ "], ["f", "quarz audit"], ["", "       "], ["c", "# 576 pkgs RustSec in 4.35 ms (6.47 MB RSS)\n"],
        ["k", "$ "], ["f", "quarz doc"], ["", "         "], ["c", "# static HTML docs\n"],
        ["k", "$ "], ["f", "quarz bench"], ["", "       "], ["c", "# comparative microbenchmarks\n"],
        ["k", "$ "], ["f", "quarz miri"], ["", "        "], ["c", "# interpreter (UB/SB in progress)\n"],
        ["k", "$ "], ["f", "quarz expand"], ["", "      "], ["c", "# macro expansion preview\n"],
        ["k", "$ "], ["f", "quarz emit-rust"], ["", " module.qrs -o module.rs"]
      ]
    },
    verify: {
      note: "Exact Wave 49 test totals recorded on commit 1db3c4239c (Pure Blood v0.0.23, 19 MB, 155 packages, 897 .blood files). 918/918 live E2E pass on standard and rustc-free PATH.",
      tokens: [
        ["k", "$ "], ["f", "blood test --all-reaching"], ["\n", ""],
        ["n", "2,801/2,801"], ["", " native tests passing\n"],
        ["n", "918/918"], ["", "     live E2E (standard & rustc-free PATH)\n"],
        ["n", "1,289/1,289"], ["", " NLL borrowck (52 crates, 46,164 fns, 0 diags)\n"],
        ["n", "27/27"], ["", "       quarz_real_crates_llvm (18/18 link, O0/O3 15/18, parity 13/18)\n"],
        ["n", "22/22"], ["", "       quarz_bevy_llvm (16,010 -O3 fns, 464,871 B .text)\n"],
        ["n", "29/29"], ["", "       quarz_workspace_builder (real-body 7-crate lld-strict + 572/572 DAG)\n"],
        ["n", "93/93"], ["", "       proc-macro host (1,065/1,065 derives, 3,855/3,887 .rlib)\n"],
        ["n", "0"], ["", "           lint findings (301 rules), 0/488 fmt diffs"]
      ]
    }
  };

  var reducedMotionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function clampScale(rawRatio) {
    if (!isFinite(rawRatio) || rawRatio <= 0) {
      return MIN_SCALE;
    }
    var clamped = Math.max(MIN_SCALE, Math.min(MAX_SCALE, rawRatio));
    return Number(clamped.toFixed(4));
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

  function appendTokens(container, tokens) {
    var frag = document.createDocumentFragment();
    tokens.forEach(function (pair) {
      var kind = pair[0];
      var text = pair[1];
      if (!kind || kind === "\n") {
        frag.appendChild(document.createTextNode(text === "" ? "\n" : text));
      } else if (kind === "m") {
        var mark = document.createElement("mark");
        mark.className = "bs-mark";
        mark.textContent = text;
        frag.appendChild(mark);
      } else {
        frag.appendChild(el("span", "tk-" + kind, text));
      }
    });
    container.replaceChildren(frag);
  }

  function fallbackCopy(text) {
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.transform = "translate(-9999px, -9999px)";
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

  function bindTablist(tablistId, selector, attrName, onSelect) {
    var tablist = document.getElementById(tablistId);
    if (!tablist) {
      return;
    }
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll(selector));
    if (tabs.length === 0) {
      return;
    }

    function activate(tab, moveFocus) {
      var key = tab.getAttribute(attrName);
      tabs.forEach(function (btn) {
        var selected = btn === tab;
        btn.setAttribute("aria-selected", selected ? "true" : "false");
        btn.setAttribute("tabindex", selected ? "0" : "-1");
      });
      if (moveFocus) {
        tab.focus();
      }
      if (key) {
        onSelect(key);
      }
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        activate(tab, false);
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
          activate(tabs[nextIndex], true);
        }
      });
    });

    var initial = tabs.find(function (btn) {
      return btn.getAttribute("aria-selected") === "true";
    }) || tabs[0];
    activate(initial, false);
  }

  function initToolsMenu() {
    var toggle = document.getElementById("tools-toggle");
    var panel = document.getElementById("tools-panel");
    if (!toggle || !panel) {
      return;
    }

    function setOpen(open) {
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    toggle.addEventListener("click", function (event) {
      event.stopPropagation();
      setOpen(panel.hidden);
    });

    panel.addEventListener("click", function (event) {
      var target = event.target;
      if (target && target.closest && target.closest(".bs-tool-tile")) {
        setOpen(false);
      }
    });

    document.addEventListener("click", function (event) {
      if (panel.hidden) {
        return;
      }
      var target = event.target;
      if (!panel.contains(target) && !toggle.contains(target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !panel.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  function initInstallSwitcher() {
    var codeEl = document.getElementById("install-cmd-code");
    var copyBtn = document.getElementById("install-cmd-btn");
    var statusEl = document.getElementById("install-copy-status");
    var activeKey = "agent";
    var resetTimer = null;

    function resetCopyLabel() {
      if (resetTimer !== null) {
        window.clearTimeout(resetTimer);
        resetTimer = null;
      }
      if (statusEl) {
        statusEl.textContent = "copy";
      }
      if (copyBtn) {
        copyBtn.classList.remove("is-copied");
      }
    }

    function renderInstall(key) {
      var entry = INSTALL_DATA[key];
      if (!entry) {
        return;
      }
      activeKey = key;
      if (codeEl) {
        appendTokens(codeEl, entry.tokens);
      }
      resetCopyLabel();
    }

    bindTablist("install-tablist", '.bs-tab[role="tab"]', "data-install", renderInstall);

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var entry = INSTALL_DATA[activeKey];
        if (!entry) {
          return;
        }
        copyText(entry.plain).then(function () {
          if (resetTimer !== null) {
            window.clearTimeout(resetTimer);
          }
          copyBtn.classList.add("is-copied");
          if (statusEl) {
            statusEl.textContent = "copied";
          }
          resetTimer = window.setTimeout(function () {
            copyBtn.classList.remove("is-copied");
            if (statusEl) {
              statusEl.textContent = "copy";
            }
            resetTimer = null;
          }, COPY_RESET_MS);
        }).catch(function () {
          // Leave status unchanged if clipboard access is denied.
        });
      });
    }
  }

  function renderBenchTab(key) {
    var data = BENCH_DATA[key];
    if (!data) {
      return;
    }

    var panel = document.getElementById("bench-panel");
    var summary = document.getElementById("bench-summary");
    var container = document.getElementById("bench-rows");

    if (panel) {
      panel.setAttribute("aria-labelledby", "bench-tab-" + key);
    }
    if (summary) {
      summary.textContent = data.summary;
    }
    if (!container) {
      return;
    }

    var immediate = prefersReducedMotion();
    var bars = [];
    var frag = document.createDocumentFragment();

    data.rows.forEach(function (row) {
      var scale = clampScale(row.ratio);
      var rowEl = el("div", "bs-bar-row");

      var nameEl = el("div", "bs-bar-name");
      nameEl.appendChild(document.createTextNode(row.name));
      nameEl.appendChild(el("span", "bs-bar-sub", row.sub));

      var trackEl = el("div", "bs-bar-track");
      var fillEl = el("div", "bs-bar-fill");
      fillEl.style.setProperty("--ratio", immediate ? String(scale) : "0");
      trackEl.appendChild(fillEl);

      rowEl.appendChild(nameEl);
      rowEl.appendChild(trackEl);
      rowEl.appendChild(el("div", "bs-bar-gain", row.gain));
      rowEl.appendChild(el("div", "bs-bar-q", row.q));
      rowEl.appendChild(el("div", "bs-bar-ref", row.ref));

      frag.appendChild(rowEl);
      bars.push({ node: fillEl, scale: scale });
    });

    container.replaceChildren(frag);

    if (!immediate) {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          bars.forEach(function (item) {
            item.node.style.setProperty("--ratio", String(item.scale));
          });
        });
      });
    }
  }

  function initBench() {
    bindTablist("bench-tablist", '.bs-tab[role="tab"]', "data-bench", renderBenchTab);
  }

  function initPipeline() {
    var group = document.getElementById("pipeline-steps");
    var detail = document.getElementById("pipeline-detail");
    if (!group || !detail) {
      return;
    }

    var nodes = Array.prototype.slice.call(group.querySelectorAll(".bs-pipe-node[data-stage]"));
    if (nodes.length === 0) {
      return;
    }

    function selectStage(node, moveFocus) {
      var stage = node.getAttribute("data-stage");
      nodes.forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn === node ? "true" : "false");
      });
      if (moveFocus) {
        node.focus();
      }
      if (stage && PIPELINE_STAGES[stage]) {
        detail.textContent = PIPELINE_STAGES[stage];
      }
    }

    nodes.forEach(function (node, index) {
      node.addEventListener("click", function () {
        selectStage(node, false);
      });

      node.addEventListener("keydown", function (event) {
        var nextIndex = -1;
        if (event.key === "ArrowRight") {
          nextIndex = (index + 1) % nodes.length;
        } else if (event.key === "ArrowLeft") {
          nextIndex = (index - 1 + nodes.length) % nodes.length;
        } else if (event.key === "Home") {
          nextIndex = 0;
        } else if (event.key === "End") {
          nextIndex = nodes.length - 1;
        }
        if (nextIndex !== -1) {
          event.preventDefault();
          selectStage(nodes[nextIndex], true);
        }
      });
    });

    var initial = nodes.find(function (btn) {
      return btn.getAttribute("aria-pressed") === "true";
    }) || nodes[0];
    selectStage(initial, false);
  }

  function renderLlvm(key) {
    var data = LLVM_DATA[key];
    if (!data) {
      return;
    }
    var panel = document.getElementById("llvm-panel");
    var codeEl = document.getElementById("llvm-code");
    var noteEl = document.getElementById("llvm-note");
    if (panel) {
      panel.setAttribute("aria-labelledby", "llvm-tab-" + key);
    }
    if (codeEl) {
      appendTokens(codeEl, data.tokens);
    }
    if (noteEl) {
      noteEl.textContent = data.note;
    }
  }

  function renderQrs(key) {
    var data = QRS_DATA[key];
    if (!data) {
      return;
    }
    var panel = document.getElementById("qrs-panel");
    var leftEl = document.getElementById("qrs-left-code");
    var rightEl = document.getElementById("qrs-right-code");
    var noteEl = document.getElementById("qrs-note");
    if (panel) {
      panel.setAttribute("aria-labelledby", "qrs-tab-" + key);
    }
    if (leftEl) {
      appendTokens(leftEl, data.left);
    }
    if (rightEl) {
      appendTokens(rightEl, data.right);
    }
    if (noteEl) {
      noteEl.textContent = data.note;
    }
  }

  function renderTool(key) {
    var data = TOOL_DATA[key];
    if (!data) {
      return;
    }
    var panel = document.getElementById("tool-panel");
    var codeEl = document.getElementById("tool-code");
    var noteEl = document.getElementById("tool-note");
    if (panel) {
      panel.setAttribute("aria-labelledby", "tool-tab-" + key);
    }
    if (codeEl) {
      appendTokens(codeEl, data.tokens);
    }
    if (noteEl) {
      noteEl.textContent = data.note;
    }
  }

  function init() {
    initToolsMenu();
    initInstallSwitcher();
    initBench();
    initPipeline();
    bindTablist("llvm-tablist", '.bs-tab[role="tab"]', "data-llvm", renderLlvm);
    bindTablist("qrs-tablist", '.bs-tab[role="tab"]', "data-qrs", renderQrs);
    bindTablist("tool-tablist", '.bs-tab[role="tab"]', "data-tool", renderTool);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
