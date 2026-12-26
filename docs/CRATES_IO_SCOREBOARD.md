# Quarz Crates.io Compilation Scoreboard (Wave 46 Unified)

The pure-Blood runner at [blood/tools/quarz_crates_scoreboard/](/blood/tools/quarz_crates_scoreboard/) times `quarz` (`quarz 0.1.0 (pure blood v0.0.23)`, Wave 46 unified build) against 12 canonical and 18 extended unmodified crates.io crates.

- **Wave 46 Unified Build:** `feat/w46-unified` (**2,764/2,764** native tests, **918/918** live E2E including `rustc`-free `PATH`, **0** lint findings, `18 MB` binary, **155** Pure Blood packages, `897` `.blood` files)
- **Flags:** `--check-rustfmt --verify-rustc` (+ `--extended` 18-crate Tier-4 preview: `CHECK 18/18`, `LINT 18/18`, `0 FMT_MISMATCH` across all 18 crates, **`NATIVE_BUILD 7/18`**, **`RUN_PARITY 7/18`**, `RUSTC_ORACLE 18/18`)
- **Wave 46 `quarz_real_crates_llvm` Unified Live 18-Crate Real-LLVM Scoreboard (`24/24` tests):** **`parse 18/18`**, **`typeck 18/18`** (`100%`), **`mir 18/18`** (`100%`), **`O0 13/18`**, **`O3 13/18`**, **`oracle 18/18`**, and **`parity 12/18` (`66.7%`)** (`once_cell 1.21.3` `76 ms`/`8,240 B` vs `rustc 243 ms`/`544,608 B` and `adler2 2.0.0` `80 ms`/`8,336 B` vs `rustc 201 ms`/`544,888 B` joined `cfg-if`, `fnv`, `bitflags`, `unicode-ident`, `byteorder`, `subtle`, `fastrand`, `hex`, `log`, and `serde`; distinct from the `12/12` `quarz_llvm_crates` canonical harness suite and the native-backend driver scoreboard below).
- **Wave 46 `quarz_bevy_llvm` (`19/19`), 818-Crate Corpus, Derive Expansion (`90/90`), and 572-Crate 32-Wave DAG Build (`26/26`) Probes:** `quarz_bevy_llvm` lowers **`14,885` real-body compiled LLVM `-O3` functions** across `29/29` non-zero crates (`443,020 B` `.text`, `14,914` global symbols, **`660`** in `Alagaësia: World`). `quarz_rust_typeck` holds `1,289/1,289` (`100.00%`, `0` diags) 52-crate NLL borrowck and scans `818` crates / `20,226` `.rs` files at **`20,179/20,226` (`99.77%`) parse clean**, **`20,031/20,226` (`99.04%`, `457` errs) typeck clean**, and **`20,125/20,226` (`99.50%`, `209` diags) borrowck clean**. `quarz_proc_macro_host` expands **`1,065/1,065` (`100.0%`)** derive invocations across `175` `Alagaësia: World` files (`312/312` parse OK, `0` errors). Separately, `quarz_workspace_builder`'s multi-wave DAG `.rlib`+`.qmeta` probe builds all **`572/572` (`0` err)** crates across all `32` `Alagaësia: World` waves (`18,752` `.rs` files, `458,789/552,551` functions, `130.88 MB` `.rlib`s, `5.15 MB` `.qmeta`). `quarz_bevy_probe` retains **`29/29` `quarz check` PASS and `29/29` isolated `--lib` `.rlib` PASS** under `mode=stub-meta`.
- **Offline mode:** `false` (live sparse-index fetch + SHA-256 verification via `quarz_registry`)

## Wave 29 -> Wave 46 Progression (Canonical 12-Crate Unmodified)

| Stage | Wave 29 | Wave 30-43 | Wave 44 | Wave 45 | Wave 46 Unified | Milestone |
| --- | :---: | :---: | :---: | :---: | :---: | --- |
| **FETCH** | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`18/18` extended) |
| **CHECK** | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`20,031/20,226` typeck + `20,125/20,226` borrowck + `1,289/1,289` 52-crate borrowck) |
| **LINT** | `12/12` | `12/12` | `12/12` | `12/12` | **`12/12`** | 100% (`301` rules incl. Rust 1.101.0 `let_underscore_drop_guard`) |
| **FMT** | `10/12` | `10/12` | `10/12` | `10/12` | **`10/12`** | `0 FMT_MISMATCH` across all 18 crates |
| **NATIVE_BUILD** | `5/12` | `6/12` | `6/12` | `6/12` | **`6/12`** (`7/18` extended) | +`quarz_real_crates_llvm` (**`parity 12/18`** `+once_cell`, `+adler2`), `quarz_bevy_llvm` (`14,885` / `660` Alagaësia), `572/572` DAG probe |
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
