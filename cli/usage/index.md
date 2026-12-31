# Wallet CLI

The Wallet CLI creates wallets, shows balances, sends tokens and exports the deploy history from a terminal. It talks to a Rust node, so you set the node addresses in a `.env` file first. Run it from the published image or build it from source.

## Published Image

This guide uses [Wallet CLI v0.2.1](https://github.com/asi-alliance/asi-chain-wallet-cli/releases/tag/v0.2.1) from [ECR Public](https://gallery.ecr.aws/l2u2v4a8/asi-chain/wallet-cli). Compare the digest printed by `docker pull` with the [release digest](/reference/container-images/#application-images). The `client` image in the node guides is a separate tool for node operators.

Pull the image, then check the CLI help offline.

```bash
WALLET_IMAGE=public.ecr.aws/l2u2v4a8/asi-chain/wallet-cli:v0.2.1
docker pull --platform linux/amd64 "$WALLET_IMAGE"
docker run --rm --platform linux/amd64 --network none "$WALLET_IMAGE" --help
docker run --rm --platform linux/amd64 --network none "$WALLET_IMAGE" send --help
```

## Configuration

The CLI works with the HTTP and gRPC API of a Rust node, such as one started from the [node image](/nodes/image/) or a [private shard](/nodes/private-shard/).

Create a private `.env` file in your working directory. Use the block from [Testnet](#testnet) or [Private Shard](#private-shard) below. The CLI has no default node addresses, and every command, including `create`, stops at startup if these four values are missing:

- `VALIDATOR_GRPC_URL`, the gRPC endpoint of a [validator](/reference/glossary/#validator), which `send` uses to submit the [deploy](/reference/glossary/#deploy).
- `VALIDATOR_HTTP_URL`, the HTTP endpoint of the same validator.
- `OBSERVER_HTTP_URL`, the HTTP endpoint of a read-only node ([observer](/reference/glossary/#observer)). `balance` queries it, and `send` uses it to confirm finalization. A Rust validator answers balance queries with `HTTP 400 (readonly_node_required)`.
- `OUTPUT_DIR`, the directory with `wallet_info.json`.

If a validator address is missing, the CLI prints `Error loading configuration: VALIDATOR_HOST is not set`. The message names `VALIDATOR_HOST` even if you use `VALIDATOR_GRPC_URL`. A missing observer address is reported as `OBSERVER_HOST`. The CLI reads `.env` from the directory where you run it.

Instead of a URL you can set a host and a port:

- `VALIDATOR_HOST` with `VALIDATOR_GRPC_PORT` and `VALIDATOR_HTTP_PORT`
- `OBSERVER_HOST` with `OBSERVER_HTTP_PORT`

```env [.env]
VALIDATOR_GRPC_URL=http://<validator-host>:<grpc-port>
VALIDATOR_HTTP_URL=http://<validator-host>:<http-port>
OBSERVER_HTTP_URL=http://<read-only-node-host>:<http-port>
OUTPUT_DIR=./credentials
EXPECTED_TOKEN_SYMBOL=ASI
DEPLOY_MAX_WAIT_SECONDS=480
DEPLOY_CHECK_INTERVAL_SECONDS=5
NODE_CONNECT_TIMEOUT_SECONDS=10
NODE_TIMEOUT_SECONDS=30
GRAPHQL_URL=
GRAPHQL_TIMEOUT_SECONDS=30
```

The values after `OUTPUT_DIR` are the defaults.

- `DEPLOY_MAX_WAIT_SECONDS` is how long `send` waits for finalization.
- `DEPLOY_CHECK_INTERVAL_SECONDS` is the pause between checks. It must not exceed the wait.
- The timeouts and both deploy values must be positive integers.

With a value that breaks these rules, the CLI stops at startup before it sends anything.

`send` submits through the external gRPC port of a validator (`40401` by default). Open it only to the clients that need it.

The HTTP ports are mapped separately from the gRPC port. HTTPS URLs use TLS, and `NODE_CA_CERT` points to a private CA certificate.

`GRAPHQL_URL` is needed only by `history` and `export`. It is the GraphQL [indexer](/reference/glossary/#indexer) that serves transaction history. The CLI opens it as a GraphQL WebSocket, so it must start with `ws://` or `wss://`, and the endpoint has to accept the `graphql-ws` protocol.

With an `https://` URL both commands end with `Failed to connect to WebSocket`. Do not use a URL that carries an admin secret.

`GRAPHQL_TIMEOUT_SECONDS` must be a positive number of seconds. It limits the WebSocket connection and its acknowledgement for both commands, and for `export` also the whole query until it completes.

It does not limit a `history` session after the connection is up, because `history` keeps running to show new deploys.

If the endpoint reports an error, sends an invalid response or closes early, `export` exits with an error and writes no file. Without `GRAPHQL_URL` both commands stop with `GRAPHQL_URL is required for history/export`.

### Testnet

On ASI:Chain Testnet, `create`, `balance`, `history` and `export` work from any machine. Get ASI for the wallet address from the [faucet](/faucet/usage/) first. `balance` reads the public observer API and prints the balance in [atomic units](/reference/glossary/#atomic-units), which the CLI calls `dust`, and in ASI.

`VALIDATOR_GRPC_URL` must hold a valid URL, but `balance` does not connect to it, so the placeholder `http://validator.example:40401` is enough. Testnet validators do not open gRPC to outside clients, so `send` works only on a [private shard](#private-shard).

```env [.env]
VALIDATOR_GRPC_URL=http://validator.example:40401
VALIDATOR_HTTP_URL=https://rpc.testnet.asichain.io/validator
OBSERVER_HTTP_URL=https://rpc.testnet.asichain.io
OUTPUT_DIR=./credentials
EXPECTED_TOKEN_SYMBOL=ASI
SHARD_ID=testnet
GRAPHQL_URL=wss://explorer.testnet.asichain.io/v1/graphql
```

```text
Wallet balance: 100000000000000000000 dust
Native balance: 100 ASI
```

To try `send`, use a [private shard](#private-shard). You can also see the transfer history of an address in the [explorer](/explorer/usage/#wallet-address).

### Private Shard

To try `balance` and `send` on the shard from [Set Up a Private Shard](/nodes/private-shard/), start its validator and its read-only node. Then add `--network shard-net` to the `docker run` command from [Run the Image](#run-the-image). The names below are the ones from that page: network `shard-net`, validator `my-shard`, read-only node `my-shard-obs`. Use them in `.env`:

```env [.env]
VALIDATOR_GRPC_URL=http://my-shard:40401
VALIDATOR_HTTP_URL=http://my-shard:40403
OBSERVER_HTTP_URL=http://my-shard-obs:40403
OUTPUT_DIR=./credentials
EXPECTED_TOKEN_SYMBOL=ASI
SHARD_ID=my-shard
```

`SHARD_ID` must match `--shard-name`. `balance` stops with `Wrong native token: expected <EXPECTED_TOKEN_SYMBOL>, node reports <symbol>` when the symbol that the node reports differs from `EXPECTED_TOKEN_SYMBOL`.

## Run the Image

The image reads its settings from the environment and keeps wallet files and exports in directories under `/app`. Pass the `.env` file from [Configuration](#configuration) with `--env-file` and mount the directories as volumes:

```bash
WALLET_IMAGE=public.ecr.aws/l2u2v4a8/asi-chain/wallet-cli:v0.2.1
mkdir -p credentials exports
sudo chown 10001:10001 credentials exports
docker run --rm --platform linux/amd64 \
  --env-file .env \
  -v "$PWD/credentials:/app/credentials" \
  -v "$PWD/exports:/app/exports" \
  "$WALLET_IMAGE" create --save
```

The working directory of the image is `/app`, so the default `OUTPUT_DIR=./credentials` puts the wallet file into `credentials/wallet_info.json` on the host.

The output ends with the wallet address. Copy it to the [faucet](/faucet/usage/) to get Testnet ASI. The private key is printed with it, so store it before you close the terminal:

```text
✔ Wallet created successfully!
Private key: <private-key>
Public key: <public-key>
Address: <address>

Wallet info saved to: <path>
```

Replace `create --save` with another command to run it. Keep the same two volumes so the commands find the wallet file and write exports to `exports/`:

- `balance`
- `send`
- `history`
- `export`

The container runs as UID `10001`, and the `chown` makes both directories writable for it. Without the `chown`, `create --save` cannot write the wallet file on a Linux host. Inside a container `127.0.0.1` is the container itself, so `.env` needs an address that the container can reach, not the host loopback.

## Build from Source

Skip this section if you use the published image. The steps below build the same [`v0.2.1` source tag](https://github.com/asi-alliance/asi-chain-wallet-cli/tree/v0.2.1) as the image.

<Steps>

### Install the Build Tools

On Debian or Ubuntu:

```bash
sudo apt-get update
sudo apt-get install -y git curl ca-certificates build-essential cmake libclang-dev \
  libprotobuf-dev libssl-dev perl pkg-config protobuf-compiler
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal --default-toolchain none
. "$HOME/.cargo/env"
```

The repository pins a nightly Rust toolchain in `rust-toolchain.toml`, and `rustup` installs it on the first `cargo build`.

### Clone and Build

```bash
git clone --branch v0.2.1 --single-branch https://github.com/asi-alliance/asi-chain-wallet-cli.git
cd asi-chain-wallet-cli
cargo build --release --locked
```

The build downloads its dependencies from crates.io and GitHub and takes several minutes. The binary appears at `target/release/asi-chain-wallet-cli`.

</Steps>

## Commands

Run these from the source directory after a build. With the image, replace `./target/release/asi-chain-wallet-cli` with the `docker run` command from [Run the Image](#run-the-image) and keep the arguments.

`history` and `export` also need `GRAPHQL_URL` from [Configuration](#configuration).

```bash
./target/release/asi-chain-wallet-cli --help
./target/release/asi-chain-wallet-cli create --save
./target/release/asi-chain-wallet-cli balance
./target/release/asi-chain-wallet-cli history --limit 10
./target/release/asi-chain-wallet-cli export --format json --limit 10
```

`history` prints the last deploys of the wallet address (`--limit <n>`, default 10) and keeps running to show new ones. Stop it with Ctrl+C.

`export` takes `--format json` (default) or `--format csv`, `--output <path>` and `--limit <n>` (default 100). Without `--output` it writes `exports/<timestamp>.json` or `.csv`.

`create --save` prints the private key and writes the wallet credentials to a file under `OUTPUT_DIR`. Protect both the printed output and the file. On Unix the file is created with owner-only permissions.

`create --save` does not replace an existing `wallet_info.json` and stops with `Could not save a new wallet`, so choose another `OUTPUT_DIR` for a second wallet.

`send` requires a complete wallet file whose private key, public key and address match. Otherwise it stops with one of these errors:

- `Wallet private key does not match its public key`
- `Wallet public key does not match its address`

`balance`, `history` and `export` only need a matching `public_key` and `address`, so a watch-only `wallet_info.json` without `private_key` is enough for them.

`--amount` takes an integer greater than zero in atomic units (`dust`). ASI has 18 decimal places, so 1 ASI is `1000000000000000000`. See [Token Amounts](/reference/token-amounts/).

```bash
./target/release/asi-chain-wallet-cli send --to <RECIPIENT_ADDRESS> --amount <AMOUNT_IN_ATOMIC_UNITS>
```

| ASI Amount | Amount in Atomic Units (18 Decimals) |
|---|---|
| 0.5 | `500000000000000000` |
| 1 | `1000000000000000000` |
| 10 | `10000000000000000000` |

`send` checks the balance first and prints `Deploy ID: <id>` before it submits, so you have the ID even if the connection drops.

It reports `Transfer complete.` only after the deploy is finalized and the vault reports a successful transfer. The signed transfer expires 30 minutes after signing.

When the node refuses the deploy, the error starts with `Transfer not accepted for deploy <id>`. It may add `Retry after <n> s.` and one of these causes:

- `Cause: deployer_share`, the queue limit for your deployer is full. Only retry the same signed deploy, because running `send` again signs a new transfer.
- `Cause: validator`, the queue is full for that reason. Wait, then run `send` again, which signs with a current block height.
- `Cause: validator_idle`, `Cause: shard` and `Cause: storage` need the same action as `Cause: validator`: wait, then run `send` again.

If the validator explicitly refuses the deploy with `QueueFull` and gives no recognized cause, follow the CLI prompt to run `send` again at the current block height. If the request times out or the outcome is unknown, check the original deploy ID first. Each new `send` signs a separate transfer.

Use `--retry-deployer-share` to retry a `deployer_share` refusal automatically. If the validator supplies a retry time, the CLI waits and resends the same signed transfer once. If the transfer would expire before the wait ends, the CLI skips the retry and shows the original error. Other refusals are never retried automatically.

```bash
./target/release/asi-chain-wallet-cli send --to <RECIPIENT_ADDRESS> --amount <AMOUNT_IN_ATOMIC_UNITS> --retry-deployer-share
```

A deploy that fails after the queue accepted it ends with one of these errors:

- `Transfer failed for deploy <id>` means the deploy failed, expired or was rejected.
- `Transfer result unreadable for deploy <id>` means the deploy is finalized but its result cannot be read. Do not resubmit that deploy. Read its result by the deploy ID instead.
- `Transfer outcome unknown for deploy <id>` is the error for any other outcome, including a timeout. Keep the deploy ID and check the result before you send again.

## Next Steps

<CardGrid columns="2">
  <DocCard title="Network Endpoints" href="/reference/endpoints/">Testnet applications and network settings</DocCard>
  <DocCard title="Get Testnet ASI" href="/quick-start/get-asi/">Fund a wallet address from the faucet</DocCard>
  <DocCard title="Set Up a Private Shard" href="/nodes/private-shard/">Start a shard to try balance and send</DocCard>
  <DocCard title="Troubleshooting" href="/help/troubleshooting/">Find a symptom and work through its checks</DocCard>
</CardGrid>
