# KeysManager

[Source](https://github.com/asi-alliance/asi-chain-wallet-sdk/blob/dev/src/services/KeysManager/index.ts)

`KeysManager` generates secp256k1 keys, converts them to hex and derives [private keys](/reference/glossary/#private-key) for HD wallets. All methods are `static`.

## Import

```ts
import { KeysManager } from "@asichain/asi-wallet-sdk";
```

## Methods

### generateRandomKey()

```ts
static generateRandomKey(length?: number): Uint8Array
```

Generates cryptographically secure random bytes.

| Name | Type | Description |
|------|------|-------------|
| `length` | `number` | Optional. Number of bytes. Defaults to `32`. Must be a positive integer. |

Returns `Uint8Array` with the random bytes.

Throws `Error("PrivateKeyLength must be a positive integer")` if `length` is not a positive integer.

### generateKeyPair()

```ts
static generateKeyPair(keyLength?: number): KeyPair
```

Generates a random secp256k1 key pair.

| Name | Type | Description |
|------|------|-------------|
| `keyLength` | `number` | Optional. Private key length in bytes. Defaults to `32`. |

Returns `KeyPair` as `{ privateKey, publicKey }`.

Throws `Error("PrivateKeyLength must be a positive integer")` if `keyLength` is not a positive integer.

### getKeyPairFromPrivateKey()

```ts
static getKeyPairFromPrivateKey(privateKey: Uint8Array): KeyPair
```

Derives a `KeyPair` from an existing private key.

| Name | Type | Description |
|------|------|-------------|
| `privateKey` | `Uint8Array` | secp256k1 private key (32 bytes). |

Returns `KeyPair` as `{ privateKey, publicKey }`.

### getPublicKeyFromPrivateKey()

```ts
static getPublicKeyFromPrivateKey(privateKey: Uint8Array): Uint8Array
```

Derives the [public key](/reference/glossary/#public-key) from a private key.

| Name | Type | Description |
|------|------|-------------|
| `privateKey` | `Uint8Array` | secp256k1 private key (32 bytes). |

Returns `Uint8Array` with the uncompressed public key (65 bytes, starting with `0x04`).

### convertKeyToHex()

```ts
static convertKeyToHex(key: Uint8Array): string
```

Converts a binary key to a lowercase hex string.

| Name | Type | Description |
|------|------|-------------|
| `key` | `Uint8Array` | Key bytes to encode. |

Returns `string` with the hex-encoded key.

### getInitialHDPathFromOptions()

```ts
static getInitialHDPathFromOptions(hdWalletOptions: TCreateHDPathWalletOptions): Promise<Bip44Path>
```

Returns the BIP-44 path for a new HD wallet. With `{ index }` it builds a path from the default BIP-44 coin type of ASI, account 0, change 0 and that index, and with `{ customHDPath }` it returns that path unchanged.

| Name | Type | Description |
|------|------|-------------|
| `hdWalletOptions` | `TCreateHDPathWalletOptions` | `{ index: number }` or `{ customHDPath: Bip44Path }`. |

Returns `Promise<Bip44Path>`.

### getPrivateDataFromSeed()

```ts
static getPrivateDataFromSeed(
  seed: Uint8Array,
  path: Bip44Path
): Promise<IHDWalletPrivateKeyDataFromSeed>
```

Derives the private key at `path` from a BIP-39 seed.

| Name | Type | Description |
|------|------|-------------|
| `seed` | `Uint8Array` | Seed bytes, for example from `KeyDerivation.mnemonicToSeed`. |
| `path` | `Bip44Path` | Derivation path. |

Returns `Promise<IHDWalletPrivateKeyDataFromSeed>` with `{ privateKey, path, index }`.

## Types

### KeyPair

| Field | Type | Description |
|-------|------|-------------|
| `privateKey` | `Uint8Array` | Private key (32 bytes). |
| `publicKey` | `Uint8Array` | Derived public key. |

### HD Wallet Key Data

```ts
interface IBaseHDWalletPrivateKeyData {
  path: Bip44Path
  privateKey: Uint8Array
}

interface IHDWalletPrivateKeyDataFromSeed extends IBaseHDWalletPrivateKeyData {
  index: number
}
```

::: info Mnemonic Derivation Is in KeyDerivation
`KeysManager` has no `deriveKeyFromMnemonic`. Use `KeyDerivation.deriveKeyFromMnemonic(mnemonic, bip44path)` from the [KeyDerivation](/wallet-sdk/api-reference/key-derivation/) page.
:::
