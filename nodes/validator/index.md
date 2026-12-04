# Run a Validator

Start the validator, connect it to TestNet through the public P2P bootstrap and verify that it follows finalized blocks. Then submit the [bond](/reference/glossary/#bond) from the validator's signing account. The minimum stake is 1,000 ASI. The account also pays the deploy fee.

::: info Terminal
The commands are written for bash.

- On Linux run them in a terminal.
- On macOS run `bash` in a terminal first, because commands with `read -rsp` do not work in zsh.
- On Windows run them in a WSL terminal such as Ubuntu with the WSL integration of Docker Desktop turned on.

In WSL keep key files in the Linux home directory, not under `/mnt/c`, because the client refuses a key file that other users can read.
:::

## Before You Start

You need Docker, OpenSSL 3 and jq, plus:

- A public IP address or DNS name of this machine.
- TCP ports `40400` and `40404` open to the internet.
- ASI for the stake and the fees, see [Fund the Validator](#fund-the-validator).
- For the Rust CLI submission option, a private gRPC endpoint from the operator of a bonded validator. The Wallet SDK submission option uses public HTTPS.
- A machine that meets the [system requirements](#system-requirements).

## System Requirements

One node needs this hardware.

| Resource | Minimum | Recommended |
|---|---|---|
| CPU | 4 cores | 8 cores |
| Memory | 16 GB | 32 GB |
| Disk | 500 GB SSD | 1 TB SSD |

The chain data grows with the traffic of the network, so keep it on a volume that you can extend and leave at least 30% of the volume free.

## Run the Validator

Run all steps in one bash terminal. In a new terminal, run the block of Set the Variables and the second block of Create the Validator Key again. The screenshots show example output, so names, amounts and block numbers differ on your node.

<Steps>

### Set the Variables

Set the public host and stake below. Both submission options use the same network and signing account.

- `PUBLIC_HOST` is the public IP address or DNS name of this machine.
- `STAKE_ATOMIC_UNITS` is the stake in [atomic units](/reference/token-amounts/), at least `1000000000000000000000`, which is 1000 ASI.

```bash
NODE_TAG="$(curl -s https://rpc.testnet.asichain.io/api/status | jq -r .version.node | sed -E 's/.*\(([^)]+)\)/\1/')"
NODE_IMAGE="public.ecr.aws/l2u2v4a8/asi-chain/node-rust:$NODE_TAG"
CLIENT_IMAGE='public.ecr.aws/l2u2v4a8/asi-chain/client:dev'
NETWORK_ID='ASItestnet'
SHARD_NAME='testnet'
PUBLIC_HOST='<public IP or DNS name of this machine>'
BOOTSTRAP_URI='rnode://4cadd9886def799dae30129419dd9fbd15da5dad@bootstrap.p2p.testnet.asichain.io?protocol=40400&discovery=40404'
BONDED_VALIDATOR_HTTP='https://rpc.testnet.asichain.io/validator'
OBSERVER_HTTP='https://rpc.testnet.asichain.io'
PHLO_PRICE='100000000000'
STAKE_ATOMIC_UNITS='<stake in atomic units, at least 1000000000000000000000>'
KEY_DIR="$HOME/validator-keys"

client() {
  docker run --rm --platform linux/amd64 --read-only --cap-drop ALL \
    --security-opt no-new-privileges --user "$(id -u):$(id -g)" \
    --mount "type=bind,src=$KEY_DIR,dst=/keys,readonly" \
    "$CLIENT_IMAGE" "$@"
}

docker pull --platform linux/amd64 "$CLIENT_IMAGE"
docker pull --platform linux/amd64 "$NODE_IMAGE"
```

### Create the Validator Key

Create the key directory and generate the key pair in it. The directory must not exist yet. If it does, set `KEY_DIR` to another path. The second block saves the [public key](/reference/glossary/#public-key) and the [vault address](/reference/glossary/#vault-address) and prints the address, which starts with `1111`.

```bash
mkdir -m 700 "$KEY_DIR" && \
docker run --rm --platform linux/amd64 --network none --read-only --cap-drop ALL \
  --security-opt no-new-privileges --user "$(id -u):$(id -g)" \
  --mount "type=bind,src=$KEY_DIR,dst=/keys" \
  "$CLIENT_IMAGE" generate-key-pair --save --output-dir /keys
```

```bash
VALIDATOR_PUBLIC_KEY="$(cat "$KEY_DIR/public_key.hex")"
VALIDATOR_ADDRESS="$(client generate-vault-address \
  --private-key-file /keys/private_key.hex | sed -n 's/^ *Vault address: //p')"
echo "$VALIDATOR_ADDRESS"
```

![Terminal output of the two blocks. generate-key-pair saves private_key.hex and public_key.hex in /keys, and echo prints a vault address that starts with 1111.](/images/nodes/validator-key.webp){.console width=680 height=295}

::: danger Protect the Private Key
`private_key.hex` is the signing key of the validator and holds its funds. Keep it with mode 0600 and save a protected backup. Never put it in a command argument, a container image, a log or Git.
:::

### Convert the Key

Convert `private_key.hex` into the encrypted file `f1r3fly.key` that the node reads. `openssl pkcs8` asks for a new password twice, and you type the same password when the node starts. `umask 077` stays in effect in this terminal, so the files you create later are private too.

```bash
umask 077
printf '%s\n' 'asn1=SEQUENCE:ec_key' '[ec_key]' 'version=INTEGER:1' \
  "privateKey=FORMAT:HEX,OCTETSTRING:$(tr -d '\n' < "$KEY_DIR/private_key.hex")" \
  'parameters=EXPLICIT:0,OID:secp256k1' > "$KEY_DIR/ec.conf"
openssl asn1parse -genconf "$KEY_DIR/ec.conf" -noout -out "$KEY_DIR/key.der"
openssl ec -inform DER -in "$KEY_DIR/key.der" -out "$KEY_DIR/key.pem"
openssl pkcs8 -topk8 -v2 aes-256-cbc -in "$KEY_DIR/key.pem" -out "$KEY_DIR/f1r3fly.key"
rm -f "$KEY_DIR/ec.conf" "$KEY_DIR/key.der" "$KEY_DIR/key.pem"
```

![Terminal output of the conversion. openssl ec prints read EC key and writing EC key, and openssl pkcs8 asks for the password twice without showing it.](/images/nodes/validator-convert.webp){.console width=680 height=295}

The last line removes the temporary files that hold the plain key. `$KEY_DIR` now holds `f1r3fly.key`.

### Prepare the Data Volume

Create the data volume for the node. The second command gives the node access to the volume, and the third copies `f1r3fly.key` into it.

```bash
docker volume create validator-data
docker run --rm -u root --platform linux/amd64 --entrypoint chown \
  -v validator-data:/var/lib/rnode "$NODE_IMAGE" daemon:daemon /var/lib/rnode
test -f "$KEY_DIR/f1r3fly.key" && \
docker run --rm -u root --platform linux/amd64 --entrypoint install \
  -v validator-data:/var/lib/rnode \
  -v "$KEY_DIR/f1r3fly.key:/tmp/f1r3fly.key:ro" \
  "$NODE_IMAGE" -o daemon -g daemon -m 600 /tmp/f1r3fly.key /var/lib/rnode/f1r3fly.key \
  || echo 'f1r3fly.key is missing, run the OpenSSL commands of Convert the Key again'
```

### Start the Node

Type the password that you set in Convert the Key. `read` does not show it, and the node reads it from `F1R3NODE_VALIDATOR_PASSWORD`. The token flags set the token of TestNet.

```bash
read -rsp 'Key password: ' F1R3NODE_VALIDATOR_PASSWORD; echo
export F1R3NODE_VALIDATOR_PASSWORD

docker run -d --name validator --platform linux/amd64 \
  -e F1R3NODE_VALIDATOR_PASSWORD \
  -v validator-data:/var/lib/rnode \
  -p 40400:40400 -p 40404:40404 -p 127.0.0.1:40403:40403 \
  "$NODE_IMAGE" run --network-id "$NETWORK_ID" --shard-name "$SHARD_NAME" \
  --host "$PUBLIC_HOST" --bootstrap "$BOOTSTRAP_URI" \
  --validator-public-key "$VALIDATOR_PUBLIC_KEY" \
  --validator-private-key-path /var/lib/rnode/f1r3fly.key \
  --native-token-name ASI --native-token-symbol ASI --native-token-decimals 18
```

::: danger Password Is Visible to Docker Users
Anyone with access to Docker on this machine can read the password with `docker inspect validator`.
:::

If an observer already uses the default ports on this host, keep its volume and peer identity separate. For the validator, replace the three Docker mappings above with `-p 40410:40410 -p 40414:40414 -p 127.0.0.1:40413:40403` and add `--protocol-port=40410 --discovery-port=40414` after `run`. Forward TCP 40410 and 40414 to this host if it is behind NAT. Use local HTTP port 40413 for the validator checks below. [Peer ports and shared hosts](/reference/endpoints/#peer-connections)

### Check Synchronization

Ask the node for its state and repeat until it is synchronized, which can take several minutes. If `peers` stays at 0, see [No Peer Connection](/help/troubleshooting/#no-peer-connection). `/api/ready` answers `{"ready":true} HTTP 200`, and `/api/status` of a synchronized node shows:

- `"isReady": true`
- a `"peers"` value above 0
- a `"lastFinalizedBlockNumber"` that grows from one run to the next

```bash
LOCAL_HTTP=http://127.0.0.1:40403  # use 40413 for the shared-host example
curl -s -w ' HTTP %{http_code}\n' "$LOCAL_HTTP/api/ready"
curl -fsS "$LOCAL_HTTP/api/status" \
  | jq '{isValidator, isReady, peers, networkId, shardId, lastFinalizedBlockNumber}'
```

![Terminal output of the two checks. The ready route answers HTTP 200, and jq prints isReady true, the number of peers and the last finalized block.](/images/nodes/validator-sync.webp){.console width=680 height=235}

Before funding the validator, compare its finalized blocks with the public observer. Use the local HTTP port you published. Run this check twice and wait for a higher height on the second run. Each hash should return `true`. A fresh node can have peers while it imports the approved state, and it can be ready while it catches up to the public tip.

```bash
block=$(curl -fsS "$LOCAL_HTTP/api/last-finalized-block?view=summary")
jq '.blockInfo | {blockNumber, blockHash}' <<< "$block"
hash=$(jq -er '.blockInfo.blockHash' <<< "$block")
curl -fsS "$OBSERVER_HTTP/api/is-finalized/$hash" | jq -e '. == true'
curl -fsS "$OBSERVER_HTTP/api/status" | jq '.lastFinalizedBlockNumber'
```

### Fund the Validator

Fund the address printed by [Create the Validator Key](#create-the-validator-key). The four genesis validators each started with 1,000,000 ASI. An additional validator can bond 1,000 ASI. At a limit of 10,000,000 phlo and a price of 100,000,000,000 atomic units per phlo, allow up to 1 ASI for the fee, for a total balance of at least 1,001 ASI.

The [faucet](/faucet/usage/) pays 100 ASI while the balance before a claim is strictly below 1,000 ASI. Starting from zero, ten finalized payments reach exactly 1,000 ASI. Transfer the fee reserve from another funded TestNet account. Check the balance before signing. [Current faucet configuration](https://faucet.testnet.asichain.io/api/config)

```bash
client wallet-balance --address "$VALIDATOR_ADDRESS" --http "$OBSERVER_HTTP"
```

![Terminal output of wallet-balance. The line Balance for the validator address ends with the balance in atomic units.](/images/nodes/validator-balance.webp){.console width=680 height=215}

The output has the form `Balance for <address>: <atomic units>`.

### Submit the Bond

Choose one submission method. Keep the deploy ID it returns and use the public observer to check the result.

**Public HTTPS with the Wallet SDK.** Select the signing account whose public key matches `VALIDATOR_PUBLIC_KEY`. Configure `ValidatorURL` as `https://rpc.testnet.asichain.io/validator` and `ReadOnlyURL` as `https://rpc.testnet.asichain.io`. Use the SDK's `deploy` method with the PoS bond term, stake in atomic units, shard `testnet` and the fee settings used above. The SDK signs locally and submits to `POST /validator/api/deploy` on the public RPC origin. Save the returned `deployId`. The client implementation shows the contract call and how it returns the PoS verdict. [SDK deploy parameters](/wallet-sdk/api-reference/client/#transfers-and-deploys) · [PoS bond term](https://github.com/asi-alliance/asi-chain-client/blob/572b90a975002eece75e9fddd2d4dad766f2bb3a/src/pos.rs#L190-L205)

**Rust CLI with private gRPC access.** Set the gRPC endpoint supplied by the validator operator. The P2P bootstrap URI is for node discovery. Public TestNet offers HTTPS for client submissions.

```bash
BONDED_VALIDATOR_GRPC='<operator-provided gRPC URL>'
client bond-validator --stake "$STAKE_ATOMIC_UNITS" \
  --private-key-file /keys/private_key.hex \
  --grpc "$BONDED_VALIDATOR_GRPC" --http "$BONDED_VALIDATOR_HTTP" \
  --observer "$OBSERVER_HTTP" --shard-id "$SHARD_NAME" \
  --phlo-price "$PHLO_PRICE" --max-wait 300
```

![Terminal output of bond-validator with the stake, the phlo limit, the deploy ID, the block hash, the total time and Bonding complete.](/images/nodes/validator-bond.webp){.console width=680 height=295}

The CLI prints `Deploy ID` and checks the PoS result before reporting `Bonding complete`. For either submission method, look up the original deploy ID if the response times out. Check finalized inclusion, then verify the exact key and amount with `validator-status` below. A finalized deploy can still carry a failed contract result.

```bash
DEPLOY_ID='<deploy ID>'
client deploy-status --sig "$DEPLOY_ID" --http "$OBSERVER_HTTP"
```

![Terminal output of deploy-status for the bond with State Finalized and Rejection count 0.](/images/nodes/validator-deploy-status.webp){.console width=680 height=275}

### Wait for Activation

The bond takes effect at the next [epoch](/reference/glossary/#epoch) boundary. Repeat the command to follow the bond. Its output has these lines:

- `BONDED: stake …` shows that the bond is in the chain.
- `ACTIVE: participating in consensus` appears after the epoch boundary. Until then the line reads `NOT ACTIVE`. If it stays so after the boundary, see [Bond Does Not Activate](/help/troubleshooting/#bond-does-not-activate).
- `PROPOSING: blocks at …` appears after the first block of your validator. Until then the line reads `NOT PROPOSING`.

```bash
client validator-status --public-key "$VALIDATOR_PUBLIC_KEY" --http "$OBSERVER_HTTP"
```

![Terminal output of validator-status after the epoch boundary with the lines BONDED, ACTIVE: participating in consensus and PROPOSING.](/images/nodes/validator-status-active.webp){.console width=680 height=295}

To confirm block production, open a block at one of the reported heights in the [Explorer](https://explorer.testnet.asichain.io/). Compare its proposer with `VALIDATOR_PUBLIC_KEY`, copy that block's hash and check `GET /api/is-finalized/{hash}` on the public observer. A `true` result for that exact block confirms the validator authored a finalized block. Several blocks can share a height.

</Steps>

## Manage the Node

The first command shows the log, and the second restarts the node.

```bash
docker logs --tail 100 validator
docker restart validator
```

1. To move to a new image, run the first two lines of the block in [Set the Variables](#set-the-variables) again. They set `NODE_TAG` and `NODE_IMAGE` to the build that the network runs now. Then run `docker pull --platform linux/amd64 "$NODE_IMAGE"`.
2. Remove the container with `docker rm -f validator`.
3. Type the password again and run the `docker run -d` command of [Start the Node](#start-the-node). Keep the volume `validator-data`. It holds the key and the node identity.

The [validator lifecycle guide](https://github.com/asi-alliance/asi-chain-client/blob/rust-dev/docs/guides/bonding-a-validator.md) of the client covers bonding, activation and withdrawal.

## Next Steps

<CardGrid columns="2">
<DocCard title="Troubleshooting" href="/help/troubleshooting/">What to check when the node does not start, find peers or activate</DocCard>
<DocCard title="Node Image" href="/nodes/image/">Image selection, ports and configuration flags</DocCard>
<DocCard title="ASI Block Explorer" href="/explorer/usage/">Find your validator address, blocks and deploys</DocCard>
<DocCard title="Token Amounts" href="/reference/token-amounts/">Atomic units and decimals of the token</DocCard>
</CardGrid>
