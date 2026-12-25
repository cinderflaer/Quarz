# Companion Libraries (`blood/libs/`)

Reusable pure Blood `0.0.23` libraries covering parallelism, cryptography, compression, binary/text codecs, data structures, linking, SQL, HTTP, WebAssembly execution, and Code-in-a-Database storage.

All packages are workspace members via `"libs/*"` in [`/blood/workspace.blood`](/blood/workspace.blood). There are **30** base libraries plus **1** Wave 16 addition ([`quarz_codedb`](/blood/libs/quarz_codedb/)), totaling **31** companion libraries.

## Quickstart

```sh
export BLOOD_CC=/run/current-system/sw/bin/clang
cd blood
blood check
blood lint
blood test --all-reaching
```

Every `.blood` file declares `namespace <pkg_name>` on line 1. All packages declare `entry: "<pkg>.main"` except `quarz_wasm_vm`, which sets `src: "."` as a library-only package.

## Category Summary

| Category | Packages | Highlights |
|---|---:|---|
| Concurrency & Crypto | 4 | `quarz_par`, `quarz_blake3`, `quarz_aead`, `quarz_ed25519` |
| Compression & Archives | 4 | `quarz_zstd`, `quarz_tar`, `quarz_zip`, `quarz_crc` |
| Encoding & Formats | 10 | `quarz_base64`, `quarz_hex`, `quarz_varint`, `quarz_cbor`, `quarz_csv`, `quarz_ini`, `quarz_toml`, `quarz_json_patch`, `quarz_utf8`, `quarz_ansi` |
| Data Structures & Text | 7 | `quarz_bitset`, `quarz_graph`, `quarz_interner`, `quarz_lru`, `quarz_regex`, `quarz_rope`, `quarz_bpe` |
| Systems, Runtime & CLI | 5 | `quarz_args`, `quarz_elf_link`, `quarz_http`, `quarz_sql`, `quarz_wasm_vm` |
| Code-in-a-Database (Wave 16) | 1 | `quarz_codedb` (added in Wave 16) |
| **Total** | **31** | **30 existing + 1 Wave 16 addition** |

## Package Inventory (31 Packages)

### Concurrency & Cryptography (4)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_par` | Reusable parallel execution library backed by `std.sys.Threads` (data-only portable structs + named worker functions) | `lib.blood` | — |
| `quarz_blake3` | BLAKE3 cryptographic hash (unrolled 7-round scalar compression, Merkle CV stack, streaming update, parallel `std.sys.Threads` hashing, keyed hash, KDF, XOF) | `blake3.blood` | `quarz_par` |
| `quarz_aead` | `AEAD_CHACHA20_POLY1305` (RFC 8439 §2.6–2.8) with ChaCha20, Poly1305, and SHA-256 primitives | `aead.blood`, `chacha20.blood`, `poly1305.blood`, `sha256.blood`, `main.blood` | — |
| `quarz_ed25519` | RFC 8032 Ed25519 signatures over Curve25519 in extended twisted Edwards coordinates with field, scalar, and SHA-512 modules | `ed25519.blood`, `fe.blood`, `scalar.blood`, `sha512.blood`, `main.blood` | — |

### Compression, Checksums & Archives (4)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_zstd` | RFC 8878 Zstandard constants, frame/block codec, and window handling | `lib.blood` | — |
| `quarz_tar` | POSIX `ustar` + PAX (`x`/`g`) tar reader/writer with GNU longname/longlink (`L`/`K`) read support, checksum verification, and path-traversal/symlink-escape validation | `lib.blood` | — |
| `quarz_zip` | ZIP archive reader and store-mode writer with IEEE CRC-32 verification and zip-slip path-traversal defense | `lib.blood` | — |
| `quarz_crc` | High-throughput CRC-32 IEEE (slicing-by-8), CRC-32C Castagnoli (slicing-by-8), Adler-32 (RFC 1950), and SipHash-2-4 | `quarz_crc.blood` | — |

### Encoding, Serialization & Text Formats (10)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_base64` | RFC 4648 Base64 and Base64URL encoder/decoder (`StdPadded`, `StdNoPad`, `UrlPadded`, `UrlNoPad`) with strict alphabet/padding validation | `lib.blood` | — |
| `quarz_hex` | Hexadecimal encoder/decoder, constant-time compare, and canonical `hexdump -C` formatter | `lib.blood` | — |
| `quarz_varint` | LEB128 (unsigned/signed), ZigZag, and Protobuf wire codec with strict overflow and canonical minimal-encoding checks | `lib.blood` | — |
| `quarz_cbor` | RFC 8949 deterministic CBOR encoder/decoder (major types 0–7, shortest floats/ints, canonical NaN, lexicographic map keys) | `lib.blood` | — |
| `quarz_csv` | RFC 4180 streaming CSV/TSV parser and writer (quoted fields, CRLF/LF/CR, UTF-8 BOM skipping, header map, strict validation) | `csv.blood` | — |
| `quarz_ini` | `.gitconfig` / `.editorconfig` / INI parser, query engine, and serializer (case-insensitive section/key matching, case-sensitive subsections) | `lib.blood` | — |
| `quarz_toml` | Strict TOML v1.0 parser and writer with RFC 3339 dates/times, Unicode escapes, multiline strings, inline tables, dotted keys, arrays of tables | `lib.blood`, `parser.blood`, `types.blood`, `writer.blood` | — |
| `quarz_json_patch` | RFC 6901 JSON Pointer and RFC 6902 JSON Patch evaluator, patch codec, and diff generator built on `std.json` | `quarz_json_patch.blood` | — |
| `quarz_utf8` | Strict RFC 3629 UTF-8 validator, scalar codec, boundary helpers, maximal-subpart lossy decoder, and terminal display-width engine | `lib.blood` | — |
| `quarz_ansi` | ANSI SGR color/style builder, zero-panic CSI/OSC escape stripper, ANSI-aware visible width, and box-drawing table renderer | `ansi.blood`, `main.blood` | — |

### Data Structures, Search & Tokenization (7)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_bitset` | Dense growable 64-bit word bitset and Roaring-style sparse `u32` bitset (`Array`, `Bitmap`, `Run` containers) | `quarz_bitset.blood` | — |
| `quarz_graph` | Directed graph algorithms: iterative Tarjan SCC, Kahn topological sort, cycle extraction, binary-heap Dijkstra, Cooper-Harvey-Kennedy dominators | `lib.blood` | — |
| `quarz_interner` | String interner with `SymId(u32)`, contiguous byte slab, zero-alloc-on-hit open-addressing table, reverse lookup, and binary snapshot codec | `interner.blood` | — |
| `quarz_lru` | O(1) bounded LRU and TinyLFU/Clock cache with byte-budget eviction, flat node slabs, intrusive freelist, and 4-bit Count-Min Sketch aging | `lru.blood` | — |
| `quarz_regex` | Linear-time Thompson NFA (PikeVM) + lazy DFA regex engine (O(M·N) worst case, zero ReDoS, char classes, bounded quantifiers, anchors, captures) | `regex.blood` | — |
| `quarz_rope` | Flat-arena AVL-balanced piece-table rope with O(log N) insert, delete, replace, `byte_to_line`, `line_to_byte`, and UTF-8 boundary checking | `quarz_rope.blood` | — |
| `quarz_bpe` | Byte-level Byte-Pair Encoding (BPE) tokenizer with contiguous vocab slab, O(1) rank-indexed merge table, trainer, serializer, and linked-list encoder | `bpe.blood`, `main.blood` | — |

### Systems, Linking, Web & CLI (5)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_args` | Typed CLI flag/subcommand parser (`Bool`, `Str`, `U64`, `StrList`) with Levenshtein typo suggestions and usage/help rendering | `lib.blood` | — |
| `quarz_elf_link` | ELF64 static linker merging `ET_REL` objects, resolving global/weak/local symbols, applying x86-64 relocations, emitting standalone `ET_EXEC` Linux binaries | `elf_object.blood`, `linker.blood`, `main.blood` | — |
| `quarz_http` | Strict HTTP/1.1 request/response parser and builder (RFC 9112) with chunked transfer-encoding codec and URI handling | `http.blood`, `chunked.blood`, `types.blood`, `uri.blood`, `main.blood` | — |
| `quarz_sql` | In-memory SQL engine (`CREATE TABLE`, `INSERT INTO`, `SELECT`, hash equijoin `INNER JOIN`, `WHERE`, `GROUP BY`, aggregates, `DISTINCT`, `ORDER BY`, `LIMIT`/`OFFSET`, `NULL`) | `lib.blood`, `lexer.blood`, `parser.blood`, `engine.blood`, `types.blood` | — |
| `quarz_wasm_vm` | Library-only (`src: "."`) WebAssembly 1.0 binary decoder and stack-machine interpreter (`i32`/`i64`, locals, globals, linear memory, structured control flow, `Trap` errors) | `lib.blood` | — |

### Code-in-a-Database (1)

| Package | Role | Status |
|---|---|---|
| [`quarz_codedb`](/blood/libs/quarz_codedb/) | Code-in-a-Database library: BLAKE3 content-addressed semantic store of Rust items, call-graph edges, LZ4-compressed binary snapshots, semantic diffing, bidirectional import/export, Wave 17 `git-import`/`git-diff` (`7.86 MB` Peak RSS on `Alagaësia: World` 175f RO), Wave 18 `db symbols`/`db blame`, Wave 21 `db stats [--json]` (`16.16 ms`, **`4.24 MB`** RSS), Wave 22 streaming `db grep` (**`21.28 ms`**, **`4.90 MB`** RSS, 331 hits), and Wave 23 streaming `db log` (`<4.0 MB` RSS target). | Shipped (W16–W18, W21 `stats`, W22 `grep`; W23 `log` in progress) |

## Related Documentation

- [`/blood/README.md`](/blood/README.md) — Workspace inventory and NixOS quickstart
- [`/docs/ARCHITECTURE.md`](/docs/ARCHITECTURE.md) — System architecture and dependency graph
- [`/blood/compiler/README.md`](/blood/compiler/README.md) — Compiler pipeline packages
- [`/blood/tools/README.md`](/blood/tools/README.md) — Developer tools, LSP server, daemon, and staticlib bundle
