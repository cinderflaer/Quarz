# Benchmarks

This guide summarizes verified `--release --opt 3` measurements recorded in [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md), [`/blood/PERF_LOG.md`](/blood/PERF_LOG.md), and [`/blood/PARITY_VS_ZIG.md`](/blood/PARITY_VS_ZIG.md). No numbers are estimated or interpolated.

**Host:** Linux 7.3.10 x86_64 · AMD Ryzen 5 7600 6-Core Processor (12 logical CPUs) · Blood `v0.0.23` (`#304e45c1`, store vintage `#ce5d0f30`).

## Wave 22: Standalone CLI Apps (`mini_wc`/`mini_grep`), 280 Clippy Rules, 58-Method LSP, ARM64 ELF64, `deadcode`/`sbom`/`ws`/`db grep`

Binary: `quarz 0.1.0 (pure blood v0.0.23)` (`10 MB`, `--release --opt 3`), **134** workspace packages, **649** `.blood` files, **1,759/1,759** native tests passing, **0** lint findings, **501/501** master E2E suite passing (`280` Clippy rules, `58` routed LSP methods). Quiet host. Base commit: `f52d0ad18d`.

| Benchmark | `quarz` (Wave 22) | Rust Toolchain (`1.95.0`) | Delta / Speedup |
|---|---|---|---|
| **`mini_wc`** (10,000-line file, `args`+`fs`+`HashSet`, bit-exact stdout) | **`9.31 ms` compile**, **`7.98 MB` RSS**, **`6,016 B`** bin, `6.87 ms` run | `cargo -r`: **`340.46 ms` cold** / **`22.39 ms` warm** (`181.9 MB`, `562.3 KB`); `rustc -O`: `247.04 ms` | **36.6× cold `cargo`**, **2.41× warm `cargo`**, **93.5× smaller bin** |
| **`mini_grep`** (10,000-line file, `args`+`fs`+`BTreeMap`+`exit`, bit-exact) | **`8.88 ms` compile**, **`8.16 MB` RSS**, **`5,936 B`** bin, `3.30 ms` run | `cargo -r`: **`369.72 ms` cold** / **`23.12 ms` warm** (`181.1 MB`, `564.0 KB`); `rustc -O`: `264.79 ms` | **41.6× cold `cargo`**, **2.60× warm `cargo`**, **95.0× smaller bin** |
| `quarz deadcode --json` (`Alagaësia` / `ripgrep` / `serde`) | **`14.97` / `10.71` / `10.47 ms`** (`4.96–5.20 MB` RSS) | — | Whole-workspace unused symbol scan |
| `quarz sbom` CycloneDX 1.5 / SPDX 2.3 (`Alagaësia` 576 pkgs / `ripgrep`) | **`6.10 / 6.98 ms`** (`Alagaësia`) · **`3.73 / 3.93 ms`** (`ripgrep`) | — | Full SBOM generation in `<7 ms` |
| `quarz ws` (`list --json` / `graph --mermaid`) & `db grep` | `ws`: **`6.86–10.92 ms`**; `db grep` `Alagaësia`: **`21.28 ms`** (`4.90 MB`, 331 hits) | — | Monorepo orchestration + snapshot grep |
| `lint` (**280 Clippy rules**) & `fmt` (`reorder_imports`, 0/488 RO diffs) | `lint bench 500`: **`121.6 MB/s`** (`96 ms`); `fmt bench 1024`: **`319.49 MB/s`** (**0/488 RO diffs**) | — | +40 Clippy rules (`240 -> 280`), faster than W21 |
| `build --target aarch64-unknown-linux-gnu` (`EM_AARCH64`) | **`8.53 ms` compile**, **`4,324 B`** valid ARM64 ELF64 + pure-Blood simulator | — | 4 native targets (`x86-64`, `AArch64`, `PE64`, `WASM`) |
| `lsp bench` (**58 methods**, 12T) | `ripgrep` **cold `12.5 ms`**, `comp` **`21.39 µs`**, `didChange` **`110.70 µs`**, **`9.91 MB` RSS**; `Alagaësia` **cold `19.0 ms`**, `comp` **`23.86 µs`**, `def` **`500 ns`** | — | **Sub-10 MB RSS** on `ripgrep`, `comp <25 µs` |
| `daemon bench-pipe 2000 16` (`--persist-dir` LZ4+BLAKE3) | **pipe p50 `1.6 µs`**, **p99 `1.9 µs`**, `cold 1.279 ms` | — | Persistent warm workspace cache |

## Wave 21: Native `f64` SSE2/WASM + Bevy 3D Physics + 4-for-4 Clean Sweep vs `rustc -O` + 240 Clippy Rules + 53-Method LSP

Binary: `quarz 0.1.0 (pure blood v0.0.23)` (`9.8 MB`, `--release --opt 3`), **131** workspace packages, **615** `.blood` files, **1,642/1,642** native tests passing, **0** lint findings, **390/390** master E2E suite passing (`240` Clippy rules, `53` routed LSP methods). Quiet host. Base commit: `f5a4c1d9f1`.

| Benchmark | `quarz` (Wave 21) | Rust Toolchain (`1.95.0`) | Delta / Speedup |
|---|---|---|---|
| `fib(35)` (`-O3` TCO/TRE, `bench-cmp` 5 runs) | **`17.92 ms` run**, **`10.09 ms` compile**, **`7.04 MB` RSS**, **`1,072 B`** bin | `rustc -O`: `18.89 ms` run, `127.16 ms` compile, `144.5 MB` RSS, `544.7 KB` bin | **1.05× faster run**, **12.6× faster compile**, **508× smaller bin** |
| `sieve(100_000)` (`-O3` broadened, `bench-cmp` 5 runs) | **`0.728 ms` run**, **`11.04 ms` compile**, **`6.89 MB` RSS**, **`1,504 B`** bin | `rustc -O`: `1.192 ms` run, `153.71 ms` compile, `155.8 MB` RSS, `545.0 KB` bin | **1.64× faster run**, **13.9× faster compile**, **362× smaller bin** |
| `vec_sum(1_000_000)` (`-O3` AVX2 `vpaddq ymm`, 5 runs) | **`4.048 ms` run**, **`15.03 ms` compile**, **`6.96 MB` RSS**, **`1,376 B`** bin | `rustc -O`: `5.059 ms` run, `145.11 ms` compile, `155.1 MB` RSS, `545.0 KB` bin | **1.25× faster run**, **9.7× faster compile**, **396× smaller bin** |
| **Bevy 3D `f64` Physics** (`Vec3`/`Transform`/`Velocity`, `#[derive]`, `#[cfg(feature="gravity")]`, 10k ticks) | **`0.243 ms` run**, **`10.40 ms` compile**, **`8.23 MB` RSS**, **`5,680 B`** bin | `rustc -O`: `0.598 ms` run, `173.69 ms` (`152.3 MB`); `cargo -r`: **`247.76 ms` cold** / **`22.08 ms` warm** (`571.9 KB`) | **2.46× faster run**, **23.8× cold `cargo`**, **2.12× warm `cargo`**, **101× smaller bin** |
| `fmt` (`rustfmt.toml`, 0/488 RO diffs) | `ripgrep` **`10.97 ms`**, `serde` **`8.75 ms`**, `Alagaësia` **`15.13 ms`**; `bench 1024`: **`312.80 MB/s`** | — | **0/488 RO diffs** |
| `lint` (**240 Clippy rules** + `clippy.toml`) | `bench 500`: **`114.0 MB/s`**; `ripgrep` **`14.14 ms`**, `serde` **`11.24 ms`**, `Alagaësia` **`21.58 ms`** | — | +40 rules (`200 -> 240`), 0 lint findings |
| `audit` / `task` / `package` / `db stats` | `audit Alagaësia` (`576` pkgs) **`4.35 ms`** (`6.47 MB`); `task` **`5.79 ms`**; `package` **`4.37/8.43 ms`**; `db stats` **`16.16 ms`** (**`4.24 MB`** RSS) | — | RustSec audit + `<4.5 MB` RSS `db stats` |
| `lsp bench` (**53 methods**, 12T) | `ripgrep` **cold `13.9 ms`**, `didChange` **`115.23 µs`**, **`9.73 MB` RSS** (`6.05 MB` Δ); `Alagaësia` **cold `21.1 ms`**, `didChange` **`199.56 µs`**, **`10.71 MB` RSS** (`560 ns` def) | — | **Sub-10 MB RSS** on `ripgrep`, +8 LSP methods |
| `daemon bench-pipe 2000 16` | **pipe p50 `1.4 µs`**, **p99 `2.2 µs`**, `warm p50 7.3 µs` | — | Sub-1.5 µs pipelined RPC |

## Wave 20: AVX2 `-O3` Beating `rustc -O`, 200 Clippy Rules, 317 MB/s `fmt`, 45-Method LSP & 7 New Submodules

Binary: `quarz 0.1.0 (pure blood v0.0.23)` (`9.0 MB`, `--release --opt 3`), **129** workspace packages, **581** `.blood` files, **1,510/1,510** native tests passing, **0** lint findings, **294/294** master E2E suite passing (`200` Clippy rules, `45` routed LSP methods). Quiet host. Base commit: `e81bf5d24a`.

| Benchmark | `quarz` (Wave 20) | Rust Toolchain (`1.95.0`) | Delta / Speedup |
|---|---|---|---|
| `fib(35)` (`-O3` TCO/TRE, med of 5) | **`20.37 ms` run**, **`8.73 ms` compile**, **`6.78 MB` RSS**, **`1,072 B`** bin | `rustc -O`: `21.30 ms` run, `126.34 ms` compile, `144.6 MB` RSS, `544.7 KB` bin | **1.05× faster run**, **14.5× faster compile**, **508× smaller bin** |
| `vec_sum(1_000_000)` (`-O3` AVX2 `vpaddq ymm`, med of 5) | **`6.18 ms` run**, **`8.78 ms` compile**, **`6.72 MB` RSS**, **`1,376 B`** bin | `rustc -O`: `7.19 ms` run, `153.35 ms` compile, `155.3 MB` RSS, `545.0 KB` bin | **1.16× faster run**, **17.5× faster compile**, **396× smaller bin** |
| `sieve(100_000)` (`-O3`, med of 5) | **`3.31 ms` run**, **`8.90 ms` compile**, **`6.57 MB` RSS**, **`1,392 B`** bin | `rustc -O`: `3.02 ms` run, `149.84 ms` compile, `156.2 MB` RSS, `545.0 KB` bin | **16.8× faster compile**, **391× smaller bin**, within 9% of LLVM |
| `fmt --check` 488 RO files (`ripgrep` / `serde` / `Alagaësia`) | **`9.82` / `8.59` / `15.91 ms`** (`4.89–5.17 MB`, **0/488 diffs**); `bench 1024`: **`316.85 MB/s`** | `rustfmt --edition 2024 --check`: `469.85` / `452.69` / `1,327.26 ms` (`66.5–102.7 MB`) | **47.8–83.4× faster**, **12.9–21.0× less RAM** |
| `lint` (**200 Clippy rules**) | `bench 500`: **`126.9 MB/s`**; `ripgrep` **`14.33 ms`**, `serde` **`10.42 ms`**, `Alagaësia` **`22.60 ms`** | — | +45 new rules (`155 -> 200`), 0 lint findings |
| 7 New W20 Submodules (`msrv`, `license`, `fix`, `semver`, `profile`, `asm`, `release`) | `msrv` `10.6–12.9 ms`, `license` `3.2–87.9 ms`, `fix --dry-run` `20.6–25.6 ms`, `semver` `17.7 ms`, `profile` `7.1 ms`, `asm` `3.5 ms` (AVX2 `vpaddq`), `release --dry-run` `9.2 ms` | — | `4.16–9.22 MB` MaxRSS |
| `lsp bench` (**45 methods**, 12T) | `ripgrep` cold **`12.8 ms`**, `didChange` **`129.97 µs`**, **`10.28 MB` RSS** (`6.61 MB` Δ); `Alagaësia` cold **`20.5 ms`**, `didChange` **`217.72 µs`**, **`10.84 MB` RSS** (`550 ns` def) | — | 6.8–8.9× faster `didChange` |
| `daemon bench-pipe 2000 16` + `stats --json` | **pipe p50 `1.5 µs`**, **p99 `1.8 µs`**, `cold 0.603 ms`, `stats --json` verified | — | Sub-2 µs pipelined RPC |

## Wave 19: Fast `-O3`, 10 Ecosystem Submodules, 5 Real-World Codebases & 217/217 E2E

Binary: `quarz 0.1.0 (pure blood v0.0.23)` (`7.9 MB`, `--release --opt 3`), **122** workspace packages, **542** `.blood` files, **1,379/1,379** native tests passing, **0** lint findings, **217/217** master E2E suite passing (`155` Clippy rules, `41` routed LSP methods). Host load: `loadavg 3.11`. Base commit: `16e961dc02`.

| Benchmark | `quarz` (Wave 19) | Rust Toolchain (`1.95.0`) | Delta / Speedup |
|---|---|---|---|
| `fib(35)` (`--release` `-O3`) | **`6.66 ms` compile**, **`1.0 KB`** bin, **`31.19 ms` run** (1.59× faster than W18) | `rustc -O`: `124.86 ms`, `531.9 KB`, `19.89 ms` | **18.7× faster compile**, **532× smaller bin** |
| `sieve(100_000)` (`--release` `-O3`) | **`6.16 ms` compile**, **`1.4 KB`** bin, **`1.90 ms` run** | `rustc -O`: `147.53 ms`, `532.2 KB`, `1.71 ms` | **23.9× faster compile**, within 11% of LLVM |
| 5 Real-World Rust Codebases (`itoa`, `fastrand`, `fnv+crc32`, `hex+rle`, `mini_ecs`) | **`6.40–7.49 ms`** (`6.45–6.91 MB` MaxRSS, **`1.1–3.1 KB`** bins, **5/5 bit-exact stdout**) | `cargo --release`: `199.8–236.8 ms` cold / `19.1–20.3 ms` warm (`144–156 MB`, `532 KB`) | **27–33× faster cold `cargo`**, **2.6–3.1× faster warm `cargo`** |
| `quarz udeps --json` (`ripgrep` / `Alagaësia`) | **`5.75 ms` (`5.02 MB`)** / **`8.19 ms` (`4.81 MB`)** | — | `0` unused across both workspaces |
| `quarz loc --json` (`ripgrep` / `Alagaësia`) | **`8.03 ms` (`4.74 MB`)** / **`13.82 ms` (`4.73 MB`)** | — | Full language/comment/blank breakdown |
| `quarz bloat` / `expand` / `deny check` | **`5.08 ms`** (`7.9 MB` ELF64) / **`2.15 ms`** / **`1.50 ms`** | — | `4.5–11.7 MB` MaxRSS |
| `quarz lsp bench` (12T, 41 routed methods) | `ripgrep` **`13 ms` / `9.74 MB` RSS** (`6.35 MB` Δ); `Alagaësia` **`19 ms` / `10.69 MB` RSS** (`7.24 MB` Δ, **`510 ns` def**) | — | Sub-10 MB total RSS on `ripgrep` |

## Wave 18: Quiet-Host Head-to-Head (`quarz` vs `cargo` / `rustc` / `rustfmt` / `clippy`)

Binary: `quarz 0.1.0 (pure blood v0.0.23)` (`6.7 MB`, `--release --opt 3`), **112** workspace packages, **486** `.blood` files, **1,219/1,219** native tests passing, **0** lint findings, **124/124** master E2E suite passing. Host load: `loadavg 3.50`. Compared against `rustc 1.95.0`, `cargo 1.95.0`, `rustfmt 1.9.0`, and `cargo-clippy 0.1.95`. See [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) for the tool-by-tool view.

### Formatting (`quarz fmt --check --json` vs `rustfmt --edition 2024 --check`)

| Corpus (RO) | Files / Bytes | `quarz fmt --check` | `rustfmt --edition 2024 --check` | Speedup | RAM Reduction | False Diffs |
|---|---:|---|---|---:|---:|---:|
| `ripgrep` | 105f / 1.99 MB | **`7.15 ms`** (`278.4 MB/s`, `5.00 MB` MaxRSS) | `480.09 ms` (`4.1 MB/s`, `67.4 MB`) | **67.2×** | **13.5× less** | **0 / 105** |
| `serde` | 208f / 1.24 MB | **`5.71 ms`** (`217.7 MB/s`, `4.63 MB` MaxRSS) | `441.75 ms` (`2.8 MB/s`, `103.2 MB`) | **77.4×** | **22.3× less** | **0 / 208** |
| `Alagaësia: World` | 175f / 2.21 MB | **`12.19 ms`** (`181.0 MB/s`, `4.75 MB` MaxRSS) | `1,180.39 ms` (`1.9 MB/s`, `80.5 MB`) | **96.8×** | **16.9× less** | **0 / 175** |

### Linting (`quarz lint` 130 rules vs `cargo clippy --offline`)

| Workload | `quarz lint` (130 rules) | `cargo clippy --offline` | Speedup |
|---|---|---|---|
| `ripgrep` (105f, 1.99 MB, RO) | **`10.95 ms`** (`181.7 MB/s`, `7.54 MB` MaxRSS) | *(N/A offline: external deps not vendored)* | — |
| `serde` (208f, 1.24 MB, RO) | **`7.65 ms`** (`162.4 MB/s`, `6.57 MB` MaxRSS) | *(N/A offline)* | — |
| `Alagaësia: World` (175f, 2.21 MB, RO) | **`6.00 ms`** (`367.5 MB/s`, `5.82 MB` MaxRSS) | *(N/A offline)* | — |
| Standalone crate | **`1.05 ms`** | `269.86 ms` cold (`143.0 MB`) / `53.81 ms` warm (`49.0 MB`) | **257× cold / 51× warm** |

### Compile + Execute Pure-Rust Programs (Bit-Exact Stdout Parity)

| Benchmark | Toolchain | Compile Time | Compile MaxRSS | Binary Size | Runtime (med 5) | Stdout Parity |
|---|---|---:|---:|---:|---:|---|
| **`fib(35)`** | `quarz build` (`-O0`) | **`6.67 ms`** | `~6 MB` | **`2.5 KB`** | `59.52 ms` | `9227465` |
| | `quarz build --release` (`-O3`) | **`5.85 ms`** | **`5.91 MB`** | **`1.1 KB`** | `49.44 ms` | `9227465` |
| | `rustc` (`-O0`) | `115.79 ms` | `139.3 MB` | `532.6 KB` | `35.61 ms` | `9227465` |
| | `rustc -O` | `120.82 ms` | `144.7 MB` | `531.9 KB` | `18.97 ms` | `9227465` |
| | `cargo build` (cold / warm) | `193.50 / 18.57 ms` | `156.3 MB` | — | — | — |
| | `cargo build --release` (cold / warm) | `146.05 / 19.80 ms` | `145.1 MB` | — | — | — |
| **`sieve(100_000)`** | `quarz build` (`-O0`) | **`6.14 ms`** | `~6 MB` | **`2.9 KB`** | `2.45 ms` | `9592` |
| | `quarz build --release` (`-O3`) | **`5.75 ms`** | `~6 MB` | **`1.3 KB`** | **`1.48 ms`** | `9592` |
| | `rustc` (`-O0`) | `120.45 ms` | `150.6 MB` | `538.0 KB` | `2.42 ms` | `9592` |
| | `rustc -O` | `142.69 ms` | `154.1 MB` | `532.2 KB` | `1.37 ms` | `9592` |
| | `cargo build` (cold / warm) | `210.83 / 18.33 ms` | `172.5 MB` | — | — | — |
| | `cargo build --release` (cold / warm) | `174.41 / 19.78 ms` | `154.6 MB` | — | — | — |
| **`vec_sum(1_000_000)`** | `quarz build` (`-O0`) | **`9.19 ms`** | `~6 MB` | **`2.6 KB`** | `14.45 ms` | `499999500000` |
| | `quarz build --release` (`-O3`) | **`9.81 ms`** | `~6 MB` | **`1.1 KB`** | `9.11 ms` | `499999500000` |
| | `rustc` (`-O0`) | `121.39 ms` | `150.5 MB` | `533.6 KB` | `9.07 ms` | `499999500000` |
| | `rustc -O` | `143.14 ms` | `153.8 MB` | `532.2 KB` | `4.75 ms` | `499999500000` |
| | `cargo build` (cold / warm) | `200.63 / 18.57 ms` | `172.4 MB` | — | — | — |
| | `cargo build --release` (cold / warm) | `159.73 / 18.75 ms` | `154.7 MB` | — | — | — |

### 3-Crate Virtual Workspace, Check, LSP, Daemon & DocGen

| Workload | `quarz` | `cargo` | Speedup / Note |
|---|---|---|---|
| **3-crate workspace `build`** (`exit=49`) | **`24.48 ms`**, `6.48 MB` MaxRSS, **`4.4 KB`** bin | `256.03 ms` cold / `19.91 ms` warm, `544.3 KB` bin | **10.5× faster cold**, **124× smaller bin** |
| **3-crate workspace `check`** | **`1.17 ms`** (`--no-daemon`) | `174.05 ms` cold / `19.70 ms` warm | **149× cold / 16.8× warm** |
| **LSP `ripgrep`** (105f, 5,201 sym, 12T) | cold **`13 ms`**, **`VmRSS 10.7 MB`** (`7.13 MB` Δ), def **`970 ns`**, hover `2.52 µs`, `docSym` `1.98 µs`, `didChange` `131 µs` | — | Sub-11MB total RSS, sub-1µs def |
| **LSP `Alagaësia: World`** (175f RO, 4,335 sym, 12T) | cold **`20 ms`**, **`VmRSS 11.4 MB`** (`7.89 MB` Δ), def **`520 ns`**, hover `1.33 µs`, `docSym` `1.49 µs`, `didChange` `247 µs` | — | **-82.8% RAM vs W15** |
| **Daemon `bench 200`** (inproc) | cold `0.542 ms`, warm **`1.0 µs` p50** (`5.4 µs` p99), splice **`33.8 µs` p50** | — | Sub-2µs warm check |
| **DocGen (`quarz doc`)** `ripgrep` / `Alagaësia: World` | **`21 ms` (`6.49 MB`)** / **`27 ms` (`5.68 MB`)** | — | Streaming HTML + search index |

## Wave 17: Real Rust Compiler (74 Parity) + 0-Diff `fmt` + 105 Clippy Rules + Sub-13MB LSP + Master E2E Suite (`v0.0.23`)

Binary: `quarz 0.1.0 (pure blood v0.0.23)`, `5.8 MB`, **1,118/1,118** native tests passing, **0** lint findings, **50/50** master E2E suite passing (`112` workspace packages, `468` `.blood` files).

| Command / Benchmark | Target | Wave 16 Baseline | Wave 17 Unified |
|---|---|---:|---:|
| `quarz lsp bench` (12T, 33 routed methods) | `Alagaësia: World` (175f RO, 4,335 sym) | VmRSS `19,504 kB` (`16.0 MB` Δ), cold `34 ms` | **VmRSS `12,696 kB` (`9.05 MB` Δ, -34.9% vs W16 / -81.2% vs W15)**, **VmHWM `12,700 kB`**, cold **`26 ms`**, `docSym` **`1.29 µs`** |
| `quarz fmt --check --json` | `Alagaësia: World` (175f RO) | `files_changed: 4` | **`files_checked: 175, files_changed: 0, files_preserved: 0`** (**0 diffs**) |
| `quarz lint --list` | built-in Clippy rules | `82` rules | **`105` rules** (`0` lint findings across workspace) |
| `quarz_blood_driver` parity suite | live x86-64 ELF64 == `quarz_wasm_vm` | `46` checks | **`74` live parity checks** (`Vec`, `String`, `Box`, `Option`/`Result`+`?`, `trait`, generic structs, capturing closures, `panic!`, virtual workspaces) |
| `quarz_codedb` (`Alagaësia: World`, 175f RO) | Peak RSS | `15,216 kB` (`14.86 MB`) | **`8,044 kB` (`7.86 MB`, -47.1%)** + `git-import`/`git-diff` |
| `quarz e2e-test run` (`quarz_e2e_suite`) | live compiled `/home/cinder/.local/bin/quarz` | — | **`50/50 passed`** (`0 failed`, `0 skipped`) |

### Wave 23 Additions (In Progress)

- `complexity`, `hack`, and `info` CLI submodules.
- Coverage-guided `fuzz` engine.
- Streaming `db log <db> [--limit N] [--json]` (`<4.0 MB` RSS target) in `quarz_codedb`.
- `quarz_e2e_suite`: expansion from `501` to **`570+`** live compiled-binary E2E scenarios.

## Wave 16: RAM-Efficient LSP/Daemon + Workspaces + Crates.io Registry + CodeDB + PE64 (`v0.0.23`)

Binary: `quarz 0.1.0 (pure blood v0.0.23)`, `5.3 MB`, **1,033/1,033** native tests at Wave 16 merge (**1,035/1,035** at `1ff7e752ba`), **0** lint findings.

| Command / Benchmark | Target | Wave 15 Baseline | Wave 16 Unified |
|---|---|---:|---:|
| `quarz lsp bench` (12T) | `Alagaësia: World` (175f RO, 4,335 sym) | VmRSS `67,676 kB` (`64.3 MB` Δ) | **VmRSS `19,504 kB` (`16.0 MB` Δ, -71.2%)**, **VmHWM `19,508 kB`**, cold **`34 ms`** |
| `quarz lsp bench` (12T, Stream 1) | `ripgrep` (105f, 5,201 sym) | VmRSS `55,380 kB` | **VmRSS `25,668 kB` (-53.7%)**, **VmHWM `25,668 kB`**, cold **`29 ms`** |
| `quarz mem-profile` | self (baseline driver) | — | **VmRSS `3,320 kB`**, **VmHWM `3,320 kB`**, `proc_macro_derives: 22` |
| `quarz plan --workspace` | `ripgrep` (RO, 10 crates) | — | **10-crate topological DAG** (`globset` → `grep-*` → `ignore` → `ripgrep`) |
| `quarz build --emit pe64` | `hello.rs` → `hello.exe` | — | **`2,048 B` validated PE32+ x86-64 Windows console executable** (3 sections) |
| `quarz fmt --check --json` | `Alagaësia: World` (175f RO) | — | **175 files checked**, `files_preserved: 0`, `files_changed: 4` |
| `quarz db import` / `query stats` | content-addressed BLAKE3 `.qcdb` | — | snapshot + item/edge graph verified |
| `quarz search cfg-if` | live `crates.io` RFC 2789 sparse client | — | live search + SHA-256 + pure-Blood gzip/tar unpack verified |

## Wave 15 Unified CLI & LSP (Quiet Host, `loadavg 6.47`)

Binary: `quarz 0.1.0 (pure blood v0.0.23)`, `4.3 MB`.

| Command / Benchmark | Target | Exact Measured Output |
|---|---|---|
| `quarz bench-toolchain` (`rust_lex`) | 11,316 B × 20 | **`827.2 MB/s`** (`min=0.01 ms`, `p50=0.01 ms`) |
| `quarz bench-toolchain` (`quarz_rust_parser`) | 11,316 B × 20 | **`426.2 MB/s`** (`min=0.02 ms`, `p50=0.02 ms`) |
| `quarz bench-toolchain` (`quarz_fmt`) | 11,316 B × 20 | **`289.7 MB/s`** (`min=0.03 ms`, `p50=0.03 ms`) |
| `quarz bench-toolchain` (`quarz_lint_core`, 82 rules) | 11,316 B × 20 | **`247.2 MB/s`** (`min=0.04 ms`, `p50=0.04 ms`) |
| `quarz fmt --check` | `ripgrep` (105f, 1.99 MB, 5 runs) | **`4.32 ms` min / `4.70 ms` median** (`423–460 MB/s`) |
| `quarz lint --json` (82 rules) | `ripgrep` (105f, 1.99 MB, 5 runs) | **`9.87 ms` min / `10.29 ms` median** (`193–201 MB/s`) |
| `quarz lsp bench` (12T) | `ripgrep` (105f, 5,201 sym) | cold **`24 ms`** (`24,768 µs`, RSS `54.2 MB` Δ) · hover **`1.62 µs`** p50 · def **`1.20 µs`** p50 · comp **`10.18 µs`** p50 · refs **`6.80 µs`** p50 · inlayHint **`48.57 / 403.85 µs`** (p50/p99) · docSym **`4.51 µs`** p50 |
| `quarz lsp bench` (12T) | `Alagaësia: World` (172f RO, 4,263 sym) | cold **`36 ms`** (`36,718 µs`, RSS `64.3 MB` Δ) · hover **`1.33 µs`** p50 · def **`0.59 µs`** (`590 ns`) p50 · comp **`10.98 µs`** p50 · refs **`1.94 µs`** p50 · inlayHint **`79.27 / 171.64 µs`** (p50/p99) · docSym **`2.88 µs`** p50 |
| `quarz daemon bench 200` (inproc) | 200 iters | cold `0.524 ms` · warm **`1.1 µs`** p50 / `6.2 µs` p99 · splice **`20.2 µs`** p50 / `53.5 µs` p99 |
| `quarz fuzz` | 156 corpus cases × 5 tools | **156/156 passed** |

## Wave 14 → Wave 15 Key Kernel & Daemon Deltas

Paired before → after (`--release --opt 3`), from `/blood/BENCHMARKS.md` and `/blood/PERF_LOG.md`:

| Package | Workload | Pre-W15 (`475b57d55a`) | Wave 15 | Speedup |
|---|---|---:|---:|---:|
| `quarz_hash` (`xxh64`) | 64 KiB × 4096 (256 MiB) | `14,109.8 MB/s` | **`18,777.1 MB/s`** | **1.33×** |
| `quarz_hash` (`sha256`) | 64 KiB × 4096 (256 MiB) | `321.9 MB/s` | **`446.6 MB/s`** | **1.39×** |
| `quarz_blake3` | 100 KiB × 200 (1T) / 16 MiB (12T) | `630.7 / 1,327.6 MB/s` | **`912 / 1,576 MB/s`** | **1.45× / 1.19×** |
| `quarz_crc` | IEEE / CRC32C / Adler32 | `2,488 / 2,485 / 5,494 MB/s` | **`4,421 / 4,832 / 6,095 MB/s`** | **1.78× / 1.94× / 1.11×** |
| `quarz_zstd` | `-3` / `-19` / rep (65/65 `zstd v1.5.7` interop) | `375 / 600 / 2,020 MB/s` | **`716 / 1,160 / 13,100 MB/s`** | **1.91× / 1.93× / 6.49×** |
| `quarz_lz4` | 1 MiB / 64 KiB decode | `23.1 / 22.8 GB/s` | **`46.8 / 79.7 GB/s`** | **2.03× / 3.49×** |
| `quarz_semver` | `parse_version_span` (20M ops) | `40.9–47.3M ops/s` | **`181.2–191.4M ops/s`** | **4.0–4.7×** |
| `quarz_cas` | v1 get / v2-raw get / v2-zstd get | `903 / 238 / 240 MB/s` | **`3,356 / 511 / 534 MB/s`** | **3.72× / 2.15× / 2.23×** |
| `quarz_daemon_server` | `unix-socket` warm p50 / splice p50 | `14–16 µs / 162–193 µs` | **`7.6 µs / 65.1 µs`** | **2.0× / 2.5–3.0×** |

## Real-World Rust Corpus Smoke

Measured with `rust_lex` + `rust_cst` + `rust_ast_items` (`--release --opt 3`) on `v0.0.22` baseline:

| Corpus | Files | Bytes | CST Nodes | Items | Errors | Elapsed | Throughput |
|---|---:|---:|---:|---:|---:|---:|---:|
| `ripgrep` | 105 | 1,989,898 | 464,297 | 4,361 | 0 | 28 ms | **70 MB/s** |
| `fd` | 25 | 303,024 | 67,392 | 750 | 0 | 4 ms | **66 MB/s** |
| `serde` | 208 | 1,242,424 | 334,883 | 3,577 | 0 | 18 ms | **68 MB/s** |
| **Total** | **338** | **3,535,346** | **866,572** | **8,688** | **0** | **50 ms** | **66–70 MB/s** |

## Reproducing Benchmarks

```sh
# Unified driver benchmarks
./quarz-blood bench-toolchain
./quarz-blood lsp bench /path/to/rust-workspace
./quarz-blood daemon bench 200
./quarz-blood fuzz
./quarz-blood e2e-test run ./quarz-blood

# Isolated single-package benchmark (example: quarz_hash)
cd blood/pkg/quarz_hash
blood --db /tmp/bs-quarz_hash build --release --opt 3 quarz_hash.main -o /tmp/quarz_hash
/tmp/quarz_hash bench 64 1024
rm -rf /tmp/bs-quarz_hash /tmp/quarz_hash
```

For the full package tables and the historical Blood vs. Zig `0.17.1` parity matrix, see [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md) and [`/blood/PARITY_VS_ZIG.md`](/blood/PARITY_VS_ZIG.md).
