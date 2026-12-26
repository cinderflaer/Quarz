# Architecture

Quarz is a single-workspace, 100% Pure Blood `v0.0.23` repository rooted at [`/blood/workspace.blood`](/blood/workspace.blood).
The workspace holds **155 packages** (`897` `.blood` source files) written exclusively in Pure Blood. On the Wave 49 unified build (`feat/w49-unified`), native tests pass **2,801/2,801** with **918/918** live E2E checks (including `rustc`-free `PATH`) and **0** lint findings.

## Workspace Layout

| Group | Path | Packages | Responsibility |
|---|---|---:|---|
| Root | [`/blood/`](/blood/README.md) | 6 | `quarz_blood_driver`, `quarz_rules`, `quarz_replay`, `quarz_daemon_test`, `quarz_doctor`, `quarz_ffi` |
| Ecosystem | [`/blood/pkg/`](/blood/pkg/README.md) | 17 | Lexer/CST/AST/cfg, Cargo manifest/lock/deps/pins, SemVer, glob, LZ4, hashing, CAS, bundle, `inotify` watcher, diagnostics |
| Utilities | [`/blood/utils/`](/blood/utils/README.md) | 11 | `quarz_fmt`, `quarz_lsp_core`, `quarz_daemon_client`, `quarz_store_gc`, `quarz_scaffold`, `quarz_bench`, `quarz_find`, `quarz_diff`, `quarz_diag_parse`, `quarz_perf_suite`, `quarz_union_find` |
| Extra tools | `/blood/tools_extra/` | 2 | `quarz_mcp`, `quarz_store_audit` |
| Compiler | [`/blood/compiler/`](/blood/compiler/README.md) | 37 | Rust 1.101.0 frontend/semantic, macros/layout/traits, `quarz_build_script`, `quarz_resolve`, MIR/SSA/opt/mono, runtime/archive (`quarz_rust_rt`), object formats & 4 native dev backends (`quarz_x86_64`, `quarz_aarch64`, `quarz_wasm_emit`, `quarz_pe64`, plus `quarz_macho64`), Wave 30-33 engine packages (`quarz_cargo_graph`, `quarz_rust_typeck`, `quarz_std_catalog`, `quarz_crate_cache`, `quarz_hir_mir`, `quarz_workspace_builder`, `quarz_mir_codegen`), and Wave 34-36 LLVM + `lld` stack (`quarz_llvm_backend`, `quarz_llvm_crates`, `quarz_std_llvm`, `quarz_real_crates_llvm`, `quarz_bevy_llvm`, `quarz_qrs_desugar`, `quarz_game_rt_llvm`) |
| Core tools | [`/blood/tools/`](/blood/tools/README.md) | 51 | LSP server (**62** routed methods), daemon server (`--persist-dir`) & session, Cargo ops, build host, fuzz/bench, **301**-rule linter (`RULE_COUNT = 301`, incl. Rust 1.101.0 `let_underscore_drop_guard`), store codecs, `nm`, `ar`, test runner, doc gen, staticlib bundle, `quarz_proc_macro_host` (compiled `.so` + `dlopen`/`dlsym`), `quarz_registry`, `quarz_crates_scoreboard`, `quarz_e2e_suite`, `quarz_bevy_probe`, and ecosystem replacement submodules (`complexity`, `deadcode`, `hack`, `info`, `package`, `sbom`, `task`, `ws`, etc.) |
| Libraries | [`/blood/libs/`](/blood/libs/README.md) | 31 | `quarz_par`, `quarz_blake3`, `quarz_zstd`, `quarz_aead`, `quarz_ed25519`, `quarz_http`, `quarz_sql`, `quarz_elf_link`, `quarz_wasm_vm`, `quarz_codedb`, and core data-structure/codec libs |

`quarz_blood_driver` ([`/blood/quarz_blood_driver/`](/blood/quarz_blood_driver/)) declares explicit capability-scoped `deps:` on **75** workspace packages in [`/blood/quarz_blood_driver/package.blood`](/blood/quarz_blood_driver/package.blood). Compiling with `--release --opt 3` produces one ~19 MB native binary (Wave 49). See [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md) for section breakdown and per-command `VmHWM` audits.

## Compiler Pipeline

`quarz_blood_driver/lib.blood` chains these stages in order for standalone builds:

```mermaid
flowchart LR
    Src["Rust source (.rs)"] --> Mod["mod_loader / build.rs / macros"]
    Mod --> Lex["rust_lex"]
    Lex --> Parse["quarz_rust_parser"]
    Parse --> Res["quarz_rust_resolve"]
    Res --> Ty["quarz_rust_types + quarz_rust_unify"]
    Ty --> Bor["quarz_rust_borrow"]
    Bor --> Const["quarz_rust_const"]
    Const --> Mir["quarz_rust_mir"]
    Mir --> Ssa["quarz_rust_ssa"]
    Ssa --> Opt["quarz_rust_opt"]
    Opt --> Emit{"--emit / --target"}
    Emit -->|"ast / mir / ssa"| Text["Text IR summary"]
    Emit -->|"elf64"| X64["quarz_x86_64 + quarz_elf64 (+ quarz_elf_link)"]
    Emit -->|"aarch64"| A64["quarz_aarch64 (ELF64)"]
    Emit -->|"wasm"| Wasm["quarz_wasm_emit (+ quarz_wasm_vm)"]
    Emit -->|"pe64"| Pe["quarz_pe64 (Win64 PE32+)"]
```

### Four Native Backends

1. **x86-64 Linux ELF64 (`quarz_x86_64` + `quarz_elf64` + `quarz_elf_link`):** Default backend (`--emit elf64`). Supports single-object and multi-object emission (`--link-mode multi-obj`), virtual Cargo workspace linking, and dynamic Linux/NixOS ELF64 linking when it finds `-l`, `-L`, `#[link]`, or `extern "C"` (`w24_cmds.blood`, `dyn_ffi_codegen.blood`).
2. **AArch64 Linux ELF64 (`quarz_aarch64`):** Run with `--emit aarch64` or `--target aarch64-unknown-linux-gnu`. Emits valid `EM_AARCH64` ELF64 executables with an integrated pure-Blood simulator for testing.
3. **WebAssembly 1.0 (`quarz_wasm_emit` + `quarz_wasm_vm`):** Run with `--emit wasm`. Pairs with the pure-Blood `quarz_wasm_vm` interpreter for live differential parity checks against x86-64 ELF64 execution.
4. **Windows x86-64 PE32+ (`quarz_pe64`):** Run with `--emit pe64` or `--target x86_64-pc-windows-msvc`. Emits validated standalone Windows console executables.

An object emitter for Mach-O 64-bit (`quarz_macho64`) also lives in [`/blood/compiler/`](/blood/compiler/README.md).

## Core Subsystems

### Content-Addressed Cache (`quarz_cas`) and Compression

- `quarz_cas` stores content-addressed artifacts in v1 and v2 compact layouts (`v2-raw`, `v2-zstd`).
- Hashing uses `quarz_hash` (`xxh64`, `fnv1a64`, `sha256`) and `quarz_blake3`.
- Compression uses `quarz_lz4` (`QRZC` v1 framed and raw block), `quarz_zstd` (RFC 8878), and `quarz_store_flate` (Deflate/Inflate and Gzip).
- `quarz_store_gc` implements dry-run inspection (`store status`) and eviction planning (`store gc`).

### Resident Daemon (`quarz_daemon_server` and `quarz_daemon_client`) and `inotify` Watcher

The daemon listens on a Unix domain socket using the `QRZD` v1 binary wire protocol (`daemon_check.blood`, matched byte-for-byte by `quarz_daemon_client`):

```text
header (16B LE): magic("QRZD") | version(u16=1) | kind(u8) | flags(u8=0) | len(u32) | seq(u32)
```

Message kinds include `RUN` (`2`), `PING` (`3`), `PONG` (`4`), `STDOUT` (`8`), `STDERR` (`9`), `DONE` (`10`), and `ERR` (`12`). Passing `--persist-dir DIR` enables the LZ4+BLAKE3 warm workspace cache.

`quarz check` connects to a running daemon unless you pass `--no-daemon`, falling back to in-process checking if no socket listens. `quarz_watch` provides Linux `inotify` watching with debouncing (`--debounce-ms`, default `50` ms) and `--cmd check|lint|fmt|test` triggers routed through the daemon when available.

### LSP Server (`quarz_lsp_server` and `quarz_lsp_core`)

`quarz_lsp_server` runs a stdio JSON-RPC 2.0 `Content-Length`-framed event loop backed by `quarz_lsp_core`, exposing **62** routed LSP 3.17 methods (verified against `blood/tools/quarz_lsp_server/main.blood`). On `initialize`, it scans the workspace with `12` threads (`DEFAULT_SCAN_THREADS`) and maintains incremental UTF-16 document state across edits. Formatting delegates to `quarz_fmt`, and diagnostics integrate `quarz_lint_core` (**300** rules). See [`/docs/LSP.md`](/docs/LSP.md) for the method table and latency benchmarks.

### CodeDB (`quarz_codedb`)

[`/blood/libs/quarz_codedb/`](/blood/libs/quarz_codedb/) is a BLAKE3 content-addressed semantic store for Rust items (`fn`, `struct`, `enum`, `trait`, `impl`, `mod`, `const`, `type`, `use`), call-graph edges, and LZ4-compressed binary snapshots. It supports streaming `db import`, `db stats [--json]`, `db grep [--json]`, `db log [--limit N] [--json]`, `db symbols`, `db blame`, and `git-import`/`git-diff` within tight peak RSS budgets (see [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md)).

### Registry, Proc-Macros, Runtime, Scoreboard, and E2E Suite

- **`quarz_registry` (`/blood/tools/quarz_registry/`):** RFC 2789 crates.io sparse registry client with SHA-256 verification, safe gzip/tar unpacking (`fetch`, `update`, `search`), offline `vendor`, and `add` auto-version resolution.
- **`quarz_proc_macro_host` (`/blood/tools/quarz_proc_macro_host/`):** Pure-Blood procedural macro host (`75/75` tests) combining built-in derive expansion (`syn_lite`, `quote_engine`, **22+** Bevy/Serde/Encase/Clap/Thiserror/std derives) with content-addressed cached multi-derive `.so` compilation (`so_compiler.blood`: `Serialize`/`Deserialize`/`Component`/`Resource`/`Reflect`/custom derives via LLVM IR -> `clang -shared -fPIC -O2`) and live `dlopen`/`dlsym`/`dlclose` execution.
- **`quarz_llvm_backend`, `quarz_std_llvm`, `quarz_llvm_crates` (`/blood/compiler/`):** Wave 34-35 LLVM IR + `lld` stack wired live into `quarz build --backend llvm` (`-O0`..`-O3`, `-Clto=thin`, `-Cembed-metadata`, `--trim-paths`, `--lib` `mode=llvm-o3` real `ET_REL` `.o` `.rlib`): typed LLVM IR builder + `MirProgram -> .ll` translator (`PrintFormatted`, `PrintStrSlice`, `const_arrays`), **129**-symbol cached LLVM `-O3` `core`/`alloc`/`std` runtime (incl. live 4-pthread `Thread::spawn` + `Mutex` + atomics, `OnceLock`, `BTreeMap`, `VecDeque`, `Instant`, `fmt`), and `quarz_llvm_crates` achieving **`12/12` (100%) exact byte-for-byte stdout `RUN_PARITY`** (`LLVM 21 -O0` == `-O3` == `rustc -O`) + `rust-1.101-showcase` on the canonical LLVM harness suite.
- **`quarz_cargo_graph`, `quarz_rust_typeck`, `quarz_std_catalog`, `quarz_crate_cache`, `quarz_hir_mir`, `quarz_workspace_builder`, `quarz_mir_codegen` (`/blood/compiler/`):** Rust 1.101.0 compiler engine packages (`!` Never type, `#[optimize]`, `algebraic_*`, C-ABI variadics, `DropGuard`, `Allocator`, plus two-pass NLL move/borrow checker `borrowck.blood`), Cargo workspace/feature DAG planning (`quarz check --workspace`: `570`-pkg / `30`-wave Bevy 0.19 DAG), `.qmeta`/SHA-256/Unix `.rlib` multi-crate caching (real on-disk Cargo workspace + compiled `build.rs` + `quarz_std_llvm` -> LLVM `-O0`/`-O3` + `lld`, `100%` warm cache hit; `12/12` tests), and MIR-to-x86-64 ELF64 backend (`21/21` live tests).
- **`quarz_elf_link` (`/blood/libs/quarz_elf_link/`):** Distro-agnostic dynamic ELF64 `DT_NEEDED`/`PT_INTERP`/`DT_RUNPATH`/PLT/GOT linker supporting `libc.so.6`, `libm.so.6`, `libdl.so.2`, `libpthread.so.0`, `libvulkan.so.1`, and `libwayland-client.so.0`.
- **`quarz_bevy_probe` (`/blood/tools/quarz_bevy_probe/`):** Bevy 0.19 + `Alagaësia: World` Waves 0-10 probe runner and blocker matrix emitter (**29/29** `quarz check` pass, **29/29** isolated `--lib` `.rlib` `quarz build` pass: `11/11` Wave 0-3, `11/11` Wave 4-9, `7/7` Wave 10 workspace members; `mode=stub-meta` `.qmeta` + ELF64 `.o` stubs for full Bevy crates, distinct from `mode=llvm-o0`/`llvm-o3` real LLVM codegen on supported Rust crates).
- **`quarz_rust_rt` (`/blood/compiler/quarz_rust_rt/`):** Runtime object emitter and static archive bridge (`emit_stdlib_object`, `build_static_archive`, `link_with_external_deps`).
- **`quarz_test_runner`:** Transitive BLAKE3 skip cache for `#[test] fn` runs (bypass with `--no-skip` or `--all`).
- **`quarz_crates_scoreboard` (`/blood/tools/quarz_crates_scoreboard/`):** Timed head-to-head parity runner against unmodified crates.io crates, `rustfmt`, and `rustc 1.95.0`. See [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md).
- **`quarz_real_crates_llvm`, `quarz_bevy_llvm`, `quarz_qrs_desugar`, `quarz_game_rt_llvm` (`/blood/compiler/`):** Wave 36-45 LLVM + `.qrs` packages: `quarz_real_crates_llvm` (`23/23` tests; unified live 18-crate unmodified crates.io real-LLVM scoreboard: `parse 18/18`, `typeck 18/18`, `mir 18/18`, `O0 10/18`, `O3 13/18`, `oracle 18/18`, `parity 10/18` on `cfg-if`, `fnv`, `bitflags`, `unicode-ident`, `byteorder`, `subtle`, `fastrand`, `hex`, `log`, `serde`), `quarz_bevy_llvm` (`18/18` tests; RO 29-crate Bevy 0.19 Wave 0-9 + `Alagaësia: World` Wave 10 probe lowering **`13,977` real-body compiled LLVM `-O3` functions** totaling `422,831 B` `.text` and `14,006` global symbols, **`475`** in `Alagaësia: World`), `quarz_qrs_desugar` (`13/13` tests, wired into `quarz emit-rust <file.qrs>` and `quarz build` for `.qrs` files while leaving `.rs` files unchanged Rust 1.101.0), and `quarz_game_rt_llvm` (`4/4` tests; `21`-symbol SHA-256 cached LLVM `-O3` runtime linked alongside `216`-symbol `libquarz_std.a` and `60`-module / `388`-fn `libquarz_core_src.a` via `lld` in `quarz build --backend llvm`).
- **`quarz_hir_mir` (`mono_lower.blood`, `qmeta_mir.blood`) and `quarz_mir_codegen` (`std_rt_lower.blood`, `sym_resolve.blood`, `layout.blood`):** generic monomorphization, `.qmeta` MIR serialization (`qmeta_bridge.blood` + `multiwave_probe.blood` in `quarz_workspace_builder`, `572/572` across all `32` `Alagaësia: World` waves), `#[cfg]` pruning, `const &[u8]`/`[u8; N]`, cross-module trait defaults, `quarz_std_llvm` C-ABI lowering, slice arg ABI, closure combinators, `chunks_exact`/`iter_mut`/`bytes`, UFCS/cross-module `_RQ` symbol unification, and O(V+E) cycle-guarded memoized ADT layout computation.
- **`quarz_e2e_suite` (`/blood/tools/quarz_e2e_suite/`):** Pure-Blood E2E harness driving a compiled `quarz` binary inside isolated `TempDir` directories (**918/918** passing on Wave 45, including on a `rustc`-free `PATH`).

## Toolchain and Distribution

[`/flake.nix`](/flake.nix) and [`/nix/blood.nix`](/nix/blood.nix) pin Blood `v0.0.23` by SHA-256 across `x86_64-linux`, `aarch64-linux`, and `aarch64-darwin`. The derivation preserves the official Blood binary byte-for-byte (`dontFixup = true`, `dontStrip = true`) so `std-store` K2 sysroot integrity checks pass.

## Related Docs

- [`/docs/GETTING_STARTED.md`](/docs/GETTING_STARTED.md) - build, install, first project, and editor LSP setup
- [`/docs/CLI_REFERENCE.md`](/docs/CLI_REFERENCE.md) - categorized CLI reference
- [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) - live crates.io compilation scoreboard
- [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) - ecosystem replacement status
- [`/docs/ROADMAP_TO_100_PERCENT.md`](/docs/ROADMAP_TO_100_PERCENT.md) - active parity roadmap
