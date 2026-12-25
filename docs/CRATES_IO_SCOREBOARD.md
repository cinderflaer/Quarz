# Quarz Crates.io Compilation Scoreboard (Wave 32 Unified)

Live timed scoreboard of `quarz` (`quarz 0.1.0 (pure blood v0.0.23)`, Wave 32 unified build) against 12 canonical + 18 extended real, unmodified crates.io crates using the pure-Blood runner at [blood/tools/quarz_crates_scoreboard/](/blood/tools/quarz_crates_scoreboard/).

- **Wave 32 Unified Build:** `feat/w32-unified` (**2,417/2,417** native tests, **918/918** live E2E, **0** lint findings, `14 MB` binary)
- **Flags:** `--check-rustfmt --verify-rustc` (+ `--extended` 18-crate Tier-4 preview: `CHECK 18/18`, `LINT 18/18`, `0 FMT_MISMATCH` across all 18 crates, **`NATIVE_BUILD 7/18`**, **`RUN_PARITY 7/18`**, `RUSTC_ORACLE 18/18`)
- **Bevy 0.19 Foundation Probe (Waves 0-3):** **`11/11` `quarz check` PASS**, **`10/11` `quarz build` `.rlib` PASS** (`294,123` LOC parsed across `bytemuck`, `fixedbitset`, `foldhash`, `glam`, `thiserror`, `hashbrown`, `bevy_ptr`, `bevy_platform`, `bevy_utils`, `bevy_math` into Unix `!<arch>` `.rlib` archives containing `.qmeta` export metadata + ELF64 `.o` symbol/`ret` stubs, not yet full compiled x86-64 function bodies; only Wave 3 `bevy_ecs` remaining with `parse_errors=43`).
- **Offline mode:** `false` (live sparse-index fetch + SHA-256 verification via `quarz_registry`)

## Wave 26 -> Wave 32 Progression (Canonical 12-Crate)

| Stage | Wave 26 | Wave 27 | Wave 28 | Wave 29 | Wave 30 | Wave 31 | Wave 32 Unified | Milestone |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| **FETCH** | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`18/18` extended) |
| **CHECK** | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`18/18` extended + `11/11` Bevy 0.19) |
| **LINT** | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`18/18` extended) |
| **FMT** | `10/12` | `10/12` | `10/12` | `10/12` | `10/12` | `10/12` | **`10/12`** | `0 FMT_MISMATCH` across all 18 crates |
| **NATIVE_BUILD** | `1/12` | `4/12` | `4/12` | `5/12` | `6/12` | `6/12` | **`6/12`** (`7/18` extended) | +`10/11` Bevy 0.19 Waves 0-2 `.rlib` (`.qmeta` + `.o` symbol/`ret` stubs) |
| **RUN_PARITY** | `1/12` | `4/12` | `4/12` | `4/12` | `6/12` | `6/12` | **`6/12`** (`7/18` extended) | `cfg-if`, `fnv`, `adler2`, `bitflags`, `unicode-ident`, `once_cell`, `byteorder` |
| **RUSTC_ORACLE** | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** (`18/18` extended) | 100% live `rustc 1.95.0` oracle |

## Head-to-Head Summary (Canonical `6/12` Full Green, Extended `7/18` Full Green)

- **Canonical 12-crate (`6` full-green builds):** `mean_build_speedup`: **`16.28x`** (`74 ms` vs `1,064 ms`), `mean_size_ratio`: **`80.00x`**.
- **Extended 18-crate (`7` full-green builds):** `mean_build_speedup`: **`14.32x`** (`118 ms` vs `1,311 ms`), `mean_size_ratio`: **`70.22x`**.

## Live Canonical 12-Crate Scoreboard (Wave 32)

| Crate | Version | Tier | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY | Build (Q/R ms) | Speedup | Bin (Q/R B) | Run (Q/R ms) | First Error |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| `cfg-if` | `1.0.0` | 1 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **6/134** | **22.3x** | **4616/545200** | 0/0 | `-` |
| `fnv` | `1.0.7` | 1 | PASS | PASS | PASS | UPSTREAM_UNFMT | **PASS** | **PASS** | **8/145** | **18.1x** | **5160/545880** | 0/0 | `--- lib.rs` |
| `itoa` | `1.0.15` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/176 | - | 0/556104 | 0/0 | `quarz-blood build: unknown path 'private::Sealed::write'` |
| `fastrand` | `2.3.0` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/203 | - | 0/557840 | 0/0 | `quarz-blood build: unknown function 'panic_empty_range'` |
| `adler2` | `2.0.0` | 1 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **10/167** | **16.7x** | **9152/557008** | 0/0 | `-` |
| `hex` | `0.4.3` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/283 | - | 0/579912 | 0/0 | `quarz-blood build: method call requires identifier receiver: self.inner.len` |
| `bitflags` | `2.9.0` | 2 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **18/250** | **13.9x** | **7200/546264** | 0/0 | `-` |
| `ryu` | `1.0.20` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/211 | - | 0/592728 | 0/0 | `quarz-blood build: unknown method 'f64::to_bits'` |
| `unicode-ident` | `1.0.18` | 2 | PASS | PASS | PASS | UPSTREAM_UNFMT | **PASS** | **PASS** | **21/158** | **7.5x** | **26960/559080** | 0/0 | `--- tests/tables/tables.rs` |
| `once_cell` | `1.21.3` | 2 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **11/210** | **19.1x** | **5600/552336** | 0/0 | `-` |
| `memchr` | `2.7.4` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/471 | - | 0/649712 | 0/0 | `quarz-blood build: parse error: expected \`;\` after \`let\` statement` |
| `serde` | `1.0.219` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/1803 | - | 0/561152 | 0/0 | `quarz-blood build: parse error: expected \`=>\` in match arm` |

## Extended 18-Crate Tier-4 Results (`--extended --check-rustfmt --verify-rustc`)

`FETCH 18/18` · `CHECK 18/18` (`6/6` Tier 4) · `LINT 18/18` (`6/6` Tier 4) · `FMT 16/18` (**`0 FMT_MISMATCH`** across all 18 crates!) · **`NATIVE_BUILD 7/18`** · **`RUN_PARITY 7/18`** · **`RUSTC_ORACLE 18/18`**.

| Crate | Version | Tier | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY | First Error |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| `byteorder` | `1.5.0` | 4 | PASS | PASS | PASS | PASS | **PASS** (`39/218 ms`, `5.6x`) | **PASS** | `-` |
| `smallvec` | `1.13.2` | 4 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: unknown path 'T::size'` |
| `log` | `0.4.22` | 4 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: parse error: expected field name, method, or \`await\` after \`.\`` |
| `semver` | `1.0.23` | 4 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: unknown method '::width'` |
| `base64` | `0.22.1` | 4 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: method call requires identifier receiver: GeneralPurpose::config(&self.engine).encode_padding` |
| `subtle` | `2.6.1` | 4 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: unknown field 'is_some' on struct ''` |

## Reproduction Command

```sh
# Canonical 12-crate scoreboard
quarz scoreboard --check-rustfmt --verify-rustc --cache-dir /tmp/quarz-scoreboard

# Extended 18-crate scoreboard (includes Tier 4)
quarz scoreboard --extended --check-rustfmt --verify-rustc --cache-dir /tmp/quarz-scoreboard

rm -rf /tmp/quarz-scoreboard
```
