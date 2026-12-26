# Roadmap to 100% Pure-Blood Rust Toolchain Replacement

Engineering status and milestones from **Wave 28** (commit `794ebe3399`, `quarz 0.1.0 (pure blood v0.0.23)`, `13 MB`, **140** packages, **759** `.blood` files, **2,216/2,216** native tests, **854/854** E2E, **312** live parity checks, **0** lint findings) to compiling unmodified Tier 1/2/3/4 crates.io crates, `ripgrep`, and `Alagaësia: World` (Bevy 0.19).

Tools that replace their Rust counterpart on real corpora appear under **Replaced** below. Tools that handle controlled subsets and fail on arbitrary unmodified crates.io code appear under **In Progress** with each remaining gap listed.

[`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) tracks live unmodified crate results via [`/blood/tools/quarz_crates_scoreboard/`](/blood/tools/quarz_crates_scoreboard/). See [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) and [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md) for per-tool flags and benchmark history.

## Status at Wave 28 (`794ebe3399`)

### Replaced for Covered Workflows (Verified on Real Workspaces)

These commands run standalone in Pure Blood without invoking the Rust toolchain and pass on real corpora (`ripgrep`, `serde`, `Alagaësia: World`):

| Area | Quarz Command(s) | Evidence at `794ebe3399` |
|---|---|---|
| Formatting (`rustfmt`) | `quarz fmt` | **`353.33 MB/s`** `bench 1024` (`28 ms`), **0/488 RO diffs** across `ripgrep`, `serde`, `Alagaësia: World`, **`10/12`** unmodified crates.io `FMT` (**`0 FMT_MISMATCH`**, `2 UPSTREAM_UNFMT`; `15/18` on `--extended` with `1 FMT_MISMATCH` on `base64`) |
| Line / language counting (`tokei`/`scc`) | `quarz loc` | Streaming `.gitignore`-aware counter (`8.03 ms` `ripgrep`, `13.82 ms` `Alagaësia: World`) |
| Doc generation (`rustdoc` HTML/MD) | `quarz doc` | Multi-file `//!`/`///` extraction, HTML + `search-index.json` (`21 ms` `ripgrep`, `27 ms` `Alagaësia: World`) |
| Security & policy (`cargo-audit`, `cargo-deny`, `cargo-license`, `sbom`) | `quarz audit`, `quarz deny`, `quarz license`, `quarz sbom` | RustSec DB (`4.35 ms` on 576 pkgs), CycloneDX 1.5 / SPDX 2.3 (`<7 ms`) |
| Dependency hygiene (`cargo-udeps`, `cargo-deadcode`, `cargo-tree`) | `quarz udeps`, `quarz deadcode`, `quarz tree` | RO workspace scans in `5.75-14.97 ms` (`<5.2 MB` RSS) |
| Workspace & task tooling (`ws`, `just`/`xtask`, `watch`, `daemon`) | `quarz ws`, `quarz task`, `quarz watch`, `quarz daemon` | Linux `inotify` + `QRZD` v1 daemon (`1.6 µs` p50 pipe RPC), `Quarz.toml`/`justfile` |
| Static metrics, fuzzing & scoreboard (`complexity`, `hack`, `info`, `fuzz`, `e2e-test`, `scoreboard`) | `quarz complexity`, `quarz hack`, `quarz info`, `quarz fuzz`, `quarz e2e-test`, `quarz scoreboard` | `fuzz --runs 5000` (`63.5 ms`, `202` features, `0` crashes), **854/854** E2E (**`910+`** target in W29), live 12-crate + **`--extended` 18-crate** `quarz_crates_scoreboard` with `--only`/`--tier` & H2H summary (**`--check-only`** & **`per_tier_h2h`** targets in W29): `CHECK 12/12` (`17/18`), `LINT 12/12` (`18/18`), `FMT 10/12` (`0 FMT_MISMATCH`, `15/18`), **`RUSTC_ORACLE 12/12` (`18/18`)**, **`NATIVE_BUILD 4/12`**, **`RUN_PARITY 4/12`** |
| Binary/perf inspection (`bloat`, `asm`, `profile`, `bench-cmp`) | `quarz bloat`, `quarz asm`, `quarz profile`, `quarz bench-cmp` | Section-level ELF64 audit, disassembly, folded-stack SVG flamegraphs |
| CodeDB & packaging (`db`, `package`, `msrv`, `release`) | `quarz db`, `quarz package`, `quarz msrv`, `quarz release` | BLAKE3+LZ4 store (`db grep` `21.28 ms`, `db log` `19.6 ms`), reproducible `.crate` packager |

### In Progress (Working Subsets for Arbitrary Crates.io)

| Rust Tool | Working Today (`794ebe3399`) | Gap to Full Replacement |
|---|---|---|
| `rustc` | **4 native targets** (`x86-64`, `AArch64`, `PE64`, `WASM`), pure-Blood dynamic ELF64 (`libc`/`libm` via `-l`/`-L`/`#[link]`/`extern "C"`, without `gcc`, `clang`, or `ld`; `libm` beats `rustc -O` **1.12× run / 8.9× compile / 7.3× less RAM / 67.6× smaller**), **`4/12` unmodified crates.io native ELF64** (`cfg-if 1.0.0`, `fnv 1.0.7`, `adler2 2.0.0`, `unicode-ident 1.0.18` - **`17.62×` mean speedup** `42` vs `615 ms`, **`76.38×` mean smaller** `4.6-27.0 KB` vs `545-559 KB` than `rustc 1.95.0`, **100% bit-exact `RUN_PARITY`**), **`9/12` canonical crates in codegen**, **312** live parity checks, 3-file INI crate (`9.70 ms`, `8,312 B`, `1.65×` faster run than `rustc -O`), `quarz_resolve` multi-file module resolver | Remaining **8/12** unmodified crates.io `NATIVE_BUILD` failures (`itoa`/`hex`/`ryu` const/static array initializers, `fastrand` `expected '=>' in match arm`, `bitflags` `unknown struct 'Field0'`, `once_cell` `unclosed generic parameter list`, `memchr` `unknown path 'i64::splat'`, `serde` `expected type alias name`), full trait solver & lifetimes/HRTBs |
| `cargo` (build/run/test/check) | Virtual workspace `build`/`run`/`check`, **`12/12` unmodified crates.io `CHECK`** (`17/18` on `--extended`, `+11` vs W24), **`4/12` `NATIVE_BUILD` + `RUN_PARITY`**, auto `build.rs` crate detection + `$OUT_DIR` (`quarz_build_script`), `--features`/`--all-features`/`--no-default-features`, RFC 2789 sparse registry (`fetch`/`update --backtrack`/`vendor`/`add`/`remove`/`search`), `metadata`, `plan` | Compiling multi-crate external dependency graphs end-to-end (honoring `Cargo.toml` `[dependencies]` in `quarz build`), `quarz check` target filtering vs whole-dir walk, proc-macro host execution |
| `clippy` | **300** built-in rules (`RULE_COUNT = 300`, **`125.7 MB/s`** `bench 500`, `93 ms`, `18/18` extended crates.io `PASS`, `0` workspace findings), `clippy.toml` | Type-directed semantic lints (requiring full HIR/typeck across external crates) vs AST/token-level rules |
| `rust-analyzer` | **62** routed LSP 3.17 methods + `rust-analyzer/ssr`, 12-thread cold scan (`13.6 ms` `ripgrep`, `10.09 MB` RSS), `comp` `21.18 µs`, `def` `820 ns` | Full cross-crate trait-based type inference, procedural macro expansion inside IDE queries, full semantic inlay hints on complex generic crates |
| `rustdoc` (`--doc` doctests) | Extracts & runs doctests for supported Rust subset | Compiling doctests that import arbitrary external crates/proc-macros |
| `miri` / `expand` / `cov` / `fix` / `semver` / `nextest` / `outdated` / `toolchain` / `publish` | Working CLI submodules wired into `quarz-blood` and tested in E2E/unit suites | Full UB/Stacked-Borrows interpreter (`miri`), arbitrary `macro_rules!`/proc-macro expansion (`expand`), live crates.io publish/auth & full ABI/SemVer diffing on complex generic crates |

## 6 Engineering Milestones to 100%

### Milestone 1: Unmodified Crates.io Scoreboard & Baseline (**`4/12` Native ELF64, `9/12` in Codegen & `--extended` 18-Crate Oracle Landed in W28; `--check-only` & `per_tier_h2h` in W29**)

- **Goal:** Establish a reproducible measurement harness against **12 canonical + 6 Tier-4 extended (`--extended`) real unmodified crates.io crates** fetched and SHA-256-verified via `quarz_registry` into `/tmp/quarz-w28-scoreboard` (outside `/home`).
- **Pipeline:** `FETCH` -> `CHECK` -> `LINT` -> `FMT` -> `NATIVE_BUILD` -> `RUN_PARITY`, recording the exact `first_error` diagnostic for every non-passing stage.
- **Wave 24 Baseline (`c2f1877295`):** `FETCH 12/12`, `LINT 12/12`, `FMT 6/12`, `CHECK 1/12` (`cfg-if`), `NATIVE_BUILD 0/12`, `RUN_PARITY 0/12`.
- **Wave 25 (`8014fe29d5`):** `FETCH 12/12`, `CHECK 12/12`, `LINT 12/12`, `FMT 10/12` (`1 UPSTREAM_UNFMT`, `1 FMT_MISMATCH`), `NATIVE_BUILD 0/12`, `RUN_PARITY 0/12`, `2,074` native tests, `678` E2E.
- **Wave 26 (`57faa14a90`):** `FETCH 12/12`, `CHECK 12/12`, `LINT 12/12`, `FMT 10/12` (`0 FMT_MISMATCH`), `RUSTC_ORACLE 12/12`, `NATIVE_BUILD 1/12` (`cfg-if 1.0.0`: `23.2×` faster build, `118.1×` smaller), `2,148/2,148` native tests, `734/734` E2E.
- **Wave 27 (`3410a691eb`):** `FETCH 12/12`, `CHECK 12/12`, `LINT 12/12` (`128.4 MB/s`), `FMT 10/12` (`0 FMT_MISMATCH`, `2 UPSTREAM_UNFMT`), `RUSTC_ORACLE 12/12`, `NATIVE_BUILD 4/12`, `RUN_PARITY 4/12` (`16.30×` mean speedup `49` vs `603 ms`, `76.38×` mean smaller), `2,185/2,185` native tests, `790/790` E2E.
- **Wave 28 Verified (`794ebe3399`):** [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) records `FETCH 12/12`, **`CHECK 12/12`** (`17/18` on `--extended`), `LINT 12/12` (**`18/18`**, **`125.7 MB/s`**), **`FMT 10/12`** (**`0 FMT_MISMATCH`**, `2 UPSTREAM_UNFMT`; `15/18` on `--extended`), **`RUSTC_ORACLE 12/12`** (**`18/18` on `--extended`**, `rustc 1.95.0`), **`NATIVE_BUILD 4/12`** & **`RUN_PARITY 4/12`** (`cfg-if`, `fnv`, `adler2`, `unicode-ident`: **`17.62×` mean speedup** `42` vs `615 ms`, **`76.38×` mean smaller** `4,616-26,960 B` vs `545-559 KB`), **`9/12` canonical crates in codegen**, **2,216/2,216** native tests, and **854/854** live E2E.
- **Wave 29 Targets (`feat/w29-e2e910-and-scoreboard-checkonly`):** Add `--check-only` fast mode and `per_tier_h2h` breakdown (Markdown + RFC 8259 `--json`) to [`/blood/tools/quarz_crates_scoreboard/`](/blood/tools/quarz_crates_scoreboard/), expand `quarz_e2e_suite` from `854` to **`910+`** live scenarios (**900+ E2E milestone**), and push past `4/12` on the remaining Tier 1-4 `NATIVE_BUILD` failures.

- **Wave 38 Verified (`a1c23df426`):** `155` Pure Blood packages (`887` `.blood` files), **`2,604/2,604`** native tests, **`918/918`** live E2E, `0` lint findings, `0/488` RO `fmt` diffs. On the unified 18-crate real-LLVM pipeline (`quarz_real_crates_llvm`), Quarz reaches **`parse 18/18`**, **`typeck 18/18`**, **`mir 18/18`**, **`O0 3/18`**, **`O3 3/18`**, **`oracle 18/18`**, and **`parity 3/18`** (`cfg-if`, `fnv`, `unicode-ident`). On the RO Bevy 0.19 Wave 0-3 + `Alagaësia: World` Wave 10 probe (`quarz_bevy_llvm`), Quarz lowers **`7,595` real compiled LLVM `-O3` functions** (`7,470` Bevy + `125` `Alagaësia: World`, `208,805 B` `.text`, `7,613` global symbols) across `18/18` non-stub `.rlib`s, alongside `161` cached `quarz_std_llvm` symbols and live `.so` proc-macro `dlopen`/`dlsym` workspace expansion.
- **Wave 39 Verified (`731a18c9de`):** `155` Pure Blood packages (`888` `.blood` files), **`2,632/2,632`** native tests, **`918/918`** live E2E, `0` lint findings, `0/488` RO `fmt` diffs, `18 MB` binary. `quarz_real_crates_llvm` (`13/13`) advances to **`O0 6/18`** and **`O3 6/18`** (`cfg-if`, `fnv`, `unicode-ident` byte-exact `RUN_PARITY` plus `bitflags`, `log`, `memchr` live `-O0`/`-O3` exec). `quarz_bevy_llvm` (`11/11`) lowers **`8,935` real compiled LLVM `-O3` functions** (`277,363 B` `.text`, `8,964` global symbols across `29/29` Bevy Wave 0-9 + `Alagaësia: World` Wave 10 crates) plus live 6-crate real `.rlib` ELF64 execution. `quarz_rust_typeck` reaches **`1,007/1,028`** clean files (**`97.96%`**, `70` errors across `39,744` checked functions, `0` errors on `Alagaësia: World` `7/7`, `glam` `205/205`, and `wgpu` `180/180`), while `quarz_std_llvm` expands to **`216` symbols** alongside real `TokenStream` `.so` proc-macro ABI and 4-crate virtual Cargo workspace LLVM `-O3` E2E.
- **Wave 40 Verified (`4c4a174d4d`):** `155` Pure Blood packages (`893` `.blood` files), **`2,666/2,666`** native tests, **`918/918`** live E2E, `0` lint findings, `0/488` RO `fmt` diffs, `18 MB` binary. `quarz_rust_typeck` reaches **`1,028/1,028` (`100.00%`)** clean files (`0` parse errors, `0` typeck errors across `39,744` checked functions across all 29 Bevy 0.19 + `Alagaësia: World` crates) with expanded NLL borrowck. `quarz_real_crates_llvm` (`16/16`) advances to **`O0 7/18`** and **`O3 8/18`** (`+fastrand`, `+subtle` at `-O3`). `quarz_bevy_llvm` (`12/12`) lowers **`9,773` real compiled LLVM `-O3` functions** (`317,699 B` `.text`, `9,802` global symbols across `29/29` crates, `141` in `Alagaësia: World`). `quarz_proc_macro_host` (`80/80`) probes `proc-macro2`, `quote`, `syn`, `serde_derive`, and `bevy_ecs_macros` at **`113/114` parse OK / `110/114` typeck OK** (`3,270` checked fns) and adds `TokenTree` ABI, while `quarz_workspace_builder` (`20/20`) adds `Cargo.lock` DAG resolution (`lockfile_dag.blood`) and 6-crate virtual workspace LLVM `-O3` E2E.
- **Wave 41 Verified (`62167f9e1b`):** `155` Pure Blood packages (`895` `.blood` files), **`2,691/2,691`** native tests, **`918/918`** live E2E (including `rustc`-free `PATH`), `0` lint findings, `0/488` RO `fmt` diffs, `18 MB` binary. `quarz_real_crates_llvm` (`16/16`) jumps to **`O0 11/18`** and **`O3 12/18`** (`+byteorder`, `+hex`, `+ryu`, `+serde`, `+itoa` at `-O3`) with native LLVM 21 `i128`/`u128` and `dyn Trait` vtables. `quarz_bevy_llvm` (`14/14`) crosses 10k with **`10,128` real compiled LLVM `-O3` functions** (`327,102 B` `.text`, `10,157` global symbols across `29/29` crates, all `7/7` `Alagaësia: World` crates `178` fns + live 10-crate ELF64 execution). `quarz_proc_macro_host` (`83/83`) hits **`114/114` (`100.00%`)** parse and typeck clean across `proc-macro2`, `quote`, `syn`, `serde_derive`, and `bevy_ecs_macros` (`5/5` LLVM `.rlib` probe OK), `quarz_rust_typeck` holds `1,028/1,028` (`100.00%`) with NLL borrowck lifetimes, and `quarz_workspace_builder` (`21/21`) wires `.qmeta` 4-crate E2E (`qmeta_bridge.blood`).
- **Wave 42 Verified (`feat/w42-unified`):** `155` Pure Blood packages (`895` `.blood` files), **`2,707/2,707`** native tests (2,700+ milestone), **`918/918`** live E2E (standard + `rustc`-free `PATH`), `0` lint findings, `0/488` RO `fmt` diffs, `18 MB` binary. `quarz_real_crates_llvm` (`18/18`) reaches **`parity 4/18`** (`hex 0.4.3` flipped to byte-exact `RUN_PARITY` at `99 ms`/`108 ms`/`43,400 B` vs `rustc 365 ms`/`550,600 B`, with `O0 10/18`, `O3 10/18`). `quarz_proc_macro_host` (`84/84`) lowers **`2,423/3,887`** concrete LLVM `-O3` functions (`1,115,028 B` `.rlib`s across `5/5` crates, `bevy_ecs_macros` `34/34` = `100%`). `quarz_bevy_llvm` (`15/15`) lowers **`10,238`** real LLVM `-O3` functions (`336,378 B` `.text`, `10,267` syms, `27/29` non-zero, `190` in `Alagaësia: World`), and `quarz_rust_typeck` (`25/25` borrowck) passes **`877/910` (`96.37%`)** clean across `41` real crates (`42,024` checked functions).

### Milestone 2: Multi-File Module Resolver & Crate Graph Linking (**`quarz_resolve` Landed in W24**)

- **Goal:** Resolve arbitrary multi-file module trees (`mod foo;`, `foo/mod.rs`, `foo.rs`, `#[path = "..."]`), re-exports (`pub use`), relative paths (`crate::`, `super::`, `self::`), and multi-crate `extern crate` / `Cargo.toml` dependency graphs.
- **Wave 24 Progress:** `quarz_resolve` (`blood/compiler/quarz_resolve/`) landed and wired into `quarz_blood_driver`.
- **Remaining Exit Criteria:** Wire `#[path = "..."]` module loading and `Cargo.toml` `[dependencies]` resolution into `quarz build` without flattening sources into a single file or dropping visibility boundaries.

### Milestone 3: `core`/`std` Completeness & Dynamic ELF64 (`libc`/`libm`) Linking (**Dynamic ELF64 Landed in W24**)

- **Goal:** Close the missing `core`/`std` types, traits, iterators, slice/str methods, formatting traits (`Debug`, `Display`, `Write`), and error types required by unmodified crates, alongside opt-in dynamic ELF64 linking against system `libc`/`libm` where static syscalls are insufficient.
- **Wave 24 Progress:** Pure-Blood dynamic ELF64 linking (`libc`/`libm`, `-l`/`-L`/`#[link]`/`extern "C"`, without `gcc`, `clang`, or `ld`) landed in `c2f1877295`; `libm.so.6` (`sin`/`cos`/`pow` × 10k) runs in **`0.836 ms`** (**1.12× faster run, 8.9× faster compile, 7.3× less RAM, 67.6× smaller** than `rustc -O`).
- **Remaining Exit Criteria:** Close remaining `core`/`std` gaps and verify consumer harnesses built with `quarz build` execute unmodified `no_std` and `std` crates with bit-exact stdout parity against `rustc`/`cargo`.

### Milestone 4: Real Macro Expansion, `build.rs` & Proc-Macro ABI (**Auto `build.rs` Landed in W24**)

- **Goal:** Replace limited macro stubs with full hygienic `macro_rules!` expansion, built-in compile-time macros (`cfg!`, `include_str!`, `include_bytes!`, `env!`, `option_env!`, `concat!`, `stringify!`, `compile_error!`), `build.rs` execution (`OUT_DIR`, `cargo::rustc-cfg`, `cargo::rustc-env`), and a working proc-macro host ABI.
- **Wave 24 Progress:** Built-in `build.rs` detection + `$OUT_DIR` support (`quarz_build_script`) wired into `quarz_blood_driver`.
- **Remaining Exit Criteria:** Crates using declarative macro generation (incl. nested `concat!(stringify!(...))`), feature-probing `build.rs` scripts, or derive proc-macros pass `CHECK`, `NATIVE_BUILD`, and `RUN_PARITY`.

### Milestone 5: Tier 1 -> Tier 2 -> Tier 3 Unmodified Crates.io Ladder (`12/12`)

- **Tier 1 (`no_std` leaf, 6 crates):** `cfg-if` (`1.0.0`), `fnv` (`1.0.7`), `itoa` (`1.0.15`), `fastrand` (`2.3.0`), `adler2` (`2.0.0`), `hex` (`0.4.3`).
- **Tier 2 (pure-Rust `std`/data, 4 crates):** `bitflags` (`2.9.0`), `ryu` (`1.0.20`), `unicode-ident` (`1.0.18`), `once_cell` (`1.21.3`).
- **Tier 3 (complex macro / `build.rs`, 2 crates):** `memchr` (`2.7.4`), `serde_core` (`1.0.228`) / `serde` (`1.0.219`).
- **Exit Criteria:** All **12/12** unmodified crates pass `FETCH`, `CHECK`, `LINT`, `FMT`, `NATIVE_BUILD`, and `RUN_PARITY` in [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) without source patches.

### Milestone 6: Real-World Workspaces - `ripgrep` -> `Alagaësia: World` (Bevy 0.19)

- **Stage 6A (`ripgrep`):** Compile the unmodified 10-crate `ripgrep` workspace (`globset` -> `grep-*` -> `ignore` -> `ripgrep`) natively via `quarz build` and verify CLI output parity on real search queries against `cargo build --release`.
- **Stage 6B (`Alagaësia: World`, Bevy 0.19):** Compile the full **576-package** dependency graph including proc-macro derives, complex trait bounds/associated types, `build.rs` scripts, and graphics/audio FFI linkages (`libc`, `libm`, system shared libs) to a runnable native binary.
- **Exit Criteria:** Both workspaces build with `quarz build --release`, pass functional smoke checks, and beat `cargo` cold compile time with lower peak RSS.

## Related Documents

- [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) - Live 12-crate canonical + 18-crate extended crates.io progression (`CHECK 12/12`, `0 FMT_MISMATCH`, `RUSTC_ORACLE 18/18`, `NATIVE_BUILD 4/12`, `17.62×` / `76.38×`) & `first_error` diagnostics
- [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) - Per-tool status matrix and Wave 28 verified metrics
- [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md) - Wave 15-23 benchmark tables and methodology
- [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md) - Binary footprint and per-command `VmHWM` audit
- [`/docs/CLI.md`](/docs/CLI.md) - Complete `quarz-blood` CLI reference
- [`/docs/LSP.md`](/docs/LSP.md) - LSP 3.17 server methods and editor configurations
