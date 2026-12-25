# Quarz

Pure **Blood `v0.0.23`** Rust compiler, LSP server, resident build daemon, and unified toolchain driver.

```
type Quarz(language, compiler, tests, code)
```

Quarz contains zero `.zig`, `.py`, `.js`, `.c`, or `.rs` source files on `main`.
The final Zig `0.17.1` implementation is permanently preserved at git tag `archive/zig-v0.17.1-final`.

## Quick Start

Enter the pinned Blood `v0.0.23` Nix development shell:

```sh
nix develop
```

Build the unified `quarz-blood` driver (`--release --opt 3`):

```sh
build-quarz-blood ./quarz-blood ./blood
```

Verify the workspace inside `blood/`:

```sh
cd blood
blood check
blood lint
blood test --all-reaching
```

Compile and run a Rust source file:

```sh
./quarz-blood run path/to/main.rs
./quarz-blood build path/to/main.rs --emit elf64 -o ./app
./quarz-blood check path/to/crate
./quarz-blood fmt --check path/to/crate
./quarz-blood lint --json path/to/crate
```

## Key Capabilities

| Area | Details |
|---|---|
| Unified driver | `quarz-blood` (`quarz 0.1.0 (pure blood v0.0.23)`, `12 MB`) chaining **69** workspace dependencies via `deps:` across **140** workspace packages (`720` `.blood` files, **1,987/1,987** native tests, **0** lint findings) |
| Rust compiler pipeline | `rust_lex` -> `quarz_rust_parser` -> `quarz_resolve`/`quarz_rust_resolve` -> `quarz_rust_types`/`quarz_rust_unify` -> `quarz_rust_borrow` -> `quarz_rust_const` -> `quarz_build_script` (`build.rs` + `$OUT_DIR`) -> `quarz_rust_mir` -> `quarz_rust_ssa` -> `quarz_rust_opt` -> `quarz_x86_64` / `quarz_aarch64` / `quarz_pe64` / `quarz_wasm_emit` (**4** native targets incl. `EM_AARCH64` **`8.53 ms`** / **`4,324 B`**, pure-Blood dynamic ELF64 `libc`/`libm` beating `rustc -O` **1.12× run / 8.9× compile / 7.3× less RAM / 67.6× smaller**, native `f64` SSE2/WASM, `#[cfg]`/`--features`/`#[test]`, **312** live `-O0`/`-O3`/WASM parity checks, **3-file INI crate** **`9.70 ms`** / **`8,312 B`** / **`1.65×`** faster run than `rustc -O`, virtual workspace `build`/`run`) |
| Linking & object formats | `quarz_elf64` (static + pure-Blood dynamic ELF64 `libc`/`libm` via `-l`/`-L`/`#[link]`/`extern "C"`), `quarz_macho64`, `quarz_pe64` (`--emit pe64` Windows x86-64 PE32+), `quarz_rust_rt`, and pure-Blood `quarz_elf_link` (`--link-mode multi-obj`) |
| LSP 3.17 server | `quarz-blood lsp serve` — **62** routed JSON-RPC methods (+4 in W23 + `rust-analyzer/ssr`), 12-thread cold workspace scan, incremental UTF-16 sync, **`10.09 MB`** `VmRSS` on `ripgrep`, `comp` **`21.18 µs`** (`ripgrep`), `def` **`820 ns`** (`Alagaësia: World`) |
| Resident daemon & CAS | `QRZD` v1 Unix-socket daemon (`quarz-blood daemon start --persist-dir`) with LZ4+BLAKE3 persistent warm workspace cache, **`1.6 µs` p50** pipelined RPC (`daemon bench-pipe`), `daemon stats --json` (`persisted_reloads` metric), transparent auto-connect in `quarz check`, and daemon-connected `inotify` watching (`quarz watch --cmd check\|lint\|fmt\|test`) |
| Quality, E2E & ecosystem tools | **300**-rule Clippy-class linter (`quarz lint` / `quarz clippy` + `clippy.toml`, **`124.3 MB/s`** `bench 500`), 0-diff formatter (`quarz fmt` + `rustfmt.toml` + `reorder_imports`, **`359.37 MB/s`** `bench 1024`), multi-file doc generator + doctests (`quarz doc`, `quarz test --doc`), coverage-guided fuzzer & bench harness (`quarz fuzz --target all --runs 5000`, `quarz bench-toolchain`, `quarz bench-cmp`), master E2E suite (`quarz e2e-test`, **626/626** in W24; **670+** target in W25), live 12-crate unmodified scoreboard (`quarz scoreboard` / `crates-scoreboard`; v2 adds `UPSTREAM_UNFMT` vs `FMT_MISMATCH` + Rust oracle `RUN_PARITY` in W25), **38+** ecosystem tools (`miri`, `expand`, `udeps`, `nextest`, `cov`, `bench-cmp`, `deny`, `outdated`, `toolchain`, `loc`, `asm`, `fix`, `semver`, `profile`, `msrv`, `license`, `release`, `task`/`xtask`/`just`, `package`, `publish`, RustSec `audit` **`4.35 ms`**, `deadcode`, `sbom`, `ws`, `complexity`, `hack`, `info`), registry client (`fetch`, `update --backtrack`, `search`, `vendor`, `add`, `remove`, `tree`, `extern-crates`), and Cargo ops (`audit`, `bloat`, `metadata`, `plan`) |
| Code-in-a-Database | [`/blood/libs/quarz_codedb/`](/blood/libs/quarz_codedb/) — BLAKE3 content-addressed semantic Rust store with LZ4 snapshots, `git-import`/`git-diff`, `db symbols`, `db blame`, `db stats --json` (**`4.24 MB`** RSS), streaming `db grep` (**`21.28 ms`**, **`4.90 MB`** RSS on `Alagaësia`), and W23 streaming `db log` (**`19.6 ms`**) |
| C-ABI staticlibs | `quarz_ffi` (`libquarz_ffi.a`, 3 symbols) and `quarz_staticlib_bundle` (`libquarz_blood.a`, 15 `@export("quarz_blood_*")` symbols) |

## Verified Wave 24 Quiet-Host Head-to-Head Benchmarks

Measured on Linux 7.3.10 x86_64 (AMD Ryzen 5 7600, 12 logical CPUs) with `--release --opt 3` pure-Blood binary (`quarz 0.1.0 (pure blood v0.0.23)`, `12 MB`, commit `c2f1877295`) vs `rustc 1.95.0` and `cargo 1.95.0`. See [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md), [`/docs/ROADMAP_TO_100_PERCENT.md`](/docs/ROADMAP_TO_100_PERCENT.md), [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md), [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md), [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md), and [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md) for full tables.

| Workload | `quarz` (Wave 24) | Rust Toolchain (`1.95.0`) | Delta |
|---|---|---|---|
| **Dynamic ELF64 `libm.so.6`** (`sin`/`cos`/`pow` × 10k, bit-exact `149.925989`, zero `gcc`/`clang`/`ld`) | **`14.86 ms` compile**, **`19.9 MB` RSS**, **`8,464 B` bin**, **`0.836 ms` med run** | `rustc -O`: `131.86 ms` compile, `145.4 MB` RSS, `571.9 KB` bin, `0.936 ms` med run | **1.12× faster run**, **8.9× faster compile**, **7.3× less RAM**, **67.6× smaller bin** |
| **Unmodified Crates.io Scoreboard** (12 live crates, `quarz scoreboard`) | **FETCH `12/12`**, **LINT `12/12`**, **FMT `6/12`**, **CHECK `1/12`** (`cfg-if`), **NATIVE_BUILD `0/12`** | — | W25 v2 adds `UPSTREAM_UNFMT` vs `FMT_MISMATCH` & real API oracle parity |
| **3-File Rust INI Crate** (W23, `main.rs`+`lexer.rs`+`parser.rs`, 1k entries) | **`9.70 ms` compile**, **`8.20 MB` RSS**, **`8,312 B`** bin, **`0.360 ms` run** | `cargo -r`: **`375.75 ms` cold** / **`21.13 ms` warm** (`183.2 MB`, `560.2 KB`); `rustc -O`: `410.81 ms`, `0.594 ms` run | **1.65× faster run**, **38.7× cold `cargo`**, **2.18× warm `cargo`**, **67.4× smaller bin** |
| **`fmt bench 1024`** & **`lint` (300 rules)** | `fmt`: **`359.37 MB/s`** (**0/488 RO diffs**); `lint bench 500`: **`124.3 MB/s`** (`94 ms`) | — | W23 peaks preserved |
| `lsp bench` (**62 methods** + SSR, 12T) & `daemon bench-pipe` | `ripgrep` cold **`13.6 ms`**, `comp` **`21.18 µs`**, **`10.09 MB` RSS**; pipe p50 **`1.6 µs`** | — | Sub-11MB RSS, sub-2µs pipe RPC |
| `e2e-test run` (`quarz_e2e_suite`) & parity checks | **`626/626 passed`** (W24; **670+** target in W25), **`1,987/1,987`** native tests, **`312`** live parity checks | — | Zero wall-clock assertions |

Prior Wave 22–23 highlights (`mini_wc`/`mini_grep` **36.6–41.6× cold / 2.41–2.60× warm `cargo`**, `complexity`, `hack`, `fuzz 5000`, `db log`, `deadcode`, `sbom`, `ws`, `EM_AARCH64` `8.53 ms` / `4,324 B`) are preserved in [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md).

## Unified CLI Overview

```
quarz-blood <command> [args...]
```

| Group | Subcommands |
|---|---|
| Compile & run | `run`, `build`, `test`, `nextest`, `check`, `compile` |
| Editor & daemon | `lsp`, `daemon`, `watch` |
| Quality & docs | `fmt`, `lint`, `clippy`, `doc`, `rules`, `e2e-test`, `cov`, `miri`, `loc` |
| Registry & Cargo ops | `fetch`, `update`, `vendor`, `search`, `add`, `remove`, `tree`, `extern-crates`, `expand`, `udeps`, `deny`, `outdated`, `toolchain`, `audit`, `bloat`, `metadata`, `plan` |
| CodeDB & store | `db`, `store`, `gc`, `new`, `init`, `clean`, `doctor`, `mem-profile` |
| Analysis & meta | `asm`, `fix`, `semver`, `profile`, `msrv`, `license`, `release`, `task` (`xtask`/`just`), `package`, `publish`, `deadcode`, `sbom`, `ws`, `complexity`, `hack`, `info`, `fuzz`, `scoreboard` (`crates-scoreboard`), `bench-toolchain`, `bench-cmp`, `bench`, `find`, `diff`, `version`, `help` |

Full flags and examples are documented in [`/docs/CLI.md`](/docs/CLI.md).

## LSP Editor Setup

Run the server over stdio:

```sh
quarz-blood lsp serve
```

Copy-paste configurations for Neovim/LazyVim, VS Code, Helix, and Zed live in [`/docs/LSP.md`](/docs/LSP.md).

## Documentation

- [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) — Rust ecosystem tool replacement matrix (**38+** tools, **4** native targets) with Wave 24 benchmarks
- [`/docs/ROADMAP_TO_100_PERCENT.md`](/docs/ROADMAP_TO_100_PERCENT.md) — Honest status (100% replaced vs in-progress) and 6 milestones to Tier 1/2/3 crates.io, `ripgrep`, and `Alagaësia: World`
- [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) — Live 12-crate unmodified crates.io compilation scoreboard (`quarz_crates_scoreboard`)
- [`/docs/ARCHITECTURE.md`](/docs/ARCHITECTURE.md) — System architecture, compiler dataflow, daemon, CAS, CodeDB, and package graph
- [`/docs/CLI.md`](/docs/CLI.md) — Complete `quarz-blood` CLI reference verified against `blood/quarz_blood_driver/`
- [`/docs/LSP.md`](/docs/LSP.md) — LSP 3.17 methods (**62** routed + SSR), indexing architecture, and editor setups
- [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md) — Benchmark methodology, Wave 22–23 results, and wave-by-wave deltas
- [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md) — Binary bloat breakdown and per-command `VmHWM` budget audit
- [`/docs/BLOOD_GUIDE.md`](/docs/BLOOD_GUIDE.md) — Contributing to Quarz in Pure Blood `v0.0.23`

Subsystem READMEs:

- [`/blood/README.md`](/blood/README.md) — Workspace overview and quickstart
- [`/blood/compiler/README.md`](/blood/compiler/README.md) — Compiler packages (**23**, incl. `quarz_resolve`, `quarz_build_script`)
- [`/blood/libs/README.md`](/blood/libs/README.md) — Companion libraries (**31**, including `quarz_codedb`)
- [`/blood/tools/README.md`](/blood/tools/README.md) — Core developer & server tools (**50**, including `quarz_crates_scoreboard`)
- [`/blood/utils/README.md`](/blood/utils/README.md) — Standalone utilities (**11**)
- [`/blood/pkg/README.md`](/blood/pkg/README.md) — Ecosystem packages (**17**)

## Repository Files

- [`/AGENTS.md`](/AGENTS.md) — Repository invariants and contributor rules
- [`/flake.nix`](/flake.nix) & [`/nix/blood.nix`](/nix/blood.nix) — Pinned Blood `v0.0.23` Nix packaging (`x86_64-linux`, `aarch64-linux`, `aarch64-darwin`)
- [`/.github/workflows/ci.yml`](/.github/workflows/ci.yml) — CI pipeline (`blood check`, `blood lint`, `blood test --all-reaching`, flake parse, zero-legacy-extension gate)
- [`/blood/workspace.blood`](/blood/workspace.blood) — Workspace member glob manifest
- [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md) & [`/blood/PERF_LOG.md`](/blood/PERF_LOG.md) — Raw benchmark tables and performance log
- [`/blood/PARITY_VS_ZIG.md`](/blood/PARITY_VS_ZIG.md) — Blood vs. archived Zig `0.17.1` parity report

## License

[MIT](/LICENSE-MIT) | [Apache 2.0](/LICENSE-APACHE). Built by [Indexable](https://ix.dev).
