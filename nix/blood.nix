{ pkgs, system ? pkgs.stdenv.hostPlatform.system }:
let
  version = "0.0.23";

  # Exact SHA-256 digests from the official v0.0.23 release SHA256SUMS.txt.
  pins = {
    x86_64-linux = {
      host = "linux-x86_64";
      sha256 = "22bc7b4896607dfc0d69dab91db54416b94367b81646e77d12054f682866ec9a";
      sysLd = "/lib64/ld-linux-x86-64.so.2";
      nixLd = "${pkgs.glibc}/lib/ld-linux-x86-64.so.2";
    };
    aarch64-linux = {
      host = "linux-arm64";
      sha256 = "d91624e00ac7560d213b17b6e0e44bd147710971a15a4fbd6985bf6efb506d7e";
      sysLd = "/lib/ld-linux-aarch64.so.1";
      nixLd = "${pkgs.glibc}/lib/ld-linux-aarch64.so.1";
    };
    aarch64-darwin = {
      host = "macos-arm64";
      sha256 = "f211878a859e2c230a952092a10b07979783afc18d68ab321f4ea927c3e34355";
      sysLd = null;
      nixLd = null;
    };
  };

  pin = pins.${system} or (throw "nix/blood.nix: unsupported system '${system}' for Blood v${version}");

  tarball = pkgs.fetchurl {
    url = "https://github.com/anomalyco/blood/releases/download/v${version}/blood-${version}-${pin.host}.tar.gz";
    sha256 = pin.sha256;
  };

  llvm = pkgs.llvmPackages_21;
  nativeClang = if pkgs.stdenv.hostPlatform.isLinux then llvm.clangUseLLVM else llvm.clang;

  # Keep the official Blood ELF/Mach-O byte-identical so std-store integrity checks pass.
  # Never run autoPatchelfHook, fixup, or strip on this derivation.
  blood = pkgs.stdenvNoCC.mkDerivation {
    pname = "blood";
    inherit version;
    src = tarball;
    sourceRoot = ".";

    dontConfigure = true;
    dontBuild = true;
    dontFixup = true;
    dontStrip = true;

    installPhase = ''
      mkdir -p "$out/libexec/blood" "$out/bin"
      cp -r blood std-store "$out/libexec/blood/"
      chmod +x "$out/libexec/blood/blood"
      if [ -f blood-dev ]; then
        cp blood-dev "$out/libexec/blood/"
        chmod +x "$out/libexec/blood/blood-dev"
      fi
      for f in LICENSE THIRD-PARTY-NOTICES.md UNICODE-LICENSE.txt; do
        if [ -f "$f" ]; then cp "$f" "$out/libexec/blood/"; fi
      done

      make_wrapper() {
        local name="$1"
        cat > "$out/bin/$name" <<EOF
#!${pkgs.runtimeShell}
${if pkgs.stdenv.hostPlatform.isLinux then ''
if [ -e "${pin.sysLd}" ]; then
  exec "$out/libexec/blood/$name" "\$@"
fi
exec "${pin.nixLd}" --library-path "${pkgs.glibc}/lib" "$out/libexec/blood/$name" "\$@"
'' else ''
exec "$out/libexec/blood/$name" "\$@"
''}
EOF
        chmod +x "$out/bin/$name"
      }

      make_wrapper blood
      if [ -f "$out/libexec/blood/blood-dev" ]; then
        make_wrapper blood-dev
      fi
    '';
  };

  # Dual-target compiler wrapper for mkShellNoCC:
  # - wasm32 targets use unwrapped clang (avoiding Linux glibc CRT/sysroot flags)
  # - native targets use clangUseLLVM on Linux / llvm.clang on Darwin
  bloodCc = pkgs.writeShellScriptBin "blood-cc" ''
    for arg in "$@"; do
      case "$arg" in
        wasm32*|--target=wasm32*|-target=wasm32*)
          exec "${llvm.clang-unwrapped}/bin/clang" "$@"
          ;;
      esac
    done
    exec "${nativeClang}/bin/clang" "$@"
  '';

  # Note: Blood v0.0.23 verifies its prebuilt `std-store` K2 sysroot manifest against `/proc/self/exe`.
  # On Linux hosts with `nix-ld` (providing `/lib64/ld-linux-x86-64.so.2`), `blood` executes directly
  # and passes verification. Inside pure Nix build sandboxes without `nix-ld`, invoking `blood` via
  # `ld-linux-*.so.*` changes `/proc/self/exe` to the loader and fails K2 sysroot verification;
  # patching the interpreter via `patchelf` also alters the binary digest.
  # Build `quarz-blood` on a host with `nix-ld` via `nix develop -c build-quarz-blood`.
  buildQuarzBlood = pkgs.writeShellScriptBin "build-quarz-blood" ''
    set -euo pipefail
    out="''${1:-./quarz-blood}"
    root="''${2:-./blood}"
    if [ ! -f "$root/quarz_blood_driver/package.blood" ]; then
      echo "error: expected $root/quarz_blood_driver/package.blood (pass OUT_PATH BLOOD_DIR)" >&2
      exit 2
    fi
    if [ "''${BLOOD_STD_STORE:-}" = "" ] || [ ! -s "$BLOOD_STD_STORE/sysroot.k2" ]; then
      echo "error: BLOOD_STD_STORE not set (run inside 'nix develop')" >&2
      exit 2
    fi
    export BLOOD_TOOLCHAIN=local
    export BLOOD_CC="''${BLOOD_CC:-${bloodCc}/bin/blood-cc}"
    export BLOOD_WASM_LD="''${BLOOD_WASM_LD:-${llvm.lld}/bin/wasm-ld}"
    mkdir -p "$(dirname "$out")"
    tmp_db="$(mktemp -d "''${TMPDIR:-/tmp}/quarz-blood-db.XXXXXX")"
    trap 'rm -rf "$tmp_db"' EXIT
    (cd "$root" && "${blood}/bin/blood" --db "$tmp_db" build quarz_blood_driver.main --release --opt 3 -o "$out")
    chmod +x "$out"
  '';

  packages = [
    blood
    bloodCc
    buildQuarzBlood
    nativeClang
    llvm.lld
  ];

  # Unpack std-store into a writable user cache directory to preserve archive mtimes
  # (Nix store paths reset mtimes to 1970-01-01 and are read-only).
  shellHook = ''
    export BLOOD_TOOLCHAIN=local
    export BLOOD_CC="${bloodCc}/bin/blood-cc"
    export BLOOD_WASM_LD="${llvm.lld}/bin/wasm-ld"
    _blood_std_cache="''${XDG_CACHE_HOME:-$HOME/.cache}/blood/std-store-${version}"
    if [ ! -s "$_blood_std_cache/sysroot.k2" ]; then
      _blood_std_parent="$(dirname "$_blood_std_cache")"
      mkdir -p "$_blood_std_parent"
      _blood_std_tmp="$(mktemp -d "$_blood_std_parent/.std-store-${version}.XXXXXX")"
      if tar -xzf "${tarball}" -C "$_blood_std_tmp" --strip-components=1 std-store && [ -s "$_blood_std_tmp/sysroot.k2" ]; then
        rm -rf "$_blood_std_cache"
        mv "$_blood_std_tmp" "$_blood_std_cache"
      else
        rm -rf "$_blood_std_tmp"
      fi
      unset _blood_std_parent _blood_std_tmp
    fi
    if [ -s "$_blood_std_cache/sysroot.k2" ]; then
      export BLOOD_STD_STORE="$_blood_std_cache"
    fi
    unset _blood_std_cache
  '';

  devShell = pkgs.mkShellNoCC {
    inherit packages shellHook;
  };
in
{
  inherit version tarball blood bloodCc buildQuarzBlood llvm nativeClang packages shellHook devShell;
}
