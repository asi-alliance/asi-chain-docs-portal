# Node Image

Use this guide to choose a build, verify the download and check the node's runtime settings.

## Select the Image

ASI:Chain Public Testnet uses the [ECR Public image](https://gallery.ecr.aws/l2u2v4a8/asi-chain/node-rust) below. We recommend this build for **[external Testnet validators](/nodes/validator/)** and [new observers](/nodes/observer/). The [private shard guide](/nodes/private-shard/) uses the same image.

| Build | Value |
|---|---|
| Public Testnet pre-release | [`v0.4.46-testnet.20261230-e76231e`](https://github.com/asi-alliance/asi-chain-rust-node/releases/tag/v0.4.46-testnet.20261230-e76231e) |
| Image with fixed tag | `public.ecr.aws/l2u2v4a8/asi-chain/node-rust:0.4.46-pr11.20261230-e76231e82a3e` |
| Manifest digest | `sha256:2a7b1ae29c8edf6fd90e41583a581fd95eee53d10da7827b83d238432365b11a` |
| Source commit | [`e76231e82a3ebdf198acd173d4c500a47cd3fc8a`](https://github.com/asi-alliance/asi-chain-rust-node/commit/e76231e82a3ebdf198acd173d4c500a47cd3fc8a) |
| Platform | `linux/amd64` |

### Pull and Verify

The examples [pin the image by digest](https://docs.docker.com/reference/cli/docker/image/pull/#pull-an-image-by-digest-immutable-identifier) so every operator gets the same build. Keep `--platform linux/amd64` on ARM hosts and make sure Docker can emulate that platform.

```bash
NODE_IMAGE='public.ecr.aws/l2u2v4a8/asi-chain/node-rust@sha256:2a7b1ae29c8edf6fd90e41583a581fd95eee53d10da7827b83d238432365b11a'
docker pull --platform linux/amd64 "$NODE_IMAGE"
docker image inspect "$NODE_IMAGE" --format '{{index .Config.Labels "org.opencontainers.image.revision"}}'
```

Check that the digest from `docker pull` and the commit from `docker image inspect` match the table before starting the node. Avoid `dev` and `latest` when joining Testnet.

To check the binary and its options offline, run these commands.

```bash
docker run --rm --platform linux/amd64 --network none "$NODE_IMAGE" --version
docker run --rm --platform linux/amd64 --network none "$NODE_IMAGE" run --help
```

### Existing Nodes

Pulling the image leaves running containers unchanged. Follow the [validator upgrade steps](/nodes/validator/#upgrade-an-existing-validator) or the [observer instructions](/nodes/observer/#manage-the-node) for your role.

If you use a custom configuration, remove the obsolete `casper.enable-cold-gc-bookkeeping` setting. Start with `casper.enable-cold-gc-sweep = false`. With history pruning enabled, a sweep can delete unreachable data on the first pass. Review [cold store pruning](https://github.com/asi-alliance/asi-chain-rust-node/blob/e76231e82a3ebdf198acd173d4c500a47cd3fc8a/docs/node/README.md#cold-store-pruning) before enabling deletion.

## Runtime and Configuration

::: details Runtime details

The [node Dockerfile](https://github.com/asi-alliance/asi-chain-rust-node/blob/e76231e82a3ebdf198acd173d4c500a47cd3fc8a/node/Dockerfile) and [entrypoint](https://github.com/asi-alliance/asi-chain-rust-node/blob/e76231e82a3ebdf198acd173d4c500a47cd3fc8a/node/docker-entrypoint-rust.sh) define the following settings.

| Item | Value |
|---|---|
| Node binary | `/opt/docker/bin/node` |
| Deploy Queue binary | `/opt/docker/bin/deploy-queue` (run separately) |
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

The built-in defaults are in [defaults.conf](https://github.com/asi-alliance/asi-chain-rust-node/blob/e76231e82a3ebdf198acd173d4c500a47cd3fc8a/node/src/main/resources/defaults.conf).

- The node reads `/var/lib/rnode/f1r3fly.conf` when it exists.
- `run --config-file /path/to/node.conf` selects a file explicitly and takes priority.

The upstream [shard overrides](https://github.com/asi-alliance/asi-chain-rust-node/blob/e76231e82a3ebdf198acd173d4c500a47cd3fc8a/docker/conf/default.conf) show the structure. Do not use the development keys in `docker/certs` and the genesis files in `docker/genesis` to join another network.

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
