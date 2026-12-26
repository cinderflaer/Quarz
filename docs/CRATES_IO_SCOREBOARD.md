# Quarz Crates.io Compilation Scoreboard (Wave 34 Unified)

Live timed scoreboard of `quarz` (`quarz 0.1.0 (pure blood v0.0.23)`, Wave 34 unified build) against 12 canonical + 18 extended real, unmodified crates.io crates using the pure-Blood runner at [blood/tools/quarz_crates_scoreboard/](/blood/tools/quarz_crates_scoreboard/).

- **Wave 34 Unified Build:** `feat/w34-unified` (**2,492/2,492** native tests, **918/918** live E2E, **0** lint findings, `15 MB` binary, **151** Pure Blood packages)
- **Flags:** `--check-rustfmt --verify-rustc` (+ `--extended` 18-crate Tier-4 preview: `CHECK 18/18`, `LINT 18/18`, `0 FMT_MISMATCH` across all 18 crates, **`NATIVE_BUILD 7/18`**, **`RUN_PARITY 7/18`**, `RUSTC_ORACLE 18/18`)
- **Wave 34 LLVM + `lld` & Rust 1.101.0:** `quarz_llvm_backend` (`17/17` live `-O0`/`-O3` tests), `quarz_std_llvm` (102-symbol cached `-O3` runtime, `5/5` live tests), `quarz_workspace_builder` (live 3-crate diamond + compiled `build.rs` LLVM `-O0`/`-O3` + `lld` -> `llvm_diamond_total=58`), `quarz_proc_macro_host` (compiled external `.so` proc-macros via `dlopen`/`dlsym`, `74/74` tests), and `quarz_llvm_crates` (`13/13` LLVM harnesses, `5/5` exact `-O0`/`-O3`/`rustc -O` parity).
- **Bevy 0.19 + `Alagaësia: World` Full Probe (Waves 0-10):** **`29/29` `quarz check` PASS (100%)**, **`25/29` `mode=stub-meta` `.rlib` `quarz build` PASS** (`11/11` Wave 0-3, `8/11` Wave 4-9, **`6/7` Wave 10 `Alagaësia: World`** members including `alagaesia_world` and `alagaesia_character`; emitted as `mode=stub-meta` `.qmeta` + ELF64 `.o` symbol/`ret` archives while `mir-elf64`/LLVM coverage expands).
- **Offline mode:** `false` (live sparse-index fetch + SHA-256 verification via `quarz_registry`)

## Wave 28 -> Wave 34 Progression (Canonical 12-Crate)

| Stage | Wave 28 | Wave 29 | Wave 30 | Wave 31 | Wave 32 | Wave 33 | Wave 34 Unified | Milestone |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| **FETCH** | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`18/18` extended) |
| **CHECK** | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`18/18` extended + `29/29` Bevy Waves 0-10) |
| **LINT** | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`301` rules incl. Rust 1.101.0 `let_underscore_drop_guard`) |
| **FMT** | `10/12` | `10/12` | `10/12` | `10/12` | `10/12` | `10/12` | **`10/12`** | `0 FMT_MISMATCH` across all 18 crates |
| **NATIVE_BUILD** | `4/12` | `5/12` | `6/12` | `6/12` | `6/12` | `6/12` | **`6/12`** (`7/18` extended) | +LLVM `-O0`/`-O3` + `lld` stack + `25/29` Waves 0-10 `stub-meta` `.rlib`s |
| **RUN_PARITY** | `4/12` | `4/12` | `6/12` | `6/12` | `6/12` | `6/12` | **`6/12`** (`7/18` extended) | `cfg-if`, `fnv`, `adler2`, `bitflags`, `unicode-ident`, `once_cell`, `byteorder` |
| **RUSTC_ORACLE** | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** (`18/18` extended) | 100% live `rustc 1.95.0` oracle |

## Head-to-Head Summary (Canonical `6/12` Full Green, Extended `7/18` Full Green)

- **Canonical 12-crate (`6` full-green builds):** `mean_build_speedup`: **`15.22x`** (`82 ms` vs `1,131 ms`), `mean_size_ratio`: **`80.00x`**.
- **Extended 18-crate (`7` full-green builds):** `mean_build_speedup`: **`13.51x`** (`128 ms` vs `1,283 ms`), `mean_size_ratio`: **`70.22x`**.

## Live Canonical 12-Crate Scoreboard (Wave 34)

| Crate | Version | Tier | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY | Build (Q/R ms) | Speedup | Bin (Q/R B) | Run (Q/R ms) | First Error |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| `cfg-if` | `1.0.0` | 1 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **10/164** | **16.4x** | **4616/545200** | 0/0 | `-` |
| `fnv` | `1.0.7` | 1 | PASS | PASS | PASS | UPSTREAM_UNFMT | **PASS** | **PASS** | **8/152** | **19.0x** | **5160/545880** | 0/0 | `--- lib.rs` |
| `itoa` | `1.0.15` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/185 | - | 0/556104 | 0/0 | `quarz-blood build: unknown path 'I::MAX_STR_LEN'` |
| `fastrand` | `2.3.0` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/234 | - | 0/557840 | 0/0 | `quarz-blood build: unknown function '__qclosure_0'` |
| `adler2` | `2.0.0` | 1 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **12/193** | **16.1x** | **9152/557008** | 0/0 | `-` |
| `hex` | `0.4.3` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/327 | - | 0/579912 | 0/0 | `quarz-blood build: unknown function 'decode_to_slice'` |
| `bitflags` | `2.9.0` | 2 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **18/257** | **14.3x** | **7200/546264** | 0/0 | `-` |
| `ryu` | `1.0.20` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/208 | - | 0/592728 | 0/0 | `quarz-blood build: unknown function 'compute_inv_pow5'` |
| `unicode-ident` | `1.0.18` | 2 | PASS | PASS | PASS | UPSTREAM_UNFMT | **PASS** | **PASS** | **23/161** | **7.0x** | **26960/559080** | 0/0 | `--- tests/tables/tables.rs` |
| `once_cell` | `1.21.3` | 2 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **11/204** | **18.5x** | **5600/552336** | 0/0 | `-` |
| `memchr` | `2.7.4` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/452 | - | 0/649712 | 0/0 | `quarz-blood build: unknown path 'i64::BYTES'` |
| `serde` | `1.0.219` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/1793 | - | 0/561152 | 0/0 | `quarz-blood build: parse error: expected \`=>\` in match arm` |

## Extended 18-Crate Tier-4 Results (`--extended --check-rustfmt --verify-rustc`)

`FETCH 18/18` · `CHECK 18/18` (`6/6` Tier 4) · `LINT 18/18` (`6/6` Tier 4) · `FMT 16/18` (**`0 FMT_MISMATCH`** across all 18 crates!) · **`NATIVE_BUILD 7/18`** · **`RUN_PARITY 7/18`** · **`RUSTC_ORACLE 18/18`**.

| Crate | Version | Tier | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY | First Error |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| `byteorder` | `1.5.0` | 4 | PASS | PASS | PASS | PASS | **PASS** (`50/230 ms`, `4.6x`) | **PASS** | `-` |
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
