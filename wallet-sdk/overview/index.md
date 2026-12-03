# Wallet SDK

Use the TypeScript SDK `@asichain/asi-wallet-sdk` to manage wallets, read balances and send transfers on ASI:Chain. The source is at [github.com/asi-alliance/asi-chain-wallet-sdk](https://github.com/asi-alliance/asi-chain-wallet-sdk).

## What the SDK Does

- `Client` is the single entry point for wallets, networks, balances, transfers and events. See the [Client](/wallet-sdk/api-reference/client/) page.
- Wallets are HD wallets (BIP-39 mnemonic, BIP-44 paths) or private-key wallets, and HD accounts are derived on demand.
- A wallet that is open in memory is not necessarily unlocked. An unlocked wallet holds its decrypted secret for a fixed time, 15 minutes by default, and then locks itself. A wallet managed by `Client` never hands out its private key.
- Secrets are stored encrypted, in IndexedDB in the browser and with `node-persist` in Node.js.
- Each network has a validator URL, a read-only URL, an indexer URL and a node API profile. Networks can be added, switched and removed while the client runs.
- A transfer reserves its funds before the deploy is sent, so the available balance stays correct while the deploy is pending.
- A whole wallet can be exported to a password-protected keyfile and imported back, with a preview before anything is written.
- Typed listeners report changes to wallets, accounts, networks, reservations and session locks.
- Failures carry a machine-readable code. See [Error Types](/wallet-sdk/api-reference/error-types/).

## Install the SDK

```bash
npm install @asichain/asi-wallet-sdk
```

The package ships ES module and CommonJS builds with type declarations. The examples below use top-level `await`, so save each one as `example.mts` and run it with `npx tsx example.mts`, or set `"type": "module"` in `package.json` and use `example.ts`.

## Configure Networks

`Client.create` takes a map from network name to network config. Every network needs four fields.

- `ValidatorURL` is the [validator](/reference/glossary/#validator) node that receives [deploys](/reference/glossary/#deploy).
- `ReadOnlyURL` is the node that answers block and deploy reads.
- `IndexerURL` is the GraphQL [indexer](/reference/glossary/#indexer) that serves transaction history.
- `nodeApiProfile` selects the request format of the node, `NodeApiProfile.SCALA` or `NodeApiProfile.RUST`.

`nodeApiProfile` has no default. A missing or unknown value makes `Client.create` throw, because a guessed profile would send Scala-shaped requests to a Rust node.

A network can also set `nativeTokenDecimals`, the number of decimal places of its token. It defaults to 8, while ASI has 18, so set it to 18 if you use the conversion methods of `Client`. The examples below pass `18` to the conversion functions instead.

TestNet runs Rust nodes, so use `NodeApiProfile.RUST`. Deploys go to the validator, reads go to the observer, and history comes from the indexer. The addresses are in the example below and listed on [Network Endpoints](/reference/endpoints/).

```ts
import { NodeApiProfile, type TNetworksConfig } from "@asichain/asi-wallet-sdk";

export const networksConfig: TNetworksConfig = {
    TestNet: {
        ValidatorURL: "https://rpc.testnet.asichain.io/validator",
        ReadOnlyURL: "https://rpc.testnet.asichain.io",
        IndexerURL: "https://explorer.testnet.asichain.io/v1/graphql",
        nodeApiProfile: NodeApiProfile.RUST,
    },
};
```

`Client.create` rejects an invalid URL, so copy the three addresses exactly as shown.

## Try the SDK

### Create a Wallet

The example below points at a local node address and never sends a request. It creates an HD wallet, reopens it from storage by its signer id, locks it and removes it.

The example prints this, with your own address:

```text
Address: <address>
Unlocked: true
Unlocked: false
```

```ts
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
    Client,
    MnemonicStrength,
    NodeApiProfile,
    type TNetworksConfig,
} from "@asichain/asi-wallet-sdk";

// A local node URL keeps the example offline.
const networksConfig: TNetworksConfig = {
    Local: {
        ValidatorURL: "http://localhost:40403",
        ReadOnlyURL: "http://localhost:40403",
        IndexerURL: "http://localhost:8080/v1/graphql",
        nodeApiProfile: NodeApiProfile.RUST,
    },
};

const client = await Client.create({
    networksConfig,
    defaultNetwork: "Local",
    storageOptions: { nodeStorageDir: await mkdtemp(join(tmpdir(), "asi-")) },
});

const mnemonic = client.generateMnemonic(MnemonicStrength.TWELVE_WORDS);
const wallet = await client.createHDWallet(
    { mnemonic, accountName: "Account 1" },
    "wallet-password",
);
const [account] = wallet.getAccounts();
console.log("Address:", account.getAddress());

// A created wallet is open but locked. openWallet loads a stored wallet and,
// with the default session policy, unlocks it.
const [{ signerId }] = await client.getWalletManager().getPublicWalletsMetadata();
client.closeWallet(wallet.getId());
const opened = await client.openWallet(signerId, "wallet-password");
console.log("Unlocked:", client.isWalletUnlocked(opened.getId()));

client.lockWallet(opened.getId());
console.log("Unlocked:", client.isWalletUnlocked(opened.getId()));

await client.removeWallet(opened.getId());
await client.close();
```

### Read a Balance

To read the balance of an address on TestNet, create a client with the `networksConfig` from [Configure Networks](#configure-networks). Save that `networksConfig` block as `networks.ts` and the code below as `balance.mts` in the same directory. Get ASI for the address from the [faucet](/faucet/usage/) first.

```ts
import { Client, fromAtomicAmount } from "@asichain/asi-wallet-sdk";
import { networksConfig } from "./networks";

const client = await Client.create({ networksConfig, defaultNetwork: "TestNet" });
const balance = await client.getBalance("<address>");
console.log("Balance:", fromAtomicAmount(balance, 18));
await client.close();
```

### Send a Transfer

A transfer needs a compatible node and an account with funds, so this example is a function that you call yourself. `transfer` returns the deploy id at once, and the `subscribe` callbacks follow the deploy until the node confirms it. Amounts are `bigint` values in [atomic units](/reference/glossary/#atomic-units), the smallest unit of ASI (see [Token Amounts](/reference/token-amounts/)). ASI has 18 decimal places, so the example passes `18` to the conversion functions.

```ts
import {
    Client,
    fromAtomicAmount,
    isAddress,
    toExactAtomicAmount,
} from "@asichain/asi-wallet-sdk";

export async function sendTen(
    client: Client,
    walletId: string,
    accountId: string,
    recipient: string,
    password: string,
): Promise<void> {
    if (!isAddress(recipient)) {
        throw new Error("Not an ASI Chain address");
    }

    const account = client.getAccount(walletId, accountId);
    const balance = await client.getBalance(account.getAddress());
    const available = await client.getAvailableBalance(walletId, accountId);
    console.log(
        `Balance ${fromAtomicAmount(balance, 18)}, available ${fromAtomicAmount(available, 18)}`,
    );

    const { deployId, subscribe } = await client.transfer(
        {
            walletId,
            accountId,
            to: recipient,
            amount: toExactAtomicAmount("10", 18),
        },
        password,
    );
    console.log("Deploy id:", deployId);

    const unsubscribe = subscribe({
        onStatus: (status) => console.log("Status:", status.status),
        onConfirmed: () => {
            console.log("Confirmed");
            unsubscribe();
        },
        onError: (error) => console.error(error.message),
    });
}
```

Call it with the ids of the wallet and the account that you created, for example `sendTen(client, wallet.getId(), account.getId(), "<recipient-address>", "wallet-password")`. The sending account needs ASI from the [faucet](/faucet/usage/). The call prints `Deploy id:` and, once the node confirms the deploy, `Confirmed`.

### Use the Low-Level Primitives

`Wallets`, `Mnemonic` and the other services work without a client and without storage. They create keys and addresses and nothing else. Applications should use `Client`.

```ts
import { Mnemonic, Wallets } from "@asichain/asi-wallet-sdk";

// A random key pair
const random = Wallets.createWallet();
console.log("Address:", random.address);

// Index 0 of a new mnemonic
const mnemonic = Mnemonic.generateMnemonic();
const derived = await Wallets.createFirstWalletWithMnemonic(mnemonic, 0);
console.log("Derived Address:", derived.address);
```

## Find a Module

The SDK has four layers. `Client` sits on top, and your application talks to it. Below it are services that implement the logic, domains that model stateful entities, and utilities. The API reference has a page for every module in the picture.

<Diagram name="sdk-modules" caption="The four layers of the Wallet SDK and the modules in each layer." />

### Client

- [`Client`](/wallet-sdk/api-reference/client/) manages wallets, networks, balances, transfers, events and keyfiles.

### Services

- [`Wallets`](/wallet-sdk/api-reference/wallets-service/) creates key pairs and derives ASI addresses.
- [`Mnemonic`](/wallet-sdk/api-reference/mnemonic-service/), [`KeyDerivation`](/wallet-sdk/api-reference/key-derivation/) and [`KeysManager`](/wallet-sdk/api-reference/keys-manager/) form the derivation pipeline from BIP-39 words through BIP-44 paths to secp256k1 keys.
- [`Crypto`](/wallet-sdk/api-reference/crypto-service/) encrypts stored secrets with PBKDF2 and AES-GCM.
- [`SignerService`](/wallet-sdk/api-reference/signer-service/) serializes deploy data for signing.
- [`AssetsService`](/wallet-sdk/api-reference/assets-service/) reads the balance of an address.

### Domains

- [`Wallet`](/wallet-sdk/api-reference/wallet/) holds a wallet with its accounts and its signing session.
- [`Asset`](/wallet-sdk/api-reference/asset/) is the token model, with an identifier, a name and decimal precision.
- [`BrowserStorage`](/wallet-sdk/api-reference/browser-storage/) is IndexedDB storage behind a table interface.
- [`CustomError`](/wallet-sdk/api-reference/error-types/) is the base class of the typed SDK errors.

### Utilities

- [`Codec`](/wallet-sdk/api-reference/codec/) encodes Base16, Base58 and Base64.
- [`Functions`](/wallet-sdk/api-reference/functions/) converts between display and atomic amounts.
- [`Validators`](/wallet-sdk/api-reference/validators/) checks addresses and account names.
- [`Constants`](/wallet-sdk/api-reference/constants/) and [`Polyfills`](/wallet-sdk/api-reference/polyfills/) hold shared values and the browser `Buffer` setup.

## Cryptography

- Keys are secp256k1 key pairs, and the public key is 65 bytes, uncompressed.
- An address is built in four steps:
  - Take the last 20 bytes of the keccak256 hash of the public key without its first byte, and hash them with keccak256 again.
  - Put the chain prefix in front.
  - Append the first 4 bytes of a blake2b hash of the prefixed value as a checksum.
  - Encode the result as Base58, so addresses start with `1111`.
- Encryption is PBKDF2 with 100,000 iterations followed by AES-GCM.
- Mnemonics follow BIP-39 and have 12 or 24 words.
- The derivation path is BIP-44, `m/44'/coin'/account'/change/index`. For an HD wallet the root path is part of its identity, so the same mnemonic on another root path is a different wallet.

## Dependencies

| Package | Purpose |
|---------|---------|
| [axios](https://github.com/axios/axios) | HTTP client for node communication |
| [bip32](https://github.com/bitcoinjs/bip32) | BIP-32 hierarchical deterministic wallets |
| [bip39](https://github.com/bitcoinjs/bip39) | BIP-39 mnemonic generation |
| [blakejs](https://github.com/dcposch/blakejs) | BLAKE2b hashing for addresses |
| [bs58](https://github.com/cryptocoinjs/bs58) | Base58 encoding |
| [buffer](https://github.com/feross/buffer) | `Buffer` polyfill for browser environments |
| [@noble/hashes](https://github.com/paulmillr/noble-hashes) | Cryptographic hash helpers |
| [@noble/secp256k1](https://github.com/paulmillr/noble-secp256k1) | secp256k1 key generation and signing |
| [js-sha3](https://github.com/emn178/js-sha3) | keccak256 hashing |
| [node-persist](https://github.com/simonlast/node-persist) | Storage in Node.js |

## Next Steps

<CardGrid columns="2">
<DocCard title="Wallet SDK API Reference" href="/wallet-sdk/api-reference/">A page for every SDK module</DocCard>
<DocCard title="Client" href="/wallet-sdk/api-reference/client/">Wallets, networks, balances, transfers and events</DocCard>
<DocCard title="Error Types" href="/wallet-sdk/api-reference/error-types/">Machine-readable codes of SDK errors</DocCard>
<DocCard title="Get TestNet ASI" href="/quick-start/get-asi/">Fund an address from the faucet</DocCard>
</CardGrid>
