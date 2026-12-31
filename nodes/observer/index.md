# Run an Observer

Run an [observer](/reference/glossary/#observer) on ASI:Chain Testnet. The observer follows the chain and answers read requests, but never creates blocks.

The commands are written for bash. On Windows run them in a WSL terminal such as Ubuntu with the WSL integration of Docker Desktop turned on.

## Before You Start

You need:

- Docker, curl and jq.
- A public IP address or DNS name of this machine.
- TCP ports `40400` and `40404` open to the internet.
- A machine that meets the [system requirements](#system-requirements).

This page covers a node of Testnet. To run a read-only node of your own shard, use [Set Up a Private Shard](/nodes/private-shard/) instead.

## System Requirements

One node needs this hardware.

| Resource | Minimum | Recommended |
|---|---|---|
| CPU | 4 cores | 8 cores |
| Memory | 16 GB | 32 GB |
| Disk | 500 GB SSD | 1 TB SSD |

The chain data grows with the traffic of the network, so keep it on a volume that you can extend and leave at least 30% of the volume free.

## Run the Observer

Run all steps in one bash terminal. In a new terminal, run the block of Set the Variables again. The screenshot shows example output, so block numbers and the number of peers differ on your node.

<Steps>

### Set the Variables

The values of the network are already filled in. Replace only the value in angle brackets.

- `PUBLIC_HOST` is the public IP address or DNS name at which other nodes reach this machine. Find the IP address with `curl -4 -s https://ifconfig.me`. Behind a home router, forward TCP `40400` and `40404` to this machine.
- `NETWORK_ID`, `SHARD_NAME` and `BOOTSTRAP_URI` identify Testnet and its entry node.
- `NODE_IMAGE` pins the [Public Testnet pre-release](https://github.com/asi-alliance/asi-chain-rust-node/releases/tag/v0.4.46-testnet.20261230-e76231e) by [manifest digest](/nodes/image/#select-the-image). We recommend this build for new observers.

```bash
NODE_IMAGE='public.ecr.aws/l2u2v4a8/asi-chain/node-rust@sha256:2a7b1ae29c8edf6fd90e41583a581fd95eee53d10da7827b83d238432365b11a'
NETWORK_ID='ASItestnet'
SHARD_NAME='testnet'
PUBLIC_HOST='<public IP or DNS name of this machine>'
BOOTSTRAP_URI='rnode://072e712e930d83d4d9a3cade3f5957604e15889a@observer-5.p2p.testnet.asichain.io?protocol=40420&discovery=40424'
```

### Start the Observer

This block creates the data volume, gives the node access to it and starts the node. The token flags set the token of Testnet, and they must match the network.

```bash
docker volume create observer-data
docker run --rm -u root --platform linux/amd64 --entrypoint chown \
  -v observer-data:/var/lib/rnode "$NODE_IMAGE" daemon:daemon /var/lib/rnode

docker run -d --name observer --platform linux/amd64 \
  -v observer-data:/var/lib/rnode \
  -p 40400:40400 -p 40404:40404 -p 127.0.0.1:40403:40403 \
  "$NODE_IMAGE" run --network-id "$NETWORK_ID" --shard-name "$SHARD_NAME" \
  --host "$PUBLIC_HOST" --bootstrap "$BOOTSTRAP_URI" \
  --native-token-name ASI --native-token-symbol ASI --native-token-decimals 18
```

### Check the Node

A new observer imports the state of the network from its [peers](/reference/glossary/#peer) for several minutes, and `docker logs --tail 100 observer` shows its progress. A synchronized observer answers `{"ready":true} HTTP 200` on `/api/ready`, and `/api/status` shows `"isReadOnly": true`, `"isReady": true`, `"peers"` above 0 and a `"lastFinalizedBlockNumber"` that grows between runs. If `peers` stays at 0, see [No Peer Connection](/help/troubleshooting/#no-peer-connection).

```bash
curl -s -w ' HTTP %{http_code}\n' http://127.0.0.1:40403/api/ready
curl -s http://127.0.0.1:40403/api/status \
  | jq '{isReadOnly, isReady, peers, lastFinalizedBlockNumber}'
```

![Terminal output of the two checks. The ready route answers HTTP 200, and jq prints isReadOnly true, isReady true, the number of peers and the last finalized block.](/images/nodes/observer-check.webp){.console width=680 height=255}

Then compare the [finalized blocks](/reference/glossary/#finalized-block) of your observer with those of the public observer. Run the commands below twice. The block number grows between the runs, and the hash check prints `true` both times.

```bash
block=$(curl -fsS "http://127.0.0.1:40403/api/last-finalized-block?view=summary")
jq '.blockInfo | {blockNumber, blockHash}' <<< "$block"
hash=$(jq -er '.blockInfo.blockHash' <<< "$block")
curl -fsS "https://rpc.testnet.asichain.io/api/is-finalized/$hash" | jq -e '. == true'
curl -fsS "https://rpc.testnet.asichain.io/api/status" | jq '.lastFinalizedBlockNumber'
```

</Steps>

## Manage the Node

The first command shows the log, and the second restarts the node.

```bash
docker logs --tail 100 observer
docker restart observer
```

::: warning Archive observers
If your observer serves historical queries or an indexer, check replay speed and client lag on an isolated copy of your data before upgrading. Wait until the new build can keep up with finalization under your usual load. Keep history pruning disabled on archives.
:::

1. Record your current image digest and [pull and verify the new image](/nodes/image/#pull-and-verify). Review your [custom configuration](/nodes/image/#existing-nodes) and restore the [network variables](#set-the-variables) in your shell.
2. Run `docker stop --timeout -1 observer` and wait for a clean exit. Back up `observer-data` and your configuration. Remove only the stopped container with `docker rm observer`.
3. Repeat the `docker run -d` command in [Start the Observer](#start-the-observer) with the new `NODE_IMAGE` and the existing `observer-data` volume. [Check the node](#check-the-node) before sending it traffic.

## Who Reads the Observer

- On this machine, the HTTP port `40403` answers, for example `curl http://127.0.0.1:40403/api/status`. It listens only on this machine.
- Programs on other machines need a [gateway](/reference/glossary/#gateway) in front of the port that passes only the paths they need.
- Applications read the node HTTP API or the Hasura GraphQL of the [indexer](/reference/glossary/#indexer), and the [explorer](/explorer/usage/) reads Hasura only.
- A read-only node rejects [deploys](/reference/glossary/#deploy) with the message "Deploy was rejected because node is running in read-only mode", but it accepts [exploratory deploys](/reference/glossary/#exploratory-deploy).

## Next Steps

<CardGrid columns="2">
<DocCard title="Node Image" href="/nodes/image/">Image selection, ports and configuration flags</DocCard>
<DocCard title="Run a Validator" href="/nodes/validator/">Create the key, start the node and bond the validator with ASI from the faucet</DocCard>
<DocCard title="Network Endpoints" href="/reference/endpoints/">Public addresses of Testnet</DocCard>
<DocCard title="ASI Block Explorer" href="/explorer/usage/">Read blocks and deploys in the browser</DocCard>
<DocCard title="Troubleshooting" href="/help/troubleshooting/">What to check when peers stay at 0</DocCard>
</CardGrid>
