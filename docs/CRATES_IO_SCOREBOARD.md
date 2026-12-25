# Quarz Crates.io Compilation Scoreboard (Wave 28 Unified)

Live timed scoreboard of `/home/cinder/.local/bin/quarz` (`quarz 0.1.0 (pure blood v0.0.23)`, Wave 28 unified build) against 12 canonical + 18 extended real, unmodified crates.io crates using the pure-Blood runner at [blood/tools/quarz_crates_scoreboard/](/blood/tools/quarz_crates_scoreboard/).

- **Wave 28 Unified Build:** `feat/w28-unified` (**2,216/2,216** native tests, **854/854** live E2E, **0** lint findings, `13 MB` binary)
- **Binary:** `/home/cinder/.local/bin/quarz` (`quarz 0.1.0 (pure blood v0.0.23)`)
- **Flags:** `--check-rustfmt --verify-rustc` (+ `--extended` 18-crate Tier-4 preview: `RUSTC_ORACLE 18/18`, canonical `FMT_MISMATCH 0`)
- **Cache dir:** `/tmp/quarz-w28-scoreboard` (never `/home`; cleaned after capture)
- **Offline mode:** `false` (live sparse-index fetch + SHA-256 verification via `quarz_registry`)

## Wave 24 -> Wave 25 -> Wave 26 -> Wave 27 -> Wave 28 Progression (Canonical 12-Crate)

| Stage | Wave 24 | Wave 25 | Wave 26 | Wave 27 | Wave 28 Unified | Milestone |
| --- | :---: | :---: | :---: | :---: | :---: | --- |
| **FETCH** | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% |
| **CHECK** | `1/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`17/18` on `--extended`) |
| **LINT** | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`18/18` on `--extended`, `125.7 MB/s`) |
| **FMT** | `6/12` | `10/12` | `10/12` | `10/12` | **`10/12`** (**`0 FMT_MISMATCH`**, `2 UPSTREAM_UNFMT`) | `0` canonical mismatches (`15/18` on `--extended`) |
| **NATIVE_BUILD** | `0/12` | `0/12` | `1/12` | `4/12` | **`4/12`** (`cfg-if`, `fnv`, `adler2`, `unicode-ident`) | **`42 ms` vs `615 ms` `rustc` (`17.62×` mean speedup!)** |
| **RUN_PARITY** | `0/12` | `0/12` | `1/12` | `4/12` | **`4/12`** (`cfg-if`, `fnv`, `adler2`, `unicode-ident`) | **100% bit-exact (`76.38×` mean smaller!)** |
| **RUSTC_ORACLE** | — | `3/12` | `12/12` | `12/12` | **`12/12`** (`18/18` on `--extended`!) | 100% live `rustc 1.95.0` oracle |

## Head-to-Head Summary (4 Green Unmodified Crates.io Crates vs `rustc 1.95.0`)

- `green_count`: **`4`** (`cfg-if 1.0.0`, `fnv 1.0.7`, `adler2 2.0.0`, `unicode-ident 1.0.18`)
- `mean_build_speedup`: **`17.62x`** (`23.0x` `cfg-if`, `20.6x` `fnv`, `18.7x` `adler2`, `8.3x` `unicode-ident`)
- `mean_size_ratio`: **`76.38x`** (`4,616 B` / `5,160 B` / `9,152 B` / `26,960 B` vs `545–559 KB` `rustc`)
- `total_quarz_build_ms`: **`42 ms`** vs `total_rustc_build_ms`: **`615 ms`**

## Live Canonical 12-Crate Scoreboard (Wave 28)

| Crate | Version | Tier | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY | Build (Q/R ms) | Speedup | Bin (Q/R B) | Run (Q/R ms) | First Error |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| `cfg-if` | `1.0.0` | 1 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **6/138** | **23.0x** | **4616/545200** | 0/0 | `-` |
| `fnv` | `1.0.7` | 1 | PASS | PASS | PASS | UPSTREAM_UNFMT | **PASS** | **PASS** | **7/144** | **20.6x** | **5160/545880** | 0/0 | `--- /tmp/quarz-w28-scoreboard/src/fnv-1.0.7/lib.rs` |
| `itoa` | `1.0.15` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/180 | - | 0/556104 | 0/0 | `quarz-blood build: const/static 'DEC_DIGITS_LUT' initializer is not a constant integer expression` |
| `fastrand` | `2.3.0` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/213 | - | 0/557840 | 0/0 | `quarz-blood build: parse error: expected \`=>\` in match arm` |
| `adler2` | `2.0.0` | 1 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **9/168** | **18.7x** | **9152/557008** | 0/0 | `-` |
| `hex` | `0.4.3` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/296 | - | 0/579912 | 0/0 | `quarz-blood build: const/static 'HEX_CHARS_LOWER' initializer is not a constant integer expression` |
| `bitflags` | `2.9.0` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/261 | - | 0/546264 | 0/0 | `quarz-blood build: unknown struct 'Field0'` |
| `ryu` | `1.0.20` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/223 | - | 0/592728 | 0/0 | `quarz-blood build: const/static 'DOUBLE_POW5_INV_SPLIT' initializer is not a constant integer expression` |
| `unicode-ident` | `1.0.18` | 2 | PASS | PASS | PASS | UPSTREAM_UNFMT | **PASS** | **PASS** | **20/165** | **8.3x** | **26960/559080** | 0/0 | `--- /tmp/quarz-w28-scoreboard/src/unicode-ident-1.0.18/tests/tables/tables.rs` |
| `once_cell` | `1.21.3` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/215 | - | 0/552336 | 0/0 | `quarz-blood build: parse error: unclosed generic parameter list` |
| `memchr` | `2.7.4` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/467 | - | 0/649712 | 0/0 | `quarz-blood build: unknown path 'i64::splat'` |
| `serde` | `1.0.219` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/1833 | - | 0/561152 | 0/0 | `quarz-blood build: parse error: expected type alias name` |

## Extended 18-Crate Tier-4 Preview (`--extended --check-rustfmt --verify-rustc`)

`FETCH 18/18` · `CHECK 17/18` (`5/6` Tier 4) · `LINT 18/18` (`6/6` Tier 4) · `FMT 15/18` (`5/6` Tier 4, `1 FMT_MISMATCH` on `base64`) · `NATIVE_BUILD 4/18` · `RUN_PARITY 4/18` · **`RUSTC_ORACLE 18/18`**.

| Crate | Version | Tier | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | First Error |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| `byteorder` | `1.5.0` | 4 | PASS | PASS | PASS | PASS | FAIL | `quarz-blood build: unknown function 'size_of::<&mut[i8]>'` |
| `smallvec` | `1.13.2` | 4 | PASS | FAIL | PASS | PASS | FAIL | `src/specialization.rs: parse_errors=1 borrow_diags=0` |
| `log` | `0.4.22` | 4 | PASS | PASS | PASS | PASS | FAIL | `quarz-blood build: const/static 'LOG_LEVEL_NAMES' initializer is not a constant integer expression` |
| `semver` | `1.0.23` | 4 | PASS | PASS | PASS | PASS | FAIL | `quarz-blood build: parse error: expected pattern` |
| `base64` | `0.22.1` | 4 | PASS | PASS | PASS | FMT_MISMATCH | FAIL | `--- src/engine/general_purpose/decode.rs` |
| `subtle` | `2.6.1` | 4 | PASS | PASS | PASS | PASS | FAIL | `quarz-blood build: parse error: expected type` |

## Reproduction Command

```sh
# Canonical 12-crate scoreboard
/home/cinder/.local/bin/quarz scoreboard \
  --check-rustfmt --verify-rustc \
  --quarz /home/cinder/.local/bin/quarz \
  --cache-dir /tmp/quarz-w28-scoreboard

# Extended 18-crate scoreboard (includes Tier 4)
/home/cinder/.local/bin/quarz scoreboard \
  --extended --check-rustfmt --verify-rustc \
  --quarz /home/cinder/.local/bin/quarz \
  --cache-dir /tmp/quarz-w28-scoreboard

rm -rf /tmp/quarz-w28-scoreboard
```
