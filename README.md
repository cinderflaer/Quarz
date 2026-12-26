<p align="center"><img src="docs/assets/quarz-header.svg" alt="Quarz" width="100%"></p>

<p align="center"><strong>Live benchmarks &amp; scoreboard:</strong> <a href="https://quarz.xenoo.dev">https://quarz.xenoo.dev</a></p>

# Quarz

[![Pure Blood v0.0.23](https://img.shields.io/badge/Pure%20Blood-v0.0.23-b85c38)](/nix/blood.nix)
[![License: MIT](https://img.shields.io/badge/License-MIT-3a7ca5)](/LICENSE)
[![Backends: LLVM + lld | Native](https://img.shields.io/badge/Backends-LLVM%20%2B%20lld%20%7C%20Native-2f855a)](#architecture)
[![Rust 1.101.0](https://img.shields.io/badge/Rust-1.101.0-4a5568)](/docs/ARCHITECTURE.md)

Quarz is an experimental, ultra-fast Rust 1.101.0 compiler, formatter, linter, LSP server, and unified toolchain written **100% in Pure Blood (`v0.0.23`)**. It uses a hybrid dual-backend architecture: a Pure Blood Rust 1.101.0 frontend paired with an **LLVM IR + `lld` backend (`--backend llvm`, `-O0`/`-O3`/`-flto=thin`, `-Cembed-metadata`, `--trim-paths`)** for full optimization and linking, plus an optional **fast zero-external-linker native dev backend (`--backend native`)**. The repository contains zero `.zig`, `.py`, `.js`, `.c`, `.rs`, or `.sh` source files.

> **Status note:** Quarz is an active engineering project, not yet a drop-in replacement for `rustc`/`cargo` on arbitrary Rust workspaces. Standalone tooling (`fmt`, `lint`, `check`, `lsp`, `loc`, `doc`, `audit`, `sbom`, `daemon`) works on real corpora today, while full multi-crate dependency graphs, proc-macros, and complex generics remain in progress.

## Verified Benchmarks (Wave 35)

Interactive charts and scoreboard: **[quarz.xenoo.dev](https://quarz.xenoo.dev)** · Full breakdown: [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md) · Raw tables: [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) and [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md).

Host: Linux 7.3.10 x86-64 (AMD Ryzen 5 7600, 12 logical CPUs) · `quarz 0.1.0 (pure blood v0.0.23)` (`16 MB`, `--release --opt 3`, **2,523/2,523** native tests, **918/918** live E2E, **0** lint findings, **151** Pure Blood packages) vs `rustc 1.95.0` / `rustfmt 1.9.0`.

| Task | Quarz | Upstream Tool | Result |
| :--- | :--- | :--- | :--- |
| **Build unmodified crates.io crate** (`once_cell 1.21.3`) | **`31 ms`** (quiet: `11 ms`) | `rustc 1.95.0`: `749 ms` (quiet: `204 ms`) | **`24.2x faster`** |
| **Binary size** (`cfg-if 1.0.0` ELF64) | **`4.6 KB`** (`4,616 B`) | `rustc 1.95.0`: `545 KB` (`545,200 B`) | **`118.1x smaller`** |
| **Code formatting** (`ripgrep` / `serde` / `Alagaësia`) | **`5.71-12.19 ms`** (`0/488` diffs) | `rustfmt`: `441.75-1,180.39 ms` | **`67-97x faster`** |
| **Standalone linting** (`301` rules) | **`1.05 ms`** (`129.0 MB/s` peak) | `cargo clippy` cold: `269.86 ms` | **`257x faster`** |
| **LSP server memory** (`ripgrep` / `Alagaësia`, 62 methods) | **`10.09-10.80 MB` RSS** | `rust-analyzer`: `~1,200 MB` | **`~100x less RAM`** |
| **Native execution** (`3D physics 10k ticks`, `-O3`) | **`0.243 ms`** | `rustc -O`: `0.598 ms` | **`2.46x faster`** |

```text
Quarz vs Upstream Baseline  (█ = Quarz, ░ = baseline 100%, min 1 block)

crates.io build (once_cell)  █░░░░░░░░░░░░░░░░░░░░░░░   24.2x faster   (31 ms vs 749 ms)
ELF64 binary size (cfg-if)   █░░░░░░░░░░░░░░░░░░░░░░░  118.1x smaller  (4.6 KB vs 545 KB)
fmt check (Alagaësia 175f)   █░░░░░░░░░░░░░░░░░░░░░░░   96.8x faster   (12.19 ms vs 1,180 ms)
lint cold (standalone)       █░░░░░░░░░░░░░░░░░░░░░░░  257.0x faster   (1.05 ms vs 269.86 ms)
LSP RAM (ripgrep 105f)       █░░░░░░░░░░░░░░░░░░░░░░░  ~119x less RAM  (10.09 MB vs ~1,200 MB)
runtime -O3 (3D physics)     ██████████░░░░░░░░░░░░░░    2.46x faster  (0.243 ms vs 0.598 ms)
```

Unmodified crates.io scoreboard: Canonical `FETCH/CHECK/LINT/ORACLE 12/12`, `FMT 10/12` (`0 FMT_MISMATCH`), **`NATIVE_BUILD 6/12`**, **`RUN_PARITY 6/12`** (**`16.15x`** mean speedup, **`80.00x`** smaller); Extended `18/18` `CHECK/LINT/ORACLE`, `FMT 16/18` (`0 FMT_MISMATCH`), **`NATIVE_BUILD 7/18`**, **`RUN_PARITY 7/18`** (**`16.98x`** mean speedup, **`70.22x`** smaller). Wave 35 LLVM + `lld` milestones: **`quarz build --backend llvm`** wired live (`-O0`..`-O3`, `-Clto=thin`, `--trim-paths`, `--lib` `mode=llvm-o3` real `ET_REL` `.o` `.rlib`), **`quarz_llvm_crates` `12/12` (100%) exact byte-for-byte stdout `RUN_PARITY`** (`LLVM 21 -O0` == `LLVM 21 -O3` == `rustc 1.95.0 -O`, ~34x smaller) + `rust-1.101-showcase` on the canonical LLVM harness suite, **`quarz_rust_typeck/borrowck.blood`** (NLL borrow checker, 12 tests), **`quarz_std_llvm`** (**129** cached LLVM `-O3` symbols incl. live 4-pthread `Thread::spawn` + `Mutex` + atomics), **`quarz_workspace_builder`** (real on-disk Cargo workspace + compiled `build.rs` + `quarz_std_llvm` -> LLVM `-O0`/`-O3` + `lld`, `100%` warm cache hit), **`quarz_proc_macro_host`** (cached multi-derive `.so` `dlopen`/`dlsym`, 75/75 tests), and **Bevy 0.19 + `Alagaësia: World` Waves 0-10 `29/29` check PASS AND `29/29` isolated `--lib` `.rlib` PASS** (`mode=stub-meta` `.qmeta` + ELF64 `.o` stubs for full Bevy crates, vs `mode=llvm-o0`/`llvm-o3` real LLVM codegen on supported Rust crates).

### Live Unmodified Crates.io Head-to-Head (`6/12` Canonical / `7/18` Extended Full `RUN_PARITY`)

| Crate | Version | Tier | Build (Quarz / `rustc` ms) | Speedup | Binary (Quarz / `rustc` B) | Parity |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `once_cell` | `1.21.3` | 2 | `31 / 749` | `24.2x` | `5,600 / 552,336` | PASS |
| `adler2` | `2.0.0` | 1 | `33 / 669` | `20.3x` | `9,152 / 557,008` | PASS |
| `fnv` | `1.0.7` | 1 | `8 / 155` | `19.4x` | `5,160 / 545,880` | PASS |
| `bitflags` | `2.9.0` | 2 | `66 / 971` | `14.7x` | `7,200 / 546,264` | PASS |
| `cfg-if` | `1.0.0` | 1 | `20 / 232` | `11.6x` | `4,616 / 545,200` | PASS |
| `unicode-ident` | `1.0.18` | 2 | `79 / 535` | `6.8x` | `26,960 / 559,080` | PASS |
| `byteorder` | `1.5.0` | 4 | `195 / 795` | `4.1x` | `47,688 / 551,904` | PASS |

## Current Status & What Works Today

### Ready for Daily Use (Real Corpora Verified)

- **Formatting (`quarz fmt`):** `rustfmt.toml` + `reorder_imports`, `0/488` false diffs on `ripgrep`, `serde`, and `Alagaësia: World`.
- **Linting (`quarz lint` / `quarz clippy`):** 301 built-in AST/token rules (incl. Rust 1.101.0 `correctness::let_underscore_drop_guard`) with `clippy.toml` and autofix (`--fix` / `--dry-run`).
- **Checking & LSP (`quarz check`, `quarz lsp serve`):** `12/12` canonical crates.io `CHECK` (`18/18` extended), 62 routed LSP 3.17 methods plus `rust-analyzer/ssr` in ~10-13 MB RSS.
- **Native builds (supported subset):** 4 native targets (`x86-64` ELF64 static + dynamic `libc`/`libm`, `AArch64` ELF64, `WASM 1.0`, `Win64` PE32+), multi-file module resolution, basic `build.rs` + `$OUT_DIR`, and `6/12` canonical (`7/18` extended) unmodified crates.io crates passing native build and bit-exact runtime parity.
- **Workspace & ecosystem tooling:** `loc`, `doc`, `audit`, `deny`, `license`, `sbom`, `udeps`, `deadcode`, `tree`, `ws`, `task`, `watch`, `daemon`, `db` (BLAKE3+LZ4 CodeDB), `bloat`, `asm`, `profile`, `package`, `fuzz`, `scoreboard`, and sparse crates.io registry ops (`fetch`, `add`, `remove`, `vendor`, `update`).

### Still in Progress (Not Yet Full `rustc`/`cargo` Replacement)

- **Remaining `6/12` canonical crates.io `NATIVE_BUILD` failures:** `itoa`, `fastrand`, `hex`, `ryu`, `memchr`, and `serde` hit remaining method/trait/receiver lowering and parser gaps (tracked in [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md)).
- **Full Cargo workspaces & proc-macros:** Wave 35 wires `quarz build --backend llvm` live (`-O0`..`-O3`, `-Clto=thin`, `--trim-paths`, `--lib` `mode=llvm-o3` real `ET_REL` `.o` `.rlib`), reaches **`12/12` (100%) exact byte-for-byte stdout `RUN_PARITY`** on the canonical `quarz_llvm_crates` LLVM harness suite (`LLVM 21 -O0` == `-O3` == `rustc -O`), adds a real two-pass NLL borrow checker (`quarz_rust_typeck/borrowck.blood`), expands `quarz_std_llvm` to **129** cached `-O3` symbols (incl. live 4-pthread `Thread::spawn` + `Mutex` + atomics), builds a real on-disk multi-crate Cargo workspace + compiled `build.rs` + `quarz_std_llvm` via LLVM + `lld` (`100%` warm cache hit), caches multi-derive `.so` proc-macros (`75/75` tests), and reaches **`29/29` check PASS AND `29/29` isolated `--lib` `.rlib` PASS** on Bevy 0.19 + `Alagaësia: World` Waves 0-10 (`mode=stub-meta` `.qmeta` + ELF64 `.o` stubs for full Bevy crates, vs `mode=llvm-o0`/`llvm-o3` real LLVM codegen on supported Rust crates); expanding `mode=llvm-o3` codegen across all Bevy/workspace crates remains active work.
- **Deep semantic analysis:** Type-directed Clippy rules across external crates, cross-crate trait inference in LSP, and full UB/Stacked-Borrows interpretation in `quarz miri`.

See [`/docs/ROADMAP_TO_100_PERCENT.md`](/docs/ROADMAP_TO_100_PERCENT.md) for the exact gap breakdown and 6-milestone plan.

## Quickstart & Installation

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

Quarz ships a portable skill at [`/skills/quarz/`](/skills/quarz/SKILL.md) describing when and how coding agents should use `quarz` commands and when to fall back to `cargo`/`rustc`:

```sh
# Standard agent skills directory
mkdir -p "$HOME/.agents/skills"
cp -r skills/quarz "$HOME/.agents/skills/quarz"

# Or Gemini CLI / Antigravity skills directory
mkdir -p "$HOME/.gemini/config/skills"
cp -r skills/quarz "$HOME/.gemini/config/skills/quarz"
```

## Architecture

Everything runs inside one Pure Blood driver chaining the Rust 1.101.0 frontend, HIR/MIR/optimizer, hybrid LLVM IR + `lld` backend (`--backend llvm`) and fast native dev backends (`--backend native`), resident daemon, and developer tools:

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
- [`/docs/ROADMAP_TO_100_PERCENT.md`](/docs/ROADMAP_TO_100_PERCENT.md) - Honest status and 6 milestones to `12/12` crates.io, `ripgrep`, and Bevy 0.19
- [`/skills/quarz/SKILL.md`](/skills/quarz/SKILL.md) - Portable AI coding agent skill for Quarz
- [`/LICENSE`](/LICENSE) - MIT License

## License

Released under the [MIT License](/LICENSE).
