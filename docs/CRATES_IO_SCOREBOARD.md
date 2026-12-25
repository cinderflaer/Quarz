# Quarz Crates.io Compilation Scoreboard (Wave 27 Unified)

Live timed scoreboard of `/home/cinder/.local/bin/quarz` (`quarz 0.1.0 (pure blood v0.0.23)`, Wave 27 unified build) against 12 real, unmodified crates.io crates using the pure-Blood runner at [blood/tools/quarz_crates_scoreboard/](/blood/tools/quarz_crates_scoreboard/).

- **Wave 27 Unified Build:** `feat/w27-unified` (**2,185/2,185** native tests, **790/790** live E2E, **0** lint findings, `13 MB` binary)
- **Binary:** `/home/cinder/.local/bin/quarz` (`quarz 0.1.0 (pure blood v0.0.23)`)
- **Flags:** `--check-rustfmt --verify-rustc` (Scoreboard v2 timed + `--only`/`--tier` filters + `HeadToHeadSummary`: `RUSTC_ORACLE 12/12`, `FMT_MISMATCH 0`)
- **Cache dir:** `/tmp/quarz-w27-scoreboard` (never `/home`; cleaned after capture)
- **Offline mode:** `false` (live sparse-index fetch + SHA-256 verification via `quarz_registry`)
- **Crates tested:** `12` (`6` Tier 1, `4` Tier 2, `2` Tier 3)

## Wave 24 -> Wave 25 -> Wave 26 -> Wave 27 Progression

| Stage | Wave 24 | Wave 25 | Wave 26 | Wave 27 Unified | Milestone |
| --- | :---: | :---: | :---: | :---: | --- |
| **FETCH** | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% |
| **CHECK** | `1/12` | `12/12` | `12/12` | **`12/12`** | 100% (`188/188` `.rs` files, `0` parse/borrow/lint errs) |
| **LINT** | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (300 Clippy rules, `128.4 MB/s`) |
| **FMT** | `6/12` | `10/12` (`1 MISMATCH`) | `10/12` (`0 MISMATCH`) | **`10/12`** (**`0 FMT_MISMATCH`**, `2 UPSTREAM_UNFMT`) | 0 `FMT_MISMATCH` across all 12 crates |
| **NATIVE_BUILD** | `0/12` | `0/12` | `1/12` | **`4/12`** (`cfg-if`, `fnv`, `adler2`, `unicode-ident`) | **4/12 live native ELF64 (incl. Tier-2 `unicode-ident`!)** |
| **RUN_PARITY** | `0/12` | `0/12` | `1/12` | **`4/12`** (`cfg-if`, `fnv`, `adler2`, `unicode-ident`) | **`16.30×` mean speedup (`49` vs `603 ms`), `76.38×` smaller!** |
| **RUSTC_ORACLE** | — | `3/12` | `12/12` | **`12/12`** | 100% live `rustc 1.95.0` oracle baseline |

## Head-to-Head Summary (4 Green Unmodified Crates.io Crates vs `rustc 1.95.0`)

- `green_count`: **`4`** (`cfg-if 1.0.0`, `fnv 1.0.7`, `adler2 2.0.0`, `unicode-ident 1.0.18`)
- `mean_build_speedup`: **`16.30x`** (`22.7x` `cfg-if`, `18.4x` `fnv`, `18.1x` `adler2`, `6.0x` `unicode-ident`)
- `mean_size_ratio`: **`76.38x`** (`4,616 B` / `5,160 B` / `9,152 B` / `26,960 B` vs `545–559 KB` `rustc`)
- `total_quarz_build_ms`: **`49 ms`** vs `total_rustc_build_ms`: **`603 ms`**

## Summary by Tier (Wave 27)

| Tier | Total | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Tier 1 (no_std leaf) | 6 | 6/6 | **6/6** | 6/6 | **5/6** (1 `UPSTREAM_UNFMT`) | **3/6** | **3/6** |
| Tier 2 (pure-Rust std/data) | 4 | 4/4 | **4/4** | 4/4 | **3/4** (1 `UPSTREAM_UNFMT`) | **1/4** | **1/4** |
| Tier 3 (macro/build.rs) | 2 | 2/2 | **2/2** | 2/2 | **2/2** | 0/2 | 0/2 |
| **Total** | **12** | **12/12** | **12/12** | **12/12** | **10/12** | **4/12** | **4/12** |

## Live 12-Crate Scoreboard (Wave 27)

| Crate | Version | Tier | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY | Build (Q/R ms) | Speedup | Bin (Q/R B) | Run (Q/R ms) | First Error |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| `cfg-if` | `1.0.0` | 1 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **6/136** | **22.7x** | **4616/545200** | 0/0 | `-` |
| `fnv` | `1.0.7` | 1 | PASS | PASS | PASS | UPSTREAM_UNFMT | **PASS** | **PASS** | **8/147** | **18.4x** | **5160/545880** | 0/0 | `--- /tmp/quarz-w27-scoreboard/src/fnv-1.0.7/lib.rs` |
| `itoa` | `1.0.15` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/178 | - | 0/556104 | 0/0 | `quarz-blood build: parse error: expected type` |
| `fastrand` | `2.3.0` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/207 | - | 0/557840 | 0/0 | `quarz-blood build: parse error: expected \`=>\` in match arm` |
| `adler2` | `2.0.0` | 1 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **9/163** | **18.1x** | **9152/557008** | 0/0 | `-` |
| `hex` | `0.4.3` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/284 | - | 0/579912 | 0/0 | `quarz-blood build: parse error: expected \`=>\` in match arm` |
| `bitflags` | `2.9.0` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/248 | - | 0/546264 | 0/0 | `quarz-blood build: unknown path 'IterNames::new'` |
| `ryu` | `1.0.20` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/212 | - | 0/592728 | 0/0 | `quarz-blood build: parse error: expected expression` |
| `unicode-ident` | `1.0.18` | 2 | PASS | PASS | PASS | UPSTREAM_UNFMT | **PASS** | **PASS** | **26/157** | **6.0x** | **26960/559080** | 0/0 | `--- /tmp/quarz-w27-scoreboard/src/unicode-ident-1.0.18/tests/tables/tables.rs` |
| `once_cell` | `1.21.3` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/209 | - | 0/552336 | 0/0 | `quarz-blood build: parse error: expected \`)\`` |
| `memchr` | `2.7.4` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/455 | - | 0/649712 | 0/0 | `quarz-blood build: parse error: expected type` |
| `serde` | `1.0.219` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/1811 | - | 0/561152 | 0/0 | `quarz-blood build: parse error: expected type` |

## Exact Remaining `NATIVE_BUILD` `first_error` Diagnostics (Wave 28 Targets)

| Crate | Status | Exit | `native_build.first_error` |
| --- | :---: | :---: | --- |
| `cfg-if` `1.0.0` | **PASS** | 0 | *(none — `RUN_PARITY: PASS`)* |
| `fnv` `1.0.7` | **PASS** | 0 | *(none — `RUN_PARITY: PASS`)* |
| `adler2` `2.0.0` | **PASS** | 0 | *(none — `RUN_PARITY: PASS`)* |
| `unicode-ident` `1.0.18` | **PASS** | 0 | *(none — `RUN_PARITY: PASS`)* |
| `itoa` `1.0.15` | FAIL | 1 | `quarz-blood build: parse error: expected type` |
| `fastrand` `2.3.0` | FAIL | 1 | `quarz-blood build: parse error: expected \`=>\` in match arm` |
| `hex` `0.4.3` | FAIL | 1 | `quarz-blood build: parse error: expected \`=>\` in match arm` |
| `bitflags` `2.9.0` | FAIL | 1 | `quarz-blood build: unknown path 'IterNames::new'` |
| `ryu` `1.0.20` | FAIL | 1 | `quarz-blood build: parse error: expected expression` |
| `once_cell` `1.21.3` | FAIL | 1 | `quarz-blood build: parse error: expected \`)\`` |
| `memchr` `2.7.4` | FAIL | 1 | `quarz-blood build: parse error: expected type` |
| `serde` `1.0.219` | FAIL | 1 | `quarz-blood build: parse error: expected type` |

## Reproduction Command

```sh
# Markdown report (live fetch into /tmp, never /home)
/home/cinder/.local/bin/quarz scoreboard \
  --check-rustfmt --verify-rustc \
  --quarz /home/cinder/.local/bin/quarz \
  --cache-dir /tmp/quarz-w27-scoreboard

# RFC 8259 JSON report
/home/cinder/.local/bin/quarz scoreboard \
  --check-rustfmt --verify-rustc --json \
  --quarz /home/cinder/.local/bin/quarz \
  --cache-dir /tmp/quarz-w27-scoreboard

# Cleanup
rm -rf /tmp/quarz-w27-scoreboard
```
