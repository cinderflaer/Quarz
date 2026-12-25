# Architecture

Quarz is a single-workspace, 100% Pure Blood `v0.0.23` repository rooted at [`/blood/workspace.blood`](/blood/workspace.blood).
On base commit `1ff7e752ba` (Wave 16 merged), the workspace contains **111 packages** (`455` `.blood` source files, **1,035** native tests, **0** lint findings) and zero `.zig`, `.py`, `.js`, `.c`, or `.rs` files.

## Workspace Layout

| Group | Path | Packages | Responsibility |
|---|---|---:|---|
| Root | [`/blood/`](/blood/README.md) | 6 | `quarz_blood_driver`, `quarz_rules`, `quarz_replay`, `quarz_daemon_test`, `quarz_doctor`, `quarz_ffi` |
| Ecosystem | [`/blood/pkg/`](/blood/pkg/README.md) | 17 | Lexer/CST/AST/cfg, Cargo manifest/lock/deps/pins, SemVer, glob, LZ4, hashing, CAS, bundle, `inotify` watcher, diagnostics |
| Utilities | [`/blood/utils/`](/blood/utils/README.md) | 11 | `quarz_fmt`, `quarz_lsp_core`, `quarz_daemon_client`, `quarz_store_gc`, `quarz_scaffold`, `quarz_bench`, `quarz_find`, `quarz_diff`, `quarz_diag_parse`, `quarz_perf_suite`, `quarz_union_find` |
| Extra tools | `/blood/tools_extra/` | 2 | `quarz_mcp`, `quarz_store_audit` |
| Compiler | [`/blood/compiler/`](/blood/compiler/README.md) | 21 | Rust frontend/semantic (10), MIR/SSA/opt/mono (4), runtime/archive/ThinLTO (`quarz_rust_rt`), object formats & codegen (6) |
| Core tools | [`/blood/tools/`](/blood/tools/README.md) | 23 | LSP server, daemon server & session, Cargo ops, build host, fuzz/bench, 82-rule linter, store codecs, `nm`, `ar`, test runner (smart skip cache), doc gen, staticlib bundle, `quarz_proc_macro_host`, `quarz_registry` |
| Libraries | [`/blood/libs/`](/blood/libs/README.md) | 31 | `quarz_par`, `quarz_blake3`, `quarz_zstd`, `quarz_aead`, `quarz_ed25519`, `quarz_http`, `quarz_sql`, `quarz_elf_link`, `quarz_wasm_vm`, `quarz_dwarf`, `quarz_codedb`, and core data-structure/codec libs |

`quarz_blood_driver` declares explicit capability-scoped `deps:` on **40** workspace packages in `/blood/quarz_blood_driver/package.blood`, producing a single `5.3 MB` `--release --opt 3` binary.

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
    Emit -->|wasm| Wasm["quarz_wasm_emit (+ quarz_wasm_vm parity)"]
```

- **Multi-object linking:** `quarz-blood build --link-mode multi-obj` emits separate ELF64 object files and links them using pure-Blood `quarz_elf_link` (currently scoped to `--emit elf64`).
- **IR & object targets:** `quarz_macho64` and `quarz_pe64` are also implemented in [`/blood/compiler/`](/blood/compiler/README.md).
- **Parity validation:** `parity_tests.blood` in `quarz_blood_driver` verifies emitted x86-64 ELF64 execution against the pure-Blood `quarz_wasm_vm` interpreter.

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
- `quarz_watch` provides Linux `inotify` watching with debouncing for daemon and CLI workflows.

### LSP Server (`quarz_lsp_server` & `quarz_lsp_core`)

`quarz_lsp_server` runs a stdio JSON-RPC 2.0 `Content-Length`-framed event loop backed by `quarz_lsp_core`. On `initialize`, it indexes the workspace with `12` scan threads (`DEFAULT_SCAN_THREADS`) and maintains incremental UTF-16 document state across edits. Formatting delegates directly to `quarz_fmt`, and diagnostics integrate `quarz_lint_core` (82 rules). See [`/docs/LSP.md`](/docs/LSP.md) for the full method list.

### CodeDB (`quarz_codedb`, Wave 16)

[`/blood/libs/quarz_codedb/`](/blood/libs/quarz_codedb/) adds a BLAKE3 content-addressed semantic store for Rust items (`fn`, `struct`, `enum`, `trait`, `impl`, `mod`, `const`, `type`, `use`), call-graph edges, and snapshot history persisted in LZ4-compressed binary snapshots.

### Registry, Proc-Macros, Runtime & Smart Test Skipping (Wave 16)

- **`quarz_registry` (`/blood/tools/quarz_registry/`):** RFC 2789 crates.io sparse registry client with SHA-256 verification and safe gzip/tar unpacking (`fetch`, `update`, `search`).
- **`quarz_proc_macro_host` (`/blood/tools/quarz_proc_macro_host/`):** Built-in procedural macro expansion supporting **22** Bevy/Serde/Encase/Clap/Thiserror/std derives.
- **`quarz_rust_rt` (`/blood/compiler/quarz_rust_rt/`):** Runtime object emitter, static archive builder, and ThinLTO linker bridge (`emit_stdlib_object`, `build_static_archive`, `link_with_external_deps`).
- **`quarz_test_runner` smart skip cache:** Transitive BLAKE3 skip cache for `#[test] fn` runs (bypass with `--no-skip` or `--all`).
- **Compact memory & LZ4 daemon snapshots:** Compact `Token`/`Node` representations, batched LSP scanning, and LZ4-compressed daemon snapshots cut `Alagaësia: World` LSP `VmRSS` by **71.2%** (`67,676 kB` → `19,504 kB`).

### Wave 17 Roadmap (In Progress)

Not yet merged on base commit `1ff7e752ba`:
- **`quarz_e2e_suite` (Stream 6):** Pure-Blood master E2E verification harness driving `quarz-blood` across subcommands and error paths inside isolated `TempDir` directories.
- **CodeDB Git support (Stream 6):** `git-import <repo> [rev]` / `git-diff <repo> <revA> <revB>` and streaming `<8 MB` Peak RSS optimization on 172-file `Alagaësia: World` (read-only).
- **Ecosystem & quality expansions:** `quarz vendor`, **105+** Clippy lint rules (up from `82`), **25+** LSP 3.17 methods (up from `24`), and virtual workspace builds.

## Toolchain & Distribution

[`/flake.nix`](/flake.nix) and [`/nix/blood.nix`](/nix/blood.nix) pin Blood `v0.0.23` by SHA-256 across `x86_64-linux`, `aarch64-linux`, and `aarch64-darwin`. The official Blood binary is kept byte-identical (`dontFixup = true`, `dontStrip = true`) so `std-store` K2 sysroot integrity checks pass.
