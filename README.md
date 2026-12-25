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
| Unified driver | `quarz-blood` (`quarz 0.1.0 (pure blood v0.0.23)`, `5.8 MB`) chaining **41** workspace dependencies via `deps:` across **112** workspace packages (`468` `.blood` files, **1,118/1,118** native tests, **0** lint findings) |
| Rust compiler pipeline | `rust_lex` -> `quarz_rust_parser` -> `quarz_rust_resolve` -> `quarz_rust_types`/`quarz_rust_unify` -> `quarz_rust_borrow` -> `quarz_rust_const` -> `quarz_rust_mir` -> `quarz_rust_ssa` -> `quarz_rust_opt` -> `quarz_x86_64` / `quarz_aarch64` / `quarz_wasm_emit` (**74** live ELF64 == `quarz_wasm_vm` parity checks + virtual workspace `build`/`run`) |
| Linking & object formats | `quarz_elf64`, `quarz_macho64`, `quarz_pe64` (`--emit pe64` Windows x86-64 PE32+), `quarz_rust_rt`, and pure-Blood `quarz_elf_link` (`--link-mode multi-obj`) |
| LSP 3.17 server | `quarz-blood lsp serve` — **33** routed JSON-RPC methods, 12-thread cold workspace scan, incremental UTF-16 sync, hover, definition/declaration/typeDefinition/implementation, references, rename, completion, signature help, inlay hints, semantic tokens, code actions, document highlight, folding/selection ranges, code lens, call hierarchy, formatting |
| Resident daemon & CAS | `QRZD` v1 Unix-socket daemon (`quarz-blood daemon start`) with transparent auto-connect in `quarz check` and `inotify` watching (`quarz watch --cmd check\|lint\|fmt\|test`) |
| Quality, E2E & Cargo tools | **105**-rule Clippy-class linter (`quarz lint` / `quarz clippy`), 0-diff formatter (`quarz fmt`), doc generator (`quarz doc`), fuzz/bench harness (`quarz fuzz`, `quarz bench-toolchain`), master E2E suite (`quarz e2e-test`, **50/50** in W17, expanding to **100+** in W18), registry client (`fetch`, `update`, `search`, `vendor`, `add` auto-version), and Cargo ops (`tree`, `remove`, `expand`, `audit`, `bloat`, `metadata`, `plan`) |
| Code-in-a-Database | [`/blood/libs/quarz_codedb/`](/blood/libs/quarz_codedb/) — BLAKE3 content-addressed semantic Rust store with LZ4 snapshots, `git-import`/`git-diff`, **`7.86 MB`** Peak RSS on `Alagaësia: World` (175f RO), plus Wave 18 `db symbols` and `db blame` |
| C-ABI staticlibs | `quarz_ffi` (`libquarz_ffi.a`, 3 symbols) and `quarz_staticlib_bundle` (`libquarz_blood.a`, 15 `@export("quarz_blood_*")` symbols) |

## Verified Wave 17 Benchmarks

Measured on Linux 7.3.10 x86_64 (AMD Ryzen 5 7600, 12 logical CPUs) with `--release --opt 3` pure-Blood binaries (`quarz 0.1.0 (pure blood v0.0.23)`, `5.8 MB`). See [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md) and [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md) for full tables and reproduction commands.

| Workload | Exact Measured Output |
|---|---|
| `quarz lsp bench` (`Alagaësia: World`, 175f RO, 4,335 sym, 12T) | **VmRSS `12,696 kB` (`9.05 MB` Δ, -34.9% vs W16 / -81.2% vs W15)** · VmHWM `12,700 kB` · cold **`26 ms`** · `docSym` **`1.29 µs`** |
| `quarz fmt --check --json` (`Alagaësia: World`, 175f RO) | **`files_checked: 175, files_changed: 0, files_preserved: 0`** (**0 diffs**) |
| `quarz lint --list` (built-in Clippy rules) | **`105` rules** (**0** lint findings across workspace) |
| `quarz_blood_driver` parity suite (ELF64 == `quarz_wasm_vm`) | **`74` live parity checks** (heap, stdlib, traits, closures, `panic!`, virtual workspaces) |
| `quarz_codedb` (`Alagaësia: World`, 175f RO) | Peak RSS **`8,044 kB` (`7.86 MB`, -47.1% vs W16)** + `git-import`/`git-diff` |
| `quarz e2e-test run` (`quarz_e2e_suite`) | **`50/50 passed`** (`0 failed`, `0 skipped`) in W17 (expanding to **100+** in W18) |
| `quarz fmt --check` (`ripgrep`, 105f, 1.99 MB, W15) | **`4.32 ms` min / `4.70 ms` median** (`423–460 MB/s`) |
| `quarz daemon` (`inproc` / `unix-socket`, W15) | warm **`1.1 µs`** / **`7.6 µs`** p50 · splice **`20.2 µs`** / **`65.1 µs`** p50 |
| `quarz_lz4` decode (1 MiB / 64 KiB, W15) | **`46.8 GB/s`** / **`79.7 GB/s`** |
| `quarz_hash` `xxh64` (256 MiB, W15) | **`18,777.1 MB/s`** |
| `quarz fuzz` (156 corpus cases × 5 tools, W15) | **156/156 passed** |

## Unified CLI Overview

```
quarz-blood <command> [args...]
```

| Group | Subcommands |
|---|---|
| Compile & run | `run`, `build`, `test`, `check`, `compile` |
| Editor & daemon | `lsp`, `daemon`, `watch` |
| Quality & docs | `fmt`, `lint`, `clippy`, `doc`, `rules`, `e2e-test` |
| Registry & Cargo ops | `fetch`, `update`, `vendor`, `search`, `add`, `tree`, `remove`, `expand`, `audit`, `bloat`, `metadata`, `plan` |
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

- [`/docs/ARCHITECTURE.md`](/docs/ARCHITECTURE.md) — System architecture, compiler dataflow, daemon, CAS, CodeDB, and package graph
- [`/docs/CLI.md`](/docs/CLI.md) — Complete `quarz-blood` CLI reference verified against `blood/quarz_blood_driver/`
- [`/docs/LSP.md`](/docs/LSP.md) — LSP 3.17 methods (**33** routed), indexing architecture, and editor setups
- [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md) — Benchmark methodology, Wave 17 shipped results, and wave-by-wave deltas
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
