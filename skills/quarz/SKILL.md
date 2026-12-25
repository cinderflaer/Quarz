---
name: quarz
description: Use the pure-Blood `quarz` CLI (`quarz-blood`) to check, build, run, test, format, lint, serve LSP, manage the QRZD daemon, inspect crates.io compatibility via `scoreboard`, and run Cargo dependency operations (`add`, `fetch`, `vendor`).
---

# Quarz Skill

`quarz` (built as `quarz-blood`, reporting `quarz 0.1.0 (pure blood v0.0.23)`) is a single ~13 MB native binary written in Pure Blood `v0.0.23` with zero `rustc`, `gcc`, `ld`, or LLVM runtime dependencies. Use this skill when working in Rust repositories where `quarz` is installed on `$PATH` (for example `$HOME/.local/bin/quarz`).

For full flags and subcommands, read [references/commands.md](references/commands.md). For the compiler pipeline, targets, daemon protocol, and workspace layout, read [references/architecture.md](references/architecture.md).

## Core Commands

```sh
# Fast verification and formatting
quarz check <path> [--no-daemon]
quarz fmt [--check|--diff|--json] <path>
quarz lint [--list|--fix|--dry-run|--deny-warnings|--json] <path>

# Compile, run, and test
quarz build <file.rs|dir|Cargo.toml> [-o <out>] [--release|-O0..-O3] [--emit elf64|wasm|aarch64|pe64|mir|ssa|ast] [--target TRIPLE]
quarz run [--release|-O0..-O3] <file.rs|dir|Cargo.toml>
quarz test [--doc|--no-skip|--all] <file.rs|dir|Cargo.toml>

# LSP server and persistent daemon
quarz lsp serve
quarz daemon start [--socket PATH] [--persist-dir DIR] [--idle-secs N]
quarz daemon status [--json]
quarz daemon stats [--json]
quarz daemon stop

# Crates.io scoreboard and registry operations
quarz scoreboard [--extended] [--check-rustfmt] [--verify-rustc] [--cache-dir DIR] [--markdown|--json]
quarz add <crate>
quarz fetch [--manifest-path Cargo.toml]
quarz vendor [DIR]
```

## When to Use `quarz` vs `cargo` / `rustc`

Use `quarz` directly for its **daily-ready** workflows (verified on real corpora including `ripgrep`, `serde`, and the canonical crates.io scoreboard):

- **Formatting (`quarz fmt`)**: 353–379 MB/s, 0/488 mismatches against `rustfmt` on tested read-only corpora, and 0 canonical mismatches on the 12-crate scoreboard.
- **Linting (`quarz lint` / `quarz clippy`)**: 300 built-in rules (`125–128 MB/s`), `clippy.toml` support, JSON output for agents.
- **Static checking & LSP (`quarz check`, `quarz lsp serve`)**: `12/12` canonical crates.io `CHECK`, 62 routed LSP 3.17 methods in ~10–13 MB RSS, plus `quarz daemon` (`QRZD` v1 Unix socket).
- **Standalone & Tier-1/2 native builds**: `x86-64` ELF64 (static and dynamic `libc`/`libm`), `AArch64` ELF64, `WASM`, and `Win64` PE32+. On Wave 28 (`794ebe3399`), 4/12 unmodified canonical crates (`cfg-if`, `fnv`, `adler2`, `unicode-ident`) build natively and pass bit-exact `RUN_PARITY` at 6–20 ms (`17.62×` mean speedup, `76.38×` mean smaller binaries vs `rustc 1.95.0`).
- **Registry & repo utilities**: `add`, `fetch`, `update`, `vendor`, `remove`, `tree`, `search`, `loc`, `doc`, `audit`, `deny`, `license`, `sbom`, `udeps`, `deadcode`, `ws`, `complexity`, `hack`, `info`, `db`, and `scoreboard`.

Fall back to `cargo` / `rustc` when the project requires features that are **still in progress** in `quarz`:

- Compiling arbitrary multi-crate external `[dependencies]` graphs end-to-end (including full Bevy 0.19 workspaces or `ripgrep` native builds).
- The remaining 8/12 canonical crates.io `NATIVE_BUILD` gaps (const-array/table initializers, complex `macro_rules!`, trait/lifetime/HRTB solver edge cases).
- Full procedural-macro host execution for arbitrary external derive crates.
- Semantic, type-directed Clippy lints or cross-crate trait-based IDE type inference beyond what AST/token-level analysis covers.
- Live `cargo publish` authentication or full Stacked-Borrows UB checking (`quarz miri` is a subset).

Always report truthfully which tool ran (`quarz` vs `cargo`/`rustc`) and surface the exact `first_error` diagnostic if a `quarz build` falls back.

## Agent Operating Guidelines

1. **Prefer machine-readable output**: Pass `--json` to `lint`, `fmt`, `daemon status`/`stats`, `scoreboard`, `udeps`, `deadcode`, `sbom`, `loc`, and `ws list` when parsing results programmatically.
2. **Use `daemon` for repeated checks**: `quarz check` auto-connects to the running `QRZD` daemon unless `--no-daemon` is passed. Start it once with `--persist-dir <dir>` for warm BLAKE3+LZ4 workspace reloads.
3. **Run `scoreboard` in an isolated cache**: Always pass `--cache-dir <tmp-dir>` (outside the repo working tree) and remove it afterward. Use `--only <crate>` or `--tier <1|2|3|4>` (with `--extended` for Tier 4) for fast targeted checks.
4. **Never commit secrets or machine-specific paths**: Set `QUARZ_BIN` or `QUARZ_STORE_DIR` via environment variables instead of hardcoding paths into project configs.

## Further Reading

- [references/commands.md](references/commands.md) — Portable CLI command and flag reference
- [references/architecture.md](references/architecture.md) — Compiler pipeline, backends, daemon, and workspace map
- [/docs/CRATES_IO_SCOREBOARD.md](/docs/CRATES_IO_SCOREBOARD.md) — Live unmodified crates.io scoreboard results
- [/docs/TOOL_REPLACEMENT_MATRIX.md](/docs/TOOL_REPLACEMENT_MATRIX.md) — Ecosystem tool replacement status
- [/docs/ROADMAP_TO_100_PERCENT.md](/docs/ROADMAP_TO_100_PERCENT.md) — Active milestones toward full `rustc`/`cargo` parity
