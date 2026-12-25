# Benchmarks

This guide summarizes verified `--release --opt 3` measurements recorded in [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md), [`/blood/PERF_LOG.md`](/blood/PERF_LOG.md), and [`/blood/PARITY_VS_ZIG.md`](/blood/PARITY_VS_ZIG.md). No numbers are estimated or interpolated.

**Host:** Linux 7.3.10 x86_64 · AMD Ryzen 5 7600 6-Core Processor (12 logical CPUs) · Blood `v0.0.23` (`#304e45c1`, store vintage `#ce5d0f30`).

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

### Wave 18 Stream 6 Targets (In Progress — Not Yet Measured on `ee2d0eb86b`)

- `quarz_doc_gen` (`rustdoc` HTML + `search-index.json` + doctests): `< 5 MB` Peak RSS target on read-only `ripgrep` and `Alagaësia: World`.
- `quarz_codedb` (`db symbols` / `db blame` + streaming optimization): `< 6.5 MB` (`< 6,656 KB`) Peak RSS target on read-only `Alagaësia: World` (175f).
- `quarz_e2e_suite`: expansion from `50` to **`100+`** live compiled-binary E2E tests.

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
