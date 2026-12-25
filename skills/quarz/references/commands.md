# Quarz CLI Reference (Portable Agent Summary)

Command syntax: `quarz <command> [args...]` (or `quarz-blood <command> [args...]`, version `quarz 0.1.0 (pure blood v0.0.23)`).

For the full repository-verified reference, see [/docs/CLI.md](/docs/CLI.md).

## Compile, Run & Test

| Command | Common Flags & Behavior |
|---|---|
| `check [path]` | Default `.`. Connects to the resident `QRZD` daemon unless `--no-daemon` is passed (`--socket PATH`). Walks `.rs` files (skipping `.git`, `target`, `.blood`, `.quarz`). |
| `build <file.rs\|dir\|Cargo.toml>` | `-o <out>`, `--release` / `-O0..-O3`, `--emit elf64\|wasm\|aarch64\|pe64\|mir\|ssa\|ast` (default `elf64`), `--target TRIPLE`, `--link-mode single\|multi-obj` (`multi-obj` is `elf64` only). Detects virtual Cargo workspaces and `build.rs` crates automatically. Dynamic ELF64 links `libc`/`libm` via `-l`, `-L`, `#[link]`, or `extern "C"`. |
| `run <file.rs\|dir\|Cargo.toml>` | `--release` / `-O0..-O3`, optional `--features`, `--all-features`, `--no-default-features`. Compiles to a temp ELF64 binary, runs it, and forwards stdout, stderr, and exit code. |
| `test <file.rs\|dir\|Cargo.toml>` | `--doc` (doctests), `--no-skip` / `--all` (bypass BLAKE3 transitive skip cache). Reports `passed` / `failed` / `skipped`. |
| `compile <file.rs>` | `--emit ast\|mir\|ssa\|elf64\|wasm\|aarch64\|pe64` (default `ast`), `--target TRIPLE`, `-o <out>` (required for binary targets). |

## Formatting, Linting & Documentation

| Command | Common Flags & Behavior |
|---|---|
| `fmt [path...]` | `--check`, `--diff`, `--stdin`, `--emit stdout\|files`, `--json`, `--jobs N` / `-j N`, `--config FILE`, `--edition 2021\|2024`, `--tab-spaces N`, `--max-width N`, or `fmt bench [KB]`. |
| `lint [path...]` (`clippy`) | Runs 300 built-in rules (`clippy.toml` supported). Flags: `--list` / `--rules`, `--bench [ITERS]`, `--fix`, `--dry-run`, `--deny-warnings`, `--allow\|--warn\|--deny\|--forbid NAME`, `--json`. Exits `1` on `Deny`/`Forbid` findings. |
| `doc <file.rs\|dir>` | `--format html\|md`, `--out DIR` (default `target/doc`), `--name NAME`. Generates self-contained HTML with `search-index.json`. |
| `fix [path]` | `--dry-run`, `--diff`, `--edition`, `--rule`, `--json`. |

## LSP, Daemon & File Watcher

| Command | Common Flags & Behavior |
|---|---|
| `lsp [subcmd]` | `serve` (default, stdio JSON-RPC 2.0, 62 routed methods), `bench <DIR> [--threads N]`, `self-test`. |
| `daemon <subcmd>` | `start`, `stop`, `status`, `stats`, `ping`, `bench`, `bench-pipe`. Flags: `--socket PATH`, `--persist-dir DIR`, `--idle-secs N`, `--json`. |
| `watch <DIR>` | `--cmd check\|lint\|fmt\|test`, `--debounce-ms N` (default `50`), `--once`, `--json`. Uses Linux `inotify` and connects to the daemon. |

## Registry & Dependency Operations

| Command | Purpose |
|---|---|
| `add <crate>` | Auto-resolves latest version via RFC 2789 crates.io sparse registry; supports `--path`, `--git`, `--version`, or `@`. |
| `fetch` | Downloads and SHA-256-verifies dependencies (`--manifest-path P`). |
| `update` | Updates lock/deps (`--manifest-path P`, `--backtrack`). |
| `vendor [DIR]` | Vendors crates for offline builds. |
| `search`, `remove`, `tree`, `extern-crates` | Sparse registry search, dependency removal, tree (`-i`, `--duplicates`, `--depth N`), and extern-crate listing. |
| `plan`, `metadata` | Workspace topological build DAG (`-p PKG`, `--workspace`, `--features`, `--release`, `--json`) and metadata inspection. |
| `audit`, `deny`, `license`, `sbom`, `outdated` | RustSec advisory DB, license/advisory/ban policies, SPDX notices, CycloneDX 1.5 / SPDX 2.3 JSON (`--out`), freshness checks. |
| `udeps` (`machete`), `deadcode` | Unused dependency and whole-workspace unused symbol scans (`--json`). |

## Scoreboard, Analysis & Workspace Tools

| Command | Purpose |
|---|---|
| `scoreboard` (`crates-scoreboard`) | Runs the unmodified crates.io ladder (`FETCH`, `CHECK`, `LINT`, `FMT`, `NATIVE_BUILD`, `RUN_PARITY`, `RUSTC_ORACLE`). Flags: `--markdown`, `--json`, `--extended` (adds 6 Tier-4 crates for 18 total), `--check-rustfmt`, `--verify-rustc`, `--quarz BIN`, `--rustc BIN`, `--rustfmt BIN`, `--cache-dir DIR`, `--offline-dir DIR`, `--crate NAME`, `--only LIST`, `--tier 1\|2\|3\|4`, `--timeout SECS`. |
| `db <subcmd>` | Content-addressed semantic Rust store: `import`, `query`, `symbols`, `blame`, `diff`, `export`, `git-import`, `git-diff`, `stats [--json]`, `grep [--json]`, `log [--limit N] [--json]`. |
| `ws` (`workspaces`) | Monorepo ops: `list --json`, `changed --since`, `exec --dry-run`, `graph --dot\|--mermaid`. |
| `task` (`xtask`, `just`) | Runs `Quarz.toml` / `justfile` tasks (`-j N`, `--dry-run`, `--json`). |
| `new`, `init`, `clean` | Scaffolding (`--bin`, `--lib`, `--workspace`, `--cli`, `--ecs`, `--wasm`, `--with-deny`, `--force`). |
| `store <status\|gc>`, `gc` | Content-addressed store inspection and GC (`--store DIR`, `--max-size`, `--max-age-days`, `--dry-run`, `--json`). |
| `doctor`, `mem-profile` | Health/latency checks (`--store`, `--json`, `--bench`) and Linux `VmRSS`/`VmHWM` reporting. |
| `loc` (`tokei`, `stats`), `complexity`, `hack`, `info` | Streaming line counter, complexity metrics, feature-matrix checks, and project info. |
| `asm`, `bloat`, `profile` (`flamegraph`), `expand`, `semver`, `msrv`, `release`, `package`, `publish`, `cov`, `nextest`, `miri`, `fuzz`, `e2e-test`, `bench-cmp`, `bench-toolchain` | Disassembly, ELF64 size audit, SVG flamegraphs, macro expansion, API SemVer diff, MSRV detection, release/packaging, coverage, test/fuzz/E2E harnesses, and benchmarking. |

## Environment Variables

| Variable | Effect |
|---|---|
| `QUARZ_STORE_DIR` | Default store root for `doctor` and `gc` (fallback: `.quarz/store`). |
| `QUARZ_BIN` | Optional path to the `quarz` binary used for doctest execution. |
| `BLOOD_TOOLCHAIN`, `BLOOD_CC`, `BLOOD_WASM_LD`, `BLOOD_STD_STORE` | Build environment exported by the Nix devShell ([/flake.nix](/flake.nix)). |
