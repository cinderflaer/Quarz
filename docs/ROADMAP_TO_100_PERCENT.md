# Roadmap to 100% Pure-Blood Rust Toolchain Replacement

Honest status and concrete engineering milestones from **Wave 27** (commit `3410a691eb`, `quarz 0.1.0 (pure blood v0.0.23)`, `13 MB`, **140** packages, **756** `.blood` files, **2,185/2,185** native tests, **790/790** E2E, **312** live parity checks, **0** lint findings) to compiling unmodified Tier 1/2/3 crates.io crates, `ripgrep`, and `Alagaësia: World` (Bevy 0.19).

No hype: where a tool already replaces the Rust counterpart on real corpora, we say so. Where a tool handles controlled or single/multi-file subsets but still fails on arbitrary unmodified crates.io code, we mark it **In Progress** and list the gap.

Live unmodified crate results are tracked in [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) via [`/blood/tools/quarz_crates_scoreboard/`](/blood/tools/quarz_crates_scoreboard/). For per-tool flags and benchmark history, see [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) and [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md).

## Current Honest Status at Wave 27 (`3410a691eb`)

### 100% Replaced for Covered Workflows (Verified on Real Workspaces)

These commands run standalone in Pure Blood with no Rust toolchain invocation and pass on real corpora (`ripgrep`, `serde`, `Alagaësia: World`):

| Area | Quarz Command(s) | Evidence at `3410a691eb` |
|---|---|---|
| Formatting (`rustfmt`) | `quarz fmt` | **`369.16 MB/s`** `bench 1024` (`27 ms`), **0/488 RO diffs** across `ripgrep`, `serde`, `Alagaësia: World`, **`10/12`** unmodified crates.io `FMT` (**`0 FMT_MISMATCH`**, `2 UPSTREAM_UNFMT`) |
| Line / language counting (`tokei`/`scc`) | `quarz loc` | Streaming `.gitignore`-aware counter (`8.03 ms` `ripgrep`, `13.82 ms` `Alagaësia: World`) |
| Doc generation (`rustdoc` HTML/MD) | `quarz doc` | Multi-file `//!`/`///` extraction, HTML + `search-index.json` (`21 ms` `ripgrep`, `27 ms` `Alagaësia: World`) |
| Security & policy (`cargo-audit`, `cargo-deny`, `cargo-license`, `sbom`) | `quarz audit`, `quarz deny`, `quarz license`, `quarz sbom` | RustSec DB (`4.35 ms` on 576 pkgs), CycloneDX 1.5 / SPDX 2.3 (`<7 ms`) |
| Dependency hygiene (`cargo-udeps`, `cargo-deadcode`, `cargo-tree`) | `quarz udeps`, `quarz deadcode`, `quarz tree` | RO workspace scans in `5.75–14.97 ms` (`<5.2 MB` RSS) |
| Workspace & task tooling (`ws`, `just`/`xtask`, `watch`, `daemon`) | `quarz ws`, `quarz task`, `quarz watch`, `quarz daemon` | Linux `inotify` + `QRZD` v1 daemon (`1.6 µs` p50 pipe RPC), `Quarz.toml`/`justfile` |
| Static metrics, fuzzing & scoreboard (`complexity`, `hack`, `info`, `fuzz`, `e2e-test`, `scoreboard`) | `quarz complexity`, `quarz hack`, `quarz info`, `quarz fuzz`, `quarz e2e-test`, `quarz scoreboard` | `fuzz --runs 5000` (`63.5 ms`, `202` features, `0` crashes), **790/790** E2E (**`850+`** target in W28), live 12-crate `quarz_crates_scoreboard` with `--only`/`--tier` & H2H summary (**`--extended` 18-crate** target in W28): `CHECK 12/12`, `FMT 10/12`, `0 FMT_MISMATCH`, **`RUSTC_ORACLE 12/12`**, **`NATIVE_BUILD 4/12`**, **`RUN_PARITY 4/12`** |
| Binary/perf inspection (`bloat`, `asm`, `profile`, `bench-cmp`) | `quarz bloat`, `quarz asm`, `quarz profile`, `quarz bench-cmp` | Section-level ELF64 audit, disassembly, folded-stack SVG flamegraphs |
| CodeDB & packaging (`db`, `package`, `msrv`, `release`) | `quarz db`, `quarz package`, `quarz msrv`, `quarz release` | BLAKE3+LZ4 store (`db grep` `21.28 ms`, `db log` `19.6 ms`), reproducible `.crate` packager |

### In Progress (Working Subsets, Not Yet Full Drop-In for Arbitrary Crates.io)

| Rust Tool | What Works Today (`3410a691eb`) | Honest Gap to 100% Replacement |
|---|---|---|
| `rustc` | **4 native targets** (`x86-64`, `AArch64`, `PE64`, `WASM`), pure-Blood dynamic ELF64 (`libc`/`libm` via `-l`/`-L`/`#[link]`/`extern "C"`, zero `gcc`/`clang`/`ld`; `libm` beats `rustc -O` **1.12× run / 8.9× compile / 7.3× less RAM / 67.6× smaller**), **`4/12` unmodified crates.io native ELF64** (`cfg-if 1.0.0`, `fnv 1.0.7`, `adler2 2.0.0`, `unicode-ident 1.0.18` — **`16.30×` mean speedup** `49` vs `603 ms`, **`76.38×` mean smaller** `4.6–27.0 KB` vs `545–559 KB` than `rustc 1.95.0`, **100% bit-exact `RUN_PARITY`**), **312** live parity checks, 3-file INI crate (`9.70 ms`, `8,312 B`, `1.65×` faster run than `rustc -O`), `quarz_resolve` multi-file module resolver | Remaining **8/12** unmodified crates.io `NATIVE_BUILD` failures (`itoa`/`memchr`/`serde` `expected type`, `fastrand`/`hex` `expected '=>' in match arm`, `bitflags` `unknown path 'IterNames::new'`, `ryu` `expected expression`, `once_cell` `expected ')'`), full trait solver & lifetimes/HRTBs |
| `cargo` (build/run/test/check) | Virtual workspace `build`/`run`/`check`, **`12/12` unmodified crates.io `CHECK`** (`+11` vs W24), **`4/12` `NATIVE_BUILD` + `RUN_PARITY`**, auto `build.rs` crate detection + `$OUT_DIR` (`quarz_build_script`), `--features`/`--all-features`/`--no-default-features`, RFC 2789 sparse registry (`fetch`/`update --backtrack`/`vendor`/`add`/`remove`/`search`), `metadata`, `plan` | Compiling multi-crate external dependency graphs end-to-end (honoring `Cargo.toml` `[dependencies]` in `quarz build`), `quarz check` target filtering vs whole-dir walk, proc-macro host execution |
| `clippy` | **300** built-in rules (`RULE_COUNT = 300`, **`128.4 MB/s`** `bench 500`, `91 ms`, `12/12` unmodified crates.io `PASS`, `0` workspace findings), `clippy.toml` | Type-directed semantic lints (requiring full HIR/typeck across external crates) vs AST/token-level rules |
| `rust-analyzer` | **62** routed LSP 3.17 methods + `rust-analyzer/ssr`, 12-thread cold scan (`13.6 ms` `ripgrep`, `10.09 MB` RSS), `comp` `21.18 µs`, `def` `820 ns` | Full cross-crate trait-based type inference, procedural macro expansion inside IDE queries, full semantic inlay hints on complex generic crates |
| `rustdoc` (`--doc` doctests) | Extracts & runs doctests for supported Rust subset | Compiling doctests that import arbitrary external crates/proc-macros |
| `miri` / `expand` / `cov` / `fix` / `semver` / `nextest` / `outdated` / `toolchain` / `publish` | Working CLI submodules wired into `quarz-blood` and tested in E2E/unit suites | Full UB/Stacked-Borrows interpreter (`miri`), arbitrary `macro_rules!`/proc-macro expansion (`expand`), live crates.io publish/auth & full ABI/SemVer diffing on complex generic crates |

## 6 Engineering Milestones to 100%

### Milestone 1: Unmodified Crates.io Scoreboard & Honest Baseline (**`4/12` Native ELF64 & H2H Summary Landed in W27; `--extended` 18-Crate Suite in W28**)

- **Goal:** Establish a reproducible, non-cheating measurement harness against **12 real unmodified crates.io crates** (expandable to **18** via `--extended` in Wave 28) fetched and SHA-256-verified via `quarz_registry` into `/tmp/quarz-crates-scoreboard` (never `/home`).
- **Pipeline:** `FETCH` -> `CHECK` -> `LINT` -> `FMT` -> `NATIVE_BUILD` -> `RUN_PARITY`, recording the exact `first_error` diagnostic for every non-passing stage.
- **Wave 24 Baseline (`c2f1877295`):** `FETCH 12/12`, `LINT 12/12`, `FMT 6/12`, `CHECK 1/12` (`cfg-if`), `NATIVE_BUILD 0/12`, `RUN_PARITY 0/12`.
- **Wave 25 (`8014fe29d5`):** `FETCH 12/12`, `CHECK 12/12`, `LINT 12/12`, `FMT 10/12` (`1 UPSTREAM_UNFMT`, `1 FMT_MISMATCH`), `NATIVE_BUILD 0/12`, `RUN_PARITY 0/12`, `2,074` native tests, `678` E2E.
- **Wave 26 (`57faa14a90`):** `FETCH 12/12`, `CHECK 12/12`, `LINT 12/12`, `FMT 10/12` (`0 FMT_MISMATCH`), `RUSTC_ORACLE 12/12`, `NATIVE_BUILD 1/12` (`cfg-if 1.0.0`: `23.2×` faster build, `118.1×` smaller), `2,148/2,148` native tests, `734/734` E2E.
- **Wave 27 Verified (`3410a691eb`):** [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) records `FETCH 12/12`, **`CHECK 12/12`** (`188/188` `.rs` files), `LINT 12/12` (**`128.4 MB/s`**), **`FMT 10/12`** (**`0 FMT_MISMATCH`**, `2 UPSTREAM_UNFMT`), **`RUSTC_ORACLE 12/12`** (`rustc 1.95.0`), **`NATIVE_BUILD 4/12`** & **`RUN_PARITY 4/12`** (`cfg-if`, `fnv`, `adler2`, `unicode-ident`: **`16.30×` mean speedup** `49` vs `603 ms`, **`76.38×` mean smaller** `4,616–26,960 B` vs `545–559 KB`), `--only`/`--tier` filters + `Head-to-Head Summary`, **2,185/2,185** native tests, and **790/790** live E2E.
- **Wave 28 Targets (`feat/w28-extended-18crates-and-e2e850`):** Add `--extended` (**18-crate** suite adding 6 Tier-4 ecosystem crates with `RUSTC_ORACLE 18/18`) to [`/blood/tools/quarz_crates_scoreboard/`](/blood/tools/quarz_crates_scoreboard/), expand `quarz_e2e_suite` from `790` to **`850+`** live scenarios, and push past `4/12` on the remaining Tier 1–3 `NATIVE_BUILD` failures.

### Milestone 2: Multi-File Module Resolver & Crate Graph Linking (**`quarz_resolve` Landed in W24**)

- **Goal:** Resolve arbitrary multi-file module trees (`mod foo;`, `foo/mod.rs`, `foo.rs`, `#[path = "..."]`), re-exports (`pub use`), relative paths (`crate::`, `super::`, `self::`), and multi-crate `extern crate` / `Cargo.toml` dependency graphs.
- **Wave 24 Progress:** `quarz_resolve` (`blood/compiler/quarz_resolve/`) landed and wired into `quarz_blood_driver`.
- **Remaining Exit Criteria:** Wire `#[path = "..."]` module loading and `Cargo.toml` `[dependencies]` resolution into `quarz build` without flattening sources into a single file or dropping visibility boundaries.

### Milestone 3: `core`/`std` Completeness & Dynamic ELF64 (`libc`/`libm`) Linking (**Dynamic ELF64 Landed in W24**)

- **Goal:** Close the missing `core`/`std` types, traits, iterators, slice/str methods, formatting traits (`Debug`, `Display`, `Write`), and error types required by unmodified crates, alongside opt-in dynamic ELF64 linking against system `libc`/`libm` where static syscalls are insufficient.
- **Wave 24 Progress:** Pure-Blood dynamic ELF64 linking (`libc`/`libm`, `-l`/`-L`/`#[link]`/`extern "C"`, zero `gcc`/`clang`/`ld`) landed in `c2f1877295`; `libm.so.6` (`sin`/`cos`/`pow` × 10k) runs in **`0.836 ms`** (**1.12× faster run, 8.9× faster compile, 7.3× less RAM, 67.6× smaller** than `rustc -O`).
- **Remaining Exit Criteria:** Close remaining `core`/`std` gaps and verify consumer harnesses built with `quarz build` execute unmodified `no_std` and `std` crates with bit-exact stdout parity against `rustc`/`cargo`.

### Milestone 4: Real Macro Expansion, `build.rs` & Proc-Macro ABI (**Auto `build.rs` Landed in W24**)

- **Goal:** Replace limited macro stubs with full hygienic `macro_rules!` expansion, built-in compile-time macros (`cfg!`, `include_str!`, `include_bytes!`, `env!`, `option_env!`, `concat!`, `stringify!`, `compile_error!`), `build.rs` execution (`OUT_DIR`, `cargo::rustc-cfg`, `cargo::rustc-env`), and a working proc-macro host ABI.
- **Wave 24 Progress:** Automatic `build.rs` detection + `$OUT_DIR` support (`quarz_build_script`) wired into `quarz_blood_driver`.
- **Remaining Exit Criteria:** Crates using declarative macro generation (incl. nested `concat!(stringify!(...))`), feature-probing `build.rs` scripts, or derive proc-macros pass `CHECK`, `NATIVE_BUILD`, and `RUN_PARITY`.

### Milestone 5: Tier 1 -> Tier 2 -> Tier 3 Unmodified Crates.io Ladder (`12/12`)

- **Tier 1 (`no_std` leaf, 6 crates):** `cfg-if` (`1.0.0`), `fnv` (`1.0.7`), `itoa` (`1.0.15`), `fastrand` (`2.3.0`), `adler2` (`2.0.0`), `hex` (`0.4.3`).
- **Tier 2 (pure-Rust `std`/data, 4 crates):** `bitflags` (`2.9.0`), `ryu` (`1.0.20`), `unicode-ident` (`1.0.18`), `once_cell` (`1.21.3`).
- **Tier 3 (complex macro / `build.rs`, 2 crates):** `memchr` (`2.7.4`), `serde_core` (`1.0.228`) / `serde` (`1.0.219`).
- **Exit Criteria:** All **12/12** unmodified crates pass `FETCH`, `CHECK`, `LINT`, `FMT`, `NATIVE_BUILD`, and `RUN_PARITY` in [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) with zero source patches.

### Milestone 6: Real-World Workspaces — `ripgrep` -> `Alagaësia: World` (Bevy 0.19)

- **Stage 6A (`ripgrep`):** Compile the unmodified 10-crate `ripgrep` workspace (`globset` -> `grep-*` -> `ignore` -> `ripgrep`) natively via `quarz build` and verify CLI output parity on real search queries against `cargo build --release`.
- **Stage 6B (`Alagaësia: World`, Bevy 0.19):** Compile the full **576-package** dependency graph including proc-macro derives, complex trait bounds/associated types, `build.rs` scripts, and graphics/audio FFI linkages (`libc`, `libm`, system shared libs) to a runnable native binary.
- **Exit Criteria:** Both workspaces build cleanly with `quarz build --release`, pass functional smoke checks, and beat `cargo` cold compile time with lower peak RSS.

## Related Documents

- [`/docs/CRATES_IO_SCOREBOARD.md`](/docs/CRATES_IO_SCOREBOARD.md) — Live 12-crate unmodified crates.io progression (`CHECK 12/12`, `0 FMT_MISMATCH`, `RUSTC_ORACLE 12/12`, `NATIVE_BUILD 4/12`, `16.30×` / `76.38×`) & `first_error` diagnostics
- [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) — Per-tool status matrix and Wave 27 verified metrics
- [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md) — Wave 15–23 benchmark tables and methodology
- [`/docs/MEMORY_BUDGET.md`](/docs/MEMORY_BUDGET.md) — Binary footprint and per-command `VmHWM` audit
- [`/docs/CLI.md`](/docs/CLI.md) — Complete `quarz-blood` CLI reference
- [`/docs/LSP.md`](/docs/LSP.md) — LSP 3.17 server methods and editor configurations
