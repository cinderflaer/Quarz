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
| Unified driver | `quarz-blood` (`quarz 0.1.0 (pure blood v0.0.23)`, `10 MB`) chaining **63** workspace dependencies via `deps:` across **134** workspace packages (`649` `.blood` files, **1,759/1,759** native tests, **0** lint findings) |
| Rust compiler pipeline | `rust_lex` -> `quarz_rust_parser` -> `quarz_rust_resolve` -> `quarz_rust_types`/`quarz_rust_unify` -> `quarz_rust_borrow` -> `quarz_rust_const` -> `quarz_rust_mir` -> `quarz_rust_ssa` -> `quarz_rust_opt` -> `quarz_x86_64` / `quarz_aarch64` / `quarz_pe64` / `quarz_wasm_emit` (**4** native targets incl. `EM_AARCH64` **`8.53 ms`** / **`4,324 B`**, native `f64` SSE2/WASM, `#[cfg]`/`--features`/`#[test]`, **4-for-4** clean sweep over `rustc -O`, **`mini_wc`/`mini_grep` 36.6–41.6× cold / 2.41–2.60× warm `cargo`**, ELF64 == `quarz_wasm_vm` parity checks, virtual workspace `build`/`run`) |
| Linking & object formats | `quarz_elf64`, `quarz_macho64`, `quarz_pe64` (`--emit pe64` Windows x86-64 PE32+), `quarz_rust_rt`, and pure-Blood `quarz_elf_link` (`--link-mode multi-obj`) |
| LSP 3.17 server | `quarz-blood lsp serve` — **58** routed JSON-RPC methods (+5 in W22: `documentColor`, `colorPresentation`, `matchingBrace`, `joinLines`, `moveItem`, plus cross-crate workspace `rename`), 12-thread cold workspace scan, incremental UTF-16 sync, **`9.91 MB`** sub-10 MB `VmRSS` on `ripgrep`, `comp` **`<25 µs`** (`21.39 µs` `ripgrep` / `23.86 µs` `Alagaësia`) |
| Resident daemon & CAS | `QRZD` v1 Unix-socket daemon (`quarz-blood daemon start --persist-dir`) with LZ4+BLAKE3 persistent warm workspace cache, **`1.6 µs` p50** pipelined RPC (`daemon bench-pipe`), `daemon stats --json`, transparent auto-connect in `quarz check`, and daemon-connected `inotify` watching (`quarz watch --cmd check\|lint\|fmt\|test`) |
| Quality, E2E & ecosystem tools | **280**-rule Clippy-class linter (`quarz lint` / `quarz clippy` + `clippy.toml`, **`121.6 MB/s`** `bench 500`), 0-diff formatter (`quarz fmt` + `rustfmt.toml` + `reorder_imports`, **`319.49 MB/s`**), multi-file doc generator + doctests (`quarz doc`, `quarz test --doc`), fuzz/bench harness (`quarz fuzz`, `quarz bench-toolchain`, `quarz bench-cmp`), master E2E suite (`quarz e2e-test`, **501/501** in W22, expanding to **570+** in W23), **37+** ecosystem tools (`miri`, `expand`, `udeps`, `nextest`, `cov`, `bench-cmp`, `deny`, `outdated`, `toolchain`, `loc`, `asm`, `fix`, `semver`, `profile`, `msrv`, `license`, `release`, `task`/`xtask`/`just`, `package`, `publish`, RustSec `audit` **`4.35 ms`**, plus W22 `deadcode`, `sbom`, `ws`), registry client (`fetch`, `update --backtrack`, `search`, `vendor`, `add`, `remove`, `tree`, `extern-crates`), and Cargo ops (`audit`, `bloat`, `metadata`, `plan`) |
| Code-in-a-Database | [`/blood/libs/quarz_codedb/`](/blood/libs/quarz_codedb/) — BLAKE3 content-addressed semantic Rust store with LZ4 snapshots, `git-import`/`git-diff`, `db symbols`, `db blame`, `db stats --json` (**`4.24 MB`** RSS), streaming `db grep` (**`21.28 ms`**, **`4.90 MB`** RSS on `Alagaësia`), and Wave 23 streaming `db log` (in progress, `<4.0 MB` RSS target) |
| C-ABI staticlibs | `quarz_ffi` (`libquarz_ffi.a`, 3 symbols) and `quarz_staticlib_bundle` (`libquarz_blood.a`, 15 `@export("quarz_blood_*")` symbols) |

## Verified Wave 22 Quiet-Host Head-to-Head Benchmarks

Measured on Linux 7.3.10 x86_64 (AMD Ryzen 5 7600, 12 logical CPUs) with `--release --opt 3` pure-Blood binary (`quarz 0.1.0 (pure blood v0.0.23)`, `10 MB`, commit `f52d0ad18d`) vs `rustc 1.95.0` and `cargo 1.95.0`. See [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md), [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md), [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md), and [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md) for full tables.

| Workload | `quarz` (Wave 22) | Rust Toolchain (`1.95.0`) | Delta |
|---|---|---|---|
| **`mini_wc`** (10,000-line file, `args`+`fs`+`HashSet`) | **`9.31 ms` compile**, **`7.98 MB` RSS**, **`6,016 B`** bin, `6.87 ms` run | `cargo -r`: **`340.46 ms` cold** / **`22.39 ms` warm** (`181.9 MB`, `562.3 KB`); `rustc -O`: `247.04 ms` | **36.6× cold `cargo`**, **2.41× warm `cargo`**, **93.5× smaller bin** |
| **`mini_grep`** (10,000-line file, `args`+`fs`+`BTreeMap`+`exit`) | **`8.88 ms` compile**, **`8.16 MB` RSS**, **`5,936 B`** bin, `3.30 ms` run | `cargo -r`: **`369.72 ms` cold** / **`23.12 ms` warm** (`181.1 MB`, `564.0 KB`); `rustc -O`: `264.79 ms` | **41.6× cold `cargo`**, **2.60× warm `cargo`**, **95.0× smaller bin** |
| `deadcode --json` (`Alagaësia` / `ripgrep` / `serde`) | **`14.97` / `10.71` / `10.47 ms`** (`4.96–5.20 MB` RSS) | — | Whole-workspace unused symbol scan |
| `sbom` CycloneDX 1.5 / SPDX 2.3 (`Alagaësia` 576 pkgs / `ripgrep`) | **`6.10 / 6.98 ms`** · **`3.73 / 3.93 ms`** | — | Full SBOM generation in `<7 ms` |
| `ws` (`list --json` / `graph --mermaid`) & `db grep` | `ws`: **`6.86–10.92 ms`**; `db grep` `Alagaësia`: **`21.28 ms`** (`4.90 MB`, 331 hits) | — | Monorepo orchestration + snapshot grep |
| `lint` (**280 Clippy rules**) & `fmt` (`reorder_imports`, 0/488 RO diffs) | `lint bench 500`: **`121.6 MB/s`** (`96 ms`); `fmt bench 1024`: **`319.49 MB/s`** (**0/488 RO diffs**) | — | +40 Clippy rules (`240 -> 280`), faster than W21 |
| `build --target aarch64-unknown-linux-gnu` (`EM_AARCH64`) | **`8.53 ms` compile**, **`4,324 B`** valid ARM64 ELF64 | — | 4 native targets (`x86-64`, `AArch64`, `PE64`, `WASM`) |
| `lsp bench` (**58 methods**, 12T) | `ripgrep` cold **`12.5 ms`**, `comp` **`21.39 µs`**, `didChange` **`110.70 µs`**, **`9.91 MB` RSS**; `Alagaësia` cold **`19.0 ms`**, `comp` **`23.86 µs`**, `def` **`500 ns`** | — | **Sub-10 MB RSS** on `ripgrep`, `comp <25 µs` |
| `daemon bench-pipe 2000 16` (`--persist-dir` LZ4+BLAKE3) | **pipe p50 `1.6 µs`**, **p99 `1.9 µs`**, `cold 1.279 ms` | — | Persistent warm workspace cache |
| `e2e-test run` (`quarz_e2e_suite`) | **`501/501 passed`** (expanding to **570+** in W23) | — | Zero wall-clock assertions |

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
| Analysis & meta | `asm`, `fix`, `semver`, `profile`, `msrv`, `license`, `release`, `task` (`xtask`/`just`), `package`, `publish`, `deadcode`, `sbom`, `ws`, `fuzz`, `bench-toolchain`, `bench-cmp`, `bench`, `find`, `diff`, `version`, `help` |
| Wave 23 additions (in progress) | `complexity`, `hack`, `info`, coverage-guided `fuzz`, streaming `db log` (`<4.0 MB` RSS), `quarz_e2e_suite` expansion (`501` -> **`570+`**) |

Full flags and examples are documented in [`/docs/CLI.md`](/docs/CLI.md).

## LSP Editor Setup

Run the server over stdio:

```sh
quarz-blood lsp serve
```

Copy-paste configurations for Neovim/LazyVim, VS Code, Helix, and Zed live in [`/docs/LSP.md`](/docs/LSP.md).

## Documentation

- [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) — Rust ecosystem tool replacement matrix (**37+** tools, **4** native targets) with Wave 22 H2H benchmarks
- [`/docs/ARCHITECTURE.md`](/docs/ARCHITECTURE.md) — System architecture, compiler dataflow, daemon, CAS, CodeDB, and package graph
- [`/docs/CLI.md`](/docs/CLI.md) — Complete `quarz-blood` CLI reference verified against `blood/quarz_blood_driver/`
- [`/docs/LSP.md`](/docs/LSP.md) — LSP 3.17 methods (**58** routed), indexing architecture, and editor setups
- [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md) — Benchmark methodology, Wave 22 `mini_wc`/`mini_grep` results, and wave-by-wave deltas
- [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md) — Binary bloat breakdown and per-command `VmHWM` budget audit
- [`/docs/BLOOD_GUIDE.md`](/docs/BLOOD_GUIDE.md) — Contributing to Quarz in Pure Blood `v0.0.23`

Subsystem READMEs:

- [`/blood/README.md`](/blood/README.md) — Workspace overview and quickstart
- [`/blood/compiler/README.md`](/blood/compiler/README.md) — Compiler packages (**21**)
- [`/blood/libs/README.md`](/blood/libs/README.md) — Companion libraries (**31**, including `quarz_codedb`)
- [`/blood/tools/README.md`](/blood/tools/README.md) — Core developer & server tools (**46**, including 10 W19 + 7 W20 + 2 W21 + 3 W22 submodules)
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
