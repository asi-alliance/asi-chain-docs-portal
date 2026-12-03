# Troubleshooting

Find your symptom below and work through its checks. For the wallet and the faucet, start with the first two sections. For a node, check the image build, the source revision, the configuration and the host port mappings first.

## Wallet Does Not Show the Balance

### Refresh and Look Up

The wallet is at [wallet.testnet.asichain.io](https://wallet.testnet.asichain.io). It asks for the wallet password to unlock, and again to sign a transaction when more than 15 minutes have passed since you unlocked it.

- Open **Accounts** and click **Refresh Balances**. The wallet also polls account data every 30 seconds.
- If you expect tokens from a faucet or a transfer, paste the deploy ID or your address into the search box of [explorer.testnet.asichain.io](https://explorer.testnet.asichain.io) before you assume that it failed. If the transaction is there and finalized, the balance appears after the next refresh. If it is not there after 15 minutes, request the tokens again.
- If the wallet cannot reach the network, open Network Settings. The built-in TestNet entry cannot be edited, and your own network is added with the Custom Network form described on [Custom Network Connection](/wallet/custom-network/).

See [ASI Wallet](/wallet/usage/) for the screens.

## Faucet and Transactions

### The Faucet Refuses My Address

Each request sends 100 ASI.

The faucet refuses an address when its balance is 20,000 ASI or more. The page then shows this message:

```text
Your balance must be below 20,000 ASI to claim tokens.
```

See [Faucet](/faucet/usage/) for how the page checks a request and what each status means. Do not send a second request until you have checked the first.

### A Transfer Failed

A transfer can fail for several reasons.

- The sender's balance does not cover the amount and the fee. There are two messages for this case:
  - The wallet warns with `Insufficient balance to cover the estimated fee.`
  - A deploy that runs out of funds after it was accepted fails inside its block with `Deploy payment failed: Insufficient funds`.
- The recipient address is not a valid ASI address. Addresses start with `1111`.
- The result is pending. Keep the original deploy ID and check it in the explorer before you send again. A timeout is not proof that the payment failed.

## Image Pull or Startup Fails

### Requirements

Use an image from [Container Images](/reference/container-images/) and pass `--platform linux/amd64`, because the images exist for that platform only. Check Docker connectivity and disk capacity. Do not substitute another build for a missing ARM image.

### Inspect the Container

Inspect your own container. Replace `observer` with the name that you gave your container in `docker run --name`:

```bash
NODE=observer  # the name of your container
docker inspect "$NODE" --format '{{.Config.Image}}'
docker port "$NODE"
docker logs --tail 100 "$NODE"
```

The first lines of the log usually name the cause. The most common messages are listed below with their fixes.

- `The data dir must be a directory and have read and write permissions` means the volume belongs to `root`. Change its owner to `daemon` (uid 1) with the `chown` command from [Run an Observer](/nodes/observer/#start-the-observer).
- `unexpected argument '--profile' found` or `the argument '--profile <PROFILE>' cannot be used multiple times` means you passed your own `--profile`. The image entrypoint already adds `--profile=docker`, so remove yours.
- `Failed to parse bootstrap peer address: Parse error: missing node ID` means the bootstrap URI lacks the node ID. The form is `rnode://<node-id>@<host>?protocol=40400&discovery=40404`.
- `No such device or address` with `--validator-private-key-path` means the node asked for the key password and found no terminal. Set the `F1R3NODE_VALIDATOR_PASSWORD` environment variable.
- `Could not decrypt PEM file` means that the password does not match the key file.
- `malformedframing` with the same option means the file is not an encrypted PEM key. The hex file written by the ASI client is not accepted there. Convert it as in [Convert the Key](/nodes/validator/#convert-the-key).

Keep keys and TLS private material out of shared diagnostics.

## No Peer Connection

### Read the Peer Count

Read the peer count and the node's own view of the network:

```bash
curl -s http://127.0.0.1:40403/api/status
```

A node that has not connected reports `"peers": 0` and `"isReady": false`, and the log repeats `Waiting for first connection...`.

### Likely Causes

Check these in order.

1. The network runs the Rust node. A node started with the bootstrap of a network that does not run the Rust node lists other nodes in `/api/status` but keeps `peers` at 0.
2. The bootstrap URI is complete and the node ID in it belongs to the bootstrap node. The ID is the `address` field of `/api/status` on that node.
3. `--network-id` equals the `networkId` that the bootstrap node reports. On ASI:Chain TestNet it is `ASItestnet`, and the default `testnet` fits only a shard that you start yourself. A node with another network ID gets no peers, and its connections close with `Wrong network id`.
4. `--shard-name` equals the `shardId` that the bootstrap node reports. The default is `root`. With another name the node gets a peer but does not become ready, and `lastFinalizedBlockNumber` stays at `-1`.
5. `--host` is an address that the other nodes can reach. A joining node must be reachable as well as able to connect out, because the bootstrap node answers the handshake on the advertised address.

   - Add `--allow-private-addresses` if the shard uses private or container addresses.
   - Add `--no-upnp` if you forward the ports by hand.
6. TCP `40400` and TCP `40404` are open for peers. Discovery on `40404` uses TCP. Do not open the API and admin ports to fix P2P connectivity.

### Notes

A restarted node reconnects only through its configured bootstrap node. If the bootstrap node is down, the log stays on `Waiting for first connection...`.

TCP connectivity alone does not establish the correct shard, synchronization or finalization.

## API Unavailable

### Probe the API

Compare the endpoint with the host port mapping and the gateway base path. HTTP may use a different host port from the container default `40403`.

```bash
NODE=observer  # the name of your container
curl -s -w ' HTTP %{http_code}\n' http://127.0.0.1:40403/api/ready
docker inspect "$NODE" --format '{{.State.Health.Status}}'
```

### Reading the Result

The route returns `{"ready":true}` with HTTP 200 when the node is up, and `{"ready":false}` with HTTP 503 while it starts or has no peers. A `503` means the node answered. A refused or timed-out connection is a transport failure. Public gateways may omit this route.

The image healthcheck calls `/api/ready` on container port `40403` every 30 seconds, with a 120-second start period.

A joining node reports `unhealthy` until it has a peer and reaches the Running state.

It also reports `unhealthy` after you move the HTTP port with `--api-port-http`, even if the node works.

Keep internal gRPC `40402`, admin HTTP `40405` and `/metrics` private. Do not disable TLS or expose privileged listeners as a diagnostic shortcut.

## Slow Sync or Restart

### Expected Behavior

A joining node takes the last finalized state and the recent blocks from its peers and does not download the whole history. It is ready when the log shows `Making a transition to Running state` and `/api/status` reports `isReady: true` with a growing `lastFinalizedBlockNumber`.

Compare peer progress, readiness and canonical finalization separately.

### Recovery

Do not delete the data directory of a node that peers already know. The node identity is the TLS certificate in that directory, so a new directory produces a new identity and a full re-join, while peers keep the old identity in their routing tables. Back up state and private inputs before any recovery, and do not run Docker-wide prune commands as a troubleshooting step.

## Bond Does Not Activate

### Wait for the Epoch

After a successful bond, `validator-status` reports `BONDED` and `NOT ACTIVE`. A bond becomes active only at the next epoch boundary, so this is the normal state between the bond and the boundary. The epoch length is fixed at genesis. On ASI:Chain TestNet it is 10 blocks, so the wait is short, while a shard with the default epoch of 10,000 blocks needs hours.

The commands use the variables and the `client` function from [Run a Validator](/nodes/validator/#set-the-variables).

To estimate the wait, read the blocks left in the epoch and the block rate:

- Take `blocksUntilNextEpoch` from `/api/epoch`.
- Ignore `quarantineLength` in the same response, which is a local setting of the node.

```bash
curl -s "$OBSERVER_HTTP/api/epoch"
curl -s "$OBSERVER_HTTP/api/status" | grep -o '"lastFinalizedBlockNumber":[0-9-]*'
sleep 60
curl -s "$OBSERVER_HTTP/api/status" | grep -o '"lastFinalizedBlockNumber":[0-9-]*'
```

Divide `blocksUntilNextEpoch` by the number of blocks that finalized in the minute to get the wait in minutes. See [Wait for Activation](/nodes/validator/#wait-for-activation).

### Check the Bond Deploy

If the status is `NOT ACTIVE` after the boundary, or the bond command timed out, look at the deploy before you send anything again. A timeout says nothing about the cause.

Replace the value in angle brackets with the deploy ID from the output of `bond-validator`.

```bash
DEPLOY_ID='<deploy ID>'
client deploy-status --sig "$DEPLOY_ID" --http "$OBSERVER_HTTP"
curl -s "$OBSERVER_HTTP/api/deploy/$DEPLOY_ID"
```

- An error about funds in `systemDeployError` means the vault could not pay for the stake and the fee. The deploy has failed, and the node does not retry it.
  - The fee is at most `phlo_limit * phlo_price`, and the bond uses a phlo limit of 10,000,000.
  - Fund the vault again as in [Fund the Validator](/nodes/validator/#fund-the-validator) and bond again.
- A block hash and no error mean that the deploy is in a block and has no verdict yet. Run `deploy-status` again and do not bond again.
- No block at all means that the deploy went to a node that cannot include it, for example your own node, a read-only node or any node that does not propose blocks. Send the bond to the gRPC and HTTP addresses of a bonded validator, as in [Submit the Bond](/nodes/validator/#submit-the-bond).
- `already bonded` means that the key is in the bond set. Do not repeat the bond. Wait for the boundary.

If the bond is recorded and the validator stays `NOT ACTIVE` after the boundary, see [Report a Problem](#report-a-problem).

## Report a Problem

Open an issue in the affected [public component repository](/reference/links/). Include the image tag, the public source revision, a sanitized error and reproduction steps. Do not include keys, real environment files, credentials or internal endpoints.

## Next Steps

<CardGrid columns="2">
  <DocCard title="ASI Wallet" href="/wallet/usage/">Accounts, balances and transfers</DocCard>
  <DocCard title="Faucet" href="/faucet/usage/">Request tokens and read the statuses</DocCard>
  <DocCard title="Container Images" href="/reference/container-images/">The published images and their tags</DocCard>
  <DocCard title="Run an Observer" href="/nodes/observer/">Start a read-only node</DocCard>
  <DocCard title="Frequently Asked Questions" href="/help/faq/">Answers to common questions about accounts, tokens and nodes</DocCard>
  <DocCard title="Useful Links" href="/reference/links/">Applications, packages and source repositories</DocCard>
</CardGrid>
