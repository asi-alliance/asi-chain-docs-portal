# Get TestNet ASI

TestNet ASI is a test token for trying out transfers and contract deployments on the ASI:Chain TestNet. Five steps take you from a new wallet to a balance.

::: warning TestNet Tokens Have No Value
TestNet ASI exists for testing only and cannot be exchanged for real currency.
:::

## Get Your Tokens

<Steps>

### Create a Wallet

Open [wallet.testnet.asichain.io](https://wallet.testnet.asichain.io) and click **Create Wallet**. Enter an account name and keep the recovery phrase length at 12 words, the default. The other choice is 24 words. Click **Show**, write the recovery phrase down and click **I've Saved My Phrase**. Set a password and click **Continue**. The phrase is the only way to restore the wallet.

![The Welcome screen with the Create Wallet button highlighted.](/images/quick-start/get-asi-create-wallet.light.webp){.light-only width=632 height=699}
![The Welcome screen with the Create Wallet button highlighted.](/images/quick-start/get-asi-create-wallet.dark.webp){.dark-only width=632 height=699}

Already have a wallet? See [Create a Wallet](/wallet/usage/#create-a-wallet) for the import options.

### Copy the Address

Check that the network selector shows **ASI Chain Testnet** and the status reads **Connected**. Open **Receive** and click **Copy ASI Address**. The address starts with `1111`. The [ASI Wallet](/wallet/usage/) page describes each screen.

![The Receive screen with the Copy ASI Address button highlighted.](/images/quick-start/get-asi-copy-address.light.webp){.light-only width=616 height=529}
![The Receive screen with the Copy ASI Address button highlighted.](/images/quick-start/get-asi-copy-address.dark.webp){.dark-only width=616 height=529}

### Request Tokens

Open [faucet.testnet.asichain.io](https://faucet.testnet.asichain.io), paste the address into the **Address** field and press **FAUCET**. The page shows `Tokens requested successfully.` The faucet sends 100 ASI and refuses an address whose balance is 20,000 ASI or more, and then the button stays disabled.

![The faucet with the wallet address pasted into the Address field and the FAUCET button, both highlighted.](/images/quick-start/get-asi-request-tokens.webp){width=552 height=299}

### Wait for the Finalized Status

The **TX status check** section shows the status of the transfer and refreshes it every 30 seconds. Keep the page open while the status is `Deploying`. `Finalized` means the tokens are on your address. If you see another status or an error, the [Faucet](/faucet/usage/) page explains each one.

![The TX status check section with the Finalized status highlighted.](/images/quick-start/get-asi-finalized.webp){width=552 height=206}

### Check the Balance

The faucet shows the new balance under **Address Balance**, and the wallet shows it on its **Wallet** page. A new account then holds 100 ASI. If the wallet still shows the old balance, reload it.

![The Wallet page with the account balance of 100 ASI highlighted.](/images/quick-start/get-asi-check-balance.light.webp){.light-only width=632 height=271}
![The Wallet page with the account balance of 100 ASI highlighted.](/images/quick-start/get-asi-check-balance.dark.webp){.dark-only width=632 height=271}

</Steps>

## Next Steps

<CardGrid columns="2">
<DocCard title="ASI Wallet" href="/wallet/usage/">Send tokens and deploy a contract</DocCard>
<DocCard title="ASI Block Explorer" href="/explorer/usage/">Look up your transactions at explorer.testnet.asichain.io</DocCard>
</CardGrid>
