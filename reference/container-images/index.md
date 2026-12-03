# Container Images

Look up the published ASI:Chain container images, the tag to pull for each and the source repository.

The namespace is `public.ecr.aws/l2u2v4a8/asi-chain/`, and all listed images are `linux/amd64`. Repository paths below are relative to it.

## Published Images

| Component | Image | Tag | Source |
|---|---|---|---|
| Node | `node-rust` | the build of TestNet, see below | [asi-chain-rust-node](https://github.com/asi-alliance/asi-chain-rust-node/tree/dev) |
| Indexer | `indexer` | `dev` | [asi-chain-indexer](https://github.com/asi-alliance/asi-chain-indexer/tree/dev) |
| Explorer frontend | `explorer` | `dev` | [asi-chain-explorer](https://github.com/asi-alliance/asi-chain-explorer/tree/dev) |
| Wallet frontend | `wallet` | `pre-dev` | [asi-chain-wallet](https://github.com/asi-alliance/asi-chain-wallet/tree/dev) |
| Faucet frontend | `faucet` | `dev` | [asi-chain-faucet](https://github.com/asi-alliance/asi-chain-faucet/tree/dev) |
| Faucet API | `faucet-api` | `dev` | [asi-chain-faucet](https://github.com/asi-alliance/asi-chain-faucet/tree/dev) |
| Wallet CLI | `wallet-cli` | `dev` | [asi-chain-wallet-cli](https://github.com/asi-alliance/asi-chain-wallet-cli/tree/dev) |
| ASI client | `client` | `dev` | [asi-chain-client](https://github.com/asi-alliance/asi-chain-client/tree/rust-dev) |

The `dev` and `pre-dev` tags move with every build. The Source column shows where to find the code, and the `org.opencontainers.image.source` and `org.opencontainers.image.revision` labels of an image give the exact repository and commit of that build. The ECR Public gallery at [gallery.ecr.aws/l2u2v4a8](https://gallery.ecr.aws/l2u2v4a8) shows all tags of every image.

## Node Build of TestNet

An observer built from an older revision can reject the blocks of TestNet, and no general tag of `node-rust` points to the build of the network. The node of TestNet reports its image tag in the `version.node` field of `/api/status`, and this command builds the image name from it:

```bash
NODE_TAG="$(curl -s https://rpc.testnet.asichain.io/api/status | jq -r .version.node | sed -E 's/.*\(([^)]+)\)/\1/')"
NODE_IMAGE="public.ecr.aws/l2u2v4a8/asi-chain/node-rust:$NODE_TAG"
echo "$NODE_IMAGE"
```

To run the node, follow [Run an Observer](/nodes/observer/).

## Pull and Inspect

For example, pull the indexer image:

```bash
IMAGE=public.ecr.aws/l2u2v4a8/asi-chain/indexer:dev
docker pull --platform linux/amd64 "$IMAGE"
docker image inspect "$IMAGE" --format '{{json .Config.Labels}}'
```

Anonymous pulls do not require AWS credentials. The source and revision labels show which commit the image was built from. To pin a deployment to one build, read its digest from `docker image inspect "$IMAGE"` under `RepoDigests` and use `image@sha256:...` in your own manifest.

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
- `REACT_APP_RCHAIN_NODE_URL` is accepted by the explorer, but no page of this explorer image calls the node, so the variable can stay unset.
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
  <DocCard title="Node Image" href="/nodes/image/">How to run the node image</DocCard>
  <DocCard title="Useful Links" href="/reference/links/">Applications, packages and source repositories</DocCard>
</CardGrid>
