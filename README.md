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
| Unified driver | `quarz-blood` (`quarz 0.1.0 (pure blood v0.0.23)`) chaining 35 workspace dependencies via `deps:` |
| Rust compiler pipeline | `rust_lex` -> `quarz_rust_parser` -> `quarz_rust_resolve` -> `quarz_rust_types`/`quarz_rust_unify` -> `quarz_rust_borrow` -> `quarz_rust_const` -> `quarz_rust_mir` -> `quarz_rust_ssa` -> `quarz_rust_opt` -> `quarz_x86_64` / `quarz_aarch64` / `quarz_wasm_emit` |
| Linking & object formats | `quarz_elf64`, `quarz_macho64`, `quarz_pe64`, plus pure-Blood `quarz_elf_link` (`--link-mode multi-obj`) |
| LSP 3.17 server | `quarz-blood lsp serve` — 12-thread cold workspace scan, incremental UTF-16 sync, diagnostics, hover, goto/type definition, references, rename, completion, signature help, inlay hints, semantic tokens, code actions, formatting |
| Resident daemon & CAS | `QRZD` v1 Unix-socket daemon (`quarz-blood daemon start`) with transparent auto-connect in `quarz check` and `inotify` watching (`quarz watch`) |
| Quality & Cargo tools | 82-rule Clippy-class linter (`quarz lint` / `quarz clippy`), formatter (`quarz fmt`), doc generator (`quarz doc`), fuzz/bench harness (`quarz fuzz`, `quarz bench-toolchain`), and Cargo ops (`tree`, `add`, `remove`, `expand`, `audit`, `bloat`, `metadata`) |
| Code-in-a-Database | [`/blood/libs/quarz_codedb/`](/blood/libs/quarz_codedb/) — Wave 16 BLAKE3 content-addressed semantic Rust store with LZ4 snapshots (brings workspace from 107 to 108 packages) |
| C-ABI staticlibs | `quarz_ffi` (`libquarz_ffi.a`, 3 symbols) and `quarz_staticlib_bundle` (`libquarz_blood.a`, 15 `@export("quarz_blood_*")` symbols) |

## Verified Wave 15 Benchmarks

Measured on Linux 7.3.10 x86_64 (AMD Ryzen 5 7600, 12 logical CPUs) with `--release --opt 3` pure-Blood binaries (`quarz 0.1.0 (pure blood v0.0.23)`, `4.3 MB`). See [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md) and [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md) for full tables and reproduction commands.

| Workload | Exact Measured Output |
|---|---|
| `quarz fmt --check` (`ripgrep`, 105 files, 1.99 MB) | **`4.32 ms` min / `4.70 ms` median** (`423–460 MB/s`) |
| `quarz lint --json` (82 rules, `ripgrep`, 105 files) | **`9.87 ms` min / `10.29 ms` median** (`193–201 MB/s`) |
| `quarz lsp bench` (`ripgrep`, 105f, 5,201 symbols, 12T) | cold **`24 ms`** · hover **`1.62 µs`** p50 · definition **`1.20 µs`** p50 · completion **`10.18 µs`** p50 · inlayHint **`48.57 µs`** p50 |
| `quarz bench-toolchain` (`rust_lex` / `quarz_rust_parser`) | **`827.2 MB/s`** / **`426.2 MB/s`** |
| `quarz daemon bench 200` (inproc) | warm **`1.1 µs`** p50 · splice **`20.2 µs`** p50 |
| `quarz daemon` (`unix-socket`) | warm **`7.6 µs`** p50 · splice **`65.1 µs`** p50 |
| `quarz_lz4` decode (1 MiB / 64 KiB) | **`46.8 GB/s`** / **`79.7 GB/s`** |
| `quarz_hash` `xxh64` (256 MiB) | **`18,777.1 MB/s`** |
| `quarz fuzz` (156 corpus cases × 5 tools) | **156/156 passed** |

## Unified CLI Overview

```
quarz-blood <command> [args...]
```

| Group | Subcommands |
|---|---|
| Compile & run | `run`, `build`, `test`, `check`, `compile` |
| Editor & daemon | `lsp`, `daemon`, `watch` |
| Quality & docs | `fmt`, `lint`, `clippy`, `doc`, `rules` |
| Cargo & host ops | `tree`, `add`, `remove`, `expand`, `audit`, `bloat`, `metadata` |
| Store & project | `store`, `gc`, `new`, `init`, `clean`, `doctor` |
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
- [`/docs/LSP.md`](/docs/LSP.md) — LSP 3.17 methods, indexing architecture, and editor setups
- [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md) — Benchmark methodology, Wave 15 highlights, and wave-by-wave deltas
- [`/docs/BLOOD_GUIDE.md`](/docs/BLOOD_GUIDE.md) — Contributing to Quarz in Pure Blood `v0.0.23`

Subsystem READMEs:

- [`/blood/README.md`](/blood/README.md) — Workspace overview and quickstart
- [`/blood/compiler/README.md`](/blood/compiler/README.md) — Compiler packages (20)
- [`/blood/libs/README.md`](/blood/libs/README.md) — Companion libraries (30 existing + `quarz_codedb` = 31 in Wave 16)
- [`/blood/tools/README.md`](/blood/tools/README.md) — Core developer & server tools (21)
- [`/blood/utils/README.md`](/blood/utils/README.md) — Standalone utilities (11)
- [`/blood/pkg/README.md`](/blood/pkg/README.md) — Ecosystem packages (17)

## Repository Files

- [`/AGENTS.md`](/AGENTS.md) — Repository invariants and contributor rules
- [`/flake.nix`](/flake.nix) & [`/nix/blood.nix`](/nix/blood.nix) — Pinned Blood `v0.0.23` Nix packaging (`x86_64-linux`, `aarch64-linux`, `aarch64-darwin`)
- [`/.github/workflows/ci.yml`](/.github/workflows/ci.yml) — CI pipeline (`blood check`, `blood lint`, `blood test --all-reaching`, flake parse, zero-legacy-extension gate)
- [`/blood/workspace.blood`](/blood/workspace.blood) — Workspace member glob manifest
- [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md) & [`/blood/PERF_LOG.md`](/blood/PERF_LOG.md) — Raw benchmark tables and performance log
- [`/blood/PARITY_VS_ZIG.md`](/blood/PARITY_VS_ZIG.md) — Blood vs. archived Zig `0.17.1` parity report

## License

[MIT](/LICENSE-MIT) | [Apache 2.0](/LICENSE-APACHE). Built by [Indexable](https://ix.dev).
