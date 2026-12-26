# Pure Blood `v0.0.23` Development Guide

Build, test, and add packages inside Quarz's Pure Blood `v0.0.23` workspace.

## 1. Environment Setup (Nix)

Quarz pins Blood `v0.0.23` by SHA-256 in [`/nix/blood.nix`](/nix/blood.nix) for `x86_64-linux`, `aarch64-linux`, and `aarch64-darwin`.

```sh
nix develop
```

The devShell configures:
- `BLOOD_TOOLCHAIN=local`
- `BLOOD_CC` - dual-target `blood-cc` wrapper routing `wasm32*` to `llvmPackages_21.clang-unwrapped` and native targets to `clangUseLLVM` (Linux) or `llvmPackages_21.clang` (Darwin).
- `BLOOD_WASM_LD` - `llvmPackages_21.lld` `wasm-ld`.
- `BLOOD_STD_STORE` - writable cache unpacked into `${XDG_CACHE_HOME:-$HOME/.cache}/blood/std-store-0.0.23` to preserve archive mtimes.

> **Why `nix develop`?** Blood `v0.0.23` verifies its prebuilt `std-store` K2 sysroot manifest against `/proc/self/exe`. Nix keeps the official binary byte-identical (`dontFixup = true`, `dontStrip = true`). Invoke `blood` through `nix develop` or `build-quarz-blood` on hosts with `nix-ld`.

## 2. Workspace Layout & Rules

[`/blood/workspace.blood`](/blood/workspace.blood) defines the member list:

```
Workspace {
    members: [
        "quarz_blood_driver",
        "quarz_rules",
        "quarz_replay",
        "quarz_daemon_test",
        "quarz_doctor",
        "quarz_ffi",
        "pkg/*",
        "utils/*",
        "tools_extra/*",
        "compiler/*",
        "tools/*",
        "libs/*",
    ]
}
```

Mandatory conventions:
1. **Line 1 namespace:** Every `.blood` file must declare `namespace <pkg_name>` on line 1.
2. **Binary entrypoint:** Every executable `package.blood` must set `entry: "<pkg_name>.main"`.
3. **Pure Blood only:** Keep all repository source files in Blood. CI rejects `.zig`, `.py`, `.js`, `.c`, `.rs`, `.sh`, and `#!` files in [`/.github/workflows/ci.yml`](/.github/workflows/ci.yml).
4. **Markdown links:** Use repo-root paths starting with `/` (for example, `/blood/workspace.blood`); omit `..` segments.
5. **Functional assertions in tests:** Assert exact functional equivalence in `*_tests.blood`, and put timing measurements in `bench` subcommands.
6. **Current workspace baseline (`f52d0ad18d`, Wave 22):** **134** packages, **649** `.blood` files, **1,759/1,759** native tests passing, **0** lint findings, **501/501** master E2E suite passing.

## 3. Daily Commands

Inside `blood/`:

```sh
blood check                # typecheck & capability check all workspace packages
blood lint                 # keep at 0 findings
blood test --all-reaching  # run all reachable unit/integration tests
```

Build the unified driver binary:

```sh
build-quarz-blood ./quarz-blood ./blood
```

For isolated single-package checks while sibling packages are in flux, pass a fresh `--db` directory (reusing a `--db` previously bound to `blood/` redirects back to the workspace root):

```sh
blood --db /tmp/bs-my_pkg check
```

Run the master end-to-end suite against a compiled `quarz-blood` binary inside isolated `TempDir` directories:

```sh
./quarz-blood e2e-test run ./quarz-blood
```

`blood/tools/quarz_e2e_suite/` ships **501** compiled-binary E2E checks in Wave 22 and is expanding to **570+** in Wave 23.

## 4. Adding a New Package

[`/blood/workspace.blood`](/blood/workspace.blood) uses glob patterns (`pkg/*`, `utils/*`, `tools_extra/*`, `compiler/*`, `tools/*`, `libs/*`), so Blood discovers any new package directory placed under those folders.

Minimal `package.blood`:

```
Package {
    name: "quarz_example"
    entry: "quarz_example.main"
    caps: [.Fs, .Stdio]
    test_caps: [.Fs, .Stdio]
    deps: [
        Dep { name: "quarz_blake3", source: .Path { path: "../quarz_blake3" } }
    ]
}
```

Minimal `lib.blood`:

```
namespace quarz_example

pub fn main() -> u8 needs { std.sys.Stdio } {
    try {
        std.sys.Stdio.write_out("ok\n")?
        0
    } catch {
        std.sys.IoError { .. } => 1,
    }
}
```

Verify from `blood/`:

```sh
blood check
blood lint
blood test --all-reaching
```

## 5. C-ABI `staticlib` Exports

Two workspace packages demonstrate C-ABI static library generation:
- **`quarz_ffi`:** `blood build quarz_ffi.version --emit staticlib --emit-header quarz_ffi.h -o libquarz_ffi.a` (`644 KiB`, 3 `@export` symbols).
- **`quarz_staticlib_bundle`:** `libquarz_blood.a` (`863 KB`, 15 `@export("quarz_blood_*")` symbols).

Both link from Clang 21 and Zig `0.17.1` (`-lc`).
