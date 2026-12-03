# Shard and Node Roles

This page lists the roles a node plays in a [shard](/reference/glossary/#shard), so you can choose one. A shard is a network of nodes that connect to each other, agree on blocks, run code and keep state.

| Role | Meaning | On TestNet |
|---|---|---|
| Bootstrap | Entry point for new peers. See [launch modes](/architecture/state-diagrams/startup/#launch-modes) for its part in the genesis | Run by the network |
| Validator | Participates in consensus according to active bonded stake | You can run this after you bond and the team admits you |
| Observer | Follows chain state without proposing validator blocks | You can run this |

The same [Rust node image](/nodes/image/) serves every role. A running container does not mean that the node is synchronized or bonded.

## Connection Details

TestNet addresses are on [Network Endpoints](/reference/endpoints/). The bootstrap URI, shard name and image tag of TestNet are in [Run an Observer](/nodes/observer/) and [Run a Validator](/nodes/validator/). For the internal data flow see [Architecture](/architecture/) and [Data Flow](/architecture/data-flow/).

## Next Steps

<CardGrid columns="2">
<DocCard title="Run a Validator" href="/nodes/validator/">Create the key, start the node and submit the bond. Needs admission by the ASI:Chain team and 1001 ASI</DocCard>
<DocCard title="Run an Observer" href="/nodes/observer/">Follow TestNet and read chain data</DocCard>
<DocCard title="Set Up a Private Shard" href="/nodes/private-shard/">Start your own test network on one machine, not connected to TestNet</DocCard>
</CardGrid>
