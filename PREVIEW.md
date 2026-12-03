# PoH v1 visibility preview

This branch hosts a separate review preview of the v1-only profile visibility fix.

The feature change is in `hide-v1-profiles.patch`. The Netlify build applies that
patch to the clean fork checkout, verifies the resulting 16 files against the
locally tested SHA-256 manifest, runs the 54 regression tests, and builds Next.js.
`preview-build.cjs` contains the manifest and build steps.

`netlify.toml` and the conditional preview header in `next.config.js` are preview
configuration. The preview excludes the repository's custom scheduled and
analytics functions. Its public registry uses mainnet data. Private vouch database
services are not configured. Public client settings are supplied through Netlify,
not committed in this branch.

The original repository and production site are unaffected. For the eventual
upstream PR, apply the feature patch to a clean feature branch without the
preview-specific build files.
