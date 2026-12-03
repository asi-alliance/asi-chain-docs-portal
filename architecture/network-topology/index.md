# Network Topology

Learn which role each node and service plays, which ports a node listens on by default and which of them to open in a firewall. TestNet addresses are on [Network Endpoints](/reference/endpoints/).

## Roles

| Role | Responsibility |
|---|---|
| [Bootstrap](/reference/glossary/#bootstrap-uri) peer | First contact for a joining node. Whether it takes part in the genesis ceremony depends on its configuration |
| Validator | Proposes blocks according to its bonded stake and shard admission |
| Read-only node ([observer](/reference/glossary/#observer)) | Follows chain state and serves queries without proposing blocks |
| [Indexer](/reference/glossary/#indexer) | Reads node APIs and stores derived chain data in PostgreSQL |
| [Hasura](/reference/glossary/#hasura) | Exposes approved database data through [GraphQL](/reference/glossary/#graphql) |
| Applications | Wallet, SDK, Wallet CLI and [faucet](/reference/glossary/#faucet) send requests to a node API. The wallet and SDK read history through GraphQL |

The Wallet CLI uses GraphQL only for `history` and `export`.

A bootstrap peer is not automatically a bonded validator. After the first connection every node talks to its peers through discovery, so the bootstrap peer is not a hub for traffic.

<Diagram name="network-topology" caption="Clients call a node on its API ports (40403 HTTP and 40401 gRPC by default), nodes reach each other on 40400 and 40404, and the indexer feeds Hasura through PostgreSQL." />

Applications and the indexer can talk to any node that exposes the API ports, including a read-only node. Balance queries (`/api/explore-deploy`) are accepted only by a read-only node or by a validator started with `--dev-mode`.

## Ports and Access

| Port | Protocol | Purpose | Access |
|---|---|---|---|
| 40400 | TCP | P2P transport between nodes | Open to peers |
| 40401 | TCP, gRPC | External API, Deploy service | Public behind a network ACL |
| 40402 | TCP, gRPC | Internal API: Repl, Deploy, Propose, Lsp | Private |
| 40403 | TCP, HTTP | Public HTTP API: `/api/*` including deploy submission, `/status`, `/metrics` | Public behind a gateway or ACL |
| 40404 | TCP, gRPC | Peer discovery ([Kademlia](/reference/glossary/#kademlia)) | Open to peers |
| 40405 | TCP, HTTP | Admin HTTP API, for example `/api/propose` | Private |

These are the Rust node defaults. Container ports and host mappings differ between setups, and [Node Image](/nodes/image/#default-container-ports) lists the container side.

::: warning API Listeners Are Not Local
All API listeners bind to `0.0.0.0` by default (`api-server.host`), so the node does not keep 40402 or 40405 local by itself.

Restrict them with a firewall or by setting `api-server.host`. The `/metrics` route is registered on the public HTTP router, so it is reachable on 40403. A public gateway in front of the node should pass only the routes you intend to publish.
:::

## Firewall

These commands use `ufw` on Ubuntu and need sudo. A node that other nodes must reach needs inbound P2P and discovery:

```bash
sudo ufw allow 40400/tcp
sudo ufw allow 40404/tcp
```

::: warning Discovery Uses TCP
The node's discovery client opens a gRPC channel to `http://<host>:<discovery port>`, even though the field in the peer record is called `udp_port`. Allowing `40404/udp` does nothing for discovery.
:::

Open the API ports only when the node serves public clients, and prefer a gateway or an ACL over a bare rule:

```bash
sudo ufw allow 40403/tcp
```

Check the rules with `sudo ufw status`. Ports 40400/tcp and 40404/tcp must be listed as ALLOW.

## Next Steps

<CardGrid columns="2">
<DocCard title="Node Image" href="/nodes/image/">Container ports, defaults and access boundaries</DocCard>
<DocCard title="Run a Validator" href="/nodes/validator/">Create the key, start the node, fund it and submit the bond</DocCard>
</CardGrid>
