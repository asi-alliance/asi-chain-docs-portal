# Bridge

The [bridge](/reference/glossary/#bridge) moves ASI between ASI:Chain Testnet and the Ethereum test network [Ethereum Sepolia](/reference/glossary/#ethereum-sepolia). This page explains what it moves, how to send ASI from the wallet, how to add ASIb to a wallet, how a transfer runs from the lock to the payout, and what limits apply. The addresses and limits that the bridge uses are published by its [Bridge API](/reference/bridge-api/).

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

## Send ASI to Ethereum Sepolia

The bridge is a page of the [ASI Wallet](/wallet/usage/). You need an account with ASI and an Ethereum wallet, such as MetaMask, in the same browser. The ASIb arrives at the address of that Ethereum wallet.

<Steps>

### Open the Bridge

Unlock the wallet at [wallet.testnet.asichain.io](https://wallet.testnet.asichain.io), open the menu and choose **Bridge**. Pick the account to send from, and the page shows its balance.

### Connect the Ethereum Wallet

Click **Connect EVM wallet** and choose your wallet in the list. The form then shows its address as **Recipient address**. After a page reload, connect the wallet again.

### Enter the Amount

Keep **ASI Testnet** as **Source** and **Sepolia** as **Destination**, and enter the **Amount**. **Available to bridge** is the balance minus the **Maximum ASI fee** of 2 ASI, and **Recipient gets** shows the amount that arrives. Click **Lock on ASI Testnet**.

### Confirm the Lock

Check the addresses, the amount and the maximum fee in **Confirm Transaction**, then click **Confirm & Send**.

### Follow the Transfer

The transfer appears under **Bridge transfers**. Its status starts at **Waiting for source confirmation** and ends at **Delivered**, when the ASIb is paid out. **Check status** refreshes it.

</Steps>

![The Bridge page with ASI Testnet as the source, Sepolia as the destination, the recipient address of the connected Ethereum wallet and an amount of 1 ASI.](/images/bridge/bridge-form.light.webp){.light-only width=648 height=843}
![The Bridge page with ASI Testnet as the source, Sepolia as the destination, the recipient address of the connected Ethereum wallet and an amount of 1 ASI.](/images/bridge/bridge-form.dark.webp){.dark-only width=648 height=843}

**Confirm Transaction** shows the sending account and address, the recipient address on Ethereum Sepolia, the amount, the maximum fee and the maximum total.

![The Confirm Transaction window with the sending account, both addresses, an amount of 1 ASI, a maximum fee of 2 ASI and a maximum total of 3 ASI.](/images/bridge/bridge-confirm.light.webp){.light-only width=548 height=721}
![The Confirm Transaction window with the sending account, both addresses, an amount of 1 ASI, a maximum fee of 2 ASI and a maximum total of 3 ASI.](/images/bridge/bridge-confirm.dark.webp){.dark-only width=548 height=721}

When the status is **Delivered**, the card shows the lock deploy on ASI:Chain as **Source** and the payout transaction on Ethereum Sepolia as **Destination**. To see the ASIb in your Ethereum wallet, add the token as described in the next section.

![The Bridge transfers card with a transfer of 1 ASI from ASI Testnet to Sepolia in the Delivered status, with its source and destination transactions.](/images/bridge/bridge-transfers.light.webp){.light-only width=648 height=436}
![The Bridge transfers card with a transfer of 1 ASI from ASI Testnet to Sepolia in the Delivered status, with its source and destination transactions.](/images/bridge/bridge-transfers.dark.webp){.dark-only width=648 height=436}

## Add ASIb to Your Wallet

Wallets on Ethereum Sepolia, such as MetaMask, do not list ASIb until you add its contract. After a transfer from ASI:Chain, the ASIb is already at your address, and the wallet shows it once you add the token. The ASIb contract on Ethereum Sepolia has this address:

```text
0xac46432018e2712dac0512D9AE008DF6B29d4D81
```

1. Add a custom token on Ethereum Sepolia, chain ID `11155111`, with the contract address above.
2. The wallet reads the symbol ASIb and 18 decimals from the contract. Check them and save the token.
3. Open the token list of Ethereum Sepolia. ASIb is there with your balance.

In MetaMask, open the three-dot menu above the token list on the **Tokens** tab, choose **Manage tokens** and then **Add a custom token**. Pick **Sepolia** as the **Network** and paste the address into **Token contract address**. MetaMask fills in **Token symbol** and **Token decimal** from the contract, and **Save** adds the token.

![The MetaMask form Add a custom token with Sepolia as the network, the ASIb contract address, the symbol ASIb and 18 decimals.](/images/bridge/metamask-custom-token.light.webp){.light-only width=480 height=720}
![The MetaMask form Add a custom token with Sepolia as the network, the ASIb contract address, the symbol ASIb and 18 decimals.](/images/bridge/metamask-custom-token.dark.webp){.dark-only width=480 height=720}

MetaMask lists test networks in the network filter above the token list only when **Show test networks** is on. The switch is in **Manage networks** at the bottom of that filter. Choose **Sepolia** in the filter, and ASIb appears in the token list.

![MetaMask with Sepolia chosen in the network filter and ASIb in the token list with a balance of 1 ASIb.](/images/bridge/metamask-token-list.light.webp){.light-only width=480 height=586}
![MetaMask with Sepolia chosen in the network filter and ASIb in the token list with a balance of 1 ASIb.](/images/bridge/metamask-token-list.dark.webp){.dark-only width=480 height=586}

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
