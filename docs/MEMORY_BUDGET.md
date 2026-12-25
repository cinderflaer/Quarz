# Quarz Memory Budget & Binary Footprint Audit

**Measured binary:** `/home/cinder/.local/bin/quarz` (`quarz 0.1.0 (pure blood v0.0.23)`)  
**Host:** Linux `7.3.10 x86_64`, 12 CPU threads, Clang `21.1.8`  
**Audit baseline:** Wave 21 (`base e81bf5d24a`, pre-Wave 21 merge; current Wave 22 binary at `f52d0ad18d` is `10 MB`, 280 lint rules, 58 LSP methods, 501 E2E checks)  
**Tools:** `quarz bloat` (ELF64 section breakdown) and `/run/current-system/sw/bin/time -f '%M'` (peak RSS / `VmHWM` across process tree)

---

## 1. Binary Size & Section Breakdown (`quarz bloat`)

`quarz` ships all compiler passes, **280** lint rules (`200` at the `e81bf5d24a` bloat snapshot below), **58** LSP methods (`45` at `e81bf5d24a`), daemon, formatter, package tools, and analyzers in a single standalone pure-Blood ELF64 binary.

- **File size:** `8,957,872 B` (`8.5 MiB`)
- **Executable code (`.text`):** `7,704,088 B` (`7.3 MiB`, `86.0%`)

| File % | Size | Type | Section |
|---:|---:|---|---|
| 86.0% | 7.3 MiB | `PROGBITS` | `.text` |
| 10.8% | 944.0 KiB | `PROGBITS` | `.rodata` |
| 3.0% | 261.3 KiB | `PROGBITS` | `.blood_blame` |
| 0.1% | 5.3 KiB | `PROGBITS` | `.data.rel.ro` |
| 0.0% | 3.6 KiB | `NOBITS` | `.tbss` |
| 0.0% | 3.2 KiB | `DYNSYM` | `.dynsym` |
| 0.0% | 3.0 KiB | `RELA` | `.rela.dyn` |
| 0.0% | 2.5 KiB | `NOBITS` | `.relro_padding` |
| 0.0% | 1.7 KiB | `STRTAB` | `.dynstr` |
| 0.0% | 1.2 KiB | `NOBITS` | `.bss` |
| 0.0% | 1.0 KiB | `PROGBITS` | `.got` |
| 0.0% | 464 B | `DYNAMIC` | `.dynamic` |
| 0.0% | 309 B | `STRTAB` | `.shstrtab` |
| 0.0% | 272 B | `OTHER` | `.gnu.version` |
| 0.0% | 272 B | `OTHER` | `.gnu.version_r` |
| 0.0% | 192 B | `RELA` | `.rela.plt` |
| 0.0% | 144 B | `PROGBITS` | `.plt` |
| 0.0% | 104 B | `OTHER` | `.relr.dyn` |
| 0.0% | 96 B | `PROGBITS` | `.eh_frame` |
| 0.0% | 88 B | `PROGBITS` | `.got.plt` |

---

## 2. Peak RSS (`VmHWM`) Across 15 Core Subcommands

Measured via `/run/current-system/sw/bin/time -f '%M'` against a minimal single-file Rust crate (`audit_pkg`) in `/tmp/q-audit-w21`.

| Subcommand | Invocation | Exit | Peak RSS (KB) | Peak RSS (MiB) | Notes |
|---|---|---:|---:|---:|---|
| `--version` | `quarz --version` | 0 | 3,632 | 3.5 | Baseline process startup |
| `doctor` | `quarz doctor` | 0 | 68,624 | 67.0 | Includes child `clang`/`blood` probes (`time -f '%M'` tracks process tree max) |
| `fmt` | `quarz fmt --check src/main.rs` | 0 | 4,384 | 4.3 | Zero-copy check mode |
| `lint` | `quarz lint src/main.rs` | 0 | 5,028 | 4.9 | 200 Clippy rules |
| `check` | `quarz check --no-daemon src/main.rs` | 1 | 6,940 | 6.8 | `parse_errors=0 borrow_diags=2` on sample |
| `build` | `quarz build src/main.rs -o out` | 0 | 8,024 | 7.8 | Full parse -> MIR -> SSA -> ELF64 emit |
| `lsp` | `quarz lsp serve` (EOF stdin) | 0 | 3,992 | 3.9 | 45-method stdio server cold startup |
| `daemon` | `quarz daemon status` | 1 | 4,388 | 4.3 | Daemon not running probe |
| `doc` | `quarz doc <dir> --out doc_out` | 0 | 5,088 | 5.0 | HTML/doc index generation |
| `udeps` | `quarz udeps <dir>` | 0 | 4,372 | 4.3 | Unused dependency scan |
| `deny` | `quarz deny check --manifest-path Cargo.toml` | 0 | 4,324 | 4.2 | License/ban/source/advisory checks |
| `loc` | `quarz loc <dir>` | 0 | 4,644 | 4.5 | Line & language counter |
| `msrv` | `quarz msrv <dir>` | 0 | 4,404 | 4.3 | MSRV feature detector |
| `asm` | `quarz asm out` | 0 | 4,260 | 4.2 | ELF64 disassembler |
| `profile` | `quarz profile --folded stacks.folded --svg flame.svg` | 0 | 4,668 | 4.6 | Folded stack -> SVG flamegraph |

### Read-Only Large Corpus Spot-Checks (`Alagaësia: World`)

Strictly read-only invocations on `/mnt/bigdrive/Projects/Alagaësia: World`:

| Subcommand | Exit | Peak RSS (KB) | Peak RSS (MiB) |
|---|---:|---:|---:|
| `quarz loc` | 0 | 5,336 | 5.2 |
| `quarz msrv` | 0 | 4,656 | 4.5 |
| `quarz udeps` | 0 | 5,024 | 4.9 |
| `quarz deny check --manifest-path .../Cargo.toml` | 0 | 5,336 | 5.2 |

---

## 3. Streaming CodeDB Memory Budget (`quarz_codedb`)

Target ceiling for `quarz_codedb` import and `stats --json` on read-only `/mnt/bigdrive/Projects/Alagaësia: World` (175 `.rs` files, 2,957 items, 2,465 unique blobs, 9,078 edges): **`< 4.5 MiB` (`< 4,608 KB`)**.

| Operation | Before (KB) | After (KB) | Budget (KB) | Notes |
|---|---:|---:|---:|---|
| `db import` | 4,264 | 4,040–4,356 | 4,608 | 3 consecutive runs (`4,356`, `4,040`, `4,144 KB`, ~`4.0–4.25 MiB`); unique call edges deduped via `edge_seen: Set<DigestKey>` and streamed through a temp `.edges` file (zero in-RAM `Vec<CallEdge>`); `16 KiB` chunks / `12 KiB` flush |
| `stats --json` | n/a (new) | 2,860–2,952 | 4,608 | 3 consecutive runs (`2,860`, `2,940`, `2,952 KB`, ~`2.8–2.9 MiB`); streaming LZ4 decoder + `PayloadScanner` state machine (`~161 KB` heap); verifies FNV-1a + BLAKE3 without loading `CodeDb` into RAM |
| `db grep` (W22) | — | 5,018 (`4.90 MB`) | — | Wave 22 streaming grep on `Alagaësia: World`: `21.28 ms`, 331 hits |
| `db log` (W23 target) | — | *(in progress)* | 4,096 | Target `< 4.0 MiB` (`< 4,096 KB`) Peak RSS without decompressing item blobs |

Sample `stats --json` output on read-only `/mnt/bigdrive/Projects/Alagaësia: World`:

```json
{"file_count":175,"item_count":2957,"unique_items":2465,"edge_count":9078,"blob_count":2465,"raw_bytes":3376828,"compressed_bytes":1384584,"compression_ratio":2.4388,"dedup_saved_items":492,"dedup_ratio":0.1663,"snapshot_id":"2bf5ea3841cba4ff5da52a2055be88c7dd4baa29920dfa2bf3cdf1c349edf8cc","tree_hash":"5f7888c28975aae3b1a758fda51fc99a48cebcc18688137e3b4aaa948cd338e3"}
```

### Key Memory Bounds

- **Import (`blood/libs/quarz_codedb/store.blood`):**
  - Reusable `toks: Vec<SemTok>`, `src_buf`, and `buf` across all `.rs` files.
  - Flushes serialized chunks at `12,288 B` (12 KiB) to a temp payload file (`16 KiB` initial buffer), then compresses with a bounded LZ4 sliding window (`16 KiB` read chunk + `64 KiB` history, `16 KiB` hash table).
  - Deduplicates call edges via `edge_seen: Set<DigestKey>` and streams unique edges through a temporary `.edges` file removed on exit (zero in-RAM `Vec<CallEdge>`).
  - Hex-encodes item BLAKE3 digests only for unique (non-duplicate) items.
- **Stats (`blood/libs/quarz_codedb/stats.blood`):**
  - `STATS_READ_CHUNK = 32 KiB`, `STATS_RING_HISTORY = 64 KiB`, `STATS_WIN_CAP = 128 KiB`.
  - Streams decompressed bytes straight through `PayloadScanner` (counts `file_count`, `item_count`, `unique_items`, `edge_count`, `blob_count`, captures only `snapshot_id` and `tree_hash`, verifies exact payload length, FNV-1a checksum, and BLAKE3 digest).
  - Emits single-line RFC 8259 JSON via `std.json.push_str_with` for `snapshot_id` and `tree_hash`.

---

## 4. Related Docs

- [Architecture](/docs/ARCHITECTURE.md)
- [CLI Reference](/docs/CLI.md)
- [Benchmarks](/docs/BENCHMARKS.md)
- [Tool Replacement Matrix](/docs/TOOL_REPLACEMENT_MATRIX.md)
