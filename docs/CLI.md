# CLI Reference (`quarz-blood`)

`quarz-blood` (also reported as `quarz 0.1.0 (pure blood v0.0.23)`) is built from `/blood/quarz_blood_driver/`. Every command, flag, and default below is verified against `blood/quarz_blood_driver/lib.blood`, `cli_cmds.blood`, `daemon_check.blood`, and the delegated tool entrypoints.

```sh
quarz-blood <command> [args...]
```

## Compile, Run & Test

| Command | Usage & Flags |
|---|---|
| `run` | `quarz-blood run <file.rs\|dir\|Cargo.toml>` — expands `mod` declarations, compiles to ELF64 in a temp path, executes, and forwards stdout/stderr/exit code. |
| `build` | `quarz-blood build <file.rs\|dir\|Cargo.toml> [-o <out>] [--emit elf64\|wasm\|aarch64\|pe64\|mir\|ssa\|ast] [--target TRIPLE] [--link-mode single\|multi-obj]` — defaults to `--emit elf64` and `--link-mode single`. `--emit pe64` / `--target x86_64-pc-windows-msvc` emits a validated standalone Windows x86-64 PE32+ executable (`quarz_pe64`). `--link-mode=multi-obj` only supports `--emit elf64`. |
| `test` | `quarz-blood test [--no-skip\|--all] <file.rs\|dir\|Cargo.toml>` — extracts `#[test] fn` items, uses `quarz_test_runner` transitive BLAKE3 skip cache (bypass with `--no-skip` or `--all`), compiles to ELF64, and reports `passed` / `failed` / `skipped`. |
| `check` | `quarz-blood check [path] [--no-daemon] [--socket PATH]` — defaults to `.`. Attempts the resident `QRZD` daemon unless `--no-daemon` is set; otherwise runs the compiler frontend/borrow check and `quarz_lint_cli` across up to 10,000 `.rs` files (max depth 32, skipping `.git`, `target`, `.blood`, `.quarz`). |
| `compile` | `quarz-blood compile <file.rs> [--emit ast\|mir\|ssa\|elf64\|wasm\|aarch64\|pe64] [--target TRIPLE] [-o out]` — defaults to `--emit ast`. Binary targets (`elf64`, `wasm`, `aarch64`, `pe64`) require `-o <output-path>`. |

## LSP, Daemon & File Watcher

| Command | Usage & Flags |
|---|---|
| `lsp` | `quarz-blood lsp [serve\|bench <DIR> [--threads N]\|self-test]` — defaults to `serve` when called with no arguments. See [`/docs/LSP.md`](/docs/LSP.md). |
| `daemon` | `quarz-blood daemon <start\|stop\|status\|__serve\|ping\|bench> [--socket PATH] [--idle-secs N] [--json]` — `ping` delegates to `quarz_daemon_client`; all other verbs delegate to `quarz_daemon_server`. |
| `watch` | `quarz-blood watch <DIR> [--debounce-ms N] [--once]` — Linux `inotify` watcher (`quarz_watch`). Default debounce is `50` ms. |

## Formatting, Linting & Docs

| Command | Usage & Flags |
|---|---|
| `fmt` | `quarz-blood fmt [--check] [--diff] [--stdin] [--emit stdout\|files] [--json] [--jobs N\|-j N] [--config FILE] [--edition 2021\|2024] [--tab-spaces N] [--max-width N] [bench [KB] \| FILE\|DIR...]` — `--diff` forwards to `quarz_cargo_ops fmt-diff`. Passing a single `.rs` file formats directly to stdout. |
| `lint`, `clippy` | `quarz-blood lint [--list\|--rules] [--bench [ITERS]] [--fix] [--dry-run] [--deny-warnings] [--allow\|--warn\|--deny\|--forbid NAME] [--json] <file.rs\|dir...>` — runs all **82** rules in `quarz_lint_core` (`RULE_COUNT = 82`). Defaults target to `.` and `--bench` iterations to `12`. Exits `1` if any `Deny` or `Forbid` finding occurs. |
| `doc` | `quarz-blood doc <file.rs> [--format html\|md]` — extracts doc comments via `quarz_doc_gen` and renders HTML (default) or Markdown. |
| `rules` | `quarz-blood rules [repo_dir]` — runs `git ls-files` in `repo_dir` (default `.`) and reports tracked file count. |

## Cargo & Build Host Operations

| Command | Delegated Package | Notes |
|---|---|---|
| `tree`, `add`, `remove`, `expand`, `audit`, `bloat` | `quarz_cargo_ops` | Forwarded directly with remaining arguments. |
| `metadata` | `quarz_build_host` | Forwarded as `quarz-build-host metadata [args...]`. |
| `plan` | `quarz_build_host` | Virtual workspace topological build DAG (`--root DIR`, `-p PKG`, `--workspace`, `--features F`, `--release`, `--json`). |
| `fetch`, `update`, `search` | `quarz_registry` | RFC 2789 Crates.io sparse registry client, SHA-256 + gzip/tar safe unpacker, and crates.io search. |
| `db` | `quarz_codedb` | Content-addressed AST/call-graph code database (`db import\|query\|diff\|export`). |
| `mem-profile` | `quarz_blood_driver` | Reports live Linux `VmRSS` / `VmHWM` from `/proc/self/status` (`--json`, optional LSP dir workload) and proc-macro derive count (`22` built-in derives). |

## Store, Scaffolding & Diagnostics

| Command | Usage & Flags |
|---|---|
| `store` | `quarz-blood store <status\|gc> [--store DIR] [--max-size SIZE] [--max-age-days N] [--dry-run] [--json]` — `status` passes `--dry-run` to `quarz_store_gc`. |
| `gc` | `quarz-blood gc [store_dir]` — dry-run store size report (reads `QUARZ_STORE_DIR`, defaults to `.quarz/store`). |
| `new`, `init`, `clean` | `quarz-blood <new\|init\|clean> [path]` — defaults to `.` (`quarz_scaffold`). |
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

## Wave 17 Planned / In-Progress Extensions

Not yet merged on base commit `1ff7e752ba`:

- `quarz-blood db git-import <repo> [rev]` / `quarz-blood db git-diff <repo> <revA> <revB>` — read-only git revision import and semantic item-level diff (Stream 6).
- `quarz_e2e_suite run <quarz-bin> [--json] [--filter <subcmd>]` — standalone pure-Blood E2E harness exercising every subcommand and error path (Stream 6).
- `quarz-blood vendor` — offline Cargo dependency vendoring.
- `quarz-blood lint` / `clippy` — rule expansion from **82** rules toward **105+** rules.
- Virtual workspace builds (`quarz-blood build --workspace` / `-p PKG`).

## Environment Variables

| Variable | Effect |
|---|---|
| `QUARZ_STORE_DIR` | Default store root for `doctor` and `gc` (fallback: `.quarz/store`). |
| `BLOOD_TOOLCHAIN`, `BLOOD_CC`, `BLOOD_WASM_LD`, `BLOOD_STD_STORE` | Blood `v0.0.23` build environment exported by [`/nix/blood.nix`](/nix/blood.nix). |
