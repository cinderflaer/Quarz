# Quarz Crates.io Compilation Scoreboard (Wave 26 Unified)

Live timed scoreboard of `/home/cinder/.local/bin/quarz` (`quarz 0.1.0 (pure blood v0.0.23)`, Wave 26 unified build) against 12 real, unmodified crates.io crates using the pure-Blood runner at [blood/tools/quarz_crates_scoreboard/](/blood/tools/quarz_crates_scoreboard/).

- **Wave 26 Unified Build:** `feat/w26-unified` (**2,148/2,148** native tests, **734/734** live E2E, **0** lint findings, `13 MB` binary)
- **Binary:** `/home/cinder/.local/bin/quarz` (`quarz 0.1.0 (pure blood v0.0.23)`)
- **Flags:** `--check-rustfmt --verify-rustc` (Scoreboard v2 timed: `RUSTC_ORACLE 12/12`, `FMT_MISMATCH 0`, live `Quarz` vs `rustc 1.95.0` compile ms / speedup / binary bytes / run ms)
- **Cache dir:** `/tmp/quarz-w26-scoreboard` (never `/home`; cleaned after capture)
- **Offline mode:** `false` (live sparse-index fetch + SHA-256 verification via `quarz_registry`)
- **Crates tested:** `12` (`6` Tier 1, `4` Tier 2, `2` Tier 3)

## Wave 24 -> Wave 25 -> Wave 26 Progression

| Stage | Wave 24 | Wave 25 | Wave 26 Unified | Milestone |
| --- | :---: | :---: | :---: | --- |
| **FETCH** | `12/12` | `12/12` | **`12/12`** | 100% |
| **CHECK** | `1/12` | `12/12` | **`12/12`** | 100% (`188/188` `.rs` files, `0` parse/borrow/lint errs) |
| **LINT** | `12/12` | `12/12` | **`12/12`** | 100% (300 Clippy rules) |
| **FMT** | `6/12` | `10/12` (`1 MISMATCH`) | **`10/12`** (**`0 FMT_MISMATCH`**, `2 UPSTREAM_UNFMT`) | **0 `FMT_MISMATCH` across all 12 crates!** |
| **NATIVE_BUILD** | `0/12` | `0/12` | **`1/12`** (`cfg-if 1.0.0`) | **First live unmodified crates.io native ELF64!** |
| **RUN_PARITY** | `0/12` | `0/12` | **`1/12`** (`cfg-if 1.0.0`) | **`23.2×` faster build (`6` vs `139 ms`), `118.1×` smaller (`4,616` vs `545,200 B`)!** |
| **RUSTC_ORACLE** | — | `3/12` | **`12/12`** | **100% live `rustc 1.95.0` oracle baseline!** |

## Summary by Tier (Wave 26)

| Tier | Total | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Tier 1 (no_std leaf) | 6 | 6/6 | **6/6** | 6/6 | **5/6** (1 `UPSTREAM_UNFMT`) | **1/6** | **1/6** |
| Tier 2 (pure-Rust std/data) | 4 | 4/4 | **4/4** | 4/4 | **3/4** (1 `UPSTREAM_UNFMT`) | 0/4 | 0/4 |
| Tier 3 (macro/build.rs) | 2 | 2/2 | **2/2** | 2/2 | **2/2** | 0/2 | 0/2 |
| **Total** | **12** | **12/12** | **12/12** | **12/12** | **10/12** | **1/12** | **1/12** |

## Live 12-Crate Scoreboard (Wave 26)

| Crate | Version | Tier | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY | Build (Q/R ms) | Speedup | Bin (Q/R B) | Run (Q/R ms) | First Error |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| `cfg-if` | `1.0.0` | 1 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **6/139** | **23.2x** | **4616/545200** | 0/0 | `-` |
| `fnv` | `1.0.7` | 1 | PASS | PASS | PASS | UPSTREAM_UNFMT | FAIL | SKIP | 0/147 | - | 0/545880 | 0/0 | `--- /tmp/quarz-w26-scoreboard/src/fnv-1.0.7/lib.rs` |
| `itoa` | `1.0.15` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/178 | - | 0/556104 | 0/0 | `quarz-blood build: macro expansion error: unclosed opening delimiter` |
| `fastrand` | `2.3.0` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/211 | - | 0/557840 | 0/0 | `quarz-blood build: parse error: expected item` |
| `adler2` | `2.0.0` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/163 | - | 0/557008 | 0/0 | `quarz-blood build: unsupported expression node kind` |
| `hex` | `0.4.3` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/294 | - | 0/579912 | 0/0 | `quarz-blood build: parse error: expected \`:\` after struct field name` |
| `bitflags` | `2.9.0` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/251 | - | 0/546264 | 0/0 | `quarz-blood build: macro_rules! parse error: metavariable '$Flag' is still repeating at this depth` |
| `ryu` | `1.0.20` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/218 | - | 0/592728 | 0/0 | `quarz-blood build: parse error: expected expression` |
| `unicode-ident` | `1.0.18` | 2 | PASS | PASS | PASS | UPSTREAM_UNFMT | FAIL | SKIP | 0/162 | - | 0/559080 | 0/0 | `--- /tmp/quarz-w26-scoreboard/src/unicode-ident-1.0.18/tests/tables/tables.rs` |
| `once_cell` | `1.21.3` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/215 | - | 0/552336 | 0/0 | `quarz-blood build: parse error: expected \`)\`` |
| `memchr` | `2.7.4` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/462 | - | 0/649712 | 0/0 | `quarz-blood build: parse error: expected type` |
| `serde` | `1.0.219` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/1849 | - | 0/561152 | 0/0 | `quarz-blood build: macro expansion error: no rule expected the tokens in macro 'seq_impl!'` |

## Exact Remaining `NATIVE_BUILD` `first_error` Diagnostics (Wave 27 Targets)

| Crate | Status | Exit | `native_build.first_error` |
| --- | :---: | :---: | --- |
| `cfg-if` `1.0.0` | **PASS** | 0 | *(none — `RUN_PARITY: PASS`)* |
| `fnv` `1.0.7` | FAIL | 1 | `quarz-blood build: unknown method 'FnvHasher::write_u8'` |
| `itoa` `1.0.15` | FAIL | 1 | `quarz-blood build: macro expansion error: unclosed opening delimiter` |
| `fastrand` `2.3.0` | FAIL | 1 | `quarz-blood build: parse error: expected item` |
| `adler2` `2.0.0` | FAIL | 1 | `quarz-blood build: unsupported expression node kind` |
| `hex` `0.4.3` | FAIL | 1 | `quarz-blood build: parse error: expected \`:\` after struct field name` |
| `bitflags` `2.9.0` | FAIL | 1 | `quarz-blood build: macro_rules! parse error: metavariable '$Flag' is still repeating at this depth` |
| `ryu` `1.0.20` | FAIL | 1 | `quarz-blood build: parse error: expected expression` |
| `unicode-ident` `1.0.18` | FAIL | 1 | `quarz-blood build: const/static 'ASCII_START' initializer is not a constant integer expression` |
| `once_cell` `1.21.3` | FAIL | 1 | `quarz-blood build: parse error: expected \`)\`` |
| `memchr` `2.7.4` | FAIL | 1 | `quarz-blood build: parse error: expected type` |
| `serde` `1.0.219` | FAIL | 1 | `quarz-blood build: macro expansion error: no rule expected the tokens in macro 'seq_impl!'` |

## Reproduction Command

```sh
# Markdown report (live fetch into /tmp, never /home)
/home/cinder/.local/bin/quarz scoreboard \
  --check-rustfmt --verify-rustc \
  --quarz /home/cinder/.local/bin/quarz \
  --cache-dir /tmp/quarz-w26-scoreboard

# RFC 8259 JSON report
/home/cinder/.local/bin/quarz scoreboard \
  --check-rustfmt --verify-rustc --json \
  --quarz /home/cinder/.local/bin/quarz \
  --cache-dir /tmp/quarz-w26-scoreboard

# Cleanup
rm -rf /tmp/quarz-w26-scoreboard
```
