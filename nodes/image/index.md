# Node Image

The image contains the maintained Rust implementation of [CBC Casper](/reference/glossary/#cbc-casper), [Rholang](/reference/glossary/#rholang) and [RSpace++](/reference/glossary/#rspace). Run it in your own [private shard](/nodes/private-shard/) or join ASI:Chain TestNet as a [validator](/nodes/validator/) or an [observer](/nodes/observer/).

## Select the Image

TestNet runs the build `node-rust:0.4.46-testnet.20261127-7d3455afe56d`, and the instructions on this site use it. The [container image catalog](/reference/container-images/) lists it with its source commit. A node that joins TestNet must run this build, because other versions can reject the blocks of the network.

Pin the digest. Tags in the registry can be removed, and a floating tag moves with every build, so a tag alone is not enough.

The build has this manifest digest, and the commands below pull it by the digest:

```text
sha256:84a808d5a0c6d32b51e6ad0b06b600166fd31618cb93e9e2a722fe7b8a9b5a8a
```

It is published under `public.ecr.aws/l2u2v4a8/asi-chain/node-rust`. The [catalog](/reference/container-images/) lists the images of the other components. Pulling a newer tag does not update a node that is already running. Remove the container and start it again with the new digest.

```bash
NODE_IMAGE='public.ecr.aws/l2u2v4a8/asi-chain/node-rust@sha256:84a808d5a0c6d32b51e6ad0b06b600166fd31618cb93e9e2a722fe7b8a9b5a8a'
docker pull --platform linux/amd64 "$NODE_IMAGE"
docker image inspect "$NODE_IMAGE" --format '{{json .Config.Labels}}'
docker run --rm --platform linux/amd64 --network none "$NODE_IMAGE" --version
docker run --rm --platform linux/amd64 --network none "$NODE_IMAGE" run --help
```

These commands inspect the image without starting a network. `--version` prints the node version. If `docker pull` fails, check that Docker is running. The `org.opencontainers.image.revision` label holds the source commit. The image is published for `linux/amd64` only, so keep `--platform` on Apple silicon and other ARM hosts.

## Runtime and Configuration

::: details Runtime details

The [Dockerfile](https://github.com/asi-alliance/asi-chain-rust-node/blob/7d3455afe56dfbd9fcbcd3b272379b6f40134043/node/Dockerfile) and [entrypoint](https://github.com/asi-alliance/asi-chain-rust-node/blob/7d3455afe56dfbd9fcbcd3b272379b6f40134043/node/docker-entrypoint-rust.sh) define:

| Item | Value |
|---|---|
| Binary | `/opt/docker/bin/node` |
| Entrypoint | `/opt/docker/bin/docker-entrypoint.sh`, which adds `--profile=docker` |
| Default command | `run` |
| Runtime user | `daemon` (uid 1) |
| Docker data directory | `/var/lib/rnode/` |
| Healthcheck | `curl -fsS 127.0.0.1:40403/api/ready`, every 30 s, the first 120 s are a grace period |
| Configuration | Built-in HOCON defaults, then the override file, then command-line flags |

The entrypoint always adds `--profile=docker`, so do not pass `--profile` yourself.

This matters when you copy flags from a command written for another node. A second `--profile` after `run` fails with the first error below, and before `run` with the second:

```text
unexpected argument '--profile' found
the argument '--profile <PROFILE>' cannot be used multiple times
```

The built-in defaults are in [defaults.conf](https://github.com/asi-alliance/asi-chain-rust-node/blob/7d3455afe56dfbd9fcbcd3b272379b6f40134043/node/src/main/resources/defaults.conf).

- The node reads `/var/lib/rnode/f1r3fly.conf` when it exists.
- `run --config-file /path/to/node.conf` selects a file explicitly and takes priority.

The upstream [shard overrides](https://github.com/asi-alliance/asi-chain-rust-node/blob/7d3455afe56dfbd9fcbcd3b272379b6f40134043/docker/conf/default.conf) show the structure. Do not use the development keys and genesis files from that directory to join another network.

:::

## Network Settings

- `--network-id` sets the network ID, `testnet` by default, while TestNet uses `ASItestnet`. All nodes must match. A node with another ID gets no peers, and its connections close with `Wrong network id`.
- `--host` sets the public address that other nodes use to reach this one. By default the node guesses it from the public IP. If the address is wrong, the node connects out but receives nothing, and `peers` stays at 0.
- `--bootstrap` names the bootstrap peer as `rnode://<node-id>@<host>?protocol=40400&discovery=40404` and has no default. The node ID is the `address` field of the peer's `GET /api/status`.
- `--shard-name` sets the shard name, `root` by default.
- `--native-token-name`, `--native-token-symbol` and `--native-token-decimals` set the native token. They are fixed at genesis, and a node restarted with other values stops. For ASI pass these values on every node of the shard:

  ```text
  --native-token-name ASI --native-token-symbol ASI --native-token-decimals 18
  ```

Add `--allow-private-addresses` when peers use container or private addresses.

Add `--no-upnp` when you forward ports by hand.

## Default Container Ports

| TCP port | Service | Exposure |
|---|---|---|
| 40400 | P2P protocol | Reachable by intended peers |
| 40401 | External gRPC | Approved client network or gateway |
| 40402 | Internal gRPC, including propose | Private operator access |
| 40403 | HTTP API; also `/metrics` | Route approved API paths; keep metrics private |
| 40404 | Peer discovery | Reachable by intended peers |
| 40405 | Admin HTTP | Private operator access |

The image declares `EXPOSE` only for `40400` to `40404`. The node also listens on `40405` inside the container.

- `docker run -P` does not publish `40405`.
- An explicit `-p 40405:40405` does.

On TestNet open only `40400` and `40404`. The guides publish `40403` on `127.0.0.1`.

Host mappings are independent of container defaults.

- Binding `40403` publicly exposes all enabled routes on that listener unless a gateway filters them.
- Do not open the entire `40400:40405` range or copy all development mappings to a public host.

## Next Steps

<CardGrid columns="2">
<DocCard title="Run an Observer" href="/nodes/observer/">Follow TestNet and read chain data</DocCard>
<DocCard title="Run a Validator" href="/nodes/validator/">Create the key, start the node, fund it and submit the bond</DocCard>
<DocCard title="Set Up a Private Shard" href="/nodes/private-shard/">Run a node with your own genesis</DocCard>
<DocCard title="Container Images" href="/reference/container-images/">Tags and digests of the published images</DocCard>
</CardGrid>
