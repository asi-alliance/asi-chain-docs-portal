# Bridge API

The Bridge API is a read-only HTTP API of the [bridge](/bridge/). It publishes the networks and contract addresses that the bridge uses, the transfer limit, the vault balances, a quote for an amount and the status of a transfer. All requests are `GET`.

## Base URL

```text
https://bridge.testnet.asichain.io/bridge-api/api/v2
```

Every response is JSON in one envelope. A successful response has `"success": true` and the payload in `data`. An error has `"success": false` and an `error` object with a `code` and a `message`. Both carry `meta.timestamp` in milliseconds.

| Path | Returns |
|---|---|
| `/config` | Networks, contract addresses, routes and transfer limits |
| `/liquidity` | The funds in the [vault](/reference/glossary/#bridge-vault) of each network |
| `/quote` | The amounts of a transfer before you send it |
| `/messages/<guid>` | The status of one transfer |

Any other path answers `404` with `{"success":false,"error":{"code":"NOT_FOUND"}}`. To read a transfer you need its [message GUID](/reference/glossary/#message-guid).

## Amounts

Amounts are strings of decimal digits in atomic units. All networks have 18 decimals, so `1000000000000000000` is 1 ASI. A value with a decimal point, a sign or an exponent is refused with `Expected a canonical integer string`. See [Token Amounts](/reference/token-amounts/) for the conversion.

## Read the Network Settings

`/config` is the source of truth for the addresses of the bridge contracts. Read them from here and do not copy them from other pages, because the bridge can be redeployed.

```bash
curl -s https://bridge.testnet.asichain.io/bridge-api/api/v2/config
```

The response is one long line. This is its main content, with the addresses, long identifiers and the time of the check replaced by `...`.

```json
{
  "success": true,
  "data": {
    "version": "2",
    "sharedDecimals": "18",
    "chains": [
      {
        "key": "asi", "kind": "asi", "routeId": "0", "localDecimals": "18",
        "validatorUrl": "https://rpc.testnet.asichain.io/validator",
        "observerUrl": "https://rpc.testnet.asichain.io",
        "bridgeUri": "...", "endpointUri": "...", "vaultAddress": "..."
      },
      {
        "key": "baseSepolia", "kind": "evm", "routeId": "84532", "localDecimals": "18",
        "rpcUrl": "https://sepolia.base.org",
        "bridgeAddress": "...", "endpointAddress": "...",
        "tokenAddress": "...", "vaultAddress": "..."
      },
      {
        "key": "sepolia", "kind": "evm", "routeId": "11155111", "localDecimals": "18",
        "rpcUrl": "https://ethereum-sepolia-rpc.publicnode.com",
        "bridgeAddress": "...", "endpointAddress": "...",
        "tokenAddress": "...", "vaultAddress": "..."
      }
    ],
    "routes": [
      { "source": "asi", "destination": "baseSepolia" },
      { "source": "baseSepolia", "destination": "asi" },
      { "source": "asi", "destination": "sepolia" },
      { "source": "sepolia", "destination": "asi" }
    ],
    "applications": [
      {
        "key": "asi-asi", "asset": "asi", "chain": "asi", "status": "active",
        "maxSharedAmount": "1000000000000000000000", "available": true
      },
      {
        "key": "asi-basesepolia", "asset": "asi", "chain": "baseSepolia", "status": "active",
        "maxSharedAmount": "1000000000000000000", "available": true
      },
      {
        "key": "asi-sepolia", "asset": "asi", "chain": "sepolia", "status": "active",
        "maxSharedAmount": "1000000000000000000000", "available": true
      }
    ]
  },
  "meta": { "timestamp": "..." }
}
```

Each entry of `chains` describes one network.

| Field | Meaning |
|---|---|
| `key` | Name of the network in the other responses: `asi`, `baseSepolia` or `sepolia` |
| `kind` | `asi` for ASI:Chain and `evm` for an EVM network |
| `routeId` | `0` for ASI:Chain and the chain ID for an EVM network, `84532` for Base Sepolia and `11155111` for Ethereum Sepolia |
| `localDecimals` | Decimals of the asset on that network |
| `observerUrl`, `validatorUrl` | HTTP API of the ASI:Chain node for reads and for deploys |
| `rpcUrl` | JSON-RPC endpoint of the EVM network |
| `bridgeUri`, `endpointUri`, `vaultAddress` | Bridge, endpoint and vault contracts on ASI:Chain, as registry names |
| `bridgeAddress`, `endpointAddress`, `vaultAddress` | Bridge, endpoint and vault contracts on the EVM network |
| `tokenAddress` | The [ASIb](/reference/glossary/#asib) token contract on the EVM network. It is the same address on `baseSepolia` and `sepolia` |

Other fields of a chain, such as `endpointId`, `sourceAppId` and `destinationAppId`, are identifiers that the bridge uses between its contracts, and a client does not need them to send a transfer.

`routes` lists the directions that exist. Each entry of `applications` is the state of one bridged asset on one network.

| Field | Meaning |
|---|---|
| `status` | `active` when the bridge accepts transfers |
| `available` | `true` when the API could check the application, with the reason in `reason` if not |
| `maxSharedAmount` | The largest amount of one transfer to this network, in atomic units. The limit differs by network, so read it from your own `/config` response. In the response above it is 1000 ASI for `asi-asi` and `asi-sepolia` and 1 ASI for `asi-basesepolia` |
| `checkedAt`, `expiresAt` | The time of the check and the time when it expires |

## Read the Vault Balances

A payout needs funds in the vault of the destination network, so check them before you send an amount that the vault may not cover.

```bash
curl -s https://bridge.testnet.asichain.io/bridge-api/api/v2/liquidity
```

```json
{
  "success": true,
  "data": {
    "chains": [
      {
        "key": "asi", "asset": "asi", "decimals": "18",
        "balance": "111015785112111111111112",
        "totalLocked": "111012674000000000000000",
        "blockNumber": "...", "blockHash": "...",
        "checkedAt": "...",
        "available": true, "stale": false, "reason": ""
      },
      {
        "key": "baseSepolia", "asset": "asi", "decimals": "18",
        "balance": "98663000000000000000",
        "totalLocked": "98663000000000000000",
        "blockNumber": "...", "blockHash": "...",
        "checkedAt": "...",
        "available": true, "stale": false, "reason": ""
      },
      {
        "key": "sepolia", "asset": "asi", "decimals": "18",
        "balance": "110998663000000000000000",
        "totalLocked": "110998663000000000000000",
        "blockNumber": "...", "blockHash": "...",
        "checkedAt": "...",
        "available": true, "stale": false, "reason": ""
      }
    ]
  },
  "meta": { "timestamp": "..." }
}
```

The values change with every transfer, so the ones you get will differ. The times and block numbers are replaced by `...` here.

| Field | Meaning |
|---|---|
| `balance` | The full balance of the vault |
| `totalLocked` | What the vault holds through the bridge. A payout can use only this amount |
| `blockNumber`, `blockHash` | The finalized block that the values come from |
| `available`, `stale`, `reason` | If the last read failed, `available` is `false`. When the values are from an earlier read, `stale` is `true`. After five minutes without a successful read the values are `null` |

The API refreshes the values at most once in 60 seconds. Both `balance` and `totalLocked` are in the atomic units of that network.

## Get a Quote

A quote shows the amounts of a transfer before you send it. It takes the source and the destination as `key` values from `/config`, and the amount in atomic units.

```bash
curl -s "https://bridge.testnet.asichain.io/bridge-api/api/v2/quote?source=asi&destination=baseSepolia&amount=1000000000000000"
```

```json
{
  "success": true,
  "data": {
    "requestedAmount": "1000000000000000",
    "bridgedAmount": "1000000000000000",
    "dust": "0",
    "sharedAmount": "1000000000000000",
    "destinationAmount": "1000000000000000"
  },
  "meta": { "timestamp": "..." }
}
```

| Field | Meaning |
|---|---|
| `requestedAmount` | The amount that you sent in the request |
| `bridgedAmount` | The part of it that the bridge moves |
| `dust` | The remainder that the bridge cannot move because of precision, `0` when both networks have the same decimals |
| `sharedAmount` | The amount in the shared precision of the bridge |
| `destinationAmount` | What the recipient receives |

Here the four amounts other than `dust` are equal, because the bridge takes no fee out of the amount and both networks have 18 decimals.

A request that the bridge refuses answers `400` with the code `INVALID_AMOUNT`. The `message` tells the reason.

| Request | Message |
|---|---|
| `source=asi&destination=baseSepolia&amount=1000000000000000001`, above the limit of 1 ASI | `Destination amount limit exceeded` |
| `amount=0` | `Minimum bridged amount not met` |
| `amount=1.5` or no `amount` | `Expected a canonical integer string` |
| `source=asi&destination=asi`, or `source=sepolia&destination=baseSepolia` | `Route not configured` |

The limit is the `maxSharedAmount` of the destination network, so the same amount `1000000000000000001` is accepted for `destination=sepolia`, where the limit is 1000 ASI. The quote checks the limit of one transfer and not the vault balance. A quote that succeeds does not promise that the vault can pay it out.

## Read the Status of a Transfer

Every transfer has a [message GUID](/reference/glossary/#message-guid). A request with it returns the stage of the transfer.

```bash
curl -s https://bridge.testnet.asichain.io/bridge-api/api/v2/messages/0xc29e6f4518ed94296c93b7235cece4d22fd62c08419c9d2d2f5589f31f9ee2e8
```

```json
{
  "success": true,
  "data": {
    "source_chain": "0",
    "destination_chain": "84532",
    "source_tx_hash": "0xc29e6f4518ed94296c93b7235cece4d22fd62c08419c9d2d2f5589f31f9ee2e8",
    "source_chain_tx_id": "304402205c0f37c3373b0a3b2b715d0c8907588e5e0dae1af8f4b9264f7f755e9a967bc502205164625ea710a888b1c210a4737f6819680b3ea39fdea2cba11a1c17c0436b29",
    "source_block_number": "1559",
    "relay_tx_hash": "0xb091a6c9e3f22639b014b41cda0cb4ebb0903a07be49e5474dea2345ace97a3a",
    "relayed": true,
    "endpoint_receive_tx_hash": "0xd2e95e17e22f7fab25c05823dce0630fae4f4a7c27d26fbfe0b7ae9653c31c47",
    "relay_hash_status": "confirmed",
    "relayed_at": "...",
    "proofCount": 2,
    "status": "relayed"
  },
  "meta": { "timestamp": "..." }
}
```

This is a transfer from ASI:Chain to Base Sepolia, so `source_chain_tx_id` is the ID of the lock deploy on ASI:Chain, and `relay_tx_hash` is the payout transaction on Base Sepolia. In a transfer from Base Sepolia to ASI:Chain, the two fields swap networks: `source_chain_tx_id` is a Base Sepolia transaction hash, and `relay_tx_hash` is the ID of the payout deploy on ASI:Chain.

| Field | Meaning |
|---|---|
| `source_chain`, `destination_chain` | The `routeId` of the source and the destination |
| `source_tx_hash` | The GUID of the transfer |
| `source_chain_tx_id` | The lock on the source network |
| `source_block_number` | The block of the source network that holds the lock |
| `relay_tx_hash` | The payout on the destination network |
| `relayed`, `relayed_at` | Whether the payout is done, and when the API recorded it |
| `relay_hash_status` | `confirmed` when the payout is final |
| `endpoint_receive_tx_hash` | The transaction of the destination endpoint that received the message |
| `proofCount` | The number of oracle confirmations. The bridge accepts a transfer at `2` |
| `status` | The stage of the transfer, `relayed` after the payout |

A GUID that the API does not know answers `404`. A new transfer also answers `404` until the [oracles](/reference/glossary/#oracle) have seen its lock, so ask again after a while. Before the payout, `relayed` is `false` and the response lists the oracle confirmations in `proofs`.

```bash
curl -s https://bridge.testnet.asichain.io/bridge-api/api/v2/messages/0x0000000000000000000000000000000000000000000000000000000000000000
```

```json
{"success":false,"error":{"code":"NOT_FOUND","message":"Message not found: 0x0000000000000000000000000000000000000000000000000000000000000000"},"meta":{"timestamp":"..."}}
```

## Next Steps

<CardGrid columns="2">
<DocCard title="Bridge" href="/bridge/">What the bridge moves, how a transfer runs and which limits apply</DocCard>
<DocCard title="Token Amounts" href="/reference/token-amounts/">Convert between ASI and atomic units</DocCard>
<DocCard title="Network Endpoints" href="/reference/endpoints/">Public addresses of the ASI:Chain TestNet services</DocCard>
<DocCard title="Glossary" href="/reference/glossary/">Definitions of the bridge terms</DocCard>
</CardGrid>
