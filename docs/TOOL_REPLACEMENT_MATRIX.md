# Tool Replacement Matrix

Mapping of Rust toolchain and ecosystem tools replaced by Quarz's 100% Pure Blood `v0.0.23` packages and unified `quarz` / `quarz-blood` driver (`quarz 0.1.0 (pure blood v0.0.23)`, `7.9 MB`, base commit `16e961dc02`).

## Status Legend

- **Landed (W18/W19):** Merged on `16e961dc02` and wired into `quarz-blood`.
- **In progress (W20):** Under active implementation on Wave 20 feature branches (not yet merged on `16e961dc02`).

## Matrix

| Rust / Ecosystem Tool | Quarz Command | Pure-Blood Package(s) | Status | Verified Wave 19 H2H / Notes |
|---|---|---|---|---|
| `rustc` | `quarz build [--release\|-O0..-O3] [--emit elf64\|wasm\|aarch64\|pe64\|mir\|ssa\|ast]`, `quarz run`, `quarz compile` | [`/blood/compiler/`](/blood/compiler/README.md) (`quarz_rust_*`, `quarz_x86_64`, `quarz_aarch64`, `quarz_elf64`, `quarz_pe64`, `quarz_wasm_emit`) | **Landed (W19)** | `fib(35)` `--release -O3`: **`6.66 ms` compile** (**`1.0 KB`** bin, **`31.19 ms` run**, 1.59× faster than W18) vs `rustc -O` `124.86 ms` (`531.9 KB`, `19.89 ms`) — **18.7× faster compile**, **532× smaller bin**. `sieve(100_000)`: **`6.16 ms`** (**`1.4 KB`**, **`1.90 ms` run**) vs `147.53 ms` (`1.71 ms` run) — **23.9× faster compile**, within 11% of LLVM. |
| `cargo` (build/check/run/plan/metadata) | `quarz build`, `quarz check [--no-daemon]`, `quarz run`, `quarz plan`, `quarz metadata`, `quarz new`, `quarz init`, `quarz clean` | [`/blood/tools/quarz_build_host/`](/blood/tools/README.md), `quarz_pkg_workspace`, `quarz_pkg_targets`, `quarz_pkg_solve`, [`quarz_scaffold`](/blood/utils/README.md), `quarz_elf_link` | **Landed (W19)** / **W20 expanding** | 5 real-world Rust codebases (`itoa`, `fastrand`, `fnv+crc32`, `hex+rle`, `mini_ecs`): **`6.40–7.49 ms`** (`6.45–6.91 MB` MaxRSS, **`1.1–3.1 KB`** bins, **5/5 bit-exact stdout**) vs `cargo --release` `199.8–236.8 ms` cold / `19.1–20.3 ms` warm (`144–156 MB`, `532 KB`) — **27–33× faster than cold `cargo`**, **2.6–3.1× faster than warm `cargo`**. Wave 20 upgrades `utils/quarz_scaffold` with 6 templates (`--bin`, `--lib`, `--workspace`, `--cli`, `--ecs`, `--wasm`, `--with-deny`). |
| `rustfmt` | `quarz fmt [--check] [--diff] [--stdin] [--json] [--jobs N] [--edition 2021\|2024]` | [`/blood/utils/quarz_fmt/`](/blood/utils/README.md) | **Landed (W18)** | `ripgrep` (105f, 1.99 MB): **`7.15 ms`** (`278.4 MB/s`, `5.00 MB` MaxRSS, **0/105 diffs**) vs `rustfmt` `480.09 ms` (`67.4 MB`) — **67.2× faster**, **13.5× less RAM**. `serde` (208f, 1.24 MB): **`5.71 ms`** (**0/208 diffs**) vs `441.75 ms` (`103.2 MB`) — **77.4× faster**, **22.3× less RAM**. `Alagaësia: World` (175f, 2.21 MB): **`12.19 ms`** (**0/175 diffs**) vs `1,180.39 ms` (`80.5 MB`) — **96.8× faster**, **16.9× less RAM**. |
| `clippy` | `quarz lint` / `quarz clippy [--list\|--fix\|--dry-run\|--deny-warnings\|--json]` | [`/blood/tools/quarz_lint_core/`](/blood/tools/README.md), `quarz_lint_cli` | **Landed (W19)** | **155** built-in rules (`RULE_COUNT = 155`, **0** lint findings across workspace). W18 baseline (130 rules): `ripgrep` `10.95 ms`, `serde` `7.65 ms`, `Alagaësia: World` `6.00 ms`, standalone `1.05 ms` vs `clippy` `269.86 ms` cold / `53.81 ms` warm. |
| `rust-analyzer` | `quarz lsp [serve\|bench <DIR> [--threads N]\|self-test]` | [`/blood/tools/quarz_lsp_server/`](/blood/tools/README.md), [`/blood/utils/quarz_lsp_core/`](/blood/utils/README.md) | **Landed (W19)** | **41** routed LSP 3.17 methods (35+ incl. `semanticTokens/range`, pull `diagnostic`, `rust-analyzer/expandMacro`, `typeHierarchy/*`, `linkedEditingRange`). `ripgrep` (105f, 12T): cold **`13 ms`**, **`VmRSS 9.74 MB`** (`6.35 MB` Δ). `Alagaësia: World` (175f RO, 12T): cold **`19 ms`**, **`VmRSS 10.69 MB`** (`7.24 MB` Δ, def **`510 ns`**). |
| `rustdoc` | `quarz doc <file.rs\|dir> [--format html\|md] [--out DIR] [--name NAME]`, `quarz test --doc` | [`/blood/tools/quarz_doc_gen/`](/blood/tools/README.md) | **Landed (W18)** | Multi-file `//!`/`///` extraction, self-contained HTML site (`index.html`, inline CSS, `search-index.json`), strict HTML escaping, doctests (`ignore`, `no_run`, `compile_fail`, hidden `# ` lines). `ripgrep` RO: **`21 ms`** (`6.49 MB`); `Alagaësia: World` RO: **`27 ms`** (`5.68 MB`). |
| `cargo-watch` | `quarz watch <DIR> [--cmd check\|lint\|fmt\|test] [--debounce-ms N] [--once] [--json]` | [`/blood/pkg/quarz_watch/`](/blood/pkg/README.md), `quarz_daemon_server` | **Landed (W18)** | Linux `inotify` watcher with debouncing and daemon-connected dispatch (`run_watch_cmd_cli_with_daemon`). In-process daemon `bench 200`: cold `0.542 ms`, warm **`1.0 µs` p50** (`5.4 µs` p99), splice **`33.8 µs` p50**. |
| `cargo-tree` | `quarz tree [-i] [--duplicates] [--depth N]` | [`/blood/tools/quarz_registry/`](/blood/tools/README.md) | **Landed (W18)** | Routed through `quarz_registry` (`cmd_registry`). |
| `cargo-add` / `cargo-remove` / `cargo-vendor` | `quarz add`, `quarz remove`, `quarz vendor [DIR]`, `quarz fetch`, `quarz update [--backtrack]`, `quarz search`, `quarz extern-crates` | [`/blood/tools/quarz_registry/`](/blood/tools/README.md), `quarz_cargo_ops` | **Landed (W18)** | RFC 2789 crates.io sparse registry client, SHA-256 verification, safe gzip/tar unpacking, offline `vendor`, auto-version `add`, backtracking `update --backtrack`, `remove`, `extern-crates`. |
| `cargo-expand` | `quarz expand` | [`/blood/tools/quarz_expand/`](/blood/tools/README.md), `quarz_rust_macros`, `quarz_proc_macro_host` | **Landed (W19)** | Wired to `quarz_expand.run_expand_cli` (`2.15 ms`, 18 built-in macros + 22 derives). |
| `cargo-udeps` / `cargo-machete` | `quarz udeps` / `quarz machete [--json]` | [`/blood/tools/quarz_udeps/`](/blood/tools/README.md) | **Landed (W19)** | `quarz udeps --json`: `ripgrep` **`5.75 ms` (`5.02 MB`)**, `Alagaësia: World` **`8.19 ms` (`4.81 MB`)** (`0` unused across both workspaces). |
| `cargo-deny` | `quarz deny check` | [`/blood/tools/quarz_deny/`](/blood/tools/README.md) | **Landed (W19)** | License / advisory / ban / source policy checks wired to `quarz_deny.run_deny_cli` (**`1.50 ms`**). |
| `cargo-audit` | `quarz audit` | [`/blood/tools/quarz_cargo_ops/`](/blood/tools/README.md) | **Landed (W18)** | Audit subcommand wired via `quarz_cargo_ops`. |
| `cargo-outdated` | `quarz outdated [--offline]` | [`/blood/tools/quarz_outdated/`](/blood/tools/README.md) | **Landed (W19)** | Dependency freshness checking wired to `quarz_outdated.run_outdated_cli`. |
| `cargo-bloat` | `quarz bloat` | [`/blood/tools/quarz_cargo_ops/`](/blood/tools/README.md) | **Landed (W18/W19)** | **`5.08 ms`** on `7.9 MB` ELF64 binary (`4.5–11.7 MB` MaxRSS). |
| `cargo-nextest` | `quarz nextest`, `quarz test [--no-skip\|--all] [--doc]` | [`/blood/tools/quarz_nextest/`](/blood/tools/README.md), `quarz_test_runner` | **Landed (W19)** | Wired to `quarz_nextest.run_nextest_cli` with filtering, partitioning, retries, JUnit/JSON, plus `quarz_test_runner` transitive BLAKE3 skip cache & `--doc` doctests. |
| `cargo-tarpaulin` / `llvm-cov` | `quarz cov` / `quarz coverage` | [`/blood/tools/quarz_cov/`](/blood/tools/README.md) | **Landed (W19)** | Wired to `quarz_cov.run_cov_cli` (LCOV, Cobertura XML, `--fail-under` enforcement). |
| `miri` | `quarz miri` | [`/blood/tools/quarz_miri/`](/blood/tools/README.md) | **Landed (W19)** | Undefined-behavior / interpreter checking wired to `quarz_miri.run_miri_cli`. |
| `rustup` | `quarz toolchain` / `quarz rustup` | [`/blood/tools/quarz_toolchain/`](/blood/tools/README.md) | **Landed (W19)** | Toolchain management wired to `quarz_toolchain.run_toolchain_cli`. |
| `hyperfine` | `quarz bench <samples_file> [--json]`, `quarz bench-cmp`, `quarz bench-toolchain` | [`/blood/tools/quarz_bench_cmp/`](/blood/tools/README.md), [`/blood/utils/quarz_bench/`](/blood/utils/README.md), `quarz_fuzz_bench`, `quarz_perf_suite` | **Landed (W19)** | Numeric sample stats, toolchain microbenchmarks, and `quarz_bench_cmp.run_bench_cmp_cli`. |
| `tokei` / `scc` | `quarz loc` / `quarz stats` / `quarz tokei [--json] [--files] [--sort code\|lines\|files\|bytes]` | [`/blood/tools/quarz_loc/`](/blood/tools/README.md) | **Landed (W19)** | Streaming `.gitignore`-aware counter. `quarz loc --json`: `ripgrep` **`8.03 ms` (`4.74 MB`)**, `Alagaësia: World` **`13.82 ms` (`4.73 MB`)**. |
| `cargo-asm` / `cargo-show-asm` | `quarz asm` | *(W20)* | **In progress (W20)** | Planned Wave 20 addition. |
| `cargo-fix` | `quarz fix` | *(W20)* | **In progress (W20)** | Planned Wave 20 addition. |
| `cargo-semver-checks` | `quarz semver` | *(W20)* | **In progress (W20)** | Planned Wave 20 addition. |
| `cargo-flamegraph` / profiler | `quarz profile` | *(W20)* | **In progress (W20)** | Planned Wave 20 addition. |
| `cargo-msrv` | `quarz msrv` | *(W20)* | **In progress (W20)** | Planned Wave 20 addition. |
| `cargo-license` | `quarz license` | *(W20)* | **In progress (W20)** | Planned Wave 20 addition. |
| `cargo-release` | `quarz release` | *(W20)* | **In progress (W20)** | Planned Wave 20 addition. |

## Related Documents

- [`/docs/BENCHMARKS.md`](/docs/BENCHMARKS.md) — Quiet-host Wave 19 & Wave 18 H2H benchmark tables and historical Wave 15–17 baselines
- [`/docs/CLI.md`](/docs/CLI.md) — Complete `quarz-blood` CLI flag reference
- [`/docs/LSP.md`](/docs/LSP.md) — All **41** routed LSP 3.17 methods and editor setups
- [`/blood/BENCHMARKS.md`](/blood/BENCHMARKS.md) — Raw benchmark logs and reproduction commands
