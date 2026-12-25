# Quarz Architecture Reference (Portable Agent Summary)

Quarz is a single-workspace, 100% Pure Blood `v0.0.23` repository rooted at [/blood/workspace.blood](/blood/workspace.blood). It contains 140 packages (`759` `.blood` files on Wave 28 commit `794ebe3399`) and zero `.zig`, `.py`, `.js`, `.c`, `.rs`, or `.sh` source files.

For full subsystem details, see [/docs/ARCHITECTURE.md](/docs/ARCHITECTURE.md).

## Compiler Pipeline

`quarz_blood_driver` chains these stages for `check`, `compile`, `build`, `run`, and `test`:

```mermaid
flowchart LR
    Src["Rust source (.rs)"] --> Mod["mod_loader / macro preprocess"]
    Mod --> Lex["rust_lex"]
    Lex --> Parse["quarz_rust_parser"]
    Parse --> Res["quarz_resolve + quarz_rust_resolve"]
    Res --> Ty["quarz_rust_types + quarz_rust_unify"]
    Ty --> Bor["quarz_rust_borrow"]
    Bor --> Const["quarz_rust_const"]
    Const --> BuildRs["quarz_build_script (build.rs / OUT_DIR)"]
    BuildRs --> Mir["quarz_rust_mir"]
    Mir --> Ssa["quarz_rust_ssa"]
    Ssa --> Opt["quarz_rust_opt"]
    Opt --> Emit{"--emit / --target"}
    Emit -->|ast / mir / ssa| Text["Text IR summary"]
    Emit -->|elf64| X64["quarz_x86_64 + quarz_elf64 (+ quarz_elf_link)"]
    Emit -->|aarch64| A64["quarz_aarch64"]
    Emit -->|pe64| Pe["quarz_pe64"]
    Emit -->|wasm| Wasm["quarz_wasm_emit (+ quarz_wasm_vm)"]
```

## Native Backends & Linking

| Target | Package(s) | Notes |
|---|---|---|
| `x86-64` Linux ELF64 | `quarz_x86_64`, `quarz_elf64`, `quarz_elf_link` | Default backend. Supports static binaries, `--link-mode multi-obj` for virtual workspaces, and pure-Blood dynamic ELF64 linking against `libc`/`libm` via `-l`/`-L`/`#[link]`/`extern "C"` (no `gcc`/`clang`/`ld`). |
| `AArch64` Linux ELF64 | `quarz_aarch64` | Selected via `--emit aarch64` or `--target aarch64-unknown-linux-gnu`. |
| `Win64` PE32+ | `quarz_pe64` | Selected via `--emit pe64` or `--target x86_64-pc-windows-msvc`. |
| `WASM` 1.0 | `quarz_wasm_emit`, `quarz_wasm_vm` | Selected via `--emit wasm`. Executed in parity checks against the built-in `quarz_wasm_vm`. |

`quarz_macho64` is also present under [/blood/compiler/](/blood/compiler/README.md) for Mach-O object emission.

## Workspace Layout

| Group | Path | Role |
|---|---|---|
| Root packages (6) | `/blood/` | `quarz_blood_driver`, `quarz_rules`, `quarz_replay`, `quarz_daemon_test`, `quarz_doctor`, `quarz_ffi` |
| Compiler | [/blood/compiler/](/blood/compiler/README.md) | Frontend, module/type/borrow/const checking, `build.rs` support, MIR/SSA/opt, runtime/archive bridge, object formats, and 4 native backends |
| Core tools | [/blood/tools/](/blood/tools/README.md) | LSP server (62 methods), daemon server, build host, linter (300 rules), doc generator, proc-macro host, registry client, scoreboard runner, E2E suite, and ecosystem CLI tools |
| Utilities | [/blood/utils/](/blood/utils/README.md) | Formatter (`quarz_fmt`), LSP core, daemon client, store GC, scaffolding, bench, find, diff, diagnostics |
| Ecosystem pkg | [/blood/pkg/](/blood/pkg/README.md) | Lexer/CST/AST/cfg, Cargo manifest/lock/deps, SemVer, glob, LZ4, hashing, CAS, Linux `inotify` watcher |
| Libraries | [/blood/libs/](/blood/libs/README.md) | Parallel helpers, BLAKE3, Zstd, AEAD, Ed25519, HTTP, SQL, `quarz_elf_link`, `quarz_wasm_vm`, `quarz_codedb` |
| Extra tools | `/blood/tools_extra/` | `quarz_mcp`, `quarz_store_audit` |

## Runtime Subsystems

- **Resident Daemon (`QRZD` v1)**: Unix domain socket protocol with a 16-byte little-endian header (`magic("QRZD") | version(u16=1) | kind(u8) | flags(u8=0) | len(u32) | seq(u32)`). Message kinds include `RUN` (`2`), `PING` (`3`), `PONG` (`4`), `STDOUT` (`8`), `STDERR` (`9`), `DONE` (`10`), and `ERR` (`12`). Supports `--persist-dir` LZ4+BLAKE3 warm workspace caches.
- **Content-Addressed Store (`quarz_cas`)**: v1 and v2 (`v2-raw`, `v2-zstd`) layouts using BLAKE3/SHA-256/XXH64/FNV-1a hashing and LZ4/Zstd/Deflate compression. Managed with `quarz store status|gc`.
- **LSP Server (`quarz_lsp_server`)**: Stdio JSON-RPC 2.0 `Content-Length`-framed event loop backed by `quarz_lsp_core`. Uses 12 workspace scan threads by default, incremental UTF-16 document sync, `quarz_fmt` formatting, and `quarz_lint_core` diagnostics (62 routed methods).
- **CodeDB (`quarz_codedb`)**: BLAKE3 content-addressed semantic store for Rust items, call-graph edges, and LZ4-compressed snapshots, supporting streaming `db grep` and `db log`.
- **Registry (`quarz_registry`)**: RFC 2789 crates.io sparse index client with SHA-256 verification and safe gzip/tar unpacking for `fetch`, `update`, `search`, `vendor`, and `add`.
