# Get Started

Pick the path that matches what you want to do. The wallet, faucet and explorer work with ASI:Chain TestNet, and TestNet tokens have no real value. [What Is ASI:Chain](/overview/) gives the overview.

## Use the Network

You want an account, some test tokens and a way to see what happens on the chain.

<Steps>

### Create an Account

Open the [wallet](/wallet/usage/#create-a-wallet) and create an account. The wallet gives you an ASI address that starts with `1111`.

### Request Test Tokens

Request test tokens for that address at the [faucet](/faucet/usage/). [Get TestNet ASI](/quick-start/get-asi/) walks through steps 1 and 2 from start to finish.

### Follow Your Transfers

Follow your transfers and deploys in the [explorer](/explorer/usage/).

</Steps>

## Run a Node

You want to take part in a network as an observer or a validator. You need a machine with Docker and enough CPU, memory and disk, and the [observer](/nodes/observer/#system-requirements) guide lists the exact requirements.

- Start an [observer](/nodes/observer/), a node that follows the chain and answers read requests, or run a [validator](/nodes/validator/), a node that proposes and validates blocks. The validator guide covers the key, the node, the funding and the bond. The [glossary](/reference/glossary/) explains these terms.
- Look up the published images and the tag to use for each in the [container images](/reference/container-images/) catalog.
- See [troubleshooting](/help/troubleshooting/) if a node does not connect or stays out of sync.

The TestNet services and the bootstrap address are listed on [Network Endpoints](/reference/endpoints/).

## Build on ASI:Chain

You want to write an application, a script or a contract.

- Read the [Wallet SDK overview](/wallet-sdk/overview/) and the [API reference](/wallet-sdk/api-reference/) to sign and send transactions from TypeScript.
- Use the [Wallet CLI](/cli/usage/) to create wallets and send tokens from a terminal.
- For background, see the [architecture](/architecture/) pages on how the node, indexer, GraphQL API and applications fit together.

## Next Steps

<CardGrid columns="2">
<DocCard title="What Is ASI:Chain" href="/overview/">Components, networks and the token</DocCard>
<DocCard title="Get TestNet ASI" href="/quick-start/get-asi/">Get an address and request tokens from the faucet</DocCard>
<DocCard title="Run a Node" href="/nodes/">Take part in a network as an observer or a validator</DocCard>
<DocCard title="Network Endpoints" href="/reference/endpoints/">TestNet services</DocCard>
<DocCard title="Frequently Asked Questions" href="/help/faq/">Answers to common questions about accounts, tokens and nodes</DocCard>
</CardGrid>
