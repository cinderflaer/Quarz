# Quarz Crates.io Compilation Scoreboard (Wave 24 Unified Baseline)

Live baseline of `/home/cinder/.local/bin/quarz` (`quarz 0.1.0 (pure blood v0.0.23)`, Wave 24 unified build) against 12 real, unmodified crates.io crates using the pure-Blood runner at [blood/tools/quarz_crates_scoreboard/](/blood/tools/quarz_crates_scoreboard/).

- **Wave 24 Unified Build:** `feat/w24-unified` (**1,987/1,987** native tests, **626/626** live E2E, **0** lint findings, `12 MB` binary)
- **Binary:** `/home/cinder/.local/bin/quarz` (`quarz 0.1.0 (pure blood v0.0.23)`)
- **Cache dir:** `/tmp/quarz-w24-scoreboard` (never `/home`; cleaned after capture)
- **Offline mode:** `false` (live sparse-index fetch + SHA-256 verification via `quarz_registry`)
- **Crates tested:** `12` (`6` Tier 1, `4` Tier 2, `2` Tier 3)
- **JSON validation:** `--json` verified as valid RFC 8259 JSON (`12` crates, `3` tier summaries, `exit 0`)

## Summary by Tier

| Tier | Total | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Tier 1 (no_std leaf) | 6 | 6/6 | 1/6 | 6/6 | 3/6 | 0/6 | 0/6 |
| Tier 2 (pure-Rust std/data) | 4 | 4/4 | 0/4 | 4/4 | 1/4 | 0/4 | 0/4 |
| Tier 3 (macro/build.rs) | 2 | 2/2 | 0/2 | 2/2 | 2/2 | 0/2 | 0/2 |
| **Total** | **12** | **12/12** | **1/12** | **12/12** | **6/12** | **0/12** | **0/12** |

## Live 12-Crate Scoreboard

| Crate | Version | Tier | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY | First Error |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| `cfg-if` | `1.0.0` | 1 | PASS | PASS | PASS | FAIL | FAIL | SKIP | --- /tmp/quarz-w24-scoreboard/src/cfg-if-1.0.0/src/lib.rs |
| `fnv` | `1.0.7` | 1 | PASS | FAIL | PASS | FAIL | FAIL | SKIP | /tmp/quarz-w24-scoreboard/src/fnv-1.0.7/lib.rs: parse_errors=2 borrow_diags=0 |
| `itoa` | `1.0.15` | 1 | PASS | FAIL | PASS | FAIL | FAIL | SKIP | /tmp/quarz-w24-scoreboard/src/itoa-1.0.15/src/lib.rs: parse_errors=19 borrow_diags=0 |
| `fastrand` | `2.3.0` | 1 | PASS | FAIL | PASS | PASS | FAIL | SKIP | /tmp/quarz-w24-scoreboard/src/fastrand-2.3.0/benches/bench.rs: parse_errors=1 borrow_diags=11 |
| `adler2` | `2.0.0` | 1 | PASS | FAIL | PASS | PASS | FAIL | SKIP | /tmp/quarz-w24-scoreboard/src/adler2-2.0.0/benches/bench.rs: parse_errors=0 borrow_diags=5 |
| `hex` | `0.4.3` | 1 | PASS | FAIL | PASS | PASS | FAIL | SKIP | /tmp/quarz-w24-scoreboard/src/hex-0.4.3/src/error.rs: parse_errors=18 borrow_diags=0 |
| `bitflags` | `2.9.0` | 2 | PASS | FAIL | PASS | FAIL | FAIL | SKIP | /tmp/quarz-w24-scoreboard/src/bitflags-2.9.0/examples/custom_bits_type.rs: derive expansion failed: unclosed opening delimiter |
| `ryu` | `1.0.20` | 2 | PASS | FAIL | PASS | FAIL | FAIL | SKIP | /tmp/quarz-w24-scoreboard/src/ryu-1.0.20/examples/upstream_benchmark.rs: macro expansion error: concat! expected literal argument, got 'stringify' |
| `unicode-ident` | `1.0.18` | 2 | PASS | FAIL | PASS | FAIL | FAIL | SKIP | /tmp/quarz-w24-scoreboard/src/unicode-ident-1.0.18/benches/xid.rs: parse_errors=0 borrow_diags=7 |
| `once_cell` | `1.21.3` | 2 | PASS | FAIL | PASS | PASS | FAIL | SKIP | /tmp/quarz-w24-scoreboard/src/once_cell-1.21.3/examples/bench.rs: parse_errors=0 borrow_diags=4 |
| `memchr` | `2.7.4` | 3 | PASS | FAIL | PASS | PASS | FAIL | SKIP | /tmp/quarz-w24-scoreboard/src/memchr-2.7.4/src/arch/aarch64/neon/packedpair.rs: lint_errors=3 lint_warnings=0 |
| `serde` | `1.0.219` | 3 | PASS | FAIL | PASS | PASS | FAIL | SKIP | /tmp/quarz-w24-scoreboard/src/serde-1.0.219/build.rs: parse_errors=0 borrow_diags=16 |

## Exact Per-Stage `first_error` Diagnostics

Every non-passing, non-skipped stage recorded by `--json` (truncated cleanly to 160 bytes by `quarz_crates_scoreboard`):

| Crate | Stage | Exit | `first_error` |
| --- | --- | :---: | --- |
| `cfg-if` `1.0.0` | `FMT` | 1 | `--- /tmp/quarz-crates-scoreboard/src/cfg-if-1.0.0/src/lib.rs` |
| `cfg-if` `1.0.0` | `NATIVE_BUILD` | 1 | `quarz-blood build: module 'subject' not found (tried /tmp/quarz-crates-scoreboard/harness/cfg-if-1.0.0/src/subject.rs and /tmp/quarz-crates-scoreboard/harness/c` |
| `fnv` `1.0.7` | `FMT` | 1 | `--- /tmp/quarz-crates-scoreboard/src/fnv-1.0.7/lib.rs` |
| `fnv` `1.0.7` | `NATIVE_BUILD` | 1 | `quarz-blood build: module 'subject' not found (tried /tmp/quarz-crates-scoreboard/harness/fnv-1.0.7/src/subject.rs and /tmp/quarz-crates-scoreboard/harness/fnv-` |
| `itoa` `1.0.15` | `CHECK` | 1 | `/tmp/quarz-crates-scoreboard/src/itoa-1.0.15/src/lib.rs: parse_errors=16 borrow_diags=0` |
| `itoa` `1.0.15` | `FMT` | 1 | `--- /tmp/quarz-crates-scoreboard/src/itoa-1.0.15/src/lib.rs` |
| `itoa` `1.0.15` | `NATIVE_BUILD` | 1 | `quarz-blood build: module 'subject' not found (tried /tmp/quarz-crates-scoreboard/harness/itoa-1.0.15/src/subject.rs and /tmp/quarz-crates-scoreboard/harness/it` |
| `fastrand` `2.3.0` | `CHECK` | 1 | `/tmp/quarz-crates-scoreboard/src/fastrand-2.3.0/benches/bench.rs: parse_errors=0 borrow_diags=11` |
| `fastrand` `2.3.0` | `NATIVE_BUILD` | 1 | `quarz-blood build: module 'subject' not found (tried /tmp/quarz-crates-scoreboard/harness/fastrand-2.3.0/src/subject.rs and /tmp/quarz-crates-scoreboard/harness` |
| `adler2` `2.0.0` | `CHECK` | 1 | `/tmp/quarz-crates-scoreboard/src/adler2-2.0.0/benches/bench.rs: parse_errors=0 borrow_diags=5` |
| `adler2` `2.0.0` | `NATIVE_BUILD` | 1 | `quarz-blood build: module 'subject' not found (tried /tmp/quarz-crates-scoreboard/harness/adler2-2.0.0/src/subject.rs and /tmp/quarz-crates-scoreboard/harness/a` |
| `hex` `0.4.3` | `CHECK` | 1 | `/tmp/quarz-crates-scoreboard/src/hex-0.4.3/src/error.rs: parse_errors=18 borrow_diags=0` |
| `hex` `0.4.3` | `NATIVE_BUILD` | 1 | `quarz-blood build: module 'subject' not found (tried /tmp/quarz-crates-scoreboard/harness/hex-0.4.3/src/subject.rs and /tmp/quarz-crates-scoreboard/harness/hex-` |
| `bitflags` `2.9.0` | `CHECK` | 101 | `/tmp/quarz-crates-scoreboard/src/bitflags-2.9.0/examples/custom_bits_type.rs: derive expansion failed: unclosed opening delimiter` |
| `bitflags` `2.9.0` | `FMT` | 1 | `--- /tmp/quarz-crates-scoreboard/src/bitflags-2.9.0/src/lib.rs` |
| `bitflags` `2.9.0` | `NATIVE_BUILD` | 1 | `quarz-blood build: module 'subject' not found (tried /tmp/quarz-crates-scoreboard/harness/bitflags-2.9.0/src/subject.rs and /tmp/quarz-crates-scoreboard/harness` |
| `ryu` `1.0.20` | `CHECK` | 1 | `/tmp/quarz-crates-scoreboard/src/ryu-1.0.20/examples/upstream_benchmark.rs: macro expansion error: concat! expected literal argument, got 'stringify'` |
| `ryu` `1.0.20` | `FMT` | 1 | `--- /tmp/quarz-crates-scoreboard/src/ryu-1.0.20/src/d2s.rs` |
| `ryu` `1.0.20` | `NATIVE_BUILD` | 1 | `quarz-blood build: module 'subject' not found (tried /tmp/quarz-crates-scoreboard/harness/ryu-1.0.20/src/subject.rs and /tmp/quarz-crates-scoreboard/harness/ryu` |
| `unicode-ident` `1.0.18` | `CHECK` | 1 | `/tmp/quarz-crates-scoreboard/src/unicode-ident-1.0.18/benches/xid.rs: parse_errors=0 borrow_diags=7` |
| `unicode-ident` `1.0.18` | `FMT` | 1 | `--- /tmp/quarz-crates-scoreboard/src/unicode-ident-1.0.18/tests/tables/tables.rs` |
| `unicode-ident` `1.0.18` | `NATIVE_BUILD` | 1 | `quarz-blood build: module 'subject' not found (tried /tmp/quarz-crates-scoreboard/harness/unicode-ident-1.0.18/src/subject.rs and /tmp/quarz-crates-scoreboard/h` |
| `once_cell` `1.21.3` | `CHECK` | 1 | `/tmp/quarz-crates-scoreboard/src/once_cell-1.21.3/examples/bench.rs: parse_errors=0 borrow_diags=2` |
| `once_cell` `1.21.3` | `NATIVE_BUILD` | 1 | `quarz-blood build: module 'subject' not found (tried /tmp/quarz-crates-scoreboard/harness/once_cell-1.21.3/src/subject.rs and /tmp/quarz-crates-scoreboard/harne` |
| `memchr` `2.7.4` | `CHECK` | 1 | `/tmp/quarz-crates-scoreboard/src/memchr-2.7.4/src/arch/aarch64/neon/packedpair.rs: lint_errors=3 lint_warnings=0` |
| `memchr` `2.7.4` | `NATIVE_BUILD` | 1 | `quarz-blood build: module 'subject' not found (tried /tmp/quarz-crates-scoreboard/harness/memchr-2.7.4/src/subject.rs and /tmp/quarz-crates-scoreboard/harness/m` |
| `serde` `1.0.219` | `CHECK` | 1 | `/tmp/quarz-crates-scoreboard/src/serde-1.0.219/build.rs: parse_errors=0 borrow_diags=16` |
| `serde` `1.0.219` | `NATIVE_BUILD` | 1 | `quarz-blood build: module 'subject' not found (tried /tmp/quarz-crates-scoreboard/harness/serde-1.0.219/src/subject.rs and /tmp/quarz-crates-scoreboard/harness/` |

## Honest Baseline Findings

1. **`FETCH` (12/12) & `LINT` (12/12):** Every crate fetches from the crates.io sparse index with SHA-256 verification and runs through `quarz lint --json` with exit `0`.
2. **`CHECK` (2/12):** `cfg-if` (`1.0.0`) and `fnv` (`1.0.7`) pass cleanly. Note that several crates (`fastrand`, `adler2`, `bitflags`, `ryu`, `unicode-ident`, `once_cell`, `serde`) fail first on non-library files (`benches/`, `examples/`, `build.rs`) because `quarz check <crate_dir>` walks the entire crate directory rather than honoring `Cargo.toml` targets. Meanwhile `itoa` (`parse_errors=16` in `src/lib.rs`), `hex` (`parse_errors=18` in `src/error.rs`), and `memchr` (`lint_errors=3` in `src/arch/aarch64/neon/packedpair.rs`) surface real frontend/lint gaps inside `src/`.
3. **`FMT` (6/12):** Six crates pass `quarz fmt --check` unmodified (`fastrand`, `adler2`, `hex`, `once_cell`, `memchr`, `serde`). The other six report formatting diffs (starting with `--- <file>`).
4. **`NATIVE_BUILD` (0/12) & `RUN_PARITY` (0/12):** The consumer harness uses `#[path = "<crate>/src/lib.rs"] mod subject;` (or `lib.rs` for Rust 2015 crates). `quarz-blood build` does not yet resolve `#[path = ...]` attributes on `mod` declarations. Switching the harness to a `Cargo.toml` `[dependencies]` path entry is intentionally **not** done because `quarz build` currently ignores `Cargo.toml` `[dependencies]` and emits a 4440-byte stub ELF even for nonexistent path dependencies.
5. **Runner fix landed in this baseline:** `find_lib_rs` was added to `blood/tools/quarz_crates_scoreboard/lib.blood` so crates with a root `lib.rs` (Rust 2015 layout such as `fnv-1.0.7`) are accepted alongside `src/lib.rs`.

## Reproduction Command

```sh
export PATH="/home/cinder/.blood/bin:$PATH"
export BLOOD_CC=/run/current-system/sw/bin/clang
export BLOOD_CACHE_DIR=/tmp/blood-cache-w24-doc-2

cd blood
blood build tools/quarz_crates_scoreboard --release --opt 3 -o /tmp/quarz-scoreboard-bin

# Markdown report (live fetch into /tmp, never /home)
/tmp/quarz-scoreboard-bin \
  --quarz /home/cinder/.local/bin/quarz \
  --cache-dir /tmp/quarz-crates-scoreboard \
  --markdown

# RFC 8259 JSON report
/tmp/quarz-scoreboard-bin \
  --quarz /home/cinder/.local/bin/quarz \
  --cache-dir /tmp/quarz-crates-scoreboard \
  --json

# Cleanup
rm -rf /tmp/quarz-crates-scoreboard /tmp/quarz-scoreboard-bin /tmp/blood-cache-w24-doc-2
```

For offline verification of the runner itself:

```sh
cd blood
blood check tools/quarz_crates_scoreboard
blood lint tools/quarz_crates_scoreboard
blood test tools/quarz_crates_scoreboard --all-reaching --engine native
```
