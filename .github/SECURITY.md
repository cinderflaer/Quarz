# Security and artifact verification

Report suspected vulnerabilities [privately to the maintainers](https://github.com/indexable-inc/blaze/security/advisories/new).
Include the affected commit, target, minimal reproducer and impact. Keep sensitive
details out of public issues. Fixes target `main` and the latest release. There is
no bounty or guaranteed response time. Quarz is a prototype without an independent
security audit.

## Verify before executing

You need an authenticated [GitHub CLI](https://cli.github.com/manual/gh_attestation_verify). This holds for
releases after `0.20261208.0`.

```bash
version=0.20261222.0
gh release download "v$version" -R indexable-inc/blaze -D release
cd release
sha256sum --strict -c SHA256SUMS
for file in *; do
  gh attestation verify "$file" -R indexable-inc/blaze \
    --signer-workflow indexable-inc/blaze/.github/workflows/release.yaml --deny-self-hosted-runners
done
```

The installers in this checkout check the archive against `SHA256SUMS`. They verify the
attestation on that file when you set `QUARZ_VERIFY=1` and always for an
an offline install.
An older installer can ignore these settings. Check the installer before relying on them.

## Pure Blood `v0.0.23` compiler (`blood/`)

The legacy Zig `0.17.1` compiler (`compiler/`) has been removed from `main`
(preserved at git tag `archive/zig-v0.17.1-final`). Build and verify from
source inside `nix develop`:

```bash
build-quarz-blood ./quarz-blood ./blood
cd blood && blood check && blood lint && blood test --all-reaching
```

## Trust boundaries

- Fresh hosted jobs separate building, signing and publishing, and restore no caches. Only `attest` can
  sign. It takes the archives of the same run and does not execute them. `publish` has the credentials,
  checks `SHA256SUMS` again and runs nothing from the archives.
- Protect `main`, version tags, CI code ownership and release credentials.
  Review workflow edits against a trusted base.
  Provenance binds bytes to a workflow and revision. It cannot exclude a
  compromised runner, malicious reviewed source or a compromised toolchain.
  [SLSA Build L3](https://docs.github.com/en/actions/concepts/security/artifact-attestations)
  requires independently controlled build and provenance infrastructure.
  These in-repository workflows alone establish no L3 or Scorecard rating.

## What to know before using it

- **The daemon runs your build.** It runs as your user and loads workspaces. It writes no
  build file into the checkout: a workspace builds into its directory under quarz's root
  (`$QUARZ_HOME`, else `~/.cache/quarz`).
- **Build scripts and proc macros run in a sandbox.** Pure-Rust proc macros and build scripts
  are compiled by quarz to native host modules with zero-`unsafe` safe-Rust instrumented `std`
  (`quarz-comptime-sys`) and run under explicit grants; code requiring `unsafe` or native tools
  is confined via an explicit allowlist and OS sandboxing (Seatbelt on macOS, Landlock and
  seccomp on Linux) or quarz's micro-VM. Where no sandbox can be made, quarz stops with an error and
  does not run them outside one, unless you opt out by a documented setting. The sandbox bounds what user code of a build can read and
  write; it has not been reviewed as a security boundary against hostile code. Tests and the
  programs `quarz run` starts are your code run as you: plain `quarz test` runs them outside
  any sandbox, as cargo does.
- **The daemon's socket is for one user.** It lives in a directory that must be owned by
  you with mode 0700, the socket is 0600, and a connection from another user is refused
  before its request is read. `quarz serve --http ADDR` listens on TCP only with a bearer
  token in `QUARZ_API_TOKEN`. On Windows the directory and peer checks are not implemented.
- **The local store is trusted.** Its records carry checksums against damage, not against
  tampering: anyone who can write to quarz's root can put code into your builds. Keep it
  writable by you alone.
- **There is no shared store.** The quarz of today pulls from and pushes to no remote cache,
  and holds no cloud credentials.
- **What quarz fetches is checked.** Registry packages are checked against the checksums of
  the lock file, and the toolchain against the sha256 quarz pins. Quarz has its own optimizer and
  machine code, so there is no LLVM to fetch.
- **quarz refuses what its checks find, and they are not all of rustc's.** Its borrow checker
  refuses the errors it finds, which is not yet every error rustc gives, so a program rustc
  rejects may build.
