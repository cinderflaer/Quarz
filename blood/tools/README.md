# Core Tools (`blood/tools/`)

Pure Blood `0.0.23` developer tools, resident daemon, LSP 3.17 server, Cargo compatibility ops, linting, test runner, documentation generator, store codecs, and unified C-ABI staticlib bundle.

All **46** packages are workspace members via `"tools/*"` in [`/blood/workspace.blood`](/blood/workspace.blood).

## Quickstart

```sh
export BLOOD_CC=/run/current-system/sw/bin/clang
cd blood
blood check
blood lint
blood test --all-reaching
```

Every `.blood` file declares `namespace <pkg_name>` on line 1. All packages declare `entry: "<pkg>.main"` except `quarz_staticlib_bundle`, which is a C-ABI `staticlib` (`src: "."`, `ffi: Ffi { symbols: ["quarz_blood_*"] }`).

## Category Summary

| Category | Packages | Highlights |
|---|---:|---|
| Daemon & LSP | 3 | `quarz_daemon_server`, `quarz_daemon_session`, `quarz_lsp_server` |
| Cargo & Package Tooling | 7 | `quarz_build_host`, `quarz_cargo_ops`, `quarz_pkg_solve`, `quarz_pkg_targets`, `quarz_pkg_workspace`, `quarz_registry`, `quarz_proc_macro_host` |
| Lint, Test, Doc, E2E & Fuzz | 6 | `quarz_lint_core`, `quarz_lint_cli`, `quarz_test_runner`, `quarz_doc_gen`, `quarz_e2e_suite`, `quarz_fuzz_bench` |
| Store & Cache Codecs | 4 | `quarz_flow_ok`, `quarz_store_extents`, `quarz_store_flate`, `quarz_store_journal` |
| Binary Tools, CLI & FFI | 4 | `quarz_ar`, `quarz_nm`, `quarz_cli_router`, `quarz_staticlib_bundle` |
| Wave 19 Ecosystem Submodules | 10 | `quarz_miri`, `quarz_expand`, `quarz_udeps`, `quarz_nextest`, `quarz_cov`, `quarz_bench_cmp`, `quarz_deny`, `quarz_outdated`, `quarz_toolchain`, `quarz_loc` |
| Wave 20 Ecosystem Submodules | 7 | `quarz_asm`, `quarz_fix`, `quarz_semver_check`, `quarz_profile`, `quarz_msrv`, `quarz_license`, `quarz_release` |
| Wave 21 Ecosystem Submodules | 2 | `quarz_task`, `quarz_package` |
| Wave 22 Ecosystem Submodules | 3 | `quarz_deadcode`, `quarz_sbom`, `quarz_ws` |
| **Total** | **46** | Includes `quarz_staticlib_bundle` (`libquarz_blood.a`), `quarz_registry`, `quarz_proc_macro_host`, `quarz_e2e_suite`, 10 W19, 7 W20, 2 W21, and 3 W22 submodules |

## Package Inventory (46 Packages)

### Daemon & LSP (3)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_daemon_server` | Resident Unix-domain-socket daemon server with `flock`-protected socket lifecycle, stale cleanup, `--persist-dir` LZ4+BLAKE3 warm workspace cache, and stat-based compiler digest (`bench-pipe 2000 16`: **`1.6 µs` p50**) | `lib.blood`, `wire.blood`, `workspace.blood` | `quarz_daemon_session`, [`quarz_watch`](/blood/pkg/README.md) (`allow_ffi: true`), [`quarz_cas`](/blood/pkg/README.md) |
| `quarz_daemon_session` | Watch-then-scan incremental session state machine and dirty-path matching semantics (`Witness.DirtySnapshot`) | `lib.blood`, `upper_session.blood` | - |
| `quarz_lsp_server` | LSP 3.17 server (`serve`, `bench <DIR>`, `self-test`, **58** routed methods incl. W22 `documentColor`, `colorPresentation`, `matchingBrace`, `joinLines`, `moveItem`, plus cross-crate workspace `rename`; **`9.91 MB`** sub-10 MB RSS on `ripgrep`, `comp` **`<25 µs`**) with navigation, completion, signature help, inlay hints, semantic tokens, code actions, document highlight, folding/selection ranges, code lens, call/type hierarchy, formatting, and diagnostics (`caps: [.Clock, .Env, .Fs, .Stdio, .Process, .Scheduler]`) | `main.blood`, `nav.blood`, `intel.blood`, `diagnostics_pull.blood`, `bench.blood` | [`quarz_lsp_core`](/blood/utils/README.md), [`quarz_fmt`](/blood/utils/README.md), `quarz_lint_core` |

### Cargo & Package Tooling (7)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_build_host` | Deterministic `cargo metadata --format-version 1` JSON generator, virtual workspace DAG planner (`plan`), sandboxed read-only `build.rs` host with BLAKE3 hashing and `cargo:` directive parsing, and `harness = false` target runner | `lib.blood` | `quarz_pkg_workspace`, `quarz_pkg_solve`, `quarz_pkg_targets`, [`quarz_blake3`](/blood/libs/README.md) |
| `quarz_cargo_ops` | Cargo helper subcommands: `expand`, `audit`, `bloat`, `fmt-diff` (`remove`/`tree`/`extern-crates` routed via `quarz_registry` in W18; `caps: [.Fs, .Env, .Stdio]`) | `lib.blood`, `cargo_tree.blood`, `cargo_edit.blood`, `cargo_expand.blood`, `cargo_audit_bloat.blood`, `cargo_fmt_diff.blood` | [`quarz_fmt`](/blood/utils/README.md), [`quarz_diff`](/blood/utils/README.md), [`quarz_rust_macros`](/blood/compiler/README.md) |
| `quarz_pkg_solve` | SemVer 2.0 Cargo/Quarz dependency resolver with preference ranking, compatibility/`links` uniqueness, and fixed-point feature unification | `lib.blood` | - |
| `quarz_pkg_targets` | Cargo target auto-discovery engine (`build.rs`/`build.bl`, `[lib]`, `src/main.*`, `src/bin/*`, `benches/`, `examples/`) | `lib.blood` | - |
| `quarz_pkg_workspace` | Workspace member, `exclude`, `default-members`, and `[workspace.package]`/`[workspace.dependencies]` inheritance resolver with glob matching | `lib.blood` | - |
| `quarz_registry` | RFC 2789 crates.io sparse registry client, SHA-256 verification, safe gzip/tar unpacking (`fetch`, `update [--backtrack]`, `search`), offline `vendor`, `add`, `remove`, `tree`, and `extern-crates` | `lib.blood` | [`quarz_hash`](/blood/pkg/README.md), [`quarz_semver`](/blood/pkg/README.md), [`quarz_lock`](/blood/pkg/README.md), [`quarz_par`](/blood/libs/README.md), [`quarz_tar`](/blood/libs/README.md), `quarz_store_flate`, `quarz_pkg_solve`, `quarz_cargo_ops` |
| `quarz_proc_macro_host` | Dynamic proc-macro host (`dlopen`/`dlsym`/`dlclose`/`dlerror`), Rust `TokenStream` bridge, and fast-path expander for **22** built-in Bevy/Serde/Encase/Clap/Thiserror/std derives (`src: "."`, `caps: []`) | `lib.blood` | - |

### Lint, Test, Doc, E2E & Fuzz (6)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_lint_core` | Fast SoA Rust lexer, delimiter-matched parser, and **280**-rule Clippy-class engine (`RULE_COUNT = 280`, `clippy.toml` support, **`121.6 MB/s`** `bench 500`) with machine-applicable fixes and JSON/text formatting | `lib.blood`, `lexer.blood`, `parser.blood`, `rules.blood`, `types.blood` | - |
| `quarz_lint_cli` | `quarz-lint` / `quarz-clippy` CLI with single-pass Rust lexer, 18 lint rules (11 auto-fixable), `-D`/`-W`/`-A` flags, and inline `#[allow\|warn\|deny\|forbid]` | `lib.blood` | [`quarz_par`](/blood/libs/README.md) |
| `quarz_test_runner` | Test harness, transitive BLAKE3 smart skip cache (`--no-skip`, `--all`), filter engine (`--list`, `-k`/`--filter`, `--exact`, `--skip`, `--ignored`, `--include-ignored`, `--fail-fast`, `--json`), and `should_panic` verifier | `lib.blood` | - |
| `quarz_doc_gen` | `quarz-doc` Rust doc-comment extractor (`//!`, `///`, `/*! */`, `/** */`, `#[doc = "..."]`), multi-file HTML site generator (`index.html`, inline CSS, `search-index.json`, strict HTML escaping), and doctest runner (`quarz test --doc`: `ignore`, `no_run`, `compile_fail`, hidden `# ` lines) | `lib.blood` | - |
| `quarz_e2e_suite` | Pure-Blood master E2E suite driving a compiled `quarz` binary inside isolated `TempDir` directories (**501/501** passing in W22; expanding to **570+** in W23; `caps: [.Fs, .Env, .Stdio, .Process, .Clock]`) | `lib.blood`, `types.blood`, `cases_core.blood`, `cases_w19.blood`, `cases_w20.blood`, `cases_w21.blood`, `cases_w22.blood` | - |
| `quarz_fuzz_bench` | Adversarial Rust fuzz corpus and runner across lexer, parser, formatter, linter, and macros (`caps: [.Fs, .Env, .Stdio, .Process, .Clock]`) | `lib.blood`, `corpus.blood`, `runner.blood` | [`rust_lex`](/blood/pkg/README.md), [`quarz_rust_parser`](/blood/compiler/README.md), [`quarz_fmt`](/blood/utils/README.md), `quarz_lint_core`, [`quarz_rust_macros`](/blood/compiler/README.md) |

### Store & Cache Codecs (4)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_flow_ok` | Compact per-crate bitmap cache (`QRZFLOK1`) of bodies verified clean under `depth == .flow` with XXH64 checksum (legacy `BLZFLOK1` compat decode) | `lib.blood` | - |
| `quarz_store_extents` | Immutable extent-aligned packed blob container (`QZEX01Q1`) with BLAKE3-256 seal and sorted directory | `lib.blood` | [`quarz_blake3`](/blood/libs/README.md), [`quarz_lz4`](/blood/pkg/README.md), [`quarz_zstd`](/blood/libs/README.md) |
| `quarz_store_flate` | RFC 1951 DEFLATE (stored, fixed/dynamic Huffman + LZ77), RFC 1952 Gzip, and RFC 1950 Zlib codec with 9-bit tables and anti-bomb limits | `lib.blood` | - |
| `quarz_store_journal` | Append-only write-ahead journal (`QRZJW001` / `QRZJF001`) with alternating 4 KiB head slots for power-cut safety and chained frames | `lib.blood` | - |

### Binary Tools, CLI Router & FFI Bundle (4)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_ar` | Unix `ar` static library reader/writer supporting GNU (`!<arch>\n`, `/`, `/SYM64/`, `//`), BSD (`#1/N`, `__.SYMDEF`), and thin (`!<thin>\n`) archives | `lib.blood` | - |
| `quarz_nm` | Bounds-checked `nm` symbol reader for 64-bit ELF (LE/BE) and 64-bit Mach-O objects | `lib.blood`, `synth.blood` | - |
| `quarz_cli_router` | Unified CLI argument parser, flag validator, typo suggester, conflict detector, and auto-help router | `lib.blood` | - |
| `quarz_staticlib_bundle` | C-ABI `staticlib` (`libquarz_blood.a`, `src: "."`, `caps: []`, `ffi: ["quarz_blood_*"]`) exporting glob, SemVer, cache-size parsing, package-name validation, XXH64, and LZ4 | `lib.blood` | [`quarz_blake3`](/blood/libs/README.md), [`quarz_crc`](/blood/libs/README.md), [`quarz_zstd`](/blood/libs/README.md), [`quarz_aead`](/blood/libs/README.md) |

### Wave 19 Ecosystem Submodules (10)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_miri` | Undefined-behavior and interpreter checking (`quarz miri`) | `lib.blood`, `main.blood`, `miri_tests.blood` | - |
| `quarz_expand` | Macro & derive expansion CLI (`quarz expand`, `2.15 ms`) | `lib.blood`, `main.blood`, `expand_tests.blood` | [`quarz_rust_macros`](/blood/compiler/README.md), `quarz_proc_macro_host`, [`quarz_fmt`](/blood/utils/README.md) |
| `quarz_udeps` | Unused-dependency analyzer (`quarz udeps` / `quarz machete`, `5.75 ms` on `ripgrep`) | `lib.blood`, `main.blood`, `udeps_tests.blood` | - |
| `quarz_nextest` | Nextest-style test runner (`quarz nextest`) with filters, partitioning, retries, JUnit/JSON | `lib.blood`, `filter.blood`, `main.blood` | [`quarz_par`](/blood/libs/README.md), `quarz_test_runner`, [`quarz_blake3`](/blood/libs/README.md) |
| `quarz_cov` | Code coverage reporting (`quarz cov` / `quarz coverage`: LCOV, Cobertura XML, `--fail-under`) | `lib.blood`, `main.blood`, `cov_tests.blood` | - |
| `quarz_bench_cmp` | Benchmark comparison tool (`quarz bench-cmp`) | `lib.blood`, `main.blood`, `bench_cmp_tests.blood` | - |
| `quarz_deny` | License/advisory/ban/source policy checks (`quarz deny`, `1.50 ms`) | `lib.blood`, `main.blood`, `deny_tests.blood` | [`quarz_semver`](/blood/pkg/README.md), [`quarz_lock`](/blood/pkg/README.md) |
| `quarz_outdated` | Dependency freshness checker (`quarz outdated`) | `lib.blood`, `main.blood`, `outdated_tests.blood` | `quarz_registry`, [`quarz_semver`](/blood/pkg/README.md), [`quarz_lock`](/blood/pkg/README.md) |
| `quarz_toolchain` | Toolchain manager (`quarz toolchain` / `quarz rustup`) | `lib.blood`, `main.blood`, `toolchain_tests.blood` | [`quarz_toml`](/blood/libs/README.md) |
| `quarz_loc` | Streaming `.gitignore`-aware line/code/comment counter (`quarz loc` / `quarz stats` / `quarz tokei`, `8.03 ms` on `ripgrep`) | `lib.blood`, `main.blood`, `loc_tests.blood` | - |

### Wave 20 Ecosystem Submodules (7)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_asm` | ELF64/Wasm disassembly CLI (`quarz asm`, `3.5 ms`, AVX2 `vpaddq` verified, `--wasm`, `--bytes`, `--json`) | `lib.blood`, `main.blood`, `asm_tests.blood` | - |
| `quarz_fix` | Automated lint/edition fix CLI (`quarz fix`, `20.6-25.6 ms` `--dry-run`, `--diff`, `--edition`, `--rule`, `--json`) | `lib.blood`, `main.blood`, `fix_tests.blood` | `quarz_lint_core` |
| `quarz_semver_check` | Public API SemVer breaking-change checker (`quarz semver`, `17.7 ms`, `--baseline-rev`) | `lib.blood`, `main.blood`, `semver_check_tests.blood`, `semver_check_adversarial_tests.blood` | - |
| `quarz_profile` | Folded-stack profiler & SVG flamegraph generator (`quarz profile`, `7.1 ms`, `--folded --svg`, `--runs`, `--json`) | `lib.blood`, `main.blood`, `profile_tests.blood`, `profile_adversarial_tests.blood` | - |
| `quarz_msrv` | Minimum supported Rust version detector (`quarz msrv`, `10.6-12.9 ms`, `--verify`) | `lib.blood`, `main.blood`, `msrv_tests.blood`, `msrv_security_tests.blood` | - |
| `quarz_license` | SPDX license audit & notice generator (`quarz license`, `3.2-87.9 ms`, `--json`, `--notices`) | `lib.blood`, `main.blood`, `license_tests.blood`, `license_security_tests.blood` | [`quarz_lock`](/blood/pkg/README.md) |
| `quarz_release` | Version bump & release planner (`quarz release`, `9.2 ms` `--dry-run`, `--set`, `--execute`) | `lib.blood`, `main.blood`, `release_tests.blood`, `release_security_tests.blood` | [`quarz_semver`](/blood/pkg/README.md) |

### Wave 21 Ecosystem Submodules (2)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_task` | Task runner (`quarz task` / `xtask` / `just`, **`5.79 ms`**, `Quarz.toml` / `justfile`, `-j N`, `--dry-run`, `--json`) | `lib.blood`, `main.blood`, `task_tests.blood`, `task_adversarial_tests.blood` | - |
| `quarz_package` | Reproducible `.crate` packager & publish dry-run (`quarz package` / `quarz publish`, **`4.37/8.43 ms`**, `--list`, dirty refusal) | `lib.blood`, `tar_gz.blood`, `main.blood`, `package_tests.blood`, `package_security_tests.blood`, `roundtrip_tests.blood` | - |

### Wave 22 Ecosystem Submodules (3)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_deadcode` | Whole-workspace unused symbol scanner (`quarz deadcode`, **`10.47-14.97 ms`**, `--include-pub`, `--ignore`, `--json`) | `lib.blood`, `main.blood`, `deadcode_tests.blood`, `hardening_tests.blood` | - |
| `quarz_sbom` | CycloneDX 1.5 & SPDX 2.3 SBOM generator (`quarz sbom`, **`3.73-6.98 ms`**, `--out`, traversal refusal) | `lib.blood`, `main.blood`, `sbom_tests.blood`, `sbom_integration_tests.blood`, `sbom_security_tests.blood` | - |
| `quarz_ws` | Monorepo workspace orchestration (`quarz ws`: `list --json`, `changed --since`, `exec --dry-run`, `graph --dot\|--mermaid`, **`6.86-10.92 ms`**) | `lib.blood`, `main.blood`, `ws_tests.blood`, `ws_integration_tests.blood`, `ws_security_tests.blood` | - |

## Related Documentation

- [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) - Rust ecosystem tool replacement matrix (**37+** tools landed in W22)
- [`/blood/README.md`](/blood/README.md) - Workspace inventory and NixOS quickstart
- [`/docs/CLI.md`](/docs/CLI.md) - Unified `quarz-blood` CLI reference
- [`/docs/LSP.md`](/docs/LSP.md) - LSP server architecture and editor configs
- [`/blood/utils/README.md`](/blood/utils/README.md) - Shared utility packages (`quarz_lsp_core`, `quarz_fmt`, `quarz_diff`)
