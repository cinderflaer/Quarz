# Quarz Crates.io Compilation Scoreboard (Wave 29 Unified)

Live timed scoreboard of `quarz` (`quarz 0.1.0 (pure blood v0.0.23)`, Wave 29 unified build) against 12 canonical + 18 extended real, unmodified crates.io crates using the pure-Blood runner at [blood/tools/quarz_crates_scoreboard/](/blood/tools/quarz_crates_scoreboard/).

- **Wave 29 Unified Build:** `feat/w29-unified` (**2,252/2,252** native tests, **918/918** live E2E, **0** lint findings, `13 MB` binary)
- **Flags:** `--check-rustfmt --verify-rustc` (+ `--extended` 18-crate Tier-4 preview: `CHECK 18/18`, `LINT 18/18`, `0 FMT_MISMATCH` across all 18 crates, `RUSTC_ORACLE 18/18`)
- **Offline mode:** `false` (live sparse-index fetch + SHA-256 verification via `quarz_registry`)

## Wave 24 -> Wave 29 Progression (Canonical 12-Crate)

| Stage | Wave 24 | Wave 25 | Wave 26 | Wave 27 | Wave 28 | Wave 29 Unified | Milestone |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| **FETCH** | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`18/18` extended) |
| **CHECK** | `1/12` | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (**`18/18` extended!**) |
| **LINT** | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (**`18/18` extended!**) |
| **FMT** | `6/12` | `10/12` | `10/12` | `10/12` | `10/12` | **`10/12`** | **`0 FMT_MISMATCH` across all 18 crates!** |
| **NATIVE_BUILD** | `0/12` | `0/12` | `1/12` | `4/12` | `4/12` | **`5/12`** (`6/18` extended!) | **`once_cell` + `byteorder` compile to ELF64!** |
| **RUN_PARITY** | `0/12` | `0/12` | `1/12` | `4/12` | `4/12` | **`4/12`** (`4/18` extended) | `cfg-if`, `fnv`, `adler2`, `unicode-ident` bit-exact |
| **RUSTC_ORACLE** | - | `3/12` | `12/12` | `12/12` | `12/12` | **`12/12`** (`18/18` extended) | 100% live `rustc 1.95.0` oracle |

## Head-to-Head Summary (Canonical `5/12` `NATIVE_BUILD`, Extended `6/18` `NATIVE_BUILD`)

- **Canonical 12-crate (`5` green builds):** `mean_build_speedup`: **`18.09x`** (`55 ms` vs `854 ms`), `mean_size_ratio`: **`82.95x`**.
- **Extended 18-crate (`6` green builds):** `mean_build_speedup`: **`16.78x`** (`80 ms` vs `1,034 ms`), `mean_size_ratio`: **`71.07x`**.

## Live Canonical 12-Crate Scoreboard (Wave 29)

| Crate | Version | Tier | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY | Build (Q/R ms) | Speedup | Bin (Q/R B) | Run (Q/R ms) | First Error |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| `cfg-if` | `1.0.0` | 1 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **6/136** | **22.7x** | **4616/545200** | 0/0 | `-` |
| `fnv` | `1.0.7` | 1 | PASS | PASS | PASS | UPSTREAM_UNFMT | **PASS** | **PASS** | **7/144** | **20.6x** | **5160/545880** | 0/0 | `--- lib.rs` |
| `itoa` | `1.0.15` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/186 | - | 0/556104 | 0/0 | `quarz-blood build: unknown path 'i128::MAX_STR_LEN'` |
| `fastrand` | `2.3.0` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/216 | - | 0/557840 | 0/0 | `quarz-blood build: unknown path 'core::f32::MANTISSA_DIGITS'` |
| `adler2` | `2.0.0` | 1 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **10/173** | **17.3x** | **9152/557008** | 0/0 | `-` |
| `hex` | `0.4.3` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/299 | - | 0/579912 | 0/0 | `quarz-blood build: unknown method '::iter'` |
| `bitflags` | `2.9.0` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/249 | - | 0/546264 | 0/0 | `quarz-blood build: missing \`fn main\` entrypoint` |
| `ryu` | `1.0.20` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/208 | - | 0/592728 | 0/0 | `quarz-blood build: unknown method '::is_nonfinite'` |
| `unicode-ident` | `1.0.18` | 2 | PASS | PASS | PASS | UPSTREAM_UNFMT | **PASS** | **PASS** | **22/187** | **8.5x** | **26960/559080** | 0/0 | `--- tests/tables/tables.rs` |
| `once_cell` | `1.21.3` | 2 | PASS | PASS | PASS | PASS | **PASS** | MISMATCH | **10/214** | **21.4x** | **5056/552336** | 61/0 | `exit code 139` |
| `memchr` | `2.7.4` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/464 | - | 0/649712 | 0/0 | `quarz-blood build: unknown path 'i64::Mask::first_offset'` |
| `serde` | `1.0.219` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/1832 | - | 0/561152 | 0/0 | `quarz-blood build: parse error: expected \`=>\` in match arm` |

## Extended 18-Crate Tier-4 Results (`--extended --check-rustfmt --verify-rustc`)

`FETCH 18/18` · `CHECK 18/18` (`6/6` Tier 4) · `LINT 18/18` (`6/6` Tier 4) · `FMT 16/18` (**`0 FMT_MISMATCH`** across all 18 crates!) · `NATIVE_BUILD 6/18` · `RUN_PARITY 4/18` · **`RUSTC_ORACLE 18/18`**.

| Crate | Version | Tier | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY | First Error |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| `byteorder` | `1.5.0` | 4 | PASS | PASS | PASS | PASS | **PASS** (`30/213 ms`, `7.1x`) | MISMATCH | `oracle mismatch` |
| `smallvec` | `1.13.2` | 4 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: parse error: expected \`;\` after \`let\` statement` |
| `log` | `0.4.22` | 4 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: unknown method '::serialize_unit_variant'` |
| `semver` | `1.0.23` | 4 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: parse error: expected \`{\`` |
| `base64` | `0.22.1` | 4 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: for loop requires a..b or a..=b range: bytes.chunks(CHUNK_SIZE)` |
| `subtle` | `2.6.1` | 4 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: unknown path 'core::ptr::read_volatile'` |

## Reproduction Command

```sh
# Canonical 12-crate scoreboard
quarz scoreboard --check-rustfmt --verify-rustc --cache-dir /tmp/quarz-scoreboard

# Extended 18-crate scoreboard (includes Tier 4)
quarz scoreboard --extended --check-rustfmt --verify-rustc --cache-dir /tmp/quarz-scoreboard

rm -rf /tmp/quarz-scoreboard
```
