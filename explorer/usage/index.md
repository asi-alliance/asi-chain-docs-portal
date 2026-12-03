# ASI Block Explorer

The explorer shows blocks, transactions, validators and network statistics for ASI:Chain TestNet. Open it at [explorer.testnet.asichain.io](https://explorer.testnet.asichain.io).

To check a faucet or wallet transfer, paste its [deploy ID](/reference/glossary/#deploy-id) or your address into the search box.

::: tip Live Updates
New blocks appear without reloading the page. A green check icon in the header shows that the live connection is up.
:::

## Navigation

The menu under the header has five sections: **Blocks**, **Transactions**, **Pending**, **Validators** and **Statistics**. The search box in the header works on every page, and the shortcut `Ctrl K` (`⌘K` on a Mac) opens the search.

## Search

The search box in the header looks up blocks, heights, transactions and wallet addresses. Type a block number or hash, a deploy ID or transaction ID, or an address. The matches appear under the box in groups (**Height**, **Blocks** and **Transactions**), and each one shows its age. Move through them with the arrow keys, open one with Enter and close the list with Esc. **See all results** opens the full list.

![The search box with a block number and the matching height, blocks and transaction under it.](/images/explorer/search-results.webp){width=688 height=469}

### Wallet Address

When you type a wallet address, the box offers **View balance**. The address page shows the **Spendable Balance** that the [indexer](/reference/glossary/#indexer) has finalized, with the block it is finalized in. Pending and unfinalized transfers are not counted in it.

Under the balance, **Transfer history** lists the newest indexed transfers to and from the address with their height, sender, recipient, amount and a link to the transaction. The buttons **All transfers**, **Incoming** and **Outgoing** filter the list. The page names the last block that the history covers, and when the history is behind the balance, it warns that recent transfers may be missing. **Refresh** reloads the balance. If the balance is not there yet, check the **Pending** page and the indexer status on **Statistics**: the explorer shows a block only after the indexer has read it.

![The wallet address page with the spendable balance in ASI and the start of the transfer history.](/images/explorer/address-page.webp){width=688 height=882}

## Blocks

The **Blocks** page is the start page. The four cards at its top show the newest block number, the number of active validators, the average block time and the network status. **Live Activity** lists new blocks, deployments and transfers as they arrive.

Under the cards, the **Finalized Blocks** table lists the newest blocks with their height, abbreviated hash, abbreviated validator key, age and status. The search field above the table filters it by height or hash. The **Finalized only** checkbox, which is on by default, hides blocks that are not finalized yet. Without it, the **Status** column also shows **Unfinalized** blocks, and the legend under the checkbox explains the two states. **Clear filter** resets the table, and **← Previous** and **Next →** below it move through the pages.

Blocks form a [DAG](/reference/glossary/#dag): a block can have several parents, so one height can hold several blocks. The table then shows the height once, with a note such as `3 blocks`, and one row for each block.

![The Blocks page with the summary cards, Live Activity and the Finalized Blocks table.](/images/explorer/blocks-page.webp){width=688 height=1583}

## Block Heights

Click a height to see all blocks at it. The page names the height and the number of sibling blocks, and lists each block with these columns:

- hash
- proposer
- number of parent and child blocks
- age
- number of deploys
- **FINALIZED** or **UNFINALIZED** badge

The buttons **All**, **Finalized** and **Unfinalized** filter the list. The links at the top move to the previous height, the highest height and the next height.

## Block Details

Click a block hash to open the details page. The top of the page repeats the height, proposer, age and status, and links to all blocks at that height. Below it, the **Block Details** list shows these fields:

- block hash, parent hashes, child hashes, state hash, state root hash and pre-state hash
- proposer public key
- timestamp and finalization status
- version, sequence number, shard ID, fault tolerance and block size
- deployment count

The **Advanced Information** section holds the block signature and its algorithm, the validator bonds map with the stake of every validator at that block, and the block justifications. At the bottom, **Transactions / Deployments** lists the deployments included in the block, each with its status, deploy ID and deployer.

## Transactions

The **Transactions** page lists deployments and token transfers on three tabs, **All Deploys**, **Contract Deploys** and **Transfers**. Each tab shows how many records it holds. Every row has a type badge (DEPLOY or TRANSFER), a short description, the block number and the age. The field above the list searches by ID, address or block hash.

Click a row to open the transaction details. The header of that page has a button that downloads the transaction as JSON.

![The Transactions page with the All Deploys, Contract Deploys and Transfers tabs and a list of deploys.](/images/explorer/transactions-page.webp){width=688 height=803}

## Transaction Details

The details page has four tabs: **Overview**, **Code**, **Transfers** and **Block Info**.

- **Overview** shows the deployer, type and timestamp. Under **Execution Details** it lists the **Transaction Fee** in ASI, which is the phlo cost times the phlo price, followed by the phlo cost, phlo price, phlo limit and the block after which the deploy is valid. **Blockchain Information** gives the height and hash of the block that contains the transaction, and a transfer deploy also gets a **Transfer Summary**.
- **Code** shows the deployed [Rholang](/reference/glossary/#rholang) source.
- **Transfers** lists the transfers made by that deployment. When the deployment started or completed native transfer calls, the tab also has a **Native Transfer Calls** block with the columns **Call**, **From**, **To**, **Requested Amount**, **Status** and **Completion**. A call is **Pending**, **Completed**, **Rejected** or **Coalesced**.
- **Block Info** repeats the data of the block that holds the deploy, with a **View Full Block** link.

## Pending

The **Pending** page is titled **Pending Deploys** and shows a counter. It lists the newest deploys, 20 at most, that sit in the node deploy buffers and are not in a block yet, and it refreshes every 5 seconds. If no deploy is waiting, the page shows `No deploys are waiting for a block.`

The table has these columns:

- **Deploy**, **Deployer** and **Submitted**
- **Phlo Limit** and **Phlo Price**
- **Status**, which is **Included**, **Pending** or **Retrying after rejection**

Click a deploy to open its details page, which refreshes every 5 seconds until the deploy is in a block.

## Validators

The **Validators** page is titled **Active Validators**. A line under the title gives the consensus state, the participation, the number of validators in quarantine and the block the data is current as of. Three cards follow, **Total Validators**, **Total ASI Staked** and **Avg. Stake**. The table below lists every validator with these columns:

- abbreviated public key
- stake in ASI and share of the total stake
- number of blocks it proposed among the last 1,000 blocks
- block where it first appeared and last block where it appeared
- block of its **Latest Stake Snapshot**
- status

In a narrow window the table keeps the key, the stake, its share and the status, and **Details** under the key shows the proposed blocks, the first and last block where the validator appeared and its **Latest stake snapshot**.

Stakes are shown in full, without rounding.

If some validators are not in the current bond set, the **Inactive Validators** section appears below the table and lists them. Their last recorded stake is not counted in the totals above.

ASI has 18 decimal places. The explorer formats amounts using their recorded precision. See [Token Amounts](/reference/token-amounts/).

The **View History** button opens the **Validator History** page.

![The Validators page with the consensus line, summary cards and the table of validators and their stakes.](/images/explorer/validators-page.webp){width=688 height=699}

### Validator History

**Validator History** shows the validator set at any block. Type a block number into the **Block** field, which shows the range it accepts. If several blocks share the height, a **Block hash** list lets you pick one of them. The page then shows the height, the block time, the proposer and the number of active validators, and a table with each validator's stake and share, where the block proposer is marked. Total, average, minimum and maximum stake for that block are listed under the table.

![The Validator History page for one block with its block hash list, proposer, validator count and stake table.](/images/explorer/validators-history.webp){width=688 height=853}

## Statistics

The **Statistics** page is titled **Network Dashboard**. The buttons in the top right set the time range to 1h, 6h, 1d, 7d or 30d, and 1d is selected by default.

The cards show the newest block, the average block time, transactions per second, the active validators out of all validators and the consensus state. Below them, the **Performance Metrics** chart plots block time and transactions per second over the chosen range, and the **Network Activity** chart plots deployments and transfers.

The indexer is the service that reads blocks from the node and stores them in the database that the explorer queries. Three cards show how far it has progressed:

- **Indexer Status** reads **Synced** when the indexer has stored the blocks that the node has finalized, and the card notes that it checks every 5 seconds.
- **Sync Progress** gives the progress in percent and how many blocks the indexer is behind the node.
- **Last Indexed Block** gives its number and the time of the last update.

![The Network Dashboard with the time range buttons, summary cards, indexer cards and two charts.](/images/explorer/statistics-page.webp){width=688 height=1962}

## Export

The download button under the list, next to the page controls, saves a CSV file with up to 5,000 recent records.

- On the **Blocks** page it saves `recent_blocks.csv`.
- On the **Transactions** page it saves the records of the open tab, as `recent_deployments.csv` or `recent_transfers.csv`.

## Data Source

The explorer does not read the node directly. The indexer reads blocks from the node and writes them into PostgreSQL. The explorer queries that database through a GraphQL API, and the **Statistics** page also shows the indexer status. A block therefore shows up in the explorer shortly after the node finalizes it. See [Data Flow](/architecture/data-flow/) for the whole path and [What Is ASI:Chain](/overview/) for the components.

## Next Steps

<CardGrid columns="2">
<DocCard title="ASI Wallet" href="/wallet/usage/">Open the wallet at wallet.testnet.asichain.io</DocCard>
<DocCard title="Faucet" href="/faucet/usage/">Request tokens at faucet.testnet.asichain.io</DocCard>
<DocCard title="Data Flow" href="/architecture/data-flow/">The path from the node to the explorer</DocCard>
<DocCard title="What Is ASI:Chain" href="/overview/">The components of the network</DocCard>
<DocCard title="Explorer Source" href="https://github.com/asi-alliance/asi-chain-explorer/tree/dev">github.com/asi-alliance/asi-chain-explorer</DocCard>
</CardGrid>
