# ASI Wallet

ASI Wallet is a browser wallet for ASI:Chain. It has no backend of its own: it keeps your keys in the browser, signs transactions locally and talks directly to the network nodes and the [indexer](/reference/glossary/#indexer), the service that stores the transaction history. A [Rholang](/reference/glossary/#rholang) editor for deploying contracts is built in.

The TestNet wallet is at [wallet.testnet.asichain.io](https://wallet.testnet.asichain.io). It connects to ASI:Chain TestNet out of the box, so there is nothing to configure. Connecting the wallet to your own node is described in [Custom Network Connection](/wallet/custom-network/).

::: warning Back Up Your Recovery Phrase
The wallet shows the recovery phrase once, when the wallet is created. Anyone who has it can control your accounts, and if you lose both the phrase and the browser data you lose access for good. Write the phrase down, keep it offline, and never put it in a screenshot or a text file.
:::

## Create a Wallet

The first time you open the wallet it shows the **Welcome** screen with **Create your first wallet**. The **Account Type** switch chooses between an HD wallet and a private key wallet. An HD wallet is built from one 12- or 24-word recovery phrase and can hold any number of accounts. A private key wallet is built from a single key and holds exactly one account.

![The Welcome screen with the Create your first wallet card, the Account Type switch and a hint about wallet types.](/images/wallet/accounts-create.light.webp){.light-only width=753 height=701}
![The Welcome screen with the Create your first wallet card, the Account Type switch and a hint about wallet types.](/images/wallet/accounts-create.dark.webp){.dark-only width=753 height=701}

Leave **Account Type** on **HD wallet** unless you need a single private key. To create an HD wallet, follow these steps.

<Steps>

### Start Setup

Click **Create Wallet**.

### Name the Account

Enter an account name of up to 30 characters and choose a phrase length, 12 or 24 words.

### Save the Phrase

Click **Show**, write the phrase down and click **I've Saved My Phrase**.

### Set a Password

Set a wallet password and confirm it. The password needs at least 8 characters, with one uppercase letter, one lowercase letter, one number and one special character.

### Finish Setup

Click **Continue**. The wallet opens on the **Accounts** page with your first account.

</Steps>

To use an existing wallet, import it in one of three ways:

- **Import Wallet** takes the recovery phrase.
- **Import Wallet from keyfile** takes a keyfile exported earlier with **Export Keyfile**.
- **Import Private Key** on the **Accounts** page takes a single private key. It becomes its own wallet, with its own password.

The wallet asks for the password every time you open it in a browser that already holds a wallet (**Unlock Wallet**, then **Unlock**). **Logout** in the header locks the wallet again.

## Get Test Tokens

Open **Receive** and click **Copy ASI Address**, then request tokens from the ASI:Chain Faucet at [faucet.testnet.asichain.io](https://faucet.testnet.asichain.io). [Get TestNet ASI](/quick-start/get-asi/) walks through it, and the [Faucet](/faucet/usage/) page explains the statuses and errors. When the faucet shows `Finalized`, click **Refresh Balances** on **Accounts**.

## Wallet

The **Wallet** page is the dashboard. It shows the selected account, its balance to four decimal places and its ASI address, with **Send** and **Receive** buttons below. The header shows the same account with a shortened address and its balance. Under the account, the network selector shows the network, **ASI Chain Testnet**, and the status next to it reads **Connected** while the wallet reaches the node.

![The Wallet page with the selected account, its balance and address, and the Send and Receive buttons.](/images/wallet/dashboard.light.webp){.light-only width=900 height=592}
![The Wallet page with the selected account, its balance and address, and the Send and Receive buttons.](/images/wallet/dashboard.dark.webp){.dark-only width=900 height=592}

The menu has these pages: **Wallet**, **Send**, **Receive**, **Accounts**, **Transactions**, **Deploy** and **Network Settings**.

The menu also has **Explorer** and **Faucet**, which open the block explorer and the faucet in a new tab.

## Send

Open **Send** to transfer ASI.

<Steps>

### Pick the Account

Pick the **Account** to send from.

### Enter the Recipient

Enter the **Recipient Address**. You can type it, paste it, paste an image of a QR code from the clipboard, or scan a QR code with the camera (**Scan recipient QR code**). For a first transfer you can create a second account and send to its address.

### Enter the Amount

Enter the **Amount**, or click **Max** to send the balance minus the commission (the network fee).

ASI uses 18 decimal places. See [Token Amounts](/reference/token-amounts/).

### Send the Transfer

Click **Send**.

### Confirm the Transfer

Check the recipient, the amount and the commission in **Confirm Transaction**, then click **Confirm & Send**.

### Wait for Completion

The wallet shows **Transaction pending**, then **Transaction completed**. The transfer is also listed in **Transactions**.

</Steps>

**Clear all** empties the form.

![The Send ASI page with the account selector, the balance and the Recipient Address field.](/images/wallet/send-page.light.webp){.light-only width=648 height=631}
![The Send ASI page with the account selector, the balance and the Recipient Address field.](/images/wallet/send-page.dark.webp){.dark-only width=648 height=631}

**Confirm Transaction** shows the sending account and address, the recipient, the amount, the commission and the total cost. The commission is shown as a range, and the total cost uses its upper end. A transfer cannot be reversed.

After **Confirm & Send** the wallet signs the transfer without asking for the password again, as long as 15 minutes have not passed since you unlocked it. Once 15 minutes have passed, the wallet asks for the password before it signs. After signing, the wallet shows one of these messages:

- **Transaction pending** until the transfer is finalized. Every message shows the **Deploy ID**, which you can look up in the [explorer](/explorer/usage/).
- **Transaction completed** once it is finalized.
- **Transaction not completed** with the reason, when the transfer fails.
- **Confirmation unavailable** when the wallet cannot read the status. The transfer may complete anyway, so check **Transactions** later.

![The Confirm Transaction dialog with the sender, recipient, amount, commission and total cost.](/images/wallet/send-confirmation.light.webp){.light-only width=548 height=743}
![The Confirm Transaction dialog with the sender, recipient, amount, commission and total cost.](/images/wallet/send-confirmation.dark.webp){.dark-only width=548 height=743}

## Receive

**Receive** shows the address of the selected account.

- **Copy ASI Address** puts the address on the clipboard.
- **Show QR Code** displays the address as a QR code, and **Download QR** saves it as an image.

![The Receive Tokens page with the account and address format selectors, the ASI address with a copy icon and the Show QR Code control.](/images/wallet/receive.light.webp){.light-only width=648 height=813}
![The Receive Tokens page with the account and address format selectors, the ASI address with a copy icon and the Show QR Code control.](/images/wallet/receive.dark.webp){.dark-only width=648 height=813}

::: tip Check the Network
Send only ASI tokens to this address, and check that the wallet is on the right network (the page names it, for example ASI Chain Testnet) before you share the address.
:::

## Transactions

**Transactions** lists the transactions of the selected account and refreshes itself every 30 seconds. The history comes from the indexer.

Each row shows:

- the date
- the type, **Send**, **Receive** or **Deploy**
- the status, **Pending**, **Completed** or **Failed**
- the sender (**From**) and the recipient (**To**)
- the amount
- a **Details** value

![The Transactions page with the account selector and rows of the types Send, Deploy and Receive.](/images/wallet/history.light.webp){.light-only width=1024 height=398}
![The Transactions page with the account selector and rows of the types Send, Deploy and Receive.](/images/wallet/history.dark.webp){.dark-only width=1024 height=398}

The column headers open filters: a time range (the last hour up to the last 180 days, or custom dates), the type, the status, the sender, the recipient and an amount range. **Clear Filter** removes them all.

## Deploy

**Deploy** sends Rholang code to the network as a [deploy](/reference/glossary/#deploy). The **Mode** switch at the top has two settings.

### Lite Mode

Lite mode is a single code field with the **Phlo Limit** (20000000 by default) and the **Phlo Price**. [Phlo](/reference/glossary/#phlo) is the unit that pays for computation. The price is read-only and shows the minimum price that the validator accepts, 100000000000 on TestNet. The line under the field repeats it as **Validator minimum**.

- **Load Example** fills the field with a sample contract.
- **Explore** runs the code read-only, without a deploy.
- **Deploy** sends the code to the network.
- **Clear** empties the field.

The sample contract is:

```rholang
new stdout(`rho:io:stdout`), deployerId(`rho:rchain:deployerId`) in {
  stdout!("Hello from ASI Wallet!") |
  deployerId!("Deploy successful")
}
```

The sample prints its first line to the node's log, so that line does not appear in the wallet.

![The Deploy Rholang Contract page in Lite mode with the Phlo Limit and Phlo Price fields, the Load Example button and the Rholang code field.](/images/wallet/deploy-page.light.webp){.light-only width=900 height=928}
![The Deploy Rholang Contract page in Lite mode with the Phlo Limit and Phlo Price fields, the Load Example button and the Rholang code field.](/images/wallet/deploy-page.dark.webp){.dark-only width=900 height=928}

**Deploy** and **Explore** first open a confirmation dialog.

For a deploy it shows the account, the length of the code, the phlo limit and price, the **Maximum Fee** in ASI and the code itself. The maximum fee is the phlo limit times the phlo price, 2 ASI with the defaults, and the deploy is charged only for the phlo it uses. The dialog also warns that the deployment will consume gas (its word for phlo) and cannot be reversed. **Deploy Contract** signs and sends the deploy and, like a transfer, asks for the wallet password only when more than 15 minutes have passed since you unlocked the wallet.

The page then shows **Deploy sent! Waiting for confirmation...** with the **Status**, first `Deploying` and then `IncludedInBlock`, and a **Copy hash** button for the deploy ID. When the deploy is final, the page reads **Deploy submitted successfully!**

![The Confirm Deployment dialog with the account, code length, phlo limit and price, and maximum fee.](/images/wallet/deploy-confirmation.light.webp){.light-only width=648 height=823}
![The Confirm Deployment dialog with the account, code length, phlo limit and price, and maximum fee.](/images/wallet/deploy-confirmation.dark.webp){.dark-only width=648 height=823}

### Pro Mode

Pro mode replaces the single field with an editor.

- A file panel on the left holds your files and a folder of **Examples**.
- The editor opens files in tabs.
- The **Console** under the editor prints the result of **Explore** and **Deploy**.
- **Import Workspace** and **Export Workspace** load and save the whole file tree.

The **Phlo Limit** and the **Load Example**, **Deploy**, **Explore** and **Clear** buttons work as in Lite mode. Unlike in Lite mode, you can edit the **Phlo Price**. It must be a whole number not below the validator minimum, otherwise the field reports `Enter a whole Phlo Price of at least <minimum>.`

After a deploy, Pro mode shows a status panel above the console with the title **Deploy pending**, **Deploy sent**, **Deploy finalized**, **Deploy not completed** or **Deploy status unknown**. The **Close deploy status** button hides it.

## Accounts

**Accounts** shows the wallet and its accounts.

![The Your Wallet section with the Main account and its Savings sub-account, each with its balance and address, above the import and export buttons.](/images/wallet/accounts-list.light.webp){.light-only width=900 height=1031}
![The Your Wallet section with the Main account and its Savings sub-account, each with its balance and address, above the import and export buttons.](/images/wallet/accounts-list.dark.webp){.dark-only width=900 height=1031}

- **Refresh Balances** reloads the balances.
- The **Edit** button next to an account name renames the account.
- **Create Account** derives a new account from the recovery phrase of an HD wallet and asks for the wallet password before it adds the account. A private key wallet has no such button.
- **Import Wallet**, **Import Private Key** and **Import Wallet from keyfile** add another wallet. When a keyfile holds a wallet other than the open one, the form warns that the wallet switches to the imported one and hides the accounts of the current one. The current wallet is not deleted, and you get back to it by logging out and selecting it on the login screen.
- **Export Keyfile**, in **Wallet backup**, saves the wallet to a keyfile that **Import Wallet from keyfile** can read back.

The account selector in the header switches the active account on every page.

The **Delete Wallet** icon in the header removes the wallet and all its accounts from this browser. Restoring it needs the recovery phrase or the private key, so make sure you have it before you delete the wallet.

## Network Settings

TestNet is built into the wallet, so it does not appear on this page and cannot be edited. **Network Settings** is for networks of your own. The form **Custom Network Configuration** takes:

- a **Network Name**
- a **Node API Profile**, the node type the network runs
- the **Native token decimals**, the number of decimal places of the network's token (0 to 18, and 18 by default)
- the **Validator URL**, **Read-only URL** and **Indexer URL**

All three addresses are required, and **Save Custom Network** reports every field that is empty or invalid. Saved networks are listed under **Existing Custom Networks**.

![The Network Settings page with the Custom Network Configuration form.](/images/wallet/settings-network.light.webp){.light-only width=648 height=1179}
![The Network Settings page with the Custom Network Configuration form.](/images/wallet/settings-network.dark.webp){.dark-only width=648 height=1179}

[Custom Network Connection](/wallet/custom-network/) describes the form field by field, with examples for a local node.

## Next Steps

<CardGrid columns="2">
<DocCard title="Get TestNet ASI" href="/quick-start/get-asi/">Request test tokens for your address</DocCard>
<DocCard title="Custom Network Connection" href="/wallet/custom-network/">Connect the wallet to your own node</DocCard>
<DocCard title="ASI Block Explorer" href="/explorer/usage/">Look up blocks and transactions</DocCard>
<DocCard title="Wallet Source" href="https://github.com/asi-alliance/asi-chain-wallet">github.com/asi-alliance/asi-chain-wallet</DocCard>
</CardGrid>
