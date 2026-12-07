# Node Components

The maintained Rust source at [github.com/asi-alliance/asi-chain-rust-node](https://github.com/asi-alliance/asi-chain-rust-node/tree/dev) separates node services, consensus, contract execution, storage and networking into Rust crates.

← [Back to Component Diagrams](/architecture/component-diagrams/)

## Components

<Diagram name="node-components" caption="API calls enter the node crate, peer traffic goes through comm, and casper drives the Rholang interpreter and block storage." />

[Node Image](/nodes/image/) covers the runtime binary, the entrypoint, defaults, ports, access boundaries and the native-token flags.

## API

The HTTP API listens on port 40403.

- Most routes are under `/api`.
- `/status`, `/version` and `/metrics` (Prometheus metrics) sit at the root, as does the `/ws/events` WebSocket event stream.
- Swagger UI is at `/swagger-ui`.

These routes take `?view=full|summary`:

- the block routes: `/api/block/{hash}`, `/api/last-finalized-block` and the `/api/blocks` routes
- `/api/deploy/{deploy_id}`

Single-item routes default to `full`, list routes to `summary`.

| Endpoints | Purpose |
|---|---|
| `GET /api/status`<br>`GET /api/ready` | Node identity, sync state, `isReady`; readiness probe that returns 200 once the node is Running and 503 before that |
| `GET /api/prepare-deploy`<br>`POST /api/prepare-deploy` | Data needed to build a deploy |
| `POST /api/deploy` | Submit a signed deploy |
| `POST /api/explore-deploy`<br>`POST /api/explore-deploy-by-block-hash`<br>`POST /api/data-at-name-by-block-hash` | Read-only [Rholang](/reference/glossary/#rholang) execution and data reads |
| `GET /api/last-finalized-block`<br>`GET /api/block/{hash}`<br>`GET /api/blocks`<br>`GET /api/blocks/{start}/{end}`<br>`GET /api/blocks/{depth}` | Blocks |
| `GET /api/deploy/{deploy_id}`<br>`GET /api/is-finalized/{hash}`<br>`GET /api/deploy-finalization-status/{sig}`<br>`GET /api/pending-deploys` | Deploy status and finalization |
| `GET /api/balance/{address}`<br>`GET /api/registry/{uri}` | Balance and registry lookups |
| `GET /api/validators`<br>`GET /api/validator/{pubkey}`<br>`GET /api/bond-status/{pubkey}`<br>`GET /api/epoch`<br>`GET /api/epoch/rewards` | Validators, bonds and epochs |
| `POST /api/estimate-cost` | Cost estimate for a deploy |
| `/api/v1/*` | Versioned variants of the status, deploy, explore-deploy and block routes |

The node also listens on other ports:

- The admin HTTP API on port 40405 has `POST /api/propose` and the admin variants under `/api/v1`.
- The external gRPC server on 40401 serves only the Deploy service.
- The internal gRPC server on 40402 serves Repl, Deploy, Propose and Lsp.
- Peer transport uses port 40400 and discovery uses port 40404.

## Configuration

The node reads HOCON configuration files. The embedded `defaults.conf` is the base. A file at `<data-dir>/f1r3fly.conf`, or the path given with `--config-file`, overrides it, and command-line flags override both.

- `network-id` defaults to `testnet`, but Testnet uses `ASItestnet`. The value must be the same on every node of a network.
- The TLS key at `<data-dir>/node.key.pem` determines the node ID, so deleting the data directory gives the node a new identity.
- The heartbeat proposer is on by default and checks every 3 seconds.
- In Docker the data directory is `/var/lib/rnode`.

## Logs

The node logs through `tracing`. Three flags control it:

| Flag | Values |
|---|---|
| `--log-level <EXPR>` | An `EnvFilter` expression such as `info`; the `RUST_LOG` environment variable wins if set |
| `--log-format <FORMAT>` | `json` (default) or `pretty` |
| `--log-sink <SINK>` | `stdout` (default), `file` or `both`; the file is `<data-dir>/logs/node.log` |

With `--log-sink=stdout`, `docker logs` shows the output.
