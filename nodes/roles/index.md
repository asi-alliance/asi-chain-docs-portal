# Shard and Node Roles

Read this page to see how the roles of a node differ before you choose one. A shard is one network of nodes that handles peer connectivity, consensus, execution and persistent state. Its genesis, native token, active bonded validator set and admission policy are specific to each network. Each node in a shard plays one of the roles below.

| Role | Meaning | On TestNet |
|---|---|---|
| Bootstrap | Entry point for joining peers; its part in the [genesis ceremony](/architecture/state-diagrams/startup/#launch-modes) depends on its configuration | Run by the network |
| Validator | Participates in consensus according to active bonded stake | You can run this after you bond |
| Observer | Follows chain state without proposing validator blocks | You can run this |
| External joining node | Joins an existing shard once the network accepts its configuration and it passes the network's admission and bonding process | The way a new validator joins TestNet |

The same [Rust node image](/nodes/image/) serves the different roles. A role label, a signing key or a running container does not by itself mean that the node is synchronized, has active stake or takes part in canonical finalization. A bootstrap node is not necessarily a bonded validator.

## Applications and Indexing

Applications read chain data through the [explorer](/explorer/usage/) and the [endpoints](/reference/endpoints/). For the internal data flow see [architecture](/architecture/) and [data flow](/architecture/data-flow/).

## Connection Details

TestNet applications and addresses are on [Network Endpoints](/reference/endpoints/). The guides [Run an Observer](/nodes/observer/) and [Run a Validator](/nodes/validator/) hold the bootstrap URI, shard and image of TestNet. A validator also needs the gRPC address of a bonded validator for the bond.

## Next Steps

<CardGrid columns="2">
<DocCard title="Run a Validator" href="/nodes/validator/">Create the key, start the node, fund it and submit the bond</DocCard>
<DocCard title="Run an Observer" href="/nodes/observer/">Start a read-only Rust node that follows the chain</DocCard>
<DocCard title="Set Up a Private Shard" href="/nodes/private-shard/">Plan genesis, identities, bonds and token metadata for your own shard</DocCard>
</CardGrid>
