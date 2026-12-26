# Benchmarks

Interactive charts and scoreboard: **[quarz.xenoo.dev](https://quarz.xenoo.dev)**

Verified `--release --opt 3` measurements from `quarz 0.1.0 (pure blood v0.0.23)` (`18 MB` binary, Pure Blood Rust 1.101.0 frontend + LLVM IR / `lld` backend & optional fast native dev backend, **2,792/2,792** native tests, **918/918** live E2E scenarios including `rustc`-free `PATH`, **0** lint findings, **155** Pure Blood packages).

**Host:** Linux 7.3.10 x86-64, AMD Ryzen 5 7600 (6-Core / 12 logical CPUs). Baseline tools: `rustc 1.95.0`, `cargo 1.95.0`, `rustfmt 1.9.0`.
**Raw records:** [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md), [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md), [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md).

## At a Glance

| Task | Quarz | Upstream Tool | Result |
| :--- | :--- | :--- | :--- |
| **Build unmodified crates.io crate** (`cfg-if 1.0.0`) | **`7 ms`** | `rustc 1.95.0`: `151 ms` | **`21.6x faster`** |
| **Binary size** (`cfg-if 1.0.0` ELF64) | **`4.6 KB`** (`4,616 B`) | `rustc 1.95.0`: `545 KB` (`545,200 B`) | **`118.1x smaller`** |
| **Code formatting** (`ripgrep` / `serde` / `Alagaësia`) | **`5.71-12.19 ms`** (`0/488` diffs) | `rustfmt`: `441.75-1,180.39 ms` | **`67-97x faster`** |
| **Standalone linting** (`301` rules) | **`1.05 ms`** (`129.0 MB/s` peak) | `cargo clippy` cold: `269.86 ms` | **`257x faster`** |
| **LSP server memory** (`ripgrep` / `Alagaësia`, 62 methods) | **`10.09-10.80 MB` RSS** | `rust-analyzer`: `~1,200 MB` | **`~100x less RAM`** |
| **Native execution** (`3D physics 10k ticks`, `-O3`) | **`0.243 ms`** | `rustc -O`: `0.598 ms` | **`2.46x faster`** |

```text
Quarz vs Upstream Baseline  (█ = Quarz, ░ = baseline 100%, min 1 block)

crates.io build (cfg-if)     █░░░░░░░░░░░░░░░░░░░░░░░   21.6x faster   (7 ms vs 151 ms)
ELF64 binary size (cfg-if)   █░░░░░░░░░░░░░░░░░░░░░░░  118.1x smaller  (4.6 KB vs 545 KB)
fmt check (Alagaësia 175f)   █░░░░░░░░░░░░░░░░░░░░░░░   96.8x faster   (12.19 ms vs 1,180 ms)
lint cold (standalone)       █░░░░░░░░░░░░░░░░░░░░░░░  257.0x faster   (1.05 ms vs 269.86 ms)
LSP RAM (ripgrep 105f)       █░░░░░░░░░░░░░░░░░░░░░░░  ~119x less RAM  (10.09 MB vs ~1,200 MB)
runtime -O3 (3D physics)     ██████████░░░░░░░░░░░░░░    2.46x faster  (0.243 ms vs 0.598 ms)
```

---

## 1. Real Unmodified Crates.io Compilation (`Quarz` vs `rustc 1.95.0`)

Across the **canonical 12-crate suite** (unmodified crates.io tarballs): `FETCH 12/12`, `CHECK 12/12`, `LINT 12/12`, `FMT 10/12` (`0 FMT_MISMATCH`), **`NATIVE_BUILD 6/12`**, **`RUN_PARITY 6/12`**, `RUSTC_ORACLE 12/12`. Mean build speedup across the 6 full-green builds is **`15.45x`** (`106 ms` vs `1,414 ms`), and mean binary size ratio is **`80.00x`**.

Across the **extended 18-crate suite**: `FETCH 18/18`, `CHECK 18/18`, `LINT 18/18`, `FMT 16/18` (`0 FMT_MISMATCH`), **`NATIVE_BUILD 7/18`**, **`RUN_PARITY 7/18`**, `RUSTC_ORACLE 18/18`. Mean build speedup across the 7 full-green builds is **`14.09x`** (`126 ms` vs `1,306 ms`), and mean binary size ratio is **`70.22x`**.

Separately, the **`quarz_llvm_crates` LLVM harness suite** achieves **`12/12` (100%) exact byte-for-byte stdout `RUN_PARITY`** (`LLVM 21 -O0` == `LLVM 21 -O3` == `rustc 1.95.0 -O`, ~34x smaller binaries at `16.0-16.2 KB` vs `540-545 KB`) plus `rust-1.101-showcase` PASS at `-O0`/`-O3`. In Wave 48, **`quarz_real_crates_llvm`** (`27/27` tests) reaches **`parse 18/18`**, **`typeck 18/18`**, **`mir 18/18`**, **`O0 15/18`**, **`O3 15/18`**, **`oracle 18/18`**, and **`parity 13/18` (`72.2%`)** (`itoa 1.0.15` joined `cfg-if`, `fnv`, `adler2`, `bitflags`, `unicode-ident`, `once_cell`, `byteorder`, `subtle`, `fastrand`, `hex`, `log`, and `serde`; all `18/18` crates link cleanly with `lld`), **`quarz_bevy_llvm`** (`21/21` tests) lowers **`15,332` real-body compiled LLVM `-O3` functions** across `29/29` non-zero crates (`453,611 B` `.text`, `15,361` global symbols, **`704`** in `Alagaësia: World`), **`quarz_rust_typeck`** holds `1,289/1,289` (`100.00%`) 52-crate NLL borrowck and scans `818` crates / `20,226` `.rs` files (`99.97%` parse, `99.67%` typeck, `99.86%` borrowck, `0` `DanglingRef`), **`quarz_proc_macro_host`** (`92/92`) expands **`1,065/1,065` (`100.0%`)** derives across `175` `Alagaësia: World` files (`312/312` parse OK, `0` errors), and **`quarz_workspace_builder`** (`29/29`) links 7 `Alagaësia: World` member crates in its Wave 29->30->31 DAG `.rlib`+`.qmeta`+3-runtime `lld-strict` probe (`1,403` fns, `47,304 B` ELF64, exit `0`) and builds all `572/572` (`0` err) crates across all `32` waves (`458,791` fns, `130.88 MB` `.rlib`s, `5.15 MB` `.qmeta`).

### Build Time (`█` = Quarz, `░` = `rustc 1.95.0`, Wave 37 run)

```text
cfg-if 1.0.0                 █░░░░░░░░░░░░░░░░░░░░░░░   7 ms  vs  151 ms   (21.6x faster)
fnv 1.0.7                    █░░░░░░░░░░░░░░░░░░░░░░░   9 ms  vs  169 ms   (18.8x faster)
bitflags 2.9.0               █░░░░░░░░░░░░░░░░░░░░░░░  21 ms  vs  361 ms   (17.2x faster)
once_cell 1.21.3             █░░░░░░░░░░░░░░░░░░░░░░░  21 ms  vs  348 ms   (16.6x faster)
adler2 2.0.0                 ██░░░░░░░░░░░░░░░░░░░░░░  16 ms  vs  210 ms   (13.1x faster)
unicode-ident 1.0.18         ████░░░░░░░░░░░░░░░░░░░░  32 ms  vs  175 ms   ( 5.5x faster)
byteorder 1.5.0              █████░░░░░░░░░░░░░░░░░░░  48 ms  vs  221 ms   ( 4.6x faster)
```

### Binary Size (`█` = Quarz ELF64, `░` = `rustc 1.95.0`)

```text
cfg-if 1.0.0                 █░░░░░░░░░░░░░░░░░░░░░░░   4.6 KB vs 545 KB   (118.1x smaller)
fnv 1.0.7                    █░░░░░░░░░░░░░░░░░░░░░░░   5.2 KB vs 546 KB   (105.8x smaller)
once_cell 1.21.3             █░░░░░░░░░░░░░░░░░░░░░░░   5.6 KB vs 552 KB   ( 98.6x smaller)
bitflags 2.9.0               █░░░░░░░░░░░░░░░░░░░░░░░   7.2 KB vs 546 KB   ( 75.9x smaller)
dynamic libm.so.6 (W24)      █░░░░░░░░░░░░░░░░░░░░░░░   8.3 KB vs 558.5 KB ( 67.6x smaller)
adler2 2.0.0                 █░░░░░░░░░░░░░░░░░░░░░░░   9.2 KB vs 557 KB   ( 60.9x smaller)
unicode-ident 1.0.18         █░░░░░░░░░░░░░░░░░░░░░░░  27.0 KB vs 559 KB   ( 20.7x smaller)
byteorder 1.5.0              ██░░░░░░░░░░░░░░░░░░░░░░  47.7 KB vs 552 KB   ( 11.6x smaller)
```

### Detailed Table (7 Full-Green Native Builds + Runtime Parity)

| Crate | Version | Tier | Build (Quarz / `rustc`) | Speedup | Binary (Quarz / `rustc`) | Size Ratio | Parity |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `cfg-if` | `1.0.0` | 1 | `7 / 151 ms` | **`21.6x`** | `4,616 / 545,200 B` | **`118.1x`** | `PASS` |
| `fnv` | `1.0.7` | 1 | `9 / 169 ms` | **`18.8x`** | `5,160 / 545,880 B` | **`105.8x`** | `PASS` |
| `bitflags` | `2.9.0` | 2 | `21 / 361 ms` | **`17.2x`** | `7,200 / 546,264 B` | **`75.9x`** | `PASS` |
| `once_cell` | `1.21.3` | 2 | `21 / 348 ms` | **`16.6x`** | `5,600 / 552,336 B` | **`98.6x`** | `PASS` |
| `adler2` | `2.0.0` | 1 | `16 / 210 ms` | **`13.1x`** | `9,152 / 557,008 B` | **`60.9x`** | `PASS` |
| `unicode-ident` | `1.0.18` | 2 | `32 / 175 ms` | **`5.5x`** | `26,960 / 559,080 B` | **`20.7x`** | `PASS` |
| `byteorder` | `1.5.0` | 4 | `48 / 221 ms` | **`4.6x`** | `47,688 / 551,904 B` | **`11.6x`** | `PASS` |

See [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) for all 18 crates (including the 11 crates currently failing `NATIVE_BUILD`).

---

## 2. Native Execution Speed (`Quarz -O3` vs `rustc -O`)

All programs run with bit-exact stdout parity. Quarz emits standalone x86-64 ELF64 binaries from its native backend.

```text
Runtime comparison (█ = Quarz -O3, ░ = rustc -O 100%)

3D physics (10k ticks)       ██████████░░░░░░░░░░░░░░   0.243 ms vs  0.598 ms  (2.46x faster)
INI 3-mod crate              ███████████████░░░░░░░░░   0.360 ms vs  0.594 ms  (1.65x faster)
sieve(100k)                  ███████████████░░░░░░░░░   0.728 ms vs  1.192 ms  (1.64x faster)
vec_sum(1M) (AVX2)           ███████████████████░░░░░   4.048 ms vs  5.059 ms  (1.25x faster)
libm.so.6 (10k calls)        █████████████████████░░░   0.836 ms vs  0.936 ms  (1.12x faster)
fib(35) (TCO/TRE)            ███████████████████████░  17.92  ms vs 18.89  ms  (1.05x faster)
```

| Workload | Quarz (`-O3`) | `rustc -O` | Speedup | Notes |
| :--- | :---: | :---: | :---: | :--- |
| **3D physics (`10k` ticks)** | **`0.243 ms`** | `0.598 ms` | **`2.46x faster`** | SSE2 `f64` physics loop |
| **INI 3-mod crate** | **`0.360 ms`** | `0.594 ms` | **`1.65x faster`** | Multi-module parsing |
| **`sieve(100k)`** | **`0.728 ms`** | `1.192 ms` | **`1.64x faster`** | Tight integer loop |
| **`vec_sum(1M)`** | **`4.048 ms`** | `5.059 ms` | **`1.25x faster`** | AVX2 `vpaddq ymm` |
| **Dynamic `libm.so.6` (`10k` calls)** | **`0.836 ms`** | `0.936 ms` | **`1.12x faster`** | `8,464 B` vs `571,900 B` (`67.6x` smaller), 0 `gcc`/`ld` |
| **`fib(35)`** | **`17.92 ms`** | `18.89 ms` | **`1.05x faster`** | TCO/TRE recursive descent |

---

## 3. Daily Toolchain Speed (`fmt`, `lint`, `lsp`, `audit`, `daemon`)

Ready today on real-world read-only Rust corpora (`ripgrep`, `serde`, `Alagaësia: World`).

```text
Latency & memory vs upstream baseline (█ = Quarz, ░ = baseline 100%)

fmt ripgrep (105f, 1.99 MB)   █░░░░░░░░░░░░░░░░░░░░░░░   7.15 ms  vs   480.09 ms  (67.2x faster)
fmt serde (208f, 1.24 MB)     █░░░░░░░░░░░░░░░░░░░░░░░   5.71 ms  vs   441.75 ms  (77.4x faster)
fmt Alagaësia (175f, 2.21 MB) █░░░░░░░░░░░░░░░░░░░░░░░  12.19 ms  vs 1,180.39 ms  (96.8x faster)
lint standalone (300 rules)   █░░░░░░░░░░░░░░░░░░░░░░░   1.05 ms  vs   269.86 ms  (257x faster)
LSP RAM (ripgrep, 5,201 sym)  █░░░░░░░░░░░░░░░░░░░░░░░  10.09 MB  vs  ~1,200 MB   (~119x less RAM)
LSP RAM (Alagaësia, 4,335)    █░░░░░░░░░░░░░░░░░░░░░░░  10.80 MB  vs  ~1,200 MB   (~111x less RAM)
```

| Tool / Workload | Quarz Result | Baseline / Reference | Notes |
| :--- | :--- | :--- | :--- |
| **`quarz fmt` (`ripgrep`, 105f / 1.99 MB)** | **`7.15 ms`** (`0/105` diffs) | `rustfmt`: `480.09 ms` | **`67.2x faster`** |
| **`quarz fmt` (`serde`, 208f / 1.24 MB)** | **`5.71 ms`** (`0/208` diffs) | `rustfmt`: `441.75 ms` | **`77.4x faster`** |
| **`quarz fmt` (`Alagaësia`, 175f / 2.21 MB)** | **`12.19 ms`** (`0/175` diffs) | `rustfmt`: `1,180.39 ms` | **`96.8x faster`** |
| **`quarz fmt` throughput (`bench 1024`)** | **`331.8 MB/s`** (`369.2 MB/s` peak) | `rustfmt`: `~4.1 MB/s` | **`~81x faster`**, `0/488` false diffs |
| **`quarz lint` (`301` rules, standalone)** | **`1.05 ms`** (`118.1-129.0 MB/s`) | `cargo clippy` cold: `269.86 ms` | **`257x faster`**, `0` workspace findings |
| **`quarz audit` (`576` pkgs RustSec)** | **`4.35 ms`** (`6.47 MB` RSS) | typical cold audit | **sub-5 ms** |
| **`quarz lsp` RAM (`ripgrep`, 105f)** | **`10.09 MB` RSS** | `rust-analyzer`: `~1,200 MB` | **`~119x less RAM`**, `5,201` symbols |
| **`quarz lsp` RAM (`Alagaësia`, 175f)** | **`10.80 MB` RSS** | `rust-analyzer`: `~1,200 MB` | **`~111x less RAM`**, `4,335` symbols |
| **`quarz lsp` cold index (`ripgrep`, 12T)** | **`13.6 ms`** (`comp` `21.18 us`, `def` `820 ns`) | `~1,500 ms` | **`~110x faster`**, `62` LSP 3.17 methods + SSR |
| **`quarz daemon` RPC (`QRZD` v1 pipe)** | **`1.6 us` p50 / `1.9 us` p99** | Unix-socket + LZ4/BLAKE3 cache | Sub-2 us warm round-trip |

---

## 4. Reproducing These Benchmarks

Run these three commands against a built `./quarz-blood` binary:

```sh
# 1. Live unmodified crates.io scoreboard (vs rustc & rustfmt)
quarz scoreboard --extended --check-rustfmt --verify-rustc --cache-dir /tmp/quarz-scoreboard

# 2. Formatter, linter, LSP, and daemon microbenchmarks
quarz bench-toolchain && quarz daemon bench-pipe 2000 16

# 3. LSP cold index + RSS on any real Rust workspace
quarz lsp bench path/to/rust-workspace
```

Interactive tabbed charts and a filterable 18-crate scoreboard live at **[https://quarz.xenoo.dev](https://quarz.xenoo.dev)**.

Historical wave-by-wave measurements, low-level kernel throughput, and Blood vs. Zig `0.17.1` parity data sit in [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md).
