# Ecosystem Packages (`blood/pkg/`)

Core pure Blood `0.0.23` ecosystem packages providing Rust syntax foundations (`rust_*`), Cargo manifest/lockfile/dependency resolution, content-addressed storage (CAS), compression, hashing, bundling, diagnostics rendering, and `inotify` filesystem watching.

All **17** packages are workspace members via `"pkg/*"` in [`/blood/workspace.blood`](/blood/workspace.blood).

## Quickstart

```sh
export BLOOD_CC=/run/current-system/sw/bin/clang
cd blood
blood check
blood lint
blood test --all-reaching
```

Every `.blood` file declares `namespace <pkg_name>` on line 1. All packages declare `entry: "<pkg>.main"` except `cargo_manifest` and `rust_lex` (library-only, `src: "."`, `caps: []`).

## Category Summary

| Category | Packages | Highlights |
|---|---:|---|
| Rust Syntax & `cfg` Foundations | 5 | `rust_lex`, `rust_cst`, `rust_ast_expr`, `rust_ast_items`, `rust_cfg` |
| Cargo Manifest, Lock & Resolution | 5 | `cargo_manifest`, `quarz_deps`, `quarz_lock`, `quarz_pins`, `quarz_semver` |
| CAS, Hashing, Compression & Bundles | 4 | `quarz_cas`, `quarz_hash`, `quarz_lz4`, `quarz_bundle` |
| Watching, Globs & Diagnostics | 3 | `quarz_watch`, `quarz_glob`, `quarz_diag_render` |
| **Total** | **17** | 15 CLI/self-test + 2 library-only (`cargo_manifest`, `rust_lex`) |

## Package Inventory (17 Packages)

### Rust Syntax & `cfg` Foundations (5)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `rust_lex` | Library-only (`src: "."`, `caps: []`) zero-copy Rust 2021/2024 lexer and attribute/lifetime scanner | `lib.blood` | — |
| `rust_cst` | Lossless zero-copy Rust 2021/2024 green/red CST over a flat arena with error recovery (`caps: [.Clock, .Env, .Fs, .Stdio]`) | `lib.blood` | `rust_lex` |
| `rust_ast_expr` | Flat-arena Rust 2021/2024 Pratt expression, pattern, and type parser (`caps: [.Clock, .Env, .Fs, .Stdio]`) | `lib.blood` | `rust_lex`, `rust_cst` |
| `rust_ast_items` | Rust 2021/2024 item and signature parser (`fn`, `struct`, `enum`, `trait`, `impl`, `mod`, `use`) (`caps: [.Clock, .Env, .Fs, .Stdio]`) | `lib.blood` | `rust_lex`, `rust_cst` |
| `rust_cfg` | Parser and validator for Rust `#[cfg(...)]` / `cfg!(...)` predicate expressions | `lib.blood` | — |

### Cargo Manifest, Lock & Resolution (5)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `cargo_manifest` | Library-only (`src: "."`, `caps: []`) `Cargo.toml` and `Cargo.lock` parser and feature/dependency analyzer | `lib.blood` | — |
| `quarz_deps` | Dependency graph parser and resolver with duplicate, unknown-crate, cycle, and node-limit checks | `lib.blood` | — |
| `quarz_lock` | Parser for `quarz.lock` / `Cargo.lock` v3/v4 lockfiles | `lib.blood` | — |
| `quarz_pins` | Schema v1 pinned manifest handler with SHA-256 constants and validation | `lib.blood` | — |
| `quarz_semver` | SemVer 2.0 version and Cargo version-requirement parser and matcher | `lib.blood` | — |

### CAS, Hashing, Compression & Bundles (4)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_cas` | Content-addressed store codec (`QRZC` 32-byte header, v1, xxHash64 digest, 64 MiB cap) and compact v2 storage | `lib.blood`, `compact.blood` | [`quarz_blake3`](/blood/libs/README.md), `quarz_lz4`, [`quarz_zstd`](/blood/libs/README.md) |
| `quarz_hash` | Fast non-cryptographic hash primitives: FNV-1a 64-bit and xxHash64 | `lib.blood` | — |
| `quarz_lz4` | LZ4 block and `QRZC` frame compressor/decompressor with strict bounds and overflow checks | `lib.blood` | — |
| `quarz_bundle` | Deterministic portable bundle binary format (`QRZB` 32-byte header, sorted payloads, xxHash64 checksum, file modes) | `lib.blood` | — |

### Watching, Globs & Diagnostics (3)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_watch` | Incremental filesystem snapshotter, diff detector, and Linux `inotify` watcher supporting `--cmd check\|lint\|fmt\|test` triggers with daemon-connected dispatch (`run_watch_cmd_cli_with_daemon`, `ffi: inotify_init1, inotify_add_watch, inotify_rm_watch, read, close, poll`) | `lib.blood`, `inotify.blood` | — |
| `quarz_glob` | Glob pattern compiler and matcher with bounded token, branch, and nesting limits | `lib.blood` | — |
| `quarz_diag_render` | Diagnostic severity (`Error`/`Warning`/`Note`/`Help`) and labeled source-span renderer with ANSI color and `std.Json` derive support | `lib.blood` | — |

## Related Documentation

- [`/blood/README.md`](/blood/README.md) — Workspace inventory and NixOS quickstart
- [`/docs/ARCHITECTURE.md`](/docs/ARCHITECTURE.md) — System architecture and storage layer (Wave 22: **134** packages, **1,759** tests)
- [`/blood/compiler/README.md`](/blood/compiler/README.md) — Full compiler frontend/IR/codegen pipeline
- [`/blood/tools/README.md`](/blood/tools/README.md) — Daemon server and tooling consumers
