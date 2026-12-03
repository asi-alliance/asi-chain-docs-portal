# Faucet

The ASI:Chain Faucet sends test ASI to a wallet address on ASI:Chain TestNet. These tokens have no real value and are meant for testing transfers and contract deployments. Open it at [faucet.testnet.asichain.io](https://faucet.testnet.asichain.io).

::: warning Security Notice
The faucet never asks you to sign a transaction or to enter a seed phrase, a private key or a password. If a page asks for any of these, you are not on the official faucet.
:::

For the short path from a new wallet to a balance, see [Get TestNet ASI](/quick-start/get-asi/).

## Rules

- One request sends 100 ASI.
- There is no waiting time between requests. You can ask again as soon as the earlier request has finished.
- A request is accepted only while the balance of the address is below 20,000 ASI.

The page shows the current terms above the **FAUCET** button.

## Request Tokens

<Steps>

### Enter the Address

Copy your address from **Receive** in the [ASI Wallet](/wallet/usage/#receive) and paste it into the **Address** field. A TestNet address is 50 to 54 characters long and starts with `1111`.

As soon as the address is valid, the page loads its balance and shows it under **Address Balance**, next to the **FAUCET** button. Above the button the page states the terms.

![The faucet page with the empty Address and TX status check fields.](/images/faucet/faucet-form.webp){width=1000 height=300}

### Request the Tokens

Press **FAUCET**. When the faucet accepts the request, the page shows:

- `Tokens requested successfully.`
- The [deploy ID](/reference/glossary/#deploy-id), the identifier of the transfer, in the **TX status check** field on the right. To follow an earlier request, paste its deploy ID into that field yourself.

If the balance is equal to or above 20,000 ASI, the button stays disabled and the page shows `Your balance must be below 20,000 ASI to claim tokens.`

### Follow the Status

The **TX status check** section shows the current status and `Next check in`, the seconds left until the next automatic check. The page checks the status every 30 seconds. When the status is `Finalized`, the page reloads the balance, which now includes the new tokens.

![The faucet with a filled address, the balance, the terms line, the FAUCET button and the TX status check field showing Finalized.](/images/faucet/faucet-status.webp){width=1000 height=460}

If the transfer is not finalized after 15 minutes, the page stops checking and shows `Polling stopped after 15 minutes.` To start checking again, clear the field and paste the deploy ID back. The page also stops when the node returns an error status or when the status request fails.

</Steps>

## Statuses

| Status | Meaning |
|--------|---------|
| `Deploying` | The transfer is sent and is not finalized yet. |
| `Finalized` | The transfer is in a [finalized block](/reference/glossary/#finalized-block) and the tokens are on your address. |
| `DeployError` | The transfer failed or expired. The page shows the reason, for example `Deploy expired`. |
| `Unknown` | The status cannot be determined. |

## Troubleshooting

### Your Balance Must Be Below the Limit

The balance of the address is equal to or above 20,000 ASI. Send some tokens to another address or use a different address.

### The Balance Cannot Be Loaded

If the page shows `Unable to acquire address balance. Please try again…`, check the address for typos and try again. Copy the address from the wallet instead of typing it.

### The Status Stays at Deploying

The network may be busy. Wait for the next check. If the page has stopped checking, clear the field and paste the deploy ID back before you request tokens a second time. While the first request is pending, a second request resumes it and does not send more tokens. Once it has finished, every accepted request sends the configured amount again.

### The Balance Does Not Change

The balance updates when the status becomes `Finalized`. If it shows the old value, reload the page and enter the address again. You can also open your account in the wallet at [wallet.testnet.asichain.io](https://wallet.testnet.asichain.io) or look up the transfer in the explorer at [explorer.testnet.asichain.io](https://explorer.testnet.asichain.io).

## Next Steps

<CardGrid columns="2">
<DocCard title="ASI Wallet" href="/wallet/usage/">Open your account at wallet.testnet.asichain.io</DocCard>
<DocCard title="Send ASI" href="/wallet/usage/#send">Transfer the tokens you received</DocCard>
<DocCard title="ASI Block Explorer" href="/explorer/usage/">Look up the transfer at explorer.testnet.asichain.io</DocCard>
<DocCard title="Get TestNet ASI" href="/quick-start/get-asi/">The short path from a new wallet to a balance</DocCard>
<DocCard title="Faucet Source" href="https://github.com/asi-alliance/asi-chain-faucet/tree/dev">github.com/asi-alliance/asi-chain-faucet</DocCard>
</CardGrid>
