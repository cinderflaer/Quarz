# Blood `0.0.22` Package Benchmarks (91 Packages)

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.22` (`#22a8a91f`, store vintage `#97d9c993`)**.
All numbers below are the exact `--release --opt 3` results reported by each package's built-in `bench` command (except `quarz_doctor`, which ran with `--release`).

## `blood/pkg/*` & `blood/utils/*` & Root

| Package | Workload | Exact Measured Output | Throughput / Latency |
|---|---|---|---|
| `quarz_bundle` | `verify` / `unpack` / `pack` (128 × 512 KiB = 64 MiB) | `20 ms` / `57 ms` / `145 ms` | **3,273.2 / 1,162.1 / 462.6 MB/s** |
| `quarz_hash` | `xxh64` / `fnv1a64` / `sha256` (64 KiB × 1024 = 64 MiB; 64 KiB × 4096 = 256 MiB, `load_u64_le` + hoisted primes + 4-stripe scalars) | `5 ms` / `56 ms` (64 MiB); `17 ms` `xxh64` (256 MiB); `chk=97cfc884bbfe5400` / `719a7c3ded561000` | **13,108.0 / 1,182.6 / 278.2 MB/s** (64 MiB); **15,603.1 / 1,211.6 / 351.2 MB/s** (256 MiB) |
| `quarz_cas` | `get` / `put` (64 KiB × 128 = 8 MiB, verify / atomic) | `10 ms` / `17 ms`, `corrupt=0` | **772.7 / 491.9 MB/s** (`11,791.9` / `7,505.9 ops/s`) |
| `quarz_lz4` | `raw` / `framed` (1 MiB × 100, fast skip + no redundant table zero + 32B `count_match_len` + `SpareWriter`) | `ratio=245.45x`, `frame=4272 B` (bit-identical `QRZC` v1) | raw: **20,686 / 18,979 MB/s**; framed: **1,131 / 1,115 MB/s** |
| `quarz_lz4` | `raw` / `framed` (256 KiB × 200) | `ratio=220.65x`, `frame=1188 B` | raw: **9,541 / 14,526 MB/s**; framed: **1,054 / 1,108 MB/s** (up from `620 / 691` framed) |
| `quarz_lz4` | `raw` / `framed` (64 KiB × 1000) | `frame=417 B`, `ratio=157.16x` | raw: **19,718 / 20,856 MB/s**; framed: **1,131 / 1,134 MB/s** |
| `quarz_semver` | zero-alloc `parse_version_span` + `parse_req_span` + `matches_span` (`200k` iters, `@budget(max_heap_allocs: 0)`) | `hits=200000`, `5.22 ms` (range `5.22-5.52 ms`) | **38,299,861 ops/s** |
| `quarz_lock` | parse + verify (300 pkgs, `66,722 B`, `iters=50`) | `issues=0`; byte-exact on `ripgrep`/`fd` v4 | **189 MB/s** |
| `quarz_diag_render` | multi-span render (20,000 renders, 8.64 MB) | `60 ms` | **331,672 renders/s** (**143 MB/s**) |
| `rust_cfg` | parse + eval (`tikv-jemallocator` cfg, `iters=50000`) | `hits=50000` | **619k evals/s** (**130 MB/s**) |
| `rust_cst` | lossless 32B-node arena CST (`21.7 MB`, `9.15M` nodes) | `191 ms`, `0` errors | **113 MB/s** (**47.9M nodes/s**) |
| `quarz_fmt` | tokenize + format + double-tokenize guard (256 KiB / 1 MiB × 10) | `23 ms` / `101 ms` | **107.4 / 98.3 MB/s** |
| `rust_ast_items` | `rust_lex` -> `rust_cst` -> `rust_ast_items` (`17.7 MB`, `330k` items) | run 1: `205 ms`, run 2: `251 ms` | **70-85 MB/s** |
| `rust_ast_expr` | lex + 32B `ExprNode` Pratt AST (`5.1 MB`, `1.8M` nodes) | `112 ms`, `0` errors | **45 MB/s** (**446k exprs/s**, **16.1M nodes/s**) |
| `quarz_lsp_core` | frame parse + UTF-16 edit + symbol extract (`50k` ops, `265 KB`) | `23 ms`, `sink=6900000` | **2,155,943 ops/s** |
| `quarz_pins` | offline lock-update plans (`20,000` plans) | `15 ms` | **1,283,993 plans/s** |
| `quarz_watch` | 1,000-entry snapshot diff + coalesce (`iters=100`, `events=5900`) | `entries=1000` | **7,236 diffs/s** |
| `quarz_deps` | 64-crate DAG resolve + feature unification (`iters=500`) | `waves=64` | **9k resolves/s** |
| `quarz_daemon_client` | 16B hdr + 72B `StatusReply` roundtrip (`100k`, `482 KB`) | `sink=100600000` | **p50=40 ns, p99=50 ns** |
| `quarz_doctor` | zero-alloc FNV-1a (`--release`, `10k` iters) | `allocs=0` | **8,480 ns** (`0.848 ns/iter`) |

## `blood/compiler/*` (20/20 Packages - 151/151 Tests, 0 Lint Findings)

| Sub-area | Package | Tests | Throughput / Latency |
|---|---|---:|---|
| Frontend & Semantic | `quarz_rust_parser` | 12 | **248.7 MB/s** |
| Frontend & Semantic | `quarz_rust_ast` | 9 | **19.3M/s** (**687.5 MB/s** enc) |
| Frontend & Semantic | `quarz_rust_macros` | 11 | **296.9k exp/s** |
| Frontend & Semantic | `quarz_rust_resolve` | 7 | **11.53M lookups/s** |
| Frontend & Semantic | `quarz_rust_types` | 10 | **42 ns/op** |
| Frontend & Semantic | `quarz_rust_unify` | 9 | **6.31M ops/s** |
| Frontend & Semantic | `quarz_rust_traits` | 7 | **7.8M obs/s** |
| Frontend & Semantic | `quarz_rust_borrow` | 7 | **1.11M/s** |
| Frontend & Semantic | `quarz_rust_const` | 7 | **755.3k evals/s** |
| Frontend & Semantic | `quarz_rust_layout` | 9 | **4.24M/s** |
| IR & Opt | `quarz_rust_mir` | 6 | **107.6M blk/s** val (**696 MB/s** fmt) |
| IR & Opt | `quarz_rust_ssa` | 9 | **7.73M inst/s** |
| IR & Opt | `quarz_rust_opt` | 7 | **1.71M funcs/s** |
| IR & Opt | `quarz_rust_mono` | 6 | **515k/s** |
| Object & Codegen | `quarz_elf64` | 6 | **7,180.1 MB/s** |
| Object & Codegen | `quarz_macho64` | 8 | **2,039.3 MB/s** |
| Object & Codegen | `quarz_pe64` | 4 | **2,131.4 MB/s** |
| Object & Codegen | `quarz_x86_64` | 6 | **857 MB/s** |
| Object & Codegen | `quarz_aarch64` | 5 | **1,075 MB/s** (**268M inst/s**) |
| Object & Codegen | `quarz_wasm_emit` | 6 | **292.3 MB/s** (**1.60M mods/s**) |

## `blood/tools/*` (16/16 Packages - 136/136 Tests, 0 Lint Findings)

| Package | Tests | Throughput / Latency |
|---|---:|---|
| `quarz_ar` | 6 | **23,803 / 3,339 MB/s** |
| `quarz_flow_ok` | 6 | **3,797 / 2,380 MB/s** |
| `quarz_store_flate` | 15 | **1,344 / 1,044 MB/s** dynamic Huffman Deflate/Inflate; **439 / 426 MB/s** Gzip (42/42 `gzip`/`zlib` interop) |
| `quarz_store_extents` | 9 | **840 / 1,537 MB/s** (**41.4M lookups/s**) |
| `quarz_nm` | 6 | **860 / 1,101 MB/s** |
| `quarz_store_journal` | 10 | **381 / 493 MB/s** |
| `quarz_doc_gen` | 7 | **130 MB/s** |
| `quarz_lint_cli` | 13 | **112-171 MB/s** |
| `quarz_lint_core` | 10 | **98.2 MB/s** (39 rules) |
| `quarz_daemon_session` | 6 | **8.40M ops/s** |
| `quarz_test_runner` | 6 | **5.99M tests/s** |
| `quarz_cli_router` | 6 | **1.53M routes/s** |
| `quarz_pkg_solve` | 9 | **459k/s** |
| `quarz_pkg_targets` | 7 | **193k/s** |
| `quarz_pkg_workspace` | 9 | **122k/s** |
| `quarz_staticlib_bundle` | 11 | `libquarz_blood.a` (`863 KB`, 15 `@export("quarz_blood_*")` symbols), Clang `-O2` & Zig 0.17.1 verified: `xxh64` **1,252 MB/s**, `lz4` **1,643 / 4,559 MB/s** |

## `blood/libs/*` (29/29 Packages - 0 Lint Findings)

| Package | Tests | Throughput / Latency |
|---|---:|---|
| `quarz_bitset` | 5 | **39,517 MB/s** (dense) |
| `quarz_tar` | 3 | **8,521-10,375 / 1,830-2,356 MB/s** |
| `quarz_varint` | 6 | **3,315 / 4,802 MB/s** |
| `quarz_crc` | 4 | **2,530 / 2,510 / 5,058-6,049 / 3,343 MB/s** (IEEE / CRC32C / Adler32 16B `4×4` `NMAX=5552` / SipHash24) |
| `quarz_utf8` | 6 | **1,457-3,532 MB/s** |
| `quarz_hex` | 5 | **2,198 / 2,183 MB/s** |
| `quarz_base64` | 6 | **1,434 / 1,635 MB/s** |
| `quarz_csv` | 6 | **1,052 MB/s** (**15.54M rows/s**) |
| `quarz_rope` | 5 | **1,014.5 MB/s** `to_str` (**15.8M/s** lineidx) |
| `quarz_blake3` | 6 | **679.95 MB/s** (scalar pure-Blood BLAKE3, 11/11 official vectors + XOF/keyed/KDF) |
| `quarz_http` | 13 | **610.3 / 750.4 MB/s** HTTP/1.1 req/resp (`2.58M / 5.11M req/s`); **52.5 / 54.2 GB/s** chunked; **680.0 MB/s** RFC 3986 URI |
| `quarz_aead` | 10 | **624.8 MB/s** ChaCha20; **1,620.7 MB/s** Poly1305; **401.0 / 418.2 MB/s** AEAD; **312.5 MB/s** HMAC-SHA256 |
| `quarz_zstd` | 5 | **508-544 MB/s** structured (`-3`/`-19`); **1,293 MB/s** repetitive (RFC 8878, 65/65 `zstd` v1.5.7 interop) |
| `quarz_ansi` | 5 | **524.8 MB/s** |
| `quarz_regex` | 12 | **418.7-573 MB/s** (lazy DFA + non-greedy `*?+?` + 1000-`'a'` ReDoS-safe PikeVM) |
| `quarz_zip` | 5 | **385 / 569 / 556 MB/s** |
| `quarz_ini` | 5 | **401 MB/s** |
| `quarz_cbor` | 12 | **257 / 302 MB/s** (RFC 8949 §4.2.1 deterministic encode/decode) |
| `quarz_toml` | 7 | **248 / 186 MB/s** |
| `quarz_bpe` | 6 | **76.4 MB/s** |
| `quarz_interner` | 6 | **2.04B/s** resolve (**46.2M/s** hit) |
| `quarz_lru` | 8 | **117.7M ops/s** LRU / **44.6M ops/s** TinyLFU |
| `quarz_args` | 4 | **4.85M/s** |
| `quarz_json_patch` | 5 | **1.80M/s** apply / **1.67M/s** diff |
| `quarz_graph` | 6 | **75k** 4-algo suites/s |

## Real-World Rust Corpus Smoke (`rust_lex` + `rust_cst` + `rust_ast_items`)

Ran with `--release --opt 3` against `.rs` files in `<corpus>/{ripgrep,fd,serde}`:

| Corpus | Files | Bytes | CST Nodes | Items | CST Errors | Lossless Mismatches | Elapsed | Throughput |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `ripgrep` | 105 | 1,989,898 | 464,297 | 4,361 | 0 | 0 | 28 ms | **70 MB/s** |
| `fd` | 25 | 303,024 | 67,392 | 750 | 0 | 0 | 4 ms | **66 MB/s** |
| `serde` | 208 | 1,242,424 | 334,883 | 3,577 | 0 | 0 | 18 ms | **68 MB/s** |
| **Total** | **338** | **3,535,346** | **866,572** | **8,688** | **0** | **0** | **50 ms** | **66-70 MB/s** |

## `v0.0.22` → `v0.0.23` Re-Benchmark (Interleaved 3-Run A/B, `--release --opt 3`)

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), comparing **Blood `0.0.22` (`#22a8a91f`, store vintage `#97d9c993`)** on the pre-migration tree vs **Blood `0.0.23` (`#304e45c1`, store vintage `#ce5d0f30`)** on `feat/w13-b23-1` (`0e0b1c1c10`).

> **Contention note:** Host `loadavg` was `23.60-27.96` (up to 46 runnable threads across 12 logical CPUs from concurrent builds), so single-run absolute numbers are below the idle `v0.0.22` baseline above. Each toolchain ran **interleaved back-to-back** (3 iterations each) for an apples-to-apples `v0.0.22 → v0.0.23` comparison.

| Benchmark | `v0.0.22` Best (Intlv) | `v0.0.23` Best (Intlv) | `v0.0.23` Initial Single Run | Binary Size (`v22 → v23`) |
|---|---:|---:|---:|---|
| `quarz_lz4` raw (1 MiB × 100, enc / dec) | `10,354 / 11,314 MB/s` | **`13,790 / 16,287 MB/s`** (**+33% / +44%**) | `3,979 / 4,427 MB/s` | `198K → 229K` |
| `quarz_lz4` framed (1 MiB × 100, enc / dec) | `941 / 1,029 MB/s` | **`965 / 1,087 MB/s`** (**+2.6% / +5.6%**) | `283 / 285 MB/s` | - |
| `quarz_lz4` raw (64 KiB × 1000, enc / dec) | `16,940 / 14,531 MB/s` | **`15,962 / 23,118 MB/s`** (-5.8% / **+59%**) | `5,605 / 7,519 MB/s` | - |
| `quarz_lz4` framed (64 KiB × 1000, enc / dec) | `1,097 / 1,082 MB/s` | `1,091 / 1,106 MB/s` | `367 / 289 MB/s` | - |
| `quarz_hash` `xxh64` (64 MiB) | `14,293.6 MB/s` (med `6,438.4`) | `12,213.8 MB/s` (med `11,541.9`) | `2,631.1 MB/s` | `177K → 181K` |
| `quarz_hash` `fnv1a64` / `sha256` (64 MiB) | `1,172.9 / 277.1 MB/s` | `1,119.1 / 252.5 MB/s` | `316.0 / 85.5 MB/s` | - |
| `quarz_hash` `xxh64` (256 MiB) | `11,261.8 MB/s` | `5,853.5 MB/s` | `8,718.6 MB/s` | - |
| `quarz_hash` `fnv1a64` / `sha256` (256 MiB) | `982.1 / 183.6 MB/s` | `814.7 / 194.4 MB/s` | `742.7 / 220.7 MB/s` | - |
| `quarz_crc` (IEEE / CRC32C / Adler32 / SipHash24) | `1,832 / 2,033 / 3,778 / 2,190 MB/s` | `1,599 / 1,078 / 2,969 / 2,644 MB/s` | `2,322 / 2,345 / 4,112 / 2,947 MB/s` | `152K → 155K` |
| `quarz_semver` (200k iters, `hits=200000`) | `17.42M ops/s` (`11.48 ms`) | **`20.23M ops/s`** (`9.88 ms`, **+16%**) | **`22.01M ops/s`** (`9.08 ms`) | `175K → 202K` |
| `quarz_blake3` (`102400B × 200`) | `332.00 MB/s` | **`384.83 MB/s`** (**+16%**) | **`492.60 MB/s`** | `158K → 162K` |
| `quarz_zstd` structured `-3` (`200` iters) | `172 MB/s` | **`247 MB/s`** (**+44%**) | **`424 MB/s`** (`-19`: `470 MB/s`) | `202K → 238K` |
| `quarz_zstd` repetitive `-3` (`200` iters) | `972 MB/s` | `831 MB/s` | **`1,756 MB/s`** | - |

All checksums and self-checks matched bit-identically across `v0.0.22` and `v0.0.23` (`quarz_lz4` `ratio=245.45x`/`157.16x`, `quarz_hash` `chk=97cfc884bbfe5400`/`719a7c3ded561000`, `quarz_crc` `sink=4049325485056`, `quarz_blake3` `ok`, `quarz_zstd` `sink=12861600`/`36044800`).

## Wave 15: Every Nanosecond Counts + 100% Real Pure-Blood E2E Wiring (`v0.0.23`)

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23` (`#304e45c1`, store vintage `#ce5d0f30`)**, unified `--release --opt 3` binary (`quarz 0.1.0 (pure blood v0.0.23)`, `4.3 MB`).

### Unified CLI & LSP Benchmarks (Quiet Host, `loadavg 6.47`)

| Command / Benchmark | Target | Exact Measured Wave 15 Output |
|---|---|---|
| `quarz bench-toolchain` (`rust_lex`) | 11,316 B × 20 | **`827.2 MB/s`** (`min=0.01 ms`, `p50=0.01 ms`, `chk=8653034752770524288`) |
| `quarz bench-toolchain` (`quarz_rust_parser`) | 11,316 B × 20 | **`426.2 MB/s`** (`min=0.02 ms`, `p50=0.02 ms`, `chk=14795228493849143908`) |
| `quarz bench-toolchain` (`quarz_fmt`) | 11,316 B × 20 | **`289.7 MB/s`** (`min=0.03 ms`, `p50=0.03 ms`, `chk=1205167081229474468`) |
| `quarz bench-toolchain` (`quarz_lint_core`, 82 rules) | 11,316 B × 20 | **`247.2 MB/s`** (`min=0.04 ms`, `p50=0.04 ms`, `chk=6324040387027328576`) |
| `quarz fmt --check` | `ripgrep` (105f, 1.99 MB, 5 runs) | **`4.32 ms` min / `4.70 ms` median** (`423-460 MB/s`) |
| `quarz lint --json` (82 rules) | `ripgrep` (105f, 1.99 MB, 5 runs) | **`9.87 ms` min / `10.29 ms` median** (`193-201 MB/s`) |
| `quarz lsp bench` (12T) | `ripgrep` (105f, 5,201 sym) | cold **`24 ms`** (`24,768 µs`, RSS `54.2 MB` Δ), hover **`1.62 µs`** p50, def **`1.20 µs`** p50, comp **`10.18 µs`** p50, refs **`6.80 µs`** p50, inlayHint **`48.57 / 403.85 µs`** (p50/p99), docSym **`4.51 µs`** p50 |
| `quarz lsp bench` (12T) | `Alagaësia: World` (172f RO, 4,263 sym) | cold **`36 ms`** (`36,718 µs`, RSS `64.3 MB` Δ), hover **`1.33 µs`** p50, def **`0.59 µs`** (`590 ns`) p50, comp **`10.98 µs`** p50, refs **`1.94 µs`** p50, inlayHint **`79.27 / 171.64 µs`** (p50/p99), docSym **`2.88 µs`** p50 |
| `quarz daemon bench 200` (inproc) | 200 iters | cold `0.524 ms`, warm **`1.1 µs` p50** / `6.2 µs` p99, splice **`20.2 µs` p50** / `53.5 µs` p99 |
| `quarz fuzz` | 156 corpus cases × 5 tools | **156/156 passed** (`rust_lex`, `quarz_rust_parser`, `quarz_fmt`, `quarz_lint_core`, `quarz_rust_macros`) |

### Wave 15 Stream Kernel & Daemon Highlights (`--release --opt 3`, Paired Before → After)

| Package | Workload | Pre-W15 (`475b57d55a`) | Wave 15 | Speedup |
|---|---|---:|---:|---:|
| `quarz_hash` (`xxh64`) | 64 KiB × 4096 (256 MiB) | `14,109.8 MB/s` | **`18,777.1 MB/s`** | **1.33×** (AVX2 `ymm` auto-vec) |
| `quarz_hash` (`sha256`) | 64 KiB × 4096 (256 MiB) | `321.9 MB/s` | **`446.6 MB/s`** | **1.39×** |
| `quarz_blake3` | 100 KiB × 200 (1T) / 16 MiB (12T) | `630.7 / 1,327.6 MB/s` | **`912 / 1,576 MB/s`** | **1.45× / 1.19×** (`0 calls, 0 traps`) |
| `quarz_crc` | IEEE / CRC32C / Adler32 | `2,488 / 2,485 / 5,494 MB/s` | **`4,421 / 4,832 / 6,095 MB/s`** | **1.78× / 1.94× / 1.11×** |
| `quarz_zstd` | `-3` / `-19` / rep (65/65 `zstd v1.5.7` interop) | `375 / 600 / 2,020 MB/s` | **`716 / 1,160 / 13,100 MB/s`** | **1.91× / 1.93× / 6.49×** |
| `quarz_lz4` | 1 MiB / 64 KiB decode | `23.1 / 22.8 GB/s` | **`46.8 / 79.7 GB/s`** | **2.03× / 3.49×** |
| `quarz_semver` | `parse_version_span` (20M ops) | `40.9-47.3M ops/s` | **`181.2-191.4M ops/s`** | **4.0-4.7×** |
| `quarz_cas` | v1 get / v2-raw get / v2-zstd get | `903 / 238 / 240 MB/s` | **`3,356 / 511 / 534 MB/s`** | **3.72× / 2.15× / 2.23×** |
| `quarz_daemon_server` | `unix-socket` warm p50 / splice p50 | `14-16 µs / 162-193 µs` | **`7.6 µs / 65.1 µs`** | **2.0× / 2.5-3.0×** |

## Wave 16: RAM-Efficient LSP/Daemon + Workspaces + Crates.io Registry + CodeDB + PE64 (`v0.0.23`)

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23` (`#304e45c1`, store vintage `#ce5d0f30`)**, unified `--release --opt 3` binary (`quarz 0.1.0 (pure blood v0.0.23)`, `5.3 MB`, **1,033/1,033 native tests passing, 0 lint findings**).

| Command / Benchmark | Target | Wave 15 Baseline | Wave 16 Unified |
|---|---|---:|---:|
| `quarz lsp bench` (12T) | `Alagaësia: World` (175f RO, 4,335 sym) | VmRSS `67,676 kB` (`64.3 MB` Δ) | **VmRSS `19,504 kB` (`16.0 MB` Δ, -71.2%)**, **VmHWM `19,508 kB`**, cold **`34 ms`** |
| `quarz lsp bench` (12T, Stream 1) | `ripgrep` (105f, 5,201 sym) | VmRSS `55,380 kB` | **VmRSS `25,668 kB` (-53.7%)**, **VmHWM `25,668 kB`**, cold **`29 ms`** |
| `quarz mem-profile` | self (baseline driver) | - | **VmRSS `3,320 kB`**, **VmHWM `3,320 kB`**, `proc_macro_derives: 22` |
| `quarz plan --workspace` | `ripgrep` (RO, 10 crates) | - | **10-crate topological DAG** (`globset` → `grep-*` → `ignore` → `ripgrep`) |
| `quarz build --emit pe64` | `hello.rs` → `hello.exe` | - | **`2,048 B` validated PE32+ x86-64 Windows console executable** (3 sections) |
| `quarz fmt --check --json` | `Alagaësia: World` (175f RO) | - | **175 files checked**, `files_preserved: 0`, `files_changed: 4` |
| `quarz db import` / `query stats` | content-addressed BLAKE3 `.qcdb` | - | snapshot + item/edge graph verified |
| `quarz search cfg-if` | live `crates.io` RFC 2789 sparse client | - | live search + SHA-256 + pure-Blood gzip/tar unpack verified |

## Wave 17: Real Rust Compiler (74 Parity) + 0-Diff `fmt` + 105 Clippy Rules + Sub-13MB LSP + Master E2E Suite (`v0.0.23`)

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23` (`#304e45c1`, store vintage `#ce5d0f30`)**, unified `--release --opt 3` binary (`quarz 0.1.0 (pure blood v0.0.23)`, `5.8 MB`, **1,118/1,118 native tests passing, 0 lint findings, 50/50 master E2E suite passing**).

| Command / Benchmark | Target | Wave 16 Baseline | Wave 17 Unified |
|---|---|---:|---:|
| `quarz lsp bench` (12T, 25+ methods) | `Alagaësia: World` (175f RO, 4,335 sym) | VmRSS `19,504 kB` (`16.0 MB` Δ), cold `34 ms` | **VmRSS `12,696 kB` (`9.05 MB` Δ, -34.9% vs W16 / -81.2% vs W15)**, **VmHWM `12,700 kB`**, cold **`26 ms`**, `docSym` **`1.29 µs`** |
| `quarz fmt --check --json` | `Alagaësia: World` (175f RO) | `files_changed: 4` | **`files_checked: 175, files_changed: 0, files_preserved: 0`** (**0 diffs**) |
| `quarz lint --list` | built-in Clippy rules | `82` rules | **`105` rules** (`0` lint findings across workspace) |
| `quarz_blood_driver` parity suite | live x86-64 ELF64 == `quarz_wasm_vm` | `46` checks | **`74` live parity checks** (`Vec`, `String`, `Box`, `Option`/`Result`+`?`, `trait`, generic structs, capturing closures, `panic!`, virtual workspaces) |
| `quarz_codedb` (`Alagaësia: World` 175f RO) | Peak RSS | `15,216 kB` (`14.86 MB`) | **`8,044 kB` (`7.86 MB`, -47.1%)** + `git-import`/`git-diff` |
| `quarz e2e-test run` (`quarz_e2e_suite`) | live compiled `$HOME/.local/bin/quarz` | - | **`50/50 passed` (`0 failed`, `0 skipped`)** |

## Wave 18: Optimizing Codegen (`-O3`), 278 MB/s `fmt`, 130 Clippy Rules, Sub-11MB LSP & Quiet-Host Head-to-Head (`quarz` vs `cargo`/`rustc`/`rustfmt`/`clippy`)

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, quiet host (`loadavg 3.50`), unified `--release --opt 3` binary (`6.7 MB`, **1,219/1,219 native tests passing, 0 lint findings, 124/124 master E2E suite passing**), vs `rustc 1.95.0` / `cargo 1.95.0` / `rustfmt 1.9.0` / `cargo-clippy 0.1.95`.

| Benchmark | `quarz` (Wave 18) | Rust Toolchain (`1.95.0`) | Speedup / Delta |
|---|---|---|---|
| `fmt --check` `ripgrep` (105f, RO) | **`7.15 ms`** (`278.4 MB/s`, `5.00 MB` MaxRSS, **0 diffs**) | `rustfmt`: `480.09 ms` (`4.1 MB/s`, `67.4 MB`) | **67.2× faster**, **13.5× less RAM** |
| `fmt --check` `serde` (208f, RO) | **`5.71 ms`** (`217.7 MB/s`, `4.63 MB` MaxRSS, **0 diffs**) | `rustfmt`: `441.75 ms` (`2.8 MB/s`, `103.2 MB`) | **77.4× faster**, **22.3× less RAM** |
| `fmt --check` `Alagaësia: World` (175f, RO) | **`12.19 ms`** (`181.0 MB/s`, `4.75 MB` MaxRSS, **0 diffs**) | `rustfmt`: `1,180.39 ms` (`1.9 MB/s`, `80.5 MB`) | **96.8× faster**, **16.9× less RAM** |
| `lint` (130 rules) `ripgrep` / `serde` / `Alagaësia` | **`10.95` / `7.65` / `6.00 ms`** (`5.82-7.54 MB` MaxRSS) | standalone `cargo clippy`: `269.86 ms` cold / `53.81 ms` warm vs `quarz` **`1.05 ms`** | **257× cold / 51× warm** |
| Compile `fib(35)` (`--release` `-O3`) | **`5.85 ms`** (`5.91 MB` MaxRSS, **`1.1 KB`** bin, `49.44 ms` run) | `rustc -O`: `120.82 ms` (`144.7 MB`, `531.9 KB`, `18.97 ms`) | **20.7× faster compile**, **483× smaller bin** |
| Compile `sieve(100_000)` (`--release` `-O3`) | **`5.75 ms`** (**`1.3 KB`** bin, **`1.48 ms` run**) | `rustc -O`: `142.69 ms` (`532.2 KB`, `1.37 ms` run) | **24.8× faster compile**, **within 8% of LLVM run** |
| Compile `vec_sum(1_000_000)` (`--release` `-O3`) | **`9.81 ms`** (**`1.1 KB`** bin, `9.11 ms` run) | `rustc -O`: `143.14 ms` (`532.2 KB`, `4.75 ms` run) | **14.6× faster compile**, **483× smaller bin** |
| 3-crate virtual workspace `build` (`exit=49`) | **`24.48 ms`** (`6.48 MB` MaxRSS, **`4.4 KB`** bin) | `cargo build --offline`: `256.03 ms` cold / `19.91 ms` warm (`544.3 KB`) | **10.5× faster cold**, **124× smaller bin** |
| `lsp bench` `ripgrep` (105f, 12T, 30+ methods) | **cold `13 ms`**, **`VmRSS 10,972 kB` (`7.13 MB` Δ)**, def **`970 ns`** | - | Sub-11MB RSS, sub-1µs def |
| `lsp bench` `Alagaësia: World` (175f RO, 12T) | **cold `20 ms`**, **`VmRSS 11,664 kB` (`7.89 MB` Δ)**, def **`520 ns`** | - | **-82.8% RAM vs W15** |
| `doc` `ripgrep` / `Alagaësia: World` (RO) | **`21 ms` (`6.49 MB`)** / **`27 ms` (`5.68 MB`)** | - | Streaming HTML + search index |
| `daemon bench 200` (inproc) | cold `0.542 ms`, **warm `1.0 µs` p50**, splice `33.8 µs` | - | - |

## Wave 19: Fast `-O3` + 10 New Ecosystem Submodules + 5 Real-World Rust Codebases + 217/217 E2E (`v0.0.23`)

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, quiet host (`loadavg 3.11`), unified `--release --opt 3` binary (`7.9 MB`, **1,379/1,379 native tests passing, 0 lint findings, 217/217 master E2E suite passing**), vs `rustc 1.95.0` / `cargo 1.95.0`.

| Benchmark | `quarz` (Wave 19) | Rust Toolchain (`1.95.0`) | Delta / Speedup |
|---|---|---|---|
| `fib(35)` (`--release` `-O3`) | **`6.66 ms` compile**, **`1.0 KB`** bin, **`31.19 ms` run** (1.59× faster than W18) | `rustc -O`: `124.86 ms`, `531.9 KB`, `19.89 ms` | **18.7× faster compile**, **532× smaller bin** |
| `sieve(100_000)` (`--release` `-O3`) | **`6.16 ms` compile**, **`1.4 KB`** bin, **`1.90 ms` run** | `rustc -O`: `147.53 ms`, `532.2 KB`, `1.71 ms` | **23.9× faster compile**, within 11% of LLVM |
| 5 Real-World Rust Codebases (`itoa`, `fastrand`, `fnv+crc32`, `hex+rle`, `mini_ecs`) | **`6.40-7.49 ms`** (`6.45-6.91 MB` MaxRSS, **`1.1-3.1 KB`** bins, **5/5 bit-exact stdout**) | `cargo --release`: **`199.8-236.8 ms` cold** / **`19.1-20.3 ms` warm** (`144-156 MB`, `532 KB`) | **27-33× faster than cold `cargo`**, **2.6-3.1× faster than warm `cargo`** |
| `quarz udeps --json` (`ripgrep` / `Alagaësia`) | **`5.75 ms` (`5.02 MB`)** / **`8.19 ms` (`4.81 MB`)** | - | `0` unused across both workspaces |
| `quarz loc --json` (`ripgrep` / `Alagaësia`) | **`8.03 ms` (`4.74 MB`)** / **`13.82 ms` (`4.73 MB`)** | - | Full language/comment/blank breakdown |
| `quarz bloat` / `expand` / `deny check` | **`5.08 ms`** (`7.9 MB` ELF64) / **`2.15 ms`** / **`1.50 ms`** | - | `4.5-11.7 MB` MaxRSS |
| `quarz lsp bench` (12T, 35+ methods) | `ripgrep` **13 ms / `9.74 MB` RSS** (`6.35 MB` Δ); `Alagaësia` **19 ms / `10.69 MB` RSS** (`7.24 MB` Δ, **`510 ns` def**) | - | Sub-10MB total RSS on `ripgrep` |

## Wave 20: AVX2 `-O3` Beating `rustc -O` + 200 Clippy Rules + 317 MB/s `fmt` + 45-Method LSP + 7 New Submodules (`294/294` E2E)

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, quiet host, unified `--release --opt 3` binary (`9.0 MB`, **1,510/1,510 native tests passing, 0 lint findings, 294/294 master E2E suite passing**), vs `rustc 1.95.0` / `rustfmt 1.9.0`.

| Benchmark | `quarz` (Wave 20) | Rust Toolchain (`1.95.0`) | Delta / Speedup |
|---|---|---|---|
| `fib(35)` (`-O3` TCO/TRE, med of 5) | **`20.37 ms` run**, **`8.73 ms` compile**, **`6.78 MB` RSS**, **`1,072 B` bin** | `rustc -O`: `21.30 ms` run, `126.34 ms` compile, `144.6 MB` RSS, `544.7 KB` bin | **1.05× faster run**, **14.5× faster compile**, **508× smaller bin** |
| `vec_sum(1_000_000)` (`-O3` AVX2 `vpaddq ymm`, med of 5) | **`6.18 ms` run**, **`8.78 ms` compile**, **`6.72 MB` RSS**, **`1,376 B` bin** | `rustc -O`: `7.19 ms` run, `153.35 ms` compile, `155.3 MB` RSS, `545.0 KB` bin | **1.16× faster run**, **17.5× faster compile**, **396× smaller bin** |
| `sieve(100_000)` (`-O3`, med of 5) | **`3.31 ms` run**, **`8.90 ms` compile**, **`6.57 MB` RSS**, **`1,392 B` bin** | `rustc -O`: `3.02 ms` run, `149.84 ms` compile, `156.2 MB` RSS, `545.0 KB` bin | **16.8× faster compile**, **391× smaller bin**, within 9% of LLVM |
| `fmt --check` 488 RO files (`ripgrep` / `serde` / `Alagaësia`) | **`9.82` / `8.59` / `15.91 ms`** (`4.89-5.17 MB`, **0/488 diffs**); `bench 1024`: **`316.85 MB/s`** | `rustfmt --edition 2024 --check`: `469.85` / `452.69` / `1,327.26 ms` (`66.5-102.7 MB`) | **47.8-83.4× faster**, **12.9-21.0× less RAM** |
| `lint` (**200 Clippy rules**) | `bench 500`: **`126.9 MB/s`**; `ripgrep` **`14.33 ms`**, `serde` **`10.42 ms`**, `Alagaësia` **`22.60 ms`** | - | +45 new rules (`155 -> 200`), 0 lint findings |
| 7 New W20 Submodules (`msrv`, `license`, `fix`, `semver`, `profile`, `asm`, `release`) | `msrv` `10.6-12.9 ms`, `license` `3.2-87.9 ms`, `fix --dry-run` `20.6-25.6 ms`, `semver` `17.7 ms`, `profile` `7.1 ms`, `asm` `3.5 ms` (AVX2 `vpaddq`), `release --dry-run` `9.2 ms` | - | `4.16-9.22 MB` MaxRSS |
| `lsp bench` (**45 methods**, 12T) | `ripgrep` **cold `12.8 ms`**, `didChange` **`129.97 µs`**, **`10.28 MB` RSS** (`6.61 MB` Δ); `Alagaësia` **cold `20.5 ms`**, `didChange` **`217.72 µs`**, **`10.84 MB` RSS** (`550 ns` def) | - | 6.8-8.9× faster `didChange` |
| `daemon bench-pipe 2000 16` + `stats --json` | **pipe p50 `1.5 µs`**, **p99 `1.8 µs`**, `cold 0.603 ms`, `stats --json` verified | - | Sub-2µs pipelined RPC |

## Wave 21: Native `f64` SSE2/WASM + Bevy 3D Physics + 4-for-4 vs `rustc -O` + 240 Clippy Rules + 53-Method LSP (`390/390` E2E)

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, quiet host, unified `--release --opt 3` binary (`9.8 MB`, **1,642/1,642 native tests passing, 0 lint findings, 390/390 master E2E suite passing**), vs `rustc 1.95.0` / `cargo 1.95.0` / `rustfmt 1.9.0`.

| Benchmark | `quarz` (Wave 21) | Rust Toolchain (`1.95.0`) | Delta / Speedup |
|---|---|---|---|
| `fib(35)` (`-O3` TCO/TRE, `bench-cmp` 5 runs) | **`17.92 ms` run**, **`10.09 ms` compile**, **`7.04 MB` RSS**, **`1,072 B` bin** | `rustc -O`: `18.89 ms` run, `127.16 ms` compile, `144.5 MB` RSS, `544.7 KB` bin | **1.05× faster run**, **12.6× faster compile**, **508× smaller bin** |
| `sieve(100_000)` (`-O3` broadened, `bench-cmp` 5 runs) | **`0.728 ms` run**, **`11.04 ms` compile**, **`6.89 MB` RSS**, **`1,504 B` bin** | `rustc -O`: `1.192 ms` run, `153.71 ms` compile, `155.8 MB` RSS, `545.0 KB` bin | **1.64× faster run**, **13.9× faster compile**, **362× smaller bin** |
| `vec_sum(1_000_000)` (`-O3` AVX2 `vpaddq ymm`, 5 runs) | **`4.048 ms` run**, **`15.03 ms` compile**, **`6.96 MB` RSS**, **`1,376 B` bin** | `rustc -O`: `5.059 ms` run, `145.11 ms` compile, `155.1 MB` RSS, `545.0 KB` bin | **1.25× faster run**, **9.7× faster compile**, **396× smaller bin** |
| **Bevy 3D `f64` Physics** (`Vec3`/`Transform`/`Velocity`, `#[derive]`, `#[cfg(feature="gravity")]`, 10k ticks) | **`0.243 ms` run**, **`10.40 ms` compile**, **`8.23 MB` RSS**, **`5,680 B` bin** | `rustc -O`: `0.598 ms` run, `173.69 ms` (`152.3 MB`); `cargo -r`: **`247.76 ms` cold** / **`22.08 ms` warm** (`571.9 KB`) | **2.46× faster run**, **23.8× cold `cargo`**, **2.12× warm `cargo`**, **101× smaller bin** |
| `fmt` (`rustfmt.toml`, 0/488 RO diffs) | `ripgrep` **`10.97 ms`**, `serde` **`8.75 ms`**, `Alagaësia` **`15.13 ms`**; `bench 1024`: **`312.80 MB/s`** | - | **0/488 RO diffs** |
| `lint` (**240 Clippy rules** + `clippy.toml`) | `bench 500`: **`114.0 MB/s`**; `ripgrep` **`14.14 ms`**, `serde` **`11.24 ms`**, `Alagaësia` **`21.58 ms`** | - | +40 rules (`200 -> 240`), 0 lint findings |
| `audit_pro` / `task` / `package` / `db stats` | `audit Alagaësia` (`576` pkgs) **`4.35 ms`** (`6.47 MB`); `task` **`5.79 ms`**; `package` **`4.37/8.43 ms`**; `db stats` **`16.16 ms`** (**`4.24 MB`** RSS) | - | `<4.5 MB` RSS `db stats` |
| `lsp bench` (**53 methods**, 12T) | `ripgrep` **cold `13.9 ms`**, `didChange` **`115.23 µs`**, **`9.73 MB` RSS** (`6.05 MB` Δ); `Alagaësia` **cold `21.1 ms`**, `didChange` **`199.56 µs`**, **`10.71 MB` RSS** (`560 ns` def) | - | **Sub-10MB RSS** on `ripgrep`, +8 LSP methods |
| `daemon bench-pipe 2000 16` | **pipe p50 `1.4 µs`**, **p99 `2.2 µs`**, `warm p50 7.3 µs` | - | Sub-1.5µs pipelined RPC |

## Wave 22: Standalone CLI Apps (`mini_wc`/`mini_grep`), 280 Clippy Rules, 58-Method LSP, ARM64 ELF64, `deadcode`/`sbom`/`ws`/`db grep` (`501/501` E2E)

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, quiet host, unified `--release --opt 3` binary (`10 MB`, **1,759/1,759 native tests passing, 0 lint findings, 501/501 master E2E suite passing**), vs `rustc 1.95.0` / `cargo 1.95.0`.

| Benchmark | `quarz` (Wave 22) | Rust Toolchain (`1.95.0`) | Delta / Speedup |
|---|---|---|---|
| **`mini_wc`** (10,000-line file, `args`+`fs`+`HashSet`, bit-exact stdout) | **`9.31 ms` compile**, **`7.98 MB` RSS**, **`6,016 B` bin**, `6.87 ms` run | `cargo -r`: **`340.46 ms` cold** / **`22.39 ms` warm** (`181.9 MB`, `562.3 KB`); `rustc -O`: `247.04 ms` | **36.6× cold `cargo`**, **2.41× warm `cargo`**, **93.5× smaller bin** |
| **`mini_grep`** (10,000-line file, `args`+`fs`+`BTreeMap`+`exit`, bit-exact) | **`8.88 ms` compile**, **`8.16 MB` RSS**, **`5,936 B` bin**, `3.30 ms` run | `cargo -r`: **`369.72 ms` cold** / **`23.12 ms` warm** (`181.1 MB`, `564.0 KB`); `rustc -O`: `264.79 ms` | **41.6× cold `cargo`**, **2.60× warm `cargo`**, **95.0× smaller bin** |
| `quarz deadcode --json` (`Alagaësia` / `ripgrep` / `serde`) | **`14.97` / `10.71` / `10.47 ms`** (`4.96-5.20 MB` RSS) | - | Whole-workspace unused symbol scan |
| `quarz sbom` CycloneDX 1.5 / SPDX 2.3 (`Alagaësia` 576 pkgs / `ripgrep`) | **`6.10 / 6.98 ms`** (`Alagaësia`); **`3.73 / 3.93 ms`** (`ripgrep`) | - | Full SBOM generation in `<7 ms` |
| `quarz ws` (`list --json` / `graph --mermaid`) & `db grep` | `ws`: **`6.86-10.92 ms`**; `db grep` `Alagaësia`: **`21.28 ms`** (`4.90 MB`, 331 hits) | - | Monorepo orchestration + snapshot grep |
| `lint` (**280 Clippy rules**) & `fmt` (`reorder_imports`, 0/488 RO diffs) | `lint bench 500`: **`121.6 MB/s`** (`96 ms`); `fmt bench 1024`: **`319.49 MB/s`** (**0/488 RO diffs**) | - | +40 Clippy rules (`240 -> 280`), faster than W21 |
| `build --target aarch64-unknown-linux-gnu` (`EM_AARCH64`) | **`8.53 ms` compile**, **`4,324 B`** valid ARM64 ELF64 + pure-Blood simulator | - | 4 native targets (`x86-64`, `AArch64`, `PE64`, `WASM`) |
| `lsp bench` (**58 methods**, 12T) | `ripgrep` **cold `12.5 ms`**, `comp` **`21.39 µs`**, `didChange` **`110.70 µs`**, **`9.91 MB` RSS**; `Alagaësia` **cold `19.0 ms`**, `comp` **`23.86 µs`**, `def` **`500 ns`** | - | **Sub-10MB RSS** on `ripgrep`, `comp <25 µs` |
| `daemon bench-pipe 2000 16` (`--persist-dir` LZ4+BLAKE3) | **pipe p50 `1.6 µs`**, **p99 `1.9 µs`**, `cold 1.279 ms` | - | Persistent warm workspace cache |

## Wave 23: 3-File Multi-Module Crate, 300 Clippy Rules, 359 MB/s `fmt`, 62-Method LSP + SSR, `complexity`/`hack`/`info`/`fuzz_pro`/`db log` (`606/606` E2E)

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, quiet host, unified `--release --opt 3` binary (`11 MB`, **1,870/1,870 native tests passing, 0 lint findings, 606/606 master E2E suite passing**), vs `rustc 1.95.0` / `cargo 1.95.0`.

| Benchmark | `quarz` (Wave 23) | Rust Toolchain (`1.95.0`) | Delta / Speedup |
|---|---|---|---|
| **3-File Rust INI Crate** (`main.rs`+`lexer.rs`+`parser.rs`, 1k entries) | **`9.70 ms` compile**, **`8.20 MB` RSS**, **`8,312 B` bin**, **`0.360 ms` run** | `cargo -r`: **`375.75 ms` cold** / **`21.13 ms` warm** (`183.2 MB`, `560.2 KB`); `rustc -O`: `410.81 ms`, `0.594 ms` run | **1.65× faster run**, **38.7× cold `cargo`**, **2.18× warm `cargo`**, **67.4× smaller bin** |
| **`fmt bench 1024`** & 488 RO `--check` | **`359.37 MB/s`** (`27 ms`); `8.40-16.22 ms` (**0/488 RO diffs**) | - | **Peak (`359.4 MB/s`)** |
| **`lint` (300 Clippy Rules)** | `bench 500`: **`124.3 MB/s`** (`94 ms`); RO: `11.23-24.38 ms` | - | **300-rule milestone**, faster than W22 |
| `complexity` / `hack` / `fuzz 5000` / `db log` | `complexity` **`10.2-12.7 ms`**; `hack` **`6.7-10.3 ms`**; `fuzz --target all --runs 5000` **`63.5 ms`** (`202` features, **`0` crashes**); `db log` **`19.6 ms`** | - | Full coverage-guided pure-Blood fuzzer |
| `lsp bench` (**62 methods** + SSR, 12T) | `ripgrep` **cold `13.6 ms`**, `comp` **`21.18 µs`**, `didChange` **`116.62 µs`**, **`10.09 MB` RSS**; `Alagaësia` **cold `22.4 ms`**, `def` **`820 ns`**, **`10.80 MB` RSS** | - | +4 LSP methods (`58 -> 62`) + `rust-analyzer/ssr` |
| `daemon bench-pipe 2000 16` + `stats --json` | **pipe p50 `1.6 µs`**, **p99 `3.4 µs`**, `persisted_reloads` metric live | - | Persistent warm reload telemetry |

## Wave 24: Pure-Blood Dynamic ELF64 (`libc`/`libm`), Live `build.rs` + `$OUT_DIR`, `quarz_resolve`, `core`/`std` Completeness & Crates.io Scoreboard (`626/626` E2E)

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, quiet host, unified `--release --opt 3` binary (`12 MB`, **1,987/1,987 native tests passing, 0 lint findings, 626/626 master E2E suite passing**), vs `rustc 1.95.0`.

| Benchmark | `quarz` (Wave 24) | Rust Toolchain (`1.95.0`) | Delta / Speedup |
|---|---|---|---|
| **Dynamic ELF64 `libm.so.6`** (`sin`/`cos`/`pow` × 10k, bit-exact `149.925989`, pure-Blood linker) | **`14.86 ms` compile**, **`19.9 MB` RSS**, **`8,464 B` bin**, **`0.836 ms` med run** | `rustc -O`: `131.86 ms` compile, `145.4 MB` RSS, `571.9 KB` bin, `0.936 ms` med run | **1.12× faster run**, **8.9× faster compile**, **7.3× less RAM**, **67.6× smaller bin** |
| **Unmodified Crates.io Scoreboard** (12 live crates, `quarz scoreboard`) | **FETCH `12/12`**, **LINT `12/12`**, **FMT `6/12`**, **CHECK `1/12`** (`cfg-if`), **NATIVE_BUILD `0/12`** | - | Baseline recorded in `docs/CRATES_IO_SCOREBOARD.md` |

## Wave 25: 12/12 Crates.io `CHECK`, 10/12 `FMT`, 379 MB/s `fmt`, 2,074 Native Tests & `678/678` E2E

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, quiet host, unified `--release --opt 3` binary (`12 MB`, **2,074/2,074 native tests passing, 0 lint findings, 678/678 master E2E suite passing**).

| Benchmark | `quarz` (Wave 25) | Wave 24 Baseline | Delta / Milestone |
|---|---|---|---|
| **Unmodified Crates.io Scoreboard** (`quarz scoreboard --check-rustfmt --verify-rustc`) | **FETCH `12/12`**, **CHECK `12/12`**, **LINT `12/12`**, **FMT `10/12`** (`+1 UPSTREAM_UNFMT`, `1 FMT_MISMATCH`), **NATIVE_BUILD `0/12`** | FETCH `12/12`, CHECK `1/12`, LINT `12/12`, FMT `6/12`, NATIVE_BUILD `0/12` | **`CHECK +11 (100%)`**, **`FMT +4` (`11/12` rustfmt-agreeing)** |
| **`fmt bench 1024`** & 488 RO `--check` | **`379.15 MB/s`** (`26 ms`); **`0/488` RO diffs** (`Alagaësia: World` 175f, `ripgrep` 105f, `serde` 208f) | `359.37 MB/s` (`27 ms`); `0/488` RO diffs | **Peak (`379.15 MB/s`, +5.5%)** |
| **`lint --bench 500`** (300 Clippy Rules) | **`121.5 MB/s`** (`96 ms`, `280,000` findings, `72,000` autofixes) | `124.3 MB/s` (`94 ms`) | 12/12 unmodified crates.io `PASS` |
| **Test & E2E Suites** | **`2,074/2,074` native tests**; **`678/678` live E2E**; **`0` lint findings** | `1,987/1,987` native; `626/626` E2E | **2,000+ native test milestone (+87 tests, +52 E2E)** |

## Wave 26: First Live Unmodified Crates.io `NATIVE_BUILD` + `RUN_PARITY` (`cfg-if 1.0.0`, `23.2×` Faster / `118.1×` Smaller), `0 FMT_MISMATCH`, `12/12 RUSTC_ORACLE`, 2,148 Tests & `734/734` E2E

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, quiet host, unified `--release --opt 3` binary (`13 MB`, **2,148/2,148 native tests passing, 0 lint findings, 734/734 master E2E suite passing**).

| Benchmark | `quarz` (Wave 26) | `rustc 1.95.0` / Wave 25 | Delta / Milestone |
|---|---|---|---|
| **Live Unmodified `cfg-if 1.0.0`** (`NATIVE_BUILD` + `RUN_PARITY`) | **`6 ms` build**, **`4,616 B` ELF64**, **`PASS`** (`PARITY_OK:cfg-if:unix_branch:64`) | `rustc 1.95.0`: `139 ms` build, `545,200 B` bin | **`23.2×` faster compile**, **`118.1×` smaller binary**, **100% bit-exact parity** |
| **Unmodified Crates.io Scoreboard** (`quarz scoreboard --check-rustfmt --verify-rustc`) | **FETCH `12/12`**, **CHECK `12/12`**, **LINT `12/12`**, **FMT `10/12`** (**`0 FMT_MISMATCH`**, `2 UPSTREAM_UNFMT`), **NATIVE_BUILD `1/12`**, **RUN_PARITY `1/12`**, **RUSTC_ORACLE `12/12`** | W25: `0/12` BUILD, `0/12` PARITY, `1 FMT_MISMATCH`, `3/12` ORACLE | **First full green crates.io crate + `0 FMT_MISMATCH` + `12/12` oracle** |
| **`fmt bench 1024`** & 488 RO `--check` | **`362.91 MB/s`** (`27 ms`); **`0/488` RO diffs** (`Alagaësia` 175f, `ripgrep` 105f, `serde` 208f) | `379.15 MB/s`; `0/488` RO diffs | `0` diffs across 488 RO files + `0` `FMT_MISMATCH` on 12 crates |
| **`lint --bench 500`** (300 Clippy Rules) | **`124.6 MB/s`** (`94 ms`, `280,000` findings, `72,000` autofixes) | `121.5 MB/s` (`96 ms`) | **+2.5% faster**, `12/12` crates.io `PASS` |
| **Test & E2E Suites** | **`2,148/2,148` native tests**; **`734/734` live E2E**; **`0` lint findings** | `2,074/2,074` native; `678/678` E2E | **+74 native tests, +56 live E2E** |

## Wave 27: 4/12 Live Unmodified Crates.io `NATIVE_BUILD` + `RUN_PARITY` (`cfg-if`, `fnv`, `adler2`, `unicode-ident` - `16.30×` Mean Speedup / `76.38×` Smaller), 2,185 Tests & `790/790` E2E

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, quiet host, unified `--release --opt 3` binary (`13 MB`, **2,185/2,185 native tests passing, 0 lint findings, 790/790 master E2E suite passing**).

| Benchmark | `quarz` (Wave 27) | `rustc 1.95.0` / Wave 26 | Delta / Milestone |
|---|---|---|---|
| **4 Live Unmodified Crates.io Crates** (`cfg-if 1.0.0`, `fnv 1.0.7`, `adler2 2.0.0`, `unicode-ident 1.0.18`) | **`49 ms` total build** (`6`/`8`/`9`/`26 ms`), **`4.6-27.0 KB` ELF64**, **`4/4 RUN_PARITY: PASS`** | `rustc 1.95.0`: `603 ms` total (`136`/`147`/`163`/`157 ms`), `545-559 KB` bins | **`16.30×` mean speedup (`22.7×` peak)**, **`76.38×` mean smaller (`118.1×` peak)**, **100% bit-exact** |
| **Unmodified Crates.io Scoreboard** (`quarz scoreboard --check-rustfmt --verify-rustc`) | **FETCH `12/12`**, **CHECK `12/12`**, **LINT `12/12`**, **FMT `10/12`** (**`0 FMT_MISMATCH`**), **NATIVE_BUILD `4/12`**, **RUN_PARITY `4/12`**, **RUSTC_ORACLE `12/12`** | W26: `1/12` BUILD, `1/12` PARITY | **`+3` live crates (incl. first Tier-2 crate `unicode-ident`)** |
| **`fmt bench 1024`** & 488 RO `--check` | **`369.16 MB/s`** (`27 ms`); **`0/488` RO diffs** (`Alagaësia` 175f, `ripgrep` 105f, `serde` 208f) | `362.91 MB/s`; `0/488` RO diffs | **+1.7% faster**, `0` diffs on 488 RO files |
| **`lint --bench 500`** (300 Clippy Rules) | **`128.4 MB/s`** (`91 ms`, `280,000` findings, `72,000` autofixes) | `124.6 MB/s` (`94 ms`) | **New peak `128.4 MB/s` (+3.0%)** |
| **Test & E2E Suites** | **`2,185/2,185` native tests**; **`790/790` live E2E**; **`0` lint findings** | `2,148/2,148` native; `734/734` E2E | **+37 native tests, +56 live E2E** |

## Wave 28: 2,216 Native Tests, `854/854` E2E, `17.62×` Mean Speedup on 4/12 Live Green Crates & 18-Crate `--extended` Scoreboard (`18/18 RUSTC_ORACLE`)

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, quiet host, unified `--release --opt 3` binary (`13 MB`, **2,216/2,216 native tests passing, 0 lint findings, 854/854 master E2E suite passing**).

| Benchmark | `quarz` (Wave 28) | `rustc 1.95.0` / Wave 27 | Delta / Milestone |
|---|---|---|---|
| **4 Live Unmodified Crates.io Crates** (`cfg-if`, `fnv`, `adler2`, `unicode-ident`) | **`42 ms` total build** (`6`/`7`/`9`/`20 ms`), **`4.6-27.0 KB` ELF64**, **`4/4 RUN_PARITY: PASS`** | `rustc 1.95.0`: `615 ms` total (`138`/`144`/`168`/`165 ms`), `545-559 KB` bins | **`17.62×` mean speedup (`23.0×` peak)**, **`76.38×` mean smaller (`118.1×` peak)** |
| **Extended 18-Crate Scoreboard** (`--extended --check-rustfmt --verify-rustc`) | **FETCH `18/18`**, **CHECK `17/18`**, **LINT `18/18`**, **FMT `15/18`**, **NATIVE_BUILD `4/18`**, **RUN_PARITY `4/18`**, **RUSTC_ORACLE `18/18`** | New in Wave 28 (6 Tier-4 ecosystem crates) | **100% `18/18` `rustc` oracle + `17/18` `CHECK` + `18/18` `LINT`** |
| **`fmt bench 1024`** & 488 RO `--check` | **`353.33 MB/s`** (`28 ms`); **`0/488` RO diffs** (`Alagaësia` 175f, `ripgrep` 105f, `serde` 208f) | `369.16 MB/s`; `0/488` RO diffs | `0/488` RO diffs + `0` canonical `FMT_MISMATCH` |
| **`lint --bench 500`** (300 Clippy Rules) | **`125.7 MB/s`** (`93 ms`, `280,000` findings, `72,000` autofixes) | `128.4 MB/s` (`91 ms`) | `18/18` extended crates.io `PASS` |
| **Test & E2E Suites** | **`2,216/2,216` native tests**; **`854/854` live E2E**; **`0` lint findings** | `2,185/2,185` native; `790/790` E2E | **2,200+ native test milestone (+31 tests, +64 E2E)** |

## Wave 29: `18/18` `CHECK` + `0 FMT_MISMATCH` Across 18 Crates, `5/12` (`6/18`) Live `NATIVE_BUILD` (`18.09x` / `82.95x`), 2,252 Tests & `918/918` E2E

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, quiet host, unified `--release --opt 3` binary (`13 MB`, **2,252/2,252 native tests passing, 0 lint findings, 918/918 master E2E suite passing**).

| Benchmark | `quarz` (Wave 29) | `rustc 1.95.0` / Wave 28 | Delta / Milestone |
|---|---|---|---|
| **Canonical 12-Crate Scoreboard** (`5/12` `NATIVE_BUILD`, `4/12` `RUN_PARITY`) | **`55 ms` total build** (`6`/`7`/`10`/`22`/`10 ms`), **`4.6-27.0 KB` ELF64**, `once_cell 1.21.3` (`10/214 ms`, `21.4x`) | `rustc 1.95.0`: `854 ms` total, `545-559 KB` bins | **`18.09x` mean speedup**, **`82.95x` mean smaller** |
| **Extended 18-Crate Scoreboard** (`--extended --check-rustfmt --verify-rustc`) | **FETCH `18/18`**, **CHECK `18/18`**, **LINT `18/18`**, **FMT `16/18` (`0 FMT_MISMATCH`)**, **NATIVE_BUILD `6/18`** (`+byteorder` `30/213 ms`, `7.1x`), **RUSTC_ORACLE `18/18`** | W28: `17/18` CHECK, `1 FMT_MISMATCH`, `4/18` BUILD | **100% CHECK/LINT/ORACLE + `0` `FMT_MISMATCH` across all 18 crates** |
| **`fmt bench 1024`** & 488 RO `--check` | **`356.60 MB/s`** (`28 ms`); **`0/488` RO diffs** | `353.33 MB/s`; `0/488` RO diffs | `0/488` RO diffs + `0` `FMT_MISMATCH` on 18 crates |
| **`lint --bench 500`** (300 Clippy Rules) | **`117.5 MB/s`** (`99 ms`, `280,000` findings, `72,000` autofixes) | `125.7 MB/s` (`93 ms`) | `18/18` extended crates.io `PASS` |
| **Test & E2E Suites** | **`2,252/2,252` native tests**; **`918/918` live E2E**; **`0` lint findings** | `2,216/2,216` native; `854/854` E2E | **900+ E2E milestone (+36 tests, +64 E2E)** |

## Wave 30: `6/12` Canonical (`7/18` Extended) Full-Green Live `RUN_PARITY` (`17.04x` / `81.49x`), 6 Real-Compiler Engine Packages & `2,352/2,352` Native Tests

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, quiet host, unified `--release --opt 3` binary (`13 MB`, **2,352/2,352 native tests passing, 0 lint findings, 918/918 master E2E suite passing**).

| Benchmark | `quarz` (Wave 30) | `rustc 1.95.0` / Wave 29 | Delta / Milestone |
|---|---|---|---|
| **Canonical 12-Crate Scoreboard** (`6/12` `NATIVE_BUILD`, `6/12` `RUN_PARITY`) | **`70 ms` total build** (`6`/`8`/`9`/`17`/`20`/`10 ms`), **`4.6-27.0 KB` ELF64**, **`6/6 RUN_PARITY: PASS`** (`+bitflags`, `+once_cell`) | `rustc 1.95.0`: `1,061 ms` total, `545-559 KB` bins | **`17.04x` mean speedup (`22.8x` peak)**, **`81.49x` mean smaller (`118.1x` peak)** |
| **Extended 18-Crate Scoreboard** (`--extended --check-rustfmt --verify-rustc`) | **FETCH `18/18`**, **CHECK `18/18`**, **LINT `18/18`**, **FMT `16/18` (`0 FMT_MISMATCH`)**, **`NATIVE_BUILD 7/18`**, **`RUN_PARITY 7/18`** (`+byteorder` `32/214 ms`, `6.7x`), **RUSTC_ORACLE `18/18`** | W29: `6/18` BUILD, `4/18` PARITY | **`+3` full-green `RUN_PARITY` crates (`15.77x` mean speedup, `71.50x` smaller)** |
| **`fmt bench 1024`** & 488 RO `--check` | **`348.61 MB/s`** (`28 ms`); **`0/488` RO diffs** (`753 ms`) | `356.60 MB/s`; `0/488` RO diffs | `0/488` RO diffs + `0` `FMT_MISMATCH` on 18 crates |
| **`lint --bench 500`** (300 Clippy Rules) | **`125.6 MB/s`** (`93 ms`, `280,000` findings, `72,000` autofixes) | `117.5 MB/s` (`99 ms`) | **+6.9% faster**, `18/18` extended crates.io `PASS` |
| **Test & E2E Suites** | **`2,352/2,352` native tests**; **`918/918` live E2E**; **`0` lint findings** | `2,252/2,252` native; `918/918` E2E | **+100 native tests across 6 new real-compiler engine packages** |

## Wave 31: `quarz_workspace_builder` + Zero-String-Rewrite `quarz_mir_codegen` + Distro-Agnostic Dynamic ELF64 + `quarz_bevy_probe` (`10/11` Bevy Check) & `2,387/2,387` Native Tests

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, quiet host, unified `--release --opt 3` binary (`14 MB`, **2,387/2,387 native tests passing, 0 lint findings, 918/918 master E2E suite passing**).

| Benchmark | `quarz` (Wave 31) | `rustc 1.95.0` / Wave 30 | Delta / Milestone |
|---|---|---|---|
| **Canonical 12-Crate Scoreboard** (`6/12` `NATIVE_BUILD`, `6/12` `RUN_PARITY`) | **`74 ms` total build** (`7`/`8`/`10`/`19`/`21`/`9 ms`), **`4.6-27.0 KB` ELF64**, **`6/6 RUN_PARITY: PASS`** | `rustc 1.95.0`: `1,058 ms` total, `545-559 KB` bins | **`16.21x` mean speedup (`22.4x` peak)**, **`81.49x` mean smaller (`118.1x` peak)** |
| **Extended 18-Crate Scoreboard** (`--extended --check-rustfmt --verify-rustc`) | **FETCH `18/18`**, **CHECK `18/18`**, **LINT `18/18`**, **FMT `16/18` (`0 FMT_MISMATCH`)**, **`NATIVE_BUILD 7/18`**, **`RUN_PARITY 7/18`**, **RUSTC_ORACLE `18/18`** | W30: `7/18` BUILD, `7/18` PARITY | **`14.53x` mean speedup, `71.50x` smaller** + 6 target crates advanced |
| **`fmt bench 1024`** & 488 RO `--check` | **`359.59 MB/s`** (`27 ms`); **`0/488` RO diffs** (`1,142 ms`) | `348.61 MB/s`; `0/488` RO diffs | **+3.1% faster**, `0/488` RO diffs + `0` `FMT_MISMATCH` on 18 crates |
| **`lint --bench 500`** (300 Clippy Rules) | **`129.0 MB/s`** (`90 ms`, `280,000` findings, `72,000` autofixes) | `125.6 MB/s` (`93 ms`) | **New peak `129.0 MB/s` (+2.7%)**, `18/18` extended crates.io `PASS` |
| **Test & E2E Suites** | **`2,387/2,387` native tests**; **`918/918` live E2E**; **`0` lint findings** | `2,352/2,352` native; `918/918` E2E | **+35 native tests (`quarz_workspace_builder`, `quarz_mir_codegen`, `quarz_elf_link`, `quarz_bevy_probe`)** |

## Wave 32: `11/11` Bevy 0.19 `check` + `10/11` `.rlib` (`.qmeta` + `.o` stub) `build`, `14/14` Live `quarz_mir_codegen` (incl. `libm.so.6` FFI) & `2,417/2,417` Native Tests

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, quiet host, unified `--release --opt 3` binary (`14 MB`, **2,417/2,417 native tests passing, 0 lint findings, 918/918 master E2E suite passing**).

| Benchmark | `quarz` (Wave 32) | `rustc 1.95.0` / Wave 31 | Delta / Milestone |
|---|---|---|---|
| **Bevy 0.19 Wave 0-3 Foundation Probe** (`quarz_bevy_probe`) | **`11/11` `check` PASS**, **`10/11` `.rlib` `build` PASS** (Unix `!<arch>` with `.qmeta` exports + ELF64 `.o` symbol/`ret` stubs across `294,123` LOC parsed: `bytemuck`, `fixedbitset`, `foldhash`, `glam`, `thiserror`, `hashbrown`, `bevy_ptr`, `bevy_platform`, `bevy_utils`, `bevy_math`; full machine-code bodies in progress) | W31: `10/11` check, `0/11` build | **100% Waves 0-2 `.rlib` metadata+stub builds + `570`-unit workspace check** |
| **`quarz_mir_codegen` Zero-String-Rewrite Backend** | **`14/14` LIVE Linux x86-64 ELF64 tests** (FNV-1a, Adler32, Bitflags, Byteorder+`?`, `Vec`/`String`, live `libm.so.6` FFI) | W31: `8/8` live tests | **+6 real-crate & dynamic FFI live ELF64 tests** |
| **Canonical 12-Crate Scoreboard** (`6/12` `NATIVE_BUILD`, `6/12` `RUN_PARITY`) | **`74 ms` total build** (`6`/`8`/`10`/`18`/`21`/`11 ms`), **`4.6-27.0 KB` ELF64**, **`6/6 RUN_PARITY: PASS`** | `rustc 1.95.0`: `1,064 ms` total, `545-559 KB` bins | **`16.28x` mean speedup (`22.3x` peak)**, **`80.00x` mean smaller** |
| **Extended 18-Crate Scoreboard** (`--extended --check-rustfmt --verify-rustc`) | **FETCH `18/18`**, **CHECK `18/18`**, **LINT `18/18`**, **FMT `16/18` (`0 FMT_MISMATCH`)**, **`NATIVE_BUILD 7/18`**, **`RUN_PARITY 7/18`**, **RUSTC_ORACLE `18/18`** | W31: `7/18` BUILD, `7/18` PARITY | **`14.32x` mean speedup, `70.22x` smaller** + 10 target blockers cleared |
| **`fmt bench 1024`** & **`lint --bench 500`** | **`358.98 MB/s`** (`0/488` RO diffs, `893 ms`); **`118.9 MB/s`** (`98 ms`) | `359.59 MB/s`; `129.0 MB/s` | `0/488` RO diffs + `0` `FMT_MISMATCH` on 18 crates |
| **Test & E2E Suites** | **`2,417/2,417` native tests**; **`918/918` live E2E**; **`0` lint findings** | `2,387/2,387` native; `918/918` E2E | **2,400+ native test milestone (+30 native tests)** |

## Wave 33: Live Multi-Crate `mir-elf64` `.rlib` Linking (`exit_code=58`), `17/17` Live `quarz_mir_codegen` (3D `Vec3`/`Mat4` + Cross-Crate `.o`), `29/29` Bevy Waves 0-10 `check` (`23/29` `stub-meta` `.rlib`) & `2,443/2,443` Native Tests

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, quiet host, unified `--release --opt 3` binary (`15 MB`, **2,443/2,443 native tests passing, 0 lint findings, 918/918 master E2E suite passing**).

| Benchmark | `quarz` (Wave 33) | `rustc 1.95.0` / Wave 32 | Delta / Milestone |
|---|---|---|---|
| **Multi-Crate `mir-elf64` `.rlib` + `quarz_mir_codegen`** | **`17/17` LIVE x86-64 ELF64 tests** (3D `Vec3`/`Mat4` SSE2 + two-crate `ET_REL` `.o` link) + **4-crate `mir-elf64` diamond executable (`exit_code=58`)** | W32: `14/14` live MIR, `stub-meta` only | **First real machine-code `.rlib` + multi-crate ELF64 executable** |
| **Bevy 0.19 + `Alagaësia: World` Waves 0-10 Probe** (`--waves-4-10`) | **`29/29` `check` PASS (100%)**, **`23/29` `stub-meta` `.rlib` `build` PASS** (`11/11` Wave 0-3 incl. `bevy_ecs` 154/154 files 0 parse errs, `8/11` Wave 4-9, `4/7` Wave 10; `.qmeta` + ELF64 `.o` symbol/`ret` stubs) | W32: `11/11` check, `10/11` Wave 0-3 build | **100% Wave 0-3 (`bevy_ecs` 0 parse errors) + 23/29 Waves 0-10** |
| **Canonical 12-Crate Scoreboard** (`6/12` `NATIVE_BUILD`, `6/12` `RUN_PARITY`) | **`82 ms` total build** (`8`/`9`/`11`/`19`/`23`/`12 ms`), **`4.6-27.0 KB` ELF64**, **`6/6 RUN_PARITY: PASS`** | `rustc 1.95.0`: `1,148 ms` total, `545-559 KB` bins | **`15.43x` mean speedup (`18.9x` peak)**, **`80.00x` mean smaller** |
| **Extended 18-Crate Scoreboard** (`--extended --check-rustfmt --verify-rustc`) | **FETCH `18/18`**, **CHECK `18/18`**, **LINT `18/18`**, **FMT `16/18` (`0 FMT_MISMATCH`)**, **`NATIVE_BUILD 7/18`**, **`RUN_PARITY 7/18`**, **RUSTC_ORACLE `18/18`** | W32: `7/18` BUILD, `7/18` PARITY | **`14.69x` mean speedup, `70.22x` smaller** + 10 target blockers cleared |
| **`fmt bench 1024`** & **`lint --bench 500`** | **`344.83 MB/s`** (`0/488` RO diffs, `768 ms`); **`117.6 MB/s`** (`99 ms`) | `358.98 MB/s`; `118.9 MB/s` | `0/488` RO diffs + `0` `FMT_MISMATCH` on 18 crates |
| **Test & E2E Suites** | **`2,443/2,443` native tests**; **`918/918` live E2E**; **`0` lint findings** | `2,417/2,417` native; `918/918` E2E | **+26 native tests (0 failed, 0 lint)** |

## Wave 34: Hybrid LLVM IR + `lld` Backend (`--backend llvm`), 102-Symbol `quarz_std_llvm`, Compiled `.so` Proc-Macros (`dlopen`/`dlsym`), Rust 1.101.0 & `2,492/2,492` Native Tests

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, quiet host, unified `--release --opt 3` binary (`15 MB`, **2,492/2,492 native tests passing, 0 lint findings, 918/918 master E2E suite passing**, **151** Pure Blood packages).

| Benchmark | `quarz` (Wave 34) | `rustc 1.95.0` / Wave 33 | Delta / Milestone |
|---|---|---|---|
| **LLVM IR + `lld` Stack (`quarz_llvm_backend` + `quarz_std_llvm` + `quarz_llvm_crates`)** | **`17/17` live `-O0`/`-O3` tests**, **102-symbol cached `-O3` runtime (`5/5`)**, **live 3-crate diamond + compiled `build.rs` (`llvm_diamond_total=58`, `6,264 B` at `-O3`)**, **`13/13` harnesses (`5/5` exact `-O0`/`-O3`/`rustc -O` parity)** | New in Wave 34 (`--backend llvm`, `-Clto=thin`, `--trim-paths`) | **Full LLVM `-O0`/`-O3` + `lld` backend + Rust 1.101.0** |
| **External `.so` Proc-Macros (`quarz_proc_macro_host`)** | **`74/74` tests** (`compile_proc_macro_crate_to_so` via LLVM IR -> `clang -shared -fPIC -O2` + live `dlopen`/`dlsym`/`dlclose`) | W33: built-in derive host only | **Real compiled `.so` proc-macro execution live** |
| **Bevy 0.19 + `Alagaësia: World` Waves 0-10 Probe** (`--waves-4-10`) | **`29/29` `check` PASS (100%)**, **`25/29` `mode=stub-meta` `.rlib` `build` PASS** (`11/11` Wave 0-3, `8/11` Wave 4-9, **`6/7` Wave 10** incl. `alagaesia_world` + `alagaesia_character`) | W33: `29/29` check, `23/29` build | **`+2` Wave 10 `Alagaësia: World` crates (`6/7`)** |
| **Canonical 12-Crate & Extended 18-Crate Scoreboards** | Canonical **`6/12`** (`15.22x` speedup, `80.00x` smaller, `82 vs 1,131 ms`); Extended **`7/18`** (`13.51x`, `70.22x`, `128 vs 1,283 ms`, `18/18` oracle, `0 FMT_MISMATCH`) | W33: `6/12` / `7/18` | **7/7 full-green preserved** |
| **`fmt bench 1024`** & **`lint --bench 500`** (`301` rules) | **`331.85 MB/s`** (`0/488` RO diffs, `754 ms`); **`118.1 MB/s`** (`99 ms`, `301` rules incl. `let_underscore_drop_guard`) | `344.83 MB/s`; `117.6 MB/s` (`300` rules) | `0/488` RO diffs + Rust 1.101.0 lint rule 301 |
| **Test & E2E Suites** | **`2,492/2,492` native tests**; **`918/918` live E2E**; **`0` lint findings** | `2,443/2,443` native; `918/918` E2E | **+49 native tests across 151 Pure Blood packages** |

## Wave 35: `2,523/2,523` Native Tests (2,500+ Milestone), `12/12` LLVM Harness `RUN_PARITY`, Live `--backend llvm` CLI, NLL Borrowck, `129`-Symbol `quarz_std_llvm` & `29/29` Bevy Waves 0-10

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, unified `--release --opt 3` binary (`16 MB`, **2,523/2,523 native tests passing, 0 lint findings, 918/918 master E2E suite passing**, **151** Pure Blood packages).

| Benchmark | `quarz` (Wave 35) | `rustc 1.95.0` / Wave 34 | Delta / Milestone |
|---|---|---|---|
| **`quarz_llvm_crates` Canonical LLVM Harness Suite** | **`12/12` (100%) exact byte-for-byte stdout `RUN_PARITY`** (`LLVM 21 -O0` == `LLVM 21 -O3` == `rustc 1.95.0 -O`, `16.0-16.2 KB` vs `540-545 KB`) + `rust-1.101-showcase` | W34: `5/5` parity | **100% `12/12` LLVM harness parity (~34x smaller)** |
| **Live `--backend llvm` CLI + On-Disk Cargo Workspace + `quarz_std_llvm`** | **Live `--backend llvm`** (`-O0`..`-O3`, `-Clto=thin`, `--lib` `mode=llvm-o3`), **129-symbol `quarz_std_llvm`** (4-pthread `Thread::spawn`+`Mutex`+atomics), **on-disk Cargo workspace + `build.rs` -> `21,648 B` `-O3` (`100%` warm cache hit)**, **NLL `borrowck.blood` (12 tests)**, **cached `.so` proc-macros (`75/75`)** | W34: 102 symbols, synthetic workspace | **Full live LLVM CLI + NLL borrowck + real Cargo workspace** |
| **Bevy 0.19 + `Alagaësia: World` Waves 0-10 Probe** (`--waves-4-10`, isolated `--lib`) | **`29/29` `check` PASS (100%) AND `29/29` isolated `--lib` `.rlib` `build` PASS** (`11/11` W0-3, `11/11` W4-9, `7/7` W10; `mode=stub-meta` `.qmeta` + ELF64 `.o` stubs) | W34: `29/29` check, `25/29` build | **`100%` (`29/29`, 0 blockers) across all Bevy + Alagaësia Waves 0-10** |
| **Unmodified Crates.io Scoreboards** | Canonical **`6/12`** (`16.15x` speedup, `80.00x` smaller, `237 vs 3,311 ms`); Extended **`7/18`** (`16.98x`, `70.22x`, `443 vs 4,772 ms`, `18/18` oracle, `0 FMT_MISMATCH`) | W34: `6/12` / `7/18` | **7/7 full-green preserved (`0/488` RO fmt diffs)** |
| **Test & E2E Suites** | **`2,523/2,523` native tests**; **`918/918` live E2E**; **`0` lint findings** | `2,492/2,492` native; `918/918` E2E | **2,500+ native test milestone (+31 native tests)** |

## Wave 36: `2,551/2,551` Native Tests, `155` Packages, `quarz_real_crates_llvm`, `quarz_bevy_llvm` Non-Stub `-O3` `.rlib`s, `.qrs` Desugaring & `quarz_game_rt_llvm`

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, unified `--release --opt 3` binary (`16 MB`, **2,551/2,551 native tests passing, 0 lint findings, 918/918 master E2E suite passing**, **155** Pure Blood packages, `883` `.blood` files).

| Benchmark | `quarz` (Wave 36) | `rustc 1.95.0` / Wave 35 | Delta / Milestone |
|---|---|---|---|
| **`quarz_real_crates_llvm` Live 18-Crate LLVM Baseline** | **`7/7` tests**: `parse 17/18`, `typeck 3/18`, `mir 3/18`, `cfg-if` compiled and executed live via LLVM `-O0`/`-O3` (`98 ms`, `6,968 B`) | New in Wave 36 | **First live unmodified crates.io real-LLVM pipeline baseline** |
| **`quarz_bevy_llvm` Non-Stub `-O3` `.rlib` + `lld` Exec** | **`4/4` tests**: 4-`.rlib` live `lld` exec (`foldhash`, `fixedbitset`, `glam`, `bevy_math`); RO Wave 0-3 probe lowered `2` fns in `glam` (`152 B`) and `13` fns in `bevy_math` (`693 B`), `6 B` anchor objects for `9` crates | New in Wave 36 | **Real LLVM `-O3` `.rlib` linking across 4 Bevy foundation crates** |
| **`quarz_qrs_desugar` & `quarz_game_rt_llvm`** | **`.qrs` desugar (`13/13` tests, `4` live LLVM `-O0`/`-O3`):** `defer`, `f"..."`, default/named args, `#[hot_reload]` (`.rs` unchanged); **game runtime (`4/4`):** `21`-symbol SHA-256 cached LLVM `-O3` (4-thread async pool, `<4 x float>` SIMD, `<16 x i8>` `memchr`, `dlopen` Vulkan/Wayland probes) | New in Wave 36 | **Opt-in `.qrs` ergonomics + cached LLVM game runtime** |
| **Unmodified Crates.io Scoreboards** | Canonical **`6/12`** (`15.82x` speedup, `80.00x` smaller, `81 vs 1,105 ms`); Extended **`7/18`** (`12.83x`, `70.22x`, `151 vs 1,324 ms`, `18/18` oracle, `0 FMT_MISMATCH`) | W35: `6/12` / `7/18` | **7/7 full-green preserved (`0/488` RO fmt diffs)** |
| **Test, E2E & Comment Hygiene** | **`2,551/2,551` native tests**; **`918/918` live E2E**; **`0` lint findings**; `antislop-code` sweep cleaned `124` `.blood` files (`-892` net comment lines, `0` code changes) | `2,523/2,523` native; `918/918` E2E | **+28 native tests across 4 new compiler packages (`155` pkgs)** |

## Wave 37: `2,581/2,581` Native Tests, `quarz_real_crates_llvm` (`18/18` Parse, `13/18` Typeck/MIR, `3/18` O3), `1,105` Real LLVM `-O3` Bevy Functions & `quarz emit-rust`

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, unified `--release --opt 3` binary (`16 MB`, **2,581/2,581 native tests passing, 0 lint findings, 918/918 master E2E suite passing**, **155** Pure Blood packages, `885` `.blood` files).

| Benchmark | `quarz` (Wave 37) | `rustc 1.95.0` / Wave 36 | Delta / Milestone |
|---|---|---|---|
| **`quarz_real_crates_llvm` Unified 18-Crate LLVM Scoreboard** | **`11/11` tests**: `parse 18/18`, `typeck 13/18`, `mir 13/18`, `O0 1/18`, `O3 3/18` (`cfg-if` `61 ms`/`6,240 B`, `fnv` `67 ms`/`6,160 B`, `unicode-ident` `74 ms`/`6,512 B`), `oracle 18/18`, `parity 0/18` | W36: `parse 17/18`, `typeck 3/18`, `mir 3/18`, `O3 1/18`, `oracle 6/18` | **`4.3x` jump in `typeck`/`mir`, `100%` parse and oracle, `3/18` live `-O3`** |
| **`quarz_bevy_llvm` RO Wave 0-3 Bevy 0.19 `-O3` `.rlib`s** | **`5/5` tests**: **`1,105` real compiled LLVM `-O3` functions** (`40,139 B` `.text`, `1,116` global symbols: `glam` `978`, `bevy_math` `100`, `bevy_ecs` `18`, `hashbrown` `8`, `foldhash` `1`, plus `6 B` anchor objects on `6` crates) | W36: `15` lowered fns (`glam` `2`, `bevy_math` `13`) | **`73.7x` jump in real compiled Bevy LLVM `-O3` functions** |
| **CLI `.qrs` / `emit-rust`, `libquarz_game_rt.a` & `hir_mir`/`mir_codegen`** | `quarz emit-rust <file.qrs>`, `.qrs` auto-desugar in `quarz build` (`.rs` unchanged), `libquarz_game_rt.a` linked via `lld` in `--backend llvm`, `mono_lower.blood` + `129/129` `std_rt_lower.blood` | New in Wave 37 | **Live `.qrs` CLI + game runtime linking + generic monomorphization** |
| **Unmodified Crates.io Driver Scoreboards** | Canonical **`6/12`** (`15.45x` speedup, `80.00x` smaller, `106 vs 1,414 ms`); Extended **`7/18`** (`14.09x`, `70.22x`, `126 vs 1,306 ms`, `18/18` oracle, `0 FMT_MISMATCH`) | W36: `6/12` / `7/18` | **7/7 full-green preserved (`0/488` RO fmt diffs)** |
| **Test & E2E Suites** | **`2,581/2,581` native tests**; **`918/918` live E2E**; **`0` lint findings** | `2,551/2,551` native; `918/918` E2E | **+30 native tests (`0` failed, `0` lint)** |

## Wave 38: `2,601/2,601` Native Tests, `18/18` Real-LLVM `typeck`/`mir` + `3/18` `RUN_PARITY`, `7,595` Bevy+Alagaësia LLVM `-O3` Functions & `161`-Symbol `quarz_std_llvm`

Measured on **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs), **Blood `0.0.23`**, unified `--release --opt 3` binary (`17 MB`, **2,601/2,601 native tests passing, 0 lint findings, 918/918 master E2E suite passing**, **155** Pure Blood packages, `887` `.blood` files).

| Benchmark | `quarz` (Wave 38) | `rustc 1.95.0` / Wave 37 | Delta / Milestone |
|---|---|---|---|
| **`quarz_real_crates_llvm` Unified 18-Crate LLVM Scoreboard** | **`12/12` tests (`15.8 s` total)**: **`parse 18/18`**, **`typeck 18/18`**, **`mir 18/18`**, **`O0 3/18`**, **`O3 3/18`**, **`oracle 18/18`**, **`parity 3/18`** (`cfg-if` `60 ms`/`6,376 B`, `fnv` `68 ms`/`6,888 B`, `unicode-ident` `78 ms`/`6,768 B`) | W37: `typeck 13/18`, `mir 13/18`, `O0 1/18`, `parity 0/18` | **100% `typeck`/`mir` + first `3/18` real-LLVM byte-exact `RUN_PARITY`** |
| **`quarz_bevy_llvm` RO Bevy Wave 0-3 + `Alagaësia: World` Wave 10** | **`7/7` tests**: `18/18` non-stub `-O3` `.rlib`s, **`7,595` real compiled LLVM `-O3` functions** (`7,470` Bevy + `125` `Alagaësia: World`, `208,805 B` `.text`, `7,613` global symbols; `glam` `7,297`, `bevy_math` `134`, `alagaesia_world` `68`, `alagaesia_core_types` `38`, `bevy_ecs` `25`, `alagaesia_character` `18`) | W37: `1,105` fns across `11` Bevy crates | **`6.9x` jump to `7,595` functions + first `125` `Alagaësia: World` LLVM `-O3` fns** |
| **`quarz_std_llvm` + Live `.so` Proc-Macro Wiring + Compiler Perf** | **`161` cached LLVM `-O3` std symbols**, live `.so` proc-macro `dlopen`/`dlsym` workspace expansion, O(V+E) cycle-guarded memoized `layout.blood` + O(F+C) `sym_resolve.blood` | W37: `129` symbols | **+32 std symbols + live `.so` workspace proc-macros + `memchr` `>240 s -> 0.37 s`** |
| **Test & E2E Suites** | **`2,601/2,601` native tests**; **`918/918` live E2E**; **`0` lint findings**; **`0/488` RO `fmt` diffs** | `2,581/2,581` native; `918/918` E2E | **2,600+ native test milestone (+20 native tests)** |

## Reproducing a Benchmark

In `/nix/blood.nix`, `build-quarz-blood [OUT] [BLOOD_DIR]` builds `quarz_blood_driver` inside `nix develop` using an isolated temp `--db` and `--release --opt 3` (pure Nix build sandboxes without `nix-ld` cannot invoke `blood` through `ld-linux-x86-64.so.2`, because `/proc/self/exe` points to the loader and fails Blood's `std-store` K2 sysroot check).

```sh
export PATH="$HOME/.blood/bin:$PATH"
export BLOOD_CACHE_DIR=/tmp/blood-cache-w13
export BLOOD_CC="$(command -v clang)"
cd blood/pkg/quarz_hash
blood --db /tmp/bs-quarz_hash build --release --opt 3 quarz_hash.main -o /tmp/quarz_hash
/tmp/quarz_hash bench 64 1024
rm -rf /tmp/bs-quarz_hash /tmp/quarz_hash
```
