# Component Diagrams

← [Back to Architecture Overview](/architecture/)

The table lists the main components of ASI:Chain with the technology and the job of each. The pages below break the wallet, the explorer and the node into their parts, and the [architecture overview](/architecture/) shows how the components connect.

| Component | Technology | Responsibility |
|---|---|---|
| Wallet | React, Redux and Wallet SDK | Signs and submits deploys to the node HTTP API and reads history through [GraphQL](/reference/glossary/#graphql) |
| Explorer | React frontend | Queries [Hasura](/reference/glossary/#hasura) for chain data and the Indexer for sync status |
| [Indexer](/reference/glossary/#indexer) | Rust | Reads an observer over gRPC and HTTP, writes to PostgreSQL and exposes a [status API](/architecture/component-diagrams/explorer/#indexer-status) |
| Hasura | GraphQL service | Exposes approved database data |
| Node | Rust | CBC Casper, [Rholang](/reference/glossary/#rholang) execution, RSpace++ and node APIs |

## Next Steps

<CardGrid columns="2">
<DocCard title="Wallet Components" href="/architecture/component-diagrams/wallet/">React app, Redux state and the Wallet SDK</DocCard>
<DocCard title="Explorer Components" href="/architecture/component-diagrams/explorer/">React frontend and the indexer tables behind Hasura</DocCard>
<DocCard title="Node Components" href="/architecture/component-diagrams/node/">Rust crates for services, consensus, execution and storage</DocCard>
</CardGrid>
