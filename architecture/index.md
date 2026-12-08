# Technical Architecture

This section explains how the parts of ASI:Chain fit together. It is reference material. To use the network, start with [Get Started](/quick-start/).

The wallet, the Wallet SDK, the CLI and the [faucet](/reference/glossary/#faucet) send requests to the node, and the explorer and the wallet read indexed chain data through [GraphQL](/reference/glossary/#graphql). The node is written in Rust and combines [CBC Casper](/reference/glossary/#cbc-casper) consensus, [Rholang](/reference/glossary/#rholang) execution and [RSpace++](/reference/glossary/#rspace) storage with P2P, gRPC and HTTP services.

<Diagram name="architecture-overview" caption="Clients call the node, the indexer copies chain data into PostgreSQL, and Hasura serves it to the explorer and the wallet." />

The [indexer](/reference/glossary/#indexer) calls node APIs directly through its Python gRPC/HTTP client and writes the results to PostgreSQL. [Hasura](/reference/glossary/#hasura) exposes PostgreSQL as a GraphQL API. The explorer is only a frontend and does not index or store data.

## Next Steps

<CardGrid columns="2">
<DocCard title="Network Topology" href="/architecture/network-topology/">For running a node: roles, ports, access and firewall rules</DocCard>
<DocCard title="Data Flow" href="/architecture/data-flow/">Deploy lifecycle and which data comes from the node or from GraphQL</DocCard>
<DocCard title="Component Diagrams" href="/architecture/component-diagrams/">Node, explorer and wallet components</DocCard>
<DocCard title="Sequence Diagrams" href="/architecture/sequence-diagrams/">Interaction flows between the wallet and the nodes</DocCard>
<DocCard title="State Diagrams" href="/architecture/state-diagrams/">How the Rust node starts and what it does once it runs</DocCard>
</CardGrid>

The images that run these components are listed on [Container Images](/reference/container-images/).
