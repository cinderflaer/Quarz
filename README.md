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
| Unified driver | `quarz-blood` (`quarz 0.1.0 (pure blood v0.0.23)`, `9.0 MB`) chaining **58** workspace dependencies via `deps:` across **129** workspace packages (`581` `.blood` files, **1,510/1,510** native tests, **0** lint findings) |
| Rust compiler pipeline | `rust_lex` -> `quarz_rust_parser` -> `quarz_rust_resolve` -> `quarz_rust_types`/`quarz_rust_unify` -> `quarz_rust_borrow` -> `quarz_rust_const` -> `quarz_rust_mir` -> `quarz_rust_ssa` -> `quarz_rust_opt` -> `quarz_x86_64` / `quarz_aarch64` / `quarz_wasm_emit` (with AVX2 `-O3` / TCO-TRE beating `rustc -O` on `fib(35)` & `vec_sum(1M)`, ELF64 == `quarz_wasm_vm` parity checks, and virtual workspace `build`/`run`) |
| Linking & object formats | `quarz_elf64`, `quarz_macho64`, `quarz_pe64` (`--emit pe64` Windows x86-64 PE32+), `quarz_rust_rt`, and pure-Blood `quarz_elf_link` (`--link-mode multi-obj`) |
| LSP 3.17 server | `quarz-blood lsp serve` — **45** routed JSON-RPC methods (+4 in W20: `codeLens/resolve`, `workspace/willRenameFiles`, `rust-analyzer/runnables`, `rust-analyzer/relatedTests`), 12-thread cold workspace scan, incremental UTF-16 sync, **`10.28 MB`** `VmRSS` on `ripgrep` |
| Resident daemon & CAS | `QRZD` v1 Unix-socket daemon (`quarz-blood daemon start`) with **`1.5 µs` p50** pipelined RPC (`daemon bench-pipe`), `daemon stats --json`, transparent auto-connect in `quarz check`, and daemon-connected `inotify` watching (`quarz watch --cmd check\|lint\|fmt\|test`) |
| Quality, E2E & ecosystem tools | **200**-rule Clippy-class linter (`quarz lint` / `quarz clippy`), 0-diff formatter (`quarz fmt`, **`316.85 MB/s`**), multi-file doc generator + doctests (`quarz doc`, `quarz test --doc`), fuzz/bench harness (`quarz fuzz`, `quarz bench-toolchain`, `quarz bench-cmp`), master E2E suite (`quarz e2e-test`, **294/294** in W20, expanding to **355+** in W21), **30+** ecosystem tools (`miri`, `expand`, `udeps`, `nextest`, `cov`, `bench-cmp`, `deny`, `outdated`, `toolchain`, `loc`, plus W20 `asm`, `fix`, `semver`, `profile`, `msrv`, `license`, `release`), registry client (`fetch`, `update --backtrack`, `search`, `vendor`, `add`, `remove`, `tree`, `extern-crates`), and Cargo ops (`audit`, `bloat`, `metadata`, `plan`) |
| Code-in-a-Database | [`/blood/libs/quarz_codedb/`](/blood/libs/quarz_codedb/) — BLAKE3 content-addressed semantic Rust store with LZ4 snapshots, `git-import`/`git-diff`, `db symbols`, `db blame`, and Wave 21 `db stats --json` |
| C-ABI staticlibs | `quarz_ffi` (`libquarz_ffi.a`, 3 symbols) and `quarz_staticlib_bundle` (`libquarz_blood.a`, 15 `@export("quarz_blood_*")` symbols) |

## Verified Wave 20 Quiet-Host Head-to-Head Benchmarks

Measured on Linux 7.3.10 x86_64 (AMD Ryzen 5 7600, 12 logical CPUs) with `--release --opt 3` pure-Blood binary (`quarz 0.1.0 (pure blood v0.0.23)`, `9.0 MB`, commit `e81bf5d24a`) vs `rustc 1.95.0` and `rustfmt 1.9.0`. See [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md), [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md), [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md), and [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md) for full tables.

| Workload | `quarz` (Wave 20) | Rust Toolchain (`1.95.0`) | Delta |
|---|---|---|---|
| `fib(35)` (`-O3` TCO/TRE, med of 5) | **`20.37 ms` run**, **`8.73 ms` compile**, **`1,072 B`** bin | `rustc -O`: `21.30 ms` run, `126.34 ms` compile, `544.7 KB` | **1.05× faster run**, **14.5× faster compile**, **508× smaller bin** |
| `vec_sum(1_000_000)` (`-O3` AVX2 `vpaddq ymm`, med of 5) | **`6.18 ms` run**, **`8.78 ms` compile**, **`1,376 B`** bin | `rustc -O`: `7.19 ms` run, `153.35 ms` compile, `545.0 KB` | **1.16× faster run**, **17.5× faster compile**, **396× smaller bin** |
| `sieve(100_000)` (`-O3`, med of 5) | **`3.31 ms` run**, **`8.90 ms` compile**, **`1,392 B`** bin | `rustc -O`: `3.02 ms` run, `149.84 ms` compile, `545.0 KB` | **16.8× faster compile**, **391× smaller bin**, within 9% of LLVM |
| `fmt --check` 488 RO files (`ripgrep` / `serde` / `Alagaësia`) | **`9.82` / `8.59` / `15.91 ms`** (**0/488 diffs**); `bench 1024`: **`316.85 MB/s`** | `rustfmt --edition 2024 --check`: `469.85` / `452.69` / `1,327.26 ms` | **47.8–83.4× faster**, **12.9–21.0× less RAM** |
| `lint` (**200 Clippy rules**) | `bench 500`: **`126.9 MB/s`**; `ripgrep` **`14.33 ms`**, `serde` **`10.42 ms`**, `Alagaësia` **`22.60 ms`** | — | +45 new rules (`155 -> 200`), 0 lint findings |
| 7 W20 submodules (`asm`, `fix`, `semver`, `profile`, `msrv`, `license`, `release`) | `3.2–87.9 ms` (`4.16–9.22 MB` MaxRSS) | — | Live compiled-binary verified |
| `lsp bench` (**45 methods**, 12T) | `ripgrep` cold **`12.8 ms`**, `didChange` **`129.97 µs`**, **`10.28 MB` RSS**; `Alagaësia` cold **`20.5 ms`**, **`10.84 MB` RSS** (`550 ns` def) | — | 6.8–8.9× faster `didChange` |
| `daemon bench-pipe 2000 16` + `stats --json` | **pipe p50 `1.5 µs`**, **p99 `1.8 µs`**, `cold 0.603 ms` | — | Sub-2 µs pipelined RPC |
| `e2e-test run` (`quarz_e2e_suite`) | **`294/294 passed`** (expanding to **355+** in W21) | — | Zero wall-clock assertions |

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
| Analysis & meta | `asm`, `fix`, `semver`, `profile`, `msrv`, `license`, `release`, `fuzz`, `bench-toolchain`, `bench-cmp`, `bench`, `find`, `diff`, `version`, `help` |
| Wave 21 additions | [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md), `db stats --json`, `quarz_e2e_suite` expansion to **355+** |

Full flags and examples are documented in [`/docs/CLI.md`](/docs/CLI.md).

## LSP Editor Setup

Run the server over stdio:

```sh
quarz-blood lsp serve
```

Copy-paste configurations for Neovim/LazyVim, VS Code, Helix, and Zed live in [`/docs/LSP.md`](/docs/LSP.md).

## Documentation

- [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) — Rust ecosystem tool replacement matrix (**30+** tools) with Wave 20 H2H benchmarks
- [`/docs/ARCHITECTURE.md`](/docs/ARCHITECTURE.md) — System architecture, compiler dataflow, daemon, CAS, CodeDB, and package graph
- [`/docs/CLI.md`](/docs/CLI.md) — Complete `quarz-blood` CLI reference verified against `blood/quarz_blood_driver/`
- [`/docs/LSP.md`](/docs/LSP.md) — LSP 3.17 methods (**45** routed), indexing architecture, and editor setups
- [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md) — Benchmark methodology, Wave 20 AVX2 H2H results, and wave-by-wave deltas
- [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md) — Wave 21 binary bloat breakdown and per-command `VmHWM` budget audit
- [`/docs/BLOOD_GUIDE.md`](/docs/BLOOD_GUIDE.md) — Contributing to Quarz in Pure Blood `v0.0.23`

Subsystem READMEs:

- [`/blood/README.md`](/blood/README.md) — Workspace overview and quickstart
- [`/blood/compiler/README.md`](/blood/compiler/README.md) — Compiler packages (**21**)
- [`/blood/libs/README.md`](/blood/libs/README.md) — Companion libraries (**31**, including `quarz_codedb`)
- [`/blood/tools/README.md`](/blood/tools/README.md) — Core developer & server tools (**41**, including 10 W19 + 7 W20 submodules)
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
