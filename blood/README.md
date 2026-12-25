# Quarz Blood Workspace (`blood/`)

Standalone compiler modules, developer/CLI tools, reusable ecosystem libraries, and C-ABI staticlib bundles written in pure Blood `0.0.23` (`#304e45c1`, store vintage `#ce5d0f30`).
All **107** member packages share `/blood/workspace.blood` and form the 100% Pure-Blood `v0.0.23` Quarz repository (legacy Zig history is archived at tag `archive/zig-v0.17.1-final`).

## Workspace Summary

| Group | Packages | Highlights |
|---|---:|---|
| Root (`blood/*`) | 6 | `quarz_blood_driver` (unified `quarz` CLI), `quarz_rules`, `quarz_replay`, `quarz_daemon_test`, `quarz_doctor`, `quarz_ffi` |
| `blood/pkg/*` | 17 | Rust lexer/CST/AST/cfg, manifest/lock/deps/pins, SemVer, glob, LZ4, hash, CAS (v2 compact), bundle, `inotify` watch, diag renderer |
| `blood/utils/*` | 11 | `quarz_bench`, `quarz_daemon_client`, `quarz_diag_parse`, `quarz_diff`, `quarz_find`, `quarz_fmt`, `quarz_lsp_core`, `quarz_perf_suite`, `quarz_scaffold`, `quarz_store_gc`, `quarz_union_find` |
| `blood/tools_extra/*` | 2 | `quarz_mcp`, `quarz_store_audit` |
| `blood/compiler/*` | 20 | Rust 2024 frontend/semantic (10), MIR/SSA/opt/mono (4), ELF64/Mach-O64/PE64/x86_64/AArch64/WASM object & codegen (6) |
| `blood/tools/*` | 21 | `quarz_lsp_server`, `quarz_daemon_server`, `quarz_daemon_session`, `quarz_cargo_ops`, `quarz_build_host`, `quarz_fuzz_bench`, `quarz_lint_core` (82 rules), `quarz_lint_cli`, `quarz_pkg_{solve,targets,workspace}`, store codecs, `nm`, `ar`, `test_runner`, `doc_gen`, `cli_router`, `quarz_staticlib_bundle` |
| `blood/libs/*` | 30 | `quarz_par` (`std.sys.Threads`), `quarz_blake3`, `quarz_aead`, `quarz_ed25519`, `quarz_zstd`, `quarz_http`, `quarz_sql`, `quarz_elf_link`, `quarz_wasm_vm`, `quarz_dwarf`, plus `ansi`, `args`, `base64`, `bitset`, `bpe`, `crc`, `csv`, `graph`, `hex`, `ini`, `interner`, `json_patch`, `lru`, `regex`, `rope`, `tar`, `toml`, `utf8`, `varint`, `zip` |
| **Total** | **107** | **100% Pure Blood `v0.0.23`**, **0** `.zig`/`.py`/`.js`/`.c`/`.rs` files, **0** lint findings |

## Complete Package Inventory (107 Packages)

### Root (`blood/*` - 5 packages)
- `quarz_daemon_test` - Unix-socket daemon E2E test runner (replaces `/compiler/tools/daemon/main.zig`)
- `quarz_doctor` - Store bucket inspector + NixOS environment health + zero-alloc FNV-1a bench CLI
- `quarz_ffi` - `@export` C-ABI `staticlib` proof (`quarz_ffi_version`, `quarz_ffi_hash_bytes`, `quarz_ffi_validate_pkg_name`)
- `quarz_replay` - Deterministic replay harness (replaces `/compiler/tools/merge_replay.zig`)
- `quarz_rules` - Repo invariant checker (replaces `/compiler/tools/dev/rules.zig` checks)

### Ecosystem Packages (`blood/pkg/*` - 17 packages)
- `cargo_manifest`, `quarz_bundle`, `quarz_cas`, `quarz_deps`, `quarz_diag_render`, `quarz_glob`, `quarz_hash`, `quarz_lock`, `quarz_lz4`, `quarz_pins`, `quarz_semver`, `quarz_watch`, `rust_ast_expr`, `rust_ast_items`, `rust_cfg`, `rust_cst`, `rust_lex`

### Standalone Utilities (`blood/utils/*` - 11 packages)
- `quarz_bench`, `quarz_daemon_client`, `quarz_diag_parse`, `quarz_diff`, `quarz_find`, `quarz_fmt`, `quarz_lsp_core`, `quarz_perf_suite`, `quarz_scaffold`, `quarz_store_gc`, `quarz_union_find`

### Extra Tools (`blood/tools_extra/*` - 2 packages)
- `quarz_mcp`, `quarz_store_audit`

### Compiler Modules (`blood/compiler/*` - 20 packages, 151/151 isolated tests)
- **Frontend & Semantic (10):** `quarz_rust_parser`, `quarz_rust_ast`, `quarz_rust_macros`, `quarz_rust_resolve`, `quarz_rust_types`, `quarz_rust_unify`, `quarz_rust_traits`, `quarz_rust_borrow`, `quarz_rust_const`, `quarz_rust_layout`
- **IR & Optimization (4):** `quarz_rust_mir`, `quarz_rust_ssa`, `quarz_rust_opt`, `quarz_rust_mono`
- **Object Formats & Codegen (6):** `quarz_elf64`, `quarz_macho64`, `quarz_pe64`, `quarz_x86_64`, `quarz_aarch64`, `quarz_wasm_emit`

### Core Tooling (`blood/tools/*` - 16 packages, 121/121 isolated tests)
- `quarz_ar`, `quarz_cli_router`, `quarz_daemon_session`, `quarz_doc_gen`, `quarz_flow_ok`, `quarz_lint_cli`, `quarz_lint_core`, `quarz_nm`, `quarz_pkg_solve`, `quarz_pkg_targets`, `quarz_pkg_workspace`, `quarz_staticlib_bundle` (`libquarz_blood.a`, 10 `@export("quarz_blood_*")` symbols), `quarz_store_extents`, `quarz_store_flate`, `quarz_store_journal`, `quarz_test_runner`

### Standard Companion Libraries (`blood/libs/*` - 20 packages, 113/113 isolated tests)
- `quarz_ansi`, `quarz_args`, `quarz_base64`, `quarz_bitset`, `quarz_bpe`, `quarz_crc`, `quarz_csv`, `quarz_graph`, `quarz_hex`, `quarz_ini`, `quarz_interner`, `quarz_json_patch`, `quarz_lru`, `quarz_regex`, `quarz_rope`, `quarz_tar`, `quarz_toml`, `quarz_utf8`, `quarz_varint`, `quarz_zip`

## NixOS Quickstart (`BLOOD_CC` & `/nix/blood.nix`)

`/nix/blood.nix` provides self-contained packaging for Blood `0.0.23` without modifying `/flake.nix` directly:

- **Byte-identical binary preservation:** fetches the official `v0.0.23` release tarball pinned by SHA-256 (`x86_64-linux`, `aarch64-linux`, `aarch64-darwin`) with `dontFixup = true` and `dontStrip = true` so `std-store` integrity checks pass.
- **Linux dynamic loader wrapper:** executes the binary directly if the system loader exists (e.g. `/lib64/ld-linux-x86-64.so.2`), otherwise invokes `${pkgs.glibc}/lib/ld-linux-*.so.*` with `--library-path`.
- **Dual-target `blood-cc` wrapper:** routes `wasm32*` / `--target=wasm32*` / `-target=wasm32*` to `llvmPackages_21.clang-unwrapped` and native targets to `clangUseLLVM` (Linux) or `llvmPackages_21.clang` (Darwin).
- **Writable `BLOOD_STD_STORE` cache:** `shellHook` atomically unpacks `std-store` from the pinned tarball into `${XDG_CACHE_HOME:-$HOME/.cache}/blood/std-store-0.0.23` to preserve archive mtimes and exports `BLOOD_TOOLCHAIN=local`, `BLOOD_CC`, `BLOOD_WASM_LD`, and `BLOOD_STD_STORE`.

With `blood` and `BLOOD_CC` available:

```sh
export BLOOD_CC=/run/current-system/sw/bin/clang
cd blood
blood check
blood lint
blood test --all-reaching
```

### C-ABI Staticlib Interop

- `quarz_ffi`: `blood build quarz_ffi.version --emit staticlib --emit-header quarz_ffi.h -o libquarz_ffi.a` (`644 KiB`; verified linking and running from both `clang 21.1.8` with no extra `-l` flags and `zig 0.17.1` with `-lc`).
- `quarz_staticlib_bundle`: `libquarz_blood.a` (`673 KB`) + `quarz_blood.h` exporting 10 `quarz_blood_*` symbols (verified via Clang `-O2` harness: `xxh64` `1,252 MB/s`, `lz4` `1,643/4,559 MB/s`).

## Critical Workspace Rule: `namespace <pkg>`

Every `.blood` file in this workspace **must** declare `namespace <pkg_name>` on line 1, and every binary `package.blood` must specify `entry: "<pkg_name>.main"`. Without distinct namespaces, sibling workspace members collide in the root namespace (`duplicate_definition: main`).

For isolated single-package checks while sibling packages are changing, stage the package directory into a temporary folder with a **fresh** `--db /tmp/bs-<pkg>` directory (reusing a `--db` previously bound to `blood/` warns and redirects back to the workspace root).

## Architecture (100% Pure Blood `0.0.23`)

| Layer | Language | Rationale |
|---|---|---|
| Unified CLI & standalone dev/test CLIs (`blood/*`, `blood/utils/*`, `blood/tools_extra/*`) | Pure Blood `0.0.23` | Single `quarz` binary (`quarz_blood_driver`) with clean `std.sys` capability scoping and 0 lint findings |
| Reusable ecosystem & companion libraries (`blood/pkg/*`, `blood/libs/*`) | Pure Blood `0.0.23` | Self-contained, tested, zero-RC safe data structures, codecs, `inotify` watcher, and `std.sys.Threads` parallelism |
| Compiler pipeline, LSP, resident daemon & Cargo-ops (`blood/compiler/*`, `blood/tools/*`) | Pure Blood `0.0.23` | Full pure-Blood Rust compiler pipeline, LSP server, Unix-socket daemon, 82-rule linter, formatter, and fuzz/bench suite |

## Rules Hygiene

- No `.zig`, `.py`, `.js`, `.c`, `.rs`, `.sh`, or `#!` script files under `blood/`.
- No `..` segments in Markdown links (use repo-root paths such as `/blood/workspace.blood`).
- `blood check`, `blood lint` (0 findings), and `blood test --all-reaching` must remain 100% green.

See `/blood/BENCHMARKS.md` for all measured `--release --opt 3` throughput and latency numbers.
