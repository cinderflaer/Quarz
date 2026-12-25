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
| Unified driver | `quarz-blood` (`quarz 0.1.0 (pure blood v0.0.23)`, `7.9 MB`) chaining **51** workspace dependencies via `deps:` across **122** workspace packages (`542` `.blood` files, **1,379/1,379** native tests, **0** lint findings) |
| Rust compiler pipeline | `rust_lex` -> `quarz_rust_parser` -> `quarz_rust_resolve` -> `quarz_rust_types`/`quarz_rust_unify` -> `quarz_rust_borrow` -> `quarz_rust_const` -> `quarz_rust_mir` -> `quarz_rust_ssa` -> `quarz_rust_opt` -> `quarz_x86_64` / `quarz_aarch64` / `quarz_wasm_emit` (with `-O0..-O3`/`--release` optimizing codegen, ELF64 == `quarz_wasm_vm` parity checks, and virtual workspace `build`/`run`) |
| Linking & object formats | `quarz_elf64`, `quarz_macho64`, `quarz_pe64` (`--emit pe64` Windows x86-64 PE32+), `quarz_rust_rt`, and pure-Blood `quarz_elf_link` (`--link-mode multi-obj`) |
| LSP 3.17 server | `quarz-blood lsp serve` — **41** routed JSON-RPC methods (35+ incl. `semanticTokens/range`, pull `diagnostic`, `rust-analyzer/expandMacro`, `typeHierarchy/*`, `linkedEditingRange`), 12-thread cold workspace scan, incremental UTF-16 sync, **`9.74 MB`** `VmRSS` on `ripgrep` |
| Resident daemon & CAS | `QRZD` v1 Unix-socket daemon (`quarz-blood daemon start`) with transparent auto-connect in `quarz check` and daemon-connected `inotify` watching (`quarz watch --cmd check\|lint\|fmt\|test`) |
| Quality, E2E & ecosystem tools | **155**-rule Clippy-class linter (`quarz lint` / `quarz clippy`), 0-diff formatter (`quarz fmt`), multi-file doc generator + doctests (`quarz doc`, `quarz test --doc`), fuzz/bench harness (`quarz fuzz`, `quarz bench-toolchain`, `quarz bench-cmp`), master E2E suite (`quarz e2e-test`, **217/217** in W19, expanding to **265+** in W20), 10 W19 submodules (`miri`, `expand`, `udeps`, `nextest`, `cov`, `bench-cmp`, `deny`, `outdated`, `toolchain`, `loc`), registry client (`fetch`, `update --backtrack`, `search`, `vendor`, `add`, `remove`, `tree`, `extern-crates`), and Cargo ops (`audit`, `bloat`, `metadata`, `plan`) |
| Code-in-a-Database | [`/blood/libs/quarz_codedb/`](/blood/libs/quarz_codedb/) — BLAKE3 content-addressed semantic Rust store with LZ4 snapshots, `git-import`/`git-diff`, `db symbols`, and `db blame` |
| C-ABI staticlibs | `quarz_ffi` (`libquarz_ffi.a`, 3 symbols) and `quarz_staticlib_bundle` (`libquarz_blood.a`, 15 `@export("quarz_blood_*")` symbols) |

## Verified Wave 19 Quiet-Host Head-to-Head Benchmarks

Measured on Linux 7.3.10 x86_64 (AMD Ryzen 5 7600, 12 logical CPUs, `loadavg 3.11`) with `--release --opt 3` pure-Blood binary (`quarz 0.1.0 (pure blood v0.0.23)`, `7.9 MB`) vs `rustc 1.95.0` and `cargo 1.95.0`. Formatting/linting rows carry forward verified Wave 18 quiet-host measurements (`loadavg 3.50`). See [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md), [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md), and [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md) for full tables.

| Workload | `quarz` (Wave 19) | Rust Toolchain (`1.95.0`) | Delta |
|---|---|---|---|
| `build --release` `fib(35)` / `sieve(100_000)` | **`6.66`** / **`6.16 ms`** (**`1.0`** / **`1.4 KB`** bins, **`31.19`** / **`1.90 ms`** run) | `rustc -O`: `124.86` / `147.53 ms` (`532 KB`, `19.89` / `1.71 ms` run) | **18.7–23.9× faster compile**, **532× smaller bin** (`fib` 1.59× faster run vs W18) |
| 5 real-world Rust codebases (`itoa`, `fastrand`, `fnv+crc32`, `hex+rle`, `mini_ecs`) | **`6.40–7.49 ms`** (`6.45–6.91 MB` MaxRSS, **`1.1–3.1 KB`** bins, **5/5 bit-exact stdout**) | `cargo --release`: `199.8–236.8 ms` cold / `19.1–20.3 ms` warm (`144–156 MB`, `532 KB`) | **27–33× faster vs cold `cargo`**, **2.6–3.1× faster vs warm `cargo`** |
| `udeps --json` `ripgrep` / `Alagaësia: World` | **`5.75 ms` (`5.02 MB`)** / **`8.19 ms` (`4.81 MB`)** | — | `0` unused across both workspaces |
| `loc --json` `ripgrep` / `Alagaësia: World` | **`8.03 ms` (`4.74 MB`)** / **`13.82 ms` (`4.73 MB`)** | — | Full language/comment/blank breakdown |
| `bloat` / `expand` / `deny check` | **`5.08 ms`** (`7.9 MB` ELF64) / **`2.15 ms`** / **`1.50 ms`** | — | `4.5–11.7 MB` MaxRSS |
| `lsp bench` `ripgrep` / `Alagaësia: World` (12T) | cold **`13`** / **`19 ms`**, `VmRSS` **`9.74`** / **`10.69 MB`**, def **`510 ns`** (`Alagaësia`) | — | Sub-10 MB total RSS on `ripgrep` |
| `fmt --check` `ripgrep` / `serde` / `Alagaësia: World` *(W18)* | **`7.15`** / **`5.71`** / **`12.19 ms`** (**0 diffs**) | `rustfmt`: `480.09` / `441.75` / `1,180.39 ms` | **67.2–96.8× faster**, **13.5–22.3× less RAM** |
| `lint` standalone crate *(W18, 130 rules; W19 has 155)* | **`1.05 ms`** (`ripgrep` `10.95 ms`, `serde` `7.65 ms`, `Alagaësia` `6.00 ms`) | `clippy`: `269.86 ms` cold / `53.81 ms` warm | **257× cold / 51× warm** |
| `e2e-test run` (`quarz_e2e_suite`) | **`217/217 passed`** (expanding to **265+** in W20) | — | Zero wall-clock assertions |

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
| Analysis & meta | `fuzz`, `bench-toolchain`, `bench-cmp`, `bench`, `find`, `diff`, `version`, `help` |
| Wave 20 *(in progress)* | `asm`, `fix`, `semver`, `profile`, `msrv`, `license`, `release`, upgraded `quarz_scaffold` (6 templates) |

Full flags and examples are documented in [`/docs/CLI.md`](/docs/CLI.md).

## LSP Editor Setup

Run the server over stdio:

```sh
quarz-blood lsp serve
```

Copy-paste configurations for Neovim/LazyVim, VS Code, Helix, and Zed live in [`/docs/LSP.md`](/docs/LSP.md).

## Documentation

- [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) — Rust ecosystem tool replacement matrix with Wave 19 H2H benchmarks
- [`/docs/ARCHITECTURE.md`](/docs/ARCHITECTURE.md) — System architecture, compiler dataflow, daemon, CAS, CodeDB, and package graph
- [`/docs/CLI.md`](/docs/CLI.md) — Complete `quarz-blood` CLI reference verified against `blood/quarz_blood_driver/`
- [`/docs/LSP.md`](/docs/LSP.md) — LSP 3.17 methods (**41** routed), indexing architecture, and editor setups
- [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md) — Benchmark methodology, Wave 19 & Wave 18 H2H results, and wave-by-wave deltas
- [`/docs/BLOOD_GUIDE.md`](/docs/BLOOD_GUIDE.md) — Contributing to Quarz in Pure Blood `v0.0.23`

Subsystem READMEs:

- [`/blood/README.md`](/blood/README.md) — Workspace overview and quickstart
- [`/blood/compiler/README.md`](/blood/compiler/README.md) — Compiler packages (**21**)
- [`/blood/libs/README.md`](/blood/libs/README.md) — Companion libraries (**31**, including `quarz_codedb`)
- [`/blood/tools/README.md`](/blood/tools/README.md) — Core developer & server tools (**34**, including the 10 Wave 19 submodules)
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
