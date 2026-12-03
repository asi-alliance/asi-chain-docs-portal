# Run a Node

Take part in ASI:Chain TestNet as a [validator](/reference/glossary/#validator) or an [observer](/reference/glossary/#observer), or start a private [shard](/reference/glossary/#shard) of your own. All roles run the same Rust node image. The guides show how to join ASI:Chain TestNet or start a shard that you run yourself.

::: info Terminal
The commands are written for bash.

- On Linux run them in a terminal.
- On macOS run `bash` in a terminal first, because commands with `read -rsp` do not work in zsh.
- On Windows run them in a WSL terminal such as Ubuntu with the WSL integration of Docker Desktop turned on.

In WSL keep key files in the Linux home directory, not under `/mnt/c`, because the client refuses a key file that other users can read.
:::

## Choose a Role

<CardGrid columns="2">
<DocCard title="Run a Validator" href="/nodes/validator/">Take part in consensus. Needs at least 1000 ASI to bond</DocCard>
<DocCard title="Run an Observer" href="/nodes/observer/">Follow TestNet and read chain data. No stake needed, only Docker</DocCard>
<DocCard title="Set Up a Private Shard" href="/nodes/private-shard/">Start your own test network on one machine. It is not connected to TestNet</DocCard>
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
