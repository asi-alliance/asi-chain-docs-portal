# Useful Links

Open the ASI:Chain applications, the npm package and the source repositories.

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

The pages of this portal describe the `dev` branch of each repository. The default branch of a repository can differ from it, so select `dev` when you build from source.

## Report a Problem

Use the feedback form, the round button in the bottom right corner of a page, or open an issue on the Issues tab of the affected repository from the Source Code table. Describe how to reproduce the problem, and leave out keys and `.env` values.

## Next Steps

<CardGrid columns="2">
  <DocCard title="Container Images" href="/reference/container-images/">The published images and their tags</DocCard>
  <DocCard title="Wallet SDK" href="/wallet-sdk/overview/">TypeScript SDK for wallet management and chain access</DocCard>
  <DocCard title="Wallet CLI" href="/cli/usage/">Create wallets, check balances and send tokens from the command line</DocCard>
  <DocCard title="Technical Architecture" href="/architecture/">How the node, indexer, GraphQL and applications connect</DocCard>
</CardGrid>
