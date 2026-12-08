# Glossary

Short definitions of the terms used across the ASI:Chain documentation, with links to the pages that explain them.

## Active Validator

An active validator is a bonded validator that has joined consensus. At each epoch boundary the network selects the active validators among the bonded ones. See [Wait for Activation](/nodes/validator/#wait-for-activation).

## Admin Port

The admin HTTP port `40405` and the `/metrics` path are for the operator only. Do not open them to the public. See [Default Container Ports](/nodes/image/#default-container-ports).

## ASIb

ASIb is the ERC-20 token that stands for ASI on the bridge. It exists on Ethereum Sepolia, and it has 18 decimals, like ASI. When ASI moves to Ethereum Sepolia, the bridge pays out ASIb from its vault there, and when ASIb moves back, the bridge pays out ASI from the vault on ASI:Chain. See [Bridge](/bridge/#networks-and-assets).

## Atomic Units

Atomic units are the smallest part of the token. 1 ASI is 10^18 atomic units, and node commands take amounts in this unit. See [Token Amounts](/reference/token-amounts/).

## Bond

To bond is to lock an amount of tokens, the stake, so that a validator can join consensus.

## Bonded Validator

A bonded validator has locked a stake in the bond set of the shard, but it may not yet take part in consensus. See [Active Validator](#active-validator).

## Bootstrap URI

A bootstrap peer is the first node a joining node contacts to discover other peers. Its URI takes the form `rnode://<node-id>@<host>?protocol=<protocol-port>&discovery=<discovery-port>`, using the ports the peer advertises. See the [Testnet Bootstrap URI](/reference/endpoints/#network-settings) and the [node's network settings](/nodes/image/#network-settings).

## Bridge

The bridge moves ASI between ASI:Chain Testnet and Ethereum Sepolia, a test network of Ethereum. It locks the amount in a vault on the source network, and after the oracles confirm the lock, it pays out the same amount from the vault on the destination network. See [Bridge](/bridge/).

## Bridge Vault

A bridge vault is the contract that holds the funds locked by the bridge. Each network has one. A lock puts the amount into the vault of the source network, and a payout takes it from the vault of the destination network. The vault is not the same thing as the vault address of an account. See [How a Transfer Works](/bridge/#how-a-transfer-works).

## CBC Casper

CBC Casper is the consensus protocol of the node. Validators use it to create blocks, check each other's blocks and agree which blocks are final. See [Architecture](/architecture/).

## DAG

The DAG is the directed acyclic graph of blocks. A block can have several parents, so more than one block can exist at the same height. See [Explorer](/explorer/usage/).

## Deploy

A deploy is a signed program that you send to the chain. It runs in a block and may change the state.

## Deploy ID

The deploy ID is the signature of a deploy, in hex. The node returns it when it accepts the deploy, and the wallet and the faucet show it. Look the deploy up by it in the explorer, and keep it to check the result before you send again.

## Dust

Dust is the name that the Wallet CLI uses for an amount in atomic units. In a Bridge API quote, `dust` is the remainder of an amount that the bridge cannot move because of precision. See [Token Amounts](/reference/token-amounts/).

## Epoch

An epoch is a fixed number of blocks. Bonds, withdrawals and payouts take effect only at the boundary between two epochs. See [Bond Does Not Activate](/help/troubleshooting/#bond-does-not-activate).

## Ethereum Sepolia

Ethereum Sepolia is a test network of Ethereum. Its chain ID is `11155111`, and its key in the Bridge API is `sepolia`. The bridge connects it to ASI:Chain. See [Bridge](/bridge/#networks-and-assets).

## Exploratory Deploy

An exploratory deploy runs a program against the current state and returns the result. Nothing is written to the chain.

## Faucet

The faucet is the Testnet service that sends test ASI to an address. It refuses an address whose balance is at or above its limit. See [Faucet](/faucet/usage/).

## Finalized Block

A block is finalized when the shard has agreed that it will not be undone. A deploy in a finalized block is part of the permanent state.

## Gateway

A gateway is a proxy in front of the node that lets outside clients reach only the HTTP paths that you approve. See [Who Reads the Observer](/nodes/observer/#who-reads-the-observer).

## Genesis

Genesis is the first block of a shard. It fixes the starting balances, the first bonds and the token settings. See [Set Up a Private Shard](/nodes/private-shard/).

## Genesis Ceremony

The genesis ceremony is the start of a new shard, when one node builds the genesis block and the other genesis validators approve it. See [Node Startup](/architecture/state-diagrams/startup/).

## GraphQL

GraphQL is the query language of the indexer API. The explorer and the wallet read blocks and transaction history from it. See [Network Endpoints](/reference/endpoints/).

## gRPC and HTTP API

A node answers requests on two interfaces.

- gRPC on port `40401` (external) and port `40402` (internal) serves tools such as the client.
- HTTP on port `40403` serves `/api/status` and `/api/ready`.

See [Default Container Ports](/nodes/image/#default-container-ports).

## Hasura

Hasura is the service that exposes the indexer database as a GraphQL API. See [Data Flow](/architecture/data-flow/).

## Healthcheck

The healthcheck is the Docker check that calls `/api/ready`. The node is ready (`{"ready":true}`) only after it has a peer and the log shows the Running state. See [API Unavailable](/help/troubleshooting/#api-unavailable).

## Image Digest

A digest is the fixed fingerprint of one image build, `sha256:...`. An image pinned by digest cannot change, unlike a tag. See [Pull and Inspect](/reference/container-images/#pull-and-inspect).

## Indexer

The indexer copies blocks from a node into PostgreSQL. Hasura serves that database as GraphQL, and the explorer reads from it. See [Data Flow](/architecture/data-flow/).

## Joining Node

A joining node is a new node that connects to a running shard through its bootstrap node. It first catches up with the chain and is not a validator until it is bonded. See [Shard and Node Roles](/nodes/roles/).

## Kademlia

Kademlia is the algorithm that a node uses to discover peers. Discovery runs on port `40404`. See [Default Container Ports](/nodes/image/#default-container-ports).

## Message GUID

The message GUID is the identifier of one bridge transfer. You use it to read the status of the transfer from the Bridge API. See [Read the Status of a Transfer](/reference/bridge-api/#read-the-status-of-a-transfer).

## Native Token

The native token is the coin of the shard. Its name, symbol and number of decimals are set at genesis. For ASI, the node needs these flags:

```bash
--native-token-name ASI --native-token-symbol ASI --native-token-decimals 18
```

See [Token Amounts](/reference/token-amounts/).

## Network ID

The network ID is a label of the network, set by the `--network-id` option, with `testnet` by default. ASI:Chain Testnet uses `ASItestnet`, so set it for Testnet. A node refuses to join a network whose ID differs from its own.

## Node ID

The node ID identifies a node to its peers. The node derives it from its TLS key, so a new data directory gives a new ID. See [Node Startup](/architecture/state-diagrams/startup/).

## Observer

An observer, or read-only node, follows the chain and answers read requests, but never creates blocks. It has no validator key. See [Run an Observer](/nodes/observer/).

## Oracle

An oracle is a bridge service that watches a lock on the source network and signs a confirmation of it. The bridge pays out on the destination network after two of its three oracles have confirmed. See [How a Transfer Works](/bridge/#how-a-transfer-works).

## P2P

P2P is the direct connection between nodes on TCP port `40400`. Peer discovery, on TCP port `40404`, is how a node finds other nodes. See [Default Container Ports](/nodes/image/#default-container-ports).

## Peer

A peer is another node that your node is connected to. The `peers` field of `/api/status` counts them.

## Phlo

Phlo is the unit that a deploy spends to run, like gas. A deploy sets a limit and a price per phlo. The sender pays the phlo used multiplied by the price, which is at most `phlo_limit * phlo_price`.

## Private Key

The private key signs your actions and proves control of the funds. It must stay secret.

## Propose

To propose is to create the next block from the pending deploys. Only a bonded validator can do it.

## Public Key

The public key is the half of a key pair that identifies its owner. You can share it.

## Quarantine

The quarantine is a number of blocks during which a withdrawn stake is held before the validator can take it back.

## Rholang

Rholang is the language of smart contracts on ASI:Chain. A deploy carries Rholang code, and the node runs it with its Rholang interpreter. See [Wallet](/wallet/usage/).

## RSpace++

RSpace++ is the tuple space storage of the node. It keeps the state that Rholang contracts read and write, and it is written in Rust. See [Architecture](/architecture/).

## Running State

The Running state is the normal mode of a node that has finished startup and joined the network. The log shows `Making a transition to Running state`. See [Node Startup](/architecture/state-diagrams/startup/).

## Shard

A shard is one network of nodes that agree on a single chain. Its genesis, token and set of validators belong to that network only. See [Shard and Node Roles](/nodes/roles/).

## Shard Name

The shard name is a label of the shard, `root` by default. The same value appears as `shardId` in `/api/status`, and every node of the shard must use it.

## UPnP

UPnP is the router feature that opens ports by itself, and `--no-upnp` turns it off. The `--host` option sets the public address that peers use to reach your node. See [Run an Observer](/nodes/observer/#before-you-start).

## Validator

A validator is a node that creates blocks and takes part in consensus. It needs a signing key and a bond. See [Run a Validator](/nodes/validator/).

## Vault Address

The vault address is your ASI address, the one that you give the faucet or a sender. It is derived from the public key and begins with `1111`.
