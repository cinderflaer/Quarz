# Quarz Crates.io Compilation Scoreboard (Wave 25 Unified)

Live scoreboard of `/home/cinder/.local/bin/quarz` (`quarz 0.1.0 (pure blood v0.0.23)`, Wave 25 unified build) against 12 real, unmodified crates.io crates using the pure-Blood runner at [blood/tools/quarz_crates_scoreboard/](/blood/tools/quarz_crates_scoreboard/).

- **Wave 25 Unified Build:** `feat/w25-unified` (**2,073/2,073** native tests, **678/678** live E2E, **0** lint findings, `12 MB` binary)
- **Binary:** `/home/cinder/.local/bin/quarz` (`quarz 0.1.0 (pure blood v0.0.23)`)
- **Flags:** `--check-rustfmt --verify-rustc` (Scoreboard v2: distinguishes `UPSTREAM_UNFMT` from `FMT_MISMATCH`, and checks `rustc` oracle baseline)
- **Cache dir:** `/tmp/quarz-w25-scoreboard` (never `/home`; cleaned after capture)
- **Offline mode:** `false` (live sparse-index fetch + SHA-256 verification via `quarz_registry`)
- **Crates tested:** `12` (`6` Tier 1, `4` Tier 2, `2` Tier 3)

## Wave 24 -> Wave 25 Progression

| Stage | Wave 24 Baseline | Wave 25 Unified | Delta |
| --- | :---: | :---: | --- |
| **FETCH** | `12/12` | **`12/12`** | `100%` |
| **CHECK** | `1/12` (`cfg-if`) | **`12/12`** (ALL 12 crates!) | **`+11` (`100%`!)** |
| **LINT** | `12/12` | **`12/12`** | `100%` (300 Clippy rules) |
| **FMT** | `6/12` | **`10/12`** (`+1 UPSTREAM_UNFMT` on `fnv`, only `1 FMT_MISMATCH`) | **`+4` (`11/12` rustfmt-agreeing!)** |
| **NATIVE_BUILD** | `0/12` | `0/12` | Cleared `#[path = ...]` blocker on 12/12 crates |
| **RUN_PARITY** | `0/12` | `0/12` (`SKIP`) | Pending `NATIVE_BUILD` |

## Summary by Tier (Wave 25)

| Tier | Total | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Tier 1 (no_std leaf) | 6 | 6/6 | **6/6** | 6/6 | **5/6** (1 `UPSTREAM_UNFMT`) | 0/6 | 0/6 |
| Tier 2 (pure-Rust std/data) | 4 | 4/4 | **4/4** | 4/4 | **3/4** (1 `FMT_MISMATCH`) | 0/4 | 0/4 |
| Tier 3 (macro/build.rs) | 2 | 2/2 | **2/2** | 2/2 | **2/2** | 0/2 | 0/2 |
| **Total** | **12** | **12/12** | **12/12** | **12/12** | **10/12** | **0/12** | **0/12** |

## Live 12-Crate Scoreboard (Wave 25)

| Crate | Version | Tier | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY | First Error |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| `cfg-if` | `1.0.0` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: missing \`fn main\` entrypoint` |
| `fnv` | `1.0.7` | 1 | PASS | PASS | PASS | UPSTREAM_UNFMT | FAIL | SKIP | `--- /tmp/quarz-w25-scoreboard/src/fnv-1.0.7/lib.rs` |
| `itoa` | `1.0.15` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: parse error: expected item` |
| `fastrand` | `2.3.0` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: parse error: expected item` |
| `adler2` | `2.0.0` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: parse error: expected item` |
| `hex` | `0.4.3` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: parse error: expected item` |
| `bitflags` | `2.9.0` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | `blood trap: utf8_boundary in quarz_blood_driver:quarz_blood_driver.strip_loaded_mod_prefixes at quarz_blood_driver/mod_loader.blood:171` |
| `ryu` | `1.0.20` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: parse error: expected item` |
| `unicode-ident` | `1.0.18` | 2 | PASS | PASS | PASS | FMT_MISMATCH | FAIL | SKIP | `--- /tmp/quarz-w25-scoreboard/src/unicode-ident-1.0.18/tests/tables/tables.rs` |
| `once_cell` | `1.21.3` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: parse error: expected item` |
| `memchr` | `2.7.4` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: parse error: expected type` |
| `serde` | `1.0.219` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: macro expansion error: no rule expected the tokens in macro 'forward_to_deserialize_any!'` |

## Exact Remaining `first_error` Diagnostics (Wave 26 Targets)

| Crate | Stage | Exit | `first_error` |
| --- | --- | :---: | --- |
| `cfg-if` `1.0.0` | `NATIVE_BUILD` | 1 | `quarz-blood build: missing \`fn main\` entrypoint` |
| `fnv` `1.0.7` | `FMT` | 1 | `--- /tmp/quarz-w25-scoreboard/src/fnv-1.0.7/lib.rs` (`UPSTREAM_UNFMT`) |
| `fnv` `1.0.7` | `NATIVE_BUILD` | 1 | `quarz-blood build: parse error: expected item` |
| `itoa` `1.0.15` | `NATIVE_BUILD` | 1 | `quarz-blood build: parse error: expected item` |
| `fastrand` `2.3.0` | `NATIVE_BUILD` | 1 | `quarz-blood build: parse error: expected item` |
| `adler2` `2.0.0` | `NATIVE_BUILD` | 1 | `quarz-blood build: parse error: expected item` |
| `hex` `0.4.3` | `NATIVE_BUILD` | 1 | `quarz-blood build: parse error: expected item` |
| `bitflags` `2.9.0` | `NATIVE_BUILD` | 101 | `blood trap: utf8_boundary in quarz_blood_driver:quarz_blood_driver.strip_loaded_mod_prefixes at quarz_blood_driver/mod_loader.blood:171` |
| `ryu` `1.0.20` | `NATIVE_BUILD` | 1 | `quarz-blood build: parse error: expected item` |
| `unicode-ident` `1.0.18` | `FMT` | 1 | `--- /tmp/quarz-w25-scoreboard/src/unicode-ident-1.0.18/tests/tables/tables.rs` (`FMT_MISMATCH`) |
| `unicode-ident` `1.0.18` | `NATIVE_BUILD` | 1 | `quarz-blood build: parse error: expected type` |
| `once_cell` `1.21.3` | `NATIVE_BUILD` | 1 | `quarz-blood build: parse error: expected item` |
| `memchr` `2.7.4` | `NATIVE_BUILD` | 1 | `quarz-blood build: parse error: expected type` |
| `serde` `1.0.219` | `NATIVE_BUILD` | 1 | `quarz-blood build: macro expansion error: no rule expected the tokens in macro 'forward_to_deserialize_any!'` |

## Reproduction Command

```sh
# Markdown report (live fetch into /tmp, never /home)
/home/cinder/.local/bin/quarz scoreboard \
  --check-rustfmt --verify-rustc \
  --quarz /home/cinder/.local/bin/quarz \
  --cache-dir /tmp/quarz-w25-scoreboard

# RFC 8259 JSON report
/home/cinder/.local/bin/quarz scoreboard \
  --check-rustfmt --verify-rustc --json \
  --quarz /home/cinder/.local/bin/quarz \
  --cache-dir /tmp/quarz-w25-scoreboard

# Cleanup
rm -rf /tmp/quarz-w25-scoreboard
```
