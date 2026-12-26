<p align="center"><img src="docs/assets/quarz-header.svg" alt="Quarz" width="100%"></p>

<p align="center"><strong>Live benchmarks and scoreboard:</strong> <a href="https://quarz.xenoo.dev">https://quarz.xenoo.dev</a></p>

# Quarz

[![Pure Blood v0.0.23](https://img.shields.io/badge/Pure%20Blood-v0.0.23-b85c38)](/nix/blood.nix)
[![License: MIT](https://img.shields.io/badge/License-MIT-3a7ca5)](/LICENSE)
[![Backends: LLVM + lld | Native](https://img.shields.io/badge/Backends-LLVM%20%2B%20lld%20%7C%20Native-2f855a)](#architecture)
[![Rust 1.101.0](https://img.shields.io/badge/Rust-1.101.0-4a5568)](/docs/ARCHITECTURE.md)

Quarz is an experimental Rust 1.101.0 compiler, formatter, linter, LSP server, and unified toolchain written in **100% Pure Blood (`v0.0.23`)**. A Pure Blood frontend pairs with an **LLVM IR + `lld` backend (`--backend llvm`, `-O0`/`-O3`/`-flto=thin`, `-Cembed-metadata`, `--trim-paths`)** for optimization and linking, alongside an optional **native dev backend (`--backend native`)**. The repository holds only `.blood` source files (`155` packages, `883` files).

> **Status:** Quarz runs as an active engineering build. Standalone tools (`fmt`, `lint`, `check`, `lsp`, `loc`, `doc`, `audit`, `sbom`, `daemon`) work on real corpora today, while multi-crate dependency graphs, proc-macros, and complex generics remain in progress.

## Verified Benchmarks (Wave 36)

Interactive charts and scoreboard: **[quarz.xenoo.dev](https://quarz.xenoo.dev)**. Full breakdown: [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md). Raw tables: [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) and [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md).

Host: Linux 7.3.10 x86-64 (AMD Ryzen 5 7600, 12 logical CPUs). Binary: `quarz 0.1.0 (pure blood v0.0.23)` (`16 MB`, `--release --opt 3`, **2,551/2,551** native tests, **918/918** live E2E, **0** lint findings, **155** Pure Blood packages), measured against `rustc 1.95.0` and `rustfmt 1.9.0`.

| Task | Quarz | Upstream Tool | Result |
| :--- | :--- | :--- | :--- |
| **Build unmodified crates.io crate** (`cfg-if 1.0.0`) | **`6 ms`** | `rustc 1.95.0`: `137 ms` | **`22.8x faster`** |
| **Binary size** (`cfg-if 1.0.0` ELF64) | **`4.6 KB`** (`4,616 B`) | `rustc 1.95.0`: `545 KB` (`545,200 B`) | **`118.1x smaller`** |
| **Code formatting** (`ripgrep` / `serde` / `Alagaësia`) | **`5.71-12.19 ms`** (`0/488` diffs) | `rustfmt`: `441.75-1,180.39 ms` | **`67-97x faster`** |
| **Standalone linting** (`301` rules) | **`1.05 ms`** (`129.0 MB/s` peak) | `cargo clippy` cold: `269.86 ms` | **`257x faster`** |
| **LSP server memory** (`ripgrep` / `Alagaësia`, 62 methods) | **`10.09-10.80 MB` RSS** | `rust-analyzer`: `~1,200 MB` | **`~100x less RAM`** |
| **Native execution** (`3D physics 10k ticks`, `-O3`) | **`0.243 ms`** | `rustc -O`: `0.598 ms` | **`2.46x faster`** |

```text
Quarz vs Upstream Baseline  (█ = Quarz, ░ = baseline 100%, min 1 block)

crates.io build (cfg-if)     █░░░░░░░░░░░░░░░░░░░░░░░   22.8x faster   (6 ms vs 137 ms)
ELF64 binary size (cfg-if)   █░░░░░░░░░░░░░░░░░░░░░░░  118.1x smaller  (4.6 KB vs 545 KB)
fmt check (Alagaësia 175f)   █░░░░░░░░░░░░░░░░░░░░░░░   96.8x faster   (12.19 ms vs 1,180 ms)
lint cold (standalone)       █░░░░░░░░░░░░░░░░░░░░░░░  257.0x faster   (1.05 ms vs 269.86 ms)
LSP RAM (ripgrep 105f)       █░░░░░░░░░░░░░░░░░░░░░░░  ~119x less RAM  (10.09 MB vs ~1,200 MB)
runtime -O3 (3D physics)     ██████████░░░░░░░░░░░░░░    2.46x faster  (0.243 ms vs 0.598 ms)
```

Unmodified crates.io scoreboard results:

- **Canonical (12 crates):** `FETCH/CHECK/LINT/ORACLE 12/12`, `FMT 10/12` (`0 FMT_MISMATCH`), **`NATIVE_BUILD 6/12`**, **`RUN_PARITY 6/12`** (**`15.82x`** mean speedup, **`80.00x`** smaller, `81 vs 1,105 ms`).
- **Extended (18 crates):** `CHECK/LINT/ORACLE 18/18`, `FMT 16/18` (`0 FMT_MISMATCH`), **`NATIVE_BUILD 7/18`**, **`RUN_PARITY 7/18`** (**`12.83x`** mean speedup, **`70.22x`** smaller, `151 vs 1,324 ms`).

Wave 36 LLVM + `lld` milestones:

- **`quarz_real_crates_llvm` (`7/7` tests):** measures the live 18-crate unmodified crates.io real-LLVM baseline (`parse 17/18`, `typeck 3/18`, `mir 3/18`, `cfg-if` compiled and executed live via LLVM `-O0` and `-O3` at `98 ms` and `6,968 B`).
- **`quarz_bevy_llvm` (`4/4` tests):** compiles `foldhash`, `fixedbitset`, `glam`, and `bevy_math` into non-stub `-O3` `.rlib` archives linked live via `lld`. On the read-only Wave 0-3 Bevy 0.19 probe (`11/11` crates parsed), it lowered `2` real functions in `glam` (`152 B` `.text`, `3` symbols) and `13` real functions in `bevy_math` (`693 B` `.text`, `14` symbols), and emitted `6 B` anchor objects for the remaining `9` crates.
- **`quarz_qrs_desugar` (`13/13` tests, including `4` live LLVM `-O0`/`-O3` tests):** adds opt-in `.qrs` lowering for `defer`, `f"..."`, default/named arguments, and `#[hot_reload]`. Standard `.rs` files remain unchanged Rust 1.101.0.
- **`quarz_game_rt_llvm` (`4/4` tests):** caches a `21`-symbol LLVM `-O3` runtime by SHA-256 covering a 4-thread async task pool, `<4 x float>` SIMD Vec4/Mat4, `<16 x i8>` `memchr`, and dynamic `dlopen` probes for `libvulkan.so.1` and `libwayland-client.so.0`.
- **Wave 35 foundation retained:** `quarz build --backend llvm` (`-O0`..`-O3`, `-Clto=thin`, `--trim-paths`, `--lib` `mode=llvm-o3`), `12/12` `quarz_llvm_crates` canonical harness parity, two-pass NLL `borrowck.blood`, `129`-symbol `quarz_std_llvm`, cached `.so` proc-macros (`75/75`), and `29/29` Bevy 0.19 + `Alagaësia: World` check and isolated `--lib` `.rlib` pass (`mode=stub-meta`).

### Live Unmodified Crates.io Head-to-Head (`6/12` Canonical / `7/18` Extended Full `RUN_PARITY`)

| Crate | Version | Tier | Build (Quarz / `rustc` ms) | Speedup | Binary (Quarz / `rustc` B) | Parity |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `cfg-if` | `1.0.0` | 1 | `6 / 137` | `22.8x` | `4,616 / 545,200` | PASS |
| `once_cell` | `1.21.3` | 2 | `11 / 207` | `18.8x` | `5,600 / 552,336` | PASS |
| `fnv` | `1.0.7` | 1 | `8 / 146` | `18.2x` | `5,160 / 545,880` | PASS |
| `adler2` | `2.0.0` | 1 | `12 / 173` | `14.4x` | `9,152 / 557,008` | PASS |
| `bitflags` | `2.9.0` | 2 | `20 / 264` | `13.2x` | `7,200 / 546,264` | PASS |
| `unicode-ident` | `1.0.18` | 2 | `24 / 178` | `7.4x` | `26,960 / 559,080` | PASS |
| `byteorder` | `1.5.0` | 4 | `60 / 222` | `3.7x` | `47,688 / 551,904` | PASS |

## Current Status and What Works Today

### Ready for Daily Use (Real Corpora Verified)

- **Formatting (`quarz fmt`):** `rustfmt.toml` + `reorder_imports`, `0/488` false diffs on `ripgrep`, `serde`, and `Alagaësia: World`.
- **Linting (`quarz lint` / `quarz clippy`):** 301 built-in AST/token rules (incl. Rust 1.101.0 `correctness::let_underscore_drop_guard`) with `clippy.toml` and autofix (`--fix` / `--dry-run`).
- **Checking and LSP (`quarz check`, `quarz lsp serve`):** `12/12` canonical crates.io `CHECK` (`18/18` extended), 62 routed LSP 3.17 methods plus `rust-analyzer/ssr` in ~10-13 MB RSS.
- **Native builds (supported subset):** 4 native targets (`x86-64` ELF64 static + dynamic `libc`/`libm`, `AArch64` ELF64, `WASM 1.0`, `Win64` PE32+), multi-file module resolution, basic `build.rs` + `$OUT_DIR`, and `6/12` canonical (`7/18` extended) unmodified crates.io crates passing native build and bit-exact runtime parity.
- **Workspace and ecosystem tooling:** `loc`, `doc`, `audit`, `deny`, `license`, `sbom`, `udeps`, `deadcode`, `tree`, `ws`, `task`, `watch`, `daemon`, `db` (BLAKE3+LZ4 CodeDB), `bloat`, `asm`, `profile`, `package`, `fuzz`, `scoreboard`, and sparse crates.io registry ops (`fetch`, `add`, `remove`, `vendor`, `update`).

### Still in Progress

- **Remaining `6/12` canonical crates.io `NATIVE_BUILD` failures:** `itoa`, `fastrand`, `hex`, `ryu`, `memchr`, and `serde` hit remaining method, trait, receiver lowering, and parser gaps. See [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) for the exact first error per crate.
- **LLVM codegen across full Cargo workspaces:** Expanding `mode=llvm-o0`/`llvm-o3` real LLVM codegen beyond the `12/12` `quarz_llvm_crates` harness suite to full Bevy 0.19 and `Alagaësia: World` crates (currently passing `29/29` check and `29/29` isolated `--lib` `.rlib` under `mode=stub-meta` `.qmeta` + ELF64 `.o` stubs) remains active work.
- **Deep semantic analysis:** Type-directed Clippy rules across external crates, cross-crate trait inference in LSP, and full UB/Stacked-Borrows interpretation in `quarz miri`.

[`/docs/ROADMAP_TO_100_PERCENT.md`](/docs/ROADMAP_TO_100_PERCENT.md) holds the exact gap breakdown and 6-milestone plan.

## Quickstart and Installation

### Build from Source (Nix Flake + Blood `v0.0.23`)

The Nix flake pins Blood `v0.0.23` for `x86_64-linux`, `aarch64-linux`, and `aarch64-darwin`.

```sh
git clone https://github.com/cinderflaer/Quarz.git
cd Quarz
nix develop

# Build the unified Pure Blood driver (--release --opt 3)
build-quarz-blood ./quarz-blood ./blood

# Optional: install onto your PATH
mkdir -p "$HOME/.local/bin"
cp ./quarz-blood "$HOME/.local/bin/quarz"
```

Verify the workspace inside `blood/`:

```sh
cd blood
blood check
blood lint
blood test --all-reaching
```

### Run Common Commands

```sh
quarz run path/to/main.rs
quarz build path/to/main.rs --emit elf64 -o ./app
quarz check path/to/crate
quarz fmt --check path/to/crate
quarz lint --json path/to/crate
quarz lsp serve
quarz scoreboard --check-rustfmt --verify-rustc --cache-dir /tmp/quarz-scoreboard
```

### Install the AI Agent Skill

Quarz ships a portable skill at [`/skills/quarz/`](/skills/quarz/SKILL.md) describing when coding agents should run `quarz` commands and when to fall back to `cargo`/`rustc`:

```sh
# Standard agent skills directory
mkdir -p "$HOME/.agents/skills"
cp -r skills/quarz "$HOME/.agents/skills/quarz"

# Or Gemini CLI / Antigravity skills directory
mkdir -p "$HOME/.gemini/config/skills"
cp -r skills/quarz "$HOME/.gemini/config/skills/quarz"
```

## Architecture

One Pure Blood driver chains the Rust 1.101.0 frontend, HIR/MIR/optimizer, LLVM IR + `lld` backend (`--backend llvm`), native dev backends (`--backend native`), resident daemon, and developer tools:

```mermaid
flowchart LR
  SRC["Rust 1.101.0 Source & Cargo.toml"] --> LEX["rust_lex & parser"]
  LEX --> RES["resolve, typeck (! / traits / mono) & borrow"]
  RES --> IR["HIR -> MIR, SSA & opt"]
  IR --> LLVM["LLVM IR + lld (--backend llvm: -O0/-O3/-flto=thin)"]
  IR --> EMIT["Native Dev Backends (--backend native: x86-64 / AArch64 / WASM / Win64)"]
  LLVM --> BIN["Optimized Native Binary / .rlib / proc-macro .so"]
  EMIT --> BIN
  RES --> TOOLS["fmt / lint (301 rules) / doc / audit / sbom"]
  RES --> LSP["LSP 3.17 (62 methods + SSR)"]
  LSP --> DAEMON["QRZD v1 Daemon + BLAKE3/LZ4 CAS + inotify"]
  RES --> DB["CodeDB & crates.io Scoreboard"]
```

## Documentation Index

- [`/docs/GETTING_STARTED.md`](/docs/GETTING_STARTED.md) - Prerequisites, Blood `v0.0.23` / Nix build, first commands, and editor LSP setup
- [`/docs/CLI_REFERENCE.md`](/docs/CLI_REFERENCE.md) - Categorized CLI reference for compiler, tools, LSP, daemon, registry, and scoreboard flags
- [`/docs/ARCHITECTURE.md`](/docs/ARCHITECTURE.md) - Compiler pipeline, package layout, 4 native backends, CAS, and daemon architecture
- [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) - Live 12-crate canonical and 18-crate extended unmodified crates.io scoreboard
- [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) - Tool-by-tool Rust ecosystem replacement status (38+ tools)
- [`/docs/ROADMAP_TO_100_PERCENT.md`](/docs/ROADMAP_TO_100_PERCENT.md) - Current status and 6 milestones to `12/12` crates.io, `ripgrep`, and Bevy 0.19
- [`/skills/quarz/SKILL.md`](/skills/quarz/SKILL.md) - Portable AI coding agent skill for Quarz
- [`/LICENSE`](/LICENSE) - MIT License

## License

Released under the [MIT License](/LICENSE).
