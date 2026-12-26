# Quarz Pure-Blood Performance Log (Wave-by-Wave)

Host: **Linux 7.3.10 x86_64**, **AMD Ryzen 5 7600 6-Core Processor** (12 logical CPUs).
All measurements use `--release --opt 3` pure-Blood binaries built from Blood source.

---

## Wave 49: `2,801/2,801` Native Tests, `16,010` Bevy+Alagaësia Fns (`796` Alagaësia), Real-Body 7-Crate `lld-strict` ELF64 (`164,296 B`), 818-Crate `99.97%`/`99.76%`/`99.96%` & `100`-Mod `core` (`feat/w49-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,801/2,801 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)** on both standard `PATH` and `rustc`-free `PATH`; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `quarz` (`19 MB`, `--release --opt 3`), **155** Pure Blood packages (`897` `.blood` files, `0` non-Blood files).
- **Wave 49 highlights:** `quarz_bevy_llvm` (`22/22`) crossed 16k real-body compiled LLVM `-O3` functions (**`16,010`**, `+678`, `464,871 B` `.text`, `16,039` global syms, **`796`** in `Alagaësia: World`, `+92`); `quarz_workspace_builder` (`29/29`) switched its 7-crate Wave 29->30->31 link probe to real-body `quarz_bevy_llvm` `-O3` `.rlib`s (`146` `.rs` files, **`796`** real-body fns, `462,296 B` `.rlib`s, `5,562 B` `.qmeta`) linked with `libquarz_core_src.a` (`139,864 B`), `libquarz_std.a` (`50,864 B`), and `libquarz_game_rt.a` (`6,820 B`) via `lld-strict` into a **`164,296 B`** ELF64 binary (live exit `0`), while its 32-wave DAG probe (`pm_extract_and_emit_crate_rlib_ir`) held **`572/572` (`0` err)** (`458,791/552,551` fns, `130.88 MB` `.rlib`s, `5.15 MB` `.qmeta`); `quarz_real_crates_llvm` (`27/27`) held **`18/18` clean `lld` link**, **`O0 15/18`**, **`O3 15/18`**, and **`parity 13/18` (`72.2%`)** (`ryu 1.0.20` now passes both `O0` and `O3`); `quarz_rust_typeck` (`88/88`) held `1,289/1,289` (`100.00%`, `0` diags) 52-crate NLL borrowck and lifted the `818`-crate / `20,226`-file corpus to **`20,220/20,226` (`99.97%`, `6` errs) parse**, **`20,178/20,226` (`99.76%`, `59` errs, `-49.6%`) typeck**, and **`20,218/20,226` (`99.96%`, `16` diags, `-72.4%`, `0` `DanglingRef`) borrowck**; `quarz_proc_macro_host` (`93/93`) held `1,065/1,065` (`100.0%`) derives (`312/312` parse OK); `quarz_std_llvm` reached `100` modules / `665+` fns in `libquarz_core_src.a`.

| Metric | Wave 48 (`96db378758`) | Wave 49 (`feat/w49-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **`quarz_bevy_llvm` RO 29-Crate Real-Body `-O3`** | `15,332` fns (`704` Alagaesia) | **`16,010` real-body LLVM `-O3` fns (`29/29`, `464,871 B` `.text`, `796` Alagaesia)** | **`+678` fns (`+92` / `+13.1%` Alagaesia, crossed 16k)** |
| **Real-Body 7-Crate Alagaesia `lld-strict` Link** | `pm_extract` probe (`47,304 B`) | **`quarz_bevy_llvm` real-body `.rlib`s (`796` fns, `462,296 B` `.rlib`s, `164,296 B` ELF64, exit `0`)** | **True real-body 7-crate `lld-strict` ELF64 exec** |
| **`quarz_rust_typeck` 818-Crate Registry Corpus** | `99.97%` parse, `99.67%` typeck, `99.86%` borrowck | **`99.97%` parse (`6` errs), `99.76%` typeck (`59` errs, `-49.6%`), `99.96%` borrowck (`16` diags, `0` `DanglingRef`)** | **99.96% borrowck & 99.76% typeck across 20,226 files** |
| **`quarz_std_llvm` & `quarz_real_crates_llvm`** | `90`-mod `core`, `O0/O3 15/18`, `parity 13/18` | **`100`-mod `core` (`665+` fns), `18/18` link, `O0/O3 15/18` (`ryu` `O0`+`O3` pass), `parity 13/18` (`72.2%`)** | **100-module `libquarz_core_src.a` milestone** |
| Native workspace test suite (`--all-reaching --engine native`) | `2,792/2,792` | **`2,801/2,801`** | **+9 native tests (crossed 2,800; `0` failed, `0` lint)** |

---

## Wave 48: `2,792/2,792` Native Tests, `18/18` Link & `parity 13/18` (`+itoa`), `15,332` Bevy+Alagaësia Fns (`704` Alagaësia), 818-Crate `99.97%`/`99.67%`/`99.86%`, 7-Crate `lld-strict` Link & `90`-Mod `core` (`feat/w48-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,792/2,792 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)** on both standard `PATH` and `rustc`-free `PATH`; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `quarz` (`18 MB`, `--release --opt 3`), **155** Pure Blood packages (`897` `.blood` files, `0` non-Blood files).
- **Wave 48 highlights:** `quarz_real_crates_llvm` (`27/27`) reached **`18/18` clean ELF64 link**, **`O0 15/18`**, **`O3 15/18`**, and **`parity 13/18` (`72.2%`)** (`itoa 1.0.15` `80 ms`/`99 ms`/`9,080 B` vs `rustc 191 ms`/`544,576 B` flipped to byte-exact `RUN_PARITY`, joining `cfg-if`, `fnv`, `adler2`, `bitflags`, `unicode-ident`, `once_cell`, `byteorder`, `subtle`, `fastrand`, `hex`, `log`, `serde`; `memchr 2.7.4` passed `O0`/`O3` and `ryu 1.0.20` passed `O3`); `quarz_bevy_llvm` (`21/21`) lowered **`15,332` real-body compiled LLVM `-O3` functions** (`+54`, `453,611 B` `.text`, `15,361` global syms, **`704`** in `Alagaësia: World`); `quarz_rust_typeck` (`86/86`) held `1,289/1,289` (`100.00%`, `0` diags) 52-crate NLL borrowck and lifted the `818`-crate / `20,226`-file corpus to **`20,220/20,226` (`99.97%`, `6` errs) parse**, **`20,159/20,226` (`99.67%`, `117` errs, `-54.8%`) typeck**, and **`20,197/20,226` (`99.86%`, `58` diags, `-57.0%`, `0` `DanglingRef`) borrowck**; `quarz_proc_macro_host` (`92/92`) held **`1,065/1,065` (`100.0%`)** derives (`312/312` parse OK); `quarz_std_llvm` grew `libquarz_core_src.a` to `90` modules / `595+` fns; `quarz_workspace_builder` (`29/29`) linked all 7 `Alagaësia: World` member crates in its Wave 29->30->31 DAG `.rlib`+`.qmeta`+3-runtime `lld-strict` probe (`pm_extract_and_emit_crate_rlib_ir`, `1,403` fns, `47,304 B` ELF64, live exit `0`) and built all `572/572` (`0` err) crates across all `32` waves (`458,791/552,551` fns, `130.88 MB` `.rlib`s, `5.15 MB` `.qmeta`).

| Metric | Wave 47 (`3ea9f19113`) | Wave 48 (`feat/w48-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **`quarz_real_crates_llvm` Unified 18-Crate LLVM** | `O0 14/18`, `O3 13/18`, `parity 12/18` (`66.7%`) | **`18/18` link, `O0 15/18`, `O3 15/18`, `oracle 18/18`, `parity 13/18` (`72.2%`)** | **`+1` `RUN_PARITY` (`+itoa`), `+2` `O3`, `18/18` clean `lld` link** |
| **`quarz_bevy_llvm` RO 29-Crate Real-Body `-O3`** | `15,278` fns (`690` Alagaesia) | **`15,332` real-body LLVM `-O3` fns (`29/29`, `453,611 B` `.text`, `704` Alagaesia)** | **`+54` fns (`+14` Alagaesia)** |
| **`quarz_rust_typeck` 818-Crate Registry Corpus** | `99.87%` parse, `99.30%` typeck, `99.65%` borrowck | **`99.97%` parse (`6` errs), `99.67%` typeck (`117` errs, `-54.8%`), `99.86%` borrowck (`58` diags, `0` `DanglingRef`)** | **99.97% parse / 99.67% typeck / 99.86% borrowck** |
| **`quarz_std_llvm` & `quarz_workspace_builder`** | `80`-mod `core`, `572/572` DAG probe | **`90`-mod `core` (`595+` fns) + 7-crate `lld-strict` probe (`47,304 B` ELF64, exit `0`) + `572/572` DAG probe** | **`+10` core mods + live 7-crate `lld-strict` link** |
| Native workspace test suite (`--all-reaching --engine native`) | `2,778/2,778` | **`2,792/2,792`** | **+14 native tests (`0` failed, `0` lint)** |

---

## Wave 47: `2,778/2,778` Native Tests, `O0 14/18` (`+semver`), `15,278` Bevy+Alagaësia Fns (`690` Alagaësia), 818-Crate `99.87%` Parse / `99.30%` Typeck / `99.65%` Borrowck & `80`-Mod `core` (`feat/w47-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,778/2,778 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)** on both standard `PATH` and `rustc`-free `PATH`; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `quarz` (`18 MB`, `--release --opt 3`), **155** Pure Blood packages (`897` `.blood` files, `0` non-Blood files).
- **Wave 47 highlights:** `quarz_real_crates_llvm` (`25/25`) lifted **`O0` to `14/18`** (`semver 1.0.23` flipped to `-O0` PASS at `125 ms`/`46,800 B` and `memchr 2.7.4` links cleanly to `7,808 B` ELF64) while holding **`parity 12/18` (`66.7%`)** (`cfg-if`, `fnv`, `adler2`, `bitflags`, `unicode-ident`, `once_cell`, `byteorder`, `subtle`, `fastrand`, `hex`, `log`, `serde`); `quarz_bevy_llvm` (`20/20`) lowered **`15,278` real-body compiled LLVM `-O3` functions** (`+393`, `452,251 B` `.text`, `15,307` global syms, **`690`** in `Alagaësia: World`, `+30`); `quarz_rust_typeck` (`83/83`) held `1,289/1,289` (`100.00%`, `0` diags) 52-crate NLL borrowck and lifted the `818`-crate / `20,226`-file corpus to **`20,200/20,226` (`99.87%`, `64` errs, `-83.5%`) parse**, **`20,085/20,226` (`99.30%`, `259` errs, `-43.3%`) typeck**, and **`20,156/20,226` (`99.65%`, `135` diags, `-35.4%`) borrowck**; `quarz_proc_macro_host` (`91/91`) held **`1,065/1,065` (`100.0%`, `0` errs)** derive expansion across `175` `Alagaësia: World` files (`312/312` parse OK); `quarz_std_llvm` grew `libquarz_core_src.a` to `80` modules / `525+` fns; `quarz_workspace_builder` (`27/27`) built all `572/572` (`0` err) crates across all `32` `Alagaësia: World` waves in its multi-wave DAG `.rlib`+`.qmeta` probe (`458,791/552,551` fns, `130.88 MB` `.rlib`s, `5.15 MB` `.qmeta`).

| Metric | Wave 46 (`e9c9c0ef30`) | Wave 47 (`feat/w47-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **`quarz_real_crates_llvm` Unified 18-Crate LLVM** | `O0 13/18`, `O3 13/18`, `parity 12/18` (`66.7%`) | **`parse 18/18`, `typeck 18/18`, `mir 18/18`, `O0 14/18`, `O3 13/18`, `oracle 18/18`, `parity 12/18` (`66.7%`)** | **`+1` `O0` (`+semver 1.0.23`), `memchr` links cleanly** |
| **`quarz_bevy_llvm` RO 29-Crate Real-Body `-O3`** | `14,885` fns (`660` Alagaesia) | **`15,278` real-body LLVM `-O3` fns (`29/29`, `452,251 B` `.text`, `690` Alagaesia)** | **`+393` fns (`+30` Alagaesia)** |
| **`quarz_rust_typeck` 818-Crate Registry Corpus** | `99.77%` parse, `99.04%` typeck, `99.50%` borrowck | **`99.87%` parse (`64` errs, `-83.5%`), `99.30%` typeck (`259` errs, `-43.3%`), `99.65%` borrowck (`135` diags, `-35.4%`)** | **99.87% parse / 99.30% typeck / 99.65% borrowck** |
| **`quarz_std_llvm` & `quarz_workspace_builder`** | `70`-mod `core`, `572/572` DAG probe | **`80`-mod `core` (`525+` fns) + `1,065/1,065` derives + `572/572` 32-wave DAG probe (`458,791` fns)** | **`+10` core modules (`80` total)** |
| Native workspace test suite (`--all-reaching --engine native`) | `2,764/2,764` | **`2,778/2,778`** | **+14 native tests (`0` failed, `0` lint)** |

---

## Wave 46: `2,764/2,764` Native Tests, `parity 12/18` (`66.7%`), `14,885` Bevy+Alagaësia Fns (`660` Alagaësia), `100%` Derive Expand (`1,065/1,065`), 818-Crate `99.04%` Typeck / `99.50%` Borrowck & `70`-Mod `core` (`feat/w46-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,764/2,764 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)** on both standard `PATH` and `rustc`-free `PATH`; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `quarz` (`18 MB`, `--release --opt 3`), **155** Pure Blood packages (`897` `.blood` files, `0` non-Blood files).
- **Wave 46 highlights:** `quarz_real_crates_llvm` (`24/24`) reached **`parity 12/18` (`66.7%`)** with `once_cell 1.21.3` (`76 ms`/`8,240 B` vs `rustc 243 ms`/`544,608 B`) and `adler2 2.0.0` (`80 ms`/`8,336 B` vs `rustc 201 ms`/`544,888 B`) joining `cfg-if`, `fnv`, `bitflags`, `unicode-ident`, `byteorder`, `subtle`, `fastrand`, `hex`, `log`, and `serde` (`O0 13/18`, `O3 13/18`); `quarz_bevy_llvm` (`19/19`) lowered **`14,885` real-body compiled LLVM `-O3` functions** (`+908`, `443,020 B` `.text`, `14,914` global syms, **`660`** in `Alagaësia: World`, `+38.9%`); `quarz_rust_typeck` (`80/80`) held `1,289/1,289` (`100.00%`, `0` diags) 52-crate NLL borrowck and lifted the `818`-crate / `20,226`-file corpus to **`20,179/20,226` (`99.77%`) parse**, **`20,031/20,226` (`99.04%`, `457` errs vs `539,860`, `-99.92%`) typeck**, and **`20,125/20,226` (`99.50%`, `209` diags vs `1,344`, `-84.4%`) borrowck**; `quarz_proc_macro_host` (`90/90`) expanded **`1,065/1,065` (`100.0%`, `0` errs)** derives across `175` `Alagaësia: World` files (`312/312` parse OK); `quarz_std_llvm` grew `libquarz_core_src.a` to `70` modules / `455+` fns; `quarz_workspace_builder` (`26/26`) built all `572/572` (`0` err) crates across all `32` `Alagaësia: World` waves in its multi-wave DAG `.rlib`+`.qmeta` probe (`458,789/552,551` fns, `130.88 MB` `.rlib`s, `5.15 MB` `.qmeta`).

| Metric | Wave 45 (`4b18327304`) | Wave 46 (`feat/w46-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **`quarz_real_crates_llvm` Unified 18-Crate LLVM** | `O0 10/18`, `O3 13/18`, `parity 10/18` (`55.6%`) | **`parse 18/18`, `typeck 18/18`, `mir 18/18`, `O0 13/18`, `O3 13/18`, `oracle 18/18`, `parity 12/18` (`66.7%`)** | **`+2` `RUN_PARITY` (`+once_cell`, `+adler2`), `+3` `O0`** |
| **`quarz_bevy_llvm` RO 29-Crate Real-Body `-O3`** | `13,977` fns (`475` Alagaesia) | **`14,885` real-body LLVM `-O3` fns (`29/29`, `443,020 B` `.text`, `660` Alagaesia)** | **`+908` fns (`+185` / `+38.9%` Alagaesia)** |
| **`quarz_rust_typeck` 818-Crate Registry Corpus** | `98.62%` typeck (`539,860` errs), `98.67%` borrowck (`1,344` diags) | **`99.04%` typeck (`457` errs, `-99.92%`), `99.50%` borrowck (`209` diags, `-84.4%`) + `1,289/1,289` 52-crate borrowck** | **99%+ typeck and 99.5% borrowck across 20,226 `.rs` files** |
| **`quarz_proc_macro_host` & `quarz_std_llvm`** | `1,023/1,065` derives, `60`-mod `core` | **`1,065/1,065` (`100.0%`) derives (`312/312` parse OK) + `70`-mod `core` (`455+` fns) + `572/572` 32-wave DAG probe** | **100% `Alagaësia: World` derive expansion** |
| Native workspace test suite (`--all-reaching --engine native`) | `2,749/2,749` | **`2,764/2,764`** | **+15 native tests (`0` failed, `0` lint)** |

---

## Wave 45: `2,749/2,749` Native Tests, `parity 10/18` (`+serde 1.0.219`), `13,977` Bevy+Alagaësia Fns (`475` Alagaësia), 818-Crate Corpus & `572/572` 32-Wave DAG Probe (`feat/w45-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,749/2,749 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)** on both standard `PATH` and `rustc`-free `PATH`; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `quarz` (`18 MB`, `--release --opt 3`), **155** Pure Blood packages (`897` `.blood` files, `0` non-Blood files).
- **Wave 45 highlights:** `quarz_real_crates_llvm` (`23/23`) reached double-digit **`parity 10/18` (`55.6%`)** with `serde 1.0.219` byte-exact `RUN_PARITY` (`373 ms`/`381 ms`/`6,712 B` vs `rustc 1,882 ms`/`544,912 B`, `4.9x` faster and `81.2x` smaller); `quarz_bevy_llvm` (`18/18`) lowered **`13,977` real-body compiled LLVM `-O3` functions** (`+1,085`, `422,831 B` `.text`, `14,006` global syms, **`475`** in `Alagaësia: World`, `+70.3%`); `quarz_rust_typeck` held `1,289/1,289` (`100.00%`, `0` diags) 52-crate NLL borrowck and scanned `818` crates / `20,226` `.rs` files (`20,179/20,226` = `99.77%` parse, `19,947/20,226` = `98.62%` typeck, `19,956/20,226` = `98.67%` borrowck); `quarz_proc_macro_host` (`89/89`) expanded `1,023/1,065` derives across `175` `Alagaësia: World` files (`305/305` parse OK); `quarz_std_llvm` (`21/21`) grew `libquarz_core_src.a` to `60` modules / `388` fns; `quarz_workspace_builder` (`25/25`) built all `572/572` (`0` err) crates across all `32` `Alagaësia: World` waves in its multi-wave DAG `.rlib`+`.qmeta` probe (`18,752` `.rs` files, `458,789/552,551` functions, `130.88 MB` `.rlib`s, `5.15 MB` `.qmeta`).

| Metric | Wave 44 (`958f5edfa7`) | Wave 45 (`feat/w45-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **`quarz_real_crates_llvm` Unified 18-Crate LLVM** | `O0 10/18`, `O3 13/18`, `parity 9/18` | **`parse 18/18`, `typeck 18/18`, `mir 18/18`, `O0 10/18`, `O3 13/18`, `oracle 18/18`, `parity 10/18` (`55.6%`)** | **Double-digit parity (`+serde 1.0.219`, `81.2x` smaller)** |
| **`quarz_bevy_llvm` RO 29-Crate Real-Body `-O3`** | `12,892` fns (`279` Alagaesia) | **`13,977` real-body LLVM `-O3` fns (`29/29`, `422,831 B` `.text`, `475` Alagaesia)** | **`+1,085` fns (`+196` / `+70.3%` Alagaesia)** |
| **`quarz_rust_typeck` 818-Crate Registry Corpus** | 52 crates (`1,289/1,289` borrowck) | **`818` crates / `20,226` files (`99.77%` parse, `98.62%` typeck, `98.67%` borrowck) + `1,289/1,289` borrowck** | **20k+ `.rs` files probed + `traits.blood` coherence/depth fixes** |
| **`quarz_workspace_builder` 32-Wave DAG Probe** | `47/47` crates (`5,036` fns) | **`572/572` (`0` err) across all `32` waves (`458,789` fns, `130.88 MB` `.rlib`, `5.15 MB` `.qmeta`) + `1,023/1,065` derives** | **Full 32-wave `Alagaësia: World` DAG probe + `60`-mod `core`** |
| Native workspace test suite (`--all-reaching --engine native`) | `2,732/2,732` | **`2,749/2,749`** | **+17 native tests (`0` failed, `0` lint)** |

---

## Wave 44: `2,732/2,732` Native Tests, `parity 9/18` (`50%`!), `1,289/1,289` (`100%`) 52-Crate NLL Borrowck, `12,892` Bevy+Alagaësia Fns, `3,855/3,887` (`99.18%`) Proc-Macro LLVM & `47/47` Alagaësia Multi-Wave DAG Build (`958f5edfa7`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,732/2,732 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)** on both standard `PATH` and `rustc`-free `PATH`; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `quarz` (`18 MB`, `--release --opt 3`), **155** Pure Blood packages (`896` `.blood` files, `0` non-Blood files).
- **Wave 44 highlights:** `quarz_real_crates_llvm` (`21/21`) more than doubled byte-exact pure-LLVM `RUN_PARITY` from `4/18` to **`9/18` (`50%`)** (`+bitflags`, `+byteorder`, `+subtle`, `+fastrand`, `+log` joining `cfg-if`, `fnv`, `unicode-ident`, `hex`, with `O0 10/18`, **`O3 13/18`**); `quarz_rust_typeck` (`27/27`) reached **`1,289/1,289` (`100.00%`, `0` diags)** NLL borrowck clean across `52` real crates (`46,751` fns: `Alagaësia: World` `146/146`, `Bevy-W0-3` `503/503`, `Bevy-W4-9` `379/379`, `ProcMacro` `114/114`, `Crates18` `147/147`); `quarz_bevy_llvm` (`17/17`) lowered **`12,892` real compiled LLVM `-O3` functions** (`+433`, `403,299 B` `.text`, `12,921` global syms, `279` in `Alagaësia: World`); `quarz_proc_macro_host` (`86/86`) lowered **`3,855/3,887` (`99.18%`)** concrete LLVM `-O3` functions (`1,613,540 B` `.rlib`s, `0` generic/async/unsafe/body blockers); `quarz_workspace_builder` (`25/25`) built `47/47` `Alagaësia: World` crates (`40` Wave-0 registry + `7` members, `5,036` concrete LLVM fns, `2,867,036 B` `.rlib`s, `689,358 B` `.qmeta`, `0` errors).

| Metric | Wave 43 (`48fbc4013e`) | Wave 44 (`feat/w44-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **`quarz_real_crates_llvm` Unified 18-Crate LLVM** | `O0 11/18`, `O3 12/18`, `parity 4/18` | **`parse 18/18`, `typeck 18/18`, `mir 18/18`, `O0 10/18`, `O3 13/18`, `oracle 18/18`, `parity 9/18` (`50%`)** | **`+5` full-green `RUN_PARITY` crates (`2.25x` jump)** |
| **`quarz_rust_typeck` 52-Crate Real-Corpora NLL Borrowck** | `904/910` (`99.34%`, `10` diags) | **`1,289/1,289` (`100.00%`, `0` diags across `52` crates / `46,751` fns)** | **100% 52-crate NLL borrowck clean** |
| **`quarz_bevy_llvm` RO 29-Crate Bevy + `Alagaësia: World` `-O3`** | `12,459` fns (`201` Alagaesia) | **`12,892` real LLVM `-O3` fns (`29/29`, `403,299 B` `.text`, `279` Alagaesia)** | **`+433` fns (`+78` / `+38.8%` Alagaesia)** |
| **`quarz_proc_macro_host` & `quarz_workspace_builder` Multi-Wave** | `3,850/3,887` (`99.05%`), DAG only | **`3,855/3,887` (`99.18%`) proc-macro LLVM + `47/47` Alagaesia multi-wave `.rlib`+`.qmeta` (`5,036` fns, `0` err)** | **Live 47-crate Alagaësia multi-wave build** |
| Native workspace test suite (`--all-reaching --engine native`) | `2,724/2,724` | **`2,732/2,732`** | **+8 native tests (`0` failed, `0` lint)** |

---

## Wave 43: `2,724/2,724` Native Tests, `29/29` (`100%`) Non-Zero Bevy+Alagaësia (`12,459` Fns), `3,850/3,887` (`99.05%`) Proc-Macro LLVM Fns & `904/910` (`99.34%`) 41-Crate NLL Borrowck (`48fbc4013e`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,724/2,724 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)** on both standard `PATH` and `rustc`-free `PATH`; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `quarz` (`18 MB`, `--release --opt 3`), **155** Pure Blood packages (`895` `.blood` files, `0` non-Blood files).
- **Wave 43 highlights:** `quarz_bevy_llvm` (`16/16`) achieved **`29/29` (`100%`) non-zero crates** (`thiserror` `0->1`, `bevy_utils` `0->1`) and lowered **`12,459` real compiled LLVM `-O3` functions** (`+2,221` / `+21.7%` over Wave 42, `394,211 B` `.text`, `12,488` global syms, `201` across all `7/7` `Alagaësia: World` crates); `quarz_proc_macro_host` (`85/85`) held `114/114` (`100.00%`) parse/typeck clean and lowered **`3,850/3,887` (`99.05%`)** concrete LLVM `-O3` functions (`1,612,520 B` `.rlib`s across `5/5` crates: `proc-macro2` `436/445`, `quote` `96/104`, `syn` `2,998/3,018`, `serde_derive` `286/286` = `100%`, `bevy_ecs_macros` `34/34` = `100%`); `quarz_rust_typeck` (`26/26` borrowck) reached **`904/910` (`99.34%`)** clean across `41` real crates (`42,024` fns, `10` total diags, `0` ConflictingBorrow, `0` DanglingRef, `Alagaësia: World` `146/146` = `100%`); `quarz_real_crates_llvm` (`21/21`, Streams 1 + 2 combined) hit `parse 18/18`, `typeck 18/18`, `mir 18/18`, **`O0 11/18`**, **`O3 12/18`**, `oracle 18/18`, **`parity 4/18`** (`cfg-if`, `fnv`, `unicode-ident`, `hex`); `quarz_workspace_builder` (`23/23`) scheduled all `576` `Alagaësia: World` `Cargo.lock` v4 packages into `32` acyclic waves (max width `154`).

| Metric | Wave 42 (`d27b730267`) | Wave 43 (`feat/w43-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **`quarz_bevy_llvm` RO 29-Crate Bevy + `Alagaësia: World` `-O3`** | `10,238` fns (`27/29`, `190` Alagaesia) | **`12,459` real LLVM `-O3` fns (`29/29` `100%` non-zero, `394,211 B` `.text`, `201` Alagaesia)** | **`+2,221` fns (`+21.7%`), `29/29` non-zero milestone** |
| **`quarz_proc_macro_host` 5-Crate LLVM `.rlib` Probe** | `2,423/3,887` (`62.3%`) | **`3,850/3,887` (`99.05%`) concrete LLVM `-O3` fns (`1,612,520 B` `.rlib`s, `serde_derive` & `bevy_ecs_macros` `100%`)** | **`+1,427` fns (`syn` `2,998/3,018` = `99.3%`)** |
| **`quarz_rust_typeck` 41-Crate Real-Corpora NLL Borrowck** | `877/910` (`96.37%`, `123` diags) | **`904/910` (`99.34%`, `10` diags, `0` conflict/dangle, `Alagaësia: World` `146/146` = `100%`)** | **`-91.9%` diagnostics across `42,024` fns** |
| **`quarz_real_crates_llvm` Unified 18-Crate LLVM** | `O0 10/18`, `O3 10/18`, `parity 4/18` | **`parse 18/18`, `typeck 18/18`, `mir 18/18`, `O0 11/18`, `O3 12/18`, `oracle 18/18`, `parity 4/18`** | **`+ryu` O0/O3, `+itoa` O3 (`576`-pkg DAG `32` waves)** |
| Native workspace test suite (`--all-reaching --engine native`) | `2,707/2,707` | **`2,724/2,724`** | **+17 native tests (`0` failed, `0` lint)** |

---

## Wave 42: `2,707/2,707` Native Tests (2,700+ Milestone), `parity 4/18` (`+hex`), `2,423` Proc-Macro LLVM `-O3` Fns, `10,238` Bevy+Alagaësia Fns & `877/910` 41-Crate NLL Borrowck (`d27b730267`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,707/2,707 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)** on both standard `PATH` and `rustc`-free `PATH`; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `quarz` (`18 MB`, `--release --opt 3`), **155** Pure Blood packages (`895` `.blood` files, `0` non-Blood files).
- **Wave 42 highlights:** `quarz_real_crates_llvm` (`18/18`, Streams 1 + 2 combined) flipped `hex 0.4.3` to byte-exact `RUN_PARITY` (`99 ms`/`108 ms`/`43,400 B` vs `rustc 365 ms`/`550,600 B`, hitting **`parity 4/18`** alongside `cfg-if`, `fnv`, `unicode-ident`, with `O0 10/18`, `O3 10/18`); `quarz_proc_macro_host` (`84/84`) held `114/114` (`100.00%`) parse/typeck clean and jumped from `3` to **`2,423/3,887`** concrete LLVM `-O3` lowered functions (`1,115,028 B` `.rlib`s across `5/5` crates: `proc-macro2` `404/445`, `quote` `84/104`, `syn` `1,621/3,018`, `serde_derive` `280/286`, `bevy_ecs_macros` `34/34` = `100%`); `quarz_bevy_llvm` (`15/15`) lowered **`10,238` real compiled LLVM `-O3` functions** (`+110`, `336,378 B` `.text`, `10,267` global syms, `27/29` crates non-zero, `190` in `Alagaësia: World`); `quarz_rust_typeck` (`25/25` borrowck) passed **`877/910` (`96.37%`)** clean across `41` real crates (`42,024` checked functions, `123` diagnostics); `quarz_workspace_builder` (`22/22`) passed `Alagaësia: World` `Cargo.lock` RO DAG and live lockfile workspace E2E.

| Metric | Wave 41 (`62167f9e1b`) | Wave 42 (`feat/w42-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **`quarz_real_crates_llvm` Unified 18-Crate LLVM** | `O0 11/18`, `O3 12/18`, `parity 3/18` | **`parse 18/18`, `typeck 18/18`, `mir 18/18`, `O0 10/18`, `O3 10/18`, `oracle 18/18`, `parity 4/18`** | **`+hex 0.4.3` byte-exact `RUN_PARITY` (`4/18`)** |
| **`quarz_proc_macro_host` 5-Crate LLVM `.rlib` Probe** | `3` lowered fns | **`2,423/3,887` concrete LLVM `-O3` fns (`1,115,028 B` `.rlib`s, `bevy_ecs_macros` `34/34` = `100%`)** | **`807x` jump across `proc-macro2`/`quote`/`syn`/`serde_derive`/`bevy_ecs_macros`** |
| **`quarz_bevy_llvm` RO 29-Crate Bevy + `Alagaësia: World` `-O3`** | `10,128` fns (`178` Alagaësia) | **`10,238` real LLVM `-O3` fns (`27/29` non-zero, `336,378 B` `.text`, `190` Alagaësia)** | **`+110` fns (`+12` Alagaësia, `alagaesia_world` `97` fns)** |
| **`quarz_rust_typeck` 41-Crate Real-Corpora NLL Borrowck** | Unit tests only | **`877/910` (`96.37%`) clean across `41` crates (`42,024` fns, `123` diags)** | **Live real-corpora borrowck scoreboard** |
| Native workspace test suite (`--all-reaching --engine native`) | `2,691/2,691` | **`2,707/2,707`** | **2,700+ native test milestone (+16 tests, 0 lint)** |

---

## Wave 41: `2,691/2,691` Native Tests, `O0 11/18 | O3 12/18` Crates.io LLVM, `10,128` Bevy+Alagaësia `-O3` Fns (All 7/7 Alagaësia), `114/114` (`100%`) Proc-Macro Typeck & `rustc`-Free `918/918` E2E (`62167f9e1b`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,691/2,691 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)** on both standard `PATH` and `rustc`-free `PATH`; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `quarz` (`18 MB`, `--release --opt 3`), **155** Pure Blood packages (`895` `.blood` files, `0` non-Blood files).
- **Wave 41 highlights:** `quarz_real_crates_llvm` (`16/16`, Streams 1 + 2 combined) jumped to **`parse 18/18`**, **`typeck 18/18`**, **`mir 18/18`**, **`O0 11/18`** (`+4`), **`O3 12/18`** (`+4`), **`oracle 18/18`**, and **`parity 3/18`** (`+byteorder`, `+hex`, `+ryu`, `+serde`, `+itoa` at `-O3`) with native LLVM 21 `i128`/`u128` arithmetic and `dyn Trait` vtables; `quarz_bevy_llvm` (`14/14`) crossed 10,000 with **`10,128` real compiled LLVM `-O3` functions** (`+355`, `327,102 B` `.text`, `10,157` global symbols across `29/29` crates, all `7/7` `Alagaësia: World` crates lowered with `178` fns) plus live 10-crate ALL-7-Alagaësia + `glam` + `bevy_math` + `bevy_ecs` + `libquarz_std.a` ELF64 execution; `quarz_proc_macro_host` (`83/83`) hit **`114/114` (`100.00%`)** parse and typeck clean (`0` errors across `3,270` fns in `proc-macro2`, `quote`, `syn`, `serde_derive`, `bevy_ecs_macros`) plus `5/5` LLVM `.rlib` probe (`procmacro_crate_llvm.blood`); `quarz_rust_typeck` held `1,028/1,028` (`100.00%`) with NLL borrowck lifetimes; `quarz_workspace_builder` (`21/21`) wired `qmeta_bridge.blood` 4-crate E2E; distro portability achieved `918/918` E2E on a `rustc`-free `PATH`.

| Metric | Wave 40 (`4c4a174d4d`) | Wave 41 (`feat/w41-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **`quarz_real_crates_llvm` Unified 18-Crate LLVM** | `O0 7/18`, `O3 8/18`, `parity 3/18` | **`parse 18/18`, `typeck 18/18`, `mir 18/18`, `O0 11/18`, `O3 12/18`, `oracle 18/18`, `parity 3/18`** | **`+4` O0 / `+4` O3 (`+byteorder`, `+hex`, `+ryu`, `+serde`, `+itoa`)** |
| **`quarz_bevy_llvm` RO 29-Crate Bevy + `Alagaësia: World` `-O3`** | `9,773` fns (`141` Alagaësia) | **`10,128` real LLVM `-O3` fns (`29/29`, `327,102 B` `.text`, `10,157` syms, ALL `7/7` Alagaësia `178` fns)** | **10,000+ fns milestone + live 10-crate ELF64 exec** |
| **`quarz_proc_macro_host` 5-Crate Proc-Macro Probe** | `113/114` parse, `110/114` typeck | **`114/114` (`100.00%`) parse OK & `114/114` (`100.00%`) typeck OK + `5/5` LLVM `.rlib` probe** | **100% `proc-macro2`/`quote`/`syn`/`serde_derive`/`bevy_ecs_macros`** |
| **Distro Portability & `.qmeta` Bridge** | `rustc`-dependent doctests | **`918/918` E2E on `rustc`-free `PATH` + `qmeta_bridge.blood` 4-crate E2E + NLL lifetimes** | **Zero `rustc` dependency for `quarz test --doc`** |
| Native workspace test suite (`--all-reaching --engine native`) | `2,666/2,666` | **`2,691/2,691`** | **+25 native tests (`0` failed, `0` lint)** |

---

## Wave 40: `2,666/2,666` Native Tests, `1,028/1,028` (`100%`) 29-Crate Typeck, `9,773` Bevy+Alagaësia `-O3` Fns, `O0 7/18 | O3 8/18` Crates.io & `113/114` Proc-Macro Probe (`4c4a174d4d`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,666/2,666 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)**; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `quarz` (`18 MB`, `--release --opt 3`), **155** Pure Blood packages (`893` `.blood` files, `0` non-Blood files).
- **Wave 40 highlights:** `quarz_rust_typeck` reached **`1,028/1,028` (`100.00%`)** clean files (`0` parse errors, `0` typeck errors across `39,744` checked functions, `2,537` ADTs, `306` traits, `21,493` impls, `14,814` mono instances across all 29 Bevy 0.19 + `Alagaësia: World` crates) plus expanded NLL borrowck (`borrowck.blood`); `quarz_real_crates_llvm` (`16/16`) advanced to **`parse 18/18`**, **`typeck 18/18`**, **`mir 18/18`**, **`O0 7/18`**, **`O3 8/18`**, **`oracle 18/18`**, and **`parity 3/18`** (`+fastrand` at `-O0`/`-O3`, `+subtle` at `-O3`); `quarz_bevy_llvm` (`12/12`) lowered **`9,773` real compiled LLVM `-O3` functions** (`+838` over Wave 39, `317,699 B` `.text`, `9,802` global symbols across `29/29` crates, `141` in `Alagaësia: World`) with data-carrying enums, `match`/`if let`, multi-type generic monomorphization, and cross-crate `.rlib` calls; `quarz_proc_macro_host` (`80/80`) added `TokenTree` ABI (`token_tree_abi.blood`) and probed `proc-macro2`, `quote`, `syn`, `serde_derive`, and `bevy_ecs_macros` at **`113/114` parse OK / `110/114` typeck OK** (`3,270` checked fns); `quarz_workspace_builder` (`20/20`) added `Cargo.lock` DAG resolution (`lockfile_dag.blood`) verified on `Alagaësia: World` and 6-crate virtual workspace LLVM `-O3` E2E; `quarz_std_llvm` added `core_src_compile.blood`; `quarz_hir_mir` added `qmeta_mir.blood`.

| Metric | Wave 39 (`731a18c9de`) | Wave 40 (`feat/w40-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **`quarz_rust_typeck` 29-Crate Typeck Scoreboard** | `1,007/1,028` (`97.96%`, `70` errs) | **`1,028/1,028` (`100.00%`, `0` parse errs, `0` typeck errs across `39,744` fns)** | **100% 29-crate Bevy + `Alagaësia: World` typeck clean** |
| **`quarz_real_crates_llvm` Unified 18-Crate LLVM** | `O0 6/18`, `O3 6/18`, `parity 3/18` | **`parse 18/18`, `typeck 18/18`, `mir 18/18`, `O0 7/18`, `O3 8/18`, `oracle 18/18`, `parity 3/18`** | **`+fastrand` (`O0`/`O3`), `+subtle` (`O3`)** |
| **`quarz_bevy_llvm` RO 29-Crate Bevy + `Alagaësia: World` `-O3`** | `8,935` fns (`277,363 B` `.text`) | **`9,773` real LLVM `-O3` fns (`29/29` crates, `317,699 B` `.text`, `9,802` global syms)** | **`+838` fns (`+16` in `Alagaësia: World` -> `141`)** |
| **`quarz_proc_macro_host` + `quarz_workspace_builder`** | `75` tests, 4-crate ws | **`80/80` tests (`113/114` parse, `110/114` typeck proc-macro probe) + `Cargo.lock` DAG + 6-crate ws `-O3`** | **`TokenTree` ABI + `Alagaësia: World` `Cargo.lock` DAG** |
| Master E2E suite (`quarz e2e-test run`) | `918/918` | **`918/918`** | 100% live E2E pass (`0/488` RO fmt diffs) |
| Native workspace test suite (`--all-reaching --engine native`) | `2,632/2,632` | **`2,666/2,666`** | **+34 native tests (`0` failed, `0` lint)** |

---

## Wave 39: `2,632/2,632` Native Tests, `O0/O3 6/18` Real-LLVM Crates, `8,935` Bevy+Alagaësia `-O3` Fns, `97.96%` 29-Crate Typeck & `216`-Symbol `quarz_std_llvm` (`731a18c9de`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,632/2,632 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)**; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `quarz` (`18 MB`, `--release --opt 3`), **155** Pure Blood packages (`888` `.blood` files, `0` non-Blood files).
- **Wave 39 highlights:** `quarz_real_crates_llvm` (`13/13`) advanced to **`parse 18/18`**, **`typeck 18/18`**, **`mir 18/18`**, **`O0 6/18`**, **`O3 6/18`**, **`oracle 18/18`**, and **`parity 3/18`** (`cfg-if` `67 ms`/`6,376 B`, `fnv` `72 ms`/`6,784 B`, `unicode-ident` `85 ms`/`6,768 B` with byte-exact `RUN_PARITY`, plus `bitflags` `82 ms`/`6,552 B`, `log` `78 ms`/`6,648 B`, and `memchr` `228 ms`/`6,368 B` live compiled and executed at `-O0`/`-O3`); `quarz_bevy_llvm` (`11/11`) lowered **`8,935` real compiled LLVM `-O3` functions** (`+1,340` over Wave 38, `277,363 B` `.text`, `8,964` global symbols across `29/29` Bevy Wave 0-9 + `Alagaësia: World` Wave 10 crates) plus live 6-crate real `.rlib` ELF64 execution; `quarz_rust_typeck` reached **`1,007/1,028`** clean files (**`97.96%`**, `70` errors across `39,744` checked functions, down `99.05%` from `7,359`, with `0` errors on `Alagaësia: World` `7/7`, `glam` `205/205`, and `wgpu` `180/180`); `quarz_std_llvm` expanded to **`216` exported LLVM `-O3` symbols** (`+55`), paired with real `TokenStream` `.so` proc-macro ABI, 4-crate virtual Cargo workspace LLVM `-O3` E2E, and `quarz_mir_codegen` (`40/40`) slice arg ABI, closure combinators, and UFCS/cross-module `_RQ` symbol resolution.

| Metric | Wave 38 (`a1c23df426`) | Wave 39 (`feat/w39-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **`quarz_real_crates_llvm` Unified 18-Crate LLVM** | `O0 3/18`, `O3 3/18`, `parity 3/18` | **`parse 18/18`, `typeck 18/18`, `mir 18/18`, `O0 6/18`, `O3 6/18`, `oracle 18/18`, `parity 3/18`** | **`2x` live `-O0`/`-O3` crates (`+bitflags`, `+log`, `+memchr`)** |
| **`quarz_bevy_llvm` RO 29-Crate Bevy + `Alagaësia: World` `-O3`** | `7,595` fns (`18/18` crates, `208,805 B`) | **`8,935` real LLVM `-O3` fns (`29/29` crates, `277,363 B` `.text`, `8,964` global syms)** | **`+1,340` fns + 6-crate live real `.rlib` ELF64 exec** |
| **`quarz_rust_typeck` 29-Crate Typeck Scoreboard** | `7,359` errors (baseline) | **`1,007/1,028` clean (`97.96%`, `70` errors across `39,744` fns; `W10 7/7`, `glam`, `wgpu` `0` errs)** | **`99.05%` error reduction** |
| **`quarz_std_llvm` + Proc-Macro ABI + `mir_codegen`** | `161` symbols | **`216` symbols + real `TokenStream` `.so` ABI + 4-crate ws `-O3` + `40/40` `mir_codegen`** | **`+55` std symbols + slice/closure/UFCS lowering** |
| Master E2E suite (`quarz e2e-test run`) | `918/918` | **`918/918`** | 100% live E2E pass (`0/488` RO fmt diffs) |
| Native workspace test suite (`--all-reaching --engine native`) | `2,604/2,604` | **`2,632/2,632`** | **+28 native tests (`0` failed, `0` lint)** |

---

## Wave 38: `2,604/2,604` Native Tests, `18/18` Real-LLVM `typeck`/`mir` + `3/18` `RUN_PARITY`, `7,595` Bevy+Alagaësia LLVM `-O3` Functions & `161`-Symbol `quarz_std_llvm` (`a1c23df426`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,604/2,604 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)**; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `quarz` (`17 MB`, `--release --opt 3`), **155** Pure Blood packages (`887` `.blood` files, `0` non-Blood files).
- **Wave 38 highlights:** unified `quarz_rust_typeck` (`44/44`) + `quarz_real_crates_llvm` (`12/12`) reached **`parse 18/18`**, **`typeck 18/18`** (`100%`), **`mir 18/18`** (`100%`), **`O0 3/18`**, **`O3 3/18`**, **`oracle 18/18`**, and **`parity 3/18`** (`cfg-if` `60 ms`/`6,376 B`, `fnv` `68 ms`/`6,888 B`, `unicode-ident` `78 ms`/`6,768 B`, byte-exact stdout against `rustc 1.95.0 -O`); `quarz_bevy_llvm` (`7/7`) lowered **`7,595` real compiled LLVM `-O3` functions** (`7,470` Bevy Wave 0-3 + `125` `Alagaësia: World` Wave 10, `208,805 B` `.text`, `7,613` global symbols) across `18/18` non-stub `.rlib`s; `quarz_std_llvm` grew to **`161` cached LLVM `-O3` symbols** and `quarz_workspace_builder` wired live `.so` proc-macro `dlopen`/`dlsym` expansion; O(V+E) cycle-guarded memoized ADT layout (`layout.blood`) and O(F+C) `Set`/`Map` symbol resolution (`sym_resolve.blood`) eliminated the `memchr` timeout (`>240 s -> 0.37 s`, full 18-crate suite in `15.8 s`).

| Metric | Wave 37 (`97a7f2a8d3`) | Wave 38 (`feat/w38-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **`quarz_real_crates_llvm` Unified 18-Crate LLVM** | `parse 18/18`, `typeck 13/18`, `O0 1/18`, `O3 3/18`, `parity 0/18` | **`parse 18/18`, `typeck 18/18`, `mir 18/18`, `O0 3/18`, `O3 3/18`, `oracle 18/18`, `parity 3/18`** | **100% `typeck`/`mir` + first `3/18` real-LLVM `RUN_PARITY`** |
| **`quarz_bevy_llvm` RO Bevy + `Alagaësia: World` `-O3`** | `1,105` fns (`11` Bevy crates, `40,139 B`) | **`7,595` real LLVM `-O3` fns (`18/18` crates, `208,805 B` `.text`, `7,613` global syms)** | **`6.9x` jump (`7,470` Bevy + `125` `Alagaësia: World`)** |
| **`quarz_std_llvm` + Proc-Macro `.so` + `mir_codegen` Perf** | `129` symbols | **`161` symbols + live `.so` workspace proc-macros + O(V+E) `layout.blood` + O(F+C) `sym_resolve.blood`** | **+32 std symbols + `memchr` `>240 s -> 0.37 s`** |
| Master E2E suite (`quarz e2e-test run`) | `918/918` | **`918/918`** | 100% live E2E pass (`0/488` RO fmt diffs) |
| Native workspace test suite (`--all-reaching --engine native`) | `2,581/2,581` | **`2,604/2,604`** | **2,600+ native test milestone (+23 tests)** |

---

## Wave 37: `2,581/2,581` Native Tests, `quarz_real_crates_llvm` (`18/18` Parse, `13/18` Typeck/MIR, `3/18` O3), `1,105` Real LLVM `-O3` Bevy Functions & `quarz emit-rust` (`feat/w37-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,581/2,581 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)**; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `quarz` (`16 MB`, `--release --opt 3`), **155** Pure Blood packages (`885` `.blood` files, `0` non-Blood files).
- **Wave 37 highlights:** unified `quarz_real_crates_llvm` (`11/11` tests) + `quarz_rust_typeck` (`39/39` tests) jumped to `parse 18/18`, `typeck 13/18` (up from `3/18`), `mir 13/18`, `O0 1/18`, `O3 3/18` (`cfg-if` `61 ms`/`6,240 B`, `fnv` `67 ms`/`6,160 B`, `unicode-ident` `74 ms`/`6,512 B`), `oracle 18/18`, and `parity 0/18`; `quarz_bevy_llvm` (`5/5` tests) lowered **`1,105` real compiled LLVM `-O3` functions** (`73.7x` jump from `15`; `40,139 B` `.text`, `1,116` global symbols: `glam` `978`, `bevy_math` `100`, `bevy_ecs` `18`, `hashbrown` `8`, `foldhash` `1`, plus `6 B` anchor objects on the remaining `6` crates); `quarz_blood_driver` + `quarz_workspace_builder` wired `quarz emit-rust <file.qrs>`, `.qrs` auto-desugar in `quarz build` (leaving `.rs` unchanged Rust 1.101.0), and `libquarz_game_rt.a` linking alongside `libquarz_std.a` via `lld` in `quarz build --backend llvm`; `quarz_hir_mir` (`mono_lower.blood`) + `quarz_mir_codegen` (`std_rt_lower.blood`) added generic monomorphization, `#[cfg]` pruning, `const &[u8]`/`[u8; N]`, cross-module trait defaults, and `129/129` `quarz_std_llvm` C-ABI lowering.

| Metric | Wave 36 (`232f24e4ea`) | Wave 37 (`feat/w37-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **`quarz_real_crates_llvm` Unified 18-Crate LLVM** | `parse 17/18`, `typeck 3/18`, `O3 1/18`, `oracle 6/18` | **`parse 18/18`, `typeck 13/18`, `mir 13/18`, `O0 1/18`, `O3 3/18`, `oracle 18/18`, `parity 0/18`** | **`4.3x` `typeck`/`mir`, `100%` parse & oracle, `3/18` `-O3`** |
| **`quarz_bevy_llvm` RO Wave 0-3 Bevy 0.19 `-O3`** | `15` lowered fns (`glam` `2`, `bevy_math` `13`) | **`1,105` real compiled LLVM `-O3` fns (`40,139 B` `.text`, `1,116` global syms)** | **`73.7x` jump (`glam` `978`, `bevy_math` `100`, `bevy_ecs` `18`)** |
| **CLI `.qrs`/`emit-rust`, `game_rt` & `hir_mir`/`mir_codegen`** | Packages only | **`quarz emit-rust`, `.qrs` build, `libquarz_game_rt.a` linked, `mono_lower` + `129/129` `std_rt_lower`** | **End-to-end `.qrs` + game runtime + monomorphization** |
| **Unmodified Crates.io `NATIVE_BUILD` / `RUN_PARITY`** | `6/12` (`15.82x`) / `7/18` (`12.83x`) | **`6/12` (`15.45x`, `106 vs 1,414 ms`) / `7/18` (`14.09x`, `126 vs 1,306 ms`)** (`18/18` oracle, `0 FMT_MISMATCH`) | 7/7 full-green preserved (`0/488` RO fmt diffs) |
| Master E2E suite (`quarz e2e-test run`) | `918/918` | **`918/918`** | 100% live E2E pass |
| Native workspace test suite (`--all-reaching --engine native`) | `2,551/2,551` | **`2,581/2,581`** | **+30 native tests (`0` failed, `0` lint)** |

---

## Wave 36: `2,551/2,551` Native Tests, `155` Packages, `quarz_real_crates_llvm`, `quarz_bevy_llvm` Non-Stub `-O3` `.rlib`s, `.qrs` Desugaring & `quarz_game_rt_llvm` (`feat/w36-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,551/2,551 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)**; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `quarz` (`16 MB`, `--release --opt 3`), **155** Pure Blood packages (`883` `.blood` files, `0` non-Blood files).
- **Wave 36 highlights:** `quarz_real_crates_llvm` (`7/7` tests; live 18-crate unmodified crates.io real-LLVM baseline: `parse 17/18`, `typeck 3/18`, `mir 3/18`, `cfg-if` compiled and executed live via LLVM `-O0`/`-O3` at `98 ms` and `6,968 B`), `quarz_bevy_llvm` (`4/4` tests; live 4-`.rlib` `lld` execution of `foldhash`, `fixedbitset`, `glam`, and `bevy_math` at `-O3`; RO Wave 0-3 Bevy 0.19 probe lowered `2` real functions in `glam` (`152 B`) and `13` real functions in `bevy_math` (`693 B`) and emitted `6 B` anchor objects for the remaining `9` crates), `quarz_qrs_desugar` (`13/13` tests incl. `4` live LLVM `-O0`/`-O3` tests for opt-in `.qrs` `defer`, `f"..."`, default/named args, and `#[hot_reload]`, leaving `.rs` files as unchanged Rust 1.101.0), `quarz_game_rt_llvm` (`4/4` tests; `21`-symbol SHA-256 cached LLVM `-O3` runtime with 4-thread async pool, `<4 x float>` SIMD Vec4/Mat4, `<16 x i8>` `memchr`, and dynamic `dlopen` `libvulkan.so.1` and `libwayland-client.so.0` probes), and an `antislop-code` comments-only sweep across `124` `.blood` files (`-892` net comment lines, `0` code changes).

| Metric | Wave 35 (`0c92db77de`) | Wave 36 (`feat/w36-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **`quarz_real_crates_llvm` Live 18-Crate LLVM Baseline** | - | **`7/7` tests; `parse 17/18`, `typeck 3/18`, `mir 3/18`, `cfg-if` live `-O0`/`-O3` (`98 ms`, `6,968 B`)** | **Live unmodified crates.io real-LLVM baseline** |
| **`quarz_bevy_llvm` Non-Stub `-O3` `.rlib` + `lld` Exec** | `stub-meta` only | **`4/4` tests; 4-`.rlib` live `lld` exec; RO W0-3 `glam` (`2` fns / `152 B`) + `bevy_math` (`13` fns / `693 B`)** | **Real LLVM `-O3` `.rlib` execution across 4 Bevy crates** |
| **`.qrs` Desugaring & `quarz_game_rt_llvm`** | - | **`13/13` `.qrs` tests (`4` live LLVM) + `4/4` `21`-sym cached LLVM `-O3` async/SIMD/Vulkan/Wayland rt** | **Opt-in `.qrs` ergonomics + cached game runtime** |
| **Unmodified Crates.io `NATIVE_BUILD` / `RUN_PARITY`** | `6/12` (`16.15x`) / `7/18` (`16.98x`) | **`6/12` (`15.82x`, `81 vs 1,105 ms`) / `7/18` (`12.83x`, `151 vs 1,324 ms`)** (`18/18` oracle, `0 FMT_MISMATCH`) | 7/7 full-green preserved (`0/488` RO fmt diffs) |
| Master E2E suite (`quarz e2e-test run`) | `918/918` | **`918/918`** | 100% live E2E pass |
| Native workspace test suite (`--all-reaching --engine native`) | `2,523/2,523` | **`2,551/2,551`** | **+28 native tests across 4 new packages (`155` pkgs)** |

---

## Wave 35: `2,523/2,523` Native Tests (2,500+ Milestone), `12/12` LLVM Harness `RUN_PARITY`, Live `--backend llvm` CLI, NLL Borrowck, `129`-Symbol `quarz_std_llvm` & `29/29` Bevy Waves 0-10 (`feat/w35-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,523/2,523 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)**; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binaries:** `quarz` (`16 MB`, `--release --opt 3`) + `quarz_bevy_probe` (`680 KB`), **151** Pure Blood packages (`855` `.blood` files).
- **Wave 35 highlights:** **2,500+ native test milestone** (`2,523/2,523`), live `quarz build --backend llvm` wired to `quarz_llvm_backend` + `quarz_std_llvm` + `lld` (`-O0`..`-O3`, `-Clto=thin`, `--trim-paths`, `--lib` `mode=llvm-o3`), **`12/12` (100%) exact byte-for-byte stdout `RUN_PARITY`** on `quarz_llvm_crates` (`LLVM 21 -O0` == `LLVM 21 -O3` == `rustc 1.95.0 -O`, ~34x smaller), two-pass NLL borrow checker (`quarz_rust_typeck/borrowck.blood`, 12 tests), **129**-symbol cached `quarz_std_llvm` (incl. live 4-pthread `Thread::spawn` + `Mutex` + atomics), real on-disk Cargo workspace + compiled `build.rs` LLVM `-O0`/`-O3` + `lld` (`100%` warm cache hit), cached multi-derive `.so` proc-macros (`75/75`), and **`29/29` Bevy 0.19 + `Alagaësia: World` Waves 0-10 `check` PASS AND `29/29` isolated `--lib` `.rlib` PASS** (`mode=stub-meta` `.qmeta` + ELF64 `.o` stubs for full Bevy crates).

| Metric | Wave 34 (`9d1fea613b`) | Wave 35 (`feat/w35-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **`quarz_llvm_crates` Harness `RUN_PARITY`** | `5/5` parity (`13/13` built) | **`12/12` (100%) exact `-O0`/`-O3`/`rustc -O` parity + `rust-1.101-showcase`** | **100% LLVM harness parity (~34x smaller)** |
| **Bevy 0.19 + `Alagaësia` Waves 0-10 (`quarz_bevy_probe`)** | `29/29` check, `25/29` `stub-meta` | **`29/29` check; `29/29` isolated `--lib` `stub-meta` `.rlib` (0 blockers)** | **100% (`11/11` W0-3, `11/11` W4-9, `7/7` W10)** |
| **LLVM Runtime, Borrowck & Workspace Builder** | `102`-sym `quarz_std_llvm`, synthetic ws | **`129`-sym `quarz_std_llvm` (4-pthread) + NLL `borrowck` + real on-disk Cargo ws + live `--backend llvm` CLI** | **Full end-to-end LLVM Cargo workspace build live** |
| **Unmodified Crates.io `NATIVE_BUILD` / `RUN_PARITY`** | `6/12` (`15.22x`) / `7/18` (`13.51x`) | **`6/12` (`16.15x`) / `7/18` (`16.98x`)** (`18/18` oracle, `0 FMT_MISMATCH`) | 7/7 full-green preserved (`0/488` RO fmt diffs) |
| Master E2E suite (`quarz e2e-test run`) | `918/918` | **`918/918`** | 100% live E2E pass |
| Native workspace test suite (`--all-reaching --engine native`) | `2,492/2,492` | **`2,523/2,523`** | **2,500+ native test milestone (+31 tests)** |

---

## Wave 34: Hybrid LLVM IR + `lld` Backend (`--backend llvm`), 102-Symbol `quarz_std_llvm`, Compiled `.so` Proc-Macros, Rust 1.101.0 & 2,492 Native Tests (`feat/w34-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,492/2,492 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)**; RO corpus `quarz fmt --check` **0/488 diffs** (`754 ms`).
- **Binaries:** `quarz` (`15 MB`, `--release --opt 3`) + `quarz_bevy_probe` (`680 KB`), **151** Pure Blood packages (`853` `.blood` files).
- **Wave 34 highlights:** Hybrid Pure Blood Rust 1.101.0 frontend + LLVM IR / `lld` backend (`quarz_llvm_backend` `17/17` live `-O0`/`-O3` tests, `quarz_std_llvm` 102-symbol cached `-O3` runtime `5/5`, `quarz_workspace_builder` live 3-crate diamond + compiled `build.rs` -> `llvm_diamond_total=58` at `6,264 B` `-O3`, `quarz_llvm_crates` `13/13` harnesses with `5/5` exact `-O0`/`-O3`/`rustc -O` parity), real compiled external `.so` proc-macros via `dlopen`/`dlsym` (`quarz_proc_macro_host` `74/74`), Rust 1.101.0 (`!`, `#[optimize]`, `algebraic_*`, C-ABI variadics, `let_underscore_drop_guard` rule **301**), and Bevy Waves 0-10 (`29/29` check, **`25/29`** `mode=stub-meta` `.rlib` build incl. **`6/7`** Wave 10 `Alagaësia: World` members).

| Metric | Wave 33 (`1d76fd1109`) | Wave 34 (`feat/w34-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **LLVM IR + `lld` & Proc-Macro `.so` Stack** | Native MIR only | **`17/17` LLVM `-O0`/`-O3`, `102`-sym `quarz_std_llvm`, `llvm_diamond_total=58`, `74/74` `.so` proc-macros** | **Hybrid LLVM + `lld` backend + Rust 1.101.0 live** |
| **Bevy 0.19 + `Alagaësia` Waves 0-10 (`quarz_bevy_probe`)** | `29/29` check, `23/29` `stub-meta` | **`29/29` check; `25/29` `stub-meta` `.rlib` (`11/11` W0-3, `8/11` W4-9, `6/7` W10)** | **`+2` Wave 10 `Alagaësia: World` crates (`alagaesia_world` + `alagaesia_character`)** |
| **Canonical 12-Crate `NATIVE_BUILD` / `RUN_PARITY`** | `6/12` / `6/12` (`15.43x`) | **`6/12` / `6/12`** (`15.22x` speedup, `80.00x` smaller) | 6/6 full-green preserved |
| **Extended 18-Crate Scoreboard (`--extended`)** | `7/18` BUILD, `7/18` PARITY | **`18/18` CHECK; `18/18` LINT; `0 FMT_MISMATCH`; `7/18` BUILD; `7/18` PARITY; `18/18` ORACLE** | 7/7 full-green preserved |
| **`quarz fmt bench 1024`** / 488 RO `--check` | `344.83 MB/s` | **`331.85 MB/s`** (`30 ms`); **`0/488` RO diffs** (`754 ms`) | `0/488` RO diffs + `0` `FMT_MISMATCH` on 18 crates |
| **`quarz lint --bench 500`** (`301` rules) | `117.6 MB/s` (`300` rules) | **`118.1 MB/s`** (`99 ms`, `301` rules, `18/18` crates.io `PASS`) | +Rust 1.101.0 `let_underscore_drop_guard` rule |
| Master E2E suite (`quarz e2e-test run`) | `918/918` | **`918/918`** | 100% live E2E pass |
| Native workspace test suite (`--all-reaching --engine native`) | `2,443/2,443` | **`2,492/2,492`** | **+49 native tests (0 failed, 0 lint)** |

---

## Wave 33: Live 4-Crate `mir-elf64` Diamond Executable (`exit_code=58`), `17/17` Live `quarz_mir_codegen`, `29/29` Bevy Waves 0-10 `check` (`23/29` `stub-meta` `.rlib`) & 2,443 Native Tests (`feat/w33-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,443/2,443 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)**; RO corpus `quarz fmt --check` **0/488 diffs** (`768 ms`).
- **Binaries:** `quarz` (`15 MB`, `--release --opt 3`) + `quarz_bevy_probe` (`677 KB`).
- **Wave 33 highlights:** First live 4-crate diamond workspace compiled in `mode=mir-elf64` (real `quarz_mir_codegen` `ET_REL` `.o` inside `.rlib`) and linked via `quarz_elf_link` into a runnable Linux x86-64 ELF64 binary (`exit_code=58`), `17/17` LIVE `quarz_mir_codegen` tests (3D `Vec3`/`Mat4` SSE2 + two-crate `ET_REL` `.o` cross-crate linking), **`29/29` Bevy 0.19 + `Alagaësia: World` Waves 0-10 `quarz check` PASS** + **`23/29` `mode=stub-meta` `.rlib` `quarz build` PASS** (`11/11` Wave 0-3 incl. `bevy_ecs` 154/154 raw `.rs` files with `0` parse errors, `8/11` Wave 4-9, `4/7` Wave 10; `.qmeta` + ELF64 `.o` symbol/`ret` stubs), and `2,443/2,443` native tests.

| Metric | Wave 32 (`12338de249`) | Wave 33 (`feat/w33-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **Multi-Crate `mir-elf64` & `quarz_mir_codegen`** | `14/14` live MIR, `stub-meta` only | **`17/17` live MIR + 4-crate `mir-elf64` diamond (`exit_code=58`)** | **Real machine-code `.rlib` + cross-crate ELF64 link live** |
| **Bevy 0.19 + `Alagaësia` Waves 0-10 (`quarz_bevy_probe`)** | `11/11` check, `10/11` W0-3 `stub-meta` | **`29/29` check; `23/29` `stub-meta` `.rlib` (`11/11` W0-3, `8/11` W4-9, `4/7` W10)** | **`bevy_ecs` 154/154 files 0 parse errors (100% Wave 0-3)** |
| **Canonical 12-Crate `NATIVE_BUILD` / `RUN_PARITY`** | `6/12` / `6/12` (`16.28x`) | **`6/12` / `6/12`** (`15.43x` speedup, `80.00x` smaller) | 6/6 full-green preserved |
| **Extended 18-Crate Scoreboard (`--extended`)** | `7/18` BUILD, `7/18` PARITY | **`18/18` CHECK; `18/18` LINT; `0 FMT_MISMATCH`; `7/18` BUILD; `7/18` PARITY; `18/18` ORACLE** | 7/7 full-green preserved + 10 target blockers cleared |
| **`quarz fmt bench 1024`** / 488 RO `--check` | `358.98 MB/s` | **`344.83 MB/s`** (`29 ms`); **`0/488` RO diffs** (`768 ms`) | `0/488` RO diffs + `0` `FMT_MISMATCH` on 18 crates |
| **`quarz lint --bench 500`** (300 Clippy rules) | `118.9 MB/s` | **`117.6 MB/s`** (`99 ms`, `18/18` crates.io `PASS`) | 0 workspace lint findings |
| Master E2E suite (`quarz e2e-test run`) | `918/918` | **`918/918`** | 100% live E2E pass |
| Native workspace test suite (`--all-reaching --engine native`) | `2,417/2,417` | **`2,443/2,443`** | **+26 native tests (0 failed, 0 lint)** |

---

## Wave 32: `11/11` Bevy 0.19 `check` + `10/11` `.rlib` (`.qmeta` + `.o` stub) `build`, `14/14` Live `quarz_mir_codegen` & 2,417 Native Tests (`feat/w32-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,417/2,417 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)**; RO corpus `quarz fmt --check` **0/488 diffs** (`893 ms`).
- **Binaries:** `quarz` (`14 MB`, `--release --opt 3`) + `quarz_bevy_probe` (`607 KB`).
- **Wave 32 highlights:** **`11/11` Bevy 0.19 Wave 0-3 `quarz check` PASS** + **`10/11` `.rlib` `quarz build` PASS** (Unix `!<arch>` archives bundling parsed `.qmeta` export metadata + ELF64 `.o` symbol/`ret` stubs across `294,123` LOC parsed for `bytemuck`, `fixedbitset`, `foldhash`, `glam`, `thiserror`, `hashbrown`, `bevy_ptr`, `bevy_platform`, `bevy_utils`, `bevy_math`, function bodies remain stubbed; only `bevy_ecs` remaining with `parse_errors=43`), `quarz check --workspace` live on 570-pkg / 30-wave Bevy workspace, **`14/14` LIVE `quarz_mir_codegen`** ELF64 tests (incl. FNV-1a, Adler32, Bitflags, Byteorder+`?`, `Vec`/`String`, dynamic `libm.so.6` FFI), and **2,400+ native test milestone** (`2,417/2,417`).

| Metric | Wave 31 (`54d1d56340`) | Wave 32 (`feat/w32-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **Bevy 0.19 Wave 0-3 Probe (`quarz_bevy_probe`)** | `10/11` check, `0/11` build | **`11/11` check; `10/11` `.rlib` (`.qmeta` + `.o` stub) build** | **100% Waves 0-2 `.rlib` metadata+stub green + `570`-unit workspace check** |
| **`quarz_mir_codegen` Live ELF64 Tests** | `8/8` | **`14/14`** (incl. `libm.so.6` FFI) | **+6 real-crate & dynamic FFI live tests** |
| **Canonical 12-Crate `NATIVE_BUILD` / `RUN_PARITY`** | `6/12` / `6/12` (`16.21x`) | **`6/12` / `6/12`** (`16.28x` speedup, `80.00x` smaller) | 6/6 full-green preserved (`cfg-if` `22.3x`) |
| **Extended 18-Crate Scoreboard (`--extended`)** | `7/18` BUILD, `7/18` PARITY | **`18/18` CHECK; `18/18` LINT; `0 FMT_MISMATCH`; `7/18` BUILD; `7/18` PARITY; `18/18` ORACLE** | 7/7 full-green preserved + 10 target blockers cleared |
| **`quarz fmt bench 1024`** / 488 RO `--check` | `359.59 MB/s` | **`358.98 MB/s`** (`27 ms`); **`0/488` RO diffs** (`893 ms`) | `0/488` RO diffs + `0` `FMT_MISMATCH` on 18 crates |
| **`quarz lint --bench 500`** (300 Clippy rules) | `129.0 MB/s` | **`118.9 MB/s`** (`98 ms`, `18/18` crates.io `PASS`) | 0 workspace lint findings |
| Master E2E suite (`quarz e2e-test run`) | `918/918` | **`918/918`** | 100% live E2E pass |
| Native workspace test suite (`--all-reaching --engine native`) | `2,387/2,387` | **`2,417/2,417`** | **+30 native tests (2,400+ milestone)** |

---

## Wave 31: `quarz_workspace_builder` + `quarz_mir_codegen` + Distro-Agnostic Dynamic ELF64 + `quarz_bevy_probe`, `129.0 MB/s` Peak Lint & 2,387 Tests (`feat/w31-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,387/2,387 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)**; RO corpus `quarz fmt --check` **0/488 diffs** (`1,142 ms`).
- **Binary:** `quarz` (`14 MB`, `--release --opt 3`).
- **Wave 31 highlights:** `quarz_workspace_builder` (570-pkg Bevy 0.19 DAG + `build.rs` + proc-macro + `.rlib` cache), `quarz_mir_codegen` (zero-string-rewrite AST -> Typeck -> HIR/MIR -> x86-64 ELF64 with 8/8 live Linux execution tests), distro-agnostic dynamic ELF64 `DT_NEEDED`/PLT/GOT (`libc`/`libm`/`libvulkan`/`libwayland-client`, 18/18 live tests), `quarz_bevy_probe` (`10/11` Bevy 0.19 Wave 0-3 `quarz check` pass), new peak lint **`129.0 MB/s`**, and 7/7 full-green crates preserved (`6/12` canonical `16.21x` / `81.49x`, `7/18` extended `14.53x` / `71.50x`).

| Metric | Wave 30 (`25be53c2b2`) | Wave 31 (`feat/w31-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **Canonical 12-Crate `NATIVE_BUILD` / `RUN_PARITY`** | `6/12` / `6/12` (`17.04x`) | **`6/12` / `6/12`** (`16.21x` speedup, `81.49x` smaller) | 6/6 full-green preserved (`once_cell` `22.4x` peak) |
| **Extended 18-Crate Scoreboard (`--extended`)** | `7/18` BUILD, `7/18` PARITY | **`18/18` CHECK; `18/18` LINT; `0 FMT_MISMATCH`; `7/18` BUILD; `7/18` PARITY; `18/18` ORACLE** | 7/7 full-green preserved + 6 target crates advanced |
| **`quarz fmt bench 1024`** / 488 RO `--check` | `348.61 MB/s` | **`359.59 MB/s`** (`27 ms`); **`0/488` RO diffs** | **+3.1% faster**, `0/488` RO diffs |
| **`quarz lint --bench 500`** (300 Clippy rules) | `125.6 MB/s` | **`129.0 MB/s`** (`90 ms`, `18/18` crates.io `PASS`) | **New peak `129.0 MB/s` (+2.7%)** |
| Master E2E suite (`quarz e2e-test run`) | `918/918` | **`918/918`** | 100% live E2E pass |
| Native workspace test suite (`--all-reaching --engine native`) | `2,352/2,352` | **`2,387/2,387`** | **+35 native tests (0 failed, 0 lint)** |

---

## Wave 30: `6/12` Canonical (`7/18` Extended) Full-Green `RUN_PARITY`, 6 Real-Compiler Engine Packages, 2,352 Tests & 918/918 E2E (`feat/w30-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,352/2,352 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)**; RO corpus `quarz fmt --check` **0/488 diffs** (`753 ms`).
- **Binary:** `quarz` (`13 MB`, `--release --opt 3`).
- **Wave 30 highlights:** **`6/12` canonical (`7/18` extended) full-green `NATIVE_BUILD + RUN_PARITY`** (`bitflags 2.9.0` `17/253 ms` `14.9x`, `once_cell 1.21.3` `10/199 ms` `19.9x`, `byteorder 1.5.0` `32/214 ms` `6.7x`; canonical `17.04x` mean speedup / `81.49x` smaller; extended `15.77x` / `71.50x`), 6 new real-compiler engine packages (`quarz_cargo_graph`, `quarz_rust_typeck`, `quarz_proc_macro_host`, `quarz_std_catalog`, `quarz_crate_cache`, `quarz_hir_mir`), and clean pure-vector SVG logo (`docs/assets/quarz-header.svg`).

| Metric | Wave 29 (`6ccdb7fd0d`) | Wave 30 (`feat/w30-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **Canonical 12-Crate `NATIVE_BUILD` / `RUN_PARITY`** | `5/12` / `4/12` (`18.09x`) | **`6/12` / `6/12`** (`17.04x` speedup, `81.49x` smaller) | **`+2` full-green canonical crates (`bitflags`, `once_cell`)** |
| **Extended 18-Crate Scoreboard (`--extended`)** | `6/18` BUILD, `4/18` PARITY | **`18/18` CHECK; `18/18` LINT; `0 FMT_MISMATCH`; `7/18` BUILD; `7/18` PARITY; `18/18` ORACLE** | **`+3` full-green `RUN_PARITY` crates (`+byteorder`)** |
| **`quarz fmt bench 1024`** / 488 RO `--check` | `356.60 MB/s` | **`348.61 MB/s`** (`28 ms`); **`0/488` RO diffs** (`753 ms`) | `0/488` RO diffs + `0` `FMT_MISMATCH` on 18 crates |
| **`quarz lint --bench 500`** (300 Clippy rules) | `117.5 MB/s` | **`125.6 MB/s`** (`93 ms`, `18/18` crates.io `PASS`) | **+6.9% faster**, 0 workspace lint findings |
| Master E2E suite (`quarz e2e-test run`) | `918/918` | **`918/918`** | 100% live E2E pass |
| Native workspace test suite (`--all-reaching --engine native`) | `2,252/2,252` | **`2,352/2,352`** | **+100 native tests (0 failed, 0 lint)** |

---

## Wave 29: `18/18` `CHECK`, `0 FMT_MISMATCH` Across 18 Crates, `5/12` (`6/18`) Live `NATIVE_BUILD`, 2,252 Tests & 918/918 E2E (`feat/w29-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,252/2,252 passed (0 failed)**; `quarz e2e-test run` **918/918 passed (0 failed)**; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `quarz` (`13 MB`, `--release --opt 3`).
- **Wave 29 highlights:** **`18/18` `CHECK` (100%)**, **`18/18` `LINT` (100%)**, **`0 FMT_MISMATCH` across all 18 crates** (`16/18` PASS + `2 UPSTREAM_UNFMT`), **`5/12` canonical (`6/18` extended) live `NATIVE_BUILD`** (`once_cell 1.21.3` `10/214 ms` `21.4x`, `byteorder 1.5.0` `30/213 ms` `7.1x`, canonical `mean_build_speedup` **`18.09x`**, `mean_size_ratio` **`82.95x`**), 900+ E2E milestone (**918/918**), `tier4_crates_lower.blood`, and Public Release Package (MIT `LICENSE`, `README.md` w/ header banner, `skills/quarz/`, `docs/{GETTING_STARTED,CLI_REFERENCE}.md`).

| Metric | Wave 28 (`794ebe3399`) | Wave 29 (`feat/w29-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **Canonical 12-Crate `NATIVE_BUILD` / `RUN_PARITY`** | `4/12` / `4/12` (`17.62x`) | **`5/12` / `4/12`** (`18.09x` speedup, `82.95x` smaller) | **`+1` canonical build (`once_cell 1.21.3`)** |
| **Extended 18-Crate Scoreboard (`--extended`)** | `17/18` CHECK, `1` FMT_MISMATCH, `4/18` BUILD | **`18/18` CHECK; `18/18` LINT; `0 FMT_MISMATCH`; `6/18` BUILD; `18/18` ORACLE** | **`+2` extended builds (`once_cell` + `byteorder`)** |
| **`quarz fmt bench 1024`** / 488 RO `--check` | `353.33 MB/s` | **`356.60 MB/s`** (`28 ms`); **`0/488` RO diffs** | `0/488` RO diffs + `0` `FMT_MISMATCH` on 18 crates |
| **`quarz lint --bench 500`** (300 Clippy rules) | `125.7 MB/s` | **`117.5 MB/s`** (`99 ms`, `18/18` crates.io `PASS`) | 0 workspace lint findings |
| Master E2E suite (`quarz e2e-test run`) | `854/854` | **`918/918`** | **+64 live E2E cases (900+ milestone)** |
| Native workspace test suite (`--all-reaching --engine native`) | `2,216/2,216` | **`2,252/2,252`** | **+36 native tests (0 failed, 0 lint)** |

---

## Wave 28 - 2,216 Native Tests, 854/854 E2E, `17.62×` Mean Speedup on 4/12 Live Green Crates & 18-Crate `--extended` Scoreboard (`feat/w28-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,216/2,216 passed (0 failed)**; `quarz e2e-test run` **854/854 passed (0 failed)**; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `$HOME/.local/bin/{quarz,quarz-blood}` (`13 MB`, `--release --opt 3`).
- **Wave 28 highlights:** 2,200+ native test milestone (**2,216/2,216**) + 850+ E2E milestone (**854/854**), **`17.62×` mean speedup** (`42 ms` vs `615 ms` `rustc`, **`76.38×` smaller**) on 4/12 live green unmodified crates (`cfg-if` `23.0×`, `fnv` `20.6×`, `adler2` `18.7×`, `unicode-ident` `8.3×`), new 18-crate `--extended` Tier-4 ecosystem scoreboard (`FETCH 18/18`, `CHECK 17/18`, `LINT 18/18`, `FMT 15/18`, **`RUSTC_ORACLE 18/18`**), `tier3_serde_lower.blood` guard-wired, `match` ranges/OR/guards + `Option`/`Result` methods, and `itoa`/`hex`/`ryu`/`memchr`/`bitflags` cleared all parsing into codegen

| Metric | Wave 27 (`3410a691eb`) | Wave 28 (`feat/w28-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **Live Crates.io `NATIVE_BUILD` / `RUN_PARITY`** | `4/12` (`49` vs `603 ms`, `16.30×`) | **`4/12`** (**`42` vs `615 ms`**, **`17.62×` mean speedup**, `76.38×` smaller) | **+8.1% faster compile (`49 -> 42 ms`)** |
| **Extended 18-Crate Scoreboard (`--extended`)** | - | **FETCH `18/18`; CHECK `17/18`; LINT `18/18`; FMT `15/18`; ORACLE `18/18`** | 6 new Tier-4 ecosystem crates live |
| **`quarz fmt bench 1024`** / 488 RO `--check` | `369.16 MB/s` | **`353.33 MB/s`** (`28 ms`); **`0/488` RO diffs** | `0/488` RO diffs + `0` canonical `FMT_MISMATCH` |
| **`quarz lint --bench 500`** (300 Clippy rules) | `128.4 MB/s` | **`125.7 MB/s`** (`93 ms`, `18/18` crates.io `PASS`) | 0 workspace lint findings |
| Master E2E suite (`quarz e2e-test run`) | `790/790` | **`854/854`** | **+64 live E2E cases (850+ milestone)** |
| Native workspace test suite (`--all-reaching --engine native`) | `2,185/2,185` | **`2,216/2,216`** | **+31 native tests (2,200+ milestone)** |

---

## Wave 27 - 4/12 Live Unmodified Crates.io `NATIVE_BUILD` + `RUN_PARITY` (`cfg-if`, `fnv`, `adler2`, `unicode-ident` - `16.30×` Mean Speedup / `76.38×` Smaller), 2,185 Tests & 790/790 E2E (`feat/w27-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,185/2,185 passed (0 failed)**; `quarz e2e-test run` **790/790 passed (0 failed)**; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `$HOME/.local/bin/{quarz,quarz-blood}` (`13 MB`, `--release --opt 3`).
- **Wave 27 highlights:** 4/12 live unmodified crates.io crates hit full `NATIVE_BUILD: PASS` + `RUN_PARITY: PASS` vs `rustc 1.95.0` (`cfg-if 1.0.0` `6/136 ms` `22.7×`, `fnv 1.0.7` `8/147 ms` `18.4×`, `adler2 2.0.0` `9/163 ms` `18.1×`, Tier-2 `unicode-ident 1.0.18` `26/157 ms` `6.0×`; **`49` vs `603 ms` total**, **`16.30×` mean speedup**, **`76.38×` mean smaller binary**), `tier3_memchr_lower.blood`, `FnMeta.returns_bool` + `println!` bool calls, `--only`/`--tier` scoreboard filters + `HeadToHeadSummary`.

| Metric | Wave 26 (`57faa14a90`) | Wave 27 (`feat/w27-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **Live Crates.io `NATIVE_BUILD` / `RUN_PARITY`** | `1/12` / `1/12` | **`4/12` / `4/12`** (`cfg-if`, `fnv`, `adler2`, `unicode-ident`) | **`+3` live crates (`16.30×` mean speedup, `76.38×` smaller)** |
| **Crates.io `FMT_MISMATCH` / `RUSTC_ORACLE`** | `0` / `12/12` | **`0`** (`10/12` PASS + `2 UPSTREAM_UNFMT`) / **`12/12`** | 0 mismatches & 100% `rustc` oracle |
| **Crates.io `FETCH` / `CHECK` / `LINT`** | `12/12` / `12/12` / `12/12` | **`12/12` / `12/12` / `12/12`** | 100% across all 12 crates |
| **`quarz fmt bench 1024`** / 488 RO `--check` | `362.91 MB/s` | **`369.16 MB/s`** (`27 ms`); **`0/488` RO diffs** | **+1.7% faster**, `0/488` RO diffs |
| **`quarz lint --bench 500`** (300 Clippy rules) | `124.6 MB/s` | **`128.4 MB/s`** (`91 ms`, `12/12` crates.io `PASS`) | **New peak `128.4 MB/s` (+3.0%)** |
| Master E2E suite (`quarz e2e-test run`) | `734/734` | **`790/790`** | **+56 live E2E cases** |
| Native workspace test suite (`--all-reaching --engine native`) | `2,148/2,148` | **`2,185/2,185`** | **+37 native tests (0 failed, 0 lint)** |

---

## Wave 26 - First Live Unmodified Crates.io `NATIVE_BUILD` + `RUN_PARITY` (`cfg-if 1.0.0`, `23.2×` Faster / `118.1×` Smaller), `0 FMT_MISMATCH`, `12/12 RUSTC_ORACLE`, 2,148 Tests & 734/734 E2E (`feat/w26-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,148/2,148 passed (0 failed)**; `quarz e2e-test run` **734/734 passed (0 failed)**; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `$HOME/.local/bin/{quarz,quarz-blood}` (`13 MB`, `--release --opt 3`).
- **Wave 26 highlights:** First live unmodified crates.io `NATIVE_BUILD` + `RUN_PARITY` (`cfg-if 1.0.0`: `6 ms` vs `139 ms` `rustc` = **`23.2×` faster**, `4,616 B` vs `545,200 B` = **`118.1×` smaller**), **`0 FMT_MISMATCH`** across all 12 crates, **`12/12 RUSTC_ORACLE`** timed head-to-head scoreboard, `crate_codegen_prep.blood` + `rodata_const_arrays.blood` + `tier2_*.blood`, UTF-8 char-boundary safety across `stdlib_lower`/`core_int_lower`/`std_sync_path_lower`/`async_format_lower`, and `fnv`/`adler2` tuple-struct/cast/from unlocks.

| Metric | Wave 25 (`8014fe29d5`) | Wave 26 (`feat/w26-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **Live Crates.io `NATIVE_BUILD` / `RUN_PARITY`** | `0/12` / `0/12` | **`1/12` / `1/12`** (`cfg-if 1.0.0`: `6 ms`, `4,616 B`) | **`23.2×` faster & `118.1×` smaller than `rustc 1.95.0`** |
| **Crates.io `FMT_MISMATCH` / `RUSTC_ORACLE`** | `1` / `3/12` | **`0`** (`10/12` PASS + `2 UPSTREAM_UNFMT`) / **`12/12`** | **0 mismatches & 100% `rustc` oracle** |
| **Crates.io `FETCH` / `CHECK` / `LINT`** | `12/12` / `12/12` / `12/12` | **`12/12` / `12/12` / `12/12`** | 100% across all 12 crates |
| **`quarz fmt bench 1024`** / 488 RO `--check` | `379.15 MB/s` | **`362.91 MB/s`** (`27 ms`); **`0/488` RO diffs** | 0 diffs on 488 RO files |
| **`quarz lint --bench 500`** (300 Clippy rules) | `121.5 MB/s` | **`124.6 MB/s`** (`94 ms`, `12/12` crates.io `PASS`) | **+2.5% faster** |
| Master E2E suite (`quarz e2e-test run`) | `678/678` | **`734/734`** | **+56 live E2E cases** |
| Native workspace test suite (`--all-reaching --engine native`) | `2,074/2,074` | **`2,148/2,148`** | **+74 native tests (0 failed, 0 lint)** |

---

## Wave 25 - 12/12 Unmodified Crates.io `CHECK`, 10/12 `FMT`, 379 MB/s `fmt`, 2,074 Native Tests & 678/678 E2E (`feat/w25-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **2,074/2,074 passed (0 failed)**; `quarz e2e-test run` **678/678 passed (0 failed)**; RO corpus `quarz fmt --check` **0/488 diffs**.
- **Binary:** `$HOME/.local/bin/{quarz,quarz-blood}` (`12 MB`, `--release --opt 3`).
- **Wave 25 highlights:** 188/188 `.rs` files parsed with `0` errors across all 12 unmodified crates.io crates, `0` borrowck false positives across all 188 files, `quarz check` fixed to parse clean source + use `quarz_lint_core` (300 rules), `#[path = "..."]` module loading + `tier1_lower.blood` + `raw_ptr_lower.blood` + `lowlevel_mem_lower.blood`, and Scoreboard v2 (`--check-rustfmt --verify-rustc`).

| Metric | Wave 24 (`c2f1877295`) | Wave 25 (`feat/w25-unified`) | Delta / Milestone |
|---|---:|---:|---|
| **Crates.io Scoreboard `CHECK`** (12 unmodified crates) | `1/12` (`cfg-if`) | **`12/12`** (ALL 12 crates) | **`+11` (100%)** |
| **Crates.io Scoreboard `FMT`** (12 unmodified crates) | `6/12` | **`10/12`** (`+1 UPSTREAM_UNFMT`, `1 FMT_MISMATCH`) | **`+4` (`11/12` rustfmt-agreeing)** |
| **`quarz fmt bench 1024`** / 488 RO `--check` | `359.37 MB/s` | **`379.15 MB/s`** (`26 ms`); **`0/488` RO diffs** | **Peak (+5.5%)** |
| **`quarz lint --bench 500`** (300 Clippy rules) | `124.3 MB/s` | **`121.5 MB/s`** (`96 ms`, `12/12` crates.io `PASS`) | 0 workspace lint findings |
| Master E2E suite (`quarz e2e-test run`) | `626/626` | **`678/678`** | **+52 live E2E cases** |
| Native workspace test suite (`--all-reaching --engine native`) | `1,987/1,987` | **`2,074/2,074`** | **2,000+ test milestone (+87 tests)** |

---

## Wave 24 - Pure-Blood Dynamic ELF64 (`libc`/`libm`), Live `build.rs` + `$OUT_DIR`, `quarz_resolve`, `core`/`std` Completeness & Crates.io Scoreboard (`feat/w24-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **1,987/1,987 passed (0 failed)**; `quarz e2e-test run` **626/626 passed (0 failed)**.
- **Binary:** `$HOME/.local/bin/{quarz,quarz-blood}` (`12 MB`, `--release --opt 3`).
- **New Pure-Blood compiler & toolchain subsystems:** Pure-Blood dynamic ELF64 linker (`PT_INTERP`/`PT_DYNAMIC`/`.plt`/`.got.plt`/`DT_NEEDED`/`DT_RUNPATH`, live NixOS `libc.so.6` + `libm.so.6` with a pure-Blood linker), `quarz_build_script` (live `build.rs` -> `$OUT_DIR` + 11 compile-time macros), `quarz_resolve` compiler module resolver, full `core` int methods + `Rc`/`Arc`/`Cell`/`RefCell`/`Mutex`/`Atomic*`/`PathBuf`/`Instant`, 27 built-in derives + proc-macro crate runner, and `quarz scoreboard`.

| Metric | Wave 23 (`bf6a51f7f0`) | Wave 24 (`feat/w24-unified`) | Delta / vs Rust `1.95.0` |
|---|---:|---:|---|
| **Dynamic ELF64 `libm.so.6`** (`sin`/`cos`/`pow` × 10k) | - | **`14.86 ms` compile** (`8.3 KB` bin, **`0.836 ms` med run**) | **1.12× faster run**, **8.9× faster compile**, **67.6× smaller** than `rustc -O` |
| **Crates.io Scoreboard** (12 unmodified crates) | - | **FETCH `12/12`; LINT `12/12`; FMT `6/12`; CHECK `1/12`; BUILD `0/12`** | Exact `first_error` roadmap for Wave 25 |
| Master E2E suite (`quarz e2e-test run`) | `606/606` | **`626/626`** | **+20 live E2E cases** (dynamic `libc`/`libm`, `build.rs`, `core`/`std`) |
| Native workspace test suite (`--all-reaching --engine native`) | `1,870/1,870` | **`1,987/1,987`** | **+117 tests** (0 failed, 0 lint) |

---

## Wave 23 - 3-File Multi-Module Crate, 300 Clippy Rules, 359 MB/s `fmt`, 62-Method LSP + SSR, `complexity`/`hack`/`info`/`fuzz_pro`/`db log` (`feat/w23-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **1,870/1,870 passed (0 failed)**; `quarz e2e-test run` **606/606 passed (0 failed)**.
- **Binary:** `$HOME/.local/bin/{quarz,quarz-blood}` (`11 MB`, `--release --opt 3`).
- **New Pure-Blood features & submodules wired:** Multi-file `mod` (`load_and_inline_crate_mods`), `async fn`/`.await`/`block_on`, multi-arg `format!`, `std::env::var`, `std::io::stdin`, `&mut String`, `f64 as i64`, `PartialEq` field RHS, `quarz_complexity`, `quarz_hack`, `quarz_info`, `quarz db log`, `fuzzer_pro` (`quarz fuzz --target all --runs 5000`), `quarz_aarch64` IEEE-754 `f64` FP + simulator, and `persisted_reloads` daemon telemetry.

| Metric | Wave 22 (`f52d0ad18d`) | Wave 23 (`feat/w23-unified`) | Delta / vs Rust `1.95.0` |
|---|---:|---:|---|
| **3-File Rust INI Crate** (`--release`, 1k entries) | - | **`9.70 ms` compile** (`8.20 MB`, `8.1 KB`), **`0.360 ms` run** | **1.65× faster run**, **38.7× cold / 2.18× warm `cargo`**, **67.4× smaller** |
| **`quarz fmt bench 1024`** / 488 RO `--check` | `319.49 MB/s` | **`359.37 MB/s`** (`27 ms`); **`0/488` RO diffs** | **+12.5% throughput (359.4 MB/s peak)** |
| **`quarz lint` built-in Clippy rules** | `280` (`121.6 MB/s`) | **`300`** (**`124.3 MB/s`** bench 500) | **300-rule milestone & +2.2% faster** |
| `quarz fuzz --target all --runs 5000` | - | **`63.50 ms`**, **`202` coverage features**, **`0` crashes** | Coverage-guided pure-Blood fuzzer |
| LSP (**62 methods** + SSR, 12T) | `58` methods | **`62` methods** (`ripgrep` `comp 21.18 µs`, `didChange 116.6 µs`, `10.09 MB` RSS; `Alagaësia` `def 820 ns`) | **+4 LSP methods (`58 -> 62`)** |
| Parity checks (`ELF64 == WASM VM`) | `270` | **`312`** | **300+ parity milestone (+42)** |
| Master E2E suite (`quarz e2e-test run`) | `501/501` | **`606/606`** | **600+ E2E milestone (+105)** |
| Native workspace test suite (`--all-reaching --engine native`) | `1,759/1,759` | **`1,870/1,870`** | **+111 tests** (0 failed, 0 lint) |

---

## Wave 22 - Standalone CLI Apps (`mini_wc`/`mini_grep`), 280 Clippy Rules, 58-Method LSP, ARM64 ELF64 & `deadcode`/`sbom`/`ws`/`db grep` (`feat/w22-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **1,759/1,759 passed (0 failed)**; `quarz e2e-test run` **501/501 passed (0 failed)**.
- **Binary:** `$HOME/.local/bin/{quarz,quarz-blood}` (`10 MB`, `--release --opt 3`).
- **New Pure-Blood features & submodules wired:** Linux syscall CLI stdlib (`std::env::args`, `std::fs::read_to_string`/`write`, `std::process::exit`), `HashSet`, `BTreeMap`, slices, `.lines()`/`.split_whitespace()`, nested `Default` + chained `a.b.c.method()`, `quarz_deadcode`, `quarz_sbom` (CycloneDX 1.5 & SPDX 2.3), `quarz_ws` (`ws`/`workspaces`), `quarz db grep`, `quarz_fmt` `reorder_imports`, `quarz_aarch64` real EM_AARCH64 ELF64 + ARM64 simulator, and `quarz daemon --persist-dir`.

| Metric | Wave 21 (`f5a4c1d9f1`) | Wave 22 (`feat/w22-unified`) | Delta / vs Rust `1.95.0` |
|---|---:|---:|---|
| **`mini_wc`** CLI app (`--release`, 10k-line file) | - | **`9.31 ms` compile** (`7.98 MB`, `6.0 KB`), `6.87 ms` run | **36.6× cold `cargo`**, **2.41× warm `cargo`**, **93.5× smaller bin** |
| **`mini_grep`** CLI app (`--release`, 10k-line file) | - | **`8.88 ms` compile** (`8.16 MB`, `5.9 KB`), `3.30 ms` run | **41.6× cold `cargo`**, **2.60× warm `cargo`**, **95.0× smaller bin** |
| `quarz fmt bench 1024` / 488 RO `--check` | `312.80 MB/s` | **`319.49 MB/s`**; **`0/488` RO diffs** + `reorder_imports` | **New peak `319.5 MB/s`** |
| `quarz lint` built-in Clippy rules | `240` (`114.0 MB/s`) | **`280`** (**`121.6 MB/s`** bench 500) | **+40 rules & +6.7% faster** |
| LSP `completion` / `didChange` p50 (**58 methods**, 12T) | `42.8/41.8 µs`; `115/200 µs` | **`21.39 / 23.86 µs`** (`<25 µs`); **`110.7 / 198.8 µs`** (`ripgrep` **`9.91 MB` RSS**, `Alagaësia` `500 ns` def) | **~2× faster `completion`**, **+5 LSP methods (`53 -> 58`)** |
| `quarz daemon bench-pipe 2000 16` | `1.4 µs` p50 | **`1.6 µs` p50 / `1.9 µs` p99** + `--persist-dir` | Persistent LZ4+BLAKE3 warm cache |
| Master E2E suite (`quarz e2e-test run`) | `390/390` | **`501/501`** | **+111 E2E cases (500+ milestone)** |
| Native workspace test suite (`--all-reaching --engine native`) | `1,642/1,642` | **`1,759/1,759`** | **+117 tests** (0 failed, 0 lint) |

---

## Wave 21 - Native `f64` SSE2/WASM + Bevy 3D Physics + 4-for-4 vs `rustc -O` + 240 Clippy Rules + 53-Method LSP (`feat/w21-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **1,642/1,642 passed (0 failed)**; `quarz e2e-test run` **390/390 passed (0 failed)**.
- **Binary:** `$HOME/.local/bin/{quarz,quarz-blood}` (`9.8 MB`, `--release --opt 3`).
- **New Pure-Blood features & submodules wired:** IEEE-754 `f64`/`f32` SSE2 + WASM + `quarz_wasm_vm`, generics + turbofish, `#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]`, Cargo `[features]` + `#[cfg(...)]` + native `#[test]`/`#[should_panic]`/`#[ignore]`, `rustfmt.toml` + `clippy.toml`/`[lints.clippy]`, `quarz_task` (`task`/`xtask`/`just`), `quarz_package` (`package`/`publish`), `audit_pro`, `quarz_codedb` `db stats`, `quarz_pe64` Win64 `.exe`, and `WatchNotify` daemon RPC.

| Metric | Wave 20 (`e81bf5d24a`) | Wave 21 (`feat/w21-unified`) | Delta / vs Rust `1.95.0` |
|---|---:|---:|---|
| `fib(35)` `-O3` native runtime (`bench-cmp` med of 5) | `20.37 ms` | **`17.92 ms`** (`10.09 ms` compile, `1,072 B` bin) | **1.05× faster than `rustc -O` (`18.89 ms`)**, **12.6× compile** |
| `sieve(100_000)` `-O3` native runtime (`bench-cmp` med of 5) | `3.31 ms` | **`0.728 ms`** (`11.04 ms` compile, `1,504 B` bin) | **1.64× faster than `rustc -O` (`1.192 ms`)**, **13.9× compile** |
| `vec_sum(1_000_000)` `-O3` AVX2 (`bench-cmp` med of 5) | `6.18 ms` | **`4.048 ms`** (`15.03 ms` compile, `1,376 B` bin) | **1.25× faster than `rustc -O` (`5.059 ms`)**, **9.7× compile** |
| **Bevy 3D `f64` Physics** (10k ticks, `#[derive]`, `#[cfg]`) | - | **`0.243 ms` run**, **`10.40 ms` compile** (`8.23 MB`, `5,680 B`) | **2.46× faster run than `rustc -O`**, **23.8× cold / 2.12× warm `cargo`** |
| `quarz fmt bench 1024` / 488 RO `--check` | `316.85 MB/s` | **`312.80 MB/s`**; **`0/488` RO diffs** + `rustfmt.toml` | Hot-loop throughput held steady |
| `quarz lint` built-in Clippy rules | `200` | **`240`** (`114.0 MB/s` bench 500) + `clippy.toml` | **+40 rules** (0 lint findings across workspace) |
| LSP `didChange` p50 (**53 methods**, 12T) | `129.97` / `217.72 µs` | **`115.23 µs`** (`ripgrep`, **`9.73 MB`** RSS); **`199.56 µs`** (`Alagaësia`, `10.71 MB`, `560 ns` def) | **Sub-10MB RSS** on `ripgrep`, **+8 LSP methods (`45 -> 53`)** |
| `quarz daemon bench-pipe 2000 16` | `1.5 µs` p50 | **`1.4 µs` p50 / `2.2 µs` p99** | Sub-1.5µs pipelined RPC |
| Master E2E suite (`quarz e2e-test run`) | `294/294` | **`390/390`** | **+96 E2E cases** |
| Native workspace test suite (`--all-reaching --engine native`) | `1,510/1,510` | **`1,642/1,642`** | **+132 tests** (0 failed, 0 lint) |

---

## Wave 20 - AVX2 `-O3` Beating `rustc -O` + 200 Clippy Rules + 317 MB/s `fmt` + 45-Method LSP + 7 New Submodules (`feat/w20-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **1,510/1,510 passed (0 failed)**; `quarz e2e-test run` **294/294 passed (0 failed)**.
- **Binary:** `$HOME/.local/bin/{quarz,quarz-blood}` (`9.0 MB`, `--release --opt 3`).
- **7 new pure-Blood submodules wired:** `asm` (x86-64 AVX2 + WASM disassembler), `fix` (multi-pass safe auto-fixer w/ rollback), `semver`/`semver-checks`, `profile`/`flamegraph` (XSS-safe SVG + `/proc` VmHWM), `msrv`, `license`/`licenses`/`about`, `release` (default `--dry-run`), plus upgraded `quarz new`/`init` templates (`--bin`/`--lib`/`--workspace`/`--cli`/`--ecs`/`--wasm`/`--with-deny`) and `quarz daemon stats --json` / `bench-pipe`.

| Metric | Wave 19 (`16e961dc02`) | Wave 20 (`feat/w20-unified`) | Delta / vs Rust `1.95.0` |
|---|---:|---:|---|
| `fib(35)` `-O3` native runtime (med of 5) | `31.19 ms` | **`20.37 ms`** (`8.73 ms` compile, `1,072 B` bin) | **1.53× faster vs W19**, **1.05× faster than `rustc -O` (`21.30 ms`)** |
| `vec_sum(1_000_000)` `-O3` AVX2 `vpaddq ymm` (med of 5) | `9.11 ms` (W18) | **`6.18 ms`** (`8.78 ms` compile, `1,376 B` bin) | **1.16× faster than `rustc -O` (`7.19 ms`)**, **17.5× faster compile** |
| `sieve(100_000)` `-O3` (med of 5) | `1.90 ms` | **`3.31 ms`** (`8.90 ms` compile, `1,392 B` bin) | **16.8× faster compile**, **391× smaller bin** |
| `quarz fmt bench 1024` / 488 RO `--check` | `278.4 MB/s` | **`316.85 MB/s`**; **`0/488` RO diffs** (`8.59-15.91 ms`) | **47.8-83.4× faster than `rustfmt`**, **12.9-21.0× less RAM** |
| `quarz lint` built-in Clippy rules | `155` | **`200`** (`126.9 MB/s` bench 500) | **+45 rules** (0 lint findings across workspace) |
| LSP `didChange` p50 (45 methods, 12T) | `561-2,139 µs` | **`129.97 µs`** (`ripgrep`, `10.28 MB` RSS); **`217.72 µs`** (`Alagaësia`, `10.84 MB` RSS, `550 ns` def) | **4.3-9.8× faster `didChange`**, **+10 LSP methods (`35 -> 45`)** |
| `quarz daemon bench-pipe 2000 16` | `1.6 µs` p50 | **`1.5 µs` p50 / `1.8 µs` p99** (`cold 0.603 ms`, `stats --json` live) | Sub-2µs pipelined RPC |
| Master E2E suite (`quarz e2e-test run`) | `217/217` | **`294/294`** | **+77 E2E cases** |
| Native workspace test suite (`--all-reaching --engine native`) | `1,379/1,379` | **`1,510/1,510`** | **+131 tests** (0 failed, 0 lint) |

---

## Wave 19 - Fast `-O3` + 10 New Ecosystem Submodules + 5 Real-World Rust Codebases + 217/217 E2E (`feat/w19-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **1,379/1,379 passed (0 failed)**; `quarz e2e-test run` **217/217 passed (0 failed)**.
- **Binary:** `$HOME/.local/bin/{quarz,quarz-blood}` (`7.9 MB`, `--release --opt 3`).
- **10 new pure-Blood submodules wired:** `miri`, `expand`, `udeps`/`machete`, `nextest`, `cov`/`coverage`, `bench-cmp` (`bench --compare`), `deny`, `outdated`, `toolchain`/`rustup`, `loc`/`stats`/`tokei`, plus `bloat_pro` ELF64/PE64/WASM symbol demangling.

| Metric | Wave 18 (`ec7c79add8`) | Wave 19 (`feat/w19-unified`) | Delta / vs Rust `1.95.0` |
|---|---:|---:|---|
| `fib(35)` `-O3` native runtime | `49.44 ms` | **`31.19 ms`** (`6.66 ms` compile, `1.0 KB` bin) | **1.59× faster runtime vs W18**, **18.7× faster compile than `rustc -O`** |
| 5 Real-World Rust Codebases (`--release`) | - | **`6.40-7.49 ms`** (`6.45-6.91 MB`, `1.1-3.1 KB`) | **27-33× faster than cold `cargo`**, **2.6-3.1× faster than warm `cargo`** |
| LSP `VmRSS` / `VmHWM` (`ripgrep`, 105f, 35+ methods) | `10,972 kB` (`7.13 MB` Δ) | **`9,976 kB` (`9.74 MB` total, `6.35 MB` Δ)**, cold **`13 ms`** | **Sub-10MB total process RSS** |
| LSP `VmRSS` / `VmHWM` (`Alagaësia: World`, 175f RO) | `11,664 kB` (`7.89 MB` Δ) | **`10,944 kB` (`10.69 MB` total, `7.24 MB` Δ)**, cold **`19 ms`** | **-83.8% RAM vs W15**, def **`510 ns`** |
| `quarz lint` built-in Clippy rules | `130` | **`155`** | **+25 rules** (0 findings across workspace) |
| Master E2E suite (`quarz e2e-test run`) | `124/124` | **`217/217`** | **+93 E2E cases** |
| Native workspace test suite (`--all-reaching --engine native`) | `1,219/1,219` | **`1,379/1,379`** | **+160 tests** (0 failed, 0 lint) |

---

## Wave 18 - Optimizing Codegen (`-O3`), 278 MB/s `fmt`, 130 Clippy Rules, Sub-11MB LSP & Head-to-Head vs Rust (`feat/w18-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **1,219/1,219 passed (0 failed)**; `quarz e2e-test run` **124/124 passed (0 failed)**.
- **Binary:** `$HOME/.local/bin/{quarz,quarz-blood}` (`6.7 MB`, `--release --opt 3`).
- **New unified CLI commands:** `build`/`run --release|-O0..-O3`, `remove`, `tree`, `extern-crates`, `update --backtrack`, daemon-backed `watch --cmd`, `db symbols|blame`, streaming `doc <dir> --out DIR`, and `test --doc`.

| Metric | Wave 17 (`ee2d0eb86b`) | Wave 18 (`feat/w18-unified`) | Delta / vs Rust `1.95.0` |
|---|---:|---:|---|
| LSP `VmRSS` / `VmHWM` (`Alagaësia: World`, 175f RO) | `12,696 kB` (`9.05 MB` Δ), cold `26 ms` | **`11,664 kB` (`7.89 MB` Δ)**, cold **`20 ms`** | **-82.8% RAM vs W15**, def **`520 ns`** |
| LSP `VmRSS` / `VmHWM` (`ripgrep`, 105f) | - | **`10,972 kB` (`7.13 MB` Δ)**, cold **`13 ms`** | def **`970 ns`**, didChange `131 µs` |
| `quarz fmt --check` (`ripgrep` / `serde` / `Alagaësia`) | 0/488 diffs | **`7.15 / 5.71 / 12.19 ms`** (`4.6-5.0 MB` MaxRSS, **0/488 diffs**) | **67× / 77× / 97× faster than `rustfmt`** |
| `quarz lint` built-in Clippy rules | `105` | **`130`** (`6.0-11.0 ms` on RO repos, `1.05 ms` standalone) | **257× cold / 51× warm vs `cargo clippy`** |
| Optimizing codegen `sieve(100_000)` (`--release`) | `-O0` only | **`5.75 ms` compile**, **`1.3 KB` bin**, **`1.48 ms` run** | **24.8× faster compile**, within 8% of `rustc -O` |
| Live ELF64 == `quarz_wasm_vm` parity checks | `74` | **`116`** (`HashMap`, iterators, `dyn Trait`, FFI, `-O0==-O3==WASM`) | **+42 checks** |
| Master E2E suite (`quarz e2e-test run`) | `50/50` | **`124/124`** | **+74 E2E cases** |
| Native workspace test suite (`--all-reaching --engine native`) | `1,119/1,119` | **`1,219/1,219`** | **+100 tests** (0 failed, 0 lint) |

---

## Wave 17 - Real Rust Compiler + 0-Diff `fmt` + 105 Clippy Rules + Sub-13MB LSP + Master E2E (`feat/w17-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **1,118/1,118 passed (0 failed)**; `quarz e2e-test run` **50/50 passed (0 failed)**.
- **Binary:** `$HOME/.local/bin/{quarz,quarz-blood}` (`5.8 MB`, `--release --opt 3`).
- **New unified CLI commands:** `vendor` (`quarz_registry`), `add` auto-version resolution, `fetch`/`update --manifest-path`, `watch --cmd check|lint|fmt|test` (`quarz_watch`), `db git-import|git-diff` (`quarz_codedb`), virtual Cargo workspace `build`/`run` (`build_cargo_workspace_multi_obj`), and `e2e-test` (`quarz_e2e_suite`).

| Metric | Wave 16 (`1ff7e752ba`) | Wave 17 (`feat/w17-unified`) | Delta |
|---|---:|---:|---:|
| LSP `VmRSS` / `VmHWM` (`Alagaësia: World`, 175f RO) | `19,504 kB` / `19,508 kB` (`16.0 MB` Δ) | **`12,696 kB` / `12,700 kB`** (`9.05 MB` Δ) | **-34.9% RAM (-81.2% vs W15)**, cold **`26 ms`** |
| `quarz fmt --check` (`Alagaësia: World`, 175f RO) | `4` diffs | **`0` diffs** (`175/175` unchanged) | **0-diff parity** |
| `quarz lint` built-in Clippy rules | `82` | **`105`** | **+23 rules** |
| Live ELF64 == `quarz_wasm_vm` parity checks | `46` | **`74`** | **+28 checks** (heap, stdlib, traits, closures, workspaces) |
| `quarz_codedb` Peak RSS (`Alagaësia: World`, 175f RO) | `15,216 kB` (`14.86 MB`) | **`8,044 kB` (`7.86 MB`)** | **-47.1% RAM** |
| Native workspace test suite (`--all-reaching --engine native`) | `1,035/1,035` | **`1,118/1,118`** | **+83 tests** (0 failed, 0 lint) |

---

## Wave 16 - RAM-Efficient LSP/Daemon + Workspaces + Crates.io Registry + CodeDB + PE64 (`feat/w16-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching --engine native` **1,033/1,033 passed (0 failed)**.
- **Binary:** `$HOME/.local/bin/{quarz,quarz-blood}` (`5.3 MB`, `--release --opt 3`).
- **New unified CLI commands:** `fetch`, `update`, `search` (`quarz_registry`), `db` (`quarz_codedb`), `plan` (`quarz_build_host`), `--emit pe64` / `--target x86_64-pc-windows-msvc` (`quarz_pe64`), `test --no-skip|--all` (`quarz_test_runner` skip cache), `mem-profile` (live `VmRSS`/`VmHWM`), plus 22 built-in Bevy/Serde/Encase/Clap/Thiserror/std derives (`quarz_proc_macro_host`).

| Metric | Wave 15 (`65a6ec937f`) | Wave 16 (`feat/w16-unified`) | Delta |
|---|---:|---:|---:|
| LSP `VmRSS` / `VmHWM` (`Alagaësia: World`, 175f RO) | `67,676 kB` (`64.3 MB` Δ) | **`19,504 kB` / `19,508 kB`** (`16.0 MB` Δ) | **-71.2% RAM** (`cold 34 ms`) |
| LSP `VmRSS` / `VmHWM` (`ripgrep`, 105f) | `55,380 kB` | **`25,668 kB` / `25,668 kB`** | **-53.7% RAM** (`cold 29 ms`) |
| Driver baseline `mem-profile` (`VmRSS` / `VmHWM`) | - | **`3,320 kB` / `3,320 kB`** | `proc_macro_derives: 22` |
| Native workspace test suite (`--all-reaching --engine native`) | `931/931` | **`1,033/1,033`** | **+102 tests** (0 failed, 0 lint) |

---

## Wave 15 - Every Nanosecond Counts + 100% Real Pure-Blood E2E Wiring (`feat/w15-unified`, Blood `v0.0.23`)

- **Unified gate:** `blood check` ok; `blood lint` **0 findings**; `blood test --all-reaching` **930/930 passed (0 failed)**.
- **E2E compiler parity:** **46 live x86-64 ELF64 == `quarz_wasm_vm` parity checks** (macros, `#[derive(...)]`, generics, `const`, borrow diagnostics) + live parallel multi-`.o` compilation & pure-Blood `quarz_elf_link` static linking (`quarz build --link-mode=multi-obj`).

### Wave 14 (`475b57d55a`) → Wave 15 (`feat/w15-unified`) Key Deltas

| Subsystem / Metric | Wave 14 Baseline | Wave 15 Unified | Improvement |
|---|---:|---:|---:|
| LSP cold index (`ripgrep`, 105f, 5,201 sym) | `1,657 ms` (4T) | **`24 ms`** (12T) | **69× faster** |
| LSP cold index (`Alagaësia: World`, 172f RO, 4,263 sym) | `1,655 ms` (4T) | **`36 ms`** (12T) | **46× faster** |
| LSP `inlayHint` p99 / max (`ripgrep`) | `141.5 ms` / `803.9 ms` | **`0.404 ms`** / **`0.456 ms`** | **350× p99 / 1,761× max** |
| LSP `definition` p50 (`ripgrep` / `Alagaësia`) | `6 µs` / `3 µs` | **`1.20 µs`** / **`0.59 µs`** (`590 ns`) | **5.0× / 5.1×** |
| LSP `hover` p50 (`ripgrep` / `Alagaësia`) | `13 µs` / `7 µs` | **`1.62 µs`** / **`1.33 µs`** | **8.0× / 5.3×** |
| LSP `completion` p50 (`ripgrep` / `Alagaësia`) | `84 µs` / `101 µs` | **`10.18 µs`** / **`10.98 µs`** | **8.3× / 9.2×** |
| `rust_lex` (`quarz bench-toolchain`) | `~211-306 MB/s` | **`827.2 MB/s`** | **2.7-3.9×** |
| `quarz_rust_parser` (`quarz bench-toolchain`) | `~206-305 MB/s` | **`426.2 MB/s`** | **1.4-2.1×** (485/485 RO corpus) |
| `quarz fmt --check` (`ripgrep`, 105f) | `7.82 ms` | **`4.32 ms` min / `4.70 ms` med** | **1.7-1.8×** |
| `quarz lint --json` (`ripgrep`, 105f, 82 rules) | - (18 rules CLI: `9.42 ms`) | **`9.87 ms` min / `10.29 ms` med** (82 rules) | `247.2 MB/s` core (`quarz bench-toolchain`) |
| `quarz daemon bench 200` (inproc warm / splice p50) | `1.4 µs` / `126 µs` | **`1.1 µs`** / **`20.2 µs`** | **1.3× / 6.2×** |
| `quarz daemon` (`unix-socket` warm / splice p50) | `14-16 µs` / `162-193 µs` | **`7.6 µs`** / **`65.1 µs`** | **2.0× / 2.5-3.0×** |
| `quarz_hash` `xxh64` (256 MiB) / `sha256` | `14,110` / `322 MB/s` | **`18,777`** / **`447 MB/s`** | **1.33× / 1.39×** |
| `quarz_blake3` (1T 100 KiB / 12T 16 MiB) | `631` / `1,328 MB/s` | **`912`** / **`1,576 MB/s`** | **1.45× / 1.19×** |
| `quarz_crc` (IEEE / CRC32C / Adler32) | `2,488 / 2,485 / 5,494 MB/s` | **`4,421 / 4,832 / 6,095 MB/s`** | **1.78× / 1.94× / 1.11×** |
| `quarz_zstd` (`-3` / `-19` / rep) | `375 / 600 / 2,020 MB/s` | **`716 / 1,160 / 13,100 MB/s`** | **1.91× / 1.93× / 6.49×** |
| `quarz_lz4` decode (1 MiB / 64 KiB) | `23.1 / 22.8 GB/s` | **`46.8 / 79.7 GB/s`** | **2.03× / 3.49×** |
| `quarz_semver` `parse_version_span` | `40.9-47.3M ops/s` | **`181.2-191.4M ops/s`** | **4.0-4.7×** |
| `quarz_cas` v1 get / v2-raw get / v2-zstd get | `903 / 238 / 240 MB/s` | **`3,356 / 511 / 534 MB/s`** | **3.72× / 2.15× / 2.23×** |

### Repro Commands
```sh
quarz --version
quarz doctor
quarz fuzz
quarz bench-toolchain
quarz lsp bench <corpus>/ripgrep
quarz lsp bench "<alagaesia-world>"
quarz daemon bench 200
```
