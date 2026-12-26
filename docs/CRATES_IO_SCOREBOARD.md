# Quarz Crates.io Compilation Scoreboard (Wave 42 Unified)

The pure-Blood runner at [blood/tools/quarz_crates_scoreboard/](/blood/tools/quarz_crates_scoreboard/) times `quarz` (`quarz 0.1.0 (pure blood v0.0.23)`, Wave 42 unified build) against 12 canonical and 18 extended unmodified crates.io crates.

- **Wave 42 Unified Build:** `feat/w42-unified` (**2,707/2,707** native tests, **918/918** live E2E including `rustc`-free `PATH`, **0** lint findings, `18 MB` binary, **155** Pure Blood packages, `895` `.blood` files)
- **Flags:** `--check-rustfmt --verify-rustc` (+ `--extended` 18-crate Tier-4 preview: `CHECK 18/18`, `LINT 18/18`, `0 FMT_MISMATCH` across all 18 crates, **`NATIVE_BUILD 7/18`**, **`RUN_PARITY 7/18`**, `RUSTC_ORACLE 18/18`)
- **Wave 42 `quarz_real_crates_llvm` Unified Live 18-Crate Real-LLVM Scoreboard (`18/18` tests):** **`parse 18/18`**, **`typeck 18/18`** (`100%`), **`mir 18/18`** (`100%`), **`O0 10/18`**, **`O3 10/18`**, **`oracle 18/18`**, and **`parity 4/18`** (`hex 0.4.3` flipped to byte-exact `RUN_PARITY` at `99 ms`/`108 ms`/`43,400 B` vs `rustc 365 ms`/`550,600 B`, joining `cfg-if` `56 ms`/`6,376 B`, `fnv` `63 ms`/`6,784 B`, and `unicode-ident` `79 ms`/`17,112 B`; distinct from the `12/12` `quarz_llvm_crates` canonical harness suite and the native-backend driver scoreboard below).
- **Wave 42 `quarz_bevy_llvm` (`15/15`), Borrowck (`25/25`), and Proc-Macro LLVM (`84/84`) Probes:** RO Bevy 0.19 Wave 0-9 + `Alagaësia: World` Wave 10 probe lowers **`10,238` real compiled LLVM `-O3` functions** (`+110` over Wave 41, `336,378 B` `.text`, `10,267` global symbols across `29/29` crates, `27/29` non-zero, all `7/7` `Alagaësia: World` crates lowered with `190` fns). `quarz_rust_typeck` holds **`1,028/1,028` (`100.00%`)** clean files on Bevy+Alagaësia typeck and passes **`877/910` (`96.37%`)** files clean under NLL borrowck across `41` crates (`42,024` checked functions). `quarz_proc_macro_host` holds **`114/114` (`100.00%`)** parse/typeck clean and lowers **`2,423/3,887`** concrete LLVM `-O3` functions (`1,115,028 B` `.rlib`s across `5/5` crates, including `bevy_ecs_macros` `34/34` = `100%`). Separately, `quarz_bevy_probe` retains **`29/29` `quarz check` PASS and `29/29` isolated `--lib` `.rlib` PASS** under `mode=stub-meta` (`.qmeta` + ELF64 `.o` stubs).
- **Offline mode:** `false` (live sparse-index fetch + SHA-256 verification via `quarz_registry`)

## Wave 29 -> Wave 42 Progression (Canonical 12-Crate Unmodified)

| Stage | Wave 29 | Wave 30-39 | Wave 40 | Wave 41 | Wave 42 Unified | Milestone |
| --- | :---: | :---: | :---: | :---: | :---: | --- |
| **FETCH** | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`18/18` extended) |
| **CHECK** | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`1,028/1,028` Bevy + `114/114` proc-macro + `877/910` borrowck) |
| **LINT** | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`301` rules incl. Rust 1.101.0 `let_underscore_drop_guard`) |
| **FMT** | `10/12` | `10/12` | `10/12` | `10/12` | **`10/12`** | `0 FMT_MISMATCH` across all 18 crates |
| **NATIVE_BUILD** | `5/12` | `6/12` | `6/12` | `6/12` | **`6/12`** (`7/18` extended) | +`quarz_real_crates_llvm` (`parity 4/18`, `+hex`), `quarz_bevy_llvm` (`10,238`), proc-macro (`2,423` fns) |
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
