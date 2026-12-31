# Run a Validator

Run a [validator node](/nodes/roles/) on ASI:Chain Testnet, check that it follows the network, then [bond](/reference/glossary/#bond) the validator with the [Wallet SDK](/wallet-sdk/overview/). The stake is at least 1,000 ASI, and the fee of the bond [deploy](/reference/glossary/#deploy) comes on top.

For **external validators**, we recommend the [Public Testnet pre-release](https://github.com/asi-alliance/asi-chain-rust-node/releases/tag/v0.4.46-testnet.20261230-e76231e). The commands below pin [`0.4.46-pr11.20261230-e76231e82a3e` on ECR Public](https://gallery.ecr.aws/l2u2v4a8/asi-chain/node-rust) by [manifest digest](/nodes/image/#select-the-image). If you already run a validator, go directly to [Upgrade an Existing Validator](#upgrade-an-existing-validator).

::: info Terminal
The commands are written for bash.

- On Linux run them in a terminal.
- On macOS run `bash` in a terminal first, because commands with `read -rsp` do not work in zsh.
- On Windows run them in a WSL terminal such as Ubuntu with the WSL integration of Docker Desktop turned on.

In WSL keep key files in the Linux home directory, not under `/mnt/c`, because the client refuses a key file that other users can read.
:::

## Before You Start

You need Docker, OpenSSL 3, curl and jq, plus:

- A public IP address or DNS name of this machine.
- TCP ports `40400` and `40404` open to the internet.
- ASI for the stake and the fee, see [Fund the Validator](#fund-the-validator).
- A machine that meets the [system requirements](#system-requirements).

If you cannot open ports, for example because the machine is behind carrier-grade NAT, run the node on a server with a public IP address.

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

Use [ASI Chain Client v0.3.3](https://github.com/asi-alliance/asi-chain-client/releases/tag/v0.3.3) to create the validator key, derive the vault address and check the balance and validator status. The Wallet SDK [submits the bond](#submit-the-bond).

The values of the network are already filled in. Replace the two values in angle brackets:

- `PUBLIC_HOST` is the public IP address or DNS name of this machine.
- `STAKE_ATOMIC_UNITS` is the stake in [atomic units](/reference/token-amounts/), at least `1000000000000000000000`, which is 1,000 ASI.

```bash
NODE_IMAGE='public.ecr.aws/l2u2v4a8/asi-chain/node-rust@sha256:2a7b1ae29c8edf6fd90e41583a581fd95eee53d10da7827b83d238432365b11a'
CLIENT_IMAGE='public.ecr.aws/l2u2v4a8/asi-chain/client:0.3.3-rust-dev.20261226-0c90f0b06db0'
NODEJS_IMAGE='node:22-slim'
NETWORK_ID='ASItestnet'
SHARD_NAME='testnet'
PUBLIC_HOST='<public IP or DNS name of this machine>'
BOOTSTRAP_URI='rnode://072e712e930d83d4d9a3cade3f5957604e15889a@observer-5.p2p.testnet.asichain.io?protocol=40420&discovery=40424'
VALIDATOR_HTTP='https://rpc.testnet.asichain.io/validator'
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
docker pull "$NODEJS_IMAGE"
```

Compare the digest printed by `docker pull` for `CLIENT_IMAGE` with the [client digest in Container Images](/reference/container-images/#node-build-of-testnet).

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

Type the password that you set in Convert the Key. `read` does not show it, and the node reads it from `F1R3NODE_VALIDATOR_PASSWORD`. The token flags set the token of Testnet.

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

### Check Synchronization

Ask the node for its state and repeat until it is synchronized, which can take several minutes. `/api/ready` then answers `{"ready":true} HTTP 200`, and `/api/status` shows `"isReady": true`, `"peers"` above 0 and a `"lastFinalizedBlockNumber"` that grows between runs. If `peers` stays at 0, see [No Peer Connection](/help/troubleshooting/#no-peer-connection).

```bash
LOCAL_HTTP=http://127.0.0.1:40403  # use 40413 for the shared-host example
curl -s -w ' HTTP %{http_code}\n' "$LOCAL_HTTP/api/ready"
curl -fsS "$LOCAL_HTTP/api/status" \
  | jq '{isValidator, isReady, peers, networkId, shardId, lastFinalizedBlockNumber}'
```

![Terminal output of the two checks. The ready route answers HTTP 200, and jq prints isValidator and isReady true, the number of peers, the network ID, the shard name testnet and the last finalized block.](/images/nodes/validator-sync.webp){.console width=680 height=315}

Then compare the [finalized blocks](/reference/glossary/#finalized-block) of your node with those of the public [observer](/reference/glossary/#observer). Run the commands below twice. The block number grows between the runs, and the hash check prints `true` both times.

```bash
block=$(curl -fsS "$LOCAL_HTTP/api/last-finalized-block?view=summary")
jq '.blockInfo | {blockNumber, blockHash}' <<< "$block"
hash=$(jq -er '.blockInfo.blockHash' <<< "$block")
curl -fsS "$OBSERVER_HTTP/api/is-finalized/$hash" | jq -e '. == true'
curl -fsS "$OBSERVER_HTTP/api/status" | jq '.lastFinalizedBlockNumber'
```

### Fund the Validator

Request ASI from the [faucet](/faucet/usage/) for the address printed in [Create the Validator Key](#create-the-validator-key). `echo "$VALIDATOR_ADDRESS"` prints it again. The stake is 1,000 ASI, and the bond deploy reserves up to 1 ASI more for the fee, so make 11 requests of 100 ASI each. Then check the balance.

```bash
client wallet-balance --address "$VALIDATOR_ADDRESS" --http "$OBSERVER_HTTP"
```

![Terminal output of wallet-balance. The line Balance for the validator address ends with the balance in atomic units.](/images/nodes/validator-balance.webp){.console width=680 height=215}

The line `Balance for <address>: <atomic units>` must show at least `1001000000000000000000`.

### Submit the Bond

The [Wallet SDK](/wallet-sdk/overview/) signs the bond with the validator key and sends it over HTTPS to the validator API of Testnet. Open the Create the Script section below and run its code block. It saves `bond.mjs` to `$HOME/validator-bond`, and the next code block runs the script in a Node.js container that installs the SDK. A successful run ends with the three lines shown after it.

::: details Create the Script
```bash
mkdir -p "$HOME/validator-bond"
cat > "$HOME/validator-bond/bond.mjs" <<'EOF'
import { readFileSync } from "node:fs";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { Client, NodeApiProfile } from "@asichain/asi-wallet-sdk";

const env = process.env;
if (env.BOND_ACTION === "bond" && !/^[0-9]+$/.test(env.STAKE_ATOMIC_UNITS ?? "")) throw new Error("STAKE_ATOMIC_UNITS must be a whole number");
const call = {
  bond: `@PoS!("bond", *deployerId, ${env.STAKE_ATOMIC_UNITS}n, *resultCh)`,
  withdraw: `@PoS!("withdraw", *deployerId, *resultCh)`,
}[env.BOND_ACTION];
if (!call) throw new Error("BOND_ACTION must be bond or withdraw");
const term = `new deployId(\`rho:system:deployId\`), deployerId(\`rho:system:deployerId\`), rl(\`rho:registry:lookup\`), poSCh, resultCh in {
  rl!(\`rho:system:pos\`, *poSCh) |
  for (@(_, PoS) <- poSCh) { ${call} } |
  for (@result <- resultCh) { deployId!(result) }
}`;

const client = await Client.create({
  networksConfig: {
    Testnet: {
      ValidatorURL: env.VALIDATOR_HTTP,
      ReadOnlyURL: env.OBSERVER_HTTP,
      IndexerURL: "https://explorer.testnet.asichain.io/v1/graphql",
      nodeApiProfile: NodeApiProfile.RUST,
      nativeTokenDecimals: 18,
    },
  },
  defaultNetwork: "Testnet",
  storageOptions: { nodeStorageDir: await mkdtemp(join(tmpdir(), "bond-")) },
});
const password = randomUUID();
const privateKey = Uint8Array.from(Buffer.from(readFileSync("/keys/private_key.hex", "utf8").trim(), "hex"));
const wallet = await client.createPrivateKeyWallet({ privateKey, accountName: "validator" }, password);
const account = wallet.getAccounts()[0];
console.log(`Address:   ${account.getAddress()}`);

const deploy = await client.deploy({
  walletId: wallet.getId(), accountId: account.getId(), term,
  phloLimit: 10000000, phloPrice: env.PHLO_PRICE, shardId: env.SHARD_NAME,
}, password);
console.log(`Deploy ID: ${deploy.deployId}`);
const state = await new Promise((resolve) => {
  const timer = setTimeout(() => resolve("Timeout, the deploy is not finalized after 300 s"), 300000);
  deploy.subscribe({
    onConfirmed: () => { clearTimeout(timer); resolve("Finalized"); },
    onError: (error) => { clearTimeout(timer); resolve(`Error, ${error.message}`); },
  });
});
console.log(`State:     ${state}`);
await client.close();
process.exit(state === "Finalized" ? 0 : 1);
EOF
```
:::

```bash
docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp -e BOND_ACTION=bond \
  -e STAKE_ATOMIC_UNITS="$STAKE_ATOMIC_UNITS" -e PHLO_PRICE="$PHLO_PRICE" \
  -e SHARD_NAME="$SHARD_NAME" -e VALIDATOR_HTTP="$VALIDATOR_HTTP" \
  -e OBSERVER_HTTP="$OBSERVER_HTTP" \
  --mount "type=bind,src=$KEY_DIR,dst=/keys,readonly" \
  --mount "type=bind,src=$HOME/validator-bond,dst=/bond" -w /bond \
  "$NODEJS_IMAGE" sh -c 'npm install --silent --no-audit --no-fund @asichain/asi-wallet-sdk@2.3.0 && node bond.mjs'
```

```text
Address:   <ASI address of the validator>
Deploy ID: <deploy ID>
State:     Finalized
```

::: tip If the State Is Timeout or Error
Check the deploy before you bond again. Replace the value in angle brackets with the printed deploy ID. The deploy is in the chain when the output shows `State: Finalized` and `Rejection count: 0`.

```bash
DEPLOY_ID='<deploy ID>'
client deploy-status --sig "$DEPLOY_ID" --http "$OBSERVER_HTTP"
```

![Terminal output of deploy-status for the bond with State Finalized and Rejection count 0.](/images/nodes/validator-deploy-status.webp){.console width=680 height=275}
:::

### Wait for Activation

`State: Finalized` means only that the bond deploy is in a finalized block. The `BONDED` line of the command below shows whether the contract accepted the stake, and the bond takes effect at the next [epoch](/reference/glossary/#epoch) boundary. Repeat the command to follow the bond. Its output has these lines:

- `BONDED: stake …` shows that the bond is in the chain.
- `ACTIVE: participating in consensus` appears after the epoch boundary. Until then the line reads `NOT ACTIVE`. If it stays so after the boundary, see [Bond Does Not Activate](/help/troubleshooting/#bond-does-not-activate).
- `PROPOSING: blocks at …` appears after the first block of your validator. Until then the line reads `NOT PROPOSING`.

```bash
client validator-status --public-key "$VALIDATOR_PUBLIC_KEY" --http "$OBSERVER_HTTP"
```

![Terminal output of validator-status after the epoch boundary with the lines BONDED, ACTIVE: participating in consensus and PROPOSING.](/images/nodes/validator-status-active.webp){.console width=680 height=295}

</Steps>

## Manage the Node

Use these commands to read the log or restart the current container. A restart keeps the current image.

```bash
docker logs --tail 100 validator
docker restart validator
```

::: tip Observer on the Same Host
Give the validator its own ports. In [Start the Node](#start-the-node) replace the three port mappings with `-p 40410:40410 -p 40414:40414 -p 127.0.0.1:40413:40403`, add `--protocol-port=40410 --discovery-port=40414` after `run` and open TCP `40410` and `40414` instead of `40400` and `40404`. The checks then use port `40413`. See [Peer Connections](/reference/endpoints/#peer-connections).
:::

### Upgrade an Existing Validator

1. Confirm the upgrade window with the network operators. Record your current image digest, network settings and latest signed block hash and sequence number.
2. [Pull and verify the image](/nodes/image/#pull-and-verify) and [review any custom configuration](/nodes/image/#existing-nodes). In a new shell, restore the [variables](#set-the-variables) and set `VALIDATOR_PUBLIC_KEY` to your existing public key.
3. Run [`docker stop --timeout -1 validator`](https://docs.docker.com/reference/cli/docker/container/stop/) and wait for a clean exit. Back up the stopped `validator-data` volume and your configuration. Confirm the last signed block with an independent peer, including any block signed during shutdown. Resolve any discrepancy before continuing.
4. Remove only the stopped container with `docker rm validator`. Repeat [Start the Node](#start-the-node) with the new `NODE_IMAGE`, the existing key, the same volume and your original network settings. Skip key creation and bonding.
5. [Check synchronization](#check-synchronization) and [validator status](#wait-for-activation). Verify that your first new block references your last signed block, increments your sequence number by one and finalizes on an independent observer.

::: warning Keep a single signer
Run only one instance with your validator key. If you need to roll back after signing, preserve the latest data and reconcile the signing history with peers. Starting from the pre-upgrade backup alone risks signing twice at the same sequence number.
:::

### Withdraw the Stake

To withdraw the stake, run the `docker run` command of [Submit the Bond](#submit-the-bond) with `BOND_ACTION=withdraw` instead of `BOND_ACTION=bond`. After the next epoch boundary `validator-status` reports `NOT BONDED` together with the block after which the stake returns to the vault.

## Next Steps

<CardGrid columns="2">
<DocCard title="Troubleshooting" href="/help/troubleshooting/">What to check when the node does not start, find peers or activate</DocCard>
<DocCard title="Node Image" href="/nodes/image/">Image selection, ports and configuration flags</DocCard>
<DocCard title="ASI Block Explorer" href="/explorer/usage/">Find your validator address, blocks and deploys</DocCard>
<DocCard title="Token Amounts" href="/reference/token-amounts/">Atomic units and decimals of the token</DocCard>
</CardGrid>
