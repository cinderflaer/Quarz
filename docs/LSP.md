# LSP Server (`quarz-lsp`)

`quarz_lsp_server` ([`/blood/tools/quarz_lsp_server/`](/blood/tools/quarz_lsp_server/)) is a pure-Blood LSP 3.17 server communicating over stdio with `Content-Length` JSON-RPC 2.0 framing. It is embedded in `quarz-blood` and invoked via `quarz-blood lsp`.

## Subcommands

```sh
quarz-blood lsp serve                       # stdio LSP 3.17 loop (default when no subcommand is given)
quarz-blood lsp bench <DIR> [--threads N]   # cold index + query latency benchmark
quarz-blood lsp self-test                   # built-in initialize -> didOpen -> find -> shutdown -> exit check
```

## Architecture

- **Core state & index (`quarz_lsp_core`):** Tracks server lifecycle (`Uninitialized`, `Initialized`, `ShuttingDown`, `Exited`), open UTF-16 documents, diagnostics, and `WorkspaceIndex`.
- **Workspace scanning:** `initialize` reads `rootUri`, `rootPath`, or `workspaceFolders[0].uri` and runs `WorkspaceIndex.scan_workspace(root_dir, 12)` (`DEFAULT_SCAN_THREADS = 12`).
- **Incremental sync:** Advertises `textDocumentSync: { openClose: true, change: 2, save: { includeText: true } }`. Every `didOpen`, `didChange`, and `didSave` re-indexes the document and pushes `textDocument/publishDiagnostics`.
- **Formatting & lint integration:** Uses `quarz_fmt` (**0 diffs** across 488 RO files, **`319.49 MB/s`** `bench 1024`) for document/range formatting and `quarz_lint_core` (**280** rules) for diagnostics.
- **Cancellation:** Honors `$/cancelRequest` and returns JSON-RPC error `-32800` for cancelled requests.

## Supported LSP Methods (58 Routed)

Verified directly against `route_message` in `/blood/tools/quarz_lsp_server/main.blood` on base commit `f52d0ad18d`:

| Category | Method | Server Capability / Notes |
|---|---|---|
| Lifecycle | `initialize` | Returns `serverInfo: { name: "quarz-lsp", version: "0.1.0" }` and full capabilities |
| Lifecycle | `initialized` | No-op notification |
| Lifecycle | `shutdown` | Transitions state to `ShuttingDown`, replies `null` |
| Lifecycle | `exit` | Exits `0` after `shutdown`, `1` otherwise |
| Lifecycle | `$/cancelRequest` | Marks request ID cancelled |
| Sync | `textDocument/didOpen` | Opens doc, indexes file, publishes diagnostics |
| Sync | `textDocument/didChange` | Applies incremental/full UTF-16 edits, re-indexes, publishes diagnostics |
| Sync | `textDocument/didSave` | Updates doc, re-indexes, publishes diagnostics |
| Sync | `textDocument/didClose` | Closes doc, clears diagnostics (removes from index if deleted on disk) |
| Intelligence | `textDocument/hover` | `hoverProvider: true` |
| Navigation | `textDocument/definition` | `definitionProvider: true` |
| Navigation | `textDocument/declaration` | `declarationProvider: true` |
| Navigation | `textDocument/typeDefinition` | `typeDefinitionProvider: true` |
| Navigation | `textDocument/implementation` | `implementationProvider: true` |
| Navigation | `textDocument/references` | `referencesProvider: true` (`context.includeDeclaration`, default `true`) |
| Refactoring | `textDocument/prepareRename` | `renameProvider: { prepareProvider: true }` |
| Refactoring | `textDocument/rename` | Returns workspace edits for `newName` |
| Symbols | `textDocument/documentSymbol` | `documentSymbolProvider: true` |
| Symbols | `workspace/symbol` | `workspaceSymbolProvider: true` |
| Completion | `textDocument/completion` | Trigger characters: `.`, `:` |
| Hints | `textDocument/signatureHelp` | Trigger characters: `(`, `,` |
| Hints | `textDocument/inlayHint` | `inlayHintProvider: true` |
| Tokens | `textDocument/semanticTokens/full` | 19 token types, 6 token modifiers |
| Tokens | `textDocument/semanticTokens/range` | Range-scoped semantic tokens (W19) |
| Diagnostics | `textDocument/diagnostic` | Pull diagnostics for single document (W19) |
| Diagnostics | `workspace/diagnostic` | Pull diagnostics across workspace (W19) |
| Macros | `rust-analyzer/expandMacro` | Built-in macro expansion at cursor (W19) |
| Fixes | `textDocument/codeAction` | `codeActionProvider: true` |
| Formatting | `textDocument/formatting` | `documentFormattingProvider: true` |
| Formatting | `textDocument/rangeFormatting` | `documentRangeFormattingProvider: true` |
| Structure | `textDocument/documentHighlight` | Same-symbol highlights in active document |
| Structure | `textDocument/foldingRange` | Collapsible block/item folding ranges |
| Structure | `textDocument/selectionRange` | Nested syntactic selection expansion |
| Structure | `textDocument/linkedEditingRange` | Synchronized editing ranges for local symbols |
| Lens | `textDocument/codeLens` | Item code lenses |
| Lens | `codeLens/resolve` | Resolves code lens commands (W20) |
| Workspace | `workspace/willRenameFiles` | File rename import/path updates (W20) |
| Macros | `rust-analyzer/runnables` | Runnable binaries/tests at cursor (W20) |
| Macros | `rust-analyzer/relatedTests` | Related tests for item at cursor (W20) |
| Hierarchy | `textDocument/prepareCallHierarchy` | Resolves call hierarchy item at cursor |
| Hierarchy | `callHierarchy/incomingCalls` | Incoming callers across workspace index |
| Hierarchy | `callHierarchy/outgoingCalls` | Outgoing callees from item |
| Hierarchy | `textDocument/prepareTypeHierarchy` | Resolves type hierarchy item at cursor |
| Hierarchy | `typeHierarchy/supertypes` | Supertraits / parent types |
| Hierarchy | `typeHierarchy/subtypes` | Subtypes / implementors |
| Formatting | `textDocument/onTypeFormatting` | On-type indentation & punctuation formatting (W21) |
| Navigation | `textDocument/moniker` | LSIF/SCIP-style symbol monikers (W21) |
| Inspection | `rust-analyzer/viewSyntaxTree` | CST/AST dump for active document (W21) |
| Navigation | `rust-analyzer/parentModule` | Enclosing `mod` / crate root lookup (W21) |
| Workspace | `workspace/didChangeWatchedFiles` | Re-indexes changed files on disk (W21) |
| Workspace | `workspace/didCreateFiles` | Indexes newly created workspace files (W21) |
| Workspace | `workspace/didDeleteFiles` | Evicts deleted files from workspace index (W21) |
| Workspace | `workspace/didRenameFiles` | Updates index entries for renamed files (W21) |
| Color | `textDocument/documentColor` | Color literal ranges in active document (W22) |
| Color | `textDocument/colorPresentation` | Color format presentations (W22) |
| Navigation | `rust-analyzer/matchingBrace` | Jump to matching delimiter (W22) |
| Editing | `rust-analyzer/joinLines` | Smart line joining (W22) |
| Editing | `rust-analyzer/moveItem` | Move item up/down across siblings (W22) |

Semantic token types: `namespace`, `type`, `class`, `enum`, `interface`, `struct`, `typeParameter`, `parameter`, `variable`, `property`, `enumMember`, `function`, `method`, `macro`, `keyword`, `comment`, `string`, `number`, `operator`.
Semantic token modifiers: `declaration`, `definition`, `readonly`, `static`, `deprecated`, `public`.

## Verified Latency & Memory (`--release --opt 3`)

Measured on Linux 7.3.10 x86_64 (AMD Ryzen 5 7600, 12T) via `quarz lsp bench`:

### Wave 22 Quiet-Host `lsp bench` (12T, 58 Routed Methods)

| Corpus | Cold Index | `completion` | `didChange` | `VmRSS` | `definition` |
|---|---:|---:|---:|---:|---:|
| `ripgrep` (105f, 5,201 sym) | **`12.5 ms`** | **`21.39 µs`** | **`110.70 µs`** | **`9.91 MB`** (sub-10 MB) | - |
| `Alagaësia: World` (175f RO, 4,335 sym) | **`19.0 ms`** | **`23.86 µs`** | - | - | **`500 ns`** |

### Wave 21 Quiet-Host `lsp bench` (12T, 53 Routed Methods)

| Corpus | Cold Index | `didChange` | `VmRSS` | `RSS Δ` | `definition` |
|---|---:|---:|---:|---:|---:|
| `ripgrep` (105f, 5,201 sym) | **`13.9 ms`** | **`115.23 µs`** | **`9.73 MB`** (sub-10 MB) | **`6.05 MB`** | - |
| `Alagaësia: World` (175f RO, 4,335 sym) | **`21.1 ms`** | **`199.56 µs`** | **`10.71 MB`** | - | **`560 ns`** |

### Wave 20 Quiet-Host `lsp bench` (12T, 45 Routed Methods)

| Corpus | Cold Index | `didChange` | `VmRSS` | `RSS Δ` | `definition` |
|---|---:|---:|---:|---:|---:|
| `ripgrep` (105f, 5,201 sym) | **`12.8 ms`** | **`129.97 µs`** | **`10.28 MB`** | **`6.61 MB`** | - |
| `Alagaësia: World` (175f RO, 4,335 sym) | **`20.5 ms`** | **`217.72 µs`** | **`10.84 MB`** | - | **`550 ns`** |

### Wave 19 Quiet-Host `lsp bench` (12T, 41 Routed Methods)

| Corpus | Cold Index | `VmRSS` | `RSS Δ` | `definition` |
|---|---:|---:|---:|---:|
| `ripgrep` (105f, 5,201 sym) | **`13 ms`** | **`9.74 MB`** | **`6.35 MB`** | - |
| `Alagaësia: World` (175f RO, 4,335 sym) | **`19 ms`** | **`10.69 MB`** | **`7.24 MB`** | **`510 ns`** |

### Wave 18 Quiet-Host `lsp bench` (12T, 37 Routed Methods)

| Corpus | Cold Index | `VmRSS / VmHWM` | `RSS Δ` | `definition` | `hover` | `docSym` | `didChange` |
|---|---:|---:|---:|---:|---:|---:|---:|
| `ripgrep` (105f, 5,201 sym) | **`13 ms`** | **`10.7 MB`** (`10,972 kB`) | **`7.13 MB`** | **`970 ns`** | `2.52 µs` | `1.98 µs` | `131 µs` |
| `Alagaësia: World` (175f RO, 4,335 sym) | **`20 ms`** | **`11.4 MB`** (`11,664 kB`) | **`7.89 MB`** (**-82.8% vs W15**) | **`520 ns`** | `1.33 µs` | `1.49 µs` | `247 µs` |

### Wave 17 RAM Reduction (vs. Wave 15 & Wave 16)

| Corpus | Wave 15 VmRSS | Wave 16 VmRSS / VmHWM | Wave 17 VmRSS / VmHWM | Cold Index (W17) |
|---|---:|---:|---:|---:|
| `Alagaësia: World` (175f RO, 4,335 sym) | `67,676 kB` (`64.3 MB` Δ) | `19,504 kB` (`16.0 MB` Δ) / `19,508 kB` | **`12,696 kB` (`9.05 MB` Δ, -34.9% vs W16 / -81.2% vs W15)** / **`12,700 kB`** | **`26 ms`** (`docSym` **`1.29 µs`**) |
| `ripgrep` (105f, 5,201 sym, W16 Stream 1) | `55,380 kB` | `25,668 kB` (-53.7%) / `25,668 kB` | - | `29 ms` (W16) |

### Wave 15 Query Latency Baseline

| Corpus | Cold Index | Hover p50 | Definition p50 | Completion p50 | References p50 | InlayHint p50 / p99 | DocSymbol p50 |
|---|---:|---:|---:|---:|---:|---:|---:|
| `ripgrep` (105f, 5,201 sym) | **24 ms** (`54.2 MB` RSS Δ) | **1.62 µs** | **1.20 µs** | **10.18 µs** | **6.80 µs** | **48.57 / 403.85 µs** | **4.51 µs** |
| `Alagaësia: World` (172f, 4,263 sym) | **36 ms** (`64.3 MB` RSS Δ) | **1.33 µs** | **0.59 µs** | **10.98 µs** | **1.94 µs** | **79.27 / 171.64 µs** | **2.88 µs** |

## Editor Configurations

Ensure `quarz-blood` is on your `$PATH` (or replace `"quarz-blood"` with the full binary path).

### Neovim / LazyVim (`nvim-lspconfig`)

```lua
local lspconfig = require("lspconfig")
local configs = require("lspconfig.configs")

if not configs.quarz_lsp then
  configs.quarz_lsp = {
    default_config = {
      cmd = { "quarz-blood", "lsp", "serve" },
      filetypes = { "rust" },
      root_dir = lspconfig.util.root_pattern("Cargo.toml", ".git"),
      settings = {},
    },
  }
end

lspconfig.quarz_lsp.setup({})
```

### VS Code (Generic LSP Client / `settings.json`)

Using a generic stdio LSP client extension (or custom `LanguageClient`):

```json
{
  "command": "quarz-blood",
  "args": ["lsp", "serve"],
  "languages": ["rust"],
  "rootPatterns": ["Cargo.toml", ".git"]
}
```

### Helix (`~/.config/helix/languages.toml`)

```toml
[language-server.quarz-lsp]
command = "quarz-blood"
args = ["lsp", "serve"]

[[language]]
name = "rust"
language-servers = ["quarz-lsp"]
```

### Zed (`~/.config/zed/settings.json`)

```json
{
  "lsp": {
    "quarz-lsp": {
      "binary": {
        "path": "quarz-blood",
        "arguments": ["lsp", "serve"]
      }
    }
  },
  "languages": {
    "Rust": {
      "language_servers": ["quarz-lsp"]
    }
  }
}
```
