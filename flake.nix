{
  description = "Quarz Pure Blood v0.0.23 compiler & toolchain development shell";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  };

  outputs = { self, nixpkgs }:
    let
      systems = [
        "x86_64-linux"
        "aarch64-linux"
        "aarch64-darwin"
      ];

      forAllSystems = nixpkgs.lib.genAttrs systems;
    in
    {
      packages = forAllSystems (system:
        let
          pkgs = import nixpkgs { inherit system; };
          bloodEnv = import ./nix/blood.nix { inherit pkgs system; };
        in
        {
          default = bloodEnv.buildQuarzBlood;
          blood = bloodEnv.blood;
          blood-cc = bloodEnv.bloodCc;
          build-quarz-blood = bloodEnv.buildQuarzBlood;
        }
      );

      devShells = forAllSystems (system:
        let
          pkgs = import nixpkgs { inherit system; };
          bloodEnv = import ./nix/blood.nix { inherit pkgs system; };
        in
        {
          default = pkgs.mkShellNoCC {
            packages = bloodEnv.packages ++ [
              pkgs.git
              pkgs.jq
              pkgs.pkg-config
              pkgs.lld
              pkgs.llvm
            ];
            inherit (bloodEnv) shellHook;
          };
          blood = bloodEnv.devShell;
        }
      );
    };
}
