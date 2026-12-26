# Getting Started

Build Quarz from source, run your first project, configure the LSP server, and verify crates.io parity.

## Prerequisites

- **Blood `v0.0.23`** (to compile Quarz from source), or **Nix** with flakes enabled.
- **`git`** (for `quarz rules` and workspace/repository commands).
- On Linux with Nix, **`nix-ld`** providing `/lib64/ld-linux-x86-64.so.2` (or `/lib/ld-linux-aarch64.so.1`). Blood `v0.0.23` verifies its `std-store` K2 sysroot manifest against `/proc/self/exe`, so run the official binary through the host loader.
- On Debian 12 (`bookworm`), the default `clang` (14) is too old because Blood requires Clang 16+. Install a newer LLVM toolchain from `apt.llvm.org` (for example, `clang-19` and `lld-19`) and set `BLOOD_CC=/usr/bin/clang-19`.

Quarz ships as a single self-contained native binary (~13 MB in Wave 28).

## Build & Install

### Option A: Nix Flake (Recommended)

[`/flake.nix`](/flake.nix) and [`/nix/blood.nix`](/nix/blood.nix) pin Blood `v0.0.23` by SHA-256 for `x86_64-linux`, `aarch64-linux`, and `aarch64-darwin`.

```sh
git clone <repo-url> quarz
cd quarz
nix develop -c build-quarz-blood "$HOME/.local/bin/quarz" ./blood
```

`build-quarz-blood` builds `quarz_blood_driver.main` with `--release --opt 3`, writes the executable to `"$HOME/.local/bin/quarz"`, and cleans up its temporary build database.

### Option B: Existing Blood `v0.0.23` Install

```sh
cd blood
blood --db /tmp/quarz-blood-db build quarz_blood_driver.main --release --opt 3 -o "$HOME/.local/bin/quarz"
rm -rf /tmp/quarz-blood-db
```

Add `$HOME/.local/bin` to your `PATH`, then verify the install:

```sh
quarz --version
quarz doctor
```

Expected version output:

```text
quarz 0.1.0 (pure blood v0.0.23)
```

## First Project Workflow

Create a new Edition 2024 project and run the core commands:

```sh
quarz new hello
cd hello

quarz check                 # frontend, borrow check, and lint
quarz build                 # debug native ELF64 binary (-O0)
quarz build --release       # optimizing native ELF64 binary (-O3)
quarz run                   # compile to temp path and execute
quarz test                  # run #[test] functions with BLAKE3 skip cache
```

Format and lint your code:

```sh
quarz fmt --check           # check formatting against rustfmt rules
quarz fmt                   # format files in place
quarz lint                  # run all 300 built-in Clippy-class rules
quarz lint --deny-warnings  # fail CI on warnings as well as deny/forbid
```

Inspect diagnostics, documentation, and workspace health:

```sh
quarz doc . --out target/doc
quarz deadcode --json
quarz sbom --out sbom.json
```

### Cross-Target Builds

Quarz includes four native emitters that link standalone programs internally:

```sh
quarz build src/main.rs --emit elf64   -o hello           # x86-64 Linux ELF64 (default)
quarz build src/main.rs --target aarch64-unknown-linux-gnu -o hello-arm64
quarz build src/main.rs --emit wasm    -o hello.wasm      # WebAssembly 1.0
quarz build src/main.rs --target x86_64-pc-windows-msvc -o hello.exe
```

Use `--link-mode multi-obj` to emit separate ELF64 object files and link them with the built-in `quarz_elf_link` linker (virtual Cargo workspaces auto-select multi-object linking for `--emit elf64`).

### Crates.io Scoreboard

Run the built-in timed scoreboard against unmodified crates.io crates:

```sh
quarz scoreboard \
  --check-rustfmt --verify-rustc \
  --quarz "$HOME/.local/bin/quarz" \
  --cache-dir /tmp/quarz-scoreboard

rm -rf /tmp/quarz-scoreboard
```

Pass `--extended` to include the 6 Tier-4 preview crates (18 crates total). See [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) for current Wave 28 results.

## Editor LSP Setup

`quarz lsp serve` speaks LSP 3.17 over stdio with `Content-Length` JSON-RPC 2.0 framing (62 routed methods). Run `quarz lsp self-test` to verify it before wiring your editor.

### Neovim (`vim.lsp.config`, Neovim 0.11+)

```lua
vim.lsp.config("quarz", {
  cmd = { "quarz", "lsp", "serve" },
  filetypes = { "rust" },
  root_markers = { "Cargo.toml", ".git" },
})
vim.lsp.enable("quarz")
```

### Helix (`~/.config/helix/languages.toml`)

```toml
[language-server.quarz]
command = "quarz"
args = ["lsp", "serve"]

[[language]]
name = "rust"
language-servers = ["quarz"]
```

### VS Code

Configure a generic stdio LSP client extension to launch `quarz` with args `["lsp", "serve"]` for the `rust` language ID and workspace root containing `Cargo.toml`. To run Quarz alongside `rust-analyzer` during evaluation, restrict formatting or diagnostics to one server at a time.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `BLOOD_STD_STORE not set` when running `build-quarz-blood` | Invoked outside the Nix devShell | Run `nix develop -c build-quarz-blood "$HOME/.local/bin/quarz" ./blood` |
| K2 sysroot verification failure on Linux Nix | `blood` launched via `ld-linux-*.so.*` without `nix-ld`, changing `/proc/self/exe` | Enable `programs.nix-ld.enable = true` (or use a host with `/lib64/ld-linux-x86-64.so.2`) |
| `quarz check` ignores or fails to reach daemon | No `QRZD` daemon listening on the socket | Pass `--no-daemon` to check in-process, or start one with `quarz daemon start` |
| `quarz build --link-mode multi-obj` rejects target | Multi-object linking supports ELF64 only | Pass `--emit elf64` (the default) or omit `--link-mode multi-obj` |

## Next Steps

- [`/docs/CLI_REFERENCE.md`](/docs/CLI_REFERENCE.md) - categorized reference of all commands and flags
- [`/docs/ARCHITECTURE.md`](/docs/ARCHITECTURE.md) - workspace layout, compiler pipeline, and native backends
- [`/docs/LSP.md`](/docs/LSP.md) - LSP methods, capabilities, and latency benchmarks
- [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) - head-to-head results vs `rustc 1.95.0`
- [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md) - binary size and peak RSS profile
- [`/skills/quarz/SKILL.md`](/skills/quarz/SKILL.md) - AI coding agent skill for Quarz
