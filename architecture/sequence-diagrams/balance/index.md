# Balance Query Flow

The wallet reads a balance with a free read-only query to the node and then subtracts funds held by pending transfers. This page shows the messages, the [Rholang](/reference/glossary/#rholang) term of the query and how often the balance refreshes.

← [Back to Sequence Diagrams](/architecture/sequence-diagrams/)

## How a Balance Query Works

A balance query is an [exploratory deploy](/reference/glossary/#exploratory-deploy). The node runs a short Rholang term against the state of the last finalized block and returns the result. The query is not signed, is not written to a block and costs nothing. The node limits it: a query that runs out of phlogiston is rejected with `out_of_phlogistons`, and one that runs too long times out.

The query goes to the node behind `ReadOnlyURL` (see [Wallet Components](/architecture/component-diagrams/wallet/#network-connections)).

## Query Flow

<Diagram name="balance-query" caption="Messages between the wallet page, the SDK and the read-only node while the wallet reads and shows the balance of an account." />

| Messages | Step | Description |
|----------|------|-------------|
| 2 | Validate | An address that does not pass validation ends the flow with an error |
| 3 | Term | The SDK builds the term from the address (see below) |
| 4 | Request | The body is `{ "term": "..." }` |
| 6-7 | Result | The first expression of the reply is the balance. If the vault reports an error, the reply holds the error text instead |
| 9 | Reserved funds | The wallet shows the available balance: the balance minus the amounts reserved by pending transfers and deploys of this account, never below zero |

Because the node reads the last finalized block, a transfer that was just sent changes the balance only after it is finalized. The wallet holds the amount of a pending transfer until it is finalized (see [Transaction Flow](/architecture/sequence-diagrams/transaction/)).

## Key Details

### Atomic Units

The node returns the balance as an integer number of atomic units. ASI has 18 decimal places. See [Token Amounts](/reference/token-amounts/).

| Unit | Value |
|------|-------|
| 1 ASI | 1,000,000,000,000,000,000 atomic units |
| 1 atomic unit | 0.000000000000000001 ASI |

Convert amounts with `toExactAtomicAmount(amount, 18)`. See [SDK Functions](/wallet-sdk/api-reference/functions/).

### Query Rholang

The SDK builds the term from the address with the vault contract `rho:vault:system` of the node.

```rholang
new return, rl(`rho:registry:lookup`), systemVaultCh, vaultCh, balanceCh in {
  rl!(`rho:vault:system`, *systemVaultCh) |
  for (@(_, SystemVault) <- systemVaultCh) {
    @SystemVault!("findOrCreate", "<address>", *vaultCh) |
    for (@either <- vaultCh) {
      match either {
        (true, vault) => {
          @vault!("balance", *balanceCh) |
          for (@balance <- balanceCh) {
            return!(balance)
          }
        }
        (false, errorMsg) => {
          return!(errorMsg)
        }
      }
    }
  }
}
```

### Auto-Refresh

While they are open, the Wallet and Send pages refresh the balance every 30 seconds, and the Wallet and Transactions pages refresh the history at the same interval. Cached data that no open page uses is dropped after 30 seconds. After a transfer or a deploy the cache is invalidated twice: right after the deploy is submitted and again when the wallet stops watching it.

## Next Steps

<CardGrid columns="2">
<DocCard title="Transaction Flow" href="/architecture/sequence-diagrams/transaction/">How the wallet sends tokens and waits for finalization</DocCard>
<DocCard title="Wallet Components" href="/architecture/component-diagrams/wallet/">Layers, state and storage of the wallet app</DocCard>
<DocCard title="ASI Wallet" href="/wallet/usage/">How to use the wallet</DocCard>
</CardGrid>
