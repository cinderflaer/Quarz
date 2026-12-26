<p align="center"><img src="docs/assets/quarz-header.svg" alt="Quarz" width="100%"></p>

<p align="center"><strong>Live benchmarks and scoreboard:</strong> <a href="https://quarz.xenoo.dev">https://quarz.xenoo.dev</a></p>

# Quarz

[![Pure Blood v0.0.23](https://img.shields.io/badge/Pure%20Blood-v0.0.23-b85c38)](/nix/blood.nix)
[![License: MIT](https://img.shields.io/badge/License-MIT-3a7ca5)](/LICENSE)
[![Backends: LLVM + lld | Native](https://img.shields.io/badge/Backends-LLVM%20%2B%20lld%20%7C%20Native-2f855a)](#architecture)
[![Rust 1.101.0](https://img.shields.io/badge/Rust-1.101.0-4a5568)](/docs/ARCHITECTURE.md)

Quarz is an experimental Rust 1.101.0 compiler, formatter, linter, LSP server, and unified toolchain written in **100% Pure Blood (`v0.0.23`)**. A Pure Blood frontend pairs with an **LLVM IR + `lld` backend (`--backend llvm`, `-O0`/`-O3`/`-flto=thin`, `-Cembed-metadata`, `--trim-paths`)** for optimization and linking, alongside an optional **native dev backend (`--backend native`)**. The repository holds only `.blood` source files (`155` packages, `897` files).

> **Status:** Quarz runs as an active engineering build. Standalone tools (`fmt`, `lint`, `check`, `lsp`, `loc`, `doc`, `audit`, `sbom`, `daemon`) work on real corpora today, while multi-crate dependency graphs, proc-macros, and complex generics remain in progress.

## Verified Benchmarks (Wave 49)

Interactive charts and scoreboard: **[quarz.xenoo.dev](https://quarz.xenoo.dev)**. Full breakdown: [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md). Raw tables: [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) and [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md).

Host: Linux 7.3.10 x86-64 (AMD Ryzen 5 7600, 12 logical CPUs). Binary: `quarz 0.1.0 (pure blood v0.0.23)` (`19 MB`, `--release --opt 3`, **2,801/2,801** native tests, **918/918** live E2E including `rustc`-free `PATH`, **0** lint findings, **155** Pure Blood packages), measured against `rustc 1.95.0` and `rustfmt 1.9.0`.

| Task | Quarz | Upstream Tool | Result |
| :--- | :--- | :--- | :--- |
| **Build unmodified crates.io crate** (`cfg-if 1.0.0`) | **`7 ms`** | `rustc 1.95.0`: `151 ms` | **`21.6x faster`** |
| **Binary size** (`cfg-if 1.0.0` ELF64) | **`4.6 KB`** (`4,616 B`) | `rustc 1.95.0`: `545 KB` (`545,200 B`) | **`118.1x smaller`** |
| **Code formatting** (`ripgrep` / `serde` / `Alagaësia`) | **`5.71-12.19 ms`** (`0/488` diffs) | `rustfmt`: `441.75-1,180.39 ms` | **`67-97x faster`** |
| **Standalone linting** (`301` rules) | **`1.05 ms`** (`129.0 MB/s` peak) | `cargo clippy` cold: `269.86 ms` | **`257x faster`** |
| **LSP server memory** (`ripgrep` / `Alagaësia`, 62 methods) | **`10.09-10.80 MB` RSS** | `rust-analyzer`: `~1,200 MB` | **`~100x less RAM`** |
| **Native execution** (`3D physics 10k ticks`, `-O3`) | **`0.243 ms`** | `rustc -O`: `0.598 ms` | **`2.46x faster`** |

```text
Quarz vs Upstream Baseline  (█ = Quarz, ░ = baseline 100%, min 1 block)

crates.io build (cfg-if)     █░░░░░░░░░░░░░░░░░░░░░░░   21.6x faster   (7 ms vs 151 ms)
ELF64 binary size (cfg-if)   █░░░░░░░░░░░░░░░░░░░░░░░  118.1x smaller  (4.6 KB vs 545 KB)
fmt check (Alagaësia 175f)   █░░░░░░░░░░░░░░░░░░░░░░░   96.8x faster   (12.19 ms vs 1,180 ms)
lint cold (standalone)       █░░░░░░░░░░░░░░░░░░░░░░░  257.0x faster   (1.05 ms vs 269.86 ms)
LSP RAM (ripgrep 105f)       █░░░░░░░░░░░░░░░░░░░░░░░  ~119x less RAM  (10.09 MB vs ~1,200 MB)
runtime -O3 (3D physics)     ██████████░░░░░░░░░░░░░░    2.46x faster  (0.243 ms vs 0.598 ms)
```

Unmodified crates.io scoreboard results:

- **Canonical (12 crates):** `FETCH/CHECK/LINT/ORACLE 12/12`, `FMT 10/12` (`0 FMT_MISMATCH`), **`NATIVE_BUILD 6/12`**, **`RUN_PARITY 6/12`** (**`15.45x`** mean speedup, **`80.00x`** smaller, `106 vs 1,414 ms`).
- **Extended (18 crates):** `CHECK/LINT/ORACLE 18/18`, `FMT 16/18` (`0 FMT_MISMATCH`), **`NATIVE_BUILD 7/18`**, **`RUN_PARITY 7/18`** (**`14.09x`** mean speedup, **`70.22x`** smaller, `126 vs 1,306 ms`).

Wave 49 LLVM + `lld` milestones:

- **`18/18` clean ELF64 link, `15/18` `-O0`/`-O3` & `13/18` (`72.2%`) byte-exact pure-LLVM crates.io `RUN_PARITY` (`quarz_real_crates_llvm` `27/27`):** `ryu 1.0.20` (`105 ms`/`150 ms`/`24,408 B`) passed both `-O0` and `-O3`, all `18/18` crates link cleanly with `lld`, and `13/18` (`72.2%`) hold byte-exact `RUN_PARITY` (`cfg-if`, `fnv`, `adler2`, `bitflags`, `unicode-ident`, `once_cell`, `byteorder`, `subtle`, `fastrand`, `itoa`, `hex`, `log`, `serde`; `parse 18/18`, `typeck 18/18`, `mir 18/18`, `O0 15/18`, `O3 15/18`, `oracle 18/18`, `parity 13/18`).
- **`quarz_bevy_llvm` (`22/22`, `16,010` real-body LLVM `-O3` fns) & `quarz_workspace_builder` (`29/29`, real-body 7-crate `lld-strict` link + 32-wave DAG probe):** `quarz_bevy_llvm` lowers **`16,010`** real-body LLVM `-O3` functions across `29/29` non-zero crates (`464,871 B` `.text`, `16,039` global symbols, **`796`** in `Alagaësia: World`, `+92`). `quarz_workspace_builder`'s 7-crate Wave 29->30->31 probe compiles real-body `quarz_bevy_llvm` `-O3` `.rlib`s (`146` `.rs` files, **`796`** real-body fns, `462,296 B` `.rlib`s, `5,562 B` `.qmeta`) and links them with `libquarz_core_src.a`, `libquarz_std.a`, and `libquarz_game_rt.a` via `lld-strict` into a `164,296 B` ELF64 binary (live exit `0`). Separately, its 32-wave DAG probe (`pm_extract_and_emit_crate_rlib_ir`) builds all **`572/572` (`0` err)** crates (`458,791/552,551` fns, `130.88 MB` `.rlib`s, `5.15 MB` `.qmeta`).
- **818-crate / 20,226-file registry corpus & 52-crate NLL borrowck (`quarz_rust_typeck`):** holds **`1,289/1,289` (`100.00%`, `0` diags)** NLL borrowck clean across `52` crates (`46,164` fns), and scans `818` crates / `20,226` `.rs` files at **`20,220/20,226` (`99.97%`, `6` errs) parse clean**, **`20,178/20,226` (`99.76%`, `59` errs, `-49.6%`, `408,348` fns) typeck clean**, and **`20,218/20,226` (`99.96%`, `16` diags, `-72.4%`, `0` `DanglingRef`, `421,825` fns) borrowck clean**.
- **100% `Alagaësia: World` derive expansion & 100-module `libquarz_core_src.a`:** `quarz_proc_macro_host` (`93/93`) expands **`1,065/1,065` (`100.0%`, `0` unsupported, `0` errs)** derive invocations across `175` `Alagaësia: World` `.rs` files (`312/312` expanded parse OK, `0` parse errors), and `quarz_std_llvm` expands `libquarz_core_src.a` to `100` modules / `665+` `#[no_mangle]` functions.

### Live Unmodified Crates.io Head-to-Head (`6/12` Canonical / `7/18` Extended Full `RUN_PARITY`)

| Crate | Version | Tier | Build (Quarz / `rustc` ms) | Speedup | Binary (Quarz / `rustc` B) | Parity |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `cfg-if` | `1.0.0` | 1 | `7 / 151` | `21.6x` | `4,616 / 545,200` | PASS |
| `fnv` | `1.0.7` | 1 | `9 / 169` | `18.8x` | `5,160 / 545,880` | PASS |
| `bitflags` | `2.9.0` | 2 | `21 / 361` | `17.2x` | `7,200 / 546,264` | PASS |
| `once_cell` | `1.21.3` | 2 | `21 / 348` | `16.6x` | `5,600 / 552,336` | PASS |
| `adler2` | `2.0.0` | 1 | `16 / 210` | `13.1x` | `9,152 / 557,008` | PASS |
| `unicode-ident` | `1.0.18` | 2 | `32 / 175` | `5.5x` | `26,960 / 559,080` | PASS |
| `byteorder` | `1.5.0` | 4 | `48 / 221` | `4.6x` | `47,688 / 551,904` | PASS |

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
