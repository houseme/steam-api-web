<!--
Copyright 2026 steam-api-web contributors.
SPDX-License-Identifier: Apache-2.0
Licensed under the Apache License, Version 2.0.
See LICENSE or https://www.apache.org/licenses/LICENSE-2.0 for details.
-->

# Dependency version record

English | [简体中文](dependencies_ZH.md)

The full crates.io API audit was last completed on 2026-12-08. On 2026-12-19, the changed aws-lc-rs, httpdate, rustls, serde and tokio entries were rechecked using Cargo's freshly updated sparse registry index, excluding yanked versions and including prereleases. The shared, language-neutral [dependency-versions.json](dependency-versions.json) records the evidence and per-entry sources.

All direct dependency versions and shared options are defined once in the root `Cargo.toml` under `[workspace.dependencies]`. The library and `xtask` inherit them through `workspace = true`; member-specific features, such as `xtask`'s blocking HTTP client and Tokio's test runtime, are enabled only where needed. Cargo resolves inherited settings into the published manifest so the crate builds independently of the repository workspace.

| Direct dependency | Selected version | Purpose |
| --- | --- | --- |
| aws-lc-rs | 1.20.0 | Crypto backend and randomized jitter |
| reqwest | 0.13.5 | HTTP/1.1, pooling, and timeouts |
| rustls | 0.23.49 | Explicit per-client AWS-LC provider |
| rustls-platform-verifier | 0.7.1 | Platform certificate verification |
| serde | 1.0.230 | Typed response decoding |
| serde_json | 1.0.157 | JSON and precise integers |
| tokio | 1.54.2 | Async execution, concurrency, pacing, and timeouts |
| thiserror | 2.0.21 | Matchable error variants |
| url | 2.5.9 | URL and base URL validation |
| httpdate | 1.0.4 | Retry-After dates |
| itoa | 1.0.19 | Stack-based integer formatting for form fields |
| zeroize | 1.9.2 | Clearing owned credential strings |
| wiremock (tests) | 0.6.5 | HTTP contract and failure tests |
| scraper (xtask only) | 0.29.0 | Maintenance HTML5 contract auditing; default features disabled |

The highest Rustls version is **0.24.0-dev.4**, while reqwest 0.13.5 uses Rustls 0.23 and identifies ClientConfig by its concrete type in `tls_backend_preconfigured`. Compiling both versions does not make them interoperable: client construction would fail. The latest 0.23 release, **0.23.49**, is therefore the compatibility exception to selecting the highest version. Upgrade it when reqwest supports the new line. Other direct dependencies use the highest observed semantic version, with no newer rc/beta.

The normal dependency graph uses AWS-LC without ring or native-tls. The provider is explicitly configured per client rather than inherited globally. macOS Security.framework is used for certificate verification, not as a native-tls transport backend.

The 2026-12-19 refresh ran `cargo update --verbose && cargo upgrade --verbose && cargo upgrade --verbose --incompatible`. Direct requirements advanced to aws-lc-rs 1.20.0, httpdate 1.0.4, rustls 0.23.49, serde 1.0.230 and tokio 1.54.2. Cargo.lock updated 27 packages, added two and removed five. The incompatible pass reported all 14 direct requirements current. The audit's Rustls compatibility exception now matches 0.23.49. Compatibility checks used stable 1.100.1 and covered workspace tests, arbitrary-precision JSON, all-target builds, strict Clippy, rustdoc, the TLS graph and the package allowlist. ICU 2.4 declares Rust 1.88 as its minimum.

```sh
cargo xtask check-dependencies
cargo update
cargo tree --package steam-api-web --edges normal -i aws-lc-rs
cargo fmt --all --check
cargo clippy --workspace --all-targets --all-features --locked -- -D warnings
cargo test --workspace --all-features --locked
```

The read-only audit uses the Rust xtask, cargo metadata, bounded worker threads, and an explicit AWS-LC HTTP client, includes new prereleases, and marks the known incompatible Rustls preview separately. Other updates or a newer preview produce a nonzero exit. It does not modify manifests, lockfiles, or snapshots. Generate a reviewed snapshot with `cargo xtask check-dependencies --json > docs/dependency-versions.json`, then inspect changes and validate. If cargo update regenerates the lockfile, retain its repository copyright/license header.

Workflow actions follow the reference project's structure while using the currently checked major versions: checkout v7, upload-artifact v7, download-artifact v8, and action-gh-release v3. Go's actionlint latest is used in CI for current workflow syntax; local validation used actionlint 1.7.12. These build tools do not change the crate's runtime dependency graph.

`xtask` is a separate publish=false workspace member. Its blocking HTTP and audit dependencies do not enter the published library dependency graph. Repository source and workflows no longer require Python.

Cargo verified the latest stable requirements for all 14 direct dependencies. The five changed snapshot entries were rechecked including prereleases. Runtime dependencies are unchanged; scraper does not enter the published library graph or archive.
