# Bridge

The [bridge](/reference/glossary/#bridge) moves ASI between ASI:Chain Testnet and the Ethereum test network [Ethereum Sepolia](/reference/glossary/#ethereum-sepolia). This page explains what it moves, how to add ASIb to a wallet, how a transfer runs from the lock to the payout, and what limits apply. The addresses and limits that the bridge uses are published by its [Bridge API](/reference/bridge-api/).

## What the Bridge Does

ASI:Chain and Ethereum Sepolia are separate networks, and a token on one of them does not exist on the other. The bridge connects them and keeps a [vault](/reference/glossary/#bridge-vault) on each. When you send ASI to Ethereum Sepolia, the bridge keeps your ASI in its vault on ASI:Chain, and you receive the same amount of [ASIb](/reference/glossary/#asib) from its vault on Ethereum Sepolia. The path back works the same way in the other direction.

The bridge does not create or destroy tokens. The total of ASI and ASIb in circulation stays the same, and only their place changes.

## Networks and Assets

The bridge has two routes, from ASI:Chain to Ethereum Sepolia and from Ethereum Sepolia to ASI:Chain.

| Network | Key in the API | Route ID | Asset | Decimals |
|---|---|---|---|---|
| ASI:Chain Testnet | `asi` | `0` | ASI, the native token | 18 |
| Ethereum Sepolia | `sepolia` | `11155111` | ASIb, an ERC-20 token | 18 |

`11155111` is the chain ID of Ethereum Sepolia. Each network has its own vault. All assets have 18 decimals, so 1 ASI and 1 ASIb are both 10<sup>18</sup> [atomic units](/reference/glossary/#atomic-units), and the bridge converts nothing on the way. These are test tokens and have no real value.

## Add ASIb to Your Wallet

Wallets on Ethereum Sepolia, such as MetaMask, do not list ASIb until you add its contract. After a transfer from ASI:Chain, the ASIb is already at your address, and the wallet shows it once you add the token. The ASIb contract on Ethereum Sepolia has this address:

```text
0xac46432018e2712dac0512D9AE008DF6B29d4D81
```

1. Switch the wallet to Ethereum Sepolia, chain ID `11155111`.
2. Add a custom token with the contract address above. In MetaMask, this is Import tokens.
3. The wallet reads the symbol ASIb and 18 decimals from the contract. Check them and confirm.

The same address is the `tokenAddress` of the `sepolia` network in the `/config` response of the [Bridge API](/reference/bridge-api/#read-the-network-settings).

## How a Transfer Works

A transfer has three stages, and you start only the first one.

1. You lock the amount on the source network. The funds go into the bridge vault of that network, and the lock records the recipient address on the other side.
2. The [oracles](/reference/glossary/#oracle) watch the source network. After the lock is final there, they confirm it. The bridge accepts a transfer when two of its three oracles have confirmed it.
3. The bridge pays out the same amount from the vault of the destination network to the recipient. A bridge service sends this payout as a transaction from its own account on the destination network, and that account pays the network fee, so you pay no fee for the payout.

The payout is not instant, because the oracles confirm only a lock that is final on the source network. The Bridge API shows the stage of a transfer by its [message GUID](/reference/glossary/#message-guid). See [Read the Status of a Transfer](/reference/bridge-api/#read-the-status-of-a-transfer).

## Limits

These limits apply to every transfer.

- The size of one transfer is capped, and the cap depends on the destination network. It is the `maxSharedAmount` field of that network's entry in `applications` in the `/config` response of the [Bridge API](/reference/bridge-api/). An amount above the cap is refused with the error `Destination amount limit exceeded`.
- The smallest amount is one atomic unit, 10<sup>−18</sup> ASI. The bridge takes no fee out of the amount, so the recipient receives exactly what you locked.

A payout needs funds in the vault of the destination network. The `/liquidity` response shows how much each vault holds. The Bridge API does not check this when it quotes a transfer, so another transfer can use up the funds before yours is paid out.

You also pay the network fee of the source side. On ASI:Chain it is the fee of the lock [deploy](/reference/glossary/#deploy), paid in [phlo](/reference/glossary/#phlo), and on Ethereum Sepolia it is gas in Sepolia ETH. See [Token Amounts](/reference/token-amounts/) for the fee rules of ASI:Chain.

::: warning A Lock Cannot Be Taken Back
The lock is the transaction that moves your funds into the vault. If the payout does not arrive, do not repeat the lock, because a second lock starts a second transfer.
:::

## Next Steps

<CardGrid columns="2">
<DocCard title="Faucet" href="/faucet/usage/">Request test ASI</DocCard>
<DocCard title="ASI Block Explorer" href="/explorer/usage/">Look up the transactions of a transfer on ASI:Chain</DocCard>
<DocCard title="Bridge API" href="/reference/bridge-api/">Read the addresses, limits, vault balances and transfer status</DocCard>
<DocCard title="Token Amounts" href="/reference/token-amounts/">Convert between ASI and atomic units and see the fee rules</DocCard>
</CardGrid>
