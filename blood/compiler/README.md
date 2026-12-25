# Compiler Modules (`blood/compiler/`)

Pure Blood `0.0.23` Rust 2024 compiler pipeline modules: frontend and semantic analysis, IR and optimization passes, and native/WebAssembly object emission and code generation.

All **21** packages are workspace members via `"compiler/*"` in [`/blood/workspace.blood`](/blood/workspace.blood).

## Quickstart

```sh
export BLOOD_CC=/run/current-system/sw/bin/clang
cd blood
blood check
blood lint
blood test --all-reaching
```

Every `.blood` file declares `namespace <pkg_name>` on line 1, and every binary `package.blood` sets `entry: "<pkg_name>.main"`. See [`/blood/README.md`](/blood/README.md) and [`/docs/BLOOD_GUIDE.md`](/docs/BLOOD_GUIDE.md) for isolated single-package testing.

## Pipeline Overview

| Stage | Packages | Responsibility |
|---|---:|---|
| Frontend & Semantic | 10 | Parsing, flat-arena AST/HIR, built-in/derive macros, name resolution, type interning & unification, trait solving, borrow checking, const eval, ABI layout |
| IR & Optimization | 4 | AST-to-MIR lowering, Cytron SSA construction, optimization passes, generic monomorphization |
| Object Formats & Codegen | 7 | ELF64, Mach-O 64, PE32+/COFF 64, x86-64, AArch64, WebAssembly 1.0, runtime/archive/ThinLTO (`quarz_rust_rt`) |
| **Total** | **21** | All packages declare `entry: "<pkg>.main"` |

## Package Inventory (21 Packages)

### Frontend & Semantic (10)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_rust_parser` | Rust 2021/2024 recursive-descent parser with flat-arena AST | `tokens.blood`, `ast.blood`, `parser.blood` | - |
| `quarz_rust_ast` | Compact flat-arena Rust AST/HIR node store (`u32` indices), span/symbol interning, validator, pretty-printer, checksummed binary snapshot codec | `quarz_rust_ast.blood` | - |
| `quarz_rust_macros` | Built-in Rust macros (18: `vec!`, `println!`, `format!`, `concat!`, `stringify!`, `include_str!`, `env!`, `option_env!`, `cfg!`, `matches!`, `assert!`, `assert_eq!`, `assert_ne!`, `line!`, `file!`, `column!`, `module_path!`, `offset_of!`) and derive expansion | `tokens.blood`, `macros.blood`, `builtins.blood`, `derive.blood`, `quarz_rust_macros.blood` | - |
| `quarz_rust_resolve` | Lexical/module name resolver with `use`-tree expansion, glob/alias/re-export fixed-point resolution, visibility checks, and edition preludes | `quarz_rust_resolve.blood` | - |
| `quarz_rust_types` | Interned Rust type table where equal `TyId` values imply structural equality | `lib.blood` | - |
| `quarz_rust_unify` | Arena-backed type representation, disjoint-set inference variables with snapshot/rollback, occurs-check, universe scoping, variance-aware subtyping, and LUB / `&mut T -> &T` coercion | `unify.blood`, `main.blood` | - |
| `quarz_rust_traits` | Trait obligation solver, indexed `impl` registry, coherence/overlap checker, supertrait closure, and cycle/depth/fuel-bounded proof search | `lib.blood` | - |
| `quarz_rust_borrow` | Rust CFG builder, definite initialization (E0381), move/copy tracking (E0382), immutable assign/borrow checks (E0384/E0596), and Polonius-style outlives/loan conflict checker | `quarz_rust_borrow.blood` | - |
| `quarz_rust_const` | Bounded Rust constant evaluator (checked/wrapping int math, bool, char, float, tuples, arrays, loops, `const fn`, memoized constants with cycle detection) | `const_eval.blood`, `main.blood` | - |
| `quarz_rust_layout` | Rust ABI layout engine (`#[repr(C)]`, `#[repr(Rust)]`, `packed(N)`, `align(N)`, `transparent`, `int`, unions, ZSTs, DSTs, uninhabited types, niche-filling enums) | `layout.blood` | - |

### IR & Optimization (4)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_rust_mir` | AST-to-MIR lowering for structs, enums, tuples, arrays/slices, references, closures, traits/vtables, and `match` switches (`SwitchInt`) | `lower.blood`, `quarz_rust_mir.blood` | - |
| `quarz_rust_ssa` | Flat CFG/SSA IR for Cytron SSA construction, copy propagation, dead-code elimination, and dominance verification | `ir.blood`, `ssa.blood` | - |
| `quarz_rust_opt` | SSA-like IR optimization pipeline: constant folding, algebraic/strength reduction, GVN/CSE, copy propagation, DCE, CFG simplification, and inlining cost model | `lib.blood`, `passes.blood`, `interp.blood` | - |
| `quarz_rust_mono` | Monomorphizer for generic functions, structs, enums, and methods with recursive substitution, canonical mangling, deduplication, and cycle detection | `quarz_rust_mono.blood`, `mono_ext.blood` | - |

### Object Formats, Runtime & Codegen (7)

| Package | Role | Key Files | Deps |
|---|---|---|---|
| `quarz_rust_rt` | Runtime object emitter, static archive builder, and ThinLTO linker bridge (`emit_stdlib_object`, `build_static_archive`, `link_with_external_deps`, `test_caps: [.Fs, .Env, .Process, .Stdio]`) | `lib.blood` | `quarz_x86_64`, `quarz_elf64`, [`quarz_elf_link`](/blood/libs/README.md), [`quarz_ar`](/blood/tools/README.md) |
| `quarz_elf64` | ELF64 LE reader/writer and `ET_REL` emitter (`EM_X86_64`, `EM_AARCH64`) with ordered `.symtab`, `.strtab`, `.text`, `.rodata`, `.data`, `.bss`, `.rela.*` (`test_caps: [.Fs, .Env, .Process, .Stdio]`) | `elf64.blood`, `obj_emit.blood`, `main.blood` | [`quarz_elf_link`](/blood/libs/README.md) |
| `quarz_macho64` | Bounds-checked Mach-O 64-bit reader, symbol table parser, and emitter | `macho64.blood`, `macho64_emit.blood` | - |
| `quarz_pe64` | PE32+ executable emitter (`.text`/`.rdata`/`.data`/`.idata`) and COFF 64-bit `.obj` emitter for AMD64 and ARM64 | `quarz_pe64.blood`, `pe64_emit.blood` | - |
| `quarz_x86_64` | x86-64 encoder (REX, ModR/M, SIB, RIP-relative, label fixups), linear-scan register allocator, SSE2/AVX2 SIMD encodings, SysV AMD64 ABI lowering, and ELF64 relocations | `lib.blood`, `regalloc.blood`, `simd.blood`, `abi_reloc.blood` | - |
| `quarz_aarch64` | AArch64 (ARMv8-A / A64) 32-bit LE encoder, linear-scan register allocator (AAPCS64), NEON/SIMD encodings, and ELF64 `ET_REL` relocation recording | `quarz_aarch64.blood`, `regalloc.blood`, `neon_abi_reloc.blood` | - |
| `quarz_wasm_emit` | WebAssembly 1.0 binary module encoder and structural validator (LEB128, type dedup, imports, functions, memory, globals, exports, data/custom sections) | `wasm_emit.blood`, `main.blood` | [`quarz_wasm_vm`](/blood/libs/README.md) |

## Related Documentation

- [`/docs/TOOL_REPLACEMENT_MATRIX.md`](/docs/TOOL_REPLACEMENT_MATRIX.md) - Rust ecosystem replacement matrix (**37+** tools, **4** native targets incl. `EM_AARCH64` **`8.53 ms`** / **`4,324 B`**), Wave 22 `mini_wc`/`mini_grep` (**36.6-41.6× cold / 2.41-2.60× warm `cargo`**), and Wave 21 **4-for-4** clean sweep over `rustc -O`
- [`/blood/README.md`](/blood/README.md) - Workspace inventory and NixOS quickstart
- [`/docs/ARCHITECTURE.md`](/docs/ARCHITECTURE.md) - End-to-end Quarz architecture and dataflow
- [`/blood/libs/README.md`](/blood/libs/README.md) - Companion libraries (`quarz_elf_link`, `quarz_wasm_vm`)
- [`/blood/pkg/README.md`](/blood/pkg/README.md) - Rust lexer, CST, AST, and `cfg` ecosystem packages
