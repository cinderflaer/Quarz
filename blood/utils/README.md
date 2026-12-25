# Standalone Utilities (`blood/utils/`)

Focused pure Blood `0.0.23` utility libraries and CLIs used across the driver, LSP server, daemon client, formatter, benchmarking suite, and store maintenance workflows.

All **11** packages are workspace members via `"utils/*"` in [`/blood/workspace.blood`](/blood/workspace.blood).

## Quickstart

```sh
export BLOOD_CC=/run/current-system/sw/bin/clang
cd blood
blood check
blood lint
blood test --all-reaching
```

Every `.blood` file declares `namespace <pkg_name>` on line 1. All packages declare `entry: "<pkg>.main"` except `quarz_union_find`, which is a library-only package.

## Package Inventory (11 Packages)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_bench` | Benchmarking primitives: deterministic SplitMix64 PRNG (`Mix`), sample statistics (`Stats`), and arg/number parsing | `lib.blood` | — |
| `quarz_daemon_client` | Unix-domain-socket daemon client and fixed 16-byte LE binary wire codec (`QRZD` / legacy `BLZD` magic, deadline-bounded I/O, BLAKE3 daemon-id derivation) | `lib.blood` | — |
| `quarz_diag_parse` | Diagnostic line parser extracting inline Markdown spans (`MdInline`: text, code, bold, italic, link), line kinds, and source locations (`SourceLoc`) | `lib.blood` | — |
| `quarz_diff` | Budget-bounded line diff engine and unified diff formatter (`UnifiedRequest`, `Op`, `Hunk`, `HunkLine`) with UTF-8 validation | `lib.blood` | — |
| `quarz_find` | Filesystem search utility with entry kinds, match modes, ignore rules (`IgnoreRule`), and ASCII case sensitivity helpers | `lib.blood` | — |
| `quarz_fmt` | Rust source formatter (**0 diffs** across 488 RO files: `ripgrep` 105f, `serde` 208f, `Alagaësia: World` 175f; `rustfmt.toml` + `reorder_imports`; `bench 1024`: **`319.49 MB/s`**) with configurable newline style (`Lf`/`Crlf`/`Auto`), edition (`2021`/`2024`), and parallel execution support | `lib.blood` | [`quarz_par`](/blood/libs/README.md) |
| `quarz_lsp_core` | LSP 3.17 framing (`Content-Length` + JSON-RPC), incremental UTF-16/UTF-8 edit sync, lifecycle state machine, cancellation tracking, document symbols, hover, and diagnostics (`caps: [.Clock, .Env, .Fs, .Stdio, .Scheduler]`) | `lib.blood`, `index.blood`, `types.blood` | — |
| `quarz_perf_suite` | Performance benchmark manifest parser, runner, `TimingStats`/`BenchResult` collector, and FNV-1a hashing (16 MiB capture cap per trial) | `lib.blood` | — |
| `quarz_scaffold` | Project/package scaffolding helpers, 6 Rust Edition 2024 templates (`--bin`, `--lib`, `--workspace`, `--cli`, `--ecs`, `--wasm`, `--with-deny`, `--force`), package-name/path validation, and bounded iterative tree measurement (`MAX_TREE_DEPTH = 256`, `MAX_TREE_ENTRIES = 1_000_000`) | `lib.blood` | — |
| `quarz_store_gc` | Store garbage collector and cache manager for `.quarz`/`.blaze` stores (discovery, overflow-safe `parse_bytes`, symlink-safe bounded walk, age/LRU eviction, `--dry-run`, `--json`, strict path confinement) | `lib.blood` | — |
| `quarz_union_find` | Library-only disjoint-set (`UnionFind`) structure with rollback snapshots (`Snapshot`) and key/snapshot validation | `lib.blood` | — |

## Related Documentation

- [`/blood/README.md`](/blood/README.md) — Workspace inventory and NixOS quickstart
- [`/docs/LSP.md`](/docs/LSP.md) — LSP architecture built on `quarz_lsp_core` and `quarz_lsp_server`
- [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md) — Measured benchmark summary
- [`/blood/tools/README.md`](/blood/tools/README.md) — Core tooling consumers (`quarz_lsp_server`, `quarz_cargo_ops`, `quarz_fuzz_bench`)
