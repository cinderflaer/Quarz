<p align="center"><img src="docs/assets/quarz-header.png" alt="Quarz: a stupidly fast Rust toolchain written in Blood" width="100%"></p>

# Quarz

[![Pure Blood v0.0.23](https://img.shields.io/badge/Pure%20Blood-v0.0.23-b85c38)](/nix/blood.nix)
[![License: MIT](https://img.shields.io/badge/License-MIT-3a7ca5)](/LICENSE)
[![Targets: x86-64 | ARM64 | WASM | Win64](https://img.shields.io/badge/Targets-x86--64%20%7C%20ARM64%20%7C%20WASM%20%7C%20Win64-4a5568)](/docs/ARCHITECTURE.md)
[![0 External Linker](https://img.shields.io/badge/External%20Linker-0%20deps-2f855a)](#architecture)

Quarz is an experimental, ultra-fast Rust compiler, formatter, linter, LSP server, and unified toolchain written **100% in Pure Blood (`v0.0.23`)**. It ships as a single ~13 MB native binary with zero `rustc`, `gcc`, `clang`, `ld`, or LLVM runtime dependencies. The repository contains zero `.zig`, `.py`, `.js`, `.c`, `.rs`, or `.sh` source files.

> **Status note:** Quarz is an active engineering project, not yet a drop-in replacement for `rustc`/`cargo` on arbitrary Rust workspaces. Standalone tooling (`fmt`, `lint`, `check`, `lsp`, `loc`, `doc`, `audit`, `sbom`, `daemon`) works on real corpora today, while full multi-crate dependency graphs, proc-macros, and complex generics remain in progress.

## Verified Numbers (Wave 29)

Measured on Linux 7.3.10 x86-64 (AMD Ryzen 5 7600, 12 logical CPUs) with the `--release --opt 3` Pure Blood binary (`quarz 0.1.0 (pure blood v0.0.23)`, `13 MB`, **2,252/2,252** native tests, **918/918** live E2E, **0** lint findings) against `rustc 1.95.0`. Full raw tables live in [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) and [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md).

| Benchmark | Quarz (Wave 29) | Reference (`rustc 1.95.0` / corpus) | Result |
| :--- | :--- | :--- | :--- |
| **Unmodified crates.io (canonical 12)** | `5/12` `NATIVE_BUILD`, `4/12` `RUN_PARITY` (`6-22 ms` build, `55 ms` total, `4.6-27.0 KB` ELF64) | `rustc 1.95.0`: `136-214 ms` (`854 ms` total), `545-559 KB` bins | **`18.09x` mean speedup** (`22.7x` peak), **`82.95x` smaller** |
| **Extended 18-crate scoreboard** (`--extended --check-rustfmt --verify-rustc`) | `FETCH 18/18`, **`CHECK 18/18`**, **`LINT 18/18`**, **`FMT 16/18` (`0 FMT_MISMATCH`)**, `NATIVE_BUILD 6/18`, `RUN_PARITY 4/18` | `RUSTC_ORACLE 18/18` | **`100%` CHECK/LINT/ORACLE + `0` `FMT_MISMATCH` across all 18 crates** |
| **`quarz fmt`** (`bench 1024`, 488 RO files) | `356.60 MB/s` (W29) / `369.16 MB/s` (W27 peak) | `rustfmt` across `ripgrep`, `serde`, `Alagaësia: World` | **`0/488` false diffs** |
| **`quarz lint`** (300 Clippy rules, `bench 500`) | `117.5 MB/s` (W29) / `128.4 MB/s` (W27 peak) | `18/18` extended crates.io `PASS` | `0` workspace findings |
| **`quarz lsp`** (62 LSP 3.17 methods + SSR, 12T) | `10.09 MB` RSS (`ripgrep`), `10.80 MB` RSS (`Alagaësia: World`) | Cold scan `13.6 ms` / `22.4 ms` | `comp` `21.18 µs`, `def` `820 ns` |
| **Dynamic ELF64 `libm.so.6`** (zero `gcc`/`ld`, W24) | `14.86 ms` compile, `19.9 MB` RSS, `8,464 B` bin, `0.836 ms` run | `rustc -O`: `131.86 ms`, `145.4 MB`, `571.9 KB`, `0.936 ms` | **`8.9x` faster compile**, **`1.12x` faster run**, **`67.6x` smaller** |
| **Resident daemon** (`QRZD` v1, `daemon bench-pipe`) | `1.6 µs` p50 / `1.9 µs` p99 pipelined RPC | Unix socket + LZ4/BLAKE3 persistent cache | Sub-2 µs warm round-trip |

### Live Crates.io Head-to-Head (`4/12` Full `RUN_PARITY`, `6/18` `NATIVE_BUILD`)

| Crate | Version | Tier | Build (Quarz / `rustc` ms) | Speedup | Binary (Quarz / `rustc` B) | Parity |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `cfg-if` | `1.0.0` | 1 | `6 / 136` | `22.7x` | `4,616 / 545,200` | PASS |
| `fnv` | `1.0.7` | 1 | `7 / 144` | `20.6x` | `5,160 / 545,880` | PASS |
| `adler2` | `2.0.0` | 1 | `10 / 173` | `17.3x` | `9,152 / 557,008` | PASS |
| `unicode-ident` | `1.0.18` | 2 | `22 / 187` | `8.5x` | `26,960 / 559,080` | PASS |
| `once_cell` | `1.21.3` | 2 | `10 / 214` | `21.4x` | `5,056 / 552,336` | BUILD PASS (runtime in progress) |
| `byteorder` | `1.5.0` | 4 | `30 / 213` | `7.1x` | `47,304 / 551,904` | BUILD PASS (runtime in progress) |

## Current Status & What Works Today

### Ready for Daily Use (Real Corpora Verified)

- **Formatting (`quarz fmt`):** `rustfmt.toml` + `reorder_imports`, `0/488` false diffs on `ripgrep`, `serde`, and `Alagaësia: World`.
- **Linting (`quarz lint` / `quarz clippy`):** 300 built-in AST/token rules with `clippy.toml` and autofix (`--fix` / `--dry-run`).
- **Checking & LSP (`quarz check`, `quarz lsp serve`):** `12/12` canonical crates.io `CHECK` (`17/18` extended), 62 routed LSP 3.17 methods plus `rust-analyzer/ssr` in ~10-13 MB RSS.
- **Native builds (supported subset):** 4 native targets (`x86-64` ELF64 static + dynamic `libc`/`libm`, `AArch64` ELF64, `WASM 1.0`, `Win64` PE32+), multi-file module resolution, basic `build.rs` + `$OUT_DIR`, and `4/12` unmodified crates.io crates passing native build and bit-exact runtime parity.
- **Workspace & ecosystem tooling:** `loc`, `doc`, `audit`, `deny`, `license`, `sbom`, `udeps`, `deadcode`, `tree`, `ws`, `task`, `watch`, `daemon`, `db` (BLAKE3+LZ4 CodeDB), `bloat`, `asm`, `profile`, `package`, `fuzz`, `scoreboard`, and sparse crates.io registry ops (`fetch`, `add`, `remove`, `vendor`, `update`).

### Still in Progress (Not Yet Full `rustc`/`cargo` Replacement)

- **Remaining `8/12` canonical crates.io `NATIVE_BUILD` failures:** `itoa`, `hex`, and `ryu` hit non-integer const/static initializer limits; `fastrand`, `once_cell`, and `serde` hit parser gaps; `bitflags` and `memchr` hit missing type/method lowering.
- **Full Cargo workspaces & proc-macros:** Arbitrary multi-crate `[dependencies]` graph compilation, full trait solver with lifetimes/HRTBs, hygienic `macro_rules!`, and proc-macro host execution are active work toward `ripgrep` and `Alagaësia: World` (Bevy 0.19).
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

Everything runs inside one Pure Blood driver chaining the compiler frontend, IR/optimizer, four zero-external-linker emitters, resident daemon, and developer tools:

```mermaid
flowchart LR
  SRC["Rust Source & Cargo.toml"] --> LEX["rust_lex & parser"]
  LEX --> RES["resolve, types, borrow & const"]
  RES --> IR["MIR, SSA & opt"]
  IR --> EMIT["4 Backends: x86-64 ELF64 / AArch64 / WASM / Win64 PE64"]
  EMIT --> BIN["Native Binary (0 external linker)"]
  RES --> TOOLS["fmt / lint (300 rules) / doc / audit / sbom"]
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
