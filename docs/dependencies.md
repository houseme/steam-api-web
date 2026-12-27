<!--
Copyright 2026 steam-api-web contributors.
SPDX-License-Identifier: Apache-2.0
Licensed under the Apache License, Version 2.0.
See LICENSE or https://www.apache.org/licenses/LICENSE-2.0 for details.
-->

# Dependency version record

English | [简体中文](dependencies_ZH.md)

Checked on 2026-12-28 using each crate's crates.io API, excluding yanked versions and sorting semantic versions including rc, beta, alpha and dev previews. The shared, language-neutral [dependency-versions.json](dependency-versions.json) records the evidence and per-entry sources.

All direct dependency versions and shared options are defined once in the root `Cargo.toml` under `[workspace.dependencies]`. The library and `xtask` inherit them through `workspace = true`; member-specific features, such as `xtask`'s blocking HTTP client and Tokio's test runtime, are enabled only where needed. Cargo resolves inherited settings into the published manifest so the crate builds independently of the repository workspace.

| Direct dependency | Selected version | Purpose |
| --- | --- | --- |
| aws-lc-rs | 1.20.0 | Crypto backend and randomized jitter |
| reqwest | 0.13.5 | HTTP/1.1, pooling, and timeouts |
| rustls | 0.23.49 | Explicit per-client AWS-LC provider |
| rustls-platform-verifier | 0.7.1 | Platform certificate verification |
| serde | 1.0.230 | Typed response decoding |
| serde_json | 1.0.157 | JSON and precise integers |
| tokio | 1.55.1 | Async execution, concurrency, pacing, and timeouts |
| thiserror | 2.0.24 | Matchable error variants |
| url | 2.5.9 | URL and base URL validation |
| httpdate | 1.0.4 | Retry-After dates |
| itoa | 1.0.19 | Stack-based integer formatting for form fields |
| zeroize | 1.9.2 | Clearing owned credential strings |
| wiremock (tests) | 0.6.5 | HTTP contract and failure tests |
| scraper (xtask only) | 0.29.0 | Maintenance HTML5 contract auditing; default features disabled |

The highest Rustls version is **0.24.0-dev.4**, while reqwest 0.13.5 uses Rustls 0.23 and identifies ClientConfig by its concrete type in `tls_backend_preconfigured`. Compiling both versions does not make them interoperable: client construction would fail. The latest 0.23 release, **0.23.49**, is therefore the compatibility exception to selecting the highest version. Upgrade it when reqwest supports the new line. Other direct dependencies use the highest observed semantic version, with no newer rc/beta.

The normal dependency graph uses AWS-LC without ring or native-tls. The provider is explicitly configured per client rather than inherited globally. macOS Security.framework is used for certificate verification, not as a native-tls transport backend.

The 2026-12-28 refresh ran `cargo update --verbose && cargo upgrade --verbose && cargo upgrade --verbose --incompatible`. Direct requirements advanced to thiserror 2.0.24 and tokio 1.55.1. Cargo.lock updated 15 packages and added one. The incompatible pass reported all 14 direct requirements current. Compatibility checks used stable 1.101.0 and covered workspace tests, arbitrary-precision JSON, all-target builds, strict Clippy, rustdoc, the TLS graph and the package allowlist. ICU 2.4 declares Rust 1.88 as its minimum.

```sh
cargo xtask check-dependencies
cargo update
cargo tree --package steam-api-web --edges normal -i aws-lc-rs
cargo fmt --all --check
cargo clippy --workspace --all-targets --all-features --locked -- -D warnings
cargo test --workspace --all-features --locked
```

The read-only audit uses the Rust xtask, cargo metadata, bounded worker threads, and an explicit AWS-LC HTTP client, includes new prereleases, and marks the known incompatible Rustls preview separately. Other updates or a newer preview produce a nonzero exit. It does not modify manifests, lockfiles, or snapshots. Generate a reviewed snapshot with `cargo xtask check-dependencies --json > docs/dependency-versions.json`, then inspect changes and validate. If cargo update regenerates the lockfile, retain its repository copyright/license header.

Versioned Actions and installed maintenance tools use the following stable versions, checked on 2026-12-28. The Rust toolchain follows `dtolnay/rust-toolchain@stable`. Validation covered the selected Action input definitions, actionlint and conversion of the current Clippy output through clippy-sarif and sarif-fmt.

| Workflow dependency | Selected version |
| --- | --- |
| [actions/checkout](https://github.com/actions/checkout/releases/tag/v7.0.1) | v7.0.1 |
| [actions/upload-artifact](https://github.com/actions/upload-artifact/releases/tag/v7.0.2) | v7.0.2 |
| [actions/download-artifact](https://github.com/actions/download-artifact/releases/tag/v8.0.2) | v8.0.2 |
| [rustsec/audit-check](https://github.com/rustsec/audit-check/releases/tag/v2.0.0) | v2.0.0 |
| [github/codeql-action/upload-sarif](https://github.com/github/codeql-action/releases/tag/v4.39.7) | v4.39.7 |
| [softprops/action-gh-release](https://github.com/softprops/action-gh-release/releases/tag/v3.1.1) | v3.1.1 |
| [actionlint](https://github.com/rhysd/actionlint/releases/tag/v1.7.12) | v1.7.12 |
| [clippy-sarif](https://crates.io/crates/clippy-sarif/0.8.0) | 0.8.0 |
| [sarif-fmt](https://crates.io/crates/sarif-fmt/0.8.0) | 0.8.0 |

`xtask` is a separate publish=false workspace member. Its blocking HTTP and audit dependencies do not enter the published library dependency graph. Repository source and workflows no longer require Python.

All 14 direct dependencies were rechecked including prereleases. Runtime dependencies are unchanged; scraper does not enter the published library graph or archive.
