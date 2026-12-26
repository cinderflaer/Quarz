# Quarz Crates.io Compilation Scoreboard (Wave 49 Unified)

The pure-Blood runner at [blood/tools/quarz_crates_scoreboard/](/blood/tools/quarz_crates_scoreboard/) times `quarz` (`quarz 0.1.0 (pure blood v0.0.23)`, Wave 49 unified build) against 12 canonical and 18 extended unmodified crates.io crates.

- **Wave 49 Unified Build:** `feat/w49-unified` (**2,801/2,801** native tests, **918/918** live E2E including `rustc`-free `PATH`, **0** lint findings, `19 MB` binary, **155** Pure Blood packages, `897` `.blood` files)
- **Flags:** `--check-rustfmt --verify-rustc` (+ `--extended` 18-crate Tier-4 preview: `CHECK 18/18`, `LINT 18/18`, `0 FMT_MISMATCH` across all 18 crates, **`NATIVE_BUILD 7/18`**, **`RUN_PARITY 7/18`**, `RUSTC_ORACLE 18/18`)
- **Wave 49 `quarz_real_crates_llvm` Unified Live 18-Crate Real-LLVM Scoreboard (`27/27` tests):** **`parse 18/18`**, **`typeck 18/18`** (`100%`), **`mir 18/18`** (`100%`), **`O0 15/18`**, **`O3 15/18`**, **`oracle 18/18`**, and **`parity 13/18` (`72.2%`)** (`ryu 1.0.20` `105 ms`/`150 ms`/`24,408 B` passed both `O0` and `O3`; all `18/18` crates link cleanly with `lld`; `13/18` byte-exact `RUN_PARITY` on `cfg-if`, `fnv`, `adler2`, `bitflags`, `unicode-ident`, `once_cell`, `byteorder`, `subtle`, `fastrand`, `itoa`, `hex`, `log`, and `serde`; distinct from the `12/12` `quarz_llvm_crates` canonical harness suite and the native-backend driver scoreboard below).
- **Wave 49 `quarz_bevy_llvm` (`22/22`), 818-Crate Corpus (`88/88`), Derive Expansion (`93/93`), Real-Body 7-Crate `lld-strict` Link, and 572-Crate 32-Wave DAG Build (`29/29`) Probes:** `quarz_bevy_llvm` lowers **`16,010` real-body compiled LLVM `-O3` functions** across `29/29` non-zero crates (`464,871 B` `.text`, `16,039` global symbols, **`796`** in `Alagaësia: World`). `quarz_rust_typeck` holds `1,289/1,289` (`100.00%`, `0` diags) 52-crate NLL borrowck and scans `818` crates / `20,226` `.rs` files at **`20,220/20,226` (`99.97%`, `6` errs) parse clean**, **`20,178/20,226` (`99.76%`, `59` errs) typeck clean**, and **`20,218/20,226` (`99.96%`, `16` diags, `0` `DanglingRef`) borrowck clean**. `quarz_proc_macro_host` expands **`1,065/1,065` (`100.0%`)** derive invocations across `175` `Alagaësia: World` files (`312/312` parse OK, `0` errors). `quarz_workspace_builder`'s 7-crate Wave 29->30->31 probe builds real-body `quarz_bevy_llvm` `-O3` `.rlib`s (`796` real-body fns, `462,296 B` `.rlib`s, `5,562 B` `.qmeta`) and links them with `libquarz_core_src.a`, `libquarz_std.a`, and `libquarz_game_rt.a` via `lld-strict` into a `164,296 B` ELF64 binary (exit `0`). Separately, its 32-wave DAG probe (`pm_extract_and_emit_crate_rlib_ir`) builds all **`572/572` (`0` err)** crates (`18,752` `.rs` files, `458,791/552,551` fns, `130.88 MB` `.rlib`s, `5.15 MB` `.qmeta`). `quarz_bevy_probe` retains **`29/29` `quarz check` PASS and `29/29` isolated `--lib` `.rlib` PASS** under `mode=stub-meta`.
- **Offline mode:** `false` (live sparse-index fetch + SHA-256 verification via `quarz_registry`)

## Wave 29 -> Wave 49 Progression (Canonical 12-Crate Unmodified)

| Stage | Wave 29 | Wave 30-46 | Wave 47 | Wave 48 | Wave 49 Unified | Milestone |
| --- | :---: | :---: | :---: | :---: | :---: | --- |
| **FETCH** | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`18/18` extended) |
| **CHECK** | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`99.97%` parse + `99.76%` typeck + `99.96%` borrowck across 20,226 files + `1,289/1,289` 52-crate borrowck) |
| **LINT** | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`301` rules incl. Rust 1.101.0 `let_underscore_drop_guard`) |
| **FMT** | `10/12` | `10/12` | `10/12` | `10/12` | **`10/12`** | `0 FMT_MISMATCH` across all 18 crates |
| **NATIVE_BUILD** | `5/12` | `6/12` | `6/12` | `6/12` | **`6/12`** (`7/18` extended) | +`quarz_real_crates_llvm` (**`18/18` link**, **`O0/O3 15/18`**, **`parity 13/18`**), `quarz_bevy_llvm` (**`16,010`** / **`796`** Alagaësia), real-body 7-crate `lld-strict` link |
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
