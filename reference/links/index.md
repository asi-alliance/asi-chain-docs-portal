# Useful Links

Find ASI:Chain applications, packages, GitHub releases and source repositories.

## Applications

| Application | URL |
|---|---|
| Wallet | [wallet.testnet.asichain.io](https://wallet.testnet.asichain.io) |
| Explorer | [explorer.testnet.asichain.io](https://explorer.testnet.asichain.io) |
| Faucet | [faucet.testnet.asichain.io](https://faucet.testnet.asichain.io) |
| Documentation | [docs.asichain.io](https://docs.asichain.io) |

The network settings of the wallet and the SDK are on [Network Endpoints](/reference/endpoints/).

## Packages

The Wallet SDK is published on npm as [@asichain/asi-wallet-sdk](https://www.npmjs.com/package/@asichain/asi-wallet-sdk).

## GitHub Releases

| Component | Releases | Guide |
|---|---|---|
| ASI Chain Client | [v0.3.3](https://github.com/asi-alliance/asi-chain-client/releases/tag/v0.3.3) · [All releases](https://github.com/asi-alliance/asi-chain-client/releases) | [Run a validator](/nodes/validator/) · [Set up a private shard](/nodes/private-shard/) |
| Wallet CLI | [v0.2.1](https://github.com/asi-alliance/asi-chain-wallet-cli/releases/tag/v0.2.1) · [All releases](https://github.com/asi-alliance/asi-chain-wallet-cli/releases) | [Run the CLI](/cli/usage/) |
| Faucet | [v0.3.0](https://github.com/asi-alliance/asi-chain-faucet/releases/tag/v0.3.0) · [All releases](https://github.com/asi-alliance/asi-chain-faucet/releases) | [Request Testnet ASI](/faucet/usage/) |

See [Container Images](/reference/container-images/) for fixed image tags, digests and source commits.

## Source Code

| Component | Repository |
|---|---|
| Rust node | [github.com/asi-alliance/asi-chain-rust-node](https://github.com/asi-alliance/asi-chain-rust-node) |
| Upstream repository of the Rust node (F1R3FLY) | [github.com/F1R3FLY-io/f1r3node-rust](https://github.com/F1R3FLY-io/f1r3node-rust) |
| ASI client (command-line tool for node operators) | [github.com/asi-alliance/asi-chain-client](https://github.com/asi-alliance/asi-chain-client) |
| Wallet CLI | [github.com/asi-alliance/asi-chain-wallet-cli](https://github.com/asi-alliance/asi-chain-wallet-cli) |
| Indexer | [github.com/asi-alliance/asi-chain-indexer](https://github.com/asi-alliance/asi-chain-indexer) |
| Explorer | [github.com/asi-alliance/asi-chain-explorer](https://github.com/asi-alliance/asi-chain-explorer) |
| Wallet | [github.com/asi-alliance/asi-chain-wallet](https://github.com/asi-alliance/asi-chain-wallet) |
| Wallet SDK | [github.com/asi-alliance/asi-chain-wallet-sdk](https://github.com/asi-alliance/asi-chain-wallet-sdk) |
| Faucet | [github.com/asi-alliance/asi-chain-faucet](https://github.com/asi-alliance/asi-chain-faucet) |
| Documentation | [github.com/asi-alliance/asi-chain-docs-portal](https://github.com/asi-alliance/asi-chain-docs-portal) |

When a guide specifies a tag or commit, use that revision to reproduce the build. For ongoing development, select the repository's `dev` branch.

## Report a Problem

Use the feedback form, the round button in the bottom right corner of a page, or open an issue on the Issues tab of the affected repository from the Source Code table. Describe how to reproduce the problem, and leave out keys and `.env` values.

## Next Steps

<CardGrid columns="2">
  <DocCard title="Container Images" href="/reference/container-images/">The published images and their tags</DocCard>
  <DocCard title="Wallet SDK" href="/wallet-sdk/overview/">TypeScript SDK for wallet management and chain access</DocCard>
  <DocCard title="Wallet CLI" href="/cli/usage/">Create wallets, check balances and send tokens from the command line</DocCard>
  <DocCard title="Technical Architecture" href="/architecture/">How the node, indexer, GraphQL and applications connect</DocCard>
</CardGrid>
