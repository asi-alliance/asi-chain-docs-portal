# Frequently Asked Questions

Answers to common questions about TestNet tokens, wallets, the faucet, the explorer, nodes and the Wallet CLI.

## Getting Started

### What Are TestNet Tokens?

TestNet ASI is a test token for trying out transfers, contracts and nodes. It has no real value and cannot be exchanged for real currency.

### Where Do I Begin?

Start at [Get Started](/quick-start/). It has one path for using the network, one for running a node and one for building on it.

### What Does an ASI Address Look Like?

It starts with `1111`. The faucet form accepts addresses of 50 to 54 characters.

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

## Faucet

### How Do I Get Test Tokens?

Create a wallet account, copy its address and paste it into the faucet at [faucet.testnet.asichain.io](https://faucet.testnet.asichain.io). The steps are in [Get TestNet ASI](/quick-start/get-asi/).

### Is There a Waiting Period Between Requests?

No. The faucet has no waiting period between requests. Each request sends 100 ASI.

The faucet refuses an address when its balance is 20,000 ASI or more. The page then shows this message:

`Your balance must be below 20,000 ASI to claim tokens.`

### The Tokens Have Not Arrived. What Should I Do?

The faucet page checks the transfer status every 30 seconds and stops after 15 minutes with the message `Polling stopped after 15 minutes.`. If nothing arrived by then, look the transfer up in the [explorer](/explorer/usage/) by the deploy ID that the faucet page shows before you ask again. A second request sends another 100 ASI as long as your balance is below 20,000 ASI.

## Explorer

### What Does the Explorer Show?

Blocks, transactions, validators and network statistics. See [ASI Block Explorer](/explorer/usage/).

### Does the Explorer Run the Indexer?

No. The explorer reads data that a separate indexer prepares. See [Technical Architecture](/architecture/).

## Nodes

### Which Node Software Do I Run?

The Rust node, [github.com/asi-alliance/asi-chain-rust-node](https://github.com/asi-alliance/asi-chain-rust-node).

### What Hardware Does a Node Need?

A validator and an observer need at least 4 CPU cores, 16 GB of memory and a 500 GB SSD. The recommended machine has 8 cores, 32 GB of memory and a 1 TB SSD. The chain data keeps growing, so put it on a volume that you can extend. See [System Requirements](/nodes/validator/#system-requirements).

### Which Container Registry Should I Use?

`public.ecr.aws/l2u2v4a8/asi-chain/`. [Container Images](/reference/container-images/) lists the node, indexer, explorer, wallet, faucet, Wallet CLI and ASI client images with the tag to use for each, and shows how to read the node build that TestNet runs.

### Where Do I Find a Node Address?

The TestNet addresses and the bootstrap address are on [Network Endpoints](/reference/endpoints/). Host port mappings can differ from the container defaults.

### Which Ports Must Be Reachable?

Peers connect over TCP on `40400` and `40404`. Clients need access to the external gRPC and HTTP ports you decide to expose. Keep internal gRPC, admin HTTP and `/metrics` private. See the [port table](/nodes/image/#default-container-ports).

### Does an Observer Reject Writes?

Yes. A node started without a validator key runs in read-only mode. It does not propose blocks, but it answers queries. It rejects deploys with this message:

`Deploy was rejected because node is running in read-only mode.`

[Exploratory deploys](/reference/glossary/#exploratory-deploy), which balance queries use, run only on a read-only node.

## Tools

### What Amount Does the Wallet CLI Expect?

An integer in atomic units. With ASI's 18 decimal places, `1000000000000000000` is one ASI. See [Token Amounts](/reference/token-amounts/). Keep the exact integer, and if a transfer ends with an unknown result, check its deploy ID before sending again. See [Wallet CLI](/cli/usage/).

## Bridge

### How Do I Move ASI to Base Sepolia or Ethereum Sepolia?

The bridge moves ASI between ASI:Chain TestNet and these two networks. See [Bridge](/bridge/).

## More Help

### Where Can I Ask a Question or Report a Problem?

For wallet, faucet and node problems, start with [Troubleshooting](/help/troubleshooting/). For anything else, open an issue in the repository of the component:

- [github.com/asi-alliance/asi-chain-wallet](https://github.com/asi-alliance/asi-chain-wallet) for the wallet
- [github.com/asi-alliance/asi-chain-explorer](https://github.com/asi-alliance/asi-chain-explorer) for the explorer
- [github.com/asi-alliance/asi-chain-faucet](https://github.com/asi-alliance/asi-chain-faucet) for the faucet
- [github.com/asi-alliance/asi-chain-wallet-cli](https://github.com/asi-alliance/asi-chain-wallet-cli) for the Wallet CLI
- [github.com/asi-alliance/asi-chain-docs-portal](https://github.com/asi-alliance/asi-chain-docs-portal) for this documentation

## Next Steps

<CardGrid columns="2">
  <DocCard title="Get Started" href="/quick-start/">Paths for using the network, running a node and building on it</DocCard>
  <DocCard title="Wallet CLI" href="/cli/usage/">Send tokens and read balances from the command line</DocCard>
  <DocCard title="Troubleshooting" href="/help/troubleshooting/">Checks for common node and wallet problems</DocCard>
</CardGrid>
