# Node Image

Select the node image and look up its settings and default ports. The image runs an [observer](/nodes/observer/) or a [validator](/nodes/validator/) of ASI:Chain Testnet, or a node of your own [private shard](/nodes/private-shard/).

## Select the Image

A node that joins Testnet must run the same build as the network, because other builds can reject its blocks. The tags of `node-rust` hold the build date and the source commit, and no general tag points to the build of Testnet. The build of Testnet is published as a node release on GitHub, [v0.4.46-testnet.20261204-ae0a739](https://github.com/asi-alliance/asi-chain-rust-node/releases/tag/v0.4.46-testnet.20261204-ae0a739), with the image and its digest. The guides on this site use the image of that release. Its tag contains `dev` because the release is cut from the `dev` branch of the node, and it is the build that Testnet runs. The commands need only Docker.

```bash
NODE_IMAGE='public.ecr.aws/l2u2v4a8/asi-chain/node-rust:0.4.46-dev.20261204-ae0a739fa34e'
docker pull --platform linux/amd64 "$NODE_IMAGE"
docker image inspect "$NODE_IMAGE" --format '{{index .RepoDigests 0}}'
docker image inspect "$NODE_IMAGE" --format '{{json .Config.Labels}}'
docker run --rm --platform linux/amd64 --network none "$NODE_IMAGE" --version
docker run --rm --platform linux/amd64 --network none "$NODE_IMAGE" run --help
```

The image is published under `public.ecr.aws/l2u2v4a8/asi-chain/node-rust`, and the [catalog](/reference/container-images/) lists the images of the other components. A node that is already running does not change when a new build appears. Remove the container and start it again with the image of the new Testnet release.

The first `docker image inspect` prints the digest, which must match the digest in the release. The second prints the labels, and `--version` prints the node version. None of the commands starts a network. The `org.opencontainers.image.revision` label holds the source commit. The image is published for `linux/amd64` only, so keep `--platform` on Apple silicon and other ARM hosts.

## Runtime and Configuration

::: details Runtime details

The [Dockerfile](https://github.com/asi-alliance/asi-chain-rust-node/blob/v0.4.46-testnet.20261204-ae0a739/node/Dockerfile) and [entrypoint](https://github.com/asi-alliance/asi-chain-rust-node/blob/v0.4.46-testnet.20261204-ae0a739/node/docker-entrypoint-rust.sh) define:

| Item | Value |
|---|---|
| Binary | `/opt/docker/bin/node` |
| Entrypoint | `/opt/docker/bin/docker-entrypoint.sh`, which adds `--profile=docker` |
| Default command | `run` |
| Runtime user | `daemon` (uid 1) |
| Docker data directory | `/var/lib/rnode/` |
| Healthcheck | `curl -fsS 127.0.0.1:40403/api/ready`, every 30 s, the first 120 s are a grace period |
| Configuration | Built-in defaults, then `/var/lib/rnode/f1r3fly.conf` if it exists, then command-line flags |

The entrypoint always adds `--profile=docker`, so do not pass `--profile` yourself.

A second `--profile` after `run` fails with the first error below, and before `run` with the second:

```text
unexpected argument '--profile' found
the argument '--profile <PROFILE>' cannot be used multiple times
```

The built-in defaults are in [defaults.conf](https://github.com/asi-alliance/asi-chain-rust-node/blob/v0.4.46-testnet.20261204-ae0a739/node/src/main/resources/defaults.conf).

- The node reads `/var/lib/rnode/f1r3fly.conf` when it exists.
- `run --config-file /path/to/node.conf` selects a file explicitly and takes priority.

The upstream [shard overrides](https://github.com/asi-alliance/asi-chain-rust-node/blob/v0.4.46-testnet.20261204-ae0a739/docker/conf/default.conf) show the structure. Do not use the development keys in `docker/certs` and the genesis files in `docker/genesis` to join another network.

:::

## Network Settings

- `--network-id` sets the network ID. The default is `testnet`, and Testnet uses `ASItestnet`. All nodes of a network must use the same value, or connections close with `Wrong network id` and the node gets no peers.
- `--host` sets the public address that other nodes use to reach this one. By default the node guesses it from its public IP. A wrong address leaves `peers` at 0.
- `--bootstrap` takes the peer's full URI, `rnode://<node-id>@<host>?protocol=<protocol-port>&discovery=<discovery-port>`, and has no default. The peer reports this URI in the `address` field of its `GET /api/status`. For Testnet, copy the Bootstrap URI from [Network Endpoints](/reference/endpoints/#network-settings).
- `--shard-name` sets the shard name, `root` by default.
- `--native-token-name`, `--native-token-symbol` and `--native-token-decimals` set the native token. They are fixed at genesis, and a node restarted with other values stops. For ASI pass these values on every node of the shard:

  ```text
  --native-token-name ASI --native-token-symbol ASI --native-token-decimals 18
  ```

- `--allow-private-addresses` lets the node connect to peers at container or private addresses.
- `--no-upnp` turns off automatic port forwarding, for example when you forward ports by hand.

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

On Testnet open `40400` and `40404` to the internet and publish `40403` on `127.0.0.1` only, as the [Run an Observer](/nodes/observer/) and [Run a Validator](/nodes/validator/) guides do. Do not open the whole `40400:40405` range or copy all development mappings to a public host. Port `40403` serves all enabled API routes, so put a gateway in front of it if programs on other machines need it.

## Next Steps

<CardGrid columns="2">
<DocCard title="Run an Observer" href="/nodes/observer/">Follow Testnet and read chain data</DocCard>
<DocCard title="Run a Validator" href="/nodes/validator/">Create the key, start the node and bond the validator with ASI from the faucet</DocCard>
<DocCard title="Set Up a Private Shard" href="/nodes/private-shard/">Start your own test network on one machine, not connected to Testnet</DocCard>
<DocCard title="Container Images" href="/reference/container-images/">The published images and where to find their tags</DocCard>
</CardGrid>
