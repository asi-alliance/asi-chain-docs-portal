# Frequently Asked Questions

Answers to common questions about TestNet tokens, wallets, the faucet, the explorer, nodes and the Wallet CLI.

<TopicColumns>

<TopicIndex>

- [Getting Started](#getting-started)
- [Wallet and Keys](#wallet-and-keys)
- [Faucet](#faucet)
- [Explorer](#explorer)
- [Nodes](#nodes)
- [Tools](#tools)
- [Bridge](#bridge)

</TopicIndex>

</TopicColumns>

<Panel icon="rocket">

## Getting Started

### What Are TestNet Tokens?

TestNet ASI is a test token for trying out transfers, contracts and nodes. It has no real value and cannot be exchanged for real currency.

### Where Do I Begin?

Start at [Get Started](/quick-start/). It has one path for using the network, one for running a node and one for building on it.

### What Does an ASI Address Look Like?

It starts with `1111`. Copy it from the wallet.

</Panel>

<Panel icon="key-round">

## Wallet and Keys

### How Do I Create an Account?

Open the [wallet](/wallet/usage/) and create a wallet on first launch. It is protected by a password you choose and comes with a recovery phrase.

### Who Can See My Recovery Phrase or Private Key?

Nobody but you, if you keep them private. The faucet only needs an address and never asks for a key or a recovery phrase. Write the phrase down and keep it offline. The wallet can also export a keyfile as a backup.

### Where Does the Wallet Keep My Accounts?

In the storage of your browser (IndexedDB), together with your custom networks. Clearing the site data of the browser removes them, so back up the recovery phrase or a keyfile first.

### Can the Wallet Connect to My Own Network?

Yes. The wallet has a network settings page where you add a custom network with its node and indexer URLs. See [Custom Network Connection](/wallet/custom-network/).

### What Does a Transfer Cost?

An ordinary transfer costs about 0.035 ASI (348,944 phlo at the minimum price). The most a deploy can cost at the minimum price is 2 ASI. See [Fees](/reference/token-amounts/#fees).

### How Often Does the Wallet Update Balances?

The wallet refreshes account data every 30 seconds.

</Panel>

<Panel icon="droplet">

## Faucet

### How Do I Get Test Tokens?

Create a wallet account, copy its address and paste it into the faucet at [faucet.testnet.asichain.io](https://faucet.testnet.asichain.io). The steps are in [Get TestNet ASI](/quick-start/get-asi/).

### Is There a Waiting Period Between Requests?

There is no fixed waiting time. While your earlier request is pending, a new request resumes it, returns the same deploy ID and sends no more tokens. Once that transfer is finalized or has failed, a new request sends 100 ASI again. If the faucet is still handling another request for the same address, it answers 409, so try again a few seconds later. After the node refuses a request because its queue is full, the faucet answers early retries with 503 and the remaining wait, so wait that long before you ask again. See [Faucet](/faucet/usage/#rules) for the amount and the balance limit.

### The Tokens Have Not Arrived. What Should I Do?

Look the transfer up in the [explorer](/explorer/usage/) by the deploy ID that the faucet page shows, and do not ask again until you have. [The Tokens Have Not Arrived](/help/troubleshooting/#the-tokens-have-not-arrived) explains what to do next.

</Panel>

<Panel icon="search">

## Explorer

### What Does the Explorer Show?

Blocks, transactions, validators and network statistics. See [ASI Block Explorer](/explorer/usage/).

### Where Does the Explorer Get Its Data?

From a separate [indexer](/reference/glossary/#indexer). See [Technical Architecture](/architecture/).

</Panel>

<Panel icon="server">

## Nodes

### Which Node Software Do I Run?

The Rust node, [github.com/asi-alliance/asi-chain-rust-node](https://github.com/asi-alliance/asi-chain-rust-node).

### What Hardware Does a Node Need?

A validator and an observer need at least 4 CPU cores, 16 GB of memory and a 500 GB SSD. The recommended machine has 8 cores, 32 GB of memory and a 1 TB SSD. The chain data keeps growing, so put it on a volume that you can extend. See [System Requirements](/nodes/validator/#system-requirements).

### Which Container Registry Should I Use?

`public.ecr.aws/l2u2v4a8/asi-chain/`. [Container Images](/reference/container-images/) lists the node, indexer, explorer, wallet, faucet, faucet API, Wallet CLI and ASI client images with the tag to use for each. [Select the Image](/nodes/image/#select-the-image) shows how to read the node build that TestNet runs.

### Where Do I Find a Node Address?

The TestNet addresses and the bootstrap address are on [Network Endpoints](/reference/endpoints/).

### Which Ports Must Be Reachable?

Peers connect over TCP on `40400` and `40404`. Clients need access to the external gRPC and HTTP ports you decide to expose. Keep internal gRPC, admin HTTP and `/metrics` private. See the [port table](/nodes/image/#default-container-ports).

### Does an Observer Reject Writes?

Yes. An [observer](/reference/glossary/#observer) is a node that starts without a validator key and runs in read-only mode. It does not propose blocks, but it answers queries. It rejects deploys with this message:

`Deploy was rejected because node is running in read-only mode.`

[Exploratory deploys](/reference/glossary/#exploratory-deploy), which balance queries use, run only on a read-only node.

</Panel>

<Panel icon="wrench">

## Tools

### What Amount Does the Wallet CLI Expect?

An integer in atomic units. With ASI's 18 decimal places, `1000000000000000000` is one ASI. See [Token Amounts](/reference/token-amounts/). Keep the exact integer. See [Wallet CLI](/cli/usage/).

</Panel>

<Panel icon="arrow-left-right">

## Bridge

### What Does the Bridge Do?

The bridge moves ASI between ASI:Chain TestNet and Ethereum Sepolia. The [Bridge](/bridge/) page explains how a transfer runs and which limits apply.

</Panel>

## More Help

### Where Can I Ask a Question or Report a Problem?

For wallet, faucet and node problems, start with [Troubleshooting](/help/troubleshooting/). Use the feedback form, the round button in the bottom right corner of a page, for questions and bug reports. You can also open an issue in the repository of the component:

| Component | Repository |
|---|---|
| Wallet | [github.com/asi-alliance/asi-chain-wallet](https://github.com/asi-alliance/asi-chain-wallet) |
| Explorer | [github.com/asi-alliance/asi-chain-explorer](https://github.com/asi-alliance/asi-chain-explorer) |
| Faucet | [github.com/asi-alliance/asi-chain-faucet](https://github.com/asi-alliance/asi-chain-faucet) |
| Wallet CLI | [github.com/asi-alliance/asi-chain-wallet-cli](https://github.com/asi-alliance/asi-chain-wallet-cli) |
| This documentation | [github.com/asi-alliance/asi-chain-docs-portal](https://github.com/asi-alliance/asi-chain-docs-portal) |

## Next Steps

<CardGrid columns="2">
  <DocCard title="Get Started" href="/quick-start/">Paths for using the network, running a node and building on it</DocCard>
  <DocCard title="Wallet CLI" href="/cli/usage/">Send tokens and read balances from the command line</DocCard>
  <DocCard title="Troubleshooting" href="/help/troubleshooting/">Checks for common node and wallet problems</DocCard>
</CardGrid>
