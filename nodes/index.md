# Run a Node

Run a node on ASI:Chain Testnet as a [validator](/reference/glossary/#validator) or an [observer](/reference/glossary/#observer), or start a private [shard](/reference/glossary/#shard) of your own. Pick a role below.

For external validators and new nodes, use the [recommended image from ECR Public](/nodes/image/#select-the-image). The setup guides pin its digest.

## Choose a Role

<CardGrid columns="2">
<DocCard title="Run a Validator" href="/nodes/validator/">Create the key, start the node and bond the validator with ASI from the faucet</DocCard>
<DocCard title="Run an Observer" href="/nodes/observer/">Follow Testnet and read chain data</DocCard>
<DocCard title="Set Up a Private Shard" href="/nodes/private-shard/">Start your own test network on one machine, not connected to Testnet</DocCard>
</CardGrid>

Start with an observer if you are new.

## Background

<CardGrid columns="2">
<DocCard title="Shard and Node Roles" href="/nodes/roles/">How peer connectivity, consensus, execution and state fit together in a shard</DocCard>
<DocCard title="Node Image" href="/nodes/image/">Select the image, check its settings and default container ports</DocCard>
<DocCard title="Container Images" href="/reference/container-images/">The published images and where to find their tags</DocCard>
</CardGrid>

## If Something Goes Wrong

<CardGrid columns="2">
<DocCard title="Troubleshooting" href="/help/troubleshooting/">What to check when a node does not connect or stays out of sync</DocCard>
</CardGrid>
