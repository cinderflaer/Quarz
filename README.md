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
| Unified driver | `quarz-blood` (`quarz 0.1.0 (pure blood v0.0.23)`, `6.7 MB`) chaining **41** workspace dependencies via `deps:` across **112** workspace packages (`486` `.blood` files, **1,219/1,219** native tests, **0** lint findings) |
| Rust compiler pipeline | `rust_lex` -> `quarz_rust_parser` -> `quarz_rust_resolve` -> `quarz_rust_types`/`quarz_rust_unify` -> `quarz_rust_borrow` -> `quarz_rust_const` -> `quarz_rust_mir` -> `quarz_rust_ssa` -> `quarz_rust_opt` -> `quarz_x86_64` / `quarz_aarch64` / `quarz_wasm_emit` (with `-O0..-O3`/`--release` optimizing codegen, ELF64 == `quarz_wasm_vm` parity checks, and virtual workspace `build`/`run`) |
| Linking & object formats | `quarz_elf64`, `quarz_macho64`, `quarz_pe64` (`--emit pe64` Windows x86-64 PE32+), `quarz_rust_rt`, and pure-Blood `quarz_elf_link` (`--link-mode multi-obj`) |
| LSP 3.17 server | `quarz-blood lsp serve` — **37** routed JSON-RPC methods (incl. `typeHierarchy/*`, `linkedEditingRange`), 12-thread cold workspace scan, incremental UTF-16 sync, sub-11 MB `VmRSS` on `ripgrep` |
| Resident daemon & CAS | `QRZD` v1 Unix-socket daemon (`quarz-blood daemon start`) with transparent auto-connect in `quarz check` and daemon-connected `inotify` watching (`quarz watch --cmd check\|lint\|fmt\|test`) |
| Quality, E2E & Cargo tools | **130**-rule Clippy-class linter (`quarz lint` / `quarz clippy`), 0-diff formatter (`quarz fmt`), multi-file doc generator + doctests (`quarz doc`, `quarz test --doc`), fuzz/bench harness (`quarz fuzz`, `quarz bench-toolchain`), master E2E suite (`quarz e2e-test`, **124/124** in W18, expanding to **180+** in W19), registry client (`fetch`, `update --backtrack`, `search`, `vendor`, `add`, `remove`, `tree`, `extern-crates`), and Cargo ops (`expand`, `audit`, `bloat`, `metadata`, `plan`) |
| Code-in-a-Database | [`/blood/libs/quarz_codedb/`](/blood/libs/quarz_codedb/) — BLAKE3 content-addressed semantic Rust store with LZ4 snapshots, `git-import`/`git-diff`, `db symbols`, and `db blame` |
| C-ABI staticlibs | `quarz_ffi` (`libquarz_ffi.a`, 3 symbols) and `quarz_staticlib_bundle` (`libquarz_blood.a`, 15 `@export("quarz_blood_*")` symbols) |

## Verified Wave 18 Quiet-Host Head-to-Head Benchmarks

Measured on Linux 7.3.10 x86_64 (AMD Ryzen 5 7600, 12 logical CPUs, `loadavg 3.50`) with `--release --opt 3` pure-Blood binary (`quarz 0.1.0 (pure blood v0.0.23)`, `6.7 MB`) vs `rustc 1.95.0`, `cargo 1.95.0`, `rustfmt 1.9.0`, and `cargo-clippy 0.1.95`. See [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md), [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md), and [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md) for full tables.

| Workload | `quarz` (Wave 18) | Rust Toolchain (`1.95.0`) | Delta |
|---|---|---|---|
| `fmt --check` `ripgrep` (105f, RO) | **`7.15 ms`** (`278.4 MB/s`, `5.00 MB` MaxRSS, **0 diffs**) | `rustfmt`: `480.09 ms` (`67.4 MB`) | **67.2× faster**, **13.5× less RAM** |
| `fmt --check` `serde` (208f, RO) | **`5.71 ms`** (`217.7 MB/s`, `4.63 MB` MaxRSS, **0 diffs**) | `rustfmt`: `441.75 ms` (`103.2 MB`) | **77.4× faster**, **22.3× less RAM** |
| `fmt --check` `Alagaësia: World` (175f, RO) | **`12.19 ms`** (`181.0 MB/s`, `4.75 MB` MaxRSS, **0 diffs**) | `rustfmt`: `1,180.39 ms` (`80.5 MB`) | **96.8× faster**, **16.9× less RAM** |
| `lint` (130 rules) standalone crate | **`1.05 ms`** (`ripgrep` `10.95 ms`, `serde` `7.65 ms`, `Alagaësia` `6.00 ms`) | `clippy`: `269.86 ms` cold / `53.81 ms` warm | **257× cold / 51× warm** |
| `build --release` `fib(35)` / `sieve(100_000)` / `vec_sum(1_000_000)` | **`5.85`** / **`5.75`** / **`9.81 ms`** (**`1.1–1.3 KB`** bins, `sieve` **`1.48 ms`** run) | `rustc -O`: `120.82` / `142.69` / `143.14 ms` (`532 KB` bins, `sieve` `1.37 ms`) | **14.6–24.8× faster compile**, **409–483× smaller bins** |
| 3-crate virtual workspace `build` (`exit=49`) | **`24.48 ms`** (`6.48 MB` MaxRSS, **`4.4 KB`** bin) | `cargo build`: `256.03 ms` cold / `19.91 ms` warm (`544.3 KB`) | **10.5× cold**, **124× smaller bin** |
| 3-crate virtual workspace `check --no-daemon` | **`1.17 ms`** | `cargo check`: `174.05 ms` cold / `19.70 ms` warm | **149× cold / 16.8× warm** |
| `lsp bench` `ripgrep` / `Alagaësia: World` (12T) | cold **`13`** / **`20 ms`**, `VmRSS` **`10.7`** / **`11.4 MB`**, def **`970`** / **`520 ns`** | — | **-82.8% RAM vs W15** on `Alagaësia` |
| `doc` `ripgrep` / `Alagaësia: World` (RO) | **`21 ms`** (`6.49 MB`) / **`27 ms`** (`5.68 MB`) | — | Streaming HTML + search index |
| `daemon bench 200` (inproc) | cold `0.542 ms`, warm **`1.0 µs`** p50, splice **`33.8 µs`** p50 | — | Sub-2µs warm check |
| `e2e-test run` (`quarz_e2e_suite`) | **`124/124 passed`** (expanding to **180+** in W19) | — | Zero wall-clock assertions |

## Unified CLI Overview

```
quarz-blood <command> [args...]
```

| Group | Subcommands |
|---|---|
| Compile & run | `run`, `build`, `test`, `check`, `compile` |
| Editor & daemon | `lsp`, `daemon`, `watch` |
| Quality & docs | `fmt`, `lint`, `clippy`, `doc`, `rules`, `e2e-test` |
| Registry & Cargo ops | `fetch`, `update`, `vendor`, `search`, `add`, `remove`, `tree`, `extern-crates`, `expand`, `audit`, `bloat`, `metadata`, `plan` |
| CodeDB & store | `db`, `store`, `gc`, `new`, `init`, `clean`, `doctor`, `mem-profile` |
| Analysis & meta | `fuzz`, `bench-toolchain`, `bench`, `find`, `diff`, `version`, `help` |

Full flags and examples are documented in [`/docs/CLI.md`](/docs/CLI.md).

## LSP Editor Setup

Run the server over stdio:

```sh
quarz-blood lsp serve
```

Copy-paste configurations for Neovim/LazyVim, VS Code, Helix, and Zed live in [`/docs/LSP.md`](/docs/LSP.md).

## Documentation

- [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) — Rust ecosystem tool replacement matrix with Wave 18 H2H benchmarks
- [`/docs/ARCHITECTURE.md`](/docs/ARCHITECTURE.md) — System architecture, compiler dataflow, daemon, CAS, CodeDB, and package graph
- [`/docs/CLI.md`](/docs/CLI.md) — Complete `quarz-blood` CLI reference verified against `blood/quarz_blood_driver/`
- [`/docs/LSP.md`](/docs/LSP.md) — LSP 3.17 methods (**37** routed), indexing architecture, and editor setups
- [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md) — Benchmark methodology, Wave 18 H2H results, and wave-by-wave deltas
- [`/docs/BLOOD_GUIDE.md`](/docs/BLOOD_GUIDE.md) — Contributing to Quarz in Pure Blood `v0.0.23`

Subsystem READMEs:

- [`/blood/README.md`](/blood/README.md) — Workspace overview and quickstart
- [`/blood/compiler/README.md`](/blood/compiler/README.md) — Compiler packages (**21**)
- [`/blood/libs/README.md`](/blood/libs/README.md) — Companion libraries (**31**, including `quarz_codedb`)
- [`/blood/tools/README.md`](/blood/tools/README.md) — Core developer & server tools (**24**, including `quarz_e2e_suite`, `quarz_proc_macro_host`, `quarz_registry`)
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
