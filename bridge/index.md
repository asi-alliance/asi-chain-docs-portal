# Bridge

The [bridge](/reference/glossary/#bridge) moves ASI between ASI:Chain TestNet and two Ethereum test networks, [Base Sepolia](/reference/glossary/#base-sepolia) and [Ethereum Sepolia](/reference/glossary/#ethereum-sepolia). This page explains what it moves, how a transfer runs from the lock to the payout, and what limits apply. The addresses and limits that the bridge uses are published by its [Bridge API](/reference/bridge-api/).

## What the Bridge Does

ASI:Chain, Base Sepolia and Ethereum Sepolia are separate networks, and a token on one of them does not exist on the others. The bridge connects ASI:Chain with each of the two other networks and keeps a [vault](/reference/glossary/#bridge-vault) on all three. When you send ASI to an Ethereum network, the bridge keeps your ASI in its vault on ASI:Chain, and you receive the same amount of [ASIb](/reference/glossary/#asib) from its vault on that network. The path back works the same way in the other direction.

The bridge does not create or destroy tokens. The total of ASI and ASIb in circulation stays the same, and only their place changes.

## Networks and Assets

The bridge has four routes, in both directions between ASI:Chain and Base Sepolia and in both directions between ASI:Chain and Ethereum Sepolia.

| Network | Key in the API | Route ID | Asset | Decimals |
|---|---|---|---|---|
| ASI:Chain TestNet | `asi` | `0` | ASI, the native token | 18 |
| Base Sepolia | `baseSepolia` | `84532` | ASIb, an ERC-20 token | 18 |
| Ethereum Sepolia | `sepolia` | `11155111` | ASIb, an ERC-20 token | 18 |

`84532` and `11155111` are the chain IDs of Base Sepolia and Ethereum Sepolia. The ASIb token has the same contract address on both Ethereum networks, and each network has its own vault. All assets have 18 decimals, so 1 ASI and 1 ASIb are both 10^18 [atomic units](/reference/glossary/#atomic-units), and the bridge converts nothing on the way. These are test tokens and have no real value.

## How a Transfer Works

A transfer has three stages, and you start only the first one. The Bridge API identifies a transfer by its message GUID, which the lock produces.

1. You lock the amount on the source network. The funds go into the bridge vault of that network, and the lock records the recipient address on the other side.
2. The [oracles](/reference/glossary/#oracle) watch the source network. After the lock is final there, they confirm it. The bridge accepts a transfer when two of its three oracles have confirmed it.
3. The bridge pays out the same amount from the vault of the destination network to the recipient. A bridge service sends this payout as a transaction from its own account on the destination network, and that account pays the network fee, so you pay no fee for the payout.

The payout is not instant, because the oracles confirm only a lock that is final on the source network. The Bridge API shows the stage of a transfer by its [message GUID](/reference/glossary/#message-guid). See [Read the Status of a Transfer](/reference/bridge-api/#read-the-status-of-a-transfer).

## Limits

These limits apply to every transfer.

- The size of one transfer is capped, and the cap depends on the destination network. It is the `maxSharedAmount` field of that network's entry in `applications` in the `/config` response. The values in `/config` are 1000 ASI for transfers to ASI:Chain and to Ethereum Sepolia and 1 ASI for transfers to Base Sepolia. An amount above the cap is refused with the error `Destination amount limit exceeded`.
- The smallest amount is one atomic unit, 10^-18 ASI. The bridge takes no fee out of the amount, so the recipient receives exactly what you locked.

A payout needs funds in the vault of the destination network. The `/liquidity` response shows how much each vault holds. The Bridge API does not check this when it quotes a transfer, so another transfer can use up the funds before yours is paid out.

You also pay the network fee of the source side. On ASI:Chain it is the fee of the lock [deploy](/reference/glossary/#deploy), paid in [phlo](/reference/glossary/#phlo), and on an Ethereum network it is gas in the ETH of that network. See [Token Amounts](/reference/token-amounts/) for the fee rules of ASI:Chain.

::: warning A Lock Cannot Be Taken Back
If the payout does not arrive, do not repeat the lock, because a second lock starts a second transfer.
:::

## Next Steps

<CardGrid columns="2">
<DocCard title="Faucet" href="/faucet/usage/">Request test ASI</DocCard>
<DocCard title="ASI Block Explorer" href="/explorer/usage/">Look up the transactions of a transfer on ASI:Chain</DocCard>
<DocCard title="Bridge API" href="/reference/bridge-api/">Read the addresses, limits, vault balances and transfer status</DocCard>
<DocCard title="Token Amounts" href="/reference/token-amounts/">Convert between ASI and atomic units and see the fee rules</DocCard>
</CardGrid>
