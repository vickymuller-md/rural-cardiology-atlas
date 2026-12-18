# Offline dependency verification

The v0.3.0 app environment is pinned to Node `22.17.0` and npm `10.9.2`.
The package lock is version 3. Dependency preparation and analytical/app
verification are separate operations.

`@heartland/ui` no longer resolves through Git, SSH, or GitHub during install.
It is a local `file:vendor/heartland-ui` dependency built reproducibly from
commit `70ce68d2557d5dac26c0a40b4c51dd396fdfa7fc`. Its offline pack identity and
the actual vendored directory tree are recorded in:

- `vendor/heartland-ui.provenance.json`;
- `vendor/heartland-ui.tree.jsonl`.

The upstream commit declares MIT in `package.json` and `README.md` but contains
no standalone license file. The vendor tree preserves the original files.

After an authorized environment-preparation step has populated a read-only npm
cache from the exact lock, the clean-room install command is:

```bash
npm ci --offline --ignore-scripts
```

The Vercel clean-deploy command is separately lock-bound and may materialize
dependencies from the registry:

```bash
npm ci --ignore-scripts
```

The network-denied clean-room procedure excludes the deploy command.

Then use the approved v0.2.0 manifest digest documented in the project README
with outbound network denied. Keep that setting when starting the server.

```bash
env -u ATLAS_RELEASE_MANIFEST_SHA256 npm test
npm run typecheck
export ATLAS_RELEASE_MANIFEST_SHA256=e1d88558d5380fce1cd08bfeefb37cd4a1919530d991a273014b8b5b14dcc63c
npm run build
```

The v0.3.0 software uses the unchanged v0.2.0 dataset. Its version-bound
`counties.json`, `summary.json`,
county-universe list, release manifest, and Census 2025 display topology assets
are committed under `public/data/`. The app has no `next/font` remote-font fetch
and no remote topology URL.
