# Quarz

Quarz is a **100% Pure Blood `v0.0.23`** repository. All legacy Zig, Python, JavaScript, C, and Rust source trees (`compiler/`, `packages/`, `vendor/`, `project.bl`, `quarz.lock`) have been removed from `main`.

The final Zig `0.17.1` implementation is permanently preserved at git tag **`archive/zig-v0.17.1-final`**.

## Where Everything Lives

| Area | Path |
|---|---|
| Workspace manifest | [`/blood/workspace.blood`](/blood/workspace.blood) |
| Unified CLI driver | [`/blood/quarz_blood_driver/`](/blood/quarz_blood_driver/) |
| Compiler modules (frontend, IR, opt, codegen) | [`/blood/compiler/`](/blood/compiler/) |
| Core tools & C-ABI staticlib bundle | [`/blood/tools/`](/blood/tools/), [`/blood/tools_extra/`](/blood/tools_extra/) |
| Ecosystem packages | [`/blood/pkg/`](/blood/pkg/) |
| Standalone utilities | [`/blood/utils/`](/blood/utils/) |
| Companion libraries | [`/blood/libs/`](/blood/libs/) |
| Root packages (`quarz_rules`, `quarz_replay`, `quarz_daemon_test`, `quarz_doctor`, `quarz_ffi`) | [`/blood/`](/blood/README.md) |
| Nix Blood `v0.0.23` environment | [`/flake.nix`](/flake.nix), [`/nix/blood.nix`](/nix/blood.nix) |
| CI | [`/.github/workflows/ci.yml`](/.github/workflows/ci.yml) |

## Environment & Build

Use the pinned Blood `v0.0.23` Nix devShell:

```sh
nix develop
```

Build the unified driver binary:

```sh
build-quarz-blood ./quarz-blood ./blood
```

`nix/blood.nix` keeps the official Blood `v0.0.23` binary byte-identical (no `patchelf`/strip), sets `BLOOD_TOOLCHAIN=local`, `BLOOD_CC` (dual-target `blood-cc` wrapper), `BLOOD_WASM_LD`, and unpacks `std-store` into a writable user cache exported as `BLOOD_STD_STORE`.

## Checks

From `blood/` inside `nix develop`:

```sh
blood check
blood lint
blood test --all-reaching
```

Verify repository hygiene:

- Zero `.zig`, `.py`, `.js`, `.c`, or `.rs` source files outside `.git/`.
- `nix-instantiate --parse flake.nix` succeeds.
- Every `.blood` file under `blood/` declares `namespace <pkg_name>` on line 1, and every binary `package.blood` sets `entry: "<pkg_name>.main"`.
- No `..` segments in Markdown links; use repo-root paths (e.g. `/blood/workspace.blood`).

## Unified `quarz` CLI Subcommands

`quarz-blood` implements:

`run | build | test | check | compile [--emit ast|mir|ssa|elf64|wasm|aarch64] | daemon | store | fmt | lint | clippy | new | init | clean | doc | doctor | gc | rules | bench | find | diff | version | help`

## Rules

- **Never reintroduce `.zig`, `.py`, `.js`, `.c`, or `.rs` source files** or script helpers.
- **Never depend on Zig or `compiler/`**; use `git show archive/zig-v0.17.1-final:<path>` only for historical reference.
- **Never edit outside your assigned worktree or file scope.**
- **Never claim a skipped check passed.** Run the exact check and report its exit code.

## Reply

- Answer the question in the first sentence.
- Then failures and unfinished work, then what changed and why.
- Keep it short and in whole sentences. No internal names, hashes, or history unless asked.
