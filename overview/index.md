# What Is ASI:Chain

ASI:Chain is the AI-native layer-1 blockchain of the Artificial Superintelligence Alliance. It is built as a network for decentralized AI infrastructure: data indexing and exchange, compute brokering and AI agents. The product page is [superintelligence.io/products/asi-chain](https://superintelligence.io/products/asi-chain/).

This portal covers ASI:Chain Testnet. You use it through a web wallet, a block explorer and a faucet, and you can run your own node.

## Components

| Component | What it does | Where to go |
|---|---|---|
| Node | Consensus, contract execution, state and APIs | [Run a Node](/nodes/) |
| Wallet | Web app for accounts, transfers and deploys | [ASI Wallet](/wallet/usage/) |
| Wallet SDK | TypeScript package `@asichain/asi-wallet-sdk` for building your own wallet or tool | [Wallet SDK](/wallet-sdk/overview/) |
| Wallet CLI | Command-line wallet | [Wallet CLI](/cli/usage/) |
| Indexer | Reads blocks from a node and stores them for the explorer | [Architecture](/architecture/) |
| Explorer | Web app for blocks, transactions and validators, fed by the indexer through GraphQL | [ASI Block Explorer](/explorer/usage/) |
| Faucet | Web app that sends test tokens | [Faucet](/faucet/usage/) |

[Architecture](/architecture/) shows how these parts exchange data. [Container images](/reference/container-images/) lists the published images, and [Useful Links](/reference/links/) lists applications and source repositories.

## Networks

ASI:Chain Testnet is the public test network, with the network ID `ASItestnet`, the name used in node configuration. Its tokens have no real value. The Testnet applications and node addresses are on [Network Endpoints](/reference/endpoints/). The node guides in this portal describe the Rust node from [github.com/asi-alliance/asi-chain-rust-node](https://github.com/asi-alliance/asi-chain-rust-node).

A network is made of nodes with different roles. A bootstrap node is the entry point for new peers. A [validator](/reference/glossary/#validator) proposes and validates blocks. An [observer](/reference/glossary/#observer) follows the chain and answers read requests without taking part in consensus. [Shard and Node Roles](/nodes/roles/) describes them in more detail.

## Token

The native token is ASI. Amounts in the wallet and the faucet are in ASI. The Wallet CLI uses smaller units, which [Token Amounts](/reference/token-amounts/) explains. Account addresses start with `1111`.

## Next Steps

<CardGrid columns="2">
<DocCard title="Get Testnet ASI" href="/quick-start/get-asi/">Get a wallet address and request test tokens from the faucet</DocCard>
<DocCard title="ASI Wallet" href="/wallet/usage/">Create accounts, send tokens and deploy contracts</DocCard>
<DocCard title="Technical Architecture" href="/architecture/">See how the parts exchange data</DocCard>
<DocCard title="Run a Node" href="/nodes/">Take part in a network as an observer or a validator</DocCard>
</CardGrid>
