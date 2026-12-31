# Container Images

For a Testnet node, use the [node and client builds](#node-build-of-testnet) below. For an application, choose a [published build](#application-images) and [pull it by digest](#pull-and-inspect).

## Published Images

On **December 31, 2026**, we checked each versioned tag against its manifest digest in [ECR Public](https://gallery.ecr.aws/l2u2v4a8) and matched the image revision to the linked source commit. All images below target `linux/amd64`. Prefix each repository name with `public.ecr.aws/l2u2v4a8/asi-chain/`.

### Testnet Node and Client {#node-build-of-testnet}

We recommend the [Public Testnet pre-release](https://github.com/asi-alliance/asi-chain-rust-node/releases/tag/v0.4.46-testnet.20261230-e76231e) for [external validators](/nodes/validator/) and [new observers](/nodes/observer/). The [node image](https://gallery.ecr.aws/l2u2v4a8/asi-chain/node-rust) includes Deploy Queue.

The [validator](/nodes/validator/#set-the-variables) and [private shard](/nodes/private-shard/#create-the-genesis-key) guides use [ASI Chain Client v0.3.3](https://github.com/asi-alliance/asi-chain-client/releases/tag/v0.3.3). The [client image on ECR Public](https://gallery.ecr.aws/l2u2v4a8/asi-chain/client) uses the full build tag shown below.

| Component | Tag and digest |
|---|---|
| Node and Deploy Queue<br>[`e76231e82a3e`](https://github.com/asi-alliance/asi-chain-rust-node/commit/e76231e82a3ebdf198acd173d4c500a47cd3fc8a) | `node-rust:0.4.46-pr11.20261230-e76231e82a3e`<br>`sha256:2a7b1ae29c8edf6fd90e41583a581fd95eee53d10da7827b83d238432365b11a` |
| ASI Chain Client<br>[`0c90f0b06db0`](https://github.com/asi-alliance/asi-chain-client/commit/0c90f0b06db0c796c87e30a2cb7cfc2b4956e0aa) | `client:0.3.3-rust-dev.20261226-0c90f0b06db0`<br>`sha256:f2e309937153017926288cdfd3de9b282bf1f6a0d14d2a355a3d304ade1e9336` |

[Select the Image](/nodes/image/#select-the-image) shows how to verify the node before starting it.

### Application Images

The [Wallet CLI guide](/cli/usage/) uses [Wallet CLI v0.2.1](https://github.com/asi-alliance/asi-chain-wallet-cli/releases/tag/v0.2.1). For [Faucet v0.3.0](https://github.com/asi-alliance/asi-chain-faucet/releases/tag/v0.3.0), use the frontend and API together. A public deployment may use a different build.

| Component | Tag and digest |
|---|---|
| Wallet CLI<br>[`edfc6789db2a`](https://github.com/asi-alliance/asi-chain-wallet-cli/commit/edfc6789db2acd856f5bf12111d63ea713eb4874) | `wallet-cli:v0.2.1`<br>`sha256:19f99f43ac69dc312b881b7c8919fa7b4b838247376bae81f7409701ff3e6365` |
| Faucet frontend<br>[`8577faa682c1`](https://github.com/asi-alliance/asi-chain-faucet/commit/8577faa682c107ff6a9febf929044753e976270a) | `faucet:v0.3.0`<br>`sha256:da6a2e54a962ab48461007dcd3fd125575ce98101b9c886c1d779a26c4369d08` |
| Faucet API<br>[`a424f69c1b9d`](https://github.com/asi-alliance/asi-chain-faucet/commit/a424f69c1b9da6334ab77c4bf209e6961f4d5e14) | `faucet-api:v0.3.0`<br>`sha256:ee02dd05b3c2b9143ae93b9ce307562f99e96161fefbe15c712f2b5c487cd3e6` |

The Faucet release reuses the frontend image from `8577faa682c1`. Its `web/` directory is identical to the one at the release commit `a424f69c1b9d`.

### Development and Candidate Images

| Component | Tag and digest |
|---|---|
| Rust Indexer<br>[`5ebc8b887d94`](https://github.com/asi-alliance/asi-chain-indexer/commit/5ebc8b887d947ad92e6443cb59cb2db361b1bd32) | `indexer:0.2.0-dev.20261230-5ebc8b887d94`<br>`sha256:3e30f7474ef9e251243bee92afe01715a7588964f71e1b2f379b08b616f5f5e2` |
| Explorer frontend<br>[`eb825f11e60c`](https://github.com/asi-alliance/asi-chain-explorer/commit/eb825f11e60c88cd930b4bd0a2892fb2ddc3b1ce) | `explorer:0.1.0-dev.20261227-eb825f11e60c`<br>`sha256:60958c7c6cddd0091aa4eed601d7edc6d9719c475606d6a3a09b4688a1dc69f3` |
| Wallet candidate<br>[`5e5752f47d96`](https://github.com/semyon-dev/asi-chain-wallet/commit/5e5752f47d96e527c221a251727a3d2d17348878) | `wallet:0.2.0-candidate-code-freeze.20261130-5e5752f47d96`<br>`sha256:aa3e41f57b0991edf2ca3818d4a0570f835684957be999f52bbce12a7e791ce0` |
| Wallet development build<br>[`c30891703efa`](https://github.com/asi-alliance/asi-chain-wallet/commit/c30891703efa272fe50f6a40bed8d2c8d0b533e7) | `wallet:0.3.0-dev.20261227-c30891703efa`<br>`sha256:6bf106021a418c0380b0e994489ac0fda03b4a2bb1aff7bf51bf259f6875546c` |
| Faucet frontend<br>[`8577faa682c1`](https://github.com/asi-alliance/asi-chain-faucet/commit/8577faa682c107ff6a9febf929044753e976270a) | `faucet:0.1.0-dev.20261215-8577faa682c1`<br>`sha256:da6a2e54a962ab48461007dcd3fd125575ce98101b9c886c1d779a26c4369d08` |
| Faucet API<br>[`50ed5157660c`](https://github.com/asi-alliance/asi-chain-faucet/commit/50ed5157660cdbdf6aa63582bfcc7ea49f4ec3ca) | `faucet-api:0.1.0-dev.20261231-50ed5157660c`<br>`sha256:f1848f9d2f0c0417b22ab2eae840efe5490afd82a1aadf2389fac583b68255a1` |
| Wallet CLI<br>[`19883143ac3c`](https://github.com/asi-alliance/asi-chain-wallet-cli/commit/19883143ac3c31bca997207d4abdfe0795824b33) | `wallet-cli:0.2.1-dev.20261231-19883143ac3c`<br>`sha256:82b1fede719f568299839c1f71add9c7e8de1ed0c226da55d72415582a7b255c` |

### Moving Tags

On the snapshot date, `client:dev` matched the **v0.3.3** image in [Testnet Node and Client](#node-build-of-testnet).

For Indexer, Explorer, both Faucet images and Wallet CLI, `dev` matched the development builds above. The Wallet CLI and Faucet API release images have different digests from their development builds.

The Wallet tag `pre-dev` matched the candidate from the linked fork. The Wallet development build comes from the ASI Alliance repository.

These tags can move. Use the digest to keep the same build across installations.

## Pull and Inspect

For example, pull the Rust Indexer by digest. Public pulls work without AWS credentials.

```bash
IMAGE='public.ecr.aws/l2u2v4a8/asi-chain/indexer@sha256:3e30f7474ef9e251243bee92afe01715a7588964f71e1b2f379b08b616f5f5e2'
docker pull --platform linux/amd64 "$IMAGE"
docker image inspect "$IMAGE" --format '{{index .Config.Labels "org.opencontainers.image.revision"}}'
```

Compare the digest printed by Docker with the Indexer row. The revision label should match the [full source commit](https://github.com/asi-alliance/asi-chain-indexer/commit/5ebc8b887d947ad92e6443cb59cb2db361b1bd32).

## Runtime Configuration

| Artifact | How It Runs |
|---|---|
| Node | Rust binary, role-specific configuration, persistent state and private TLS and signing inputs. See [node image](/nodes/image/) |
| Indexer | `NODE_HOST`, `GRPC_PORT`, `HTTP_PORT` and the database settings. Without them the indexer connects to `localhost`. It serves its status on port `9090`. PostgreSQL and Hasura are separate services |
| Explorer and wallet frontends | nginx on container port `8080`, public runtime endpoint URLs and no browser-visible admin secrets |
| Faucet frontend | The ECR image listens on port `8080`. Set `VITE_BASE_URL` at startup to an API URL the browser can reach |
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

The frontend images substitute endpoint URLs at startup. Supply the image-specific public URL variables, permit their startup write paths, and recreate containers when changing endpoints. If you build the [Faucet frontend from source](https://github.com/asi-alliance/asi-chain-faucet/blob/v0.3.0/web/Dockerfile), its Nginx proxy listens on port `80` and uses `FAUCET_API_ORIGIN` at startup.

### Faucet API Variables

| Variable | Meaning |
|---|---|
| `PRIVATE_KEY` | Funding key of the faucet. Without it the process exits with `PRIVATE_KEY environment variable is required` |
| `NODE_HOSTS`, `NODE_GRPC_PORTS`, `NODE_HTTP_PORTS` | Nodes that receive the transfers, as lists of equal length |
| `OBSERVER_HOST`, `OBSERVER_GRPC_PORT`, `OBSERVER_HTTP_PORT` | Read-only node that answers balance queries |
| `FAUCET_TOKEN_DECIMALS` | Decimal places of the token, from 0 to 18. Set `18` for ASI |
| `FAUCET_AMOUNT` | Amount of one payout in whole ASI, for example `100` for 100 ASI |
| `FAUCET_MAX_BALANCE` | Eligibility limit in whole ASI. A request is refused when the balance of the address is equal to or above it |

`GET /config` returns the token precision, payout amount, eligibility ceiling and policy. When upgrading the API, preserve the claim journal (`FAUCET_CLAIMS_DIR`) and its network identifier (`FAUCET_NETWORK_ID`). See the [Faucet API configuration guide](https://github.com/asi-alliance/asi-chain-faucet/blob/v0.3.0/server/CONFIGURATION.md).

## Next Steps

<CardGrid columns="2">
  <DocCard title="Node Image" href="/nodes/image/">Image selection, ports and configuration flags</DocCard>
  <DocCard title="Useful Links" href="/reference/links/">Applications, packages and source repositories</DocCard>
</CardGrid>
