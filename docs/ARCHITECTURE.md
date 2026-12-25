# Architecture

Quarz is a single-workspace, 100% Pure Blood `v0.0.23` repository rooted at [`/blood/workspace.blood`](/blood/workspace.blood).
On base commit `f52d0ad18d` (Wave 22 landed), the workspace contains **134 packages** (`649` `.blood` source files, **1,759/1,759** native tests passing, **0** lint findings, **501/501** master E2E checks) and zero `.zig`, `.py`, `.js`, `.c`, `.rs`, or `.sh` files.

## Workspace Layout

| Group | Path | Packages | Responsibility |
|---|---|---:|---|
| Root | [`/blood/`](/blood/README.md) | 6 | `quarz_blood_driver`, `quarz_rules`, `quarz_replay`, `quarz_daemon_test`, `quarz_doctor`, `quarz_ffi` |
| Ecosystem | [`/blood/pkg/`](/blood/pkg/README.md) | 17 | Lexer/CST/AST/cfg, Cargo manifest/lock/deps/pins, SemVer, glob, LZ4, hashing, CAS, bundle, `inotify` watcher, diagnostics |
| Utilities | [`/blood/utils/`](/blood/utils/README.md) | 11 | `quarz_fmt`, `quarz_lsp_core`, `quarz_daemon_client`, `quarz_store_gc`, `quarz_scaffold`, `quarz_bench`, `quarz_find`, `quarz_diff`, `quarz_diag_parse`, `quarz_perf_suite`, `quarz_union_find` |
| Extra tools | `/blood/tools_extra/` | 2 | `quarz_mcp`, `quarz_store_audit` |
| Compiler | [`/blood/compiler/`](/blood/compiler/README.md) | 21 | Rust frontend/semantic (10), MIR/SSA/opt/mono (4), runtime/archive/ThinLTO (`quarz_rust_rt`), object formats & codegen (6) |
| Core tools | [`/blood/tools/`](/blood/tools/README.md) | 46 | LSP server (**58** routed methods), daemon server (`--persist-dir`) & session, Cargo ops, build host, fuzz/bench, **280**-rule linter, store codecs, `nm`, `ar`, test runner, doc gen, staticlib bundle, `quarz_proc_macro_host`, `quarz_registry`, `quarz_e2e_suite`, 10 W19 submodules, 7 W20 submodules, 2 W21 submodules (`quarz_task`, `quarz_package`), and 3 W22 submodules (`quarz_deadcode`, `quarz_sbom`, `quarz_ws`) |
| Libraries | [`/blood/libs/`](/blood/libs/README.md) | 31 | `quarz_par`, `quarz_blake3`, `quarz_zstd`, `quarz_aead`, `quarz_ed25519`, `quarz_http`, `quarz_sql`, `quarz_elf_link`, `quarz_wasm_vm`, `quarz_codedb`, and core data-structure/codec libs |

`quarz_blood_driver` declares explicit capability-scoped `deps:` on **63** workspace packages in [`/blood/quarz_blood_driver/package.blood`](/blood/quarz_blood_driver/package.blood), producing a single `10 MB` `--release --opt 3` binary. See [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md) for the binary bloat and per-command `VmHWM` audit.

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

`quarz_lsp_server` runs a stdio JSON-RPC 2.0 `Content-Length`-framed event loop backed by `quarz_lsp_core`. On `initialize`, it indexes the workspace with `12` scan threads (`DEFAULT_SCAN_THREADS`) and maintains incremental UTF-16 document state across edits. Formatting delegates directly to `quarz_fmt` (**0 diffs** across 488 RO files, **`319.49 MB/s`** `bench 1024`), and diagnostics integrate `quarz_lint_core` (**280** rules). See [`/docs/LSP.md`](/docs/LSP.md) for all **58** routed methods.

### CodeDB (`quarz_codedb`)

[`/blood/libs/quarz_codedb/`](/blood/libs/quarz_codedb/) is a BLAKE3 content-addressed semantic store for Rust items (`fn`, `struct`, `enum`, `trait`, `impl`, `mod`, `const`, `type`, `use`), call-graph edges, and LZ4-compressed binary snapshots. Wave 17 added `git-import`/`git-diff` (`7.86 MB` Peak RSS on `Alagaësia: World` 175f RO), Wave 18 wired `db symbols` and `db blame`, Wave 21 landed `db stats <db> [--json]` (**`16.16 ms`**, **`4.24 MB`** RSS), Wave 22 landed streaming `db grep` (**`21.28 ms`**, **`4.90 MB`** RSS, 331 hits on `Alagaësia: World`), and Wave 23 adds streaming `db log` (`<4.0 MB` RSS target).

### Registry, Proc-Macros, Runtime, Test Skipping & E2E Suite

- **`quarz_registry` (`/blood/tools/quarz_registry/`):** RFC 2789 crates.io sparse registry client with SHA-256 verification, safe gzip/tar unpacking (`fetch`, `update`, `search`), offline `vendor`, and `add` auto-version resolution.
- **`quarz_proc_macro_host` (`/blood/tools/quarz_proc_macro_host/`):** Built-in procedural macro expansion supporting **22** Bevy/Serde/Encase/Clap/Thiserror/std derives.
- **`quarz_rust_rt` (`/blood/compiler/quarz_rust_rt/`):** Runtime object emitter, static archive builder, and ThinLTO linker bridge (`emit_stdlib_object`, `build_static_archive`, `link_with_external_deps`).
- **`quarz_test_runner` smart skip cache:** Transitive BLAKE3 skip cache for `#[test] fn` runs (bypass with `--no-skip` or `--all`).
- **`quarz_e2e_suite` (`/blood/tools/quarz_e2e_suite/`):** Pure-Blood master E2E verification harness driving `quarz-blood` inside isolated `TempDir` directories (**501/501** passing in Wave 22; expanding to **570+** in Wave 23).
- **Compact memory & LZ4 daemon snapshots:** Wave 22 `ripgrep` LSP `VmRSS` **`9.91 MB`** (sub-10 MB) and `Alagaësia: World` cold **`19.0 ms`**, `comp` **`23.86 µs`**, `def` **`500 ns`**.

### Wave 22 Landed & Wave 23 Extensions

Landed on `f52d0ad18d` (Wave 22):
- **3 new ecosystem submodules (`blood/quarz_blood_driver/w22_cmds.blood`):** `quarz_deadcode` (`deadcode`, **`10.47–14.97 ms`**), `quarz_sbom` (`sbom` CycloneDX 1.5 / SPDX 2.3, **`3.73–6.98 ms`**), and `quarz_ws` (`ws`, **`6.86–10.92 ms`**).
- **Standalone CLI apps (`mini_wc`/`mini_grep`):** **36.6–41.6×** faster than cold `cargo -r` / **2.41–2.60×** faster than warm `cargo -r`, **93.5–95.0×** smaller bins (`5,936–6,016 B`).
- **AArch64 ELF64 backend (`build --target aarch64-unknown-linux-gnu`):** **`8.53 ms`** compile, **`4,324 B`** valid `EM_AARCH64` ELF64 binary (4 native targets: `x86-64`, `AArch64`, `PE64`, `WASM`).
- **`quarz_lint_core` (`RULE_COUNT = 280`):** Expanded Clippy-class engine to 280 built-in rules (+40 vs W21), **`121.6 MB/s`** `bench 500`, 0 lint findings across workspace.
- **`quarz_lsp_server` (`58` routed methods):** Added `documentColor`, `colorPresentation`, `matchingBrace`, `joinLines`, `moveItem`, plus cross-crate workspace `rename`.
- **`quarz_daemon_server`:** Added `--persist-dir` LZ4+BLAKE3 warm workspace cache (`bench-pipe 2000 16`: **`1.6 µs` p50**, `1.9 µs` p99).
- **`db grep` & `quarz_e2e_suite` (`501/501`):** Streaming `db grep` (`21.28 ms`, `4.90 MB` RSS) and `cases_w22.blood`.

Wave 23 additions (in progress):
- `complexity`, `hack`, and `info` CLI submodules.
- Coverage-guided `fuzz` engine.
- Streaming `db log <db> [--limit N] [--json]` (`<4.0 MB` RSS target).
- `quarz_e2e_suite` expansion from **501** to **570+** live compiled-binary E2E scenarios.
- See [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) for the full ecosystem matrix.

## Toolchain & Distribution

[`/flake.nix`](/flake.nix) and [`/nix/blood.nix`](/nix/blood.nix) pin Blood `v0.0.23` by SHA-256 across `x86_64-linux`, `aarch64-linux`, and `aarch64-darwin`. The official Blood binary is kept byte-identical (`dontFixup = true`, `dontStrip = true`) so `std-store` K2 sysroot integrity checks pass.
