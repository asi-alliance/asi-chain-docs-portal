# Network Endpoints

Find the ASI:Chain TestNet addresses and the network settings that the wallet, the Wallet SDK and a node take.

## Applications

| Application | URL |
|---|---|
| Wallet | [wallet.testnet.asichain.io](https://wallet.testnet.asichain.io) |
| Explorer | [explorer.testnet.asichain.io](https://explorer.testnet.asichain.io) |
| Faucet | [faucet.testnet.asichain.io](https://faucet.testnet.asichain.io) |
| Documentation | [docs.asichain.io](https://docs.asichain.io) |

## Node and Indexer APIs

| Service | Address |
|---|---|
| HTTP API for reading ([observer](/reference/glossary/#observer)) | `https://rpc.testnet.asichain.io` |
| HTTP API for deploys ([validator](/reference/glossary/#validator)) | `https://rpc.testnet.asichain.io/validator` |
| [Indexer](/reference/glossary/#indexer) GraphQL | `https://explorer.testnet.asichain.io/v1/graphql` |
| Indexer GraphQL subscriptions | `wss://explorer.testnet.asichain.io/v1/graphql` |
| Indexer HTTP | `https://explorer.testnet.asichain.io/api/indexer` |
| Faucet API | `https://faucet.testnet.asichain.io/api` |
| Bridge API | `https://bridge.testnet.asichain.io/bridge-api/api/v2` |

`GET /api/status` on either node address returns the network settings below. The validator address answers with `isValidator` set to `true`, and the observer address with `isReadOnly` set to `true`. The [Bridge API](/reference/bridge-api/) page describes its paths.

```bash
curl -s https://rpc.testnet.asichain.io/api/status
curl -s https://rpc.testnet.asichain.io/validator/api/status
```

## Peer Connections

External observers and validators both start with the bootstrap URI in [Network Settings](#network-settings). Peer names below use the suffix `.p2p.testnet.asichain.io`.

| Published peers | Transport (TCP) | Discovery (TCP) |
|---|---:|---:|
| `bootstrap` | 40400 | 40404 |
| `validator-1` through `validator-4` | 40410 | 40414 |
| `observer-2` through `observer-5` | 40420 | 40424 |

An external node can use TCP 40400 and 40404 for either role. Allow inbound connections on its advertised host and port pair. On a shared machine, give each node its own volume, peer identity and port pair. Keep the diagnostic HTTP port on loopback. Node discovery and block sync use P2P. Wallet and SDK deploys use the public HTTPS validator address above. Client gRPC requires private operator access.

## Network Settings

| Setting | Value |
|---|---|
| [Network ID](/reference/glossary/#network-id) | `ASItestnet` |
| [Shard name](/reference/glossary/#shard-name) | `testnet` |
| Token | ASI, 18 decimal places |
| Minimum validator bond | 1,000 ASI (`1000000000000000000000` atomic units), plus a separate fee balance |
| Active validator limit | 100 |
| Minimum phlo price | `100000000000` atomic units of ASI per [phlo](/reference/glossary/#phlo) |
| Phlo limit per deploy | 20,000,000 |
| [Deploy](/reference/glossary/#deploy) lifespan | 300 blocks |
| [Epoch](/reference/glossary/#epoch) length | 10 blocks, `GET /api/epoch` returns it |
| [Bootstrap URI](/reference/glossary/#bootstrap-uri) | `rnode://4cadd9886def799dae30129419dd9fbd15da5dad@bootstrap.p2p.testnet.asichain.io?protocol=40400&discovery=40404` |
| Node image | See [Select the Image](/nodes/image/#select-the-image) |

The fees are explained on [Token Amounts](/reference/token-amounts/#fees), and the command that selects the node image is in [Select the Image](/nodes/image/#select-the-image).

## Wallet and SDK Roles

The wallet already has these values for TestNet. You need this section only when you connect the Wallet SDK or your own network. The wallet and the [Wallet SDK](/wallet-sdk/overview/) take three addresses per network and a node profile.

| Setting | Role | TestNet value |
|---|---|---|
| `ValidatorURL` | Receives deploys and status requests | `https://rpc.testnet.asichain.io/validator` |
| `ReadOnlyURL` | Answers balance queries and deploy lookups | `https://rpc.testnet.asichain.io` |
| `IndexerURL` | GraphQL endpoint with transaction history | `https://explorer.testnet.asichain.io/v1/graphql` |
| `nodeApiProfile` | Request format of the node | `rust` |

Deploys go to `POST /api/deploy` on `ValidatorURL`. The wallet does not fall back from `ReadOnlyURL` to `ValidatorURL`, so both must be set even when they hold the same address. For a network of your own, see [Custom Network Connection](/wallet/custom-network/).

## Next Steps

<CardGrid columns="2">
  <DocCard title="Get TestNet ASI" href="/quick-start/get-asi/">Request tokens through the faucet</DocCard>
  <DocCard title="Custom Network Connection" href="/wallet/custom-network/">Set the three addresses for a network of your own</DocCard>
  <DocCard title="Wallet SDK" href="/wallet-sdk/overview/">Connect to a network from TypeScript</DocCard>
  <DocCard title="Container Images" href="/reference/container-images/">The published images and their tags</DocCard>
</CardGrid>
