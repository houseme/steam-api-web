<!--
Copyright 2026 steam-api-web contributors.
SPDX-License-Identifier: Apache-2.0
Licensed under the Apache License, Version 2.0.
See LICENSE or https://www.apache.org/licenses/LICENSE-2.0 for details.
-->

# 依赖版本记录

[English](dependencies.md) | 简体中文

核对日期为 2026-12-28。来源为各 crate 的 crates.io API，排除 yanked 版本并按语义版本排序，包含 rc、beta、alpha 和 dev 预发布。可复核快照及逐项来源见 [dependency-versions.json](dependency-versions.json)。

全部直接依赖的版本与公共配置统一定义在根目录 `Cargo.toml` 的 `[workspace.dependencies]` 中，运行库和 `xtask` 通过 `workspace = true` 继承。成员专用 feature 按需启用，例如 `xtask` 的 blocking HTTP 客户端及 Tokio 的测试运行时。Cargo 会将继承配置展开到发布 manifest，确保 crate 脱离仓库工作区后仍可独立编译。

| 直接依赖 | 使用版本 | 用途 |
| --- | --- | --- |
| aws-lc-rs | 1.20.0 | 密码后端与随机抖动 |
| reqwest | 0.13.5 | HTTP/1.1、连接池、超时 |
| rustls | 0.23.49 | 显式逐客户端 AWS-LC provider |
| rustls-platform-verifier | 0.7.1 | 平台证书验证 |
| serde | 1.0.230 | 类型化响应 |
| serde_json | 1.0.157 | JSON 及精确整数 |
| tokio | 1.55.1 | async、并发、节流与超时 |
| thiserror | 2.0.24 | 可匹配错误类型 |
| url | 2.5.9 | URL 与 base URL 校验 |
| httpdate | 1.0.4 | Retry-After 日期 |
| itoa | 1.0.19 | 表单整数的栈缓冲区格式化 |
| zeroize | 1.9.2 | 自有凭据清零 |
| wiremock（测试） | 0.6.5 | HTTP 协议与故障测试 |
| scraper（仅 xtask） | 0.29.0 | 维护工具 HTML5 契约审计，关闭默认 feature |

Rustls 的最高版本为 **0.24.0-dev.4**，但 reqwest 0.13.5 使用 Rustls 0.23；`tls_backend_preconfigured` 根据类型识别 ClientConfig。将两个版本同时编入不能让其互操作，会在构造 client 时失败。采用同一条 0.23 的最新版本 0.23.49 是最高版本要求的兼容性例外；后续 reqwest 支持时同步升级。其余直接依赖均为查询时的最高语义版本，当前没有更高 rc/beta。

正常依赖图使用 AWS-LC，不含 ring 或 native-tls；按客户端显式绑定 AWS-LC，不依赖全局 provider。macOS 的 platform verifier 使用 Security.framework 进行证书验证，它不是 native-tls 传输后端。

2026-12-28 执行了 `cargo update --verbose && cargo upgrade --verbose && cargo upgrade --verbose --incompatible`。直接依赖要求升至 thiserror 2.0.24 和 tokio 1.55.1。Cargo.lock 更新 15 个包并新增 1 个。incompatible 检查报告全部 14 个直接依赖要求已处于最新版本。兼容性验证使用 stable 1.101.0，覆盖 workspace 测试、任意精度 JSON、全目标构建、严格 Clippy、rustdoc、TLS 依赖图及打包白名单。ICU 2.4 声明的最低 Rust 版本为 1.88。

```sh
cargo xtask check-dependencies
cargo update
cargo tree --package steam-api-web --edges normal -i aws-lc-rs
cargo fmt --all --check
cargo clippy --workspace --all-targets --all-features --locked -- -D warnings
cargo test --workspace --all-features --locked
```

检查脚本只读，使用 Rust xtask、cargo metadata、有限工作线程及显式 AWS-LC HTTP 客户端，也检查新预发布；已记录的 Rustls 不兼容预览版单独标注。如果出现其他新版本或更高预览版会退出非零。脚本不自动修改 manifest、lockfile 或快照。生成新快照可使用 `cargo xtask check-dependencies --json > docs/dependency-versions.json`，随后审阅差异并验证。

JSON 清单作为共享的语言无关证据保留一份。cargo update 若重写 Cargo.lock，需要保留仓库版权/许可头。发布型 Actions 和安装的维护工具采用以下稳定版本，核对日期为 2026-12-28。Rust 工具链跟随 `dtolnay/rust-toolchain@stable`。验证覆盖选定 Action 的输入定义、actionlint，以及本次 Clippy 输出经 clippy-sarif 和 sarif-fmt 的转换流程。

| Workflow 依赖 | 使用版本 |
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

`xtask` 是 publish=false 的独立 workspace 成员，其 blocking HTTP 与审计依赖不进入公开 crate 的依赖图。项目源码和 workflow 不再依赖 Python。

本轮全部 14 个直接依赖已重新核对，包含预发布版本。运行库依赖不变。scraper 不进入发布库依赖图或归档。
