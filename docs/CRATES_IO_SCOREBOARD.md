# Quarz Crates.io Compilation Scoreboard (Wave 44 Unified)

The pure-Blood runner at [blood/tools/quarz_crates_scoreboard/](/blood/tools/quarz_crates_scoreboard/) times `quarz` (`quarz 0.1.0 (pure blood v0.0.23)`, Wave 44 unified build) against 12 canonical and 18 extended unmodified crates.io crates.

- **Wave 44 Unified Build:** `feat/w44-unified` (**2,732/2,732** native tests, **918/918** live E2E including `rustc`-free `PATH`, **0** lint findings, `18 MB` binary, **155** Pure Blood packages, `896` `.blood` files)
- **Flags:** `--check-rustfmt --verify-rustc` (+ `--extended` 18-crate Tier-4 preview: `CHECK 18/18`, `LINT 18/18`, `0 FMT_MISMATCH` across all 18 crates, **`NATIVE_BUILD 7/18`**, **`RUN_PARITY 7/18`**, `RUSTC_ORACLE 18/18`)
- **Wave 44 `quarz_real_crates_llvm` Unified Live 18-Crate Real-LLVM Scoreboard (`21/21` tests):** **`parse 18/18`**, **`typeck 18/18`** (`100%`), **`mir 18/18`** (`100%`), **`O0 10/18`**, **`O3 13/18`**, **`oracle 18/18`**, and **`parity 9/18` (`50%`)** (`cfg-if` `59 ms`/`6,376 B`, `fnv` `62 ms`/`6,768 B`, `bitflags` `74 ms`/`6,552 B`, `unicode-ident` `77 ms`/`17,112 B`, `byteorder` `83 ms`/`6,816 B`, `subtle` `66 ms`/`6,392 B`, `fastrand` `80 ms`/`7,576 B`, `hex` `108 ms`/`43,400 B`, `log` `74 ms`/`6,432 B` byte-exact `RUN_PARITY` against `rustc 1.95.0 -O`; distinct from the `12/12` `quarz_llvm_crates` canonical harness suite and the native-backend driver scoreboard below).
- **Wave 44 `quarz_bevy_llvm` (`17/17`), 52-Crate Borrowck (`27/27`), Proc-Macro LLVM (`86/86`), and 47-Crate Multi-Wave Build (`25/25`) Probes:** RO Bevy 0.19 Wave 0-9 + `Alagaësia: World` Wave 10 probe lowers **`12,892` real compiled LLVM `-O3` functions** across `29/29` non-zero crates (`403,299 B` `.text`, `12,921` global symbols, `279` in `Alagaësia: World`). `quarz_rust_typeck` holds `1,028/1,028` (`100.00%`) Bevy+Alagaësia typeck and hits **`1,289/1,289` (`100.00%`, `0` diags)** NLL borrowck clean across `52` crates (`46,751` fns). `quarz_proc_macro_host` lowers **`3,855/3,887` (`99.18%`)** concrete LLVM `-O3` functions (`1,613,540 B` `.rlib`s across `5/5` crates). `quarz_workspace_builder` builds `47/47` `Alagaësia: World` crates (`40` Wave-0 registry + `7` members, `5,036` concrete LLVM fns, `2.87 MB` `.rlib`s, `689 KB` `.qmeta` sidecars, `0` errors). Separately, `quarz_bevy_probe` retains **`29/29` `quarz check` PASS and `29/29` isolated `--lib` `.rlib` PASS** under `mode=stub-meta` (`.qmeta` + ELF64 `.o` stubs).
- **Offline mode:** `false` (live sparse-index fetch + SHA-256 verification via `quarz_registry`)

## Wave 29 -> Wave 44 Progression (Canonical 12-Crate Unmodified)

| Stage | Wave 29 | Wave 30-41 | Wave 42 | Wave 43 | Wave 44 Unified | Milestone |
| --- | :---: | :---: | :---: | :---: | :---: | --- |
| **FETCH** | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`18/18` extended) |
| **CHECK** | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`1,028/1,028` Bevy + `114/114` proc-macro + `1,289/1,289` borrowck) |
| **LINT** | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`301` rules incl. Rust 1.101.0 `let_underscore_drop_guard`) |
| **FMT** | `10/12` | `10/12` | `10/12` | `10/12` | **`10/12`** | `0 FMT_MISMATCH` across all 18 crates |
| **NATIVE_BUILD** | `5/12` | `6/12` | `6/12` | `6/12` | **`6/12`** (`7/18` extended) | +`quarz_real_crates_llvm` (`O3 13/18`, **`parity 9/18`**), `29/29` Bevy (`12,892`), `47/47` Alagaësia DAG |
| **RUN_PARITY** | `4/12` | `6/12` | `6/12` | `6/12` | **`6/12`** (`7/18` extended) | `cfg-if`, `fnv`, `adler2`, `bitflags`, `unicode-ident`, `once_cell`, `byteorder` |
| **RUSTC_ORACLE** | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** (`18/18` extended) | 100% live `rustc 1.95.0` oracle |

## Head-to-Head Summary (Canonical `6/12` Full Green, Extended `7/18` Full Green)

- **Canonical 12-crate (`6` full-green builds):** `mean_build_speedup`: **`15.45x`** (`106 ms` vs `1,414 ms`), `mean_size_ratio`: **`80.00x`**.
- **Extended 18-crate (`7` full-green builds):** `mean_build_speedup`: **`14.09x`** (`126 ms` vs `1,306 ms`), `mean_size_ratio`: **`70.22x`**.

## Live Canonical 12-Crate Scoreboard (Wave 37)

| Crate | Version | Tier | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY | Build (Q/R ms) | Speedup | Bin (Q/R B) | Run (Q/R ms) | First Error |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| `cfg-if` | `1.0.0` | 1 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **7/151** | **21.6x** | **4616/545200** | 0/0 | `-` |
| `fnv` | `1.0.7` | 1 | PASS | PASS | PASS | UPSTREAM_UNFMT | **PASS** | **PASS** | **9/169** | **18.8x** | **5160/545880** | 0/0 | `--- lib.rs` |
| `itoa` | `1.0.15` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/245 | - | 0/556104 | 0/0 | `quarz-blood build: unknown path 'I::MAX_STR_LEN'` |
| `fastrand` | `2.3.0` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/283 | - | 0/557840 | 0/0 | `quarz-blood build: unknown function '__qclosure_0'` |
| `adler2` | `2.0.0` | 1 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **16/210** | **13.1x** | **9152/557008** | 0/0 | `-` |
| `hex` | `0.4.3` | 1 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/369 | - | 0/579912 | 0/1 | `quarz-blood build: unknown function 'decode_to_slice'` |
| `bitflags` | `2.9.0` | 2 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **21/361** | **17.2x** | **7200/546264** | 0/0 | `-` |
| `ryu` | `1.0.20` | 2 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/254 | - | 0/592728 | 0/0 | `quarz-blood build: unknown function 'compute_inv_pow5'` |
| `unicode-ident` | `1.0.18` | 2 | PASS | PASS | PASS | UPSTREAM_UNFMT | **PASS** | **PASS** | **32/175** | **5.5x** | **26960/559080** | 0/0 | `--- tests/tables/tables.rs` |
| `once_cell` | `1.21.3` | 2 | PASS | PASS | PASS | PASS | **PASS** | **PASS** | **21/348** | **16.6x** | **5600/552336** | 0/1 | `-` |
| `memchr` | `2.7.4` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/762 | - | 0/649712 | 0/0 | `quarz-blood build: unknown path 'i64::BYTES'` |
| `serde` | `1.0.219` | 3 | PASS | PASS | PASS | PASS | FAIL | SKIP | 0/1941 | - | 0/561152 | 0/0 | `quarz-blood build: parse error: expected \`=>\` in match arm` |

## Extended 18-Crate Tier-4 Results (`--extended --check-rustfmt --verify-rustc`)

`FETCH 18/18`, `CHECK 18/18` (`6/6` Tier 4), `LINT 18/18` (`6/6` Tier 4), `FMT 16/18` (**`0 FMT_MISMATCH`** across all 18 crates), **`NATIVE_BUILD 7/18`**, **`RUN_PARITY 7/18`**, **`RUSTC_ORACLE 18/18`**.

| Crate | Version | Tier | FETCH | CHECK | LINT | FMT | NATIVE_BUILD | RUN_PARITY | First Error |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| `byteorder` | `1.5.0` | 4 | PASS | PASS | PASS | PASS | **PASS** (`48/221 ms`, `4.6x`) | **PASS** | `-` |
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
