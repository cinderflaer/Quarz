# Quarz

Pure **Blood `v0.0.23`** compiler and unified toolchain driver for Quarz.

```
type Quarz(language, compiler, tests, code)
```

No Zig, no Python, no JavaScript, no C, and no Rust source files remain on `main`.
The final Zig `0.17.1` implementation is permanently preserved at git tag **`archive/zig-v0.17.1-final`**.

## Quick Start

Enter the pinned Blood `v0.0.23` Nix development shell:

```sh
nix develop
```

Build the unified pure-Blood driver (`quarz-blood`):

```sh
build-quarz-blood ./quarz-blood ./blood
```

Or run workspace checks directly inside `blood/`:

```sh
cd blood
blood check
blood lint
blood test --all-reaching
```

## Unified `quarz` CLI Subcommands

`quarz-blood` (`blood/quarz_blood_driver`) exposes the unified toolchain CLI:

```
quarz-blood <command> [args...]
```

| Group | Subcommands |
|---|---|
| Compile & execute | `run`, `build`, `test`, `check`, `compile [--emit ast\|mir\|ssa\|elf64\|wasm\|aarch64] [-o out]` |
| Daemon & store | `daemon <status\|ping>`, `store <status\|gc>`, `gc`, `clean` |
| Code quality & docs | `fmt [--check] [--json] [--jobs N\|-j N]`, `lint`, `clippy`, `doc [--format html\|md]`, `rules` |
| Project & diagnostics | `new`, `init`, `doctor`, `bench <samples_file> [--json]`, `find`, `diff <old> <new>` |
| Meta | `version`, `help` |

## Repository Layout

- [`blood/`](blood/README.md) — Pure Blood `v0.0.23` workspace (`workspace.blood`), including `quarz_blood_driver`, compiler modules (`blood/compiler/`), tools (`blood/tools/`, `blood/tools_extra/`), ecosystem packages (`blood/pkg/`), utilities (`blood/utils/`), companion libraries (`blood/libs/`), and C-ABI staticlib exports (`quarz_ffi`, `quarz_staticlib_bundle`).
- [`nix/blood.nix`](nix/blood.nix) & [`flake.nix`](flake.nix) — Pinned Blood `v0.0.23` Nix packaging (`x86_64-linux`, `aarch64-linux`, `aarch64-darwin`) with `blood-cc` dual-target clang wrapper and `build-quarz-blood`.
- [`.github/workflows/ci.yml`](.github/workflows/ci.yml) — Pure Blood CI (`blood check`, `blood lint`, `blood test --all-reaching`, flake parse, and zero-legacy-extension gate).

## License

[MIT](LICENSE-MIT) | [Apache 2.0](LICENSE-APACHE). Built by [Indexable](https://ix.dev).
