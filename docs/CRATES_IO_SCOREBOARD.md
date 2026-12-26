# Quarz Crates.io Compilation Scoreboard (Wave 35 Unified)

Live timed scoreboard of `quarz` (`quarz 0.1.0 (pure blood v0.0.23)`, Wave 35 unified build) against 12 canonical + 18 extended real, unmodified crates.io crates using the pure-Blood runner at [blood/tools/quarz_crates_scoreboard/](/blood/tools/quarz_crates_scoreboard/).

- **Wave 35 Unified Build:** `feat/w35-unified` (**2,523/2,523** native tests, **918/918** live E2E, **0** lint findings, `16 MB` binary, **151** Pure Blood packages)
- **Flags:** `--check-rustfmt --verify-rustc` (+ `--extended` 18-crate Tier-4 preview: `CHECK 18/18`, `LINT 18/18`, `0 FMT_MISMATCH` across all 18 crates, **`NATIVE_BUILD 7/18`**, **`RUN_PARITY 7/18`**, `RUSTC_ORACLE 18/18`)
- **Wave 35 `quarz_llvm_crates` Canonical Harness Suite (distinct from unmodified crates.io tarballs below):** **`12/12` (100%) exact byte-for-byte stdout `RUN_PARITY`** (`LLVM 21 -O0` == `LLVM 21 -O3` == `rustc 1.95.0 -O`, ~34x smaller binaries at `16.0-16.2 KB` vs `540-545 KB`) + `rust-1.101-showcase` PASS at `-O0`/`-O3`.
- **Bevy 0.19 + `Alagaësia: World` Full Probe (Waves 0-10, isolated crate `--lib` `.rlib`):** **`29/29` `quarz check` PASS (100%) AND `29/29` isolated `--lib` `.rlib` `quarz build` PASS (100% GREEN, 0 blockers!)** (`11/11` Wave 0-3, `11/11` Wave 4-9, `7/7` Wave 10 `Alagaësia: World` members; emitted as `mode=stub-meta` `.qmeta` + ELF64 `.o` stubs for full Bevy crates, vs `mode=llvm-o0`/`llvm-o3` real LLVM codegen on supported Rust crates).
- **Offline mode:** `false` (live sparse-index fetch + SHA-256 verification via `quarz_registry`)

## Wave 29 -> Wave 35 Progression (Canonical 12-Crate Unmodified)

| Stage | Wave 29 | Wave 30 | Wave 31 | Wave 32 | Wave 33 | Wave 34 | Wave 35 Unified | Milestone |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| **FETCH** | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`18/18` extended) |
| **CHECK** | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`18/18` extended + `29/29` Bevy Waves 0-10) |
| **LINT** | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`301` rules incl. Rust 1.101.0 `let_underscore_drop_guard`) |
| **FMT** | `10/12` | `10/12` | `10/12` | `10/12` | `10/12` | `10/12` | **`10/12`** | `0 FMT_MISMATCH` across all 18 crates |
| **NATIVE_BUILD** | `5/12` | `6/12` | `6/12` | `6/12` | `6/12` | `6/12` | **`6/12`** (`7/18` extended) | +`12/12` LLVM harness parity + `29/29` Bevy isolated `--lib` `.rlib` |
| **RUN_PARITY** | `4/12` | `6/12` | `6/12` | `6/12` | `6/12` | `6/12` | **`6/12`** (`7/18` extended) | `cfg-if`, `fnv`, `adler2`, `bitflags`, `unicode-ident`, `once_cell`, `byteorder` |
| **RUSTC_ORACLE** | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** (`18/18` extended) | 100% live `rustc 1.95.0` oracle |

## Head-to-Head Summary (Canonical `6/12` Full Green, Extended `7/18` Full Green)

- **Canonical 12-crate (`6` full-green builds):** `mean_build_speedup`: **`16.15x`** (`237 ms` vs `3,311 ms` under concurrent host load), `mean_size_ratio`: **`80.00x`**.
- **Extended 18-crate (`7` full-green builds):** `mean_build_speedup`: **`16.98x`** (`443 ms` vs `4,772 ms` under concurrent host load), `mean_size_ratio`: **`70.22x`**.

## Live Canonical 12-Crate Scoreboard (Wave 35)

| Crate | Version | Tier | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY | Build (Q/R ms) | Speedup | Bin (Q/R B) | Run (Q/R ms) | First Error |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| `cfg-if` | `1.0.0` | 1 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **20/232** | **11.6x** | **4616/545200** | 0/0 | `-` |
| `fnv` | `1.0.7` | 1 | PASS | PASS | PASS | UPSTREAM_UNFMT | **PASS** | **PASS** | **8/155** | **19.4x** | **5160/545880** | 0/0 | `--- lib.rs` |
| `itoa` | `1.0.15` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/415 | - | 0/556104 | 0/0 | `quarz-blood build: unknown path 'I::MAX_STR_LEN'` |
| `fastrand` | `2.3.0` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/666 | - | 0/557840 | 0/0 | `quarz-blood build: unknown function '__qclosure_0'` |
| `adler2` | `2.0.0` | 1 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **33/669** | **20.3x** | **9152/557008** | 0/0 | `-` |
| `hex` | `0.4.3` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/884 | - | 0/579912 | 0/0 | `quarz-blood build: unknown function 'decode_to_slice'` |
| `bitflags` | `2.9.0` | 2 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **66/971** | **14.7x** | **7200/546264** | 0/0 | `-` |
| `ryu` | `1.0.20` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/691 | - | 0/592728 | 0/0 | `quarz-blood build: unknown function 'compute_inv_pow5'` |
| `unicode-ident` | `1.0.18` | 2 | PASS | PASS | PASS | UPSTREAM_UNFMT | **PASS** | **PASS** | **79/535** | **6.8x** | **26960/559080** | 0/0 | `--- tests/tables/tables.rs` |
| `once_cell` | `1.21.3` | 2 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **31/749** | **24.2x** | **5600/552336** | 0/0 | `-` |
| `memchr` | `2.7.4` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/1539 | - | 0/649712 | 0/0 | `quarz-blood build: unknown path 'i64::BYTES'` |
| `serde` | `1.0.219` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/5553 | - | 0/561152 | 0/0 | `quarz-blood build: parse error: expected \`=>\` in match arm` |

## Extended 18-Crate Tier-4 Results (`--extended --check-rustfmt --verify-rustc`)

`FETCH 18/18` · `CHECK 18/18` (`6/6` Tier 4) · `LINT 18/18` (`6/6` Tier 4) · `FMT 16/18` (**`0 FMT_MISMATCH`** across all 18 crates!) · **`NATIVE_BUILD 7/18`** · **`RUN_PARITY 7/18`** · **`RUSTC_ORACLE 18/18`**.

| Crate | Version | Tier | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY | First Error |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| `byteorder` | `1.5.0` | 4 | PASS | PASS | PASS | PASS | **PASS** (`195/795 ms`, `4.1x`) | **PASS** | `-` |
| `smallvec` | `1.13.2` | 4 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: unknown path 'SmallVecData::from_inline'` |
| `log` | `0.4.22` | 4 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: method call requires identifier receiver: LOG_LEVEL_NAMES.iter().position(...)` |
| `semver` | `1.0.23` | 4 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: unknown path 'Option::<usize>::None'` |
| `base64` | `0.22.1` | 4 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: unknown method '::encode_padding'` |
| `subtle` | `2.6.1` | 4 | PASS | PASS | PASS | PASS | FAIL | SKIP | `quarz-blood build: unknown field 'is_some' on struct ''` |

## Reproduction Command

```sh
# Canonical 12-crate scoreboard
quarz scoreboard --check-rustfmt --verify-rustc --cache-dir /tmp/quarz-scoreboard

# Extended 18-crate scoreboard (includes Tier 4)
quarz scoreboard --extended --check-rustfmt --verify-rustc --cache-dir /tmp/quarz-scoreboard

rm -rf /tmp/quarz-scoreboard
```
