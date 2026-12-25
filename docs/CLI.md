# CLI Reference (`quarz-blood`)

`quarz-blood` (also reported as `quarz 0.1.0 (pure blood v0.0.23)`) is built from [`/blood/quarz_blood_driver/`](/blood/quarz_blood_driver/). Every command, flag, and default below is verified against `blood/quarz_blood_driver/lib.blood`, `w22_cmds.blood`, `w21_cmds.blood`, `w20_cmds.blood`, `w19_cmds.blood`, `cli_cmds.blood`, `w16_cmds.blood`, `daemon_check.blood`, and the delegated tool entrypoints on base commit `f52d0ad18d`.

```sh
quarz-blood <command> [args...]
```

## Compile, Run & Test

| Command | Usage & Flags |
|---|---|
| `run` | `quarz-blood run [--release\|-O0..-O3] <file.rs\|dir\|Cargo.toml>` — expands `mod` declarations, supports virtual Cargo workspaces, compiles to ELF64 in a temp path (`--release` sets `-O3`), executes, and forwards stdout/stderr/exit code. |
| `build` | `quarz-blood build <file.rs\|dir\|Cargo.toml> [-o <out>] [--release\|-O0..-O3] [--emit elf64\|wasm\|aarch64\|pe64\|mir\|ssa\|ast] [--target TRIPLE] [--link-mode single\|multi-obj]` — defaults to `--emit elf64`, `-O0`, and `--link-mode single` (`--release` sets `-O3` for ELF64 optimizing codegen). Auto-detects virtual Cargo workspaces for `--emit elf64` (`build_cargo_workspace_multi_obj`). `--emit pe64` / `--target x86_64-pc-windows-msvc` emits a validated standalone Windows x86-64 PE32+ executable (`quarz_pe64`). `--link-mode=multi-obj` only supports `--emit elf64`. |
| `test` | `quarz-blood test [--doc\|--no-skip\|--all] <file.rs\|dir\|Cargo.toml>` — extracts `#[test] fn` items, uses `quarz_test_runner` transitive BLAKE3 skip cache (bypass with `--no-skip` or `--all`), compiles to ELF64, and reports `passed` / `failed` / `skipped`. `--doc` executes fenced Rust doctests via `quarz_doc_gen`. |
| `check` | `quarz-blood check [path] [--no-daemon] [--socket PATH]` — defaults to `.`. Attempts the resident `QRZD` daemon unless `--no-daemon` is set; otherwise runs the compiler frontend/borrow check and `quarz_lint_cli` across up to 10,000 `.rs` files (max depth 32, skipping `.git`, `target`, `.blood`, `.quarz`). |
| `compile` | `quarz-blood compile <file.rs> [--emit ast\|mir\|ssa\|elf64\|wasm\|aarch64\|pe64] [--target TRIPLE] [-o out]` — defaults to `--emit ast`. Binary targets (`elf64`, `wasm`, `aarch64`, `pe64`) require `-o <output-path>`. |

## LSP, Daemon & File Watcher

| Command | Usage & Flags |
|---|---|
| `lsp` | `quarz-blood lsp [serve\|bench <DIR> [--threads N]\|self-test]` — defaults to `serve` when called with no arguments (**58** routed LSP 3.17 methods). See [`/docs/LSP.md`](/docs/LSP.md). |
| `daemon` | `quarz-blood daemon <start\|stop\|status\|stats\|__serve\|ping\|bench\|bench-pipe> [--socket PATH] [--persist-dir DIR] [--idle-secs N] [--json]` — `ping` delegates to `quarz_daemon_client`; all other verbs delegate to `quarz_daemon_server` (`--persist-dir` LZ4+BLAKE3 warm cache, `bench-pipe 2000 16`: **`1.6 µs` p50**). |
| `watch` | `quarz-blood watch <DIR> [--cmd check\|lint\|fmt\|test] [--debounce-ms N] [--once] [--json]` — Linux `inotify` watcher (`quarz_watch`, daemon-connected via `run_watch_cmd_cli_with_daemon`). Default debounce is `50` ms. |

## Formatting, Linting, Docs & E2E

| Command | Usage & Flags |
|---|---|
| `fmt` | `quarz-blood fmt [--check] [--diff] [--stdin] [--emit stdout\|files] [--json] [--jobs N\|-j N] [--config FILE] [--edition 2021\|2024] [--tab-spaces N] [--max-width N] [bench [KB] \| FILE\|DIR...]` — `--diff` forwards to `quarz_cargo_ops fmt-diff`. Passing a single `.rs` file formats directly to stdout. |
| `lint`, `clippy` | `quarz-blood lint [--list\|--rules] [--bench [ITERS]] [--fix] [--dry-run] [--deny-warnings] [--allow\|--warn\|--deny\|--forbid NAME] [--json] <file.rs\|dir...>` — runs all **280** rules in `quarz_lint_core` (`RULE_COUNT = 280`) with `clippy.toml` support. Defaults target to `.` and `--bench` iterations to `12`. Exits `1` if any `Deny` or `Forbid` finding occurs. |
| `doc` | `quarz-blood doc <file.rs\|dir> [--format html\|md] [--out DIR] [--name NAME]` — extracts `//!`/`///` doc comments via `quarz_doc_gen`. Passing a directory or `--out DIR` generates a multi-file HTML site (`index.html`, inline CSS, `search-index.json`, default `target/doc`). |
| `e2e-test` | `quarz-blood e2e-test run <quarz-bin> [--json] [--filter <subcmd>]` — executes `quarz_e2e_suite` against a compiled `quarz` binary inside isolated `TempDir` directories (**501/501** passing in W22; expanding to **570+** in W23). |
| `rules` | `quarz-blood rules [repo_dir]` — runs `git ls-files` in `repo_dir` (default `.`) and reports tracked file count. |

## Registry, Cargo & Build Host Operations

| Command | Delegated Package | Notes |
|---|---|---|
| `fetch`, `update`, `vendor`, `search`, `remove`, `tree`, `extern-crates` | `quarz_registry` | RFC 2789 crates.io sparse registry client, SHA-256 + gzip/tar safe unpacker, `--manifest-path P` on `fetch`/`update`, `--backtrack` on `update`, offline `vendor [DIR]`, `remove`, `tree`, and `extern-crates`. |
| `add` | `quarz_registry` / `quarz_cargo_ops` | Auto-resolves latest version via `quarz_registry` by default; forwards to `quarz_cargo_ops` when `--path`, `--git`, `--version`, or `@` is present. |
| `expand` | `quarz_expand` | Wave 19 `run_expand_cli` (18 built-in macros + 22 derives). |
| `audit`, `bloat` | `quarz_cargo_ops` | Forwarded directly with remaining arguments. |
| `miri` | `quarz_miri` | Wave 19 UB / interpreter checks (`run_miri_cli`). |
| `udeps`, `machete` | `quarz_udeps` | Wave 19 unused-dependency analyzer (`run_udeps_cli`). |
| `nextest` | `quarz_nextest` | Wave 19 nextest-style test runner (`run_nextest_cli`). |
| `cov`, `coverage` | `quarz_cov` | Wave 19 coverage reporting (`run_cov_cli`). |
| `bench-cmp` | `quarz_bench_cmp` | Wave 19 benchmark comparison (`run_bench_cmp_cli`). |
| `deny` | `quarz_deny` | Wave 19 license/advisory/ban policy checks (`run_deny_cli`). |
| `outdated` | `quarz_outdated` | Wave 19 dependency freshness checks (`run_outdated_cli`). |
| `toolchain`, `rustup` | `quarz_toolchain` | Wave 19 toolchain management (`run_toolchain_cli`). |
| `loc`, `stats`, `tokei` | `quarz_loc` | Wave 19 streaming `.gitignore`-aware line/code/comment counter (`run_loc_cli`). |
| `metadata` | `quarz_build_host` | Forwarded as `quarz-build-host metadata [args...]`. |
| `plan` | `quarz_build_host` | Virtual workspace topological build DAG (`--root DIR`, `--target-dir DIR`, `-p PKG`, `--workspace`, `--lib\|--bins\|--bin NAME`, `--features F\|--all-features\|--no-default-features`, `--release`, `--json`). |
| `db` | `quarz_codedb` | Content-addressed AST/call-graph code database (`db import\|query\|symbols\|blame\|diff\|export\|git-import\|git-diff\|stats [--json]\|grep [--json]`; W23 adding streaming `db log [--limit N] [--json]`). |
| `mem-profile` | `quarz_blood_driver` | Reports live Linux `VmRSS` / `VmHWM` from `/proc/self/status` (`--json`, optional LSP dir workload) and proc-macro derive count (`22` built-in derives). |

## Store, Scaffolding & Diagnostics

| Command | Usage & Flags |
|---|---|
| `store` | `quarz-blood store <status\|gc> [--store DIR] [--max-size SIZE] [--max-age-days N] [--dry-run] [--json]` — `status` passes `--dry-run` to `quarz_store_gc`. |
| `gc` | `quarz-blood gc [store_dir]` — dry-run store size report (reads `QUARZ_STORE_DIR`, defaults to `.quarz/store`). |
| `new`, `init`, `clean` | `quarz-blood <new\|init\|clean> [path] [--bin\|--lib\|--workspace\|--cli\|--ecs\|--wasm] [--with-deny] [--force]` — defaults to `.` (`quarz_scaffold`, 6 Edition 2024 templates). |
| `doctor` | `quarz-blood doctor [--store PATH] [--json] [--bench] [--iters N]` — checks store layout, environment, live daemon ping latency, and standalone LSP binary health. Reads `QUARZ_STORE_DIR` (defaults to `.quarz/store`). |

## Fuzzing, Benchmarks & Utilities

| Command | Usage & Flags |
|---|---|
| `fuzz` | `quarz-blood fuzz [--json] [--seed N] [--extra N]` — forwards to `quarz_fuzz_bench fuzz`. |
| `bench-toolchain` | `quarz-blood bench-toolchain [--iters N] [--compare] [--json]` — forwards to `quarz_fuzz_bench bench`. |
| `bench` | `quarz-blood bench <samples_file> [--json]` — summarizes numeric latency/throughput samples via `quarz_bench`. |
| `find` | `quarz-blood find [root]` — walks files from `root` (default `.`) using `quarz_find`. |
| `diff` | `quarz-blood diff <old_file> <new_file>` — prints unified diff with 3 context lines (`quarz_diff`). |
| `version`, `--version` | Prints `quarz 0.1.0 (pure blood v0.0.23)`. |
| `help`, `-h`, `--help` | Prints concise usage text and exits `0`. |

## Wave 20–22 Ecosystem Commands (Landed)

Wired in `blood/quarz_blood_driver/w20_cmds.blood`, `w21_cmds.blood`, and `w22_cmds.blood` on `f52d0ad18d`:

| Command | Delegated Package | Notes |
|---|---|---|
| `asm` | `quarz_asm` | Disassembly (`--wasm`, `--bytes`, `--json`; AVX2 `vpaddq` verified). |
| `fix` | `quarz_fix` | Automated lint/edition fixes (`--dry-run`, `--diff`, `--edition`, `--rule`, `--json`). |
| `semver`, `semver-checks` | `quarz_semver_check` | Public API SemVer breaking-change checker (`--baseline-rev`). |
| `profile`, `flamegraph` | `quarz_profile` | Folded-stack profiler & SVG flamegraph (`--folded --svg`, `--runs`, `--json`). |
| `msrv` | `quarz_msrv` | Minimum supported Rust version detector (`--verify`). |
| `license`, `licenses`, `about` | `quarz_license` | SPDX license audit and notice generator (`--json`, `--notices`). |
| `release` | `quarz_release` | Version bump & release planner (`patch`/`minor`/`major`/`--set`, `--dry-run`, `--execute`). |
| `task`, `xtask`, `just` | `quarz_task` | Wave 21 task runner (`Quarz.toml` / `justfile`, `-j N`, `--dry-run`, `--json`). |
| `package`, `publish` | `quarz_package` | Wave 21 reproducible `.crate` packager (`--list`, dirty refusal) & `publish --dry-run`. |
| `deadcode` | `quarz_deadcode` | Wave 22 whole-workspace unused symbol scan (`--include-pub`, `--ignore`, `--json`). |
| `sbom` | `quarz_sbom` | Wave 22 CycloneDX 1.5 & SPDX 2.3 JSON generator (`--out`). |
| `ws`, `workspaces` | `quarz_ws` | Wave 22 monorepo orchestration (`list --json`, `changed --since`, `exec --dry-run`, `graph --dot\|--mermaid`). |
| `--features`, `--all-features`, `--no-default-features` | `cfg_test_harness` | Wave 21 feature resolution and `#[cfg]`/`#[test]` harness support for `build`/`run`/`test`. |

Wave 23 additions (in progress): `complexity`, `hack`, `info`, coverage-guided `fuzz`, and streaming `db log [--limit N] [--json]` (`<4.0 MB` RSS target).

See [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) for the full ecosystem replacement matrix and [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md) for the memory audit.

## Environment Variables

| Variable | Effect |
|---|---|
| `QUARZ_STORE_DIR` | Default store root for `doctor` and `gc` (fallback: `.quarz/store`). |
| `QUARZ_BIN` | Optional path to `quarz` binary used by Wave 18 `quarz_doc_gen` doctest execution (default: `/home/cinder/.local/bin/quarz`). |
| `BLOOD_TOOLCHAIN`, `BLOOD_CC`, `BLOOD_WASM_LD`, `BLOOD_STD_STORE` | Blood `v0.0.23` build environment exported by [`/nix/blood.nix`](/nix/blood.nix). |
