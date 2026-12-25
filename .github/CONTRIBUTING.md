# Contributing to Quarz

Quarz is a Rust compiler, formatter, linter, LSP server, and unified toolchain written 100% in Pure Blood (`v0.0.23`).

## Development Setup

```sh
git clone https://github.com/cinderflaer/Quarz.git
cd Quarz
nix develop
```

## Verification Before Opening a PR

All changes must keep the workspace 100% Pure Blood (no `.zig`, `.c`, `.py`, `.js`, `.rs`, or `.sh` source files under `blood/`) and pass:

```sh
cd blood
blood check
blood lint
blood test --all-reaching --engine native --timeout=60
```

## License

Contributions are accepted under the MIT License (see [`/LICENSE`](/LICENSE)).
