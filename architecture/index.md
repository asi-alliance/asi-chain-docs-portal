# Technical Architecture

This section explains how the parts of ASI:Chain fit together. It is reference material. To use the network, start with [Get Started](/quick-start/).

The wallet, the Wallet SDK, the CLI and the [faucet](/reference/glossary/#faucet) send requests to the node, and the explorer and the wallet read indexed chain data through [GraphQL](/reference/glossary/#graphql). The node is written in Rust and combines [CBC Casper](/reference/glossary/#cbc-casper) consensus, [Rholang](/reference/glossary/#rholang) execution and [RSpace++](/reference/glossary/#rspace) storage with P2P, gRPC and HTTP services.

<Diagram name="architecture-overview" caption="The Rust Indexer reads the node and writes to PostgreSQL. Explorer queries Hasura for history and the Indexer for sync status." />

The [Rust Indexer](https://github.com/asi-alliance/asi-chain-indexer/blob/5ebc8b887d947ad92e6443cb59cb2db361b1bd32/README.md#architecture) reads an observer over gRPC and HTTP. It stores blocks, parent links, deployments and transfers in PostgreSQL. The Indexer can run on its own. In the Explorer stack, [Hasura](/reference/glossary/#hasura) exposes selected tables, views and functions over GraphQL.

[Data Flow](/architecture/data-flow/#indexing-path) explains how indexing progresses and why the latest indexed height and transfer history can differ.

## Next Steps

<CardGrid columns="2">
<DocCard title="Network Topology" href="/architecture/network-topology/">For running a node: roles, ports, access and firewall rules</DocCard>
<DocCard title="Data Flow" href="/architecture/data-flow/">Deploy lifecycle and which data comes from the node or from GraphQL</DocCard>
<DocCard title="Component Diagrams" href="/architecture/component-diagrams/">Node, explorer and wallet components</DocCard>
<DocCard title="Sequence Diagrams" href="/architecture/sequence-diagrams/">Interaction flows between the wallet and the nodes</DocCard>
<DocCard title="State Diagrams" href="/architecture/state-diagrams/">How the Rust node starts and what it does once it runs</DocCard>
</CardGrid>

The images that run these components are listed on [Container Images](/reference/container-images/).
