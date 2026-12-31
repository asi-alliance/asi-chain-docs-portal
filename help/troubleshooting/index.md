# Troubleshooting

Find your symptom, run its checks and apply the fix.

<TopicColumns label="Symptoms">

<TopicIndex title="Wallet and Faucet" icon="wallet">

- [Wallet Does Not Show the Balance](#wallet-does-not-show-the-balance)
- [The Faucet Refuses My Address](#the-faucet-refuses-my-address)
- [The Tokens Have Not Arrived](#the-tokens-have-not-arrived)
- [A Transfer Failed](#a-transfer-failed)

</TopicIndex>

<TopicIndex title="Node" icon="server">

- [Image Pull or Startup Fails](#image-pull-or-startup-fails)
- [No Peer Connection](#no-peer-connection)
- [API Unavailable](#api-unavailable)
- [Slow Sync or Restart](#slow-sync-or-restart)
- [Bond Does Not Activate](#bond-does-not-activate)

</TopicIndex>

</TopicColumns>

## Wallet and Faucet {#faucet-and-transactions}

<Panel>

### Wallet Does Not Show the Balance

#### Check

The wallet is at [wallet.testnet.asichain.io](https://wallet.testnet.asichain.io).

1. Open **Accounts** and click **Refresh Balances**. The wallet also polls account data every 30 seconds.
2. If you expect tokens from a faucet or a transfer, paste the deploy ID or your address into the search box of [explorer.testnet.asichain.io](https://explorer.testnet.asichain.io) before you assume that it failed.
3. If the wallet cannot reach the network, open Network Settings.

#### Fix

- If the explorer shows the transaction as finalized, refresh the balance. If a faucet transfer is missing, [check the original deploy ID](#the-tokens-have-not-arrived) before retrying.
- The built-in Testnet entry cannot be edited, and your own network is added with the Custom Network form described on [Custom Network Connection](/wallet/custom-network/).

See [ASI Wallet](/wallet/usage/) for the screens.

</Panel>

<Panel>

### The Faucet Refuses My Address

#### Check

The faucet refuses an address whose balance is 1,500 ASI or more. The page then shows this message:

```text
Your balance must be below 1,500 ASI to claim tokens.
```

#### Fix

Request the tokens for an address whose balance is below 1,500 ASI. See [Faucet](/faucet/usage/) for how the page checks a request and what each status means.

</Panel>

<Panel>

### The Tokens Have Not Arrived

#### Check

The faucet page checks the transfer status every 30 seconds and stops after 15 minutes with the message `Polling stopped after 15 minutes.` Look the transfer up in the [explorer](/explorer/usage/) by the deploy ID that the faucet page shows before you ask again.

#### Fix

If the claim is still pending, wait for any delay shown on the page and use **RETRY CLAIM** when available. The faucet resumes the original claim. A new claim after finalization is subject to the [balance and request limits](/faucet/usage/#rules).

</Panel>

<Panel>

### A Transfer Failed

#### Check

A transfer can fail for several reasons.

- The sender's balance does not cover the amount and the fee. There are two messages for this case:
  - The wallet warns with `Insufficient balance to cover the estimated fee.`
  - A deploy that runs out of funds after it was accepted fails inside its block with `Deploy payment failed: Insufficient funds`.
- The recipient address is not a valid ASI address. Addresses start with `1111`.
- The result is pending.

#### Fix

If the balance is too low, add funds. If the address is wrong, correct it. If the result is pending, keep the original deploy ID and check it in the explorer before you send again. A timeout is not proof that the payment failed.

</Panel>

## Node

<Panel>

### Image Pull or Startup Fails

#### Check

Use an image from [Container Images](/reference/container-images/) and pass `--platform linux/amd64`, because the images exist for that platform only.

1. Run `docker pull <image>` and read the first error line.
2. Inspect your own container. Replace `observer` with the name that you gave your container in `docker run --name`:

   ```bash
   NODE=observer  # the name of your container
   docker inspect "$NODE" --format '{{.Config.Image}}'
   docker port "$NODE"
   docker logs --tail 100 "$NODE"
   ```

3. Read the first lines of the log. They usually name the cause.

#### Fix

Do not substitute another build for a missing ARM image.

The most common messages are listed below with their fixes.

- `The data dir must be a directory and have read and write permissions` means the volume belongs to `root`. Change its owner to `daemon` (uid 1) with the `chown` command from [Run an Observer](/nodes/observer/#start-the-observer).
- `unexpected argument '--profile' found` or `the argument '--profile <PROFILE>' cannot be used multiple times` means you passed your own `--profile`. The image entrypoint already adds `--profile=docker`, so remove yours.
- `Failed to parse bootstrap peer address: Parse error: missing node ID` means the bootstrap URI lacks the node ID. Use the full peer address, `rnode://<node-id>@<host>?protocol=<protocol-port>&discovery=<discovery-port>`. For Testnet, copy the Bootstrap URI from [Network Endpoints](/reference/endpoints/#network-settings).
- `No such device or address` with `--validator-private-key-path` means the node asked for the key password and found no terminal. Set the `F1R3NODE_VALIDATOR_PASSWORD` environment variable.
- `Could not decrypt PEM file` means that the password does not match the key file.
- `malformedframing` with the same option means the file is not an encrypted PEM key. The hex file written by the ASI client is not accepted there. Convert it as in [Convert the Key](/nodes/validator/#convert-the-key).

After the fix, `docker logs --tail 20 "$NODE"` shows `Making a transition to Running state`. Keep keys and TLS private material out of shared diagnostics.

</Panel>

<Panel>

### No Peer Connection

#### Check

Read the peer count and the node's own view of the network:

```bash
curl -s http://127.0.0.1:40403/api/status
```

A node that has not connected reports `"peers": 0` and `"isReady": false`, and the log repeats `Waiting for first connection...`.

Check these in order.

1. The network runs the Rust node. A node started with the bootstrap of a network that does not run the Rust node lists other nodes in `/api/status` but keeps `peers` at 0.
2. The bootstrap URI matches the Bootstrap URI on [Network Endpoints](/reference/endpoints/#network-settings), and the node ID in it belongs to the bootstrap node. The ID is the `address` field of `/api/status` on that node.
3. `--network-id` equals the `networkId` that the bootstrap node reports. On ASI:Chain Testnet it is `ASItestnet`, and the default `testnet` fits only a shard that you start yourself. A node with another network ID gets no peers, and its connections close with `Wrong network id`.
4. `--shard-name` equals the `shardId` that the bootstrap node reports. The default is `root`. With another name the node gets a peer but does not become ready, and `lastFinalizedBlockNumber` stays at `-1`.
5. `--host` is an address that the other nodes can reach. A joining node must be reachable as well as able to connect out, because the bootstrap node answers the handshake on the advertised address.
6. TCP `40400` and TCP `40404` are open for peers. Discovery on `40404` uses TCP. Do not open the API and admin ports to fix P2P connectivity.

A restarted node reconnects only through its configured bootstrap node. If the bootstrap node is down, the log stays on `Waiting for first connection...`.

#### Fix

Correct the setting that does not match. For `--host`:

- Add `--allow-private-addresses` if the shard uses private or container addresses.
- Add `--no-upnp` if you forward the ports by hand.

</Panel>

<Panel>

### API Unavailable

#### Check

Compare the endpoint with the host port mapping and the gateway base path. HTTP may use a different host port from the container default `40403`.

```bash
NODE=observer  # the name of your container
curl -s -w ' HTTP %{http_code}\n' http://127.0.0.1:40403/api/ready
docker inspect "$NODE" --format '{{.State.Health.Status}}'
```

The route returns `{"ready":true}` with HTTP 200 when the node is up, and `{"ready":false}` with HTTP 503 while it starts or has no peers. A `503` means the node answered. A refused or timed-out connection is a transport failure.

The image healthcheck calls `/api/ready` on container port `40403` every 30 seconds, with a 120-second start period.

A joining node reports `unhealthy` until it has a peer and reaches the Running state.

It also reports `unhealthy` after you move the HTTP port with `--api-port-http`, even if the node works.

#### Fix

Use the host port and the base path that the mapping shows. Keep internal gRPC `40402`, admin HTTP `40405` and `/metrics` private.

</Panel>

<Panel>

### Slow Sync or Restart

#### Check

A joining node imports the approved state and recent blocks. Check the log for progress through download, DAG import and replay. After the transition to Running, compare the local finalized height and hash with the public observer as described in [Check Synchronization](/nodes/validator/#check-synchronization).

If restoration stops with `no height-0 block is held and no genesis hash was learned`, the network has a bonded validator that has not proposed a block yet. The blocks with that bond leave the restore window after several hundred blocks, and until then a new node cannot restore the state.

#### Fix

After the restoration error, wait, then remove the container and its volume and start the node again. The node holds no state yet, so the new volume loses nothing. If the error comes back, see [Report a Problem](#report-a-problem).

In every other case, do not delete the data directory of a node that peers already know. The node identity is the TLS certificate in that directory, so a new directory produces a new identity and a full re-join, while peers keep the old identity in their routing tables. Back up state and private inputs before any recovery, and do not run Docker-wide prune commands as a troubleshooting step.

</Panel>

<Panel>

### Bond Does Not Activate

#### Check

The commands use the variables and the `client` function from [Run a Validator](/nodes/validator/#set-the-variables).

After a successful bond, `validator-status` reports `BONDED` and `NOT ACTIVE`. A bond becomes active only at the next epoch boundary, so this is the normal state between the bond and the boundary. The epoch length is fixed at genesis, and `GET /api/epoch` returns it.

To estimate the wait, read the blocks left in the epoch and the block rate:

- Take `blocksUntilNextEpoch` from `/api/epoch`.
- Ignore `quarantineLength` in the same response. It is the delay before a withdrawn stake is released and does not change when a bond activates.

```bash
curl -s "$OBSERVER_HTTP/api/epoch"
curl -s "$OBSERVER_HTTP/api/status" | grep -o '"lastFinalizedBlockNumber":[0-9-]*'
sleep 60
curl -s "$OBSERVER_HTTP/api/status" | grep -o '"lastFinalizedBlockNumber":[0-9-]*'
```

Divide `blocksUntilNextEpoch` by the number of blocks that finalized in the minute to get the wait in minutes. See [Wait for Activation](/nodes/validator/#wait-for-activation). When `validator-status` reports `ACTIVE`, the bond is done.

If the status is `NOT ACTIVE` after the boundary, or the bond command timed out, look at the deploy before you send anything again. A timeout says nothing about the cause.

Replace the value in angle brackets with the `Deploy ID` that the bond command printed.

```bash
DEPLOY_ID='<deploy ID>'
client deploy-status --sig "$DEPLOY_ID" --http "$OBSERVER_HTTP"
curl -s "$OBSERVER_HTTP/api/deploy/$DEPLOY_ID"
```

#### Fix

Act on what the deploy shows.

- An error about funds in `systemDeployError` means the vault could not pay for the stake and the fee. The deploy has failed, and the node does not retry it.
  - The fee is at most `phlo_limit * phlo_price`, and the bond uses a phlo limit of 10,000,000.
  - Fund the vault again as in [Fund the Validator](/nodes/validator/#fund-the-validator) and bond again.
- A block hash and no error mean that the deploy is in a block and has no verdict yet. Run `deploy-status` again and do not bond again.
- If the output has no block hash yet, the validator has not included the deploy. Run `deploy-status` again later with the same deploy ID and do not bond again while the deploy is pending.
- `already bonded` means that the key is in the bond set. Do not repeat the bond. Wait for the boundary.

If the bond is recorded and the validator stays `NOT ACTIVE` after the boundary, see [Report a Problem](#report-a-problem).

</Panel>

## Report a Problem

Use the feedback form, the round button in the bottom right corner of a page, or open an issue in the affected [public component repository](/reference/links/#source-code). Include the image tag of your node (the tag in brackets in `version.node` of `/api/status`), a sanitized error and the steps to reproduce it. Do not include keys, real environment files or credentials.

## Next Steps

<CardGrid columns="2">
  <DocCard title="ASI Wallet" href="/wallet/usage/">Accounts, balances and transfers</DocCard>
  <DocCard title="Faucet" href="/faucet/usage/">Request tokens and read the statuses</DocCard>
  <DocCard title="Container Images" href="/reference/container-images/">The published images and their tags</DocCard>
  <DocCard title="Run an Observer" href="/nodes/observer/">Start a read-only node</DocCard>
  <DocCard title="Frequently Asked Questions" href="/help/faq/">Answers to common questions about accounts, tokens and nodes</DocCard>
  <DocCard title="Useful Links" href="/reference/links/">Applications, packages and source repositories</DocCard>
</CardGrid>
