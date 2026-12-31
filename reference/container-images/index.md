# Container Images

Look up the published ASI:Chain container images, the tag to pull for each, the source repository and the variables that the frontend and faucet images read at startup.

The namespace is `public.ecr.aws/l2u2v4a8/asi-chain/`, and all listed images are `linux/amd64`. Repository paths below are relative to it.

## Published Images

| Component | Image | Tag | Source |
|---|---|---|---|
| Node and Deploy Queue | [`node-rust`](https://gallery.ecr.aws/l2u2v4a8/asi-chain/node-rust) | `0.4.46-pr11.20261230-e76231e82a3e` | [asi-chain-rust-node at `e76231e82a3e`](https://github.com/asi-alliance/asi-chain-rust-node/tree/e76231e82a3ebdf198acd173d4c500a47cd3fc8a) |
| Indexer | `indexer` | `dev` | [asi-chain-indexer](https://github.com/asi-alliance/asi-chain-indexer/tree/dev) |
| Explorer frontend | `explorer` | `dev` | [asi-chain-explorer](https://github.com/asi-alliance/asi-chain-explorer/tree/dev) |
| Wallet frontend | `wallet` | `pre-dev` | [asi-chain-wallet](https://github.com/asi-alliance/asi-chain-wallet/tree/dev) |
| Faucet frontend | `faucet` | `dev` | [asi-chain-faucet](https://github.com/asi-alliance/asi-chain-faucet/tree/dev) |
| Faucet API | `faucet-api` | `dev` | [asi-chain-faucet](https://github.com/asi-alliance/asi-chain-faucet/tree/dev) |
| Wallet CLI | `wallet-cli` | `dev` | [asi-chain-wallet-cli](https://github.com/asi-alliance/asi-chain-wallet-cli/tree/dev) |
| ASI client | `client` | `dev` | [asi-chain-client](https://github.com/asi-alliance/asi-chain-client/tree/rust-dev) |

The `dev` and `pre-dev` tags move with every build. The node guides use the ASI client with the tag `0.3.2-rust-dev.20261210-e1c8c65c79f1`.

The Source column shows where to find the code. The `org.opencontainers.image.source` and `org.opencontainers.image.revision` labels of an image give the exact repository and commit of that build.

The ECR Public gallery at [gallery.ecr.aws/l2u2v4a8](https://gallery.ecr.aws/l2u2v4a8) shows all tags of every image.

## Node Build of Testnet

We recommend the [Public Testnet pre-release](https://github.com/asi-alliance/asi-chain-rust-node/releases/tag/v0.4.46-testnet.20261230-e76231e) for [external Testnet validators](/nodes/validator/) and [new observers](/nodes/observer/). The image includes both the Rust node and the Deploy Queue. [Select the Image](/nodes/image/#select-the-image) gives the manifest digest, source revision and Docker commands to verify the build.

## Pull and Inspect

For example, pull the indexer image:

```bash
IMAGE=public.ecr.aws/l2u2v4a8/asi-chain/indexer:dev
docker pull --platform linux/amd64 "$IMAGE"
docker image inspect "$IMAGE" --format '{{json .Config.Labels}}'
```

Anonymous pulls do not require AWS credentials. The source and revision labels show which commit the image was built from. To pin a deployment to one build, read its digest from the `RepoDigests` field in the output of `docker image inspect` and use `image@sha256:...` in your own manifest.

## Runtime Configuration

| Artifact | How It Runs |
|---|---|
| Node | Rust binary, role-specific configuration, persistent state and private TLS and signing inputs. See [node image](/nodes/image/) |
| Indexer | `NODE_HOST`, `GRPC_PORT`, `HTTP_PORT` and the database settings. Without them the indexer connects to `localhost`. It serves its status on port `9090`. PostgreSQL and Hasura are separate services |
| Explorer and wallet frontends | nginx on container port `8080`, public runtime endpoint URLs and no browser-visible admin secrets |
| Faucet frontend | nginx on container port `8080`. `VITE_BASE_URL` points to the faucet API and is required |
| Faucet API | `/app/asi-faucet`, HTTP `8000` by default, the variables listed below and a protected funding key |
| Wallet CLI and ASI client | Command-line tools without a resident listener. Append commands to their image entrypoints |

### Frontend URL Variables

| Image | Required Public Runtime Values |
|---|---|
| Explorer | `REACT_APP_GRAPHQL_URL` (HTTP/S, including `/v1/graphql`), `REACT_APP_GRAPHQL_WS_URL` (WS/S, including `/v1/graphql`) |
| Wallet | `WALLET_VALIDATOR_URL`, `WALLET_OBSERVER_URL`, `WALLET_INDEXER_URL` |
| Faucet frontend | `VITE_BASE_URL` (faucet API base URL) |

The other variables behave as follows:

- `REACT_APP_EXPLORER_URL` and `REACT_APP_FAUCET_URL` add optional public links to the wallet.
- `INDEXER_STATUS_URL` is the indexer status endpoint that the explorer proxies to `/api/indexer/status`. It must be an HTTP or HTTPS URL that ends in `/status`. The default is `http://host.docker.internal:9090/status`, and without a reachable indexer the status page of the explorer is unavailable.
- `REACT_APP_INDEXER_API_URL` is `/api/indexer` by default.
- `REACT_APP_HASURA_ADMIN_SECRET` and `REACT_APP_AUTH_TOKEN` do not reach the browser, because the explorer sends no admin secret or bearer token. Configure restricted Hasura permissions or a server-side gateway instead.

The frontend images substitute endpoint URLs at startup. Supply the image-specific public URL variables, permit their startup write paths, and recreate containers when changing endpoints. The Dockerfiles in the source repositories can differ from these published images, so inspect the artifact before you rely on its runtime configuration.

### Faucet API Variables

| Variable | Meaning |
|---|---|
| `PRIVATE_KEY` | Funding key of the faucet. Without it the process exits with `PRIVATE_KEY environment variable is required` |
| `NODE_HOSTS`, `NODE_GRPC_PORTS`, `NODE_HTTP_PORTS` | Nodes that receive the transfers, as lists of equal length |
| `OBSERVER_HOST`, `OBSERVER_GRPC_PORT`, `OBSERVER_HTTP_PORT` | Read-only node that answers balance queries |
| `FAUCET_TOKEN_DECIMALS` | Decimal places of the token, from 0 to 18. Set `18` for ASI |
| `FAUCET_AMOUNT` | Amount of one payout in whole ASI, for example `100` for 100 ASI |
| `FAUCET_MAX_BALANCE` | Eligibility limit in whole ASI. A request is refused when the balance of the address is equal to or above it |

`GET /config` of the faucet API returns the values that the process uses.

## Next Steps

<CardGrid columns="2">
  <DocCard title="Node Image" href="/nodes/image/">Image selection, ports and configuration flags</DocCard>
  <DocCard title="Useful Links" href="/reference/links/">Applications, packages and source repositories</DocCard>
</CardGrid>
