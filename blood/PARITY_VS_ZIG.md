# Blood `0.0.22` vs. Zig `0.17.1` Head-to-Head Parity Report

**Host:** Linux 7.3.10 x86_64 · AMD Ryzen 5 7600 6-Core Processor (12 logical CPUs)
**Toolchains:**
- **Blood:** `0.0.22` (`#22a8a91f`, store vintage `#97d9c993`), `--release --opt 3` (Clang `21.1.8` backend)
- **Zig:** `0.17.1` (`/home/cinder/.quarz/zig/0.17.1/zig`), `-OReleaseFast` (`std.mem.doNotOptimizeAway`-guarded)

Every figure below is either directly measured on this machine or copied verbatim from `/blood/BENCHMARKS.md` and board gate reports (`#860`, `#880`, `#929`, `#952`, `#991`, `#992`). Unmeasured Zig counterparts are explicitly marked `not standalone-benchmarked` rather than estimated.

## 1. Direct Same-CPU Throughput Comparison (Measured)

| Workload | Blood `0.0.22` (`--release --opt 3`) | Zig `0.17.1` (`-OReleaseFast`) | Ratio & Notes |
|---|---|---|---|
| **CRC-32 IEEE** (64 MiB) | `quarz_crc`: **2,530 MB/s** (`2,710` peak) | `std.hash.Crc32.hash`: **562.2 MB/s** | **Blood 4.50× faster** (table-driven Blood vs Zig default stdlib CRC-32) |
| **Adler-32** (64 MiB) | `quarz_crc` (Wave 10, 16B `4×4` `NMAX=5552`): **5,058 MB/s** (`6,049` peak, up from `3,542`) | `std.hash.Adler32.hash`: **4,621.5 MB/s** | **Blood 1.09× faster** (**1.31×** peak; flipped from `0.77×`!) |
| **xxHash64** (64/256 MiB) | `quarz_hash` (Wave 10, `load_u64_le` + hoisted primes + 4-stripe scalars): **13,108.0 MB/s** (64 MiB) · **15,603.1 MB/s** (256 MiB, `17 ms`, up from `8,902.3`!) · C-ABI `quarz_blood_xxh64`: **1,252 MB/s** | `std.hash.XxHash64.hash`: **20,003.7 MB/s** (`3.20 ms`) | Zig **1.28× faster** vs Blood 256 MiB (**1.53×** vs 64 MiB; closed from `6.34×` → `1.70×` → `1.28×`!) |
| **SHA-256** (64/256 MiB) | `quarz_hash`: **278.2 MB/s** (64 MiB) · **351.2 MB/s** (256 MiB, scalar FIPS 180-4) | `std.crypto.hash.sha2.Sha256`: **1,766.4 MB/s** (hardware SHA-NI) | Zig **5.03× faster** (hardware instructions vs pure scalar Blood) |
| **BLAKE3** (102.4 KiB) | `quarz_blake3` (Wave 10, pure-Blood scalar 7-round unrolled): **679.95 MB/s** (11/11 official vectors + XOF/keyed/KDF) | `std.crypto.hash.Blake3`: **4,398.61 MB/s** (AVX2 SIMD) | Zig **6.47× faster** (AVX2 SIMD vs pure scalar Blood) |
| **LZ4 1 MiB × 100** | `quarz_lz4` (Wave 10, fast skip + no redundant table zero + 32B `count_match_len` + `SpareWriter`): raw **20,686 / 18,979 MB/s** · framed `QRZC` v1 (+ `fnv1a_32`): **1,131 / 1,115 MB/s** · C-ABI `quarz_blood_lz4`: **1,643 / 4,559 MB/s** | `compiler/src/store/lz4.zig` `compressChunkedInto`/`decompressChunkedInto` (1 MiB × 100): **10,973.5 / 11,949.5 MB/s** (`197.99×`) | **Blood encode 1.89× FASTER, Blood decode 1.59× FASTER than Zig!!** |
| **LZ4 64 KiB block** | `quarz_lz4` raw (64 KiB × 1000): **19,718 / 20,856 MB/s** · framed: **1,131 / 1,134 MB/s** | `compiler/src/store/lz4.zig` 64 KiB block: **18,081.9 / 13,814.6 MB/s** | **Blood encode 1.09× FASTER, Blood decode 1.51× FASTER than Zig!!** |
| **SemVer parse + match** | `quarz_semver` (Wave 10, zero-alloc `SpanVersion`/`SpanReq`/`matches_span`, 200k iters, `@budget(max_heap_allocs: 0)`): **38,299,861 ops/s** (`5.22 ms`) | `compiler/src/rust/package/semver.zig` `Version.parse` + `Req.parse` + `matches` (200k iters): **17,767,558 ops/s** (`11.26 ms`) | **Blood 2.16× FASTER than Zig!!** |

## 2. Full 12-Component Parity Matrix (`lz4`, `xxh64`, `extents`, `flate`, `nm`, `ar`, `fmt`, `lint`, `glob`, `semver`, `daemon_wire`, `rules`)

| Component | Blood Package (LOC) | Blood Throughput / Latency (`--release --opt 3`) | Zig Counterpart (LOC) | Zig Throughput / Timing |
|---|---|---|---|---|
| `lz4` | `blood/pkg/quarz_lz4` (699) | raw: **20,686 / 18,979 MB/s** (1 MiB × 100) · **19,718 / 20,856 MB/s** (64 KiB) · framed `QRZC` v1: **1,131 / 1,134 MB/s** | `/compiler/src/store/lz4.zig` (426) | **10,973.5 / 11,949.5 MB/s** (1 MiB × 100 chunked) · **18,081.9 / 13,814.6 MB/s** (64 KiB block) |
| `xxh64` | `blood/pkg/quarz_hash` (720) | **15,603.1 MB/s** (256 MiB, `17 ms`) / **13,108.0 MB/s** (64 MiB) · C-ABI: **1,252 MB/s** | `std.hash.XxHash64` (`file_hash.zig`, 30) | **20,003.7 MB/s** (64 MiB) |
| `extents` | `blood/tools/quarz_store_extents` (1,309) | **840 / 1,537 MB/s**, **41.4M lookups/s** | `/compiler/src/store/extents.zig` (413) | not standalone-benchmarked (imports `os_fast`, `cas`, `fs_caps`, `publication`) |
| `flate` | `blood/tools/quarz_store_flate` (1,950+) | **1,344 / 1,044 MB/s** dynamic Huffman Deflate/Inflate · **439 / 426 MB/s** Gzip (42/42 `gzip`/`zlib` interop) | Zig stdlib (`std.compress.flate`) | not standalone-benchmarked |
| `nm` | `blood/tools/quarz_nm` (1,280) | **859.9 MB/s** ELF64 / **1,101.2 MB/s** Mach-O64 (`254 KB` binary) | `/compiler/src/base/nm.zig` (319) | not standalone-benchmarked (couples to `tool.zig`) |
| `ar` | `blood/tools/quarz_ar` (1,123) | **23,803 / 3,339 MB/s** | Zig archive helper (no standalone `ar.zig`) | not applicable |
| `fmt` | `blood/utils/quarz_fmt` (858) | **107.4 MB/s** (256 KiB × 10) / **98.3 MB/s** (1 MiB × 10) incl. double-tokenize `verify_preserved` | `/compiler/src/cli/fmt_cmd.zig` (1,112) | not standalone-benchmarked (CLI wrapper; formatting engine in `rust/syntax`) |
| `lint` | `blood/tools/quarz_lint_core` (5,518) + `quarz_lint_cli` (2,201) | core: **98.2 MB/s** (39 rules) · CLI: **112–171 MB/s** | `/compiler/src/project/rust_lint.zig` (1,311) + `rust_lint_rules.zig` (1,159) + `cli/lint_cmd.zig` (1,937) | not standalone-benchmarked |
| `glob` | `blood/pkg/quarz_glob` (729) | 0 lint, workspace-gated (no built-in MB/s bench) | `/compiler/src/base/glob.zig` (134) | not standalone-benchmarked (imports `tool.zig`, `regex.zig`) |
| `semver` | `blood/pkg/quarz_semver` (970+) | **38,299,861 ops/s** (200k zero-alloc `SpanVersion`/`SpanReq`/`matches_span`, `5.22 ms`, `0` lint) | `/compiler/src/rust/package/semver.zig` (302) | **17,767,558 ops/s** (200k `Version.parse` + `Req.parse` + `matches`) |
| `daemon_wire` | `blood/utils/quarz_daemon_client` (956) | **p50=40 ns, p99=50 ns** (100k 16B hdr + 72B `StatusReply` roundtrips, `482 KB` binary) | `/compiler/src/project/daemon_wire.zig` (953) | not standalone-benchmarked (`rust/host/bench.zig` measures host RPC separately) |
| `rules` | `blood/quarz_rules` (606) | 0 lint, workspace-gated | `/compiler/tools/dev/rules.zig` (109) | **13 ms** wall (`./compiler/tools/bin/dev rules`, `EXIT=0`) |

## 3. Binary & Archive Size Comparison (Measured)

| Artifact | Language | Exact Size | Notes |
|---|---|---:|---|
| `quarz_nm` | Blood (`--release --opt 3`) | **254 KB** | Standalone ELF64 + Mach-O64 symbol reader |
| `quarz_lsp_core` | Blood (`--release --opt 3`) | **265 KB** | LSP 3.17 framing + UTF-16 incremental sync |
| `quarz_store_gc` | Blood (`--release --opt 3`) | **288 KB** | Store GC planner CLI |
| `quarz_daemon_client` | Blood (`--release --opt 3`) | **482 KB** | `QRZD`+`BLZD` wire client + Unix socket helper |
| `libquarz_ffi.a` | Blood (`staticlib`) | **644 KiB** | 3 `@export` C-ABI symbols (links w/ Clang & Zig) |
| `libquarz_blood.a` | Blood (`staticlib`, `--rt-prefix quarz_blood`) | **863 KB** | 15 `@export("quarz_blood_*")` symbols (links w/ Clang & Zig) |
| `quarz_elf64` / `quarz_x86_64` / `quarz_pe64` / `quarz_wasm_emit` | Blood (`--release --opt 3`) | **158 KB – 202 KB** | Standalone object/codegen emitters |
| `compiler/tools/bin/dev` | Zig | **12 MB** | Combined multi-command dev driver (`rules`, `jank`, `round`, etc.) |
| `compiler/zig-out/bin/quarz-user` | Zig | **355 MB** | Full production Rust compiler + daemon + host tools binary (not directly comparable to single-purpose Blood CLIs) |

## 4. Key Takeaways

1. **Where Blood Beats Zig `-OReleaseFast` (Wave 10):**
   - **CRC-32 IEEE:** `quarz_crc` hits **`2,530 MB/s`** (`2,710` peak) — **`4.50×` faster** than Zig `std.hash.Crc32` (`562.2 MB/s`).
   - **Adler-32:** `quarz_crc` (16B `4×4` `NMAX=5552`) hits **`5,058 MB/s`** (`6,049` peak) — **`1.09×–1.31×` faster** than Zig `std.hash.Adler32` (`4,621.5 MB/s`).
   - **LZ4 1 MiB × 100:** `quarz_lz4` raw hits **`20,686 / 18,979 MB/s`** — **`1.89×` faster encode and `1.59×` faster decode** than Zig (`10,973.5 / 11,949.5 MB/s`).
   - **LZ4 64 KiB block:** `quarz_lz4` raw hits **`19,718 / 20,856 MB/s`** — **`1.09×` faster encode and `1.51×` faster decode** than Zig (`18,081.9 / 13,814.6 MB/s`).
   - **SemVer parse + match (200k iters):** zero-alloc `quarz_semver` hits **`38.30M ops/s`** (`5.22 ms`, `@budget(max_heap_allocs: 0)`) — **`2.16×` faster** than Zig (`17.77M ops/s`).
   - Standalone Blood binaries stay tiny (**158 KB – 482 KB** for single tools, **176 KB** for `quarz_hash`, **863 KB** for the 15-symbol `libquarz_blood.a` staticlib).
2. **Remaining Zig Advantages:** hardware SHA-NI `Sha256` (`1,766.4` vs scalar `351.2 MB/s`, `5.03×`), AVX2 `Blake3` (`4,398.61` vs scalar `679.95 MB/s`, `6.47×`), and SIMD-lane `XxHash64` (`20,003.7` vs `15,603.1 MB/s` @ 256 MiB, `1.28×`). Framed `quarz_lz4` (`1,131 / 1,134 MB/s`) is limited by its bit-identical serial `fnv1a_32` checksum.
3. **Historical Architecture Boundary (Pre-Cutover, `archive/zig-v0.17.1-final`):** Prior to the Wave 14 100% Pure-Blood cutover (`archive/zig-v0.17.1-final`), Blood `0.0.22` delivered zero-RC, zero-lint, memory-safe standalone CLIs, codecs, and C-ABI libraries linkable from both Clang 21 and Zig `0.17.1`, while Zig hosted the legacy `/compiler/src/` runtime. As of Wave 14 (`feat/b14-pure-blood-unified`), the repository is 100% Pure Blood `0.0.23` with zero Zig source files.

## 5. `v0.0.23` Re-Benchmark Delta (Interleaved A/B, `--release --opt 3`)

Re-measured with **Blood `0.0.23` (`#304e45c1`, store vintage `#ce5d0f30`)** vs **Blood `0.0.22` (`#22a8a91f`, store vintage `#97d9c993`)** on the same Ryzen 5 7600 host. Because concurrent swarm builds kept `loadavg` at `23.60–27.96` (vs idle for the `v0.0.22` table above), only **interleaved back-to-back** deltas (3 runs each, best-of-3) are compared here — idle `v0.0.23` ratios against Zig should be re-run on a quiet host:

- **`quarz_lz4` (1 MiB × 100):** raw `10,354 / 11,314` → **`13,790 / 16,287 MB/s`** (**+33% / +44%**); framed `941 / 1,029` → **`965 / 1,087 MB/s`**.
- **`quarz_lz4` (64 KiB × 1000):** raw `16,940 / 14,531` → **`15,962 / 23,118 MB/s`** (raw decode **+59%**, exceeding Zig's idle `13,814.6 MB/s` even under load).
- **`quarz_semver` (200k iters):** `17.42M` → **`20.23M ops/s`** (`9.88 ms`, **+16%**; initial single run **`22.01M ops/s`**, `9.08 ms`).
- **`quarz_blake3` (`102400B × 200`):** `332.00` → **`384.83 MB/s`** (**+16%**; initial single run **`492.60 MB/s`**).
- **`quarz_zstd` structured `-3`:** `172` → **`247 MB/s`** (**+44%**; initial single run **`424 MB/s`**, repetitive `-3` **`1,756 MB/s`**).
- **`quarz_hash` / `quarz_crc`:** high load-induced variance (`xxh64` 64 MiB best `14,293.6` → `12,213.8 MB/s`, median `6,438.4` → `11,541.9 MB/s`; `crc32_ieee` initial `2,322 MB/s`, `adler32` initial `4,112 MB/s`). All checksums remained bit-identical.
- **Standalone binary sizes (`v22 → v23`):** `quarz_crc` `152K → 155K`, `quarz_blake3` `158K → 162K`, `quarz_hash` `177K → 181K`, `quarz_semver` `175K → 202K`, `quarz_lz4` `198K → 229K`, `quarz_zstd` `202K → 238K`.

See [`blood/BENCHMARKS.md`](BENCHMARKS.md) for the full table and reproduction commands (`BLOOD_CACHE_DIR=/tmp/blood-cache-w13`).
