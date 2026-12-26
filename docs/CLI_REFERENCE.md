# CLI Reference

Categorized reference for `quarz` (`quarz 0.1.0 (pure blood v0.0.23)`), built from [`/blood/quarz_blood_driver/`](/blood/quarz_blood_driver/). Every verb below matches `blood/quarz_blood_driver/lib.blood` and its command modules (`cli_cmds.blood`, `w16_cmds.blood`, `w19_cmds.blood`-`w24_cmds.blood`).

```sh
quarz <command> [args...]
```

Older wave-by-wave flag notes live in [`/docs/CLI.md`](/docs/CLI.md).

## Core Compiler & Cargo Commands

| Command | Synopsis | Key Flags / Notes |
|---|---|---|
| `new`, `init`, `clean` | `quarz <new\|init\|clean> [path]` | `--bin`, `--lib`, `--workspace`, `--cli`, `--ecs`, `--wasm`, `--with-deny`, `--force` (`quarz_scaffold`, 6 Edition 2024 templates). |
| `check` | `quarz check [path]` | Defaults to `.`. Uses resident `QRZD` daemon unless `--no-daemon`; accepts `--socket PATH`. Runs frontend/borrow check + lints (up to 10,000 `.rs` files, depth 32). |
| `build` | `quarz build <file.rs\|file.qrs\|dir\|Cargo.toml>` | `--backend llvm\|native`, `-o <out>`, `--release\|-O0..-O3`, `-Clto=thin`, `--trim-paths`, `--lib`, `--emit elf64\|wasm\|aarch64\|pe64\|mir\|ssa\|ast`, `--target TRIPLE`, `--link-mode single\|multi-obj`, `--features`, `--all-features`, `--no-default-features`. Desugars `.qrs` inputs while leaving `.rs` files unchanged Rust 1.101.0; `--backend llvm` links `libquarz_std.a` and `libquarz_game_rt.a` via `lld`. |
| `emit-rust` | `quarz emit-rust <file.qrs> [-o <out.rs>]` | Desugars opt-in `.qrs` syntax (`defer`, `f"..."`, default/named args, `#[hot_reload]`) to standard Rust 1.101.0; passes `.rs` files through unchanged. |
| `run` | `quarz run [flags] <file.rs\|dir\|Cargo.toml>` | Compiles to a temp ELF64 binary (`--release` sets `-O3`), executes it, and forwards stdout, stderr, and exit code. |
| `test` | `quarz test [flags] <file.rs\|dir\|Cargo.toml>` | `--doc` (doctests via `quarz_doc_gen`), `--no-skip` / `--all` (bypass BLAKE3 skip cache), `--features`, `--all-features`, `--no-default-features`. |
| `compile` | `quarz compile <file.rs>` | `--emit ast\|mir\|ssa\|elf64\|wasm\|aarch64\|pe64` (default `ast`), `--target TRIPLE`, `-o <out>` (required for binary targets). |
| `expand` | `quarz expand [args...]` | Built-in macro and derive expansion (`quarz_expand`, 18 macros + 22 derives). |
| `asm` | `quarz asm <file>` | `--wasm`, `--bytes`, `--json` (`quarz_asm`). |
| `miri` | `quarz miri [args...]` | Interpreter / UB check (`quarz_miri`). |
| `nextest` | `quarz nextest [args...]` | Nextest-style test runner (`quarz_nextest`). |
| `cov`, `coverage` | `quarz cov [args...]` | Coverage reporting (`quarz_cov`). |
| `doc` | `quarz doc <file.rs\|dir>` | `--format html\|md`, `--out DIR` (default `target/doc`), `--name NAME` (`quarz_doc_gen`). |
| `plan` | `quarz plan [args...]` | Topological workspace build DAG (`quarz_build_host`): `--root DIR`, `--target-dir DIR`, `-p PKG`, `--workspace`, `--lib\|--bins\|--bin NAME`, `--features`, `--all-features`, `--no-default-features`, `--release`, `--json`. |
| `metadata` | `quarz metadata [args...]` | Cargo-style workspace metadata (`quarz_build_host`). |

## Formatting, Linting & Code Quality

| Command | Synopsis | Key Flags / Notes |
|---|---|---|
| `fmt` | `quarz fmt [flags] [FILE\|DIR...]` | `--check`, `--diff`, `--stdin`, `--emit stdout\|files`, `--json`, `--jobs N\|-j N`, `--config FILE`, `--edition 2021\|2024`, `--tab-spaces N`, `--max-width N`, `bench [KB]`. |
| `lint`, `clippy` | `quarz lint [flags] [file.rs\|dir...]` | Runs all **301** rules in `quarz_lint_core` (`RULE_COUNT = 301`, including Rust 1.101.0 `let_underscore_drop_guard`). Flags: `--list\|--rules`, `--bench [ITERS]` (default `12`), `--fix`, `--dry-run`, `--deny-warnings`, `--allow\|--warn\|--deny\|--forbid NAME`, `--json`. Exits `1` on `Deny`/`Forbid`. |
| `fix` | `quarz fix [args...]` | `--dry-run`, `--diff`, `--edition`, `--rule`, `--json` (`quarz_fix`). |
| `deadcode` | `quarz deadcode [args...]` | `--include-pub`, `--ignore`, `--json` (`quarz_deadcode`). |
| `udeps`, `machete` | `quarz udeps [args...]` | Unused dependency scan (`quarz_udeps`). |
| `complexity` | `quarz complexity [args...]` | Function/module complexity analysis (`quarz_complexity`). |
| `hack` | `quarz hack [args...]` | Feature-matrix check runner (`quarz_hack`). |
| `semver`, `semver-checks` | `quarz semver [args...]` | Public API SemVer checker (`quarz_semver_check`), `--baseline-rev`. |
| `msrv` | `quarz msrv [args...]` | Minimum supported Rust version detector (`quarz_msrv`), `--verify`. |
| `loc`, `stats`, `tokei` | `quarz loc [args...]` | Streaming `.gitignore`-aware line/code/comment counter (`quarz_loc`). |

## LSP, Daemon & File Watcher

| Command | Synopsis | Key Flags / Notes |
|---|---|---|
| `lsp` | `quarz lsp [serve\|bench <DIR>\|self-test]` | Defaults to `serve` (62 routed LSP 3.17 methods over stdio JSON-RPC 2.0). `bench` accepts `--threads N`. See [`/docs/LSP.md`](/docs/LSP.md). |
| `daemon` | `quarz daemon <verb> [flags]` | Verbs: `start`, `stop`, `status`, `stats`, `__serve`, `ping`, `bench`, `bench-pipe`. Flags: `--socket PATH`, `--persist-dir DIR` (LZ4+BLAKE3 warm cache), `--idle-secs N`, `--json`. |
| `watch` | `quarz watch <DIR> [flags]` | Linux `inotify` watcher (`quarz_watch`): `--cmd check\|lint\|fmt\|test`, `--debounce-ms N` (default `50`), `--once`, `--json`. |

## Package Management, Registry & Supply Chain

| Command | Synopsis | Key Flags / Notes |
|---|---|---|
| `add` | `quarz add <crate> [flags]` | Auto-resolves latest version via `quarz_registry`; forwards `--path`, `--git`, `--version`, or `@` specs to `quarz_cargo_ops`. |
| `remove` | `quarz remove <crate>` | Removes a dependency (`quarz_registry`). |
| `fetch`, `update` | `quarz <fetch\|update> [flags]` | RFC 2789 crates.io sparse registry with SHA-256 verification and safe gzip/tar unpacking (`quarz_registry`). Supports `--manifest-path P`; `update` accepts `--backtrack`. |
| `vendor` | `quarz vendor [DIR]` | Offline crate vendoring (`quarz_registry`). |
| `search`, `tree`, `extern-crates` | `quarz <verb> [args...]` | Registry search, dependency tree, and extern-crate listing (`quarz_registry`). |
| `outdated` | `quarz outdated [args...]` | Dependency freshness checks (`quarz_outdated`). |
| `audit`, `bloat` | `quarz <audit\|bloat> [args...]` | Advisory audit and ELF64 section-size breakdown (`quarz_cargo_ops`). |
| `deny` | `quarz deny [args...]` | License, advisory, and ban policy checks (`quarz_deny`). |
| `license`, `licenses`, `about` | `quarz license [args...]` | SPDX audit and notice generator (`quarz_license`), `--json`, `--notices`. |
| `sbom` | `quarz sbom [args...]` | CycloneDX 1.5 / SPDX 2.3 JSON generator (`quarz_sbom`), `--out`. |
| `package`, `publish` | `quarz <package\|publish> [args...]` | Reproducible `.crate` packager (`--list`, dirty refusal) and `publish --dry-run` (`quarz_package`). |
| `release` | `quarz release [args...]` | Version bump and release planner (`patch`/`minor`/`major`/`--set`, `--dry-run`, `--execute`). |
| `ws`, `workspaces` | `quarz ws [args...]` | Monorepo helper (`quarz_ws`): `list --json`, `changed --since`, `exec --dry-run`, `graph --dot\|--mermaid`. |
| `task`, `xtask`, `just` | `quarz task [args...]` | Task runner (`quarz_task`, `Quarz.toml` / `justfile`, `-j N`, `--dry-run`, `--json`). |
| `toolchain`, `rustup` | `quarz toolchain [args...]` | Toolchain management (`quarz_toolchain`). |
| `info` | `quarz info [args...]` | Crate/toolchain info inspection (`quarz_info`). |

## Scoreboard, CodeDB, Store & Diagnostics

| Command | Synopsis | Key Flags / Notes |
|---|---|---|
| `scoreboard`, `crates-scoreboard` | `quarz scoreboard [flags]` | Live crates.io parity runner (`quarz_crates_scoreboard`): `--check-rustfmt`, `--verify-rustc`, `--extended`, `--quarz PATH`, `--cache-dir DIR`. |
| `db` | `quarz db <subcmd> [args...]` | Content-addressed BLAKE3 AST/call-graph store (`quarz_codedb`): `import`, `query`, `symbols`, `blame`, `diff`, `export`, `git-import`, `git-diff`, `stats [--json]`, `grep [--json]`, `log [--limit N] [--json]`. |
| `store` | `quarz store <status\|gc> [flags]` | `--store DIR`, `--max-size SIZE`, `--max-age-days N`, `--dry-run`, `--json` (`quarz_store_gc`). |
| `gc` | `quarz gc [store_dir]` | Dry-run store size report (reads `QUARZ_STORE_DIR`, default `.quarz/store`). |
| `doctor` | `quarz doctor [flags]` | Checks store layout, environment, live daemon ping latency, and LSP health (`--store PATH`, `--json`, `--bench`, `--iters N`). |
| `mem-profile` | `quarz mem-profile [--json]` | Reports live Linux `VmRSS` / `VmHWM` from `/proc/self/status` and built-in proc-macro derive count (`22`). |
| `profile`, `flamegraph` | `quarz profile [flags]` | Folded-stack profiler and SVG flamegraph (`--folded`, `--svg`, `--runs`, `--json`). |
| `bench-toolchain` | `quarz bench-toolchain [flags]` | Toolchain micro-benchmarks (`--iters N`, `--compare`, `--json`). |
| `bench-cmp` | `quarz bench-cmp [args...]` | Paired benchmark comparison (`quarz_bench_cmp`). |
| `bench` | `quarz bench <samples_file> [--json]` | Summarizes numeric latency/throughput samples (`quarz_bench`). |
| `fuzz` | `quarz fuzz [flags]` | `--json`, `--seed N`, `--extra N` (`quarz_fuzz_bench`). |
| `e2e-test` | `quarz e2e-test run <quarz-bin>` | Isolated `TempDir` E2E harness (`quarz_e2e_suite`): `--json`, `--filter <subcmd>`. |
| `rules` | `quarz rules [repo_dir]` | Runs `git ls-files` in `repo_dir` (default `.`) and reports tracked file count. |
| `find` | `quarz find [root]` | Walks files from `root` (default `.`) via `quarz_find`. |
| `diff` | `quarz diff <old_file> <new_file>` | Prints unified diff with 3 context lines (`quarz_diff`). |
| `version`, `--version` | `quarz --version` | Prints `quarz 0.1.0 (pure blood v0.0.23)`. |
| `help`, `-h`, `--help` | `quarz --help` | Prints concise usage text and exits `0`. |

## Environment Variables

| Variable | Effect |
|---|---|
| `QUARZ_STORE_DIR` | Default store root for `doctor` and `gc` (fallback: `.quarz/store`). |
| `QUARZ_BIN` | Optional path to `quarz` binary for `quarz_doc_gen` doctest execution (default: `$HOME/.local/bin/quarz`). |
| `BLOOD_TOOLCHAIN`, `BLOOD_CC`, `BLOOD_WASM_LD`, `BLOOD_STD_STORE` | Blood `v0.0.23` build environment from [`/nix/blood.nix`](/nix/blood.nix). |
