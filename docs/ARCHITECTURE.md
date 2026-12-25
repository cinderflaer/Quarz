# Architecture

Quarz is a single-workspace, 100% Pure Blood `v0.0.23` repository rooted at [`/blood/workspace.blood`](/blood/workspace.blood).
On base commit `e81bf5d24a` (Wave 20 landed), the workspace contains **129 packages** (`581` `.blood` source files, **1,510/1,510** native tests passing, **0** lint findings, **294/294** master E2E checks) and zero `.zig`, `.py`, `.js`, `.c`, `.rs`, or `.sh` files.

## Workspace Layout

| Group | Path | Packages | Responsibility |
|---|---|---:|---|
| Root | [`/blood/`](/blood/README.md) | 6 | `quarz_blood_driver`, `quarz_rules`, `quarz_replay`, `quarz_daemon_test`, `quarz_doctor`, `quarz_ffi` |
| Ecosystem | [`/blood/pkg/`](/blood/pkg/README.md) | 17 | Lexer/CST/AST/cfg, Cargo manifest/lock/deps/pins, SemVer, glob, LZ4, hashing, CAS, bundle, `inotify` watcher, diagnostics |
| Utilities | [`/blood/utils/`](/blood/utils/README.md) | 11 | `quarz_fmt`, `quarz_lsp_core`, `quarz_daemon_client`, `quarz_store_gc`, `quarz_scaffold`, `quarz_bench`, `quarz_find`, `quarz_diff`, `quarz_diag_parse`, `quarz_perf_suite`, `quarz_union_find` |
| Extra tools | `/blood/tools_extra/` | 2 | `quarz_mcp`, `quarz_store_audit` |
| Compiler | [`/blood/compiler/`](/blood/compiler/README.md) | 21 | Rust frontend/semantic (10), MIR/SSA/opt/mono (4), runtime/archive/ThinLTO (`quarz_rust_rt`), object formats & codegen (6) |
| Core tools | [`/blood/tools/`](/blood/tools/README.md) | 41 | LSP server (**45** routed methods), daemon server & session, Cargo ops, build host, fuzz/bench, **200**-rule linter, store codecs, `nm`, `ar`, test runner, doc gen, staticlib bundle, `quarz_proc_macro_host`, `quarz_registry`, `quarz_e2e_suite`, 10 W19 submodules (`miri`, `expand`, `udeps`, `nextest`, `cov`, `bench_cmp`, `deny`, `outdated`, `toolchain`, `loc`), and 7 W20 submodules (`asm`, `fix`, `semver_check`, `profile`, `msrv`, `license`, `release`) |
| Libraries | [`/blood/libs/`](/blood/libs/README.md) | 31 | `quarz_par`, `quarz_blake3`, `quarz_zstd`, `quarz_aead`, `quarz_ed25519`, `quarz_http`, `quarz_sql`, `quarz_elf_link`, `quarz_wasm_vm`, `quarz_codedb`, and core data-structure/codec libs |

`quarz_blood_driver` declares explicit capability-scoped `deps:` on **58** workspace packages in [`/blood/quarz_blood_driver/package.blood`](/blood/quarz_blood_driver/package.blood), producing a single `9.0 MB` `--release --opt 3` binary. See [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md) for the Wave 21 binary bloat and per-command `VmHWM` audit.

## Compiler Dataflow

`compile_source` in `/blood/quarz_blood_driver/lib.blood` chains the compiler pipeline stages sequentially:

```mermaid
flowchart LR
    Src["Rust source (.rs)"] --> Mod["mod_loader / macro preprocess"]
    Mod --> Lex["rust_lex"]
    Lex --> Parse["quarz_rust_parser"]
    Parse --> Res["quarz_rust_resolve"]
    Res --> Ty["quarz_rust_types + quarz_rust_unify"]
    Ty --> Bor["quarz_rust_borrow"]
    Bor --> Const["quarz_rust_const"]
    Const --> Mir["quarz_rust_mir"]
    Mir --> Ssa["quarz_rust_ssa"]
    Ssa --> Opt["quarz_rust_opt"]
    Opt --> Emit{"--emit target"}
    Emit -->|ast / mir / ssa| Text["Text IR summary"]
    Emit -->|elf64| X64["quarz_x86_64 + quarz_elf64 (+ quarz_elf_link)"]
    Emit -->|aarch64| A64["quarz_aarch64"]
    Emit -->|pe64| Pe["quarz_pe64"]
    Emit -->|wasm| Wasm["quarz_wasm_emit (+ quarz_wasm_vm parity)"]
```

- **Multi-object & virtual workspace linking:** `quarz-blood build --link-mode multi-obj` emits separate ELF64 object files and links them using pure-Blood `quarz_elf_link` (scoped to `--emit elf64`). Virtual Cargo workspaces (`[workspace]` without root `src/main.rs`) are auto-detected in `cmd_build` and compiled via `build_cargo_workspace_multi_obj`.
- **IR & object targets:** `quarz_macho64` and `quarz_pe64` are implemented in [`/blood/compiler/`](/blood/compiler/README.md).
- **Parity validation:** `parity_tests.blood` in `quarz_blood_driver` verifies **74** live x86-64 ELF64 executions against the pure-Blood `quarz_wasm_vm` interpreter (`Vec`, `String`, `Box`, `Option`/`Result`+`?`, `trait`, generic structs, capturing closures, `panic!`, virtual workspaces).

## Subsystems

### Resident Daemon (`quarz_daemon_server` & `quarz_daemon_client`)

The daemon communicates over a Unix domain socket using the `QRZD` v1 binary wire protocol (`daemon_check.blood`, matching `quarz_daemon_client` byte-for-byte):

```
header (16B LE): magic("QRZD") | version(u16=1) | kind(u8) | flags(u8=0) | len(u32) | seq(u32)
```

Message kinds include `RUN` (`2`), `PING` (`3`), `PONG` (`4`), `STDOUT` (`8`), `STDERR` (`9`), `DONE` (`10`), and `ERR` (`12`). `quarz-blood check` attempts to connect to the running daemon automatically unless `--no-daemon` is passed, falling back cleanly to in-process checking when no socket is listening.

### Content-Addressed Store (`quarz_cas`) & Compression

- `quarz_cas` stores content-addressed artifacts with v1 and v2 compact layouts (`v2-raw`, `v2-zstd`).
- Hashing uses `quarz_hash` (`xxh64`, `fnv1a64`, `sha256`) and `quarz_blake3`.
- Compression uses `quarz_lz4` (`QRZC` v1 framed and raw block), `quarz_zstd` (RFC 8878), and `quarz_store_flate` (Deflate/Inflate and Gzip).
- `quarz_store_gc` handles dry-run inspection (`store status`) and eviction planning (`store gc`).
- `quarz_watch` provides Linux `inotify` watching with debouncing and `--cmd check|lint|fmt|test` triggers.

### LSP Server (`quarz_lsp_server` & `quarz_lsp_core`)

`quarz_lsp_server` runs a stdio JSON-RPC 2.0 `Content-Length`-framed event loop backed by `quarz_lsp_core`. On `initialize`, it indexes the workspace with `12` scan threads (`DEFAULT_SCAN_THREADS`) and maintains incremental UTF-16 document state across edits. Formatting delegates directly to `quarz_fmt` (**0 diffs** across 488 RO files, **`316.85 MB/s`** `bench 1024`), and diagnostics integrate `quarz_lint_core` (**200** rules). See [`/docs/LSP.md`](/docs/LSP.md) for all **45** routed methods.

### CodeDB (`quarz_codedb`)

[`/blood/libs/quarz_codedb/`](/blood/libs/quarz_codedb/) is a BLAKE3 content-addressed semantic store for Rust items (`fn`, `struct`, `enum`, `trait`, `impl`, `mod`, `const`, `type`, `use`), call-graph edges, and LZ4-compressed binary snapshots. Wave 17 added `git-import`/`git-diff` (`7.86 MB` Peak RSS on `Alagaësia: World` 175f RO), Wave 18 wired `db symbols` and `db blame`, and Wave 21 adds `db stats <db> [--json]` streaming RFC 8259 JSON stats.

### Registry, Proc-Macros, Runtime, Test Skipping & E2E Suite

- **`quarz_registry` (`/blood/tools/quarz_registry/`):** RFC 2789 crates.io sparse registry client with SHA-256 verification, safe gzip/tar unpacking (`fetch`, `update`, `search`), offline `vendor`, and `add` auto-version resolution.
- **`quarz_proc_macro_host` (`/blood/tools/quarz_proc_macro_host/`):** Built-in procedural macro expansion supporting **22** Bevy/Serde/Encase/Clap/Thiserror/std derives.
- **`quarz_rust_rt` (`/blood/compiler/quarz_rust_rt/`):** Runtime object emitter, static archive builder, and ThinLTO linker bridge (`emit_stdlib_object`, `build_static_archive`, `link_with_external_deps`).
- **`quarz_test_runner` smart skip cache:** Transitive BLAKE3 skip cache for `#[test] fn` runs (bypass with `--no-skip` or `--all`).
- **`quarz_e2e_suite` (`/blood/tools/quarz_e2e_suite/`):** Pure-Blood master E2E verification harness driving `quarz-blood` inside isolated `TempDir` directories (**294/294** passing in Wave 20; expanding to **355+** in Wave 21).
- **Compact memory & LZ4 daemon snapshots:** Wave 20 `ripgrep` LSP `VmRSS` **`10.28 MB`** (`6.61 MB` Δ) and `Alagaësia: World` **`10.84 MB`** (`550 ns` def).

### Wave 20 Landed & Wave 21 Extensions

Landed on `e81bf5d24a` (Wave 20):
- **7 ecosystem submodules (`blood/quarz_blood_driver/w20_cmds.blood`):** `quarz_asm`, `quarz_fix`, `quarz_semver_check`, `quarz_profile`, `quarz_msrv`, `quarz_license`, and `quarz_release`.
- **AVX2 `-O3` & TCO/TRE codegen:** `quarz -O3` beats `rustc -O` on `fib(35)` (`20.37` vs `21.30 ms`) and `vec_sum(1M)` (`6.18` vs `7.19 ms`).
- **`quarz_lint_core` (`RULE_COUNT = 200`):** Expanded Clippy-class engine to 200 built-in rules (+45 vs W19) with 0 lint findings across the workspace.
- **`quarz_lsp_server` (`45` routed methods):** Added `codeLens/resolve`, `workspace/willRenameFiles`, `rust-analyzer/runnables`, and `rust-analyzer/relatedTests`.
- **`quarz_daemon_server`:** Pipelined RPC `bench-pipe 2000 16` (**`1.5 µs` p50**, `1.8 µs` p99) and `stats --json`.
- **Upgraded `utils/quarz_scaffold`:** 6 Rust Edition 2024 templates (`--bin`, `--lib`, `--workspace`, `--cli`, `--ecs`, `--wasm`, `--with-deny`, `--force`).
- **`quarz_e2e_suite` (`294/294`):** Added `cases_w20.blood`.

Wave 21 additions:
- [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md) — Binary bloat breakdown and per-command `VmHWM` audit.
- `db stats <db> [--json]` — Streaming RFC 8259 JSON stats in `quarz_codedb`.
- `quarz_e2e_suite` expansion from **294** to **355+** live compiled-binary scenarios.
- See [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) for the full ecosystem matrix.

## Toolchain & Distribution

[`/flake.nix`](/flake.nix) and [`/nix/blood.nix`](/nix/blood.nix) pin Blood `v0.0.23` by SHA-256 across `x86_64-linux`, `aarch64-linux`, and `aarch64-darwin`. The official Blood binary is kept byte-identical (`dontFixup = true`, `dontStrip = true`) so `std-store` K2 sysroot integrity checks pass.
