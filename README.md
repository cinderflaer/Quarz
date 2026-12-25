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
| Unified driver | `quarz-blood` (`quarz 0.1.0 (pure blood v0.0.23)`, `9.8 MB`) chaining **60** workspace dependencies via `deps:` across **131** workspace packages (`615` `.blood` files, **1,642/1,642** native tests, **0** lint findings) |
| Rust compiler pipeline | `rust_lex` -> `quarz_rust_parser` -> `quarz_rust_resolve` -> `quarz_rust_types`/`quarz_rust_unify` -> `quarz_rust_borrow` -> `quarz_rust_const` -> `quarz_rust_mir` -> `quarz_rust_ssa` -> `quarz_rust_opt` -> `quarz_x86_64` / `quarz_aarch64` / `quarz_pe64` / `quarz_wasm_emit` (**4** native targets, native `f64` SSE2/WASM, `#[cfg]`/`--features`/`#[test]`, **4-for-4** clean sweep over `rustc -O`, ELF64 == `quarz_wasm_vm` parity checks, virtual workspace `build`/`run`) |
| Linking & object formats | `quarz_elf64`, `quarz_macho64`, `quarz_pe64` (`--emit pe64` Windows x86-64 PE32+), `quarz_rust_rt`, and pure-Blood `quarz_elf_link` (`--link-mode multi-obj`) |
| LSP 3.17 server | `quarz-blood lsp serve` — **53** routed JSON-RPC methods (+8 in W21: `onTypeFormatting`, `moniker`, `viewSyntaxTree`, `parentModule`, `didChangeWatchedFiles`, `didCreateFiles`, `didDeleteFiles`, `didRenameFiles`), 12-thread cold workspace scan, incremental UTF-16 sync, **`9.73 MB`** sub-10 MB `VmRSS` on `ripgrep` |
| Resident daemon & CAS | `QRZD` v1 Unix-socket daemon (`quarz-blood daemon start`) with **`1.4 µs` p50** pipelined RPC (`daemon bench-pipe`), `daemon stats --json`, transparent auto-connect in `quarz check`, and daemon-connected `inotify` watching (`quarz watch --cmd check\|lint\|fmt\|test`) |
| Quality, E2E & ecosystem tools | **240**-rule Clippy-class linter (`quarz lint` / `quarz clippy` + `clippy.toml`), 0-diff formatter (`quarz fmt` + `rustfmt.toml`, **`312.80 MB/s`**), multi-file doc generator + doctests (`quarz doc`, `quarz test --doc`), fuzz/bench harness (`quarz fuzz`, `quarz bench-toolchain`, `quarz bench-cmp`), master E2E suite (`quarz e2e-test`, **390/390** in W21, expanding to **460+** in W22), **34+** ecosystem tools (`miri`, `expand`, `udeps`, `nextest`, `cov`, `bench-cmp`, `deny`, `outdated`, `toolchain`, `loc`, `asm`, `fix`, `semver`, `profile`, `msrv`, `license`, `release`, plus W21 `task`/`xtask`/`just`, `package`, `publish`, RustSec `audit` **`4.35 ms`**), registry client (`fetch`, `update --backtrack`, `search`, `vendor`, `add`, `remove`, `tree`, `extern-crates`), and Cargo ops (`audit`, `bloat`, `metadata`, `plan`) |
| Code-in-a-Database | [`/blood/libs/quarz_codedb/`](/blood/libs/quarz_codedb/) — BLAKE3 content-addressed semantic Rust store with LZ4 snapshots, `git-import`/`git-diff`, `db symbols`, `db blame`, `db stats --json` (**`4.24 MB`** RSS), and Wave 22 streaming `db grep` (`<4.5 MB` RSS) |
| C-ABI staticlibs | `quarz_ffi` (`libquarz_ffi.a`, 3 symbols) and `quarz_staticlib_bundle` (`libquarz_blood.a`, 15 `@export("quarz_blood_*")` symbols) |

## Verified Wave 21 Quiet-Host Head-to-Head Benchmarks

Measured on Linux 7.3.10 x86_64 (AMD Ryzen 5 7600, 12 logical CPUs) with `--release --opt 3` pure-Blood binary (`quarz 0.1.0 (pure blood v0.0.23)`, `9.8 MB`, commit `f5a4c1d9f1`) vs `rustc 1.95.0`, `cargo 1.95.0`, and `rustfmt 1.9.0`. See [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md), [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md), [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md), and [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md) for full tables.

| Workload | `quarz` (Wave 21) | Rust Toolchain (`1.95.0`) | Delta |
|---|---|---|---|
| `fib(35)` (`-O3` TCO/TRE, `bench-cmp` 5 runs) | **`17.92 ms` run**, **`10.09 ms` compile**, **`7.04 MB` RSS**, **`1,072 B`** bin | `rustc -O`: `18.89 ms` run, `127.16 ms` compile, `144.5 MB`, `544.7 KB` | **1.05× faster run**, **12.6× faster compile**, **508× smaller bin** |
| `sieve(100_000)` (`-O3` broadened, `bench-cmp` 5 runs) | **`0.728 ms` run**, **`11.04 ms` compile**, **`6.89 MB` RSS**, **`1,504 B`** bin | `rustc -O`: `1.192 ms` run, `153.71 ms` compile, `155.8 MB`, `545.0 KB` | **1.64× faster run**, **13.9× faster compile**, **362× smaller bin** |
| `vec_sum(1_000_000)` (`-O3` AVX2 `vpaddq ymm`, 5 runs) | **`4.048 ms` run**, **`15.03 ms` compile**, **`6.96 MB` RSS**, **`1,376 B`** bin | `rustc -O`: `5.059 ms` run, `145.11 ms` compile, `155.1 MB`, `545.0 KB` | **1.25× faster run**, **9.7× faster compile**, **396× smaller bin** |
| **Bevy 3D `f64` Physics** (`Vec3`/`Transform`/`Velocity`, 10k ticks) | **`0.243 ms` run**, **`10.40 ms` compile**, **`8.23 MB` RSS**, **`5,680 B`** bin | `rustc -O`: `0.598 ms` run, `173.69 ms` (`152.3 MB`); `cargo -r`: `247.76 ms` cold / `22.08 ms` warm (`571.9 KB`) | **2.46× faster run**, **23.8× cold `cargo`**, **2.12× warm `cargo`**, **101× smaller bin** |
| `fmt` (`rustfmt.toml`, 0/488 RO diffs) | `ripgrep` **`10.97 ms`**, `serde` **`8.75 ms`**, `Alagaësia` **`15.13 ms`**; `bench 1024`: **`312.80 MB/s`** | — | **0/488 RO diffs** |
| `lint` (**240 Clippy rules** + `clippy.toml`) | `bench 500`: **`114.0 MB/s`**; `ripgrep` **`14.14 ms`**, `serde` **`11.24 ms`**, `Alagaësia` **`21.58 ms`** | — | +40 rules (`200 -> 240`), 0 lint findings |
| `audit` / `task` / `package` / `db stats` | `audit Alagaësia` (576 pkgs) **`4.35 ms`** (`6.47 MB`); `task` **`5.79 ms`**; `package` **`4.37/8.43 ms`**; `db stats` **`16.16 ms`** (**`4.24 MB`** RSS) | — | RustSec audit + `<4.5 MB` RSS `db stats` |
| `lsp bench` (**53 methods**, 12T) | `ripgrep` cold **`13.9 ms`**, `didChange` **`115.23 µs`**, **`9.73 MB` RSS** (`6.05 MB` Δ); `Alagaësia` cold **`21.1 ms`**, `didChange` **`199.56 µs`**, **`10.71 MB` RSS** (`560 ns` def) | — | **Sub-10 MB RSS** on `ripgrep`, +8 LSP methods |
| `daemon bench-pipe 2000 16` | **pipe p50 `1.4 µs`**, **p99 `2.2 µs`**, `warm p50 7.3 µs` | — | Sub-1.5 µs pipelined RPC |
| `e2e-test run` (`quarz_e2e_suite`) | **`390/390 passed`** (expanding to **460+** in W22) | — | Zero wall-clock assertions |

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
| Analysis & meta | `asm`, `fix`, `semver`, `profile`, `msrv`, `license`, `release`, `task` (`xtask`/`just`), `package`, `publish`, `fuzz`, `bench-toolchain`, `bench-cmp`, `bench`, `find`, `diff`, `version`, `help` |
| Wave 22 additions | `aarch64` backend & daemon persistence, `deadcode` / 280 Clippy rules, `sbom` & workspace features (`ws`), streaming `db grep` (`<4.5 MB` RSS), `quarz_e2e_suite` expansion (`390` -> **`460+`**), 58-method LSP with workspace rename |

Full flags and examples are documented in [`/docs/CLI.md`](/docs/CLI.md).

## LSP Editor Setup

Run the server over stdio:

```sh
quarz-blood lsp serve
```

Copy-paste configurations for Neovim/LazyVim, VS Code, Helix, and Zed live in [`/docs/LSP.md`](/docs/LSP.md).

## Documentation

- [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) — Rust ecosystem tool replacement matrix (**34+** tools, **4** native targets) with Wave 21 H2H benchmarks
- [`/docs/ARCHITECTURE.md`](/docs/ARCHITECTURE.md) — System architecture, compiler dataflow, daemon, CAS, CodeDB, and package graph
- [`/docs/CLI.md`](/docs/CLI.md) — Complete `quarz-blood` CLI reference verified against `blood/quarz_blood_driver/`
- [`/docs/LSP.md`](/docs/LSP.md) — LSP 3.17 methods (**53** routed), indexing architecture, and editor setups
- [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md) — Benchmark methodology, Wave 21 4-for-4 sweep results, and wave-by-wave deltas
- [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md) — Binary bloat breakdown and per-command `VmHWM` budget audit
- [`/docs/BLOOD_GUIDE.md`](/docs/BLOOD_GUIDE.md) — Contributing to Quarz in Pure Blood `v0.0.23`

Subsystem READMEs:

- [`/blood/README.md`](/blood/README.md) — Workspace overview and quickstart
- [`/blood/compiler/README.md`](/blood/compiler/README.md) — Compiler packages (**21**)
- [`/blood/libs/README.md`](/blood/libs/README.md) — Companion libraries (**31**, including `quarz_codedb`)
- [`/blood/tools/README.md`](/blood/tools/README.md) — Core developer & server tools (**43**, including 10 W19 + 7 W20 + 2 W21 submodules)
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
